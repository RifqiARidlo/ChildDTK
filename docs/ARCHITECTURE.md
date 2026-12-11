# ARCHITECTURE — SapaTumbuh

## 1. Gambaran

```
Browser (ibu: HP · kader/bidan: tablet/laptop)
        │  HTTPS
        ▼
Next.js App Router (Vercel)
  ├─ Server Components / Server Actions / Route Handlers  ← semua akses data di sini
  │     ├─ lib/auth  → Supabase Auth (cookie session via @supabase/ssr)
  │     ├─ lib/db    → Drizzle ORM → Postgres Supabase (DATABASE_URL, pooler)
  │     └─ lib/domain→ fungsi murni: z-score, klasifikasi, MDD, early warning, prenatal
  └─ Client Components hanya untuk interaksi (chip, form, kuis)
```

Satu deploy, satu database, dua area berbasis peran. Tidak ada service Python/ML di MVP (lihat D-005, D-006). Bila nanti butuh CV/ML, tambahkan service terpisah yang dipanggil via HTTP; `lib/domain` tidak berubah.

## 2. Stack & dependensi yang disetujui

| Kebutuhan | Pilihan | Catatan |
|---|---|---|
| Framework | Next.js (App Router, versi stabil terbaru) + TypeScript strict | |
| Styling | Tailwind CSS (versi stabil terbaru) + CSS variables dari GSM v2 | Token di `app/globals.css` |
| Font | `next/font/google`: Plus Jakarta Sans (judul), Inter (isi) | |
| Ikon | `lucide-react` | Nama ikon sama dengan komponen `Icon/*` di Figma |
| Auth | Supabase Auth via `@supabase/ssr` | Email + kata sandi |
| DB | Postgres (Supabase) + `drizzle-orm` + `drizzle-kit` + `postgres` (postgres-js) | Pooler mode transaction → `prepare: false` |
| Validasi | `zod` | Semua input Server Action |
| Test | `vitest` | Unit test `lib/domain`; e2e opsional |
| Grafik | SVG buatan sendiri (polyline dari tabel LMS) | Tanpa library chart |
| Alat pendukung (O-18, disetujui pengguna 6 Des 2026) | `@supabase/supabase-js` (peer `@supabase/ssr`; seed dan `akun:buat`), `tsx`, `@vitest/coverage-v8`, `eslint` + `eslint-config-next` | |

Dependensi lain: tanya pengguna dulu.

## 3. Struktur folder

```
app/
  page.tsx                             ← beranda publik (D-029); mulai/ = arahkan ke beranda sesuai peran
  (auth)/masuk/page.tsx, daftar/page.tsx, lupa-sandi/, sandi-baru/, ganti-sandi/ (D-030)
  auth/pulih/                          ← penerima tautan email atur ulang sandi (+ sesi/route.ts)
  piri/                                ← game P3 Main Bareng Piri (D-037), publik, data hanya di localStorage
  (publik)/isi-piringku, sumber         ← halaman publik tanpa sesi dan tanpa DB (O-22, W10)
  (ibu)/ibu/layout.tsx                 ← guard role=ibu, bilah atas desktop; (utama)/layout.tsx = bilah bawah HP
       onboarding/, beranda/, belajar/, belajar/[slug]/, belajar/[slug]/kuis/,
       resep/, resep/[slug]/, catat/
  (kader)/kader/layout.tsx             ← sidebar, guard role=kader|bidan|admin
       hari-ini/, anak/, anak/[childId]/, anak/[childId]/ukur/,
       anak/[childId]/hasil/[measurementId]/, anak/[childId]/praktik-makan/,
       peringatan/, anc/, anc/[pregnancyId]/
  globals.css                          ← token GSM v2
components/ibu/, components/kader/     ← komponen khusus satu peran
components/ui/                         ← Button, Chip, StatusBadge, InputNumber, AlertCard,
                                         ProgressBar, BottomNav, SidebarNav, Card, EmptyState
lib/
  auth/   server.ts, require-role.ts
  db/     client.ts, schema.ts, queries/*.ts
  domain/ age.ts, who-tables.ts, zscore.ts, classify.ts, mdd.ts, ews.ts, prenatal.ts, feeding-rules.ts
config/clinical-rules.ts               ← SEMUA ambang + flag provisional + ID keputusan
content/
  lessons/*.json   recipes/*.json   food-items.json   (lihat §6)
data/
  who/   file resmi WHO + SOURCES.md (URL, tanggal unduh)
  tkpi/  tkpi-2017.csv + parse_tkpi.py + SOURCES.md (O-07)
drizzle/                               ← migrasi
scripts/seed.ts                        ← akun demo + data fiktif
scripts/create-account.ts              ← `npm run akun:buat`: akun terkonfirmasi tanpa email (lokal, kunci service role)
tools/figma-warm-botanical/            ← plugin Figma lokal sekali pakai: migrasi palet GSM ke D-024 (lihat README di folder itu)
tests/  domain/*.test.ts, fixtures/who-anthro-cases.csv (O-08)
```

