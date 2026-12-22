import type { ExpenseLineInput, LineInput, Quote } from '../types';
import { todayIso } from './dates';

export const DEFAULT_NOTES = 'Hinnat euroina. Työ aloitetaan tilausvahvistuksen jälkeen.';
export const DEFAULT_VAT_ZERO_REASON = 'Arvonlisäveroton vähäinen toiminta (AVL 3 §)';
export const DEFAULT_VAT_RATE = '25,5';
export const DEFAULT_VALID_DAYS = '30';
export const VAT_SUGGESTIONS: readonly string[] = ['25,5', '13,5', '10', '0'];

/** Yksilöllinen tunniste riville (React tarvitsee key-arvon). */
export function newId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}

export function createWorkLine(): LineInput {
  return { id: newId(), description: '', quantity: '1', unit: '', price: '', vatRate: DEFAULT_VAT_RATE };
}

export function createExpenseLine(): ExpenseLineInput {
  // Levitys (...) kopioi kentät ja lisää maksajan.
  return { ...createWorkLine(), payer: 'customer' };
}

export function createEmptyQuote(): Quote {
  return {
    provider: { name: '', businessId: '', email: '', phone: '' },
    customer: { name: '', company: '', email: '' },
    offer: { number: '', date: todayIso(), validDays: DEFAULT_VALID_DAYS },
    workLines: [createWorkLine()],
    expenseLines: [],
    notes: DEFAULT_NOTES,
    vatZeroReason: DEFAULT_VAT_ZERO_REASON,
    logo: '',
  };
}
