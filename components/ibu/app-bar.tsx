import { ArrowLeft, Bell } from "lucide-react";
import Link from "next/link";
import { APP_NAME } from "@/config/app";
import { BrandMark } from "@/components/ui/brand-mark";

const BAR = "flex min-h-14 items-center gap-3 border-b border-border-default bg-bg-surface px-4";

export function BrandBar({ remindersHref }: { remindersHref?: string }) {
  return (
    <header className={`${BAR} lg:hidden`}>
      <BrandMark />
      <span className="flex-1 type-title">{APP_NAME}</span>
      {remindersHref && (
        <Link
          href={remindersHref}
          aria-label="Pengingat"
          className="-mr-3 inline-flex size-12 items-center justify-center"
        >
          <Bell aria-hidden className="size-6 text-text-secondary" />
        </Link>
      )}
    </header>
  );
}

export function TitleBar({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    // Bukan <header>: di desktop banner situs sudah dipegang TopNav.
    <div
      role="region"
      aria-label="Judul halaman"
      className={`${BAR} lg:min-h-0 lg:flex-col lg:items-start lg:gap-1 lg:border-0 lg:bg-transparent lg:px-8 lg:pt-8`}
    >
      <h1 className="type-title lg:type-hero">{title}</h1>
      {subtitle && <p className="hidden type-body text-text-secondary lg:block">{subtitle}</p>}
    </div>
  );
}

export function BackBar({ title, href }: { title: string; href: string }) {
  return (
    <div
      role="region"
      aria-label="Navigasi kembali"
      className={`${BAR} lg:min-h-0 lg:border-0 lg:bg-transparent lg:px-8 lg:pt-6 lg:text-text-secondary`}
    >
      <Link href={href} aria-label="Kembali" className="-ml-3 inline-flex size-12 items-center justify-center">
        <ArrowLeft aria-hidden className="size-6" />
      </Link>
      <span className="type-label">{title}</span>
    </div>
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