## 4. Model data (Postgres)

Semua tabel: `id uuid pk default gen_random_uuid()`, `created_at timestamptz default now()`.

| Tabel | Kolom utama | Catatan |
|---|---|---|
| `posyandu` | name, village, puskesmas | |
| `profiles` | id (= auth.users.id), role (`ibu`/`kader`/`bidan`/`faskes`/`admin`), full_name, posyandu_id? , onboarding_track (`balita`/`hamil`)? | Dibuat saat daftar; role default `ibu`. posyandu_id wajib untuk kader/bidan/faskes; untuk ibu terisi setelah permintaan disetujui (D-033) |
| `connection_requests` | id, mother_profile_id, posyandu_id, status (`pending`/`accepted`/`rejected`/`cancelled`), note? (≤ 200), decided_by?, decided_at?, created_at | Permintaan ibu terhubung ke Posyandu (D-033). Disetujui: profil ibu + anak/kehamilan tanpa Posyandu masuk Posyandu itu |
| `children` | name, sex (`L`/`P`), birth_date (date), born_preterm? (bool, D-042), mother_name, mother_profile_id?, posyandu_id?, created_by, archived_at?, archived_by?, archive_reason? | Anak bisa didaftarkan ibu (punya mother_profile_id) atau kader; kader/bidan menautkannya ke akun ibu lewat email (D-027). `archived_at` terisi = dihapus kader/bidan, hanya terlihat di Arsip admin (D-025) |
| `measurements` | child_id, measured_on (date), age_days, weight_kg numeric(5,2)?, length_height_cm numeric(5,1)?, position (`recumbent`/`standing`), source (`manual`/`device`), measured_by, z_lhfa?, z_wfa?, z_wflh?, categories jsonb, flags jsonb, calc_version | z-score disimpan saat simpan + versi engine |
| `alerts` | child_id, measurement_id, rule_code, level (`waspada`/`risiko`/`bahaya`), title, reason, recommendation, provisional bool, status (`open`/`done`), resolved_by?, resolved_at?, resolution_note? | Satu aturan terpicu = satu baris |
| `pregnancies` | mother_profile_id?, mother_name, mother_birth_date, lmp_date (HPHT), gravida, posyandu_id?, linked_child_id? | |
| `anc_visits` | pregnancy_id, visit_date, gestational_weeks, maternal_height_cm?, muac_cm?, hb_g_dl?, interval_months?, risk_factors jsonb, risk_count, rules_version, recorded_by | |
| `food_logs` | child_id, log_date, food_key (dari `content/food-items.json`, atau `custom:<kelompok>:<nama>` untuk makanan tulis sendiri, D-026), created_by | unique(child_id, log_date, food_key) |
| `lesson_progress` | profile_id, lesson_slug, completed_at?, best_score, attempts | unique(profile_id, lesson_slug) |
| `reminders` | profile_id, type (`ttd`/`anc`), label, due_on?, done_on? | In-app saja |
| `feeding_assessments` | child_id, assessed_on, answers jsonb, recommendations jsonb, rules_version, assessed_by | K-07 |
| `page_views` | id (dibuat klien per tampilan halaman), visitor_id (acak per perangkat), session_id (per tab, baru setelah 30 menit diam), profile_id?, role?, path (tanpa query, ID → `:id`), started_at, duration_ms (waktu aktif) | Log aktivitas admin (D-028). Ditulis lewat `POST /api/kunjungan`; dihapus setelah 180 hari |

## 5. Keamanan & otorisasi

1. Aktifkan RLS di **semua** tabel tanpa policy untuk `anon`/`authenticated` → tabel tidak bisa dibaca lewat API REST Supabase walau anon key ada di browser.
2. Server memakai `DATABASE_URL` (role postgres) via Drizzle. Karena ini melewati RLS, **otorisasi wajib di kode**: `requireRole([...])` di setiap layout/page/action + filter data:
   - `ibu`: hanya baris dengan `mother_profile_id = auth.uid()` / `profile_id = auth.uid()`.
   - `kader`/`bidan`: hanya baris dengan `posyandu_id = profile.posyandu_id`.
   - `admin`: semua.
