import type { LineInput, Quote, QuoteTotals } from '../types';
import { parseLine } from './calc';
import { isValidIsoDate } from './dates';
import { parseValidDays } from './numbers';

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Sähköposti on valinnainen, mutta jos se on annettu, sen pitää näyttää osoitteelta. */
export function emailError(value: string): string | undefined {
  const text = value.trim();
  if (text === '' || EMAIL.test(text)) return undefined;
  return 'Tarkista sähköpostiosoite, esim. testi@example.com.';
}

export function requiredError(value: string, message: string): string | undefined {
  return value.trim() === '' ? message : undefined;
}

export function dateError(value: string): string | undefined {
  return isValidIsoDate(value) ? undefined : 'Anna tarjouksen päiväys.';
}

export function validDaysError(value: string): string | undefined {
  const result = parseValidDays(value);
  return result.ok ? undefined : result.error;
}

function lineProblems(lines: LineInput[], section: string): string[] {
  const problems: string[] = [];
  lines.forEach((line, index) => {
    const { errors } = parseLine(line);
    // Object.values palauttaa virheilmoitukset taulukkona.
    const messages = Object.values(errors);
    if (messages.length > 0) {
      problems.push(`${section}, rivi ${index + 1}: ${messages.join(' ')}`);
    }
  });
  return problems;
}

/** Kerää kaikki puutteet, jotka estävät tulostuksen. Tyhjä taulukko = valmis. */
export function getPrintProblems(quote: Quote, totals: QuoteTotals): string[] {
  const problems: string[] = [];

  if (quote.provider.name.trim() === '') problems.push('Tarjoajan nimi puuttuu.');
  if (emailError(quote.provider.email)) problems.push('Tarjoajan sähköpostiosoite on virheellinen.');
  if (quote.customer.name.trim() === '') problems.push('Asiakkaan nimi puuttuu.');
  if (emailError(quote.customer.email)) problems.push('Asiakkaan sähköpostiosoite on virheellinen.');
  if (dateError(quote.offer.date)) problems.push('Tarjouksen päiväys puuttuu tai on virheellinen.');
  const daysError = validDaysError(quote.offer.validDays);
  if (daysError) problems.push(daysError);

  if (quote.workLines.length + quote.expenseLines.length === 0) {
    problems.push('Lisää vähintään yksi rivi kohtaan Työ ja palvelut tai Muut kulut.');
  }
  problems.push(...lineProblems(quote.workLines, 'Työ ja palvelut'));
  problems.push(...lineProblems(quote.expenseLines, 'Muut kulut'));

  if (totals.hasZeroVat && quote.vatZeroReason.trim() === '') {
    problems.push('Kirjoita ALV 0 % -peruste, koska tarjouksessa on 0 %:n rivejä.');
  }

  return problems;
}
