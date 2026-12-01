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

## B. Masih terbuka (diskusikan dengan tim / dosen / nakes)

| ID | Pertanyaan | Default di kode (sementara) | Lokasi | Pemilik | Kenapa penting |
|---|---|---|---|---|---|
| O-01 | Nama aplikasi & maskot | "[Nama App]" | `config/app.ts` (`APP_NAME`) | Tim | Branding di semua layar |
| O-02 | Ambang early warning: (a) penurunan z antarkunjungan, (b) batas "mendekati −2 SD" | (a) 0,5 SD · (b) −1,5 SD · `provisional: true` | `clinicalRules.ews.zDrop`, `clinicalRules.ews.nearMinus2` | Indyra + dosen/nakes | Terlalu sensitif = alarm palsu; terlalu longgar = terlambat |
| O-03 | Definisi "BB naik": sekadar bertambah (> 0 g) atau memakai Kenaikan Berat Badan Minimal (KBM) per usia | > 0 g, `provisional: true` | `clinicalRules.ews.weightGainDefinition` | Indyra + bidan | Definisi berbeda → aturan "BB tidak naik 2×" berbeda hasil |
| O-04 | Ambang faktor prenatal: tinggi ibu, usia ibu, jarak kehamilan | tinggi < 150 cm · usia < 20 atau > 35 th · jarak < 24 bln · semua `provisional: true` | `clinicalRules.prenatal.*` | Karenina + bidan | Hanya LILA < 23,5 cm dan Hb < 11 g/dL yang sudah lazim |
| O-05 | Isi Piringku ditampilkan untuk anak < 2 tahun? | Disembunyikan untuk jalur balita (`features.isiPiringkuBalita = false`) | `config/features.ts` | Nayla + ahli gizi | Panduan MP-ASI berbeda dari Isi Piringku umum |
| O-06 | Verifikasi tabel kategori Permenkes No. 2 Tahun 2020 terhadap teks resmi | Tabel di `ARCHITECTURE.md` §7.4 | `clinicalRules.classification` | Adin | Salah ambang = salah status gizi |
| O-07 | Sumber data TKPI digital untuk nilai gizi resep | Nilai gizi `null` → UI "belum dihitung" | `data/tkpi/`, `content/recipes/*` | Ziana | Dilarang mengarang angka gizi |
| O-08 | Siapa menyiapkan ≥ 30 kasus uji dari WHO Anthro (input + z hasil) | Test identitas tabel saja sampai file ada | `tests/fixtures/who-anthro-cases.csv` | Adin | Bukti engine z-score benar |
| O-09 | Teks anjuran tablet tambah darah (dosis/frekuensi) | "Minum tablet tambah darah sesuai anjuran bidan" | `content/lessons/*`, pengingat I-06 | Ica + bidan | Jangan memberi dosis tanpa sumber |
| O-10 | Siapa saja akun kader/bidan demo, Posyandu mana | 1 Posyandu fiktif, 1 kader, 1 bidan, 1 admin | `scripts/seed.ts` | Pengguna | Untuk demo |
| O-11 | Aturan rekomendasi intervensi kuesioner praktik makan (K-07) | Tabel minimal 5 aturan, `provisional: true` | `clinicalRules.feeding` | Ria | Rekomendasi harus berdasar SLR/pedoman |
| O-12 | Batas waktu & tanggal demo | — | `docs/TASKS.md` | Pengguna | Menentukan apa yang masuk stretch |
| O-13 | Apakah kader boleh melihat data kehamilan/ANC? PRD §3 membatasi ke bidan & admin, Figma menampilkan menu ANC di sidebar kader | Ikut PRD: kader tidak bisa; menu tampil nonaktif "khusus bidan" | `lib/auth/require-role.ts` (`ANC_ROLES`) | Tim + bidan | Privasi data kehamilan |
| O-14 | Indikator pemicu early warning | PB/U–TB/U dan BB/PB–BB/TB; BB/U tidak memicu | `clinicalRules.ews.indicators` | Indyra + nakes | Menentukan jumlah peringatan |
| O-15 | Warna kategori "Risiko BB lebih" (tidak disebut di `ARCHITECTURE.md` §7.4) | `info` | `clinicalRules.classification` | Adin | Konsistensi status |
| O-16 | Batas trimester dan lama kehamilan | Trimester 2 mulai minggu 14, trimester 3 mulai minggu 28, 280 hari, `provisional: true` | `clinicalRules.pregnancy` | Ica + bidan | Materi & perkiraan lahir |
| O-17 | Koreksi 0,7 cm untuk anak < 9 bulan yang diukur berdiri: WHO anthro mengabaikannya, `ARCHITECTURE.md` §7.3 menerapkannya | Ikut `ARCHITECTURE.md` §7.3 | `lib/domain/zscore.ts` | Adin | Bisa berbeda dari WHO Anthro pada kasus langka |
| O-18 | Dependensi di luar `ARCHITECTURE.md` §2 yang sudah terpasang | `@supabase/supabase-js` (peer `@supabase/ssr`), `tsx` (seed), `@vitest/coverage-v8`, `eslint` + `eslint-config-next` | `package.json` | Pengguna | Aturan CLAUDE.md: dependensi baru perlu persetujuan |
| O-19 | Warna teks merek di atas `bg-subtle`: kontras Figma 4,5:1 tidak tercapai | Memakai token `action-primary` yang lebih gelap untuk teks di atas `bg-subtle` | `components/ui/*` | Desainer | WCAG AA |
| O-20 | Tampilan kartu untuk tabel kader di HP (catatan Figma K-01 "perlu desain lanjutan") | Tabel digulir mendatar | `app/(kader)/kader/*` | Desainer | Kenyamanan di HP |

## C. Usulan (belum disetujui, jangan dikoding)

_Isi di sini bila agent/tim menemukan ide di luar PRD._

- Ekspor laporan Posyandu (menu "Laporan" ada di Figma, isinya belum ada di PRD; ditampilkan "segera").
