/**
 * Isi panduan bertahap per peran. Setiap langkah menyorot elemen nyata di layar
 * (`target` = nilai atribut `data-guide`) di halaman `page`; panduan berpindah halaman sendiri.
 * Langkah tanpa `target` tampil di tengah layar.
 */
import { features } from "@/config/features";
export type GuideIcon =
  | "sprout"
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
  | "help"
  | "salad"
  | "archive";

export type GuideStep = { icon: GuideIcon; title: string; body: string; page?: string; target?: string };
export type GuideKind = "ibu-balita" | "ibu-hamil" | "kader" | "bidan" | "faskes" | "admin";

const IBU_DONE: GuideStep = {
  icon: "help",
  title: "Profil Ibu",
  body: "Di Profil: lihat dan tambah data anak, hubungkan akun ke Posyandu, ganti kata sandi, buka panduan ini lagi, dan keluar. Isi aplikasi adalah edukasi umum, bukan diagnosis.",
  page: "/ibu/profil",
  target: "nav-profil",
};

const IBU_BALITA: GuideStep[] = [
  {
    icon: "sprout",
    title: "Selamat datang di SapaTumbuh",
    body: "Teman belajar gizi untuk si kecil. Ikuti panduan singkat ini untuk mengenal tiap fitur; bagian yang dibahas akan disorot.",
  },
  {
    icon: "book",
    title: "Lanjutkan belajar",
    body: "Materi berikutnya sesuai usia si kecil. Tiap materi 4 kartu pendek lalu kuis 3 soal, sekitar 3 menit.",
    page: "/ibu/beranda",
    target: "beranda-belajar",
  },
  {
    icon: "salad",
    title: "Keragaman pangan hari ini",
    body: "Berapa dari 8 kelompok pangan yang sudah dimakan si kecil hari ini. Targetnya minimal 5, lengkap dengan saran makan berikutnya.",
    page: "/ibu/beranda",
    target: "beranda-keragaman",
  },
  {
    icon: "chart",
    title: "Pantau tumbuh",
    body: "Hasil timbang dan ukur dari kader Posyandu muncul di sini, beserta grafiknya. Ada pertanyaan? Tanyakan ke kader atau bidan.",
    page: "/ibu/beranda",
    target: "beranda-tumbuh",
  },
  {
    icon: "book",
    title: "Menu Belajar",
    body: "Semua materi dikelompokkan per tahap usia. Kuis boleh diulang kapan saja.",
    page: "/ibu/belajar",
    target: "nav-belajar",
  },
  {
    icon: "utensils",
    title: "Cari resep MP-ASI",
    body: "Pilih usia anak dan ketuk bahan yang ada di rumah, atau tulis bahan lain sendiri. Resep dengan lauk hewani tampil paling atas.",
    page: "/ibu/resep",
    target: "resep-filter",
  },
  {
    icon: "notebook",
    title: "Catat makan",
    body: "Ketuk makanan yang dimakan si kecil hari ini, lalu simpan. Tidak ada di daftar? Tulis sendiri dan pilih kelompok pangannya.",
    page: "/ibu/catat",
    target: "catat-pilih",
  },
  IBU_DONE,
];

const IBU_HAMIL: GuideStep[] = [
  {
    icon: "sprout",
    title: "Selamat datang di SapaTumbuh",
    body: "Teman belajar gizi selama hamil. Ikuti panduan singkat ini; bagian yang dibahas akan disorot.",
  },
  {
    icon: "baby",
    title: "Usia kehamilan",
    body: "Dihitung dari HPHT yang Ibu isi, lengkap dengan perkiraan lahir. Angkanya perkiraan; ikuti hasil pemeriksaan bidan.",
    page: "/ibu/beranda",
    target: "hamil-usia",
  },
  {
    icon: "book",
    title: "Materi per trimester",
    body: "Materi singkat dengan kuis 3 soal, dipilih sesuai trimester Ibu. Yang disarankan diberi tanda.",
    page: "/ibu/beranda",
    target: "hamil-materi",
  },
  {
    icon: "bell",
    title: "Pengingat TTD dan periksa hamil",
    body: "Tandai tablet tambah darah setiap hari dan atur tanggal periksa kehamilan (ANC) berikutnya.",
    page: "/ibu/beranda",
    target: "hamil-pengingat",
  },
  {
    icon: "utensils",
    title: "Resep MP-ASI",
    body: "Resep dari bahan lokal untuk si kecil nanti. Bisa dipelajari dari sekarang.",
    page: "/ibu/resep",
    target: "resep-filter",
  },
  IBU_DONE,
];

