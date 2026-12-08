import type { Lang } from './i18n';

export const AF_EVERYDAY = 0.3;

export type AffordInput = { income?: unknown; loans?: unknown; other?: unknown; price?: unknown };

export type Afford = {
  state: 'idle' | 'yes' | 'no';
  title: string;
  reason: string;
  income: number;
  committed: number;
  everyday: number;
  spare: number;
  share: number;
  price: number;
  months: number;
};

export function afNum(s: unknown): number | null {
  if (s == null) return null;
  const t = String(s).replace(/[^0-9.]/g, '');
  if (t === '' || t === '.') return null;
  const n = parseFloat(t);
  return isFinite(n) ? Math.min(n, 99999999) : null;
}

export function rm(n: number): string {
  return 'RM ' + Math.round(n).toLocaleString('en-US');
}

type Words = {
  idleTitle: string;
  idleReason: string;
  yesTitle: string;
  noTitle: string;
  nothingLeft: string;
  easy: (pct: number, spare: string) => string;
  tight: (pct: number, spare: string) => string;
  tooMuch: (spare: string) => string;
  overTwoYears: string;
  inMonths: (months: number) => string;
};

const WORDS: Record<Lang, Words> = {
  en: {
    idleTitle: 'Add your numbers',
    idleReason: "Fill in your monthly income and the price, and I'll tell you if it fits.",
    yesTitle: 'You can afford it',
    noTitle: 'Probably not right now',
    nothingLeft: 'Your payments and everyday costs already use your whole income, so nothing is left over for this.',
    easy: (pct, spare) => `It's about ${pct}% of the ${spare} you have free each month after your payments and everyday costs.`,
    tight: (pct, spare) => `It fits, but it would use ${pct}% of the ${spare} you have free each month. Worth a second thought.`,
    tooMuch: (spare) => `It's more than the ${spare} you have free each month after your payments and everyday costs.`,
    overTwoYears: 'Setting that aside each month, it would take over two years.',
    inMonths: (months) => `Setting that aside each month, you'd get there in about ${months} months.`,
  },
  ms: {
    idleTitle: 'Masukkan angka anda',
    idleReason: 'Isi pendapatan bulanan anda dan harganya, dan saya akan memberitahu anda sama ada anda mampu membelinya.',
    yesTitle: 'Anda mampu membelinya',
    noTitle: 'Mungkin bukan sekarang',
    nothingLeft: 'Bayaran dan kos harian anda sudah menggunakan seluruh pendapatan anda, jadi tiada baki untuk ini.',
    easy: (pct, spare) => `Ia kira-kira ${pct}% daripada baki bebas anda sebanyak ${spare} setiap bulan selepas bayaran dan kos harian.`,
    tight: (pct, spare) => `Masih dalam kemampuan anda, tetapi ia akan menggunakan ${pct}% daripada baki bebas anda sebanyak ${spare} setiap bulan. Patut difikirkan semula.`,
    tooMuch: (spare) => `Ia melebihi baki bebas anda sebanyak ${spare} setiap bulan selepas bayaran dan kos harian.`,
    overTwoYears: 'Jika anda mengetepikan baki itu setiap bulan, ia akan mengambil masa lebih daripada dua tahun.',
    inMonths: (months) => `Jika anda mengetepikan baki itu setiap bulan, anda akan dapat membelinya dalam masa kira-kira ${months} bulan.`,
  },
};

export function afford(v: AffordInput, lang: Lang = 'en'): Afford {
  const w = WORDS[lang] ?? WORDS.en;
  const income = afNum(v.income);
  const price = afNum(v.price);
  const loans = afNum(v.loans) || 0;
  const other = afNum(v.other) || 0;
  const out: Afford = {
    state: 'idle',
    title: w.idleTitle,
    reason: w.idleReason,
    income: income || 0,
    committed: loans + other,
    everyday: 0,
    spare: 0,
    share: 0,
    price: price || 0,
    months: 0,
  };
  if (!income || !price) return out;
  out.everyday = income * AF_EVERYDAY;
  out.spare = income - out.committed - out.everyday;
  out.share = out.spare > 0 ? price / out.spare : Infinity;
  if (out.spare <= 0) {
    out.state = 'no';
    out.title = w.noTitle;
    out.reason = w.nothingLeft;
  } else if (price <= out.spare) {
    out.state = 'yes';
    out.title = w.yesTitle;
    const pct = Math.max(1, Math.round(out.share * 100));
    out.reason = out.share <= 0.5 ? w.easy(pct, rm(out.spare)) : w.tight(pct, rm(out.spare));
  } else {
    out.state = 'no';
    out.title = w.noTitle;
    out.months = Math.ceil(price / out.spare);
    out.reason = `${w.tooMuch(rm(out.spare))} ${out.months > 24 ? w.overTwoYears : w.inMonths(out.months)}`;
  }
  return out;
}
