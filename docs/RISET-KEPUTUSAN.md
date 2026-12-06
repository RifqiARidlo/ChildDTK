# Riset keputusan terbuka (6 Des 2026)

Jawaban untuk semua baris di `DECISIONS.md` bagian B, termasuk yang pemiliknya di luar tim P1. Setiap jawaban
menyebut sumbernya. Bila sumber resmi tidak ditemukan, itu ditulis terang-terangan beserta apa yang dicoba.

Status:

- **Diputuskan dari sumber**: angka sudah dipasang di `config/clinical-rules.ts` tanpa `provisional`.
- **Dijawab**: rekomendasi dengan alasan; pemilik baris boleh membuka lagi.
- **Butuh manusia**: hanya tim/pengguna yang bisa memutuskan (tanggal, akun, persetujuan).

## Sumber yang dibuka

| Kode | Dokumen | Salinan | sha256 |
|---|---|---|---|
| ANC | Kemenkes RI (2020), *Pedoman Pelayanan Antenatal Terpadu*, 85 hlm. Terdaftar di <https://repository.kemkes.go.id/book/147> | Google Drive Kemenkes, id `1A5RT_JAWAEinrKLodUL0yUEOwg6alQZK` | `c5c14b957f399f7d6b3387b33abe8cc5b5e031d13f2febac82804ad304ef6c29` |
| PMK2 | Permenkes No. 2 Tahun 2020 tentang Standar Antropometri Anak (BN 2020 No. 7) | <https://peraturan.go.id/files/bn7-2020.pdf> | — |
| IYCF | WHO & UNICEF (2021), *Indicators for assessing infant and young child feeding practices* | <https://data.unicef.org/wp-content/uploads/2021/04/Indicators-for-assessing-infant-and-young-child-feeding-practices.pdf> | — |
| ANTHRO | WHO, paket R `anthro` 1.1.0 (CRAN), implementasi resmi WHO Child Growth Standards | <https://cran.r-project.org/package=anthro> | — |
| HB24 | WHO (2024), *Guideline on haemoglobin cutoffs to define anaemia in individuals and populations* | <https://www.who.int/publications/i/item/9789240088542> | — (dibaca lewat ringkasan hasil pencarian, PDF tidak diunduh) |
| RILIS | Kemenkes RI, rilis "Pemberian MPASI Harus Penuhi 4 Syarat Ini", Jakarta 17 Des 2024 | <https://kemkes.go.id/id/pemberian-mpasi-harus-penuhi-4-syarat-ini> | — |

Nomor halaman ANC di bawah adalah nomor tercetak (PDF hlm. = tercetak + 8).

## Diputuskan dari sumber

### Ambang prenatal (O-04 sebagian) dan Hb

| Faktor | Nilai di app | Sumber |
|---|---|---|
| Usia ibu | < 20 atau > 35 tahun | ANC hlm. 50, Tabel 2 "Riwayat medis lengkap", kolom *Indikasi merujuk ke dokter*: "Usia <20 tahun atau >35 tahun" |
| Jarak kehamilan | ≤ 24 bulan | ANC hlm. 8, faktor risiko masalah gizi: "anak terkecil ≤2 tahun". Dibaca sebagai jarak ≤ 24 bulan; sebelumnya kode memakai < 24 |
| Hb | < 11 g/dL | ANC hlm. 24, Bagan 1 "Alur Pelayanan Gizi pada Ibu Hamil": "Anemia Hb < 11" (dirujuk bila Hb < 10 g/dL) |
| LILA | < 23,5 cm | ANC hlm. 61: "ibu hamil KEK dengan LiLA < 23,5 cm" |
| Tinggi badan | < 150 cm, **masih sementara** | Lihat O-04 di bawah |

Catatan:

- ANC hlm. 8 juga menulis faktor risiko "usia ibu ≤16 tahun, usia ibu ≥35 tahun". App memakai Tabel 2 (< 20 / > 35)
  karena tabel itu dipakai untuk keputusan rujukan.
- WHO 2024 (HB24) memakai ambang per trimester: < 110 g/L (trimester 1 dan 3) dan < 105 g/L (trimester 2). App
  mengikuti Kemenkes (< 11 g/dL untuk semua trimester).

### Batas trimester (O-16 sebagian)

