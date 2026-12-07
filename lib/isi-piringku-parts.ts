/**
 * Proporsi Isi Piringku versi dewasa (Permenkes 41/2014 hlm. 84; O-21 masih terbuka untuk versi anak).
 * `groups` = kelompok pangan MDD yang dipakai untuk memilih resep terkait. `note` dari kartu Materi 2
 * (Permenkes 41/2014 hlm. 84); `examples` = kunci bahan di content/food-items.json.
 */
export const PLATE_PARTS = [
  {
    key: "pokok",
    label: "Makanan pokok",
    fraction: "1/3",
    share: 1 / 3,
    groups: [2],
    lesson: "gizi-seimbang",
    note: "2/3 dari setengah piring untuk makanan pokok dan lauk pauk.",
    examples: ["nasi", "jagung", "kentang", "singkong", "ubi-jalar-merah"],
  },
  {
    key: "sayur",
    label: "Sayur",
    fraction: "1/3",
    share: 1 / 3,
    groups: [7, 8],
    lesson: "sayur-buah",
    note: "2/3 dari setengah piring untuk sayur dan buah.",
    examples: ["bayam", "wortel", "kangkung", "daun-kelor", "buncis"],
  },
  {
    key: "lauk",
    label: "Lauk pauk",
    fraction: "1/6",
    share: 1 / 6,
    groups: [3, 5, 6],
    lesson: "pangan-hewani",
    note: "1/3 dari setengah piring untuk makanan pokok dan lauk pauk.",
    examples: ["ikan", "telur-ayam", "ayam", "tempe", "tahu"],
  },
  {
    key: "buah",
    label: "Buah",
    fraction: "1/6",
    share: 1 / 6,
    groups: [7, 8],
    lesson: "sayur-buah",
    note: "1/3 dari setengah piring untuk sayur dan buah.",
    examples: ["pisang", "jeruk", "mangga"],
  },
] as const;

export type PlatePartKey = (typeof PLATE_PARTS)[number]["key"];

export type PlateLinks = Record<
  PlatePartKey,
  { lesson: { href: string; title: string } | null; recipes: { href: string; title: string }[] }
>;

export type PlateExamples = Record<PlatePartKey, string[]>;
