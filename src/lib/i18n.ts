export type Lang = 'en' | 'ms';

export function prefersMalay(languages: readonly string[]): boolean {
  for (const tag of languages) {
    const primary = String(tag).split('-')[0].toLowerCase();
    if (primary === 'ms') return true;
    if (primary === 'en') return false;
  }
  return false;
}
