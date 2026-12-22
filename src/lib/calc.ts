import type { LineErrors, LineInput, ParsedLine, Quote, QuoteTotals, VatGroup } from '../types';
import { parsePrice, parseQuantity, parseVatRate } from './numbers';

/** Rivin summa sentteinä: määrä (tuhannesosina) × hinta (sentteinä). */
export function lineTotalCents(quantityMilli: number, priceCents: number): number {
  return Math.round((quantityMilli * priceCents) / 1000);
}

/** ALV sentteinä verottomasta summasta. */
export function vatCents(netCents: number, vatBasisPoints: number): number {
  return Math.round((netCents * vatBasisPoints) / 10_000);
}

export interface LineParseResult {
  line: ParsedLine | null;
  errors: LineErrors;
}

/** Tarkistaa rivin. Jos kaikki kentät ovat kunnossa, palauttaa lasketun rivin. */
export function parseLine(input: LineInput): LineParseResult {
  const errors: LineErrors = {};
  const description = input.description.trim();
  if (description === '') errors.description = 'Anna rivin kuvaus.';

  const quantity = parseQuantity(input.quantity);
  if (!quantity.ok) errors.quantity = quantity.error;
  const price = parsePrice(input.price);
  if (!price.ok) errors.price = price.error;
  const vat = parseVatRate(input.vatRate);
  if (!vat.ok) errors.vatRate = vat.error;

  // Tämän ehdon jälkeen TypeScript tietää, että kaikki kolme ovat ok-tuloksia,
  // joten .value on käytettävissä (tyypin kaventaminen, narrowing).
  if (!quantity.ok || !price.ok || !vat.ok || description === '') {
    return { line: null, errors };
  }

  return {
    line: {
      id: input.id,
      description,
      unit: input.unit.trim(),
      quantityMilli: quantity.value,
      priceCents: price.value,
      vatBasisPoints: vat.value,
      totalCents: lineTotalCents(quantity.value, price.value),
    },
    errors,
  };
}

/** Palauttaa vain kunnossa olevat rivit. */
function validLines(inputs: LineInput[]): ParsedLine[] {
  const result: ParsedLine[] = [];
  for (const input of inputs) {
    const { line } = parseLine(input);
    if (line) result.push(line);
  }
  return result;
}

/** Laskee tarjouksen summat. Virheelliset rivit jätetään pois. */
export function computeTotals(quote: Quote): QuoteTotals {
  const includedExpenses = quote.expenseLines.filter((line) => line.payer === 'included');
  const customerExpenses = quote.expenseLines.filter((line) => line.payer === 'customer');

  const summedLines = [...validLines(quote.workLines), ...validLines(includedExpenses)];
  const customerLines = validLines(customerExpenses);

  // Map: avain on ALV-kanta, arvo on sen kannan veroton summa.
  const netByRate = new Map<number, number>();
  for (const line of summedLines) {
    netByRate.set(line.vatBasisPoints, (netByRate.get(line.vatBasisPoints) ?? 0) + line.totalCents);
  }

  const vatGroups: VatGroup[] = [...netByRate.entries()]
    .sort(([a], [b]) => b - a)
    .map(([rate, net]) => ({ vatBasisPoints: rate, netCents: net, vatCents: vatCents(net, rate) }));

  const netCents = summedLines.reduce((sum, line) => sum + line.totalCents, 0);
  const totalVat = vatGroups.reduce((sum, group) => sum + group.vatCents, 0);

  return {
    summedLines,
    customerLines,
    netCents,
    vatGroups,
    vatCents: totalVat,
    grossCents: netCents + totalVat,
    hasZeroVat: summedLines.some((line) => line.vatBasisPoints === 0),
  };
}
