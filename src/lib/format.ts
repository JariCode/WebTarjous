// Lukujen muotoilu suomalaiseen tapaan (pilkku desimaalierottimena).

const euroFormatter = new Intl.NumberFormat('fi-FI', { style: 'currency', currency: 'EUR' });
const quantityFormatter = new Intl.NumberFormat('fi-FI', { maximumFractionDigits: 3 });
const rateFormatter = new Intl.NumberFormat('fi-FI', { maximumFractionDigits: 2 });

/** 123450 → "1 234,50 €" */
export function formatCents(cents: number): string {
  return euroFormatter.format(cents / 100);
}

/** 1500 → "1,5" */
export function formatQuantity(quantityMilli: number): string {
  return quantityFormatter.format(quantityMilli / 1000);
}

/** 2550 → "25,5" */
export function formatVatRate(basisPoints: number): string {
  return rateFormatter.format(basisPoints / 100);
}

/** Määrä ja yksikkö yhdessä: "1,5 h" */
export function formatQuantityWithUnit(quantityMilli: number, unit: string): string {
  const quantity = formatQuantity(quantityMilli);
  return unit ? `${quantity} ${unit}` : quantity;
}
