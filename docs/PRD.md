# PRD — SapaTumbuh · Klaster 2 Stunting & Gizi Anak

Versi 1.0 · Desember 2026 · Status: disetujui untuk MVP (keputusan terbuka di `DECISIONS.md`)

## 1. Ringkasan

Satu web app responsif dengan dua peran:

| Peran | Perangkat utama | Masalah yang diselesaikan |
|---|---|---|
| **Ibu** (P1) | HP Android, lebar 360 px | Informasi gizi terlalu umum; ibu tidak tahu apa yang harus dimasak/diberikan hari ini sesuai usia anak; ibu hamil butuh edukasi 1000 HPK dan pengingat |
| **Kader / Bidan** (P2) | Tablet landscape / laptop, ≥1024 px | Status gizi baru terdeteksi setelah anak melewati ambang; hitung z-score manual rawan salah; risiko prenatal tidak tercatat terstruktur |

Target: MVP yang bisa didemokan end-to-end oleh orang di luar tim, memakai data fiktif, dalam ±3 minggu.

## 2. Tujuan & ukuran keberhasilan MVP

| Tujuan | Ukuran |
|---|---|
| Ibu bisa belajar dan mempraktikkan gizi seimbang | Alur materi → kuis → resep → catat makan berjalan tanpa bantuan; SUS ≥ 68 dari 5–10 penguji dewasa |
| Kader mendapat status gizi yang benar | Engine z-score sama dengan WHO Anthro (selisih ≤ 0,01 SD) pada ≥ 30 kasus uji |
| Peringatan dini bisa ditelusuri | Setiap peringatan menampilkan aturan pemicu + angka + saran tindakan |
| Aman dan jujur | Skor prenatal & ambang sementara berlabel "belum tervalidasi"; tidak ada data nyata |

## 3. Pengguna & peran

| Peran | Cara dapat akun | Bisa melihat |
|---|---|---|
| `ibu` | Daftar sendiri (email + kata sandi). Mandiri; boleh minta terhubung ke satu Posyandu dari Profil | Hanya data dirinya, anaknya, kehamilannya |
| `kader` | Dibuat akun faskes atau admin (Kelola akun, seed, atau `npm run akun:buat`); wajib terikat satu Posyandu | Data anak di Posyandu-nya; menyetujui permintaan ibu |
| `bidan` | Dibuat akun faskes atau admin; wajib terikat satu Posyandu | Data anak & kehamilan di Posyandu-nya + form ANC; menyetujui permintaan ibu |
| `faskes` | Dibuat admin; satu akun pengelola per Posyandu/faskes (D-033) | Seperti kader untuk Posyandu-nya (tanpa ANC) + Kelola akun kader/bidan, tautan atur sandi untuk kader/bidan/ibu terhubung, Arsip anak (pulihkan) |
| `admin` | Seed, atau dibuat admin lain | Pusat: semua Posyandu, Faskes & Posyandu, Kelola akun, Arsip (termasuk hapus permanen), Aktivitas |

## 4. Cakupan MVP

### 4.1 P1 — Ibu