3. Akun kader/bidan/admin dibuat oleh `scripts/seed.ts` memakai `SUPABASE_SERVICE_ROLE_KEY` (hanya dijalankan lokal, tidak pernah di kode app).
4. Validasi Zod di setiap Server Action; nilai antropometri di luar rentang wajar ditolak dengan pesan yang jelas.

Env:

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=        # atau publishable key, sesuai dashboard Supabase
DATABASE_URL=                         # transaction pooler (port 6543), prepare: false
DIRECT_URL=                           # koneksi langsung/session untuk drizzle-kit migrate
SUPABASE_SERVICE_ROLE_KEY=            # hanya untuk scripts/seed.ts, jangan di-deploy ke client
```

## 6. Konten (file, bukan DB)

Konten edukasi dan resep disimpan sebagai JSON di repo supaya bisa direview tim (Nayla, Ica, Ziana, Angle) lewat pull request dan setiap butir punya sumber. Trade-off: perubahan konten butuh deploy ulang; diterima untuk MVP.

```jsonc
// content/lessons/mpasi-per-usia.json
{ "slug": "mpasi-per-usia", "track": "balita", "order": 6, "title": "MP-ASI per usia",
  "ageMonths": [6, 23], "minutes": 3,
  "cards": [{ "title": "...", "body": "...", "table": { "...": "..." }, "source": "Permenkes 41/2014 ..." }],
  "quiz": [{ "q": "...", "options": ["...","...","..."], "answer": 1, "explanation": "..." }] }

// content/food-items.json
[{ "key": "telur-ayam", "name": "Telur", "group": 6, "animalSource": true, "aliases": ["telur ayam"], "tkpiCode": "HR002" }]

// content/recipes/nasi-tim-ikan-telur-sayuran.json
{ "slug": "...", "title": "...", "ageMonths": [9, 11], "minutes": null, "portions": 3,
  "ingredients": [{ "foodKey": "telur-puyuh", "grams": 30, "tkpiCode": "HR011", "text": "30 gr (3 butir) telur puyuh, kocok" }],
  "extras": ["300 ml kaldu ayam"], "steps": ["..."],
  "nutrition": { "energyKcal": 117, "proteinG": 4.8, "fatG": 4.5, "per": "porsi", "basis": "buku" },
  "note": "...", "source": "Kemenkes RI (2023), Buku Resep ..., hlm. 22" }
