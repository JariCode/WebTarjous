// Kenttien enimmäispituudet merkkeinä yhdessä paikassa.

export const MAX_TEXT = 200; // nimet, yritys, Y-tunnus, sähköposti, puhelin, tarjouksen numero
export const MAX_DESCRIPTION = 300; // rivin kuvaus
export const MAX_UNIT = 20; // yksikkö
export const MAX_NUMBER = 20; // määrä, hinta, ALV %, voimassa päivinä
export const MAX_VAT_REASON = 300; // ALV 0 % -peruste
export const MAX_NOTES = 2000; // lisätiedot

/**
 * Tallennetun kentän ehdoton yläraja. Kaikki yllä olevat rajat ovat tätä pienempiä,
 * joten lomakkeelta syötetty kenttä ei voi koskaan ylittää sitä.
 */
export const MAX_STORED_FIELD = 5000;
