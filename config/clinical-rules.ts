/**
 * SEMUA ambang klinis ada di file ini. Nilai dengan `provisional: true` menunggu
 * keputusan di docs/DECISIONS.md dan wajib berlabel "ambang sementara" di UI.
 */
export type StatusLevel = "normal" | "waspada" | "risiko" | "bahaya" | "info";
export type Indicator = "lhfa" | "wfa" | "wflh";

/** Kategori berlaku bila z < `below`, atau z <= `below` bila `inclusive`. */
export type CategoryBand = {
  code: string;
  label: string;
  status: StatusLevel;
  below: number;
  inclusive: boolean;
};

const classification: Record<Indicator, readonly CategoryBand[]> = {
  lhfa: [
    { code: "sangat_pendek", label: "Sangat pendek", status: "bahaya", below: -3, inclusive: false },
    { code: "pendek", label: "Pendek", status: "risiko", below: -2, inclusive: false },
    { code: "normal", label: "Normal", status: "normal", below: 3, inclusive: true },
    { code: "tinggi", label: "Tinggi", status: "info", below: Infinity, inclusive: true },
  ],
  wfa: [
    { code: "bb_sangat_kurang", label: "BB sangat kurang", status: "bahaya", below: -3, inclusive: false },
    { code: "bb_kurang", label: "BB kurang", status: "risiko", below: -2, inclusive: false },
    { code: "bb_normal", label: "BB normal", status: "normal", below: 1, inclusive: true },
    // DECISION O-15: warna "risiko BB lebih" belum disebut di ARCHITECTURE §7.4.
    { code: "risiko_bb_lebih", label: "Risiko BB lebih", status: "info", below: Infinity, inclusive: true },
  ],
  wflh: [
    { code: "gizi_buruk", label: "Gizi buruk", status: "bahaya", below: -3, inclusive: false },
    { code: "gizi_kurang", label: "Gizi kurang", status: "risiko", below: -2, inclusive: false },
    { code: "gizi_baik", label: "Gizi baik", status: "normal", below: 1, inclusive: true },
    { code: "berisiko_gizi_lebih", label: "Berisiko gizi lebih", status: "info", below: 2, inclusive: true },
    { code: "gizi_lebih", label: "Gizi lebih", status: "info", below: 3, inclusive: true },
    { code: "obesitas", label: "Obesitas", status: "info", below: Infinity, inclusive: true },
  ],
};

