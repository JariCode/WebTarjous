import type { ParsedLine, Quote, QuoteTotals } from '../types';
import { addDaysIso, formatDateFi, isValidIsoDate } from '../lib/dates';
import { formatCents, formatQuantity, formatQuantityWithUnit, formatVatRate } from '../lib/format';
import { parseValidDays } from '../lib/numbers';

interface PreviewProps {
  quote: Quote;
  totals: QuoteTotals;
}

/** Asiakkaan maksaman kulun teksti, esim. "6,90 € / kk". */
function customerCostText(line: ParsedLine): string {
  const amount = line.quantityMilli === 1000 ? '' : `${formatQuantity(line.quantityMilli)} × `;
  const unit = line.unit ? ` / ${line.unit}` : '';
  return `${amount}${formatCents(line.priceCents)}${unit}`;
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
      <header className="paper-head">
        <div>
          <h2 className="paper-title">TARJOUS</h2>
          <p className="paper-provider">{provider.name.trim() || <span className="muted">Tarjoajan nimi</span>}</p>
          {provider.businessId.trim() && <p className="paper-small">Y-tunnus {provider.businessId.trim()}</p>}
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
            <dt>Voimassa asti</dt>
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
                <td className="right num">{formatCents(line.totalCents)}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      <table className="summary">
        <tbody>
          <tr>
            <th scope="row">Veroton yhteensä</th>
            <td className="num">{formatCents(totals.netCents)}</td>
          </tr>
          {totals.vatGroups.map((group) => (
            <tr key={group.vatBasisPoints}>
              <th scope="row">ALV {formatVatRate(group.vatBasisPoints)} %</th>
              <td className="num">{formatCents(group.vatCents)}</td>
            </tr>
          ))}
          <tr className="total-row">
            <th scope="row">Yhteensä</th>
            <td className="num">
              {/* aria-live: ruudunlukija kertoo summan muuttuessa. */}
              <span aria-live="polite">{formatCents(totals.grossCents)}</span>
            </td>
          </tr>
        </tbody>
      </table>

      {totals.customerLines.length > 0 && (
        <section className="extra-costs">
          <h3 className="paper-label">Muut kulut, eivät sisälly hintaan (arvio)</h3>
          <ul>
            {totals.customerLines.map((line) => (
              <li key={line.id}>
                <span>{line.description}</span> <span className="num">{customerCostText(line)}</span>
              </li>
            ))}
          </ul>
          <p className="paper-small">Asiakas maksaa nämä suoraan palveluntarjoajalle.</p>
        </section>
      )}

      {totals.hasZeroVat && vatReason && <p className="vat-zero">ALV 0 %: {vatReason}</p>}

      {notes && (
        <section className="notes">
          <h3 className="paper-label">Lisätiedot</h3>
          <p className="pre-line">{notes}</p>
        </section>
      )}

      <footer className="paper-foot">Tehty WebTarjous-sovelluksella</footer>
    </article>
  );
}
