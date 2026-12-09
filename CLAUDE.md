# CLAUDE.md — Aturan kerja untuk Claude Code

File ini dibaca otomatis setiap sesi. Ikuti tanpa pengecualian kecuali pengguna mengatakan lain di chat.

## Konteks proyek

Web app Klaster 2 Stunting & Gizi Anak (Teknologi Kedokteran ITS). Satu aplikasi, dua peran:

- **Ibu** (P1, HP): edukasi gizi seimbang, resep MP-ASI pangan lokal, catat makan + skor keragaman pangan, jalur ibu hamil.
- **Kader/Bidan** (P2, tablet/desktop): pengukuran antropometri, z-score WHO, early warning, skrining risiko prenatal.

Dokumen wajib dibaca sebelum menulis kode:

1. `docs/PRD.md` — apa yang dibangun dan kriteria selesai per fitur.
2. `docs/ARCHITECTURE.md` — stack, struktur folder, skema data, aturan keamanan.
3. `docs/DECISIONS.md` — keputusan yang sudah diambil dan yang masih terbuka.
4. `docs/TASKS.md` — urutan milestone. Kerjakan hanya milestone yang diminta.

## Aturan keras

1. **Jangan menambah fitur di luar `docs/PRD.md`.** Ide tambahan ditulis di `docs/DECISIONS.md` bagian "Usulan", bukan dikoding.
2. **Jangan mengarang data klinis.** Tabel LMS WHO, kategori Permenkes, ambang aturan, dan nilai gizi TKPI hanya boleh berasal dari file sumber resmi di `data/` atau dari `config/clinical-rules.ts`. Kalau sumbernya belum ada, berhenti dan laporkan; jangan isi angka perkiraan.
3. **Ambang yang belum diputuskan** (lihat `docs/DECISIONS.md`, status `OPEN`) dipakai dari `config/clinical-rules.ts` dengan `provisional: true`, dan UI wajib menampilkan label "ambang sementara" / "belum tervalidasi".
4. **Akses database hanya di server** (Server Components, Server Actions, Route Handlers). `DATABASE_URL` dan `SUPABASE_SERVICE_ROLE_KEY` tidak boleh muncul di kode client. Setiap action memeriksa sesi dan peran.
5. **Ikuti desain Figma "GSM K2: IBU DAN ANAK"** (node-id ada di `docs/ARCHITECTURE.md` §8). Warna, tipografi, spacing hanya dari token di `app/globals.css` (hasil mapping GSM v2). Tidak ada hex/px mentah di komponen kecuali di file token.
6. **Status gizi selalu teks kategori + nilai z-score**, tidak pernah warna saja.
7. **Bahasa UI: Indonesia.** Untuk ibu pakai bahasa sehari-hari; istilah klinis boleh untuk kader.
8. **Semua data contoh fiktif.** Jangan memasukkan data pasien nyata ke seed, test, atau screenshot.

## Cara kerja per tugas

1. Sebelum mengubah kode: cek struktur folder, `package.json`, `git status`, dan dokumen terkait.
2. Tulis rencana singkat (file yang akan dibuat/diubah, cara verifikasi). Kalau ada ambiguitas yang berisiko salah arah, tanyakan maksimal 3 pertanyaan dulu.
3. Kerjakan dalam perubahan kecil dan atomik.
4. Verifikasi sebelum menyatakan selesai: `npm run lint`, `npm run typecheck`, `npm run test` harus lulus. Untuk UI, jalankan dev server dan bandingkan dengan frame Figma terkait.
5. Laporkan: apa yang selesai, bukti verifikasi, apa yang belum, dan keputusan terbuka yang ditemui.

## Kode

- TypeScript strict. Tidak ada `any` tanpa komentar alasan.
- Logika domain (z-score, klasifikasi, skor keragaman, early warning, skor prenatal) = fungsi murni di `lib/domain/`, tanpa akses DB/React, wajib unit test.
- Error handling eksplisit: validasi input dengan Zod di setiap Server Action/Route Handler; pesan error yang bisa dibaca pengguna.
- Hindari dependensi baru tanpa alasan. Daftar dependensi yang disetujui ada di `docs/ARCHITECTURE.md` §2; selain itu tanya dulu.
- Tidak ada placeholder `// TODO` di kode yang dinyatakan selesai, kecuali yang merujuk ID keputusan terbuka (mis. `// DECISION O-03`).

## Git

- Conventional Commits: `feat:`, `fix:`, `refactor:`, `docs:`, `chore:`, `test:`.
- Satu commit = satu perubahan logis. Tidak ada kode debug (`console.log`) yang ikut ter-commit.
- Jangan push ke `main` langsung bila pengguna memakai branch; tanyakan bila ragu.

## Kalau sesuatu macet

Kalau perintah gagal dua kali, dependensi tidak bisa diinstal, file sumber resmi (WHO/TKPI) tidak bisa diunduh, atau akses Figma ditolak: **berhenti dan laporkan** apa yang dicoba dan apa yang dibutuhkan. Jangan mencari jalan pintas dengan data buatan.
