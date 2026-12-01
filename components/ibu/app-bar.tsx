import { ArrowLeft, Bell } from "lucide-react";
import Link from "next/link";
import { APP_NAME } from "@/config/app";

const BAR = "flex min-h-14 items-center gap-3 border-b border-border-default bg-bg-surface px-4";

export function BrandBar({ remindersHref }: { remindersHref?: string }) {
  return (
    <header className={BAR}>
      <span aria-hidden className="size-8 rounded-sm bg-action-primary" />
      <span className="flex-1 type-title">{APP_NAME}</span>
      {remindersHref && (
        <Link href={remindersHref} aria-label="Pengingat" className="-mr-3 inline-flex size-12 items-center justify-center">
          <Bell aria-hidden className="size-6 text-text-secondary" />
        </Link>
      )}
    </header>
  );
}

export function TitleBar({ title }: { title: string }) {
  return (
    <header className={BAR}>
      <h1 className="type-title">{title}</h1>
    </header>
  );
}

export function BackBar({ title, href }: { title: string; href: string }) {
  return (
    <header className={BAR}>
      <Link href={href} aria-label="Kembali" className="-ml-3 inline-flex size-12 items-center justify-center">
        <ArrowLeft aria-hidden className="size-6" />
      </Link>
      <span className="type-label">{title}</span>
    </header>
  );
}

export function Disclaimer({ pregnant = false }: { pregnant?: boolean }) {
  return (
    <p className="type-caption text-text-secondary">
      Edukasi umum, bukan diagnosis.{" "}
      {pregnant ? "Ikuti anjuran bidan/dokter dan Buku KIA." : "Konsultasikan ke tenaga kesehatan."}
    </p>
  );
}

export function DraftNote() {
  return <p className="type-caption text-text-secondary">Konten draf: belum ditinjau tim dan ahli gizi.</p>;
}
