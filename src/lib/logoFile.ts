import type { ParseResult } from '../types';
import { isAllowedLogoDataUrl, LOGO_ERRORS, validateLogoFile } from './logo';

// Selaimen tiedostorajapintoja käyttävät apufunktiot logon lukemiseen.

/** Lukee tiedoston ensimmäiset tavut tunnistusta varten. */
async function readHeader(file: File, length = 12): Promise<Uint8Array> {
  const buffer = await file.slice(0, length).arrayBuffer();
  return new Uint8Array(buffer);
}

/** FileReader muutetaan Promiseksi, jotta sitä voi käyttää await-sanalla. */
function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      // result voi olla string, ArrayBuffer tai null, joten tyyppi tarkistetaan.
      if (typeof reader.result === 'string') resolve(reader.result);
      else reject(new Error('Tiedostoa ei voitu lukea.'));
    };
    reader.onerror = () => reject(reader.error ?? new Error('Tiedostoa ei voitu lukea.'));
    reader.readAsDataURL(file);
  });
}

/** Varmistaa, että selain oikeasti osaa avata kuvan. */
function loadImage(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => (image.naturalWidth > 0 ? resolve() : reject(new Error('Tyhjä kuva.')));
    image.onerror = () => reject(new Error('Kuvaa ei voitu avata.'));
    image.src = src;
  });
}

/** Tarkistaa ja lukee logon. Onnistuessa palauttaa data-URL:n. */
export async function prepareLogo(file: File): Promise<ParseResult<string>> {
  try {
    const error = validateLogoFile(file, await readHeader(file));
    if (error) return { ok: false, error };

    const dataUrl = await readAsDataUrl(file);
    if (!isAllowedLogoDataUrl(dataUrl)) return { ok: false, error: LOGO_ERRORS.type };

    await loadImage(dataUrl);
    return { ok: true, value: dataUrl };
  } catch {
    return { ok: false, error: LOGO_ERRORS.load };
  }
}
