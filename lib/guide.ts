/** Isi panduan pengguna per peran. Teks saja; ikon dipetakan di komponen. */
export type GuideIcon =
  | "sprout"
  | "home"
  | "book"
  | "utensils"
  | "notebook"
  | "chart"
  | "bell"
  | "baby"
  | "calendar"
  | "ruler"
  | "alert"
  | "users"
  | "clipboard"
  | "report"
  | "userCog"
  | "help";

export type GuideStep = { icon: GuideIcon; title: string; body: string; href?: string; cta?: string };
export type GuideKind = "ibu-balita" | "ibu-hamil" | "kader" | "bidan" | "admin";

const DONE: GuideStep = {
  icon: "help",
  title: "Siap mulai",
  body: "Panduan ini bisa dibuka lagi kapan saja lewat tombol \"Panduan\". Semua isi aplikasi adalah edukasi umum, bukan diagnosis.",
};

const IBU_BALITA: GuideStep[] = [
  {
    icon: "sprout",
    title: "Selamat datang di SapaTumbuh",
    body: "Teman belajar gizi untuk si kecil: materi singkat, resep MP-ASI dari bahan lokal, catatan makan, dan hasil timbang dari Posyandu.",
  },
  {
    icon: "home",
    title: "Beranda",
    body: "Semua ringkasan ada di sini: materi yang perlu dilanjutkan, skor makan hari ini, hasil ukur terakhir, dan tips harian.",
    href: "/ibu/beranda",
    cta: "Buka Beranda",
  },
  {
    icon: "book",
    title: "Belajar 3 menit",
    body: "Tiap materi berisi 4 kartu pendek lalu kuis 3 soal. Lulus bila 2 soal benar, dan boleh diulang. Isinya menyesuaikan usia si kecil.",
    href: "/ibu/belajar",
    cta: "Buka Belajar",
  },
  {
    icon: "utensils",
    title: "Resep MP-ASI",
    body: "Pilih usia anak dan bahan yang ada di rumah. Resep dengan lauk hewani muncul paling atas.",
    href: "/ibu/resep",
    cta: "Buka Resep",
  },
  {
    icon: "notebook",
    title: "Catat makan",
    body: "Ketuk makanan yang dimakan si kecil hari ini. Aplikasi menghitung berapa dari 8 kelompok pangan yang sudah terpenuhi (target minimal 5) dan memberi saran.",
    href: "/ibu/catat",
    cta: "Buka Catat",
  },
  {
    icon: "chart",
    title: "Pantau tumbuh",
    body: "Hasil timbang dan ukur dari kader Posyandu muncul di beranda, lengkap dengan grafik. Ada pertanyaan? Tanyakan ke kader atau bidan.",
    href: "/ibu/tumbuh",
    cta: "Buka Pantau tumbuh",
  },
  DONE,
];

const IBU_HAMIL: GuideStep[] = [
  {
    icon: "sprout",
    title: "Selamat datang di SapaTumbuh",
    body: "Teman belajar gizi selama hamil: usia kehamilan, pengingat, materi per trimester, dan Isi Piringku.",
  },
  {
    icon: "baby",
    title: "Usia kehamilan",
    body: "Beranda menghitung usia kehamilan dan perkiraan lahir dari HPHT yang Ibu isi. Angkanya perkiraan; ikuti hasil pemeriksaan bidan.",
    href: "/ibu/beranda",
    cta: "Buka Beranda",
  },
  {
    icon: "bell",
    title: "Pengingat TTD dan periksa hamil",
    body: "Tandai tablet tambah darah setiap hari dan atur tanggal periksa kehamilan (ANC). Pengingat tampil di beranda.",
    href: "/ibu/beranda",
    cta: "Lihat pengingat",
  },
  {
    icon: "book",
    title: "Belajar per trimester",
    body: "Materi singkat dengan kuis 3 soal, dipilih sesuai trimester Ibu.",
    href: "/ibu/belajar",
    cta: "Buka Belajar",
  },
  {
    icon: "utensils",
    title: "Isi Piringku dan resep",
    body: "Ketuk bagian piring di beranda untuk membuka materinya. Resep MP-ASI bisa dipelajari dari sekarang untuk si kecil nanti.",
    href: "/ibu/resep",
    cta: "Buka Resep",
  },
  DONE,
];

const STAFF = (extra: GuideStep[]): GuideStep[] => [
  {
    icon: "sprout",
    title: "Selamat datang, petugas Posyandu",
    body: "SapaTumbuh menghitung z-score WHO dan kategori Permenkes 2/2020 dari BB dan TB/PB, lalu memberi peringatan dini. Semua data di demo ini fiktif.",
  },
  {
    icon: "calendar",
    title: "Hari ini",
    body: "Daftar anak di Posyandu Anda beserta status hari ini. Tombol \"Ukur\" muncul untuk anak yang belum diukur. Gunakan filter untuk melihat yang perlu perhatian.",
    href: "/kader/hari-ini",
    cta: "Buka Hari ini",
  },
  {
    icon: "ruler",
    title: "Ukur dan lihat hasil",
    body: "Isi BB, PB/TB, dan posisi ukur (berbaring/berdiri). Hasil menampilkan kategori + z-score tiap indikator, grafik pertumbuhan, dan peringatan yang terpicu.",
    href: "/kader/anak",
    cta: "Pilih anak",
  },
  {
    icon: "alert",
    title: "Peringatan dini",
    body: "Urut dari Bahaya, Risiko, lalu Waspada. Setiap peringatan menyebut aturan, angka, dan saran tindakan. Tandai \"ditindaklanjuti\" dengan catatan. Label \"ambang sementara\" berarti angkanya belum tervalidasi.",
    href: "/kader/peringatan",
    cta: "Buka Peringatan",
  },
  {
    icon: "users",
    title: "Daftar anak dan praktik makan",
    body: "Tambah anak baru, cari nama, dan isi kuesioner praktik makan untuk mendapat rekomendasi konseling beserta sumbernya.",
    href: "/kader/anak",
    cta: "Buka Daftar anak",
  },
  {
    icon: "report",
    title: "Laporan bulanan",
    body: "Ringkasan jumlah anak per kategori status gizi dan peringatan terbuka. Unduh CSV untuk dibuka di Excel.",
    href: "/kader/laporan",
    cta: "Buka Laporan",
  },
  ...extra,
  DONE,
];

const ANC: GuideStep = {
  icon: "clipboard",
  title: "ANC dan skor risiko prenatal",
  body: "Khusus bidan: isi kunjungan ANC. Setiap faktor risiko tampil dengan nilai, ambang, dan sumbernya. Skor ini bukan keputusan klinis.",
  href: "/kader/anc",
  cta: "Buka ANC",
};

export const GUIDES: Record<GuideKind, GuideStep[]> = {
  "ibu-balita": IBU_BALITA,
  "ibu-hamil": IBU_HAMIL,
  kader: STAFF([]),
  bidan: STAFF([ANC]),
  admin: STAFF([
    ANC,
    {
      icon: "userCog",
      title: "Kelola akun",
      body: "Khusus admin: buat akun kader, bidan, ibu, atau admin lain, lalu atur peran dan Posyandu-nya.",
      href: "/kader/akun",
      cta: "Buka Kelola akun",
    },
  ]),
};

/** Kunci localStorage: panduan tampil otomatis sekali per akun per perangkat. Naikkan versi bila isi berubah besar. */
export const guideStorageKey = (userId: string, kind: GuideKind) => `sapatumbuh:panduan:v1:${kind}:${userId}`;
export const GUIDE_OPEN_EVENT = "sapatumbuh:panduan";
