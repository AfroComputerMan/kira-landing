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

export function afford(v: AffordInput): Afford {
  const income = afNum(v.income);
  const price = afNum(v.price);
  const loans = afNum(v.loans) || 0;
  const other = afNum(v.other) || 0;
  const out: Afford = {
    state: 'idle',
    title: 'Add your numbers',
    reason: "Fill in your monthly income and the price, and I'll tell you if it fits.",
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
    out.title = 'Probably not right now';
    out.reason = 'Your payments and everyday costs already use your whole income, so nothing is left over for this.';
  } else if (price <= out.spare) {
    out.state = 'yes';
    out.title = 'You can afford it';
    const pct = Math.max(1, Math.round(out.share * 100));
    out.reason =
      out.share <= 0.5
        ? `It's about ${pct}% of the ${rm(out.spare)} you have free each month after your payments and everyday costs.`
        : `It fits, but it would use ${pct}% of the ${rm(out.spare)} you have free each month. Worth a second thought.`;
  } else {
    out.state = 'no';
    out.title = 'Probably not right now';
    out.months = Math.ceil(price / out.spare);
    out.reason =
      `It's more than the ${rm(out.spare)} you have free each month after your payments and everyday costs. ` +
      (out.months > 24
        ? 'Setting that aside each month, it would take over two years.'
        : `Setting that aside each month, you'd get there in about ${out.months} months.`);
  }
  return out;
}
