import { useEffect, useMemo, useState } from 'react';
import type { ExpenseLineInput, LineInput, Quote } from './types';
import { computeTotals } from './lib/calc';
import { createEmptyQuote, createExpenseLine, createWorkLine, VAT_SUGGESTIONS } from './lib/defaults';
import { MAX_NOTES, MAX_VAT_REASON } from './lib/limits';
import { loadQuote, saveQuote } from './lib/storage';
import { getPrintProblems } from './lib/validation';
import { Card } from './components/Card';
import { TextAreaField, TextField } from './components/Field';
import { InfoDialog } from './components/InfoDialog';
import { LinesCard } from './components/LinesCard';
import { Logo } from './components/Logo';
import { MobileBar } from './components/MobileBar';
import { Modal } from './components/Modal';
import { CustomerForm, OfferForm, ProviderForm } from './components/PartyForms';
import { PayerChoice } from './components/PayerChoice';
import { Preview } from './components/Preview';

const VAT_LIST_ID = 'vat-suggestions';

function PrinterIcon() {
  return (
    <svg className="btn-icon" viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden="true" focusable="false">
      <path fill="currentColor" d="M4 1h8v4H4zM1 6h14v6h-3v3H4v-3H1zm4 4v3h6v-3zm7-3v1h1V7z" fillRule="evenodd" />
    </svg>
  );
}

