# Plugin Figma: migrasi palet ke Warm Botanical Green

Plugin lokal sekali pakai untuk file Figma **"GSM K2: IBU DAN ANAK"**. Isinya sama dengan palet web (D-024 di `docs/DECISIONS.md`).

## Yang dikerjakan

- Mengganti nilai **variabel warna**. Variabel semantik yang merujuk primitives ikut berubah otomatis.
- Mengganti nama primitives `teal/*` → `botanical/*`, `slate/*` → `moss/*`, `coral/*` → `terracotta/*`, `peach/*` → `oat/*`. Koleksi yang namanya mengandung "primitive" disembunyikan dari publishing.
- Mengganti **paint style** dan **warna hex langsung** (fill, stroke, gradien) di semua halaman dan komponen. Instance hanya diubah bila punya override.
- Memperbarui **label hex** di frame "Warna semantik" (mis. `#FAFCFC · Latar halaman` → `#F7FAF7 · Latar halaman`) dan sub-judul `(teal/600, coral/400, ...)` → `(botanical/600, terracotta/400, ...)`.
- **Tidak menyentuh** 5 token status gizi, tipografi, grid, ukuran swatch, radius, atau auto-layout. Plugin hanya mengubah warna dan teks label.

## Langkah

Butuh **Figma desktop** (aplikasi Windows/Mac). Plugin lokal tidak bisa diimpor dari browser.

1. **Duplikat file dulu** sebagai cadangan: di Figma, klik nama file → *Duplicate*.
2. Buka file GSM K2 di Figma desktop.
3. Menu **Plugins → Development → Import plugin from manifest…**, lalu pilih file `tools/figma-warm-botanical/manifest.json` dari repo ini.
4. Jalankan **Plugins → Development → GSM K2: Warm Botanical Green → 1. Cek dulu**. Belum ada yang diubah; plugin hanya menampilkan apa yang akan diganti. Periksa laporannya, terutama bagian "Label hex di GSM".
5. Kalau sudah sesuai, jalankan **2. Terapkan palet Warm Botanical Green**.
6. Baca laporan akhir. Bagian **"MASIH memakai hex lama"** seharusnya kosong. Kalau ada isinya, cek node itu secara manual. Tekan **Salin laporan** dan tempel ke chat untuk dicatat.
7. Kalau hasilnya salah: **Ctrl+Z** (Mac: Cmd+Z) membatalkan, atau kembali ke file duplikat.
8. Bila file memakai library yang dipublikasikan: buka panel **Assets → Library → Publish changes**.

## Catatan

- Plugin hanya mengganti hex yang sama persis dengan nilai lama: `#FAFCFC`, `#E6F4F3`, `#FFE9DF`, `#1F2D3D`, `#5B6B7A`, `#0E7C7B`, `#0A5F5E`, `#D5DDE5`, `#7B8A99`, `#FFC857`, `#FF8A65`.
- Teks yang fontnya tidak terpasang di komputer dilewati dan tercatat di bagian "Dilewati". Pasang font Inter dan Plus Jakarta Sans lalu jalankan lagi.
- Label `border/brand` atau hover yang ber-hex `#0E7C7B` hanya diganti hex-nya, keterangannya tetap. Periksa manual.
