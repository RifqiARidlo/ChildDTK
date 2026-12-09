"use client";

import { Menu } from "lucide-react";
import Link from "next/link";
import { useRef } from "react";
import { SITE_LINKS } from "./site-links";

/** Menu situs untuk HP; menutup sendiri setelah tautan dipilih. */
export function MobileMenu({ signedIn }: { signedIn: boolean }) {
  const ref = useRef<HTMLDetailsElement>(null);
  const close = () => {
    if (ref.current) ref.current.open = false;
  };
  return (
    <details ref={ref} className="relative md:hidden">
      <summary
        aria-label="Menu"
        className="flex size-11 cursor-pointer list-none items-center justify-center rounded-full text-action-primary hover:bg-bg-subtle [&::-webkit-details-marker]:hidden"
      >
        <Menu aria-hidden className="size-6" />
      </summary>
      <nav
        aria-label="Menu situs"
        className="absolute right-0 top-14 flex w-56 flex-col rounded-2xl border border-border-default bg-bg-surface/95 p-2 shadow-lift backdrop-blur-xl"
      >
        {SITE_LINKS.map((l) => (
          <Link key={l.href} href={l.href} onClick={close} className="flex min-h-11 items-center rounded-xl px-3 type-body hover:bg-bg-subtle">
            {l.label}
          </Link>
        ))}
        {!signedIn && (
          <Link
            href="/daftar"
            onClick={close}
            className="flex min-h-11 items-center rounded-xl px-3 type-body-strong text-action-primary hover:bg-bg-subtle"
          >
            Daftar gratis
          </Link>
        )}
      </nav>
    </details>
  );
}
