# Prompt untuk Claude Code

## Persiapan (dilakukan manusia, sekali)

1. Buat folder repo kosong, `git init`, lalu taruh file ini:
   ```
   CLAUDE.md
   docs/PRD.md  docs/ARCHITECTURE.md  docs/DECISIONS.md  docs/TASKS.md  docs/KICKOFF_PROMPT.md
   ```
2. Buat project Supabase; siapkan `.env.local` sesuai `docs/ARCHITECTURE.md` §5 (jangan di-commit; tambahkan ke `.gitignore`).
3. Sambungkan Figma MCP ke Claude Code (ikuti dokumentasi resmi Figma MCP server). Pastikan akun Figma punya akses **edit** ke file "GSM K2: IBU DAN ANAK".
4. Jalankan `claude` di folder repo.

## Prompt pembuka (tempel apa adanya)

```
Kamu akan membangun web app di repo ini. Sebelum menulis kode apa pun:

1. Baca CLAUDE.md, lalu docs/PRD.md, docs/ARCHITECTURE.md, docs/DECISIONS.md, docs/TASKS.md secara lengkap.
2. Cek akses Figma MCP ke file "GSM K2: IBU DAN ANAK" (fileKey QXliZVWR0eZMrEn61vicgV): ambil variabel dari node 52:2 dan screenshot node 55:2 (README desain). Kalau akses gagal, laporkan dan lanjutkan memakai token di ARCHITECTURE.md §8.
3. Ringkas pemahamanmu dalam ≤ 15 baris: tujuan, dua peran, stack, dan apa saja yang TIDAK boleh dibangun.
4. Daftar keputusan terbuka (O-xx) yang akan memengaruhi Milestone M0 dan M1, beserta default yang akan kamu pakai.
5. Tulis rencana Milestone M0 saja: file yang akan dibuat, urutan, dan cara verifikasi.

Berhenti setelah langkah 5 dan tunggu persetujuanku. Jangan mengerjakan M1 atau milestone lain.
```

## Prompt per milestone (setelah rencana disetujui)

```
Kerjakan Milestone M{N} sesuai docs/TASKS.md. Ikuti CLAUDE.md.
- Commit kecil dengan Conventional Commits.
- Untuk setiap layar, buka frame Figma terkait (node-id di ARCHITECTURE.md §8) dan baca kotak "CATATAN DESAIN" di sampingnya.
- Jangan mengarang data klinis atau konten; bila sumber tidak ada, berhenti dan laporkan.
- Di akhir: jalankan npm run lint, npm run typecheck, npm run test; laporkan hasil, daftar checklist M{N} yang sudah/belum, dan keputusan terbuka yang ditemui.
```

## Prompt saat menutup keputusan terbuka

```
Keputusan O-{xx} sudah diambil: {isi keputusan}, sumber: {sumber}, tanggal: {tanggal}.
Perbarui docs/DECISIONS.md (pindah ke bagian A), ubah nilai di config/clinical-rules.ts atau config terkait, set provisional: false, perbarui test yang terdampak, jalankan verifikasi, lalu commit.
```

## Prompt saat menambah layar yang belum ada di Figma

```
Layar {ID} belum punya frame Figma. Bangun mengikuti pola layar {ID terdekat} (node {node-id}) dan komponen di components/ui. Jangan membuat komponen baru kecuali benar-benar perlu; bila perlu, jelaskan dulu alasannya.
```
