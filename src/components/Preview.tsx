import type { ParsedLine, Quote, QuoteTotals } from '../types';
import { vatCents } from '../lib/calc';
import { addDaysIso, formatDateFi, isValidIsoDate } from '../lib/dates';
import { formatCents, formatQuantity, formatQuantityWithUnit, formatVatRate } from '../lib/format';
import { parseValidDays } from '../lib/numbers';

interface PreviewProps {
  quote: Quote;
  totals: QuoteTotals;
}

/**
 * Asiakkaan maksaman kulun teksti verollisena osina, jotta osat voivat siirtyä
 * kapealla näytöllä allekkain: "8,66 €", "/ kk" ja "(sis. ALV 25,5 %)".
 */
function customerCostParts(line: ParsedLine): { sum: string; unit: string; vat: string } {
  const amount = line.quantityMilli === 1000 ? '' : `${formatQuantity(line.quantityMilli)} × `;
  const unit = line.unit ? `/ ${line.unit}` : '';
  const grossCents = line.priceCents + vatCents(line.priceCents, line.vatBasisPoints);
  const rate = formatVatRate(line.vatBasisPoints);
  const vat = line.vatBasisPoints > 0 ? `(sis. ALV ${rate} %)` : `(ALV ${rate} %)`;
  return { sum: `${amount}${formatCents(grossCents)}`, unit, vat };
}

/** Sitoo §-viittauksen yhteen, ettei esim. "AVL 3 §" katkea rivin vaihtuessa. */
function keepSectionTogether(text: string): string {
  return text.replace(/\s+(?=§)/g, '\u00A0').replace(/\s+(?=\d+\s*§)/g, '\u00A0');
}

/** Tarjous paperina. Tämä on ainoa osa, joka tulostuu PDF:ään. */
export function Preview({ quote, totals }: PreviewProps) {
  const { provider, customer, offer } = quote;
  const days = parseValidDays(offer.validDays);
  const validUntil = days.ok ? addDaysIso(offer.date, days.value) : null;
  const vatReason = quote.vatZeroReason.trim();
  const notes = quote.notes.trim();

  return (
    <article className="paper" aria-label="Tarjouksen esikatselu">
      <span className="paper-tag" aria-hidden="true">
        Esikatselu = PDF
      </span>
      <header className="paper-head">
        <div>
          <h2 className="paper-title">TARJOUS</h2>
          <p className="paper-sub">
            {provider.name.trim() || <span className="muted">Tarjoajan nimi</span>}
            {provider.businessId.trim() && ` · ${provider.businessId.trim()}`}
          </p>
        </div>
        <div className="paper-head-side">
        {quote.logo && (
          <img className="paper-logo" src={quote.logo} alt={`${provider.name.trim() || 'Tarjoajan'} logo`} />
        )}
        <dl className="paper-meta">
          {offer.number.trim() && (
            <div>
              <dt>Numero</dt>
              <dd>{offer.number.trim()}</dd>
            </div>
          )}
          <div>
            <dt>Päiväys</dt>
            <dd>{isValidIsoDate(offer.date) ? formatDateFi(offer.date) : '–'}</dd>
          </div>
          <div>
            <dt>Voimassa</dt>
            <dd>{validUntil ? formatDateFi(validUntil) : '–'}</dd>
          </div>
        </dl>
        </div>
      </header>

      <div className="paper-parties">
        <section>
          <h3 className="paper-label">Tarjoaja</h3>
          <p>{provider.name.trim() || '–'}</p>
          {provider.businessId.trim() && <p>Y-tunnus {provider.businessId.trim()}</p>}
          {provider.email.trim() && <p>{provider.email.trim()}</p>}
          {provider.phone.trim() && <p>{provider.phone.trim()}</p>}
        </section>
        <section>
          <h3 className="paper-label">Asiakas</h3>
          <p>{customer.name.trim() || '–'}</p>
          {customer.company.trim() && <p>{customer.company.trim()}</p>}
          {customer.email.trim() && <p>{customer.email.trim()}</p>}
        </section>
      </div>

      <table className="paper-table">
        <thead>
          <tr>
            <th scope="col">Kuvaus</th>
            <th scope="col" className="right">Määrä</th>
            <th scope="col" className="right">á-hinta</th>
            <th scope="col" className="right">ALV</th>
            <th scope="col" className="right">Yhteensä</th>
          </tr>
        </thead>
        <tbody>
          {totals.summedLines.length === 0 ? (
            <tr>
              <td colSpan={5} className="muted">
                Lisää rivejä lomakkeelle.
              </td>
            </tr>
          ) : (
            totals.summedLines.map((line) => (
              <tr key={line.id}>
                <td className="desc">{line.description}</td>
                <td className="right num">{formatQuantityWithUnit(line.quantityMilli, line.unit)}</td>
                <td className="right num">{formatCents(line.priceCents)}</td>
                <td className="right num">{formatVatRate(line.vatBasisPoints)} %</td>
                {/* Kapean näytön tiivistelmä, esim. "1 kpl × 1 290,00 € · ALV 25,5 %". Ruudunlukija lukee sarakkeet. */}
                <td className="row-compact num" aria-hidden="true">
                  <span>{formatQuantityWithUnit(line.quantityMilli, line.unit)}</span>{' '}
                  <span>× {formatCents(line.priceCents)}</span>{' '}
                  <span>· ALV {formatVatRate(line.vatBasisPoints)} %</span>
                </td>
                <td className="right num">{formatCents(line.totalCents)}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      <div className="summary">
        <dl className="summary-rows">
          <div>
            <dt>Veroton yhteensä</dt>
            <dd className="num">{formatCents(totals.netCents)}</dd>
          </div>
          {totals.vatGroups.map((group) => (
            <div key={group.vatBasisPoints}>
              <dt>ALV {formatVatRate(group.vatBasisPoints)} %</dt>
              <dd className="num">{formatCents(group.vatCents)}</dd>
            </div>
          ))}
        </dl>
        <div className="total-box pixel">
          <span>Yhteensä</span>
          {/* aria-live: ruudunlukija kertoo summan muuttuessa. */}
          <span className="total-sum num" aria-live="polite">
            {formatCents(totals.grossCents)}
          </span>
        </div>
        {totals.hasZeroVat && vatReason && (
          <p className="vat-zero">ALV{'\u00A0'}0{'\u00A0'}%: {keepSectionTogether(vatReason)}</p>
        )}
      </div>

      {totals.customerLines.length > 0 && (
        <section className="extra-costs">
          <h3 className="paper-label">Muut kulut, eivät sisälly hintaan (arvio)</h3>
          <ul>
            {totals.customerLines.map((line) => {
              const cost = customerCostParts(line);
              return (
                <li key={line.id}>
                  <span className="cost-desc">{line.description}</span>{' '}
                  <span className="num cost">
                    <span className="cost-part">{cost.sum}</span>{' '}
                    {cost.unit && (
                      <>
                        <span className="cost-part">{cost.unit}</span>{' '}
                      </>
                    )}
                    <span className="cost-part">{cost.vat}</span>
                  </span>
                </li>
              );
            })}
          </ul>
          <p className="paper-small">Asiakas maksaa nämä suoraan palveluntarjoajalle.</p>
        </section>
      )}

      {notes && (
        <section className="notes">
          <h3 className="visually-hidden">Lisätiedot</h3>
          <p className="pre-line">{notes}</p>
        </section>
      )}

      <footer className="paper-foot">Tehty WebTarjous-sovelluksella</footer>
    </article>
  );
}
