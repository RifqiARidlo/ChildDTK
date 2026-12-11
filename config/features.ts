export const features = {
  // DECISION O-05 (diputuskan 6 Des 2026): Isi Piringku hanya untuk anak ≥ 24 bulan dan jalur ibu hamil.
  isiPiringkuMinMonths: 24,
  // D-042 (masukan dr. Rahmah, 11 Des 2026): modul ANC + skor risiko prenatal disembunyikan sampai tim konsultasi
  // dengan dokter Obgyn (pola ANC 1-2-3 minimal 6 kali dan faktor risiko setara Skor Poedji Rochjati, lihat O-27).
  anc: false,
} as const;
