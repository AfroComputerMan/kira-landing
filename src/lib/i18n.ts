export type Lang = 'en' | 'ms';

export const OG: Record<Lang, { locale: string; image: string; alt: string }> = {
  en: {
    locale: 'en_MY',
    image: '/og.png',
    alt: 'Kira Kira, an offline personal finance app for Malaysia that reads bank PDF statements on your phone',
  },
  ms: {
    locale: 'ms_MY',
    image: '/og-ms.png',
    alt: 'Kira Kira, aplikasi kewangan luar talian untuk Malaysia yang membaca penyata PDF bank di telefon anda',
  },
};

export function prefersMalay(languages: readonly string[]): boolean {
  for (const tag of languages) {
    const primary = String(tag).split('-')[0].toLowerCase();
    if (primary === 'ms') return true;
    if (primary === 'en') return false;
  }
  return false;
}
