"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { SITE_LINKS } from "./site-links";

/**
 * Tautan navbar dengan penanda bagian aktif: di beranda, bagian yang sedang terlihat diberi garis bawah
 * (IntersectionObserver); di halaman lain, tautan halaman itu yang aktif.
 */
export function NavLinks() {
  const pathname = usePathname();
  const [section, setSection] = useState<string | null>(null);

  useEffect(() => {
    if (pathname !== "/") return;
    const targets = SITE_LINKS.flatMap((l) => (l.section ? [document.getElementById(l.section)] : [])).filter(
      (el): el is HTMLElement => el !== null,
    );
    // Bagian dianggap aktif saat melewati garis 35% dari atas layar.
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setSection(visible[0].target.id);
        else if (window.scrollY < 200) setSection(null);
      },
      { rootMargin: "-35% 0px -60% 0px" },
    );
    targets.forEach((t) => observer.observe(t));
    return () => observer.disconnect();
  }, [pathname]);

  return SITE_LINKS.map((l) => {
    const active = l.section ? pathname === "/" && section === l.section : pathname === l.href;
    return (
      <Link
        key={l.href}
        href={l.href}
        aria-current={active ? (l.section ? "location" : "page") : undefined}
        className={`relative inline-flex min-h-11 items-center rounded-full px-3 type-small transition-colors hover:bg-bg-subtle ${active ? "text-action-primary" : ""}`}
      >
        {l.label}
        <span
          aria-hidden
          className={`absolute inset-x-3 bottom-1 h-0.5 rounded-full bg-action-primary transition-transform duration-300 motion-reduce:transition-none ${active ? "scale-x-100" : "scale-x-0"}`}
        />
      </Link>
    );
  });
}
