import Link from "next/link";
import type { ReactNode } from "react";
import { APP_NAME } from "@/config/app";
import { BrandMark } from "@/components/ui/brand-mark";

/** Halaman publik: tanpa sesi, tanpa data pribadi, tanpa akses database. */
export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto flex min-h-dvh max-w-3xl flex-col">
      <header className="flex min-h-14 items-center gap-3 border-b border-border-default bg-bg-surface px-4">
        <BrandMark />
        <Link href="/" className="flex-1 type-title">
          {APP_NAME}
        </Link>
        <Link href="/masuk" className="inline-flex min-h-12 items-center type-body-strong text-action-primary">
          Masuk
        </Link>
      </header>
      <main className="flex flex-col gap-4 px-4 py-6">{children}</main>
    </div>
  );
}
