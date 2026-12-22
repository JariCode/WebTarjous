/** Yhdistää CSS-luokat ja jättää tyhjät pois: cx('a', false, 'b') → "a b". */
export function cx(...names: Array<string | false | null | undefined>): string {
  return names.filter(Boolean).join(' ');
}