ANC hlm. 7: "trimester pertama (0-12 minggu) … trimester kedua (>12minggu - 24 minggu) … trimester ketiga (>24 minggu
sampai dengan kelahiran)". Tabel kontak ANC (hlm. 50 dst.) memakai kolom yang sama: 0-12, >12-24, >24-kelahiran.

Di kode: hari ke-0 s.d. 84 = trimester 1, hari 85 s.d. 168 = trimester 2, lalu trimester 3. Sebelumnya kode memakai
minggu 14 dan 28 (batas yang umum di luar negeri), jadi ini mengubah trimester untuk usia kehamilan 12–14 dan 24–28
minggu.

**Masih terbuka:** lama kehamilan 280 hari untuk perkiraan lahir. ANC hanya punya kolom "Taksiran persalinan" tanpa
rumus. Label "Perhitungan sementara" di beranda ibu hamil tetap tampil.

## Dijawab (rekomendasi)

### O-02 Penurunan z antarkunjungan

Tidak ada angka 0,5 SD di sumber resmi yang dibuka. PMK2 mengatur tren pertumbuhan secara berbeda:

- Pasal 6: tren dinilai dengan grafik BB/U dan PB/U–TB/U, serta tabel kenaikan berat badan (*weight increment*) dan
  pertambahan panjang/tinggi untuk anak 0–24 bulan.
- Lampiran hlm. 76: saat membaca grafik, perhatikan bila "1) garis pertumbuhan anak memotong salah satu garis
  Z-score; 2) garis pertumbuhan anak meningkat atau menurun secara tajam; 3) garis pertumbuhan terus mendatar,
  misalnya: tidak ada kenaikan berat badan". Tidak ada angka untuk "tajam".
- Lampiran hlm. 77 dst.: Tabel 17 "Penambahan Berat Badan Anak laki-laki dan perempuan Usia 0-24 Bulan, Interval 3
  Bulan" (mis. 0–3 bulan: laki-laki 2083 g, perempuan 1784 g), diikuti tabel interval lain dan tabel pertambahan
  panjang. Judul tabel tidak menyebut persentil berapa.

Rekomendasi:

1. Ganti aturan "turun ≥ 0,5 SD" dengan "garis memotong garis z-score ke bawah" (z kunjungan sebelumnya di atas
   −1, −2, atau −3 dan sekarang di bawahnya). Aturan ini tertulis di PMK2 dan tidak butuh angka buatan.
2. Untuk kenaikan BB, aturan KBM Buku KIA (D-015) sudah menutup tanda nomor 3 ("mendatar").
3. Tabel *increment* PMK2 bisa dipakai nanti, tetapi harus disalin dari gambar lampiran ke `data/` dan dicek dua
   orang. Persentilnya perlu dipastikan dulu.

Sampai tim setuju, 0,5 SD tetap dipakai dengan label sementara.

### O-04 Tinggi badan ibu

Batas tinggi badan tidak ada di ANC 2020. Beberapa karya tulis mengutip "Buku KIA 2020" untuk "< 145 cm meningkatkan
risiko CPD", tetapi Buku KIA tidak bisa diunduh di sesi ini (tautan Bappenas dan ayosehat gagal). Rekomendasi: minta
bidan memotret halaman Buku KIA yang memuat batas tinggi badan. Kalau isinya 145 cm, ganti `prenatal.height.minCm`
dari 150 ke 145. Sampai itu terjadi, 150 cm tetap berlabel sementara.

### O-08 Kasus uji WHO Anthro

Paket R resmi WHO `anthro` bisa membuat kasus uji tanpa aplikasi WHO Anthro desktop. R tidak terpasang di komputer
ini, jadi file belum dibuat. Siapa pun yang punya R bisa menjalankan:

