import type { ReactNode } from "react";
import { SiteNav } from "@/components/landing/site-nav";

/** Halaman publik: tanpa sesi, tanpa data pribadi, tanpa akses database. */
export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-ambient">
      <SiteNav appHref={null} />
      <main className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-4 py-6">{children}</main>
    </div>
  );
}
