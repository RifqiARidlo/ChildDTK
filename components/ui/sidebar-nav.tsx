"use client";

import { Activity, Archive, Calendar, ChartLine, ClipboardList, TriangleAlert, UserCog, Users } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function SidebarNav({ canSeeAnc, isAdmin }: { canSeeAnc: boolean; isAdmin: boolean }) {
  const pathname = usePathname();
  const items = [
    { href: "/kader/hari-ini", label: "Hari ini", Icon: Calendar, disabledNote: null },
    { href: "/kader/anak", label: "Daftar anak", Icon: Users, disabledNote: null },
    { href: "/kader/peringatan", label: "Peringatan", Icon: TriangleAlert, disabledNote: null },
    {
      href: "/kader/anc",
      label: "ANC / prenatal",
      Icon: ClipboardList,
      disabledNote: canSeeAnc ? null : "khusus bidan",
    },
    { href: "/kader/laporan", label: "Laporan", Icon: ChartLine, disabledNote: null },
    ...(isAdmin
      ? [
          { href: "/kader/akun", label: "Kelola akun", Icon: UserCog, disabledNote: null },
          { href: "/kader/arsip", label: "Arsip anak", Icon: Archive, disabledNote: null },
          { href: "/kader/aktivitas", label: "Aktivitas", Icon: Activity, disabledNote: null },
        ]
      : []),
  ];
  return (
    <nav
      aria-label="Navigasi kader"
      className="-mx-3 flex gap-1 overflow-x-auto px-3 pb-2 lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0 lg:pb-0"
    >
      {items.map(({ href, label, Icon, disabledNote }) => {
        const base = "flex min-h-12 shrink-0 items-center gap-3 whitespace-nowrap rounded-sm px-3";
        if (disabledNote) {
          return (
            <span key={href} aria-disabled="true" className={`${base} type-small text-text-secondary max-lg:hidden`}>
              <Icon aria-hidden className="size-5" />
              {label} · {disabledNote}
            </span>
          );
        }
        const active = pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            data-guide={`nav-${href.split("/").pop()}`}
            className={`${base} ${active ? "bg-bg-subtle type-label text-action-primary" : "type-small text-text-primary hover:bg-bg-page"}`}
          >
            <Icon aria-hidden className="size-5" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
