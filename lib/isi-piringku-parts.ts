/**
 * Proporsi Isi Piringku versi dewasa (Permenkes 41/2014 hlm. 84; O-21 masih terbuka untuk versi anak).
 * `groups` = kelompok pangan MDD yang dipakai untuk memilih resep terkait.
 */
export const PLATE_PARTS = [
  { key: "pokok", label: "Makanan pokok", fraction: "1/3", share: 1 / 3, groups: [2], lesson: "gizi-seimbang" },
  { key: "sayur", label: "Sayur", fraction: "1/3", share: 1 / 3, groups: [7, 8], lesson: "sayur-buah" },
  { key: "lauk", label: "Lauk pauk", fraction: "1/6", share: 1 / 6, groups: [3, 5, 6], lesson: "pangan-hewani" },
  { key: "buah", label: "Buah", fraction: "1/6", share: 1 / 6, groups: [7, 8], lesson: "sayur-buah" },
] as const;

export type PlatePartKey = (typeof PLATE_PARTS)[number]["key"];

export type PlateLinks = Record<
  PlatePartKey,
  { lesson: { href: string; title: string } | null; recipes: { href: string; title: string }[] }
>;
