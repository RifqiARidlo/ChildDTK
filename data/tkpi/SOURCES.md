# Sumber TKPI (O-07)

## File

| File | Isi | Sumber resmi | Diunduh | sha256 |
|---|---|---|---|---|
| (tidak disimpan di repo) | PDF *Tabel Komposisi Pangan Indonesia 2017*, Kemenkes RI, Ditjen Kesehatan Masyarakat, 2018. ISBN 978-602-416-407-2, 135 halaman | Repository Perpustakaan Kemenkes, <https://repository.kemkes.go.id/book/777> → tautan "Lihat PDF" (Google Drive id `1SC04gfuVmT--4-JegrOBM36mw_vwssvM`) | 6 Des 2026 | `12433fb4803c47ecbc89dc5981e3ee80717313ccf1b756b8189ebffca4e1d382` |
| `tkpi-2017.csv` | 1.146 baris bahan pangan, nilai per 100 g BDD, kolom sama dengan tabel asli (air … vit C, BDD %) | Hasil `parse_tkpi.py` dari PDF di atas | 6 Des 2026 | `32d2bd179abf5989c71ae1acf3cec94f6f894cbf527f63f0418f43429569b977` |

Kolom `page` = nomor halaman PDF (bukan nomor cetak). Sel kosong = kosong di tabel asli.

## Cara konversi

`parse_tkpi.py` membaca posisi setiap kata di PDF (pdfplumber), memakai baris satuan "(g) (Kal) (mg) (mcg)" sebagai
penanda kolom, lalu menaruh setiap angka ke kolom terdekat. Nama bahan yang terbungkus ke beberapa baris digabung. Tidak
ada angka yang diubah atau diisi.

Pemeriksaan: hasil dibandingkan dengan gambar halaman asli untuk Telur ayam ras segar (HR002), Wortel rebus (DP020),
Wortel kukus (DP021), dan Kangkung rebus (DP014). Semua kolom cocok.

## Pemetaan bahan ke 8 kelompok (`content/food-items.json`)

Kelompok mengikuti WHO & UNICEF (2021) *Indicators for assessing infant and young child feeding practices*, Lampiran 6
(ISBN 9789240018389, salinan <https://data.unicef.org/wp-content/uploads/2021/04/Indicators-for-assessing-infant-and-young-child-feeding-practices.pdf>,
sha256 `89e0e8d74b74880c9ddd0092ac3f9983b1a06778b58b332af64801c272ff2bda`). Urutan aturan:

1. Bahan yang disebut namanya di tabel Lampiran 6 masuk kelompok tabel itu. Contoh: wortel, labu kuning, ubi jalar
   oranye, mangga matang, pepaya matang, markisa, terung belanda → kaya vitamin A; semua sayur daun hijau sedang–tua
   (bayam, kangkung, kelor, daun singkong, sawi hijau, brokoli) → kaya vitamin A; tomat, buncis, alpukat, labu siam,
   jagung muda segar, jamur → sayur lain; pisang olah (pisang kepok) dan umbi putih/ungu → biji-bijian & umbi.
2. Sayur, buah, atau umbi yang tidak disebut: dihitung dari TKPI. RE = retinol + β-karoten/6; bila β-karoten kosong
   atau 0, dipakai karoten total/12. RE ≥ 120 per 100 g → kaya vitamin A (Lampiran 6, Kotak A6.1), selain itu → sayur
   & buah lain.

Hasil aturan 2 (RE per 100 g BDD): daun katuk 1.525, daun pepaya 902, sawi putih 144 → kelompok 7; ubi jalar merah 101 →
kelompok 2 (umbi, di bawah 120); taoge 7, pepaya muda 4, jantung pisang 34, jeruk manis 16, semangka 52, melon 0, jambu
biji 4, salak 1, rambutan 0, sawo 18, buah naga 0, belimbing 5, duku 0, jambu air 15 → kelompok 8.

Bahan tanpa kode TKPI karena tidak ada di TKPI 2017: ikan lele, ikan nila, ikan tuna, brokoli, "ikan lainnya". Kelompoknya
tetap jelas dari definisi Lampiran 6 (ikan → kelompok 5, brokoli → kelompok 7).

## Nilai gizi resep

Resep dari buku resep Kemenkes memakai angka energi, protein, dan lemak yang tercetak di buku (`basis: "buku"`). Lihat
`content/recipes/SOURCES.md`.
