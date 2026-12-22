// Logon tarkistukset puhtaina funktioina (ei selaimen rajapintoja).

export const MAX_LOGO_BYTES = 300 * 1024;

export const LOGO_ERRORS = {
  type: 'Vain PNG-, JPEG- ja WebP-kuvat käyvät.',
  size: 'Logo on liian suuri (enintään 300 kt).',
  load: 'Kuvaa ei voitu avata. Kokeile toista tiedostoa.',
  save: 'Logoa ei voitu tallentaa, kokeile pienempää kuvaa.',
} as const;

const LOGO_TYPES = ['image/png', 'image/jpeg', 'image/webp'] as const;

// (typeof LOGO_TYPES)[number] muodostaa taulukon arvoista union-tyypin:
// 'image/png' | 'image/jpeg' | 'image/webp'.
export type LogoMimeType = (typeof LOGO_TYPES)[number];

const DATA_URL_PREFIXES = LOGO_TYPES.map((type) => `data:${type};base64,`);

/** Tyyppivahti: true tarkoittaa, että merkkijono on jokin sallituista tyypeistä. */
export function isLogoMimeType(type: string): type is LogoMimeType {
  return (LOGO_TYPES as readonly string[]).includes(type);
}

function startsWith(bytes: Uint8Array, signature: readonly number[], offset = 0): boolean {
  return signature.every((byte, index) => bytes[offset + index] === byte);
}

/** Päättelee kuvatyypin tiedoston alun tunnistetavuista. */
export function detectLogoType(bytes: Uint8Array): LogoMimeType | null {
  if (startsWith(bytes, [0x89, 0x50, 0x4e, 0x47])) return 'image/png';
  if (startsWith(bytes, [0xff, 0xd8, 0xff])) return 'image/jpeg';
  // WebP: "RIFF" tavuissa 0–3 ja "WEBP" tavuissa 8–11.
  if (startsWith(bytes, [0x52, 0x49, 0x46, 0x46]) && startsWith(bytes, [0x57, 0x45, 0x42, 0x50], 8)) {
    return 'image/webp';
  }
  return null;
}

/**
 * Tarkistaa tiedoston tyypin, tunnistetavut ja koon.
 * Palauttaa virheilmoituksen tai null, jos tiedosto kelpaa.
 */
export function validateLogoFile(file: { type: string; size: number }, header: Uint8Array): string | null {
  if (!isLogoMimeType(file.type)) return LOGO_ERRORS.type;
  // Tiedoston sisällön pitää vastata ilmoitettua tyyppiä.
  if (detectLogoType(header) !== file.type) return LOGO_ERRORS.type;
  if (file.size > MAX_LOGO_BYTES) return LOGO_ERRORS.size;
  return null;
}

/** Hyväksyy vain PNG-, JPEG- ja WebP-muotoiset base64-data-URL:t. */
export function isAllowedLogoDataUrl(value: string): boolean {
  const prefix = DATA_URL_PREFIXES.find((candidate) => value.startsWith(candidate));
  if (!prefix) return false;
  const data = value.slice(prefix.length);
  return data.length > 0 && /^[A-Za-z0-9+/]+={0,2}$/.test(data);
}
