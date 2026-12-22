import { useId, useState, type ReactNode } from 'react';
import type { LineField, LineInput } from '../types';
import { parseLine } from '../lib/calc';
import { formatCents } from '../lib/format';
import { Card } from './Card';
import { TextField } from './Field';

// Geneerinen props-tyyppi: T voi olla LineInput tai sitä laajempi tyyppi (esim. ExpenseLineInput).
interface LinesCardProps<T extends LineInput> {
  title: string;
  lines: T[];
  onChange: (lines: T[]) => void;
  createLine: () => T;
  showAllErrors: boolean;
  vatListId: string;
  emptyText: string;
  /** Rivikohtainen lisäosa, esim. Sisältyy / Asiakas -valinta. */
  renderExtra?: (line: T, update: (patch: Partial<T>) => void, index: number) => ReactNode;
}

export function LinesCard<T extends LineInput>({
  title,
  lines,
  onChange,
  createLine,
  showAllErrors,
  vatListId,
  emptyText,
  renderExtra,
}: LinesCardProps<T>) {
  // Viimeksi lisätyn rivin id, jotta sen kuvauskenttä saa kohdistuksen.
  const [addedId, setAddedId] = useState<string | null>(null);

  function addLine() {
    const line = createLine();
    setAddedId(line.id);
    onChange([...lines, line]);
  }

  function updateLine(id: string, patch: Partial<T>) {
    onChange(lines.map((line) => (line.id === id ? { ...line, ...patch } : line)));
  }

  function removeLine(id: string) {
    onChange(lines.filter((line) => line.id !== id));
  }

  return (
    <Card title={title}>
      {lines.length === 0 && <p className="empty-text">{emptyText}</p>}
      <ol className="line-list">
        {lines.map((line, index) => (
          <LineRow
            key={line.id}
            line={line}
            index={index}
            showAllErrors={showAllErrors}
            vatListId={vatListId}
            autoFocus={line.id === addedId}
            onUpdate={(patch) => updateLine(line.id, patch)}
            onRemove={() => removeLine(line.id)}
            extra={renderExtra?.(line, (patch) => updateLine(line.id, patch), index)}
          />
        ))}
      </ol>
      <button type="button" className="btn btn-secondary pixel" onClick={addLine}>
        + Lisää rivi
      </button>
    </Card>
  );
}

interface LineRowProps<T extends LineInput> {
  line: T;
  index: number;
  showAllErrors: boolean;
  vatListId: string;
  autoFocus: boolean;
  onUpdate: (patch: Partial<T>) => void;
  onRemove: () => void;
  extra: ReactNode;
}

function LineRow<T extends LineInput>({
  line,
  index,
  showAllErrors,
  vatListId,
  autoFocus,
  onUpdate,
  onRemove,
  extra,
}: LineRowProps<T>) {
  const legendId = useId();
  const { line: parsed, errors } = parseLine(line);

  // Virhe näytetään, kun kenttään on kirjoitettu jotain tai tulostusta on yritetty.
  function visibleError(field: LineField, value: string): string | undefined {
    if (showAllErrors || (field !== 'description' && value.trim() !== '')) return errors[field];
    return undefined;
  }

  // Partial<T> sallii vain T:n kenttiä, mutta TypeScript ei osaa yhdistää sitä
  // geneeriseen tyyppiin suoraan, joten kenttä annetaan LineInput-tyyppisenä.
  function set(field: keyof LineInput, value: string) {
    const patch: Partial<LineInput> = { [field]: value };
    onUpdate(patch as Partial<T>);
  }

  return (
    <li className="line-card">
      <fieldset className="line-fieldset" aria-labelledby={legendId}>
        <div className="line-head">
          <span id={legendId} className="line-number">
            Rivi {index + 1}
          </span>
          <span className="line-total num">{parsed ? formatCents(parsed.totalCents) : '–'}</span>
          <button
            type="button"
            className="btn btn-ghost pixel"
            onClick={onRemove}
            aria-label={`Poista rivi ${index + 1}`}
          >
            Poista
          </button>
        </div>
        <div className="line-grid">
          <TextField
            label="Kuvaus"
            required
            value={line.description}
            onChange={(text) => set('description', text)}
            placeholder="esim. Verkkosivujen suunnittelu"
            error={visibleError('description', line.description)}
            autoFocus={autoFocus}
            className="line-desc"
          />
          <TextField
            label="Määrä"
            numeric
            inputMode="decimal"
            value={line.quantity}
            onChange={(text) => set('quantity', text)}
            error={visibleError('quantity', line.quantity)}
          />
          <TextField
            label="Yksikkö"
            value={line.unit}
            onChange={(text) => set('unit', text)}
            placeholder="kpl, h, kk, v"
          />
          <TextField
            label="Hinta (ilman ALV, €)"
            numeric
            inputMode="decimal"
            value={line.price}
            onChange={(text) => set('price', text)}
            placeholder="0,00"
            error={visibleError('price', line.price)}
          />
          <TextField
            label="ALV %"
            numeric
            inputMode="decimal"
            list={vatListId}
            value={line.vatRate}
            onChange={(text) => set('vatRate', text)}
            error={visibleError('vatRate', line.vatRate)}
          />
        </div>
        {extra}
      </fieldset>
    </li>
  );
}
