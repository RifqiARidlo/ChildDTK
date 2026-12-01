# TASKS — Urutan pengerjaan

Kerjakan **satu milestone per sesi**. Jangan mulai milestone berikutnya sebelum semua cek di milestone saat ini lulus dan pengguna mengonfirmasi.

Perintah verifikasi standar: `npm run lint && npm run typecheck && npm run test`

## M0 — Fondasi

- [x] Inisialisasi Next.js (App Router, TS strict), Tailwind, ESLint, Vitest; skrip `lint`, `typecheck`, `test`, `db:generate`, `db:migrate`, `seed`.
- [x] `app/globals.css`: token GSM v2 sesuai `ARCHITECTURE.md` §8 (cek ulang nilai ke Figma bila akses MCP tersedia). Font Plus Jakarta Sans + Inter via `next/font`.
- [x] `components/ui/`: Button (Primary/Secondary/Ghost, disabled, tinggi 48), Chip (Default/Selected/Done × Interactive 48/Compact 32), StatusBadge (5 status), InputNumber (label, satuan, helper, error), AlertCard (waspada/risiko/bahaya: judul, alasan, tindakan), ProgressBar, BottomNav, SidebarNav, Card, EmptyState. Halaman `/dev/komponen` untuk preview semua varian (hanya di development).
- [x] Supabase Auth (`@supabase/ssr`): halaman masuk/daftar; `profiles` dibuat saat daftar (role `ibu`); `requireRole()`; redirect per peran (`/ibu/beranda` atau `/kader/hari-ini`).
- [x] Drizzle: `schema.ts` sesuai `ARCHITECTURE.md` §4, migrasi awal, RLS aktif di semua tabel.
- [x] `config/app.ts`, `config/features.ts`, `config/clinical-rules.ts` dengan nilai default + `provisional` + komentar ID keputusan.
- [x] `scripts/seed.ts`: 1 Posyandu, akun admin/kader/bidan/2 ibu, 6 anak dengan riwayat 3–4 pengukuran fiktif (konsisten dengan contoh di Figma K-01).

**Cek lulus:** verifikasi standar lulus; bisa daftar sebagai ibu dan masuk sebagai kader; `/dev/komponen` sesuai komponen Figma.

## M1 — Engine domain (tanpa UI)

- [x] `data/who/`: unduh tabel LMS resmi WHO (lihat §7.2). Bila gagal → berhenti, laporkan.
- [x] `age.ts`, `who-tables.ts`, `zscore.ts` (termasuk koreksi > ±3 SD indikator berat, koreksi 0,7 cm, pemilihan tabel PB/TB, rentang BB/PB–BB/TB, flag tidak masuk akal).
- [x] `classify.ts` (Permenkes), `mdd.ts`, `ews.ts`, `prenatal.ts`, `feeding-rules.ts`.
- [x] Test: identitas tabel (X = M → z = 0; X = SD(±2) → z = ±2), koreksi > 3 SD, batas kategori (tepat −3, −2, +1, +2, +3), 10 kasus MDD, setiap aturan EWS (terpicu & tidak terpicu), faktor prenatal dengan data kosong. Bila `tests/fixtures/who-anthro-cases.csv` ada → semua kasus selisih ≤ 0,01.

**Cek lulus:** coverage `lib/domain` ≥ 90 % baris; semua test lulus.

## M2 — P2 Kader/Bidan

Urutan: K-06 → K-01 → K-02 → K-03 → K-04 → K-05 → K-07 (node Figma di `ARCHITECTURE.md` §8).

- [x] K-06 daftar anak + tambah anak (layout ikuti K-01).
- [x] K-01 hari ini (ringkasan, tabel, filter).
- [x] K-02 input pengukuran → Server Action simpan: hitung z, simpan kategori, jalankan EWS, buat alerts.
- [x] K-03 hasil + grafik SVG dari tabel LMS + kartu peringatan.
- [x] K-04 daftar peringatan + tandai ditindaklanjuti (catatan wajib).
- [x] K-05 form ANC + skor prenatal (label "belum tervalidasi").
- [x] K-07 kuesioner praktik makan + rekomendasi (layout ikuti K-05).
- [x] State kosong/loading/error di semua halaman; otorisasi per Posyandu.

**Cek lulus:** alur kader seed: pilih anak → ukur → hasil → peringatan → tindak lanjut berjalan; screenshot tiap layar dibandingkan dengan Figma.

## M3 — P1 Ibu

Urutan: I-07 → I-01 → I-02 → I-03 → I-09 → I-04 → I-08 → I-05 → I-06.

- [x] Skema Zod + test validasi untuk semua file `content/` (sumber wajib).
- [ ] Konten awal (struktur + 1–2 contoh selesai; isi menunggu tim): ≥ 8 materi balita, ≥ 4 materi ibu hamil, ≥ 100 bahan di `food-items.json`, ≥ 30 resep. **Agent hanya membuat struktur + 1–2 contoh; isi konten dari tim** (Nayla, Ica, Angle, Ziana). Tandai file contoh dengan `"draft": true`.
- [x] I-07 onboarding, I-01 beranda balita, I-02 materi, I-03 kuis, I-09 hasil kuis.
- [x] I-04 resep + filter, I-08 detail resep (gizi `null` → "belum dihitung").
- [x] I-05 catat makan + skor MDD real-time.
- [x] I-06 beranda ibu hamil + pengingat.

**Cek lulus:** alur ibu seed berjalan di viewport 360 px; Lighthouse mobile halaman beranda: Accessibility ≥ 90.

## M4 — Penguatan & demo

- [x] Audit kontras & target sentuh; navigasi keyboard halaman kader.
- [x] Semua label `provisional` tampil di UI yang relevan.
- [x] README: cara setup, env, seed, akun demo, daftar keputusan terbuka (link `DECISIONS.md`).
- [ ] Deploy Vercel + Supabase; smoke test di URL produksi.

**Cek lulus:** demo end-to-end di URL produksi dengan akun seed, tanpa error console.

## Stretch (hanya dengan izin pengguna)

Lihat `PRD.md` §6.