```r
install.packages("anthro")
library(anthro)
set.seed(7)
n <- 30
age <- round(seq(15, 1800, length.out = n))
cases <- data.frame(
  sex = rep(c(1, 2), length.out = n),               # 1 = laki-laki, 2 = perempuan
  age_days = age,
  weight_kg = round(seq(3.5, 18, length.out = n) + rnorm(n, 0, 0.8), 1),
  length_height_cm = round(seq(52, 108, length.out = n) + rnorm(n, 0, 2), 1),
  # tiap kasus ke-7 sengaja diukur dengan posisi "salah" untuk menguji koreksi 0,7 cm
  measure = ifelse(seq_len(n) %% 7 == 0, ifelse(age < 731, "h", "l"), ifelse(age < 731, "l", "h"))
)
z <- with(cases, anthro_zscores(sex = sex, age = age_days, is_age_in_month = FALSE,
                                weight = weight_kg, lenhei = length_height_cm, measure = measure))
out <- data.frame(
  sex = ifelse(cases$sex == 1, "L", "P"),
  age_days = cases$age_days,
  weight_kg = cases$weight_kg,
  length_height_cm = cases$length_height_cm,
  position = ifelse(cases$measure == "l", "recumbent", "standing"),
  z_lhfa = z$zlen, z_wfa = z$zwei, z_wflh = z$zwfl
)
out[is.na(out)] <- ""
write.csv(out, "tests/fixtures/who-anthro-cases.csv", row.names = FALSE, quote = FALSE)
```
Data ini fiktif (dibangkitkan), jadi aman untuk repo. Format kolom sudah sama dengan pembaca fixture di
`tests/domain/zscore.test.ts` (`sex,age_days,weight_kg,length_height_cm,position,z_lhfa,z_wfa,z_wflh`; kode jenis
kelamin di app "L"/"P"). Test aktif otomatis begitu file ada. Kasus dengan z kosong (di luar rentang tabel) dilewati.

### O-10 Akun demo

Rekomendasi: tetap seperti `scripts/seed.ts` sekarang (1 Posyandu fiktif "Posyandu Melati", 1 admin, 1 kader,
1 bidan, 2 ibu). Semua email `@example.com`. Tutup bila pengguna setuju.

### O-11 Aturan rekomendasi praktik makan

Diterapkan 6 Des 2026 (usulan disetujui pengguna). Enam aturan sekarang mengikuti IYCF 2021 dan punya sumber per
aturan di `clinicalRules.feeding.rules`:

| Kode | Dasar | Catatan |
|---|---|---|
| `MDD_LOW` | IYCF indikator MDD (≥ 5 dari 8 kelompok) | Sama dengan Catat makan |
| `MEAL_FREQ_LOW` | IYCF 2.3 MMF, hlm. 9: masih menyusu 2× (6–8 bulan) atau 3× (9–23 bulan); tidak menyusu ≥ 4× termasuk susu, minimal 1× makan | "Menyusu" = kelompok ASI dipilih. "Feedings include both meals and snacks", jadi pertanyaan kini menghitung selingan |
| `NO_ANIMAL` | IYCF indikator EFF (kelompok 5 dan 6) | Susu tidak lagi dihitung |
| `ZERO_VEG_FRUIT` | IYCF 2.9 ZVF, hlm. 13 (kelompok 7 dan 8) | 6–23 bulan |
| `SWEET_DRINK` | IYCF 2.7 SwB, hlm. 11–12 | 6–23 bulan |
| `UNHEALTHY_FOOD` | IYCF 2.8 UFC, hlm. 12–13 (permen/cokelat, es krim, kue manis, keripik/gorengan/mi instan) | 6–23 bulan |
| `FOOD_INSECURE` | Tidak ada di IYCF | Tetap sementara; perlu dasar SLR Ria |
| `RECENT_ILLNESS` | Tidak ada di IYCF | Tetap sementara; perlu dasar SLR Ria |

Teks tindakan konseling ditulis tim, bukan kutipan pedoman.

### O-12 Tanggal demo

Butuh pengguna. Tidak ada di dokumen mana pun.

### O-13 Kader melihat data kehamilan

Rekomendasi: pertahankan PRD (kader tidak bisa membuka data ANC). Alasan:

- ANC hlm. 7 mendefinisikan kunjungan antenatal sebagai kontak ibu hamil dengan tenaga kesehatan yang memiliki
  kompetensi klinis/kebidanan; kader bukan tenaga kesehatan.
- Data kehamilan adalah data kesehatan. UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi menggolongkan data
  kesehatan sebagai data pribadi yang bersifat spesifik (teks UU belum dibuka di sesi ini; cek pasalnya sebelum
  dikutip di laporan).

### O-15 Warna "Risiko BB lebih"

Rekomendasi: tetap `info`. PMK2 tidak mengatur warna. Catatan kaki tabel PMK2 hlm. 14 menyebut kategori ini "mungkin
memiliki masalah pertumbuhan, perlu dikonfirmasi dengan BB/TB atau IMT/U", jadi bukan tanda bahaya sendiri. `info`
juga sama dengan "Berisiko gizi lebih" di BB/TB.

