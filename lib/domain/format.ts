/** Format angka Indonesia: koma desimal dan tanda minus tipografis. */
export function formatNumber(value: number, decimals = 1): string {
  const fixed = Math.abs(value).toFixed(decimals);
  const negative = value < 0 && Number(fixed) !== 0;
  return `${negative ? "−" : ""}${fixed.replace(".", ",")}`;
}

/** Berat: minimal 1 desimal, 2 bila perlu (9 → "9,0", 8.35 → "8,35"). */
export function formatWeight(kg: number): string {
  return formatNumber(kg, Math.round(kg * 100) % 10 === 0 ? 1 : 2);
}

export function formatZ(z: number, decimals = 2): string {
  const positive = z > 0 && Number(z.toFixed(decimals)) !== 0;
  return `${positive ? "+" : ""}${formatNumber(z, decimals)} SD`;
}

/** "9,0" atau "9.0" menjadi 9. null bila bukan angka positif. */
export function parseDecimal(text: string): number | null {
  const clean = text.trim().replace(",", ".");
  return /^\d+(\.\d+)?$/.test(clean) ? Number(clean) : null;
}

/** Rasio 0–1 jadi persen gaya Indonesia tanpa desimal bila bulat, mis. 0.125 → "12,5%". */
export function formatPercent(ratio: number): string {
  const pct = Math.round(ratio * 1000) / 10;
  return `${Number.isInteger(pct) ? pct : formatNumber(pct, 1)}%`;
}