export const clinicalRules = {
  version: "2026-12-01",

  measurement: {
    maxAgeDays: 1856,
    maxRegisterAgeMonths: 59,
    // Flag nilai tidak masuk akal, ARCHITECTURE §7.3 (WHO).
    flags: {
      lhfa: { min: -6, max: 6 },
      wfa: { min: -6, max: 5 },
      wflh: { min: -5, max: 5 },
    },
  },

  // O-06 diputuskan 6 Des 2026: dicek terhadap Lampiran Bab II huruf B (Berita Negara 2020 No. 7, hlm. 14).
  classification: {
    provisional: false,
    source: "Permenkes No. 2 Tahun 2020",
    bands: classification,
  },

  ews: {
    // O-02 (Indyra, 6 Des 2026): belum ada sumber resmi untuk 0,5 SD.
    zDrop: { value: 0.5, provisional: true },
    // O-02 diputuskan tim: Waspada bila z < −1,5 SD (rujukan tim: Buku KIA/KMS).
    nearMinus2: { value: -1.5, provisional: false },
    /**
     * O-03 diputuskan tim: "naik" = kenaikan BB sejak penimbangan bulan lalu ≥ KBM.
     * KBM dibaca tim dari KMS Buku KIA, per jenis kelamin; usia bulan saat ditimbang.
     * Bulan tanpa nilai (perempuan 0 bulan) tidak dinilai.
     */
    weightGain: {
      source: "KMS Buku KIA, dibaca tim (O-03, 6 Des 2026)",
      kbm: {
        P: [
          { minMonths: 1, maxMonths: 3, grams: 900 },
          { minMonths: 4, maxMonths: 6, grams: 600 },
          { minMonths: 7, maxMonths: 9, grams: 450 },
          { minMonths: 10, maxMonths: 11, grams: 300 },
          { minMonths: 12, maxMonths: 24, grams: 200 },
        ],
        L: [
          { minMonths: 0, maxMonths: 2, grams: 900 },
          { minMonths: 3, maxMonths: 5, grams: 600 },
          { minMonths: 6, maxMonths: 8, grams: 450 },
          { minMonths: 9, maxMonths: 11, grams: 300 },
          { minMonths: 12, maxMonths: 24, grams: 200 },
        ],
      },
      // DECISION O-03: usia > 24 bulan belum dicek di Buku KIA; tim memakai 200 g dari literatur.
      after24: { grams: 200, provisional: true },
    },
    // O-14 diputuskan tim: BB/U ikut memicu (KMS memakai posisi BB di kurva).
    indicators: ["lhfa", "wfa", "wflh"] as const,
    recommendations: {
      CLS_BAHAYA: "Saran: rujuk ke Puskesmas minggu ini.",
      CLS_RISIKO: "Saran: konseling pemberian makan + PMT lokal, ukur ulang bulan depan.",
      WT_NOT_GAIN_2X: "Saran: tanyakan pola makan & sakit 2 bulan terakhir.",
      WT_NOT_GAIN_1X: "Saran: tanyakan pola makan & sakit bulan ini, timbang lagi bulan depan.",
      Z_DROP: "Saran: ukur ulang untuk memastikan, lalu konseling.",
      Z_NEAR_MINUS2: "Saran: konseling pemberian makan, ukur ulang bulan depan.",
    },
  },

  prenatal: {
    muac: { minCm: 23.5, provisional: false, source: "Ambang KEK yang lazim dipakai" },
    hb: { minGdl: 11, provisional: false, source: "Ambang anemia kehamilan yang lazim dipakai" },
    // DECISION O-04
    height: { minCm: 150, provisional: true, source: "Ambang sementara O-04" },
    // DECISION O-04
    age: { minYears: 20, maxYears: 35, provisional: true, source: "Ambang sementara O-04" },
    // DECISION O-04
    interval: { minMonths: 24, provisional: true, source: "Ambang sementara O-04" },
  },

  mdd: {
    minGroups: 5,
    ageMonths: { min: 6, max: 23 },
    source: "WHO/UNICEF Minimum Dietary Diversity 6–23 bulan",
  },

  // DECISION O-11: aturan rekomendasi menunggu SLR/pedoman.
  feeding: {
    provisional: true,
    minMeals: [
      { minMonths: 6, maxMonths: 8, meals: 2 },
      { minMonths: 9, maxMonths: 23, meals: 3 },
    ],
    minMealsSource: "Permenkes 41/2014, tabel Figma I-02",
    actions: {
      MDD_LOW: "Konseling keragaman pangan: tambahkan kelompok pangan yang belum ada dari bahan lokal.",
      NO_ANIMAL: "Konseling pangan hewani lokal (telur, ikan, ayam, atau hati) di menu anak.",
      MEAL_FREQ_LOW: "Konseling frekuensi makan sesuai usia anak.",
      FOOD_INSECURE: "Koordinasi dengan bidan/desa untuk bantuan pangan atau PMT lokal.",
      RECENT_ILLNESS: "Anjurkan periksa ke tenaga kesehatan dan pantau berat badan di kunjungan berikutnya.",
    },
  },

  // DECISION O-16: batas trimester dan lama kehamilan menunggu verifikasi bidan.
  pregnancy: { termDays: 280, trimester2FromWeek: 14, trimester3FromWeek: 28, provisional: true },
} as const;

/**
 * O-09 diputuskan dari sumber (6 Des 2026): 1 tablet tambah darah per hari selama hamil dan nifas
 * (Permenkes 41/2014 hlm. 50), minimal 90 tablet selama hamil (Permenkes 21/2021 Pasal 13 ayat 7 huruf g).
 */
export const TTD_REMINDER = "Minum 1 tablet tambah darah hari ini";