| ID | Fitur | Figma | Kriteria selesai |
|---|---|---|---|
| I-07 | Daftar/masuk + onboarding: pilih jalur (ibu balita / ibu hamil), isi nama & tanggal lahir anak atau HPHT | belum ada frame — ikuti gaya I-01 | Setelah onboarding, beranda sesuai jalur; data tersimpan per akun |
| I-01 | Beranda ibu balita: kartu lanjut belajar, skor keragaman hari ini + saran, Isi Piringku*, tips | `56:2` | Konten berubah sesuai usia anak; skor diambil dari catat makan hari ini; pemilih anak muncul bila >1 anak |
| I-02 | Detail materi: 4 kartu, tabel per usia dengan baris usia anak di-highlight, sumber di setiap kartu | `56:138` | Minimal 8 materi jalur balita tersedia; setiap kartu punya sumber |
| I-03 | Kuis 3 soal per materi + penjelasan per jawaban | `57:82` | Lulus bila ≥2/3 benar; boleh ulang tanpa batas; progres materi tersimpan |
| I-09 | Hasil kuis + langkah berikutnya | belum ada frame | Menampilkan skor, status lulus, tombol ke resep / materi berikutnya |
| I-04 | Daftar resep MP-ASI pangan lokal + filter usia, bahan, pencarian | `57:115` | ≥30 resep; filter usia 6–9 · 9–12 · 12–24 bln (Permenkes 41/2014, D-009); filter bekerja kombinasi; urutan: pangan hewani dulu, lalu jumlah bahan cocok |
| I-08 | Detail resep: bahan, langkah, porsi, energi & protein per porsi, sumber | belum ada frame | Nilai gizi dari buku resep Kemenkes atau dihitung dari TKPI 2017; bila tidak ada, "belum dihitung" (O-07 diputuskan) |
| I-05 | Catat makan + skor keragaman 8 kelompok | `58:136` | Pemetaan bahan → kelompok untuk ≥100 bahan; skor benar di 10 kasus uji; saran resep untuk kelompok kosong |
| I-06 | Beranda ibu hamil: usia kehamilan dari HPHT, pengingat TTD & ANC in-app, materi per trimester | `58:272` | Usia kehamilan & trimester benar; pengingat bisa diatur dan ditandai selesai |
| I-10 | Pantau tumbuh: hasil ukur terakhir dari kader (kategori teks + z-score, bahasa sehari-hari), grafik PB/TB, riwayat; hanya-baca (usulan menu Nayla, disesuaikan ke navigasi D-011) | belum ada frame — ikuti gaya I-01 | Hanya anak milik ibu itu; kosong bila belum diukur kader; tidak ada tombol ubah |

*Isi Piringku hanya untuk anak ≥ 24 bulan dan jalur ibu hamil (O-05, diputuskan 6 Des 2026).

### 4.2 P2 — Kader / Bidan

| ID | Fitur | Figma | Kriteria selesai |
|---|---|---|---|
| K-06 | Daftar anak + tambah anak (nama, jenis kelamin, tanggal lahir, nama ibu, Posyandu) | belum ada frame — ikuti gaya K-01 | Pencarian nama; validasi tanggal lahir (tidak di masa depan, usia 0–59 bln) |
| K-01 | Hari ini: ringkasan, tabel antrean & hasil, filter | `59:2` | Status per anak tampil sebagai badge teks + SD; tombol Ukur untuk yang belum diukur |
| K-02 | Input pengukuran: BB, PB/TB, posisi ukur, sumber data, riwayat | `59:170` | Usia dihitung dalam hari; validasi rentang → state error + instruksi ukur ulang |
| K-03 | Hasil: PB/U–TB/U, BB/U, BB/PB–BB/TB + kategori + grafik pertumbuhan + kartu peringatan | `60:101` | Lolos uji WHO Anthro; grafik dari tabel LMS yang sama |
| K-04 | Daftar peringatan dini + tandai ditindaklanjuti | `60:240` | Aturan MVP berjalan; urut Bahaya→Risiko→Waspada; tindak lanjut tersimpan (siapa, kapan, catatan) |
| K-05 | Form ANC + skor risiko prenatal (rule-based) · **disembunyikan sementara (D-042, O-27)** | `61:230` | Setiap faktor tampil dengan nilai, ambang, sumber; label "belum tervalidasi" selalu tampil |
| K-07 | Kuesioner praktik makan & ketahanan pangan + rekomendasi intervensi (indikator IYCF 2021: MDD, MMF termasuk anak tidak menyusu, EFF, ZVF, SwB, UFC) | belum ada frame | Tabel aturan kondisi → tindakan; setiap rekomendasi punya alasan dan sumber; aturan tanpa sumber berlabel "belum tervalidasi" |
| K-08 | Laporan Posyandu per bulan: jumlah anak, yang diukur, jumlah per kategori status gizi, peringatan terbuka, unduh CSV (disetujui pengguna 6 Des 2026) | menu "Laporan" di Figma, isi belum ada frame | Hanya data di wilayah petugas; kategori teks dari Permenkes 2/2020; CSV memuat z-score + kategori per anak dan terbaca Excel berbahasa Indonesia |

