// Päivämäärät käsitellään merkkijonoina muodossa VVVV-KK-PP.
// Laskenta tehdään UTC-ajassa, jotta kesäaika ei siirrä päivää.

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

/** Tämä päivä paikallisessa ajassa. */
export function todayIso(): string {
  const now = new Date();
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/** Palauttaa päivän UTC-millisekunteina tai null, jos päivä on virheellinen. */
function toUtc(iso: string): number | null {
  const match = ISO_DATE.exec(iso);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const time = Date.UTC(year, month - 1, day);
  const check = new Date(time);
  // Hylätään esim. 31.2., jonka Date muuttaisi maaliskuulle.
  if (check.getUTCFullYear() !== year || check.getUTCMonth() !== month - 1 || check.getUTCDate() !== day) {
    return null;
  }
  return time;
}

export function isValidIsoDate(iso: string): boolean {
  return toUtc(iso) !== null;
}

/** Lisää päiviä päivämäärään. */
export function addDaysIso(iso: string, days: number): string | null {
  const time = toUtc(iso);
  if (time === null) return null;
  const result = new Date(time + days * 86_400_000);
  return `${result.getUTCFullYear()}-${pad(result.getUTCMonth() + 1)}-${pad(result.getUTCDate())}`;
}

/** 2027-01-21 → 21.1.2027 */
export function formatDateFi(iso: string): string {
  const match = ISO_DATE.exec(iso);
  if (!match) return '';
  return `${Number(match[3])}.${Number(match[2])}.${match[1]}`;
}
