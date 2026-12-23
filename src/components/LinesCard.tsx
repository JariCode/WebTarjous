import { useId, useState, type ReactNode } from 'react';
import type { LineField, LineInput } from '../types';
import { parseLine } from '../lib/calc';
import { formatCents, formatQuantityWithUnit } from '../lib/format';
import { MAX_DESCRIPTION, MAX_NUMBER, MAX_UNIT } from '../lib/limits';
import { Card } from './Card';
import { TextField } from './Field';

// Geneerinen props-tyyppi: T voi olla LineInput tai sitä laajempi tyyppi (esim. ExpenseLineInput).
interface LinesCardProps<T extends LineInput> {
  title: string;
  /** Asettelun muunnelma: kuluilla on lisäksi maksajasarake. */
  variant: 'work' | 'expense';
  addLabel: string;
  priceHeader: string;
  lines: T[];
  onChange: (lines: T[]) => void;
  createLine: () => T;
  showAllErrors: boolean;
  /** Kuvauskentän esimerkkiteksti, esim. "esim. Kotisivut". */
  descriptionPlaceholder: string;
  emptyText: string;
  /** Rivikohtainen lisäosa, esim. Sisältyy / Asiakas -valinta. */
  renderExtra?: (line: T, update: (patch: Partial<T>) => void, index: number) => ReactNode;
}

export function LinesCard<T extends LineInput>({
  title,
  variant,
  addLabel,
  priceHeader,
  lines,
  onChange,
  createLine,
  showAllErrors,
  descriptionPlaceholder,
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
      <div className={`lines lines-${variant}`}>
        {lines.length === 0 ? (
          <p className="empty-text">{emptyText}</p>
        ) : (
          // Sarakeotsikot leveässä näkymässä. Ruudunlukija saa kenttien omat labelit.
          <div className="line-header" aria-hidden="true">
            <span className="h-desc">Kuvaus</span>
            <span className="h-qty">Määrä</span>
            <span className="h-unit">Yks.</span>
            <span className="h-price">{priceHeader}</span>
            <span className="h-vat">ALV %</span>
            {variant === 'expense' && <span className="h-payer">Maksaja</span>}
          </div>
        )}
        <ol className="line-list">
          {lines.map((line, index) => (
            <LineRow
              key={line.id}
              line={line}
              index={index}
              showAllErrors={showAllErrors}
              descriptionPlaceholder={descriptionPlaceholder}
              autoFocus={line.id === addedId}
              onUpdate={(patch) => updateLine(line.id, patch)}
              onRemove={() => removeLine(line.id)}
              extra={renderExtra?.(line, (patch) => updateLine(line.id, patch), index)}
            />
          ))}
        </ol>
        <button type="button" className="btn btn-add" onClick={addLine}>
          + {addLabel}
        </button>
      </div>
    </Card>
  );
}

interface LineRowProps<T extends LineInput> {
  line: T;
  index: number;
  showAllErrors: boolean;
  descriptionPlaceholder: string;
  autoFocus: boolean;
  onUpdate: (patch: Partial<T>) => void;
  onRemove: () => void;
  extra: ReactNode;
}

function LineRow<T extends LineInput>({
  line,
  index,
  showAllErrors,
  descriptionPlaceholder,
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
        <span id={legendId} className="visually-hidden">
          Rivi {index + 1}
        </span>
        <div className="line-grid">
          <TextField
            label="Kuvaus"
            required
            value={line.description}
            onChange={(text) => set('description', text)}
            maxLength={MAX_DESCRIPTION}
            placeholder={descriptionPlaceholder}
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
            maxLength={MAX_NUMBER}
            error={visibleError('quantity', line.quantity)}
            className="line-qty"
          />
          <TextField
            label="Yksikkö"
            value={line.unit}
            onChange={(text) => set('unit', text)}
            maxLength={MAX_UNIT}
            placeholder="kpl"
            className="line-unit"
          />
          <TextField
            label="Hinta (ilman ALV, €)"
            numeric
            inputMode="decimal"
            value={line.price}
            onChange={(text) => set('price', text)}
            maxLength={MAX_NUMBER}
            placeholder="0,00"
            error={visibleError('price', line.price)}
            className="line-price"
          />
          <TextField
            label="ALV %"
            numeric
            inputMode="decimal"
            suffix="%"
            value={line.vatRate}
            onChange={(text) => set('vatRate', text)}
            maxLength={MAX_NUMBER}
            placeholder="25,5"
            error={visibleError('vatRate', line.vatRate)}
            className="line-vat"
          />
          {extra && <div className="line-payer">{extra}</div>}
          {/* Kapeassa näkymässä rivikortin yhteenveto: "1 kpl × 390,00 €" ja rivin summa. */}
          <div className="line-sum">
            <span className="line-calc num">
              {parsed ? `${formatQuantityWithUnit(parsed.quantityMilli, parsed.unit)} × ${formatCents(parsed.priceCents)}` : '–'}
            </span>
            <span className="line-total num">{parsed ? formatCents(parsed.totalCents) : ''}</span>
          </div>
          <button
            type="button"
            className="btn btn-ghost pixel line-remove"
            onClick={onRemove}
            aria-label={`Poista rivi ${index + 1}`}
            title="Poista rivi"
          >
            <span aria-hidden="true">×</span>
          </button>
        </div>
      </fieldset>
    </li>
  );
}
