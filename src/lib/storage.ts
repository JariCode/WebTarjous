import type { Customer, ExpenseLineInput, LineInput, OfferInfo, Provider, Quote } from '../types';

// sessionStorage: tiedot säilyvät sivun päivityksessä mutta poistuvat, kun välilehti suljetaan.
const STORAGE_KEY = 'webtarjous:v1';
const VERSION = 1;
const MAX_LINES = 200;

// Tyyppivahti (type guard): kun funktio palauttaa true,
// TypeScript tietää, että arvo on olio, jonka kenttiä voi lukea.
function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** Lukee annetut kentät merkkijonoina. Jos jokin puuttuu tai on väärää tyyppiä, palauttaa null. */
function pickStrings<K extends string>(value: unknown, keys: readonly K[]): Record<K, string> | null {
  if (!isRecord(value)) return null;
  // Partial, koska olio täyttyy silmukassa vähitellen.
  const result: Partial<Record<K, string>> = {};
  for (const key of keys) {
    const field = value[key];
    if (typeof field !== 'string' || field.length > 5000) return null;
    result[key] = field;
  }
  // Kaikki avaimet on nyt tarkistettu, joten tyyppimuunnos on turvallinen.
  return result as Record<K, string>;
}

const LINE_KEYS = ['id', 'description', 'quantity', 'unit', 'price', 'vatRate'] as const;

function parseLineInput(value: unknown): LineInput | null {
  return pickStrings(value, LINE_KEYS);
}

function parseExpenseLine(value: unknown): ExpenseLineInput | null {
  const line = parseLineInput(value);
  if (!line || !isRecord(value)) return null;
  const payer = value.payer;
  if (payer !== 'included' && payer !== 'customer') return null;
  return { ...line, payer };
}

/** Lukee taulukon. Yksikin viallinen alkio hylkää koko taulukon. */
function parseArray<T>(value: unknown, parseItem: (item: unknown) => T | null): T[] | null {
  if (!Array.isArray(value) || value.length > MAX_LINES) return null;
  const result: T[] = [];
  for (const item of value) {
    const parsed = parseItem(item);
    if (parsed === null) return null;
    result.push(parsed);
  }
  return result;
}

/** Tarkistaa tuntemattoman arvon ja muuttaa sen tarjoukseksi. */
export function parseStoredQuote(value: unknown): Quote | null {
  if (!isRecord(value) || value.version !== VERSION || !isRecord(value.quote)) return null;
  const data = value.quote;

  const provider: Provider | null = pickStrings(data.provider, ['name', 'businessId', 'email', 'phone']);
  const customer: Customer | null = pickStrings(data.customer, ['name', 'company', 'email']);
  const offer: OfferInfo | null = pickStrings(data.offer, ['number', 'date', 'validDays']);
  const workLines = parseArray(data.workLines, parseLineInput);
  const expenseLines = parseArray(data.expenseLines, parseExpenseLine);
  const texts = pickStrings(data, ['notes', 'vatZeroReason']);

  if (!provider || !customer || !offer || !workLines || !expenseLines || !texts) return null;

  return { provider, customer, offer, workLines, expenseLines, ...texts };
}

export function loadQuote(): Quote | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (raw === null) return null;
    // JSON.parse palauttaa any-tyypin, joten se muutetaan heti unknowniksi.
    const parsed: unknown = JSON.parse(raw);
    const quote = parseStoredQuote(parsed);
    if (!quote) sessionStorage.removeItem(STORAGE_KEY);
    return quote;
  } catch {
    return null;
  }
}

export function saveQuote(quote: Quote): void {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ version: VERSION, quote }));
  } catch {
    // Tallennus voi epäonnistua (esim. yksityinen selaustila tai täysi muisti). Sovellus toimii silti.
  }
}

export function clearStoredQuote(): void {
  try {
    sessionStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ei toimenpiteitä.
  }
}