### 4.4 P3 — Set fisik Isi Piringku (usulan Mia, disetujui pengguna 6 Des 2026)

Benda fisik, bukan kode: puzzle piring, piring silikon, kartu panduan, dan QR. Peran aplikasi hanya sebagai tujuan QR.

| ID | Fitur | Kriteria selesai |
|---|---|---|
| P3-01 | QR kartu panduan membuka `/isi-piringku` (O-22) | Halaman terbuka tanpa login, tanpa data pribadi, tanpa kuis tersimpan |
| P3-02 | Protokol uji set fisik (O-23) | Diuji ke penguji dewasa saja (lihat §5); hasil SUS dicatat tim P3 |

### 4.3 Lintas peran

- Layout per peran: ibu = bottom nav di HP, bilah atas di desktop (Beranda · Belajar · Resep · Catat; D-011); kader/bidan = sidebar di desktop, bilah atas di HP (Hari ini · Daftar anak · Peringatan · ANC · Laporan; ANC disembunyikan sementara, D-042).
- Admin: menu **Kelola akun** (`/kader/akun`) untuk membuat akun dan mengubah peran/Posyandu (O-10, 6 Des 2026). Kriteria: hanya admin yang bisa membuka; admin tidak bisa menurunkan perannya sendiri; kader/bidan wajib punya Posyandu.
- Halaman publik tanpa login (usulan disetujui pengguna 6 Des 2026): `/isi-piringku` (tujuan QR kartu P3, O-22) dan `/sumber` (daftar dokumen sumber, W10). Kriteria: tidak membaca database atau sesi; setiap kartu tetap menyebut sumber.
- Isi Piringku interaktif (W2): ketuk bagian piring untuk membuka materi terkait dan 2 resep MP-ASI 12–24 bln yang memuat kelompok pangan itu. Jalur hamil hanya mendapat tautan materi.
- Panduan pengguna bertahap per peran (ibu balita, ibu hamil, kader, bidan, admin) dengan sorotan: panduan membuka halaman fitur, menyorot elemennya, dan menjelaskannya di samping. Tampil otomatis saat pertama masuk (sekali per akun per perangkat, disimpan di `localStorage`), bisa dibuka lagi lewat tombol "Panduan". Diminta pengguna 7 Des 2026.
- Hapus data anak (kader/bidan/admin) dari halaman detail anak, dengan alasan dan konfirmasi nama; data masuk **Arsip anak** (`/kader/arsip`, khusus admin) yang bisa dipulihkan atau dihapus permanen (D-025). Diminta tim 7 Des 2026.
- Makanan/bahan tulis sendiri: di Catat makan (nama + kelompok pangan, ikut skor) dan di Resep (filter bahan bebas) (D-026). Diminta tim 7 Des 2026.
- Foto resep asli menggantikan ikon bahan utama setelah tim menyediakan foto berlisensi jelas; daftar dan spesifikasi di `docs/FOTO-RESEP.md`.
- Tautkan anak ke akun ibu (kader/bidan, lewat email) supaya hasil ukur tampil di aplikasi ibu (D-027). Diminta pengguna 8 Des 2026.
- Admin: menu **Aktivitas** (`/kader/aktivitas`) berisi pengunjung, akun yang masuk, sesi, waktu aktif, halaman terpopuler, per hari, dan log per akun (D-028). Diminta pengguna 8 Des 2026.
- Beranda publik di `/` dengan navbar Masuk/Daftar dan logo tim (D-029). Diminta pengguna 8 Des 2026.
- Lupa kata sandi, ganti kata sandi (semua peran), dan admin kirim tautan atur sandi (D-030). Diminta pengguna 8 Des 2026.
- Grafik di Laporan: sebaran kategori, tren 6 bulan, cakupan penimbangan (D-031). Diminta pengguna 8 Des 2026.
- Isi Piringku bergambar dengan pilihan usia rekomendasi resep (default anak termuda), juga di Materi 2 (D-032). Diminta pengguna 8 Des 2026.
- Manajemen pengguna berjenjang: admin pusat → akun faskes/Posyandu → kader & bidan; ibu mandiri dan bisa minta terhubung dari Profil, disetujui kader/bidan/faskes Posyandu itu (D-033). Diminta pengguna 8 Des 2026.
- Profil ibu (`/ibu/profil`): data anak, tambah anak, Posyandu, ganti kata sandi, panduan, keluar (D-033). Diminta pengguna 8 Des 2026.
- Ibu hamil sambil mengasuh balita: kartu sorotan di Beranda dan Belajar untuk memindah fokus anak/kehamilan; Profil memuat keduanya (D-035). Diminta pengguna 8 Des 2026.
- Materi Isi Piringku untuk 6–9, 9–12, 12–24 bulan (D-036), tampil sesuai usia anak; label nomor materi dihapus (tiap ibu hanya melihat materi sesuai usia/trimester). Diminta tim 9 Des 2026.
- Game P3 "Main Bareng Piri" di `/piri` (publik, data di perangkat, 5 menit/hari, gerbang orang tua) dengan pintu masuk dari `/isi-piringku`, beranda publik, dan beranda ibu (D-037). Diminta pengguna 10 Des 2026.
- Piri: ilustrasi HD, 16 makanan lokal dengan 9 makanan piring yang berganti tiap hari, dan mini-game "Pilih Makanan" (setiap hari / sesekali saja) dari foto tim (D-041). Diminta pengguna 11 Des 2026.
- Masukan dr. Rahmah (D-042): peringatan dua tingkat (kuning "Peringatan" untuk pemantauan/edukasi, merah "Perlu tata laksana / rujukan"), pertanyaan "Apakah anak lahir prematur?" dengan catatan konfirmasi ke Sp.A, dan modul ANC disembunyikan sampai konsultasi Obgyn. Diminta pengguna 11 Des 2026.
- State kosong, loading, dan error di setiap halaman data.
- Disclaimer "edukasi umum, bukan diagnosis" di halaman ibu; "bukan keputusan klinis" di skor prenatal.