export default function App() {
  // Funktio useStatelle: tallennettu tarjous luetaan vain kerran, ensimmäisellä renderöinnillä.
  const [quote, setQuote] = useState<Quote>(() => loadQuote() ?? createEmptyQuote());
  const [showAllErrors, setShowAllErrors] = useState(false);
  const [problems, setProblems] = useState<string[]>([]);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);

  // Tallennetaan aina, kun tarjous muuttuu.
  useEffect(() => {
    saveQuote(quote);
  }, [quote]);

  // useMemo laskee summat uudelleen vain, kun tarjous muuttuu.
  const totals = useMemo(() => computeTotals(quote), [quote]);

  // Geneerinen apufunktio: K on jokin Quoten avain, ja arvon tyyppi on Quote[K].
  function setField<K extends keyof Quote>(key: K, value: Quote[K]) {
    setQuote((previous) => ({ ...previous, [key]: value }));
  }

  /** Kokeilee tallennusta ennen kuin logo otetaan käyttöön. Palauttaa false, jos tila ei riitä. */
  function handleLogoChange(logo: string): boolean {
    const next: Quote = { ...quote, logo };
    if (logo !== '' && saveQuote(next) === 'quota') return false;
    setQuote(next);
    return true;
  }

  function handlePrint() {
    const found = getPrintProblems(quote, totals);
    if (found.length > 0) {
      setShowAllErrors(true);
      setProblems(found);
      return;
    }
    window.print();
  }

  function handleClear() {
    setQuote(createEmptyQuote());
    setShowAllErrors(false);
    setConfirmOpen(false);
  }

  return (
    <div className="app">
      <header className="topbar">
        <div className="topbar-inner">
          <Logo />
          <div className="topbar-actions">
            {/* Kääre piirtää kovan varjon, koska clip-path leikkaisi painikkeen oman varjon. */}
            <span className="btn-shadow">
              <button type="button" className="btn btn-outline pixel" onClick={() => setConfirmOpen(true)}>
                Tyhjennä
              </button>
            </span>
            <span className="btn-shadow wide-only">
              <button type="button" className="btn btn-primary pixel" onClick={handlePrint}>
                <PrinterIcon />
                Tulosta PDF
              </button>
            </span>
          </div>
        </div>
      </header>

      <main className="layout">
        <div className="form-col">
          <div className="party-grid">
          <ProviderForm
            value={quote.provider}
            showAllErrors={showAllErrors}
            onChange={(field, value) => setField('provider', { ...quote.provider, [field]: value })}
            logo={quote.logo}
            onLogoChange={handleLogoChange}
          />
          <CustomerForm
            value={quote.customer}
            showAllErrors={showAllErrors}
            onChange={(field, value) => setField('customer', { ...quote.customer, [field]: value })}
          />
          </div>
          <OfferForm
            value={quote.offer}
            onChange={(field, value) => setField('offer', { ...quote.offer, [field]: value })}
          />

          <LinesCard<LineInput>
            title="Työ ja palvelut"
            variant="work"
            addLabel="Lisää rivi"
            priceHeader="á-hinta"
            lines={quote.workLines}
            onChange={(lines) => setField('workLines', lines)}
            createLine={createWorkLine}
            showAllErrors={showAllErrors}
            vatListId={VAT_LIST_ID}
            emptyText="Ei rivejä."
          />
          <LinesCard<ExpenseLineInput>
            title="Muut kulut"
            variant="expense"
            addLabel="Lisää kulu"
            priceHeader="Hinta"
            lines={quote.expenseLines}
            onChange={(lines) => setField('expenseLines', lines)}
            createLine={createExpenseLine}
            showAllErrors={showAllErrors}
            vatListId={VAT_LIST_ID}
            emptyText="Esim. webhotelli tai verkkotunnus. Valitse, sisältyykö kulu hintaan vai maksaako asiakas sen itse."
            renderExtra={(line, update) => (
              <PayerChoice value={line.payer} onChange={(payer) => update({ payer })} />
            )}
          />

          <Card title="Lisätiedot">
            {totals.hasZeroVat && (
              <TextField
                label="ALV 0 % -peruste (näkyy tarjouksessa)"
                value={quote.vatZeroReason}
                onChange={(value) => setField('vatZeroReason', value)}
                maxLength={MAX_VAT_REASON}
                error={
                  quote.vatZeroReason.trim() === ''
                    ? 'Kirjoita peruste, koska tarjouksessa on 0 %:n rivejä.'
                    : undefined
                }
              />
            )}
            <TextAreaField
              label="Lisätiedot"
              value={quote.notes}
              onChange={(value) => setField('notes', value)}
              rows={4}
              maxLength={MAX_NOTES}
            />
          </Card>

          <datalist id={VAT_LIST_ID}>
            {VAT_SUGGESTIONS.map((rate) => (
              <option key={rate} value={rate} />
            ))}
          </datalist>
        </div>

        <aside className="preview-col" aria-label="Esikatselu">
          <Preview quote={quote} totals={totals} />
        </aside>
      </main>

      <footer className="site-footer">
        <button type="button" className="btn btn-ghost pixel" onClick={() => setInfoOpen(true)}>
          Tietoa ja tietosuoja
        </button>
      </footer>

      <MobileBar grossCents={totals.grossCents} onPrint={handlePrint} />

      <Modal
        open={confirmOpen}
        title="Tyhjennetäänkö koko tarjous?"
        onClose={() => setConfirmOpen(false)}
        actions={
          <>
            <button type="button" className="btn btn-secondary pixel" onClick={() => setConfirmOpen(false)}>
              Peruuta
            </button>
            <button type="button" className="btn btn-dark pixel" onClick={handleClear}>
              Tyhjennä
            </button>
          </>
        }
      >
        <p>Kaikki tiedot ja rivit poistetaan. Tätä ei voi perua.</p>
      </Modal>

      <Modal
        open={problems.length > 0}
        title="Tarjous ei ole vielä valmis"
        onClose={() => setProblems([])}
        focusTitle
        actions={
          <button type="button" className="btn btn-primary pixel" onClick={() => setProblems([])}>
            Selvä
          </button>
        }
      >
        <p>Korjaa nämä ennen tulostusta:</p>
        <ul className="problem-list">
          {problems.map((problem) => (
            <li key={problem}>{problem}</li>
          ))}
        </ul>
      </Modal>

      <InfoDialog open={infoOpen} onClose={() => setInfoOpen(false)} />
    </div>
  );
}