```

Validasi semua file konten dengan skema Zod saat build/test; konten tanpa `source` = gagal test.

## 7. Spesifikasi domain (`lib/domain`, wajib unit test)

### 7.1 Usia — `age.ts`
- `ageDays = measured_on − birth_date` (tanggal saja, UTC). Ditolak bila < 0 atau > 1856 hari (≈ 60 bln).
- Bulan untuk tampilan: `ageDays / 30.4375`, dibulatkan ke bawah.

### 7.2 Tabel WHO — `who-tables.ts`
- Sumber: tabel LMS resmi WHO Child Growth Standards 2006 (versi "expanded" per hari / per panjang bila tersedia) untuk: length/height-for-age, weight-for-age, weight-for-length, weight-for-height, per jenis kelamin. Simpan file asli di `data/who/` + `SOURCES.md` (URL, tanggal unduh).
- **Jangan mengetik ulang atau menghasilkan angka L, M, S sendiri.** Bila file tidak bisa diunduh, berhenti dan minta pengguna menaruh file.
- Bila langkah tabel lebih kasar dari input, interpolasi linear L, M, S antar baris.

### 7.3 Z-score — `zscore.ts`
- LMS: `z = ((X/M)^L − 1) / (L·S)`; bila `L = 0`: `z = ln(X/M) / S`.
- Untuk indikator berbasis berat (BB/U, BB/PB, BB/TB), bila |z| > 3 pakai koreksi WHO:
  - `SD(k) = M·(1 + L·S·k)^(1/L)`
  - z > 3: `z* = 3 + (X − SD(3)) / (SD(3) − SD(2))`
  - z < −3: `z* = −3 + (X − SD(−3)) / (SD(−2) − SD(−3))`
- PB/U vs TB/U: usia < 731 hari pakai tabel panjang (berbaring), ≥ 731 hari tabel tinggi (berdiri). Bila < 731 hari diukur berdiri → tambah 0,7 cm; bila ≥ 731 hari diukur berbaring → kurangi 0,7 cm.
- BB/PB untuk < 731 hari (panjang 45–110 cm); BB/TB untuk ≥ 731 hari (tinggi 65–120 cm). Di luar rentang → `null` + alasan.
- Flag nilai tidak masuk akal (tampilkan peringatan, minta ukur ulang): PB/U < −6 atau > +6; BB/U < −6 atau > +5; BB/PB–BB/TB < −5 atau > +5.
- Bulatkan tampilan ke 2 desimal; simpan nilai penuh.

### 7.4 Klasifikasi — `classify.ts`
Ambang di `config/clinical-rules.ts` (sumber: Permenkes No. 2 Tahun 2020, Lampiran Bab II huruf B; dicek 6 Des 2026, O-06):

| Indikator | Kategori |
|---|---|
| PB/U–TB/U | < −3 sangat pendek · −3 s.d. < −2 pendek · −2 s.d. +3 normal · > +3 tinggi |
| BB/U | < −3 BB sangat kurang · −3 s.d. < −2 BB kurang · −2 s.d. +1 normal · > +1 risiko BB lebih |
| BB/PB–BB/TB | < −3 gizi buruk · −3 s.d. < −2 gizi kurang · −2 s.d. +1 gizi baik · > +1 s.d. +2 berisiko gizi lebih · > +2 s.d. +3 gizi lebih · > +3 obesitas |

Mapping ke warna GSM: normal/gizi baik → `status-normal`; pendek/kurang → `status-risiko`; sangat pendek/sangat kurang/buruk → `status-bahaya`; berisiko lebih/lebih/obesitas/tinggi → `status-info`.

### 7.5 Keragaman pangan — `mdd.ts`
- 8 kelompok WHO/UNICEF (6–23 bln): 1 ASI · 2 biji-bijian, akar, umbi · 3 kacang-kacangan & biji · 4 susu & olahan · 5 daging, ikan, unggas, jeroan · 6 telur · 7 sayur & buah kaya vit. A · 8 sayur & buah lain.
- Skor = jumlah kelompok berbeda dalam satu hari; tercapai bila ≥ 5.
- Output juga: daftar kelompok kosong, `hasAnimalSource`.

### 7.6 Early warning — `ews.ts`
Dijalankan setelah setiap pengukuran disimpan. Semua ambang dari `config/clinical-rules.ts`.

Indikator pemicu: PB/U–TB/U, BB/U, dan BB/PB–BB/TB (O-14).

| Kode | Aturan | Level | Status |
|---|---|---|---|
| `CLS_BAHAYA` | Kategori bahaya (z < −3) | bahaya | Ditetapkan (Permenkes) |
| `CLS_RISIKO` | Kategori risiko (−3 ≤ z < −2) | risiko | Ditetapkan |
| `WT_NOT_GAIN_2X` | Kenaikan BB < KBM pada 2 penimbangan bulanan berturut-turut | waspada (D-042; sebelumnya risiko) | O-03 diputuskan; KBM > 24 bulan sementara |
| `WT_NOT_GAIN_1X` | Kenaikan BB sejak penimbangan bulan lalu < KBM | waspada | O-03 diputuskan; KBM > 24 bulan sementara |
| `Z_CROSS` | Garis pertumbuhan memotong garis −1, −2, atau −3 SD ke bawah sejak kunjungan lalu (Permenkes 2/2020 Lampiran hlm. 76) | waspada | O-02: pilihan garis tafsiran tim (provisional) |
| `Z_DROP` | BB/U atau BB/PB–BB/TB turun ≥ 1 SD sejak kunjungan lalu tanpa memotong garis (AAP & NASPGHAN 2026) | waspada | D-040; tidak untuk PB/U–TB/U; Z_CROSS didahulukan |
| `Z_NEAR_MINUS2` | −2 ≤ z < −1,5 | waspada | O-02 diputuskan |

KBM (Kenaikan BB Minimal) disimpan per jenis kelamin dan rentang bulan di `clinicalRules.ews.weightGain`. BB hanya dinilai
bila penimbangan sebelumnya jatuh di bulan kalender tepat sebelumnya, seperti di KMS; selain itu tidak dinilai.

Tingkat tampilan (D-042, `alertTier`): `CLS_BAHAYA` dan `CLS_RISIKO` = **Perlu tata laksana / rujukan** (merah); semua aturan lain = **Peringatan** (kuning). Level `bahaya`/`risiko`/`waspada` tetap disimpan untuk urutan.

Setiap alert menyimpan `reason` berisi angka nyata (mis. "BB 9,0 → 9,0 → 9,0 kg") dan `recommendation` dari tabel di config.

### 7.7 Skor prenatal — `prenatal.ts`
Faktor (ambang di config, sumber Pedoman Pelayanan Antenatal Terpadu Kemenkes 2020): LILA < 23,5 cm (KEK, hlm. 61) · Hb < 11 g/dL (anemia, hlm. 24) · usia ibu < 20 atau > 35 tahun (hlm. 50) · jarak kehamilan ≤ 24 bulan (hlm. 8) · tinggi ibu < 145 cm (sementara, O-04). Output: daftar faktor terpicu (nilai, ambang, sumber, provisional), jumlah faktor, faktor yang belum bisa dinilai karena data kosong. Tidak ada label "risiko tinggi/rendah" sebelum O-04 diputuskan.

## 8. Desain (Figma)

File: **GSM K2: IBU DAN ANAK** — `https://www.figma.com/design/QXliZVWR0eZMrEn61vicgV/GSM-K2--IBU-DAN-ANAK`
Buka node dengan menambahkan `?node-id=<id dengan '-' bukan ':'>`, mis. `?node-id=56-2`.

