export function normalizeText(
  input: string,
  opts: { caseInsensitive: boolean; trimWhitespace: boolean }
): string {
  let s = input ?? '';
  if (opts.trimWhitespace) s = s.trim().replace(/\s+/g, ' ');
  s = s.normalize('NFC');
  if (opts.caseInsensitive) s = s.toLocaleLowerCase();
  return s;
}

export function parseLocaleNumber(input: string): number {
  if (typeof input !== 'string') return NaN;
  const cleaned = input.trim().replace(/\s/g, '').replace(',', '.');
  if (cleaned === '' || cleaned === '-' || cleaned === '.') return NaN;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : NaN;
}

export function roundTo(value: number, decimals = 2): number {
  const factor = 10 ** decimals;
  return Math.round((value + Number.EPSILON) * factor) / factor;
}
