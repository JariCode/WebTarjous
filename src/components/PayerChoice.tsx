import { useId } from 'react';
import type { ExpensePayer } from '../types';

interface PayerChoiceProps {
  value: ExpensePayer;
  onChange: (value: ExpensePayer) => void;
}

// Taulukko vaihtoehdoista. "as const" säilyttää arvot tarkkoina tyyppeinä.
const OPTIONS = [
  { value: 'included', label: 'Sisältyy' },
  { value: 'customer', label: 'Asiakas' },
] as const;

/** Muut kulut -rivin valinta: sisältyykö kulu hintaan vai maksaako asiakas sen itse. */
export function PayerChoice({ value, onChange }: PayerChoiceProps) {
  const name = useId();
  return (
    <fieldset className="payer">
      <legend className="visually-hidden">Kuka maksaa</legend>
      <div className="segmented">
        {OPTIONS.map((option) => (
          <label key={option.value} className="segment">
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
            />
            <span>{option.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
