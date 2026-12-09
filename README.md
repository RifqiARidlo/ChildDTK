# SapaTumbuh — Web app Klaster Stunting & Gizi Anak (K2)

Prototipe satu aplikasi untuk dua peran: **ibu** (HP) dan **kader/bidan** (tablet/desktop). Ruang lingkup ada di
[docs/PRD.md](docs/PRD.md), arsitektur di [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

> Semua data contoh fiktif. Jangan memasukkan data ibu/anak nyata. Aplikasi ini bukan alat diagnosis.
> Banyak ambang klinis masih sementara; daftarnya ada di [docs/DECISIONS.md](docs/DECISIONS.md) bagian B.

Produksi: <https://childdtk.vercel.app>

## Setup lokal

Butuh Node.js 22 atau lebih baru dan satu proyek Supabase.

1. `npm install`
2. Salin `.env.example` menjadi `.env.local`, lalu isi:

| Variabel | Dari mana | Dipasang di Vercel? |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Project Settings → API | Ya |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase → Project Settings → API | Ya |
| `DATABASE_URL` | Supabase → Connect → Transaction pooler (port 6543) | Ya |
| `DIRECT_URL` | Supabase → Connect → Session pooler (port 5432) | Tidak |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase → Project Settings → API | **Jangan** |
| `SEED_PASSWORD` | Buat sendiri, minimal 8 karakter | **Jangan** |

3. `npm run db:migrate` membuat tabel (RLS aktif tanpa policy; data hanya bisa dibaca lewat server).
4. `npm run seed` mengisi data contoh. Boleh dijalankan berulang: data contoh dibuat ulang dengan tanggal hari ini.
5. `npm run dev`, buka <http://localhost:3000>.

Agar ibu bisa langsung masuk setelah daftar, matikan **Confirm email** di Supabase → Authentication → Email.

## Akun demo

Kata sandi semua akun = nilai `SEED_PASSWORD`.

| Email | Peran |
|---|---|
| `admin@example.com` | Admin |
| `kader@example.com` | Kader, Posyandu Melati (contoh) |
| `bidan@example.com` | Bidan, Posyandu Melati (contoh) |
| `ibu.balita@example.com` | Ibu, jalur balita |
| `ibu.hamil@example.com` | Ibu, jalur hamil |

Admin bisa membuat akun lain dan mengubah peran di menu **Kelola akun** (`/kader/akun`). Supabase mengirim email
konfirmasi untuk akun yang dibuat di sana; bila batas email tercapai, pakai `npm run akun:buat`.

## Perintah

| Perintah | Guna |
|---|---|
| `npm run lint` / `npm run typecheck` / `npm run test` | Verifikasi standar |
| `npm run test:coverage` | Cakupan `lib/domain` |
| `npm run db:generate` / `npm run db:migrate` | Buat / jalankan migrasi |
| `npm run seed` | Isi ulang data contoh |
| `AKUN_PASSWORD=… npm run akun:buat -- --email … --nama "…" --peran kader [--posyandu <uuid>]` | Buat akun terkonfirmasi tanpa email (lokal; butuh `SUPABASE_SERVICE_ROLE_KEY` di `.env.local`) |

Pratinjau komponen: `/dev/komponen` (hanya mode development).

## Deploy

1. Jalankan `npm run db:migrate` dan `npm run seed` dari komputer lokal.
2. Di Vercel, import repo ini dan isi **tiga** variabel bertanda "Ya" di atas.
3. Deploy (`vercel deploy --prod`), lalu masuk dengan akun demo.

`vercel.json` menempatkan fungsi di Singapura (`sin1`), dekat dengan database. Sambungan GitHub otomatis belum aktif:
pasang Login Connection GitHub di akun Vercel, lalu jalankan `vercel git connect`.

## Menambah konten

Konten ada di `content/` (materi, resep, bahan, tips) dan divalidasi `lib/content-schema.ts`. Setiap kartu dan resep
wajib punya `source`. File bertanda `"draft": true` adalah contoh yang belum ditinjau. Jalankan `npm run test` setelah
mengubah konten. Data gizi resmi ada di `data/tkpi/` (TKPI 2017); asal resep dan aturan pemetaan bahan dicatat di
`content/recipes/SOURCES.md` dan `data/tkpi/SOURCES.md`.

## Keputusan terbuka

Lihat [docs/DECISIONS.md](docs/DECISIONS.md) bagian B. Nilai sementara terkumpul di `config/clinical-rules.ts`.
