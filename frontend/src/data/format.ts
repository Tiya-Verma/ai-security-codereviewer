const MINUS = '−';

/** Rates (precision, recall, ...) as stored by the benchmark, shown to 2 decimals. */
export const fmtRate = (x: number) => x.toFixed(2);

/** A plain signed change: "+0.29", "−0.07", "0.00", or "+5" for counts. */
export function fmtDelta(before: number, after: number, kind: 'rate' | 'count'): string {
  const d = after - before;
  const text = kind === 'rate' ? Math.abs(d).toFixed(2) : String(Math.abs(d));
  if (Number(text) === 0) return text;
  return `${d > 0 ? '+' : MINUS}${text}`;
}