Laporan (K-08) masuk cakupan sejak 6 Des 2026.

## 5. Di luar cakupan (jangan dibangun)

- Computer vision / pengukuran dari foto, model ML apa pun, prediksi berbasis data.
- Chatbot AI (stretch, hanya setelah semua MVP lulus dan diizinkan pengguna).
- Integrasi SatuSehat / e-PPGBM, notifikasi push/WhatsApp/SMS.
- Tampilan HP untuk tabel kader.
- Uji ke ibu hamil, bayi, atau balita; klaim efek terhadap status gizi.

## 6. Stretch (hanya bila MVP lulus dan pengguna setuju)

1. ~~Ibu melihat hasil ukur anak dari kader (read-only).~~ Dikerjakan 6 Des 2026 atas persetujuan pengguna: halaman **Pantau tumbuh** (`/ibu/tumbuh`) dan kartu di beranda balita.
2. Endpoint penerima data alat ukur IoT + ekspor FHIR Observation.
3. Chatbot tanya-jawab dari materi terkurasi (RAG) dengan penolakan di luar cakupan.
4. PWA offline untuk materi.

## 7. Persyaratan non-fungsional

| Aspek | Syarat |
|---|---|
| Aksesibilitas | Kontras teks ≥ 4,5:1, border input ≥ 3:1, target sentuh ≥ 48 px, teks isi HP ≥ 16 px; navigasi keyboard di halaman kader |
| Performa | Halaman ibu: LCP < 2,5 s di Lighthouse mobile (throttled); JS client seminimal mungkin |
| Keamanan | DB hanya diakses server; RLS aktif di semua tabel (tolak akses anon); otorisasi per peran di setiap action |
| Privasi | Data fiktif saja di MVP; tidak ada analytics pihak ketiga |
| Kualitas | lint + typecheck + test lulus di setiap commit; unit test untuk semua `lib/domain/` |
