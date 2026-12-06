# DECISIONS — Log keputusan

Dokumen hidup. Setiap keputusan klinis/produk yang memengaruhi kode tercatat di sini dengan ID. Kode yang bergantung pada keputusan terbuka memakai nilai default dari `config/clinical-rules.ts`, ditandai `provisional: true` dan komentar `// DECISION O-xx`, dan UI menampilkan label "ambang sementara".

**Cara menutup keputusan terbuka:** isi kolom Keputusan + sumber + tanggal, pindahkan ke bagian "Sudah diputuskan", ubah nilai di `config/clinical-rules.ts`, set `provisional: false`, jalankan test, commit `docs:` + `fix:`.

## A. Sudah diputuskan

| ID | Keputusan | Alasan / trade-off | Tanggal |
|---|---|---|---|
| D-001 | Satu app Next.js, dua area berbasis peran (ibu, kader/bidan) | Data Anak & Pengukuran dipakai bersama, satu deploy. Risiko konflik kode antar-tim dimitigasi dengan kepemilikan folder | Des 2026 |
| D-002 | Hosting Vercel + Supabase (Postgres + Auth) | Gratis untuk prototipe, auth siap pakai. Kekurangan: cold start serverless, proyek free bisa di-pause | Des 2026 |
| D-003 | Akses DB lewat Drizzle + `DATABASE_URL`, hanya di server; RLS aktif tanpa policy | Portabel (bisa pindah ke Railway/Neon cukup ganti env). Otorisasi harus di kode | Des 2026 |
| D-004 | Konten materi, resep, dan daftar bahan sebagai file JSON di repo | Bisa direview via PR, sumber wajib. Ubah konten = deploy ulang | Des 2026 |
| D-005 | Semua keputusan sistem rule-based; tidak ada ML di MVP | Bisa ditelusuri, tidak butuh dataset. Z-score deterministik dari tabel WHO | Des 2026 |
| D-006 | Computer vision dan alat ukur IoT di luar MVP | Terlalu berat untuk sisa waktu; endpoint perangkat jadi stretch | Des 2026 |
| D-007 | Figma "GSM K2: IBU DAN ANAK" halaman GSM v2 + Komponen = sumber kebenaran UI | Token & komponen sudah dibuat sebagai variabel/komponen Figma | Des 2026 |
| D-008 | Data demo fiktif saja; tidak ada data ibu/anak nyata | Belum ada persetujuan etik & persetujuan subjek (UU PDP) | Des 2026 |
| O-05 | Isi Piringku **tidak** ditampilkan untuk anak < 24 bulan (ada panduan tersendiri 6–8, 9–11, 12–23 bulan). Materi 2 "Isi Piringku" dan kartu Isi Piringku di beranda hanya untuk anak ≥ 24 bulan dan jalur ibu hamil. `features.isiPiringkuMinMonths = 24` | Nayla (PIC edukasi), dokumen "P1 - K2 - DTK" tab Nayla; sumber: rsmh.co.id "Isi Piringku untuk bayi", Puskesmas Pelangan "Isi Piringku untuk balita 12–23 bulan". Proporsi untuk 2–5 tahun masih dibahas di O-21 | 6 Des 2026 |
| D-009 | Filter usia resep mengikuti rentang Permenkes 41/2014 hlm. 60: label "6–9 bln", "9–12 bln", "12–24 bln"; batas atas eksklusif (data tetap 6–8, 9–11, 12–23 bulan penuh). Label usia resep ditampilkan dengan cara yang sama | Nayla (catatan Materi 6) + tugas Ziana; disetujui pengguna. Artikel Kemenkes S4 (6–8, 9–11) tidak konsisten angkanya | 6 Des 2026 |
| D-010 | Materi edukasi memakai 11 materi Nayla (slug sesuai peta materi). Jalur balita: Materi 1–10 sesuai usia; jalur hamil: Materi 1, 2, 3, 4, 7, 8, 11 + materi anemia/TTD. Semua `draft: true` sampai ditinjau ahli gizi; catatan "[cek]" tidak ditampilkan ke ibu dan dicatat di O-24 | Disetujui pengguna. Isi dan sumber per halaman dari dokumen Nayla | 6 Des 2026 |
| D-011 | Menu ibu tetap sesuai PRD (Beranda · Belajar · Resep · Catat). HP: bilah bawah. Desktop (≥ 1024 px): bilah atas dan tata letak dua/tiga kolom mengikuti wireframe Nayla (W2, W4, W5, W6) | Disetujui pengguna. Menu "Pantau Tumbuh" dan "Lainnya" dari wireframe dicatat di Usulan | 6 Des 2026 |
| D-012 | Kuis: lulus ≥ 2 dari 3, label "Mantap" untuk 3 dari 3, penjelasan per pilihan jawaban. Skor percobaan pertama disimpan terpisah dari skor terbaik (bahan evaluasi pre-post M4) | Dokumen Nayla, "Aturan tampilan" dan "Data yang perlu disiapkan" | 6 Des 2026 |
| D-013 | Tabel kader di HP (< 768 px) tampil sebagai daftar kartu; di tablet/desktop tetap tabel. Navigasi kader di HP menjadi bilah atas yang bisa digeser | Permintaan pengguna (tampilan HP kurang bagus); menutup default O-20 | 6 Des 2026 |
| O-01 | Nama aplikasi **SapaTumbuh** (`APP_NAME`). Maskot belum ditentukan | Diputuskan pengguna (PIC repo) | 6 Des 2026 |
| D-014 | Peringatan dini (O-02, sebagian): z < −1,5 SD = Waspada "mendekati −2 SD". Penurunan z ≥ 0,5 SD tetap dipakai tetapi masih sementara (O-02) | Jawaban tim (Indyra): mengikuti Buku KIA dan pedoman KMS Kemenkes. Halaman rujukan belum dicantumkan | 6 Des 2026 |
| D-015 | "BB naik" (O-03) = kenaikan BB sejak penimbangan bulan lalu ≥ KBM. Tidak naik 1× = Waspada, 2× berturut-turut = Risiko. KBM per jenis kelamin: perempuan 1–3 bln 900 g · 4–6 bln 600 g · 7–9 bln 450 g · 10–11 bln 300 g · 12–24 bln 200 g (bulan 0 tidak ada); laki-laki 0–2 bln 900 g · 3–5 bln 600 g · 6–8 bln 450 g · 9–11 bln 300 g · 12–24 bln 200 g. Usia > 24 bulan: 200 g, masih `provisional` | Jawaban tim dari KMS Buku KIA (dua halaman KMS tercetak beda di bulan 3, 6, 9, jadi disimpan per jenis kelamin). Kriteria "grafik mengikuti garis pertumbuhan" belum dihitung aplikasi; yang dihitung hanya KBM. Penimbangan yang tidak berurutan bulan tidak dinilai | 6 Des 2026 |
| D-016 | Indikator pemicu peringatan (O-14): PB/U–TB/U, BB/PB–BB/TB, **dan BB/U** | Jawaban tim: aturan rujukan KMS memakai posisi BB di kurva, jadi BB/U dipakai di lapangan | 6 Des 2026 |
| O-07 | Sumber gizi: TKPI 2017 Kemenkes (PDF resmi dari repository.kemkes.go.id/book/777) dikonversi ke `data/tkpi/tkpi-2017.csv` (1.146 bahan). Nilai gizi resep memakai angka yang tercetak di buku resep Kemenkes 2022/2023 (`basis: "buku"`); hitung ulang dari TKPI belum diperlukan | Kandidat sumber dari Ziana. Cara konversi, checksum, dan pemeriksaan di `data/tkpi/SOURCES.md` | 6 Des 2026 |
| D-017 | 106 bahan Catat makan dipetakan ke 8 kelompok WHO/UNICEF 2021 (Lampiran 6): nama yang tercantum di lampiran dulu, sisanya pakai RE dari TKPI (≥ 120 RE/100 g = kaya vitamin A). Setiap bahan menyimpan `tkpiCode` | Memenuhi I-05 (≥ 100 bahan). Aturan dan hasil per bahan di `data/tkpi/SOURCES.md` | 6 Des 2026 |
| D-018 | 20 resep MP-ASI disalin dari buku resep Kemenkes 2023 (15) dan 2022 (5); dua resep draf Figma dihapus. Waktu memasak tidak ada di buku, jadi tidak ditampilkan | Target I-04 = 30; dua buku resmi hanya memuat 20 resep berbeda untuk 6–23 bulan. Rincian di `content/recipes/SOURCES.md` | 6 Des 2026 |
| O-06 | Tabel kategori di `clinicalRules.classification` sama dengan Permenkes No. 2 Tahun 2020, Lampiran Bab II huruf B "Kategori dan Ambang Batas Status Gizi Anak" (Berita Negara 2020 No. 7, hlm. 14), termasuk batas: "−3 SD sd <−2 SD" = −3 ≤ z < −2. `provisional: false` | Dicek terhadap PDF resmi peraturan.go.id/files/bn7-2020.pdf. Warna "Risiko BB lebih" tetap O-15 karena peraturan tidak mengatur warna | 6 Des 2026 |
| O-09 | Teks TTD: "1 tablet per hari selama hamil, lanjut selama nifas; minimal 90 tablet selama hamil; ikuti anjuran bidan". Pengingat harian: "Minum 1 tablet tambah darah hari ini" (`TTD_REMINDER`) | Dicek ke teks resmi: Permenkes 41/2014 hlm. 50 dan Permenkes 21/2021 Pasal 13 ayat 7 huruf g. Permenkes 2/2025 Pasal 85 huruf d mencabut 21/2021 hanya bagian kontrasepsi dan kesehatan seksual; pasal masa hamil masih berlaku. Ica + bidan boleh mengubah kalimatnya | 6 Des 2026 |
| D-019 | 10 resep MP-ASI dari Permenkes 41/2014 (PGS) hlm. 62–69 ditambahkan: 5 makanan lumat (6–8 bln) dan 5 makanan lembik (9–11 bln) sesuai tabel pola MP-ASI hlm. 59. Total 30 resep, I-04 terpenuhi; O-26 ditutup | Sumber yang ditunjuk Ziana (tugas 2, "Permenkes No. 41 Tahun 2014 hlm. 62–68"). Gizi per resep karena sumber tidak menyebut porsi. Rincian di `content/recipes/SOURCES.md` | 6 Des 2026 |

