import { Gamepad2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

/** Pintu masuk game Main Bareng Piri (D-037), dipakai di beranda publik, /isi-piringku, dan beranda ibu. */
export function PiriCard({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center gap-4 rounded-xl bg-bg-surface/80 p-4 shadow-card lg:p-5 ${className}`}>
      <Image src="/piri/piri-melambai.webp" alt="" width={221} height={179} className="h-20 w-auto shrink-0 animate-bob" />
      <div className="flex min-w-0 flex-1 flex-col items-start gap-1.5">
        <h2 className="type-title">Main Bareng Piri</h2>
        <p className="type-small text-text-secondary">
          Game Isi Piringku untuk si kecil 2–5 tahun, dimainkan bersama Ibu. Maksimal 5 menit sehari.
        </p>
        <Link
          href="/piri"
          className="mt-1 inline-flex min-h-11 items-center gap-2 rounded-sm bg-accent-sea px-4 type-label text-text-on-primary"
        >
          <Gamepad2 aria-hidden className="size-5" />
          Main sekarang
        </Link>
      </div>
    </div>
  );
}
