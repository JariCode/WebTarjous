import { useId, useRef, useState, type ChangeEvent } from 'react';
import { LOGO_ERRORS } from '../lib/logo';
import { prepareLogo } from '../lib/logoFile';

interface LogoPickerProps {
  logo: string;
  providerName: string;
  /** Palauttaa false, jos logoa ei voitu tallentaa. */
  onChange: (logo: string) => boolean;
}

/** Tarjoajan vapaaehtoinen logo: lisäys, vaihto ja poisto. */
export function LogoPicker({ logo, providerName, onChange }: LogoPickerProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const inputId = useId();
  const errorId = `${inputId}-error`;

  // ChangeEvent<HTMLInputElement> kertoo, että tapahtuma tulee input-elementistä.
  async function handleFile(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    // Tyhjennetään valinta, jotta saman tiedoston voi valita uudelleen.
    input.value = '';
    if (!file) return;

    setBusy(true);
    const result = await prepareLogo(file);
    setBusy(false);

    if (!result.ok) {
      setError(result.error);
      return;
    }
    setError(onChange(result.value) ? '' : LOGO_ERRORS.save);
  }

  function removeLogo() {
    onChange('');
    setError('');
  }

  return (
    <div className="logo-picker">
      <span className="field-label">Logo (vapaaehtoinen)</span>
      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="visually-hidden"
        tabIndex={-1}
        aria-hidden="true"
        onChange={handleFile}
      />
      <div className="logo-picker-row">
        {logo && <img className="logo-thumb" src={logo} alt={`${providerName.trim() || 'Tarjoajan'} logo`} />}
        <button
          type="button"
          className="btn btn-secondary pixel"
          disabled={busy}
          aria-describedby={error ? errorId : undefined}
          onClick={() => inputRef.current?.click()}
        >
          {logo ? 'Vaihda' : 'Lisää logo'}
        </button>
        {logo && (
          <button type="button" className="btn btn-ghost pixel" onClick={removeLogo}>
            Poista logo
          </button>
        )}
      </div>
      <p className="field-hint">PNG, JPEG tai WebP, enintään 300 kt.</p>
      <p id={errorId} className="field-error" aria-live="polite">
        {error}
      </p>
    </div>
  );
}