const STAFF = (extra: GuideStep[]): GuideStep[] => [
  {
    icon: "sprout",
    title: "Selamat datang, petugas Posyandu",
    body: "SapaTumbuh menghitung z-score WHO dan kategori Permenkes 2/2020 dari BB dan TB/PB, lalu memberi peringatan dini. Data di demo ini fiktif.",
  },
  {
    icon: "calendar",
    title: "Ringkasan hari ini",
    body: "Jumlah anak terdaftar, sudah diukur, perlu perhatian, dan belum diukur. Klik kartu untuk menyaring daftar di bawahnya.",
    page: "/kader/hari-ini",
    target: "kader-ringkasan",
  },
  {
    icon: "ruler",
    title: "Antrean dan hasil ukur",
    body: "Tekan \"Ukur\" lalu isi BB, PB/TB, dan posisi ukur. Hasil menampilkan kategori + z-score tiap indikator dan peringatan yang terpicu.",
    page: "/kader/hari-ini",
    target: "kader-antrean",
  },
  {
    icon: "users",
    title: "Daftar anak",
    body: "Tambah anak baru, cari nama, buka riwayat dan grafik, serta isi kuesioner praktik makan. Di halaman detail anak: tautkan ke akun ibu (lewat email) supaya hasil ukur tampil di aplikasi ibu, atau hapus data yang salah/ganda.",
    page: "/kader/anak",
    target: "nav-anak",
  },
  {
    icon: "alert",
    title: "Peringatan dini",
    body: "Urut dari Bahaya, Risiko, lalu Waspada; tiap peringatan menyebut aturan, angka, dan saran. Label \"ambang sementara\" berarti angkanya belum tervalidasi.",
    page: "/kader/peringatan",
    target: "nav-peringatan",
  },
  {
    icon: "report",
    title: "Laporan bulanan",
    body: "Jumlah anak per kategori status gizi dan peringatan terbuka. Unduh CSV untuk dibuka di Excel.",
    page: "/kader/laporan",
    target: "nav-laporan",
  },
  ...extra,
  {
    icon: "help",
    title: "Panduan bisa dibuka lagi",
    body: "Tekan tombol \"Panduan\" ini kapan saja untuk mengulang penjelasan fitur.",
    target: "panduan",
  },
];

const REQUESTS: GuideStep = {
  icon: "users",
  title: "Permintaan terhubung",
  body: "Ibu yang memakai aplikasi bisa meminta terhubung ke Posyandu ini dari halaman Profil-nya. Setujui bila ibu memang warga wilayah Anda; anak-anaknya lalu masuk Daftar anak.",
  page: "/kader/permintaan",
  target: "nav-permintaan",
};

const ACCOUNTS = (body: string): GuideStep => ({
  icon: "userCog",
  title: "Kelola akun",
  body,
  page: "/kader/akun",
  target: "nav-akun",
});

const ANC: GuideStep = {
  icon: "clipboard",
  title: "ANC dan skor risiko prenatal",
  body: "Khusus bidan: isi kunjungan ANC. Tiap faktor risiko tampil dengan nilai, ambang, dan sumbernya. Skor ini bukan keputusan klinis.",
  page: "/kader/anc",
  target: "nav-anc",
};

export const GUIDES: Record<GuideKind, GuideStep[]> = {
  "ibu-balita": IBU_BALITA,
  "ibu-hamil": IBU_HAMIL,
  kader: STAFF([REQUESTS]),
  bidan: STAFF(features.anc ? [ANC, REQUESTS] : [REQUESTS]),
  faskes: STAFF([
    REQUESTS,
    ACCOUNTS(
      "Buat akun kader dan bidan untuk Posyandu Anda dan atur perannya. Kirim tautan atur sandi untuk kader, bidan, atau ibu yang terhubung ke Posyandu Anda bila mereka lupa.",
    ),
    {
      icon: "archive",
      title: "Arsip anak",
      body: "Anak Posyandu Anda yang dihapus kader/bidan masuk ke sini. Pulihkan bila keliru; hapus permanen hanya oleh admin pusat.",
      page: "/kader/arsip",
      target: "nav-arsip",
    },
  ]),
  admin: STAFF([
    ...(features.anc ? [ANC] : []),
    REQUESTS,
    {
      icon: "clipboard",
      title: "Faskes & Posyandu",
      body: "Admin pusat: tambah Posyandu/faskes dan pantau jumlah petugas, ibu terhubung, anak, serta permintaan yang menunggu di tiap tempat.",
      page: "/kader/faskes",
      target: "nav-faskes",
    },
    ACCOUNTS("Admin pusat: buat akun faskes/Posyandu, kader, bidan, ibu, atau admin lain, lalu atur peran dan Posyandu-nya."),
    {
      icon: "archive",
      title: "Arsip anak",
      body: "Anak yang dihapus kader/bidan masuk ke sini. Pulihkan bila keliru, atau hapus permanen beserta seluruh riwayatnya.",
      page: "/kader/arsip",
      target: "nav-arsip",
    },
    {
      icon: "chart",
      title: "Aktivitas pengguna",
      body: "Berapa pengunjung, siapa saja yang masuk, halaman yang paling sering dibuka, dan lama waktu aktif. Klik \"Lihat\" untuk log tiap akun.",
      page: "/kader/aktivitas",
      target: "nav-aktivitas",
    },
  ]),
};

/** Kunci localStorage: panduan tampil otomatis sekali per akun per perangkat. Naikkan versi bila isi berubah besar. */
export const guideStorageKey = (userId: string, kind: GuideKind) => `sapatumbuh:panduan:v3:${kind}:${userId}`;
export const GUIDE_OPEN_EVENT = "sapatumbuh:panduan";
