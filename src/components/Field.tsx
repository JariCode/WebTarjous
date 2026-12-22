import { useId, type ReactNode } from 'react';
import { cx } from '../lib/cx';

// Props-rajapinta kertoo, mitä tietoja komponentti ottaa vastaan.
// Kysymysmerkki (?) tarkoittaa valinnaista propsia.
interface TextFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  type?: 'text' | 'email' | 'tel' | 'date';
  inputMode?: 'text' | 'decimal' | 'numeric' | 'email' | 'tel';
  required?: boolean;
  autoComplete?: string;
  placeholder?: string;
  list?: string;
  /** Kentän enimmäispituus merkkeinä. */
  maxLength?: number;
  /** Yksikkö heti kentän perässä, esim. "%" tai "päivää". */
  suffix?: string;
  /** Kentän viereen näytettävä teksti, esim. laskettu päättymispäivä. */
  after?: ReactNode;
  numeric?: boolean;
  autoFocus?: boolean;
  className?: string;
}

export function TextField({
  label,
  value,
  onChange,
  error,
  type = 'text',
  inputMode,
  required = false,
  autoComplete,
  placeholder,
  list,
  maxLength,
  suffix,
  after,
  numeric = false,
  autoFocus,
  className,
}: TextFieldProps) {
  // useId luo yksilöllisen id:n, jolla label kytketään kenttään.
  const id = useId();
  const errorId = `${id}-error`;
  const afterId = `${id}-after`;
  const describedBy = cx(error && errorId, after !== undefined && afterId) || undefined;

  return (
    <div className={cx('field', className)}>
      <label htmlFor={id} className="field-label">
        {label}
        {required && <span className="required" aria-hidden="true"> *</span>}
      </label>
      <div className="field-row">
        <input
          id={id}
          className={cx('input', numeric && 'input-num')}
          type={type}
          value={value}
          inputMode={inputMode}
          autoComplete={autoComplete ?? 'off'}
          placeholder={placeholder}
          list={list}
          maxLength={maxLength}
          autoFocus={autoFocus}
          aria-required={required || undefined}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          onChange={(event) => onChange(event.target.value)}
        />
        {suffix && (
          <span className="field-suffix" aria-hidden="true">
            {suffix}
          </span>
        )}
        {after !== undefined && (
          <span id={afterId} className="field-after">
            {after}
          </span>
        )}
      </div>
      {error && (
        <p id={errorId} className="field-error">
          {error}
        </p>
      )}
    </div>
  );
}

interface TextAreaFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  rows?: number;
  hint?: string;
  maxLength?: number;
}

export function TextAreaField({ label, value, onChange, error, rows = 3, hint, maxLength }: TextAreaFieldProps) {
  const id = useId();
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;
  const describedBy = cx(hint && hintId, error && errorId) || undefined;

  return (
    <div className="field">
      <label htmlFor={id} className="field-label">
        {label}
      </label>
      {hint && (
        <p id={hintId} className="field-hint">
          {hint}
        </p>
      )}
      <textarea
        id={id}
        className="input textarea"
        rows={rows}
        maxLength={maxLength}
        value={value}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        onChange={(event) => onChange(event.target.value)}
      />
      {error && (
        <p id={errorId} className="field-error">
          {error}
        </p>
      )}
    </div>
  );
}