| Bagian | Node | Isi |
|---|---|---|
| README desain | `55:2` | Aturan pakai, daftar layar |
| GSM v2 foundations | `52:2` | Token warna, tipografi, spacing |
| Halaman komponen | page `51:63` | Button `53:94`, Chip `53:112`, Status Badge `53:124`, Input Angka `54:17`, Kartu Peringatan `54:46`, Progress Bar `54:48`, Nav Item `54:63`, Bottom Nav Ibu `54:64`, Sidebar Item `54:111` |
| P1 Ibu | I-01 `56:2` · I-02 `56:138` · I-03 `57:82` · I-04 `57:115` · I-05 `58:136` · I-06 `58:272` | Lebar 360 px |
| P2 Kader | K-01 `59:2` · K-02 `59:170` · K-03 `60:101` · K-04 `60:240` · K-05 `61:230` | Lebar 1280 px |

Kotak peach "CATATAN DESAIN" di samping setiap layar berisi aturan data → baca, jangan dikoding.

Akses dari Claude Code: tambahkan Figma MCP server (lihat dokumentasi resmi Figma MCP). Akun Figma yang tersambung butuh akses **edit** ke file ini. Bila akses ditolak, berhenti dan laporkan; jangan menebak desain.

### Token (`app/globals.css`)

Nama CSS variable mengikuti code syntax variabel Figma:

```
--color-bg-page #FAFCFC      --color-bg-surface #FFFFFF    --color-bg-subtle #E6F4F3   --color-bg-warm #FFE9DF
--color-text-primary #1F2D3D --color-text-secondary #5B6B7A --color-text-brand #0E7C7B --color-text-on-primary #FFFFFF
--color-border-default #D5DDE5 --color-border-strong #7B8A99 --color-border-brand #0E7C7B
--color-action-primary #0A5F5E --color-action-primary-hover #0E7C7B
--color-accent-highlight #FFC857 --color-accent-warm #FF8A65      (fill/ilustrasi saja, BUKAN teks)
--color-status-{normal|waspada|risiko|bahaya|info}-fg / -bg
   normal #2E7D32/#E8F5E9 · waspada #9A5B00/#FFF4DC · risiko #C2410C/#FFEDE5 · bahaya #B91C1C/#FDECEC · info #1D4ED8/#EAF1FF
--space-1..10 = 4,8,12,16,20,24,32,40 px     --radius-sm 8 · md 12 · lg 16 · full 999
Text: Display 32/40 · Heading 24/32 · Heading 20/28 · Title 18/26 (Plus Jakarta Sans) · Body 16/24 · Body 14/20 · Label 14/20 semibold · Caption 12/16 (Inter)
```

Bila nilai di Figma berbeda dari daftar ini, **Figma yang benar**; perbarui daftar ini.

## 9. Deploy

1. Supabase: buat project, ambil URL/anon key, connection string pooler (transaction) dan direct.
2. `npx drizzle-kit migrate` (pakai `DIRECT_URL`), lalu `npx tsx scripts/seed.ts`.
3. Vercel: import repo, set env (§5), deploy. Branch preview untuk setiap PR.
