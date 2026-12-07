"use client";

import { LogOut } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "@/app/(auth)/actions";
import { IBU_NAV } from "@/components/ui/bottom-nav";
import { APP_NAME } from "@/config/app";
import { BrandMark } from "@/components/ui/brand-mark";
import { GuideButton } from "@/components/guide/guide-tour";

/** Bilah atas ibu untuk layar ≥ 1024 px (D-011); di HP diganti bilah bawah. */
export function TopNav() {
  const pathname = usePathname();
  return (
    <header className="sticky top-0 z-10 hidden border-b border-border-default bg-bg-surface lg:block">
      <div className="mx-auto flex h-16 max-w-page items-center gap-8 px-8">
        <Link href="/ibu/beranda" className="flex min-h-11 items-center gap-3">
          <BrandMark />
          <span className="type-title">{APP_NAME}</span>
        </Link>
        <nav aria-label="Navigasi utama" className="flex flex-1 items-center gap-1">
          {IBU_NAV.map(({ href, label }) => {
            const active = pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                data-guide={`nav-${href.split("/").pop()}`}
                className={`inline-flex min-h-11 items-center rounded-sm px-4 ${active ? "bg-bg-subtle type-label text-action-primary" : "type-small text-text-primary hover:bg-bg-page"}`}
              >
                {label}
              </Link>
            );
          })}
        </nav>
        <GuideButton />
        <form action={signOut}>
          <button
            type="submit"
            className="inline-flex min-h-11 items-center gap-2 rounded-sm px-4 type-label text-action-primary hover:bg-bg-subtle"
          >
            <LogOut aria-hidden className="size-4" />
            Keluar
          </button>
        </form>
      </div>
    </header>
  );
}
