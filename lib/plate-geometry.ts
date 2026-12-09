import { PLATE_PARTS } from "@/lib/isi-piringku-parts";

/**
 * Geometri piring Isi Piringku dalam viewBox 0 0 100 100 (pusat 50,50). `t` = pecahan putaran searah jarum jam
 * dari atas. Dipakai ilustrasi Isi Piringku dan game Main Bareng Piri supaya pembagiannya selalu sama.
 */
export const platePoint = (t: number, r: number) => ({
  x: 50 + r * Math.sin(2 * Math.PI * t),
  y: 50 - r * Math.cos(2 * Math.PI * t),
});

export function plateSlice(from: number, to: number, r: number): string {
  const a = platePoint(from, r);
  const b = platePoint(to, r);
  const large = to - from > 0.5 ? 1 : 0;
  return `M50 50 L${a.x.toFixed(2)} ${a.y.toFixed(2)} A${r} ${r} 0 ${large} 1 ${b.x.toFixed(2)} ${b.y.toFixed(2)} Z`;
}

/** Awal tiap bagian (pecahan putaran), urut PLATE_PARTS. */
export const PLATE_STARTS = PLATE_PARTS.map((_, i) => PLATE_PARTS.slice(0, i).reduce((sum, p) => sum + p.share, 0));
