"use client";

import {
  Activity,
  Archive,
  Building2,
  Calendar,
  ChartLine,
  ClipboardList,
  Handshake,
  TriangleAlert,
  UserCog,
  Users,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { features } from "@/config/features";

export function SidebarNav({
  canSeeAnc,
  isAdmin,
  canManage,
  pendingRequests,
}: {
  canSeeAnc: boolean;
  isAdmin: boolean;
  canManage: boolean;
  /** Jumlah permintaan ibu yang menunggu (lencana). */
  pendingRequests: number;
}) {
  const pathname = usePathname();
  const items = [
    { href: "/kader/hari-ini", label: "Hari ini", Icon: Calendar, disabledNote: null },
    { href: "/kader/anak", label: "Daftar anak", Icon: Users, disabledNote: null },
    { href: "/kader/peringatan", label: "Peringatan", Icon: TriangleAlert, disabledNote: null },
    ...(features.anc
      ? [
          {
            href: "/kader/anc",
            label: "ANC / prenatal",
            Icon: ClipboardList,
            disabledNote: canSeeAnc ? null : "khusus bidan",
          },
        ]
      : []),
    { href: "/kader/laporan", label: "Laporan", Icon: ChartLine, disabledNote: null },
    { href: "/kader/permintaan", label: "Permintaan", Icon: Handshake, disabledNote: null, badge: pendingRequests },
    ...(isAdmin ? [{ href: "/kader/faskes", label: "Faskes & Posyandu", Icon: Building2, disabledNote: null }] : []),
    ...(canManage
      ? [
          { href: "/kader/akun", label: "Kelola akun", Icon: UserCog, disabledNote: null },
          { href: "/kader/arsip", label: "Arsip anak", Icon: Archive, disabledNote: null },
        ]
      : []),
    ...(isAdmin ? [{ href: "/kader/aktivitas", label: "Aktivitas", Icon: Activity, disabledNote: null }] : []),
  ];
  return (
    <nav
      aria-label="Navigasi kader"
      className="-mx-3 flex gap-1 overflow-x-auto px-3 pb-2 lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0 lg:pb-0"
    >
      {items.map(({ href, label, Icon, disabledNote, ...rest }) => {
        const badge = "badge" in rest ? rest.badge : 0;
        const base = "flex min-h-11 shrink-0 items-center gap-3 whitespace-nowrap rounded-xl px-3";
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
            className={`${base} ${active ? "bg-bg-subtle type-label text-action-primary" : "type-small text-text-primary hover:bg-bg-surface/80"}`}
          >
            <Icon aria-hidden className="size-5" />
            {label}
            {badge ? (
              <span className="ml-auto rounded-full bg-accent-plum px-2 type-caption text-text-on-primary">
                {badge}
                <span className="sr-only"> menunggu</span>
              </span>
            ) : null}
          </Link>
        );
      })}
    </nav>
  );
}
