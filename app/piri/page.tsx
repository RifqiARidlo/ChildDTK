import { PiriGame } from "@/components/piri/piri-game";

export const metadata = {
  title: "Main Bareng Piri",
  description: "Game Isi Piringku untuk si kecil 2–5 tahun, dimainkan bersama Ibu. Maksimal 5 menit sehari.",
};

/** Game pendamping set P3 (D-037). Publik: tujuan QR kartu set; data hanya di perangkat. */
export default function PiriPage() {
  return <PiriGame />;
}
