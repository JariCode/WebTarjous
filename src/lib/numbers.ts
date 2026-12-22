import type { ParseResult } from '../types';

// Tulos, jossa on erikseen syy epäonnistumiselle.
type FixedResult =
  | { kind: 'ok'; value: number }
  | { kind: 'empty' }
  | { kind: 'invalid' }
  | { kind: 'decimals' };

/** Poistaa välilyönnit ja muuttaa desimaalipilkun pisteeksi. */
function normalize(input: string): string {
  return input.trim().replace(/[\s\u00a0\u202f]/g, '').replace(',', '.');
}

/**
 * Muuntaa desimaalitekstin kokonaisluvuksi ilman liukulukulaskentaa.
 * Esim. parseFixed("25,5", 2) → 2550.
 */
export function parseFixed(input: string, decimals: number): FixedResult {
  const text = normalize(input);
  if (text === '') return { kind: 'empty' };

  const match = /^(\d+)(?:\.(\d+))?$/.exec(text);
  if (!match) return { kind: 'invalid' };

  // ?? antaa oletusarvon, jos ryhmää ei löytynyt (undefined).
  const fraction = match[2] ?? '';
  if (fraction.length > decimals) return { kind: 'decimals' };

  const whole = Number(match[1]);
  const part = fraction === '' ? 0 : Number(fraction.padEnd(decimals, '0'));
  const value = whole * 10 ** decimals + part;

  if (!Number.isSafeInteger(value)) return { kind: 'invalid' };
  return { kind: 'ok', value };
}

const MAX_QUANTITY_MILLI = 10_000 * 1000; // 10 000
const MAX_PRICE_CENTS = 1_000_000 * 100; // 1 000 000 €

/** Määrä tuhannesosina. Desimaalit sallittu (enintään 3). */
export function parseQuantity(input: string): ParseResult<number> {
  const result = parseFixed(input, 3);
  // switch käy läpi union-tyypin vaihtoehdot.
  switch (result.kind) {
    case 'empty':
      return { ok: false, error: 'Anna määrä.' };
    case 'invalid':
      return { ok: false, error: 'Anna määrä numerona, esim. 1 tai 1,5.' };
    case 'decimals':
      return { ok: false, error: 'Määrässä voi olla enintään 3 desimaalia.' };
    case 'ok':
      if (result.value <= 0) return { ok: false, error: 'Määrän pitää olla suurempi kuin 0.' };
      if (result.value > MAX_QUANTITY_MILLI) return { ok: false, error: 'Määrä voi olla enintään 10 000.' };
      return { ok: true, value: result.value };
  }
}

/** Hinta sentteinä. */
export function parsePrice(input: string): ParseResult<number> {
  const result = parseFixed(input, 2);
  switch (result.kind) {
    case 'empty':
      return { ok: false, error: 'Anna hinta.' };
    case 'invalid':
      return { ok: false, error: 'Anna hinta numerona, esim. 120 tai 49,90.' };
    case 'decimals':
      return { ok: false, error: 'Hinnassa voi olla enintään 2 desimaalia.' };
    case 'ok':
      if (result.value > MAX_PRICE_CENTS) return { ok: false, error: 'Hinta voi olla enintään 1 000 000 €.' };
      return { ok: true, value: result.value };
  }
}

/** ALV-prosentti sadasosina (25,5 → 2550), sallittu 0–100. */
export function parseVatRate(input: string): ParseResult<number> {
  const result = parseFixed(input, 2);
  switch (result.kind) {
    case 'empty':
      return { ok: false, error: 'Anna ALV-prosentti, esim. 25,5.' };
    case 'invalid':
      return { ok: false, error: 'Anna ALV-prosentti numerona väliltä 0–100.' };
    case 'decimals':
      return { ok: false, error: 'ALV-prosentissa voi olla enintään 2 desimaalia.' };
    case 'ok':
      if (result.value > 100 * 100) return { ok: false, error: 'ALV-prosentin pitää olla väliltä 0–100.' };
      return { ok: true, value: result.value };
  }
}

/** Voimassaolo kokonaisina päivinä 1–365. */
export function parseValidDays(input: string): ParseResult<number> {
  const text = input.trim();
  if (!/^\d+$/.test(text)) {
    return { ok: false, error: 'Anna voimassaolo kokonaislukuna väliltä 1–365.' };
  }
  const days = Number(text);
  if (days < 1 || days > 365) {
    return { ok: false, error: 'Voimassaolon pitää olla 1–365 päivää.' };
  }
  return { ok: true, value: days };
}