### O-17 Koreksi 0,7 cm

Paket R resmi WHO (ANTHRO, fungsi `adjust_lenhei` di `R/z-score-helper.R`) menambah 0,7 cm untuk **semua** anak
< 731 hari yang diukur berdiri, tanpa pengecualian di bawah 9 bulan. Anak ≥ 731 hari yang diukur berbaring dikurangi
0,7 cm. `lib/domain/zscore.ts` sudah sama persis. Rekomendasi: tutup, ikuti paket R WHO.

### O-18 Dependensi tambahan

Butuh persetujuan pengguna. Rekomendasi setuju, karena keempatnya sudah dipakai dan punya fungsi jelas:
`@supabase/supabase-js` (peer wajib `@supabase/ssr`), `tsx` (menjalankan seed), `@vitest/coverage-v8` (cakupan
`lib/domain`), `eslint` + `eslint-config-next` (perintah `npm run lint`).

### O-19 Kontras teks merek

Rasio kontras dihitung dari token `app/globals.css` (rumus WCAG 2.x):

| Teks | Latar | Rasio | AA teks biasa (4,5:1) |
|---|---|---|---|
| `text-brand` #0e7c7b | `bg-subtle` #e6f4f3 | 4,44 | Tidak lolos |
| `action-primary` #0a5f5e | `bg-subtle` #e6f4f3 | 6,62 | Lolos |
| `text-brand` #0e7c7b | `bg-surface` #ffffff | 5,01 | Lolos |
| `text-secondary` #5b6b7a | `bg-subtle` #e6f4f3 | 4,86 | Lolos |

Kode sudah memakai `action-primary` untuk teks di atas `bg-subtle`. Rekomendasi: tutup, dan minta desainer memakai
#0a5f5e di frame Figma yang sama.

### O-21 Piring anak 2–5 tahun

Dicoba lagi 6 Des 2026 malam: halaman poster promkes masih 503, ayosehat masih 404, dan pencarian web tidak menemukan
PDF resmi. Angka 35/35/30 tetap hanya ada di sumber sekunder. Rekomendasi tidak berubah: tetap versi Permenkes 41/2014
hlm. 84 sampai tim mendapat file atau foto poster dari Puskesmas.

### O-22 Tujuan QR kartu P3

Login di app tidak menyimpan alamat tujuan, jadi deep link ke materi akan berakhir di beranda setelah login.
Rekomendasi: halaman publik `/isi-piringku` tanpa data pribadi (sudah ada di Usulan). Sebelum disetujui, QR tetap ke
halaman awal.

### O-23 Protokol uji P3

Rekomendasi: pakai draf Mia (5–10 penguji dewasa, SUS, tugas pindai QR dan susun puzzle). Untuk kuesioner SUS bahasa
Indonesia, cari adaptasi yang sudah divalidasi (mis. Sharfina & Santoso, 2016, ICACSIS; sitasi ini dari ingatan dan
belum dicek). Tanpa versi tervalidasi, laporkan SUS sebagai terjemahan bebas.

### O-24 Sisa "[cek]" materi Nayla

- (a) Pembagian 2/3–1/3 Isi Piringku: infografis resmi belum bisa diunduh. Tetap draf.
- (b) Tanda lapar dan kenyang: rilis Kemenkes 17 Des 2024 (RILIS) hanya berkata "perhatikan tanda bayi lapar dan
  kenyang" dan "hindari memaksa meskipun hanya makan 1-2 suap", tanpa daftar tanda. Buku PMBA Kemenkes di ayosehat
  404. Kemenkes juga menerbitkan *Petunjuk Teknis Pemantauan Praktik MP-ASI Anak Usia 6-23 Bulan* (2024) yang belum
  dibuka. Rekomendasi: kartu tetap memakai kalimat WHO 2003. Soal 1 ("menutup mulut") dicek ahli gizi terhadap Buku
  KIA atau juknis 2024.

### O-25 Kejanggalan resep

Tidak bisa diselesaikan tanpa penulis buku. Menghitung ulang dari TKPI juga belum bisa: kedua resep memakai "ikan"
tanpa jenis, dan "ikan" tidak punya kode TKPI. Rekomendasi: tetap kosong. Ahli gizi memilih jenis ikan, lalu nilai
dihitung dari `data/tkpi/tkpi-2017.csv` dengan `basis: "tkpi"`.
