// Kaikki sovelluksen tyypit yhdessä paikassa.
// Lomakkeen arvot ovat merkkijonoja, koska käyttäjä voi kirjoittaa mitä tahansa.
// Luvut muunnetaan ja tarkistetaan vasta laskennassa (src/lib).

// interface kuvaa olion muodon: mitkä kentät sillä on ja minkä tyyppisiä ne ovat.
export interface Provider {
  name: string;
  businessId: string;
  email: string;
  phone: string;
}

export interface Customer {
  name: string;
  company: string;
  email: string;
}

export interface OfferInfo {
  number: string;
  /** Päiväys muodossa VVVV-KK-PP (sama kuin <input type="date">). */
  date: string;
  /** Voimassaolo päivinä, tarkistetaan välille 1–365. */
  validDays: string;
}

export interface LineInput {
  id: string;
  description: string;
  quantity: string;
  unit: string;
  /** Hinta ilman ALV:tä euroina, esim. "49,90". */
  price: string;
  /** ALV-prosentti, esim. "25,5". */
  vatRate: string;
}

// Union-tyyppi: arvo voi olla vain toinen näistä merkkijonoista.
export type ExpensePayer = 'included' | 'customer';

// extends: kululla on kaikki rivin kentät ja lisäksi maksaja.
export interface ExpenseLineInput extends LineInput {
  payer: ExpensePayer;
}

export interface Quote {
  provider: Provider;
  customer: Customer;
  offer: OfferInfo;
  workLines: LineInput[];
  expenseLines: ExpenseLineInput[];
  notes: string;
  vatZeroReason: string;
  /** Tarjoajan logo data-URL-muodossa. Tyhjä merkkijono = ei logoa. */
  logo: string;
}

// Tarkistettu rivi, jonka luvut ovat kokonaislukuja.
export interface ParsedLine {
  id: string;
  description: string;
  unit: string;
  /** Määrä tuhannesosina: 1,5 → 1500. */
  quantityMilli: number;
  /** Hinta sentteinä: 49,90 € → 4990. */
  priceCents: number;
  /** ALV sadasosaprosentteina: 25,5 % → 2550. */
  vatBasisPoints: number;
  /** Rivin veroton summa sentteinä. */
  totalCents: number;
}

// Rivin kentät, joille voi tulla virheilmoitus.
export type LineField = 'description' | 'quantity' | 'price' | 'vatRate';

// Partial tekee kentistä valinnaisia, Record luo olion annetuilla avaimilla.
export type LineErrors = Partial<Record<LineField, string>>;

// Geneerinen tyyppi: T kertoo, minkä tyyppinen arvo onnistuneessa tuloksessa on.
export type ParseResult<T> = { ok: true; value: T } | { ok: false; error: string };

export interface VatGroup {
  vatBasisPoints: number;
  netCents: number;
  vatCents: number;
}

export interface QuoteTotals {
  /** Rivit, jotka lasketaan tarjouksen summaan. */
  summedLines: ParsedLine[];
  /** Asiakkaan suoraan maksamat kulut. */
  customerLines: ParsedLine[];
  netCents: number;
  vatGroups: VatGroup[];
  vatCents: number;
  grossCents: number;
  /** Onko jollakin summaan kuuluvalla rivillä ALV 0 %. */
  hasZeroVat: boolean;
}
