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

**Masih terbuka:** lama kehamilan 280 hari untuk perkiraan lahir. Pencarian 6 Des 2026 hanya menemukan rumus Naegele
(HPHT + 7 hari, − 3 bulan, + 1 tahun; setara ± 280 hari) di situs kesehatan populer dan karya tulis, bukan dokumen
Kemenkes. ANC hanya punya kolom "Taksiran persalinan" tanpa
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

**Tindak lanjut 6 Des 2026.** Aturan "memotong garis" (`Z_CROSS`) sudah dipasang. Indyra lalu menegaskan jawaban
tim: turun ≥ 0,5 SD tetap dipakai, dan ia sendiri mencatat angka itu belum punya sumber resmi. Karena itu keduanya
jalan: `Z_CROSS` didahulukan; `Z_DROP` (0,5 SD, berlabel sementara) hanya muncul bila garis tidak dipotong, jadi
tidak ada dua peringatan tren untuk satu indikator.

Pencarian lanjutan (6 Des 2026) juga tidak menemukan sumber untuk 0,5 SD. Literatur yang ada memakai angka lebih
besar, dan semuanya sumber sekunder:

- Tinjauan di PMC (<https://pmc.ncbi.nlm.nih.gov/articles/PMC10259217>) menyebut definisi WHO untuk *growth
  faltering* sebagai turun BB/U ≥ 1,0 z-score.
- AAP (<https://www.aap.org/en/patient-care/newborn-infant-and-early-childhood-nutrition/growth-faltering-in-newborns-and-infants/>)
  dan panduan klinis 2026 memakai turun ≥ 1 z-score.
- NICE (Inggris) memakai jarak antarpersentil, bukan z-score.

Pilihan untuk Indyra: (a) biarkan 0,5 SD berlabel sementara, (b) ganti ke 1,0 SD dengan sitasi di atas, atau
(c) hapus `Z_DROP` dan andalkan `Z_CROSS`.

### O-04 Tinggi badan ibu

Batas tinggi badan tidak ada di ANC 2020. Beberapa karya tulis mengutip "Buku KIA 2020" untuk "< 145 cm meningkatkan
risiko CPD", tetapi Buku KIA tidak bisa diunduh di sesi ini (tautan Bappenas dan ayosehat gagal). Rekomendasi: minta
bidan memotret halaman Buku KIA yang memuat batas tinggi badan. Kalau isinya 145 cm, ganti `prenatal.height.minCm`
dari 150 ke 145. Sampai itu terjadi, 150 cm tetap berlabel sementara.

Pencarian 6 Des 2026: BAB II karya tulis Poltekkes Malang (<https://repository.poltekkes-malang.ac.id/518/11/12.%20BAB%20II.pdf>)
mengutip Buku KIA 2020 pada butir 10T: "Pengukuran tinggi badan pada pertama kali kunjungan untuk menapis adanya faktor
risiko pada ibu hamil. Tinggi badan ibu <145 cm". Publikasi Kemenkes tentang stunting memakai < 150 cm, tetapi untuk
risiko anak pendek, bukan skrining kehamilan. Buku KIA 2021 (sikompak.bappenas.go.id) tidak bisa diunduh: nama host
tidak ditemukan. Buku KIA 2024 hanya tersedia lewat QR di Warta Kesmas Edisi 02 2024.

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
- Data kehamilan adalah data kesehatan. UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi Pasal 4 ayat (2)
  huruf a menggolongkan "data dan informasi kesehatan" sebagai data pribadi yang bersifat spesifik. Penjelasannya:
  catatan atau keterangan individu tentang kesehatan fisik, kesehatan mental, dan/atau pelayanan kesehatan.
  Dicek 6 Des 2026 lewat <https://pasal.id/peraturan/uu/uu-no-27-tahun-2022/pasal-4> dan JDIH Komdigi
  (<https://jdih.komdigi.go.id/produk_hukum/view/id/832/t/crc32/>).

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
Indonesia, pakai adaptasi Z. Sharfina & H. B. Santoso, "An Indonesian adaptation of the System Usability Scale (SUS)",
ICACSIS 2016 (prosiding terbit 2017), hlm. 145–148. Sitasi dicek 6 Des 2026 lewat karya yang memakainya, mis.
<https://journal.ugm.ac.id/jcoemph/article/download/81646/38215>; naskah lengkapnya belum dibaca. Skor SUS ≥ 68
dianggap di atas rata-rata (ukuran keberhasilan PRD §2).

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

## Tambahan 6 Des 2026: jawaban tim dan validasi lanjutan

### Kasus contoh dr. Rahmah (lewat Zidan)

dr. Rahmah memberi contoh dari kalkulator "WHO Growth Charts": laki-laki, lahir 6 Sep 2023, diukur 6 Nov 2026
(3,17 tahun), TB 100 cm, BB 8 kg. Kalkulator: TB/U +0,69 SD, BB/U −4,72 SD, BB/TB −7,26 SD.

Engine kita memberi angka yang sama sampai dua desimal (+0,69 / −4,72 / −7,26). Kasus ini sekarang jadi unit test di
`tests/domain/zscore.test.ts`. Bedanya hanya satu: engine menandai BB/TB −7,26 SD sebagai "tidak masuk akal, ukur
ulang" (aturan WHO Anthro untuk BB/TB < −5 SD), sedangkan kalkulator tidak memberi tanda. Kasus ini buatan (BB 8 kg di
usia 3 tahun), bukan data pasien.

Satu kasus belum cukup untuk O-08 (butuh ≥ 30), tetapi ini bukti pertama dari luar tim bahwa engine cocok.

Kalkulator juga menghitung IMT/U (−7,49 SD), luas permukaan tubuh, dan lingkar kepala (48 cm, −1,13 SD). dr. Rahmah
menekankan hanya TB dan BB untuk aplikasi ini, jadi IMT/U dan lingkar kepala tidak dihitung (D-022). Rujukan lingkar
kepala dari dr. Rahmah: <https://www.who.int/tools/child-growth-standards/standards/head-circumference-for-age>.
Salinan Permenkes 2/2020 dari dr. Rahmah dipindah ke `data/permenkes/` (lihat `SOURCES.md` di sana).

### Indyra: O-02, O-03, O-14

- O-02: −1,5 SD = Waspada (sudah D-014), turun ≥ 0,5 SD (belum bersumber, lihat O-02 di atas), BB tidak naik pakai KBM.
- O-03: nilai KBM yang dikirim sama persis dengan `clinicalRules.ews.weightGain.kbm` (perempuan 1–3 bln 900 g, 4–6
  600 g, 7–9 450 g, 10–11 300 g, 12–24 200 g; laki-laki 0–2 900 g, 3–5 600 g, 6–8 450 g, 9–11 300 g, 12–24 200 g).
  Usia > 24 bulan tetap 200 g berlabel sementara karena Buku KIA belum dibaca untuk rentang itu.
- O-14: BB/U ikut memicu peringatan, sudah dipasang (D-016).

### Yang dicoba dan gagal (6 Des 2026)

| Sumber | Untuk | Hasil |
|---|---|---|
| Buku KIA 2021, sikompak.bappenas.go.id | O-04, O-16, O-03 (> 24 bln), O-24 | Nama host tidak ditemukan (DNS) |
| WHO 2023 *Guideline for complementary feeding 6–23 months*, NCBI Bookshelf dan iris.who.int | O-24 (tanda lapar/kenyang), O-11 (anak sakit) | Halaman tantangan browser, PDF tidak terunduh |

Untuk O-11 (anak sakit), lembar fakta WHO *Infant and young child feeding*
(<https://www.who.int/News-Room/Fact-Sheets/Detail/Infant-and-Young-Child-Feeding>) menyebut: saat sakit, tambah
cairan termasuk ASI dan beri makanan lunak kesukaan anak. Ini dibaca dari ringkasan hasil pencarian, belum dari
halamannya, jadi aturan `RECENT_ILLNESS` tetap sementara.


## Riset 10 Des 2026

Diminta pengguna: cari sumber lengkap untuk ambang yang masih sementara dan fiksasi bila sumbernya ada. Hasilnya
tercatat sebagai D-040.

### Sumber yang dibuka

| Kode | Dokumen | Salinan | sha256 |
|---|---|---|---|
| KIA24 | Kemenkes RI (2024), *Buku KIA Kesehatan Ibu dan Anak*, ISBN 978-623-301-149-5, "KIA 2024 Book 2.18.3 Print Version" (80 halaman PDF berisi 2 halaman cetak) | <https://ayosehat.kemkes.go.id/download/grkr/c3d170485afd539b8bec96e901491630.pdf> (tautan unduh di <https://ayosehat.kemkes.go.id/buku-kia-kesehatan-ibu-dan-anak>) | `7afb91c0a55ba4a2a31b220b2c7a85915e4567fca354b50291ca9f1bd60ea814` |
| KIA24p | Potongan Buku KIA 2024 (hlm. 1–37 saja) | <https://kesprimkom.kemkes.go.id/assets/uploads/contents/others/Buku_KIA_2024.pdf> | `6aa9c2c82c81ee67d2a76c0972cbb21af16dd40dde76bfc4c9dace9e96ab3121` |
| PIR25 | Kemenkes RI, poster A2 "Setiap Makan Isi Piringku Kaya Protein Hewani, Usia 2–5 Tahun" (Promkes, 7 Feb 2023) | <https://ayosehat.kemkes.go.id/poster-a2-isi-piringku-untuk-balita-2-5-tahun> | `de9d002a4d448b59280c317e469e4260e783796bea1ff2ddca9ec29bae3e63b2` |
| AAP26 | Kersten HB dkk., AAP & NASPGHAN, *Clinical Practice Guideline for Diagnosis and Management of Faltering Weight*, Pediatrics 2026, doi:10.1542/peds.2025-075764, PMID 41833317 | Abstrak PubMed (E-utilities); teks lengkap tidak dibuka | — |
| ACOG700 | ACOG Committee Opinion No. 700, *Methods for Estimating the Due Date* (Mei 2017; ditegaskan ulang 2025), PMID 28426621 | <https://pubmed.ncbi.nlm.nih.gov/28426621/> (ringkasan lewat hasil pencarian) | — |

Nomor halaman KIA24 di bawah adalah nomor tercetak.

### O-02 Penurunan z → diputuskan: ≥ 1 SD, hanya berat

AAP26, abstrak: "A diagnosis of faltering weight includes any of the following: (1) weight-for-length or body mass
index (BMI)-for-age less than -1.65 z score (5th percentile); (2) in children younger than 2 years, weight gain
velocity less than -2 z score for age (2.3rd percentile); or (3) decline in weight, weight-for-length, or BMI greater
than or equal to 1 z score."

- `zDrop.value` 0,5 → 1, `provisional: false`, hanya indikator `wfa` dan `wflh`. Kriteria AAP tidak mencakup
  panjang/tinggi; penurunan PB/U–TB/U tetap tertangkap lewat `Z_CROSS` (PMK2 hlm. 76).
- Angka 1,0 SD sama dengan definisi *growth faltering* yang dikaitkan ke WHO di tinjauan PMC10259217 (riset 6 Des).
- Kriteria (1) dan (2) AAP tidak dipasang: −1,65 SD tidak ada di Permenkes 2/2020, dan kecepatan BB memakai tabel
  increment yang belum disalin (lihat O-02 lama, rekomendasi 3).
- `Z_CROSS` (garis −1/−2/−3) tetap tafsiran tim; PMK2 tidak membatasi garis mana.

### O-04 Tinggi badan ibu → masih terbuka, ambang diganti 145 cm

KIA24 hlm. 97, daftar pelayanan pemeriksaan kehamilan: "Penimbangan berat badan dan pengukuran tinggi badan. Ukur
tinggi badan Ibu untuk menentukan status gizi dan risiko proses melahirkan." Tidak ada angka. Lembar hlm. 96–109
(pencatatan, evaluasi dokter, skrining preeklampsia, grafik) juga tanpa angka tinggi badan.

Semua sumber lain memakai < 145 cm: Buku KIA edisi lama (dikutip KTI Poltekkes Malang dan Denpasar), Kartu Skor Poedji
Rochjati (dikutip Undip), risiko CPD/panggul sempit. Tidak ada sumber yang memakai 150 cm. Karena itu
`prenatal.height.minCm` diubah ke 145, tetapi tetap `provisional: true` sampai bidan memotret halaman Buku KIA lama atau
KSPR.

### O-11 Anak sakit → diputuskan; kehabisan pangan → masih terbuka

KIA24 hlm. 87 "Perawatan Anak Sakit": saat anak sakit beri "asupan gizi lebih banyak" (menambah porsi ASI atau makanan
minuman, atau menambah variasi makanan) dan "asupan gizi lebih sering" ("jika anak biasa makan 3-4 kali dalam sehari,
tambahkan 1-2 kali lagi, namun dengan porsi yang tidak membuat anak terlalu kenyang"). Hlm. 88 memuat tanda "Segera ke
fasilitas pelayanan kesehatan jika" untuk demam, batuk, diare, dan luka. Tindakan `RECENT_ILLNESS` ditulis ulang dari
dua halaman ini, `provisional: false`.

`FOOD_INSECURE`: KIA24, IYCF 2021, dan pedoman pemberian MP-ASI WHO 2023 (yang mengecualikan anak sakit, malnutrisi
akut, dan situasi darurat dari cakupannya) tidak memuat tindakan untuk keluarga kehabisan pangan. Tetap sementara.

### O-16 Lama kehamilan → diputuskan: 280 hari

ACOG700: perkiraan lahir ditetapkan 280 hari setelah hari pertama haid terakhir (konvensi); USG trimester 1 lebih
akurat. KIA24 hlm. 99 (Pemeriksaan Dokter Trimester 1) memuat "HPL Berdasarkan HPHT (pada siklus haid teratur)" dan
"HPL berdasarkan USG", tanpa rumus. `pregnancy.provisional` menjadi `false`; label "Perhitungan sementara" di beranda
ibu hamil hilang.

Temuan baru (O-26): KIA24 hlm. 96 membagi trimester menjadi "12 Minggu Pertama", "13 - 28 Minggu", dan "Di Atas 28
Minggu", berbeda dengan Pedoman ANC 2020 hlm. 7 yang dipakai app (> 12–24, > 24). Belum diubah; bidan memilih acuan.

### O-21 Piring 2–5 tahun → diputuskan: tetap Permenkes 41/2014

PIR25 adalah poster resmi untuk usia 2–5 tahun. Isinya **tidak** memuat persentase atau pecahan piring. Yang ada:

- Contoh satu porsi makan: nasi putih 7 sdm = 125 g, paha ayam 50 g, tahu 1 potong sedang = 30 g, labu siam + wortel
  ½ mangkok kecil = 50 g, pepaya 2 potong kecil = 75 g, santan 5 sdm = 50 g, minyak 5 g, garam ⅛ sdt = 0,1 g.
- Kelompok: makanan pokok, lauk hewani (diutamakan), lauk nabati, lemak (minyak/santan), sayur & buah.
- Prinsip: cukup kandungan gizi, memperhatikan kebersihan, cukup cairan (5–7 gelas belimbing per hari).
- Pemberian makan: 3–4 kali makan utama, 1–2 kali makan selingan.

Angka 35/35/30 hanya ditemukan di media sekunder (mis. Kompas, 17 Okt 2022) dan tidak ada di poster. Kartu Isi
Piringku tetap memakai proporsi Permenkes 41/2014 hlm. 84. Contoh porsi PIR25 boleh dipakai Nayla/Mia di materi atau
P3.
