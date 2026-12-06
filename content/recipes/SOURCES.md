# Sumber resep MP-ASI

Semua resep di folder ini disalin dari dua buku resep resmi Kementerian Kesehatan RI. Nilai energi, protein, dan lemak
adalah angka yang tercetak di buku (`nutrition.basis: "buku"`); aplikasi tidak menghitung ulang.

| Buku | Salinan yang diunduh (6 Des 2026) | sha256 PDF | Resep yang dipakai |
|---|---|---|---|
| Kemenkes RI (2023), *Buku Resep Makanan Lokal Bayi, Balita dan Ibu Hamil*, Ditjen Kesehatan Masyarakat. Terdaftar di <https://repository.kemkes.go.id/book/849> | <https://eprints.poltekkesadisutjipto.ac.id/id/eprint/1953/1/Share%20Buku%20Menu%20Makanan%20Lokal.pdf> | `f98762640ca8a40727577dc83aa2d0c61dcfe01cc2a40e4e1c2f6697d51bd2e4` | 15 resep MP-ASI hlm. 11–15 (6–8 bln), 19–23 (9–11 bln), 27–31 (12–23 bln); 3 porsi per resep, gizi per porsi |
| Kemenkes RI (2022), *Buku Resep Makanan Lokal Balita dan Ibu Hamil*, Direktorat Gizi dan KIA | <https://pkmpati2.patikab.go.id/data_bansos/file/Buku_Resep_Makanan_Lokal_Balita_dan_Ibu_Hamil.pdf> | `18be35a686953aa32c98d44c6346351feccc78bdca00fb1c59c3cb4305f205e5` | 5 resep yang tidak ada padanannya di buku 2023: hlm. 6, 7, 10, 11, 13 |

Resep buku 2022 yang namanya sama atau hampir sama dengan buku 2023 (bubur singkong, nasi tim ayam lele, nasi tim ikan
telur sayuran, sup ikan air tawar labu kuning) tidak dipakai; versi 2023 lebih baru. Resep usia 2–5 tahun dan menu ibu
hamil di kedua buku belum dipakai karena filter resep I-04 hanya 6–24 bulan.

## Cara menyalin

- Takaran ditulis persis di `text`; `grams` diisi hanya bila buku menulis gram. Bahan di luar 8 kelompok pangan (minyak,
  santan, kaldu, bumbu, tepung pengikat) masuk `extras`.
- Langkah memasak disalin dengan perbaikan ejaan kecil (mis. "masukan" → "masukkan") dan pemecahan kalimat; isi tidak
  diubah.
- Buku tidak mencantumkan waktu memasak, jadi `minutes` = `null`.
- Bahan → `foodKey` mengikuti `content/food-items.json`. "Jagung pipil" dipetakan ke jagung muda segar (sayur lain),
  "tepung jagung" ke jagung kering (biji-bijian).

## Kejanggalan di buku (DECISION O-25)

| Resep | Kejanggalan | Penanganan |
|---|---|---|
| Bubur sup daging kacang merah (2023 hlm. 13) | Protein tercetak 45,1 g per porsi untuk 98 kkal; judul "daging" tetapi bahannya daging ayam | Nilai gizi dikosongkan ("belum dihitung") |
| Nasi tim ikan telur sayuran (2023 hlm. 22) | "100 gr nasi" tertulis dua kali | Dipakai sekali |
| Nasi tim ikan telur puyuh wortel (2022 hlm. 7) | Langkah menyebut kangkung, tidak ada di daftar bahan | Disalin apa adanya |
| Tim ikan Menado (2022 hlm. 10) | Takaran labu kuning, ikan, pisang tanpa satuan | `grams` = `null`, teks apa adanya |
| Soto Lamongan (2022 hlm. 11) dan Nasi soto ayam kuah kuning (2023 hlm. 28) | "1500 air", "1.4 sdt jinten"; buku 2022 menulis "bawang merah" dua kali | Disalin apa adanya |
