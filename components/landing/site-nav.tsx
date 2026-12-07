import Link from "next/link";
import { BrandMark } from "@/components/ui/brand-mark";
import { ButtonLink } from "@/components/ui/button";
import { APP_NAME } from "@/config/app";

const LINKS = [
  { href: "/#fitur", label: "Fitur" },
  { href: "/#isi-piringku", label: "Isi Piringku" },
  { href: "/#cara-kerja", label: "Cara kerja" },
  { href: "/sumber", label: "Sumber" },
];

/** Navbar situs publik. `appHref` terisi bila pengguna sudah masuk. */
export function SiteNav({ appHref }: { appHref: string | null }) {
  return (
    <header className="sticky top-0 z-20 border-b border-border-default bg-bg-surface/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-page items-center gap-3 px-4 lg:gap-8 lg:px-8">
        <Link href="/" className="flex min-h-11 items-center gap-2.5">
          <BrandMark />
          <span className="type-title">{APP_NAME}</span>
        </Link>
        <nav aria-label="Navigasi situs" className="hidden flex-1 items-center gap-1 md:flex">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="inline-flex min-h-11 items-center rounded-sm px-3 type-small hover:bg-bg-subtle">
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          {appHref ? (
            <ButtonLink href={appHref}>Buka aplikasi</ButtonLink>
          ) : (
            <>
              <ButtonLink variant="ghost" href="/masuk" className="px-3">
                Masuk
              </ButtonLink>
              <ButtonLink href="/daftar" className="max-sm:hidden">
                Daftar
              </ButtonLink>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
