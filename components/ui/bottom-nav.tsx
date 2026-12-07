"use client";

import { BookOpen, House, NotebookPen, UserRound, Utensils } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export const IBU_NAV = [
  { href: "/ibu/beranda", label: "Beranda", Icon: House },
  { href: "/ibu/belajar", label: "Belajar", Icon: BookOpen },
  { href: "/ibu/resep", label: "Resep", Icon: Utensils },
  { href: "/ibu/catat", label: "Catat", Icon: NotebookPen },
  { href: "/ibu/profil", label: "Profil", Icon: UserRound },
] as const;

export function BottomNav() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Navigasi utama"
      className="sticky bottom-0 z-10 grid grid-cols-5 border-t border-border-default bg-bg-surface py-1 lg:hidden"
    >
      {IBU_NAV.map(({ href, label, Icon }) => {
        const active = pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            data-guide={`nav-${href.split("/").pop()}`}
            className={`flex min-h-16 flex-col items-center justify-center gap-1 ${active ? "type-label text-text-brand" : "type-small text-text-secondary"}`}
          >
            <span
              aria-hidden
              className={`inline-flex h-8 w-12 items-center justify-center rounded-full transition-colors ${active ? "bg-bg-subtle" : ""}`}
            >
              <Icon className="size-6" />
            </span>
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
