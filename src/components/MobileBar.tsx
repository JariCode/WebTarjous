import { formatCents } from '../lib/format';

interface MobileBarProps {
  grossCents: number;
  onPrint: () => void;
}

/** Kapean näytön alapalkki: yhteissumma ja tulostus. */
export function MobileBar({ grossCents, onPrint }: MobileBarProps) {
  return (
    <div className="mobile-bar">
      <div>
        <span className="mobile-bar-label">Yhteensä</span>
        <span className="mobile-bar-sum num">{formatCents(grossCents)}</span>
      </div>
      <button type="button" className="btn btn-primary pixel" onClick={onPrint} aria-label="Tulosta PDF">
        PDF
      </button>
    </div>
  );
}