## B. Masih terbuka (diskusikan dengan tim / dosen / nakes)

| ID | Pertanyaan | Default di kode (sementara) | Lokasi | Pemilik | Kenapa penting |
|---|---|---|---|---|---|
| O-02 | Ambang penurunan z antarkunjungan (Z_DROP) | 0,5 SD · `provisional: true` | `clinicalRules.ews.zDrop` | Indyra + dosen/nakes | Batas −1,5 SD sudah diputuskan (D-014). Angka 0,5 SD dipakai tim tetapi belum ditemukan sumber resminya (Indyra, 6 Des 2026) |
| O-04 | Ambang faktor prenatal: tinggi ibu, usia ibu, jarak kehamilan | tinggi < 150 cm · usia < 20 atau > 35 th · jarak < 24 bln · semua `provisional: true` | `clinicalRules.prenatal.*` | Karenina + bidan | Hanya LILA < 23,5 cm dan Hb < 11 g/dL yang sudah lazim |
| O-08 | Siapa menyiapkan ≥ 30 kasus uji dari WHO Anthro (input + z hasil) | Test identitas tabel saja sampai file ada | `tests/fixtures/who-anthro-cases.csv` | Adin | Bukti engine z-score benar |
| O-10 | Siapa saja akun kader/bidan demo, Posyandu mana | 1 Posyandu fiktif, 1 kader, 1 bidan, 1 admin | `scripts/seed.ts` | Pengguna | Untuk demo |
| O-11 | Aturan rekomendasi intervensi kuesioner praktik makan (K-07) | Tabel minimal 5 aturan, `provisional: true` | `clinicalRules.feeding` | Ria | Rekomendasi harus berdasar SLR/pedoman |
| O-12 | Batas waktu & tanggal demo | — | `docs/TASKS.md` | Pengguna | Menentukan apa yang masuk stretch |
| O-13 | Apakah kader boleh melihat data kehamilan/ANC? PRD §3 membatasi ke bidan & admin, Figma menampilkan menu ANC di sidebar kader | Ikut PRD: kader tidak bisa; menu tampil nonaktif "khusus bidan" | `lib/auth/require-role.ts` (`ANC_ROLES`) | Tim + bidan | Privasi data kehamilan |
| O-15 | Warna kategori "Risiko BB lebih" (tidak disebut di `ARCHITECTURE.md` §7.4) | `info` | `clinicalRules.classification` | Adin | Konsistensi status |
| O-16 | Batas trimester dan lama kehamilan | Trimester 2 mulai minggu 14, trimester 3 mulai minggu 28, 280 hari, `provisional: true` | `clinicalRules.pregnancy` | Ica + bidan | Materi & perkiraan lahir |
| O-17 | Koreksi 0,7 cm untuk anak < 9 bulan yang diukur berdiri: WHO anthro mengabaikannya, `ARCHITECTURE.md` §7.3 menerapkannya | Ikut `ARCHITECTURE.md` §7.3 | `lib/domain/zscore.ts` | Adin | Bisa berbeda dari WHO Anthro pada kasus langka |
| O-18 | Dependensi di luar `ARCHITECTURE.md` §2 yang sudah terpasang | `@supabase/supabase-js` (peer `@supabase/ssr`), `tsx` (seed), `@vitest/coverage-v8`, `eslint` + `eslint-config-next` | `package.json` | Pengguna | Aturan CLAUDE.md: dependensi baru perlu persetujuan |
| O-19 | Warna teks merek di atas `bg-subtle`: kontras Figma 4,5:1 tidak tercapai | Memakai token `action-primary` yang lebih gelap untuk teks di atas `bg-subtle` | `components/ui/*` | Desainer | WCAG AA |
| O-21 | Proporsi piring anak 2–5 tahun: versi dewasa (pokok 1/3, sayur 1/3, lauk 1/6, buah 1/6; Materi 2 Nayla) atau versi balita 35/35/30 (Mia, mengutip paparan BBPOM/Kemenkes 2018, poster asli belum dicek) | Kartu Isi Piringku dan Materi 2 memakai versi dewasa (Permenkes 41/2014 hlm. 84) | `components/ibu/isi-piringku.tsx`, `content/lessons/isi-piringku.json` | Nayla + Mia + ahli gizi | Piring P3 dan app harus berkata sama · Dicek 6 Des 2026: poster resmi "Isi Piringku untuk Balita 2–5 Tahun" tidak bisa diunduh (ayosehat 404, promkes 503). Permenkes 41/2014 hlm. 84 hanya menyebut setengah piring sayur+buah, setengah pokok+lauk, sayur > buah, pokok > lauk. Angka 35/35/30 hanya ditemukan di sumber sekunder. Perlu file poster dari tim/Puskesmas |
| O-22 | QR kartu P3 membuka halaman apa: publik tanpa login atau deep link materi setelah login | QR sementara ke halaman awal | routing P1 | Mia + Ridlo | Login di tengah jalan membuat ibu berhenti |
| O-23 | Protokol uji P3 (penguji, tugas, ukuran) | Usulan Mia: 5–10 penguji dewasa, SUS + tugas pindai QR + susun puzzle | `docs/TASKS.md` | Mia + Rayhan | PRD §5 melarang uji ke ibu hamil, bayi, balita |
| O-24 | Sisa bagian "[cek]" di materi Nayla: (a) pembagian 2/3–1/3 di Materi 2 bersumber infografis Kemenkes Isi Piringku (S2) yang belum diunduh; proporsi balita ikut O-21; (b) contoh tanda lapar/kenyang Materi 9 (kartu dikembalikan ke kalimat WHO 2003 pedoman 3; soal 1 masih memakai contoh "menutup mulut") | Materi tampil dengan label draf | `content/lessons/*` | Nayla + ahli gizi | Sudah dicek 6 Des 2026 dan cocok: vitamin A Materi 3 (WHO/UNICEF 2021 Lampiran 6 + TKPI), air Materi 8 dan energi Materi 11 (AKG Permenkes 28/2019 Tabel 1), −2 SD Materi 10 (Permenkes 2/2020 Lampiran B), ANC 6× dan TTD Materi 11 (Permenkes 21/2021 Ps. 13). Rujukan halaman Materi 2 dikoreksi ke hlm. 84 |
| O-25 | Kejanggalan di buku resep Kemenkes: protein 45,1 g/porsi (Bubur sup daging kacang merah), nilai gizi Bubur kentang saus pepaya di PGS sama persis dengan resep sebelumnya, bahan di langkah tidak ada di daftar, takaran tanpa satuan | Nilai gizi kedua resep itu dikosongkan; sisanya disalin apa adanya | `content/recipes/SOURCES.md` | Ziana + ahli gizi | Angka gizi yang salah tidak boleh tampil ke ibu |

## C. Usulan (belum disetujui, jangan dikoding)

_Isi di sini bila agent/tim menemukan ide di luar PRD._

- Menu ibu versi wireframe Nayla: Beranda · Pantau Tumbuh · Edukasi (sub-tab Materi, Resep MP-ASI, Catat Makan) · Lainnya (jalur ibu hamil, Set Isi Piringku P3, Sumber pedoman W10, Tentang). "Pantau Tumbuh" untuk ibu belum ada di PRD.
- Halaman Sumber pedoman (W10) yang mendaftar S1–S6 dan V1–V5.
- Isi Piringku interaktif: ketuk sektor membuka materi dan 2 resep terkait (W2 komponen 4).
- Halaman publik `/isi-piringku` sebagai tujuan QR kartu P3, tanpa data pribadi dan tanpa kuis tersimpan (Mia).
- PRD §4.4 "P3 — Set fisik" (puzzle, piring silikon, kartu panduan, QR, protokol uji) dari draf Mia.
- Ekspor laporan Posyandu (menu "Laporan" ada di Figma, isinya belum ada di PRD; ditampilkan "segera").
