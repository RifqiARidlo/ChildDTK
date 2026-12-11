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
    // O-15 diputuskan 6 Des 2026: "risiko BB lebih" = info, sama dengan "berisiko gizi lebih" di BB/TB.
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
  version: "2026-12-06",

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
    /**
     * O-02 (6 Des 2026): Permenkes 2/2020 Lampiran hlm. 76 meminta perhatian bila "garis pertumbuhan anak memotong
     * salah satu garis Z-score". Menggantikan ambang turun 0,5 SD yang tidak bersumber.
     */
    /**
     * O-02 diputuskan 10 Des 2026 (D-040): turun ≥ 1 z-score pada berat, BB/PB–BB/TB (atau IMT) = faltering weight.
     * Kersten HB et al., AAP & NASPGHAN, "Clinical Practice Guideline for Diagnosis and Management of Faltering
     * Weight", Pediatrics 2026, doi:10.1542/peds.2025-075764. Panjang/tinggi tidak termasuk kriteria ini; penurunan
     * PB/U–TB/U tetap tertangkap lewat Z_CROSS. Menggantikan 0,5 SD (D-014) yang tidak bersumber.
     */
    zDrop: {
      value: 1,
      indicators: ["wfa", "wflh"] as const,
      provisional: false,
      source: "AAP & NASPGHAN 2026: turun ≥ 1 z-score",
    },
    // DECISION O-02: pilihan garis −1, −2, −3 (bukan 0 atau garis atas) adalah tafsiran tim.
    zCross: {
      lines: [-1, -2, -3],
      provisional: true,
      source: "Permenkes 2/2020 Lampiran hlm. 76: garis pertumbuhan memotong garis z-score",
    },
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
    // D-042 (masukan dr. Rahmah, 11 Des 2026): merah = tata laksana/rujukan, kuning = edukasi + protein hewani.
    recommendations: {
      CLS_BAHAYA:
        "Perlu tata laksana: rujuk segera ke Puskesmas. Dokter Puskesmas menilai tata laksana medis (mis. makanan/susu tinggi kalori) atau rujukan ke rumah sakit.",
      CLS_RISIKO:
        "Perlu tata laksana: rujuk ke Puskesmas untuk pemeriksaan dokter dan tata laksana, bukan sekadar konseling.",
      WT_NOT_GAIN_2X:
        "Saran: edukasi pemberian makan dan tambah protein hewani; tanyakan pola makan & sakit 2 bulan terakhir; timbang lagi bulan depan.",
      WT_NOT_GAIN_1X: "Saran: tanyakan pola makan & sakit bulan ini, edukasi pemberian makan, timbang lagi bulan depan.",
      Z_CROSS: "Saran: ukur ulang untuk memastikan, lalu edukasi pemberian makan dan tambah protein hewani.",
      Z_DROP: "Saran: ukur ulang untuk memastikan, lalu edukasi pemberian makan dan tambah protein hewani.",
      Z_NEAR_MINUS2: "Saran: edukasi pemberian makan dan tambah protein hewani, ukur ulang bulan depan.",
    },
  },

  prenatal: {
    muac: { minCm: 23.5, provisional: false, source: "Pedoman Pelayanan Antenatal Terpadu (Kemenkes 2020) hlm. 61: LiLA < 23,5 cm = KEK" },
    hb: { minGdl: 11, provisional: false, source: "Pedoman Pelayanan Antenatal Terpadu (Kemenkes 2020) hlm. 24, Bagan 1: anemia Hb < 11 g/dL" },
    // DECISION O-04: < 145 cm adalah angka di semua sumber yang ditemukan (Buku KIA edisi lama dan KSPR Poedji Rochjati,
    // dikutip sumber sekunder). Buku KIA 2024 hlm. 97 hanya meminta tinggi badan diukur, tanpa angka. Tetap sementara
    // sampai halaman Buku KIA lama / KSPR difoto bidan.
    height: { minCm: 145, provisional: true, source: "Ambang sementara O-04 (Buku KIA lama/KSPR, dikutip sekunder)" },
    age: { minYears: 20, maxYears: 35, provisional: false, source: "Pedoman Pelayanan Antenatal Terpadu (Kemenkes 2020) hlm. 50, Tabel 2: usia < 20 atau > 35 tahun" },
    // Faktor risiko "anak terkecil ≤ 2 tahun" dibaca sebagai jarak kehamilan ≤ 24 bulan.
    interval: { maxRiskMonths: 24, provisional: false, source: "Pedoman Pelayanan Antenatal Terpadu (Kemenkes 2020) hlm. 8: anak terkecil ≤ 2 tahun" },
  },

  mdd: {
    minGroups: 5,
    ageMonths: { min: 6, max: 23 },
    source: "WHO/UNICEF Minimum Dietary Diversity 6–23 bulan",
  },

  /**
   * K-07. Aturan bertanda IYCF mengikuti WHO & UNICEF (2021), Indicators for assessing infant and young child
   * feeding practices (indikator 6–23 bulan). Kehabisan pangan dan sakit belum punya sumber (O-11).
   */
  feeding: {
    minMeals: [
      { minMonths: 6, maxMonths: 8, meals: 2 },
      { minMonths: 9, maxMonths: 23, meals: 3 },
    ],
    /** MMF anak tidak menyusu: ≥ 4 kali makan atau minum susu, minimal 1 kali makan. */
    nonBreastfedMinFeeds: 4,
    iycfAgeMonths: { min: 6, max: 23 },
    rules: {
      MDD_LOW: {
        action: "Konseling keragaman pangan: tambahkan kelompok pangan yang belum ada dari bahan lokal.",
        source: "WHO & UNICEF 2021, indikator MDD",
        provisional: false,
      },
      NO_ANIMAL: {
        action: "Konseling pangan hewani lokal (telur, ikan, ayam, atau hati) di menu anak.",
        source: "WHO & UNICEF 2021, indikator EFF (telur dan/atau daging, ikan, unggas)",
        provisional: false,
      },
      MEAL_FREQ_LOW: {
        action: "Konseling frekuensi makan sesuai usia anak.",
        source: "WHO & UNICEF 2021, indikator MMF",
        provisional: false,
      },
      ZERO_VEG_FRUIT: {
        action: "Konseling sayur dan buah lokal: tambahkan sayur atau buah di setiap makan.",
        source: "WHO & UNICEF 2021, indikator ZVF",
        provisional: false,
      },
      SWEET_DRINK: {
        action: "Konseling: ganti minuman manis (teh manis, sirup, susu rasa, jus) dengan ASI atau air putih.",
        source: "WHO & UNICEF 2021, indikator SwB",
        provisional: false,
      },
      UNHEALTHY_FOOD: {
        action: "Konseling: batasi permen, kue manis, keripik, gorengan, dan mi instan; ganti dengan selingan dari bahan lokal.",
        source: "WHO & UNICEF 2021, indikator UFC",
        provisional: false,
      },
      // DECISION O-11: belum ada sumber (menunggu SLR Ria).
      FOOD_INSECURE: {
        action: "Koordinasi dengan bidan/desa untuk bantuan pangan atau PMT lokal.",
        source: "Aturan sementara tim (O-11)",
        provisional: true,
      },
      // O-11 sebagian diputuskan 10 Des 2026 (D-040): Buku KIA 2024 hlm. 87–88 "Perawatan Anak Sakit".
      RECENT_ILLNESS: {
        action:
          "Saat dan setelah sakit: beri ASI dan makan lebih sering (tambah 1–2 kali dari biasanya, porsi tidak sampai terlalu kenyang) dan lebih beragam. Segera ke fasilitas kesehatan bila ada tanda bahaya, lalu pantau berat badan di kunjungan berikutnya.",
        source: "Buku KIA 2024 hlm. 87–88 (Perawatan Anak Sakit)",
        provisional: false,
      },
    },
  },


  // Trimester (O-16 sebagian, 6 Des 2026): I 0–12 minggu, II > 12–24 minggu, III > 24 minggu (Pedoman Pelayanan Antenatal Terpadu (Kemenkes 2020) hlm. 7).
  // O-16 diputuskan 10 Des 2026 (D-040): perkiraan lahir = HPHT + 280 hari, konvensi ACOG Committee Opinion No. 700
  // (2017, ditegaskan ulang 2025). Buku KIA 2024 hlm. 99 menghitung HPL dari HPHT bila siklus haid teratur; USG trimester 1
  // lebih akurat. Batas trimester: lihat O-26 (Buku KIA 2024 hlm. 96 memakai 13–28 minggu untuk trimester II).
  pregnancy: { termDays: 280, trimester1ToWeek: 12, trimester2ToWeek: 24, provisional: false },
} as const;

/**
 * O-09 diputuskan dari sumber (6 Des 2026): 1 tablet tambah darah per hari selama hamil dan nifas
 * (Permenkes 41/2014 hlm. 50), minimal 90 tablet selama hamil (Permenkes 21/2021 Pasal 13 ayat 7 huruf g).
 */
export const TTD_REMINDER = "Minum 1 tablet tambah darah hari ini";
