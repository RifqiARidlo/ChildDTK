import Link from "next/link";
import { BrandMark } from "@/components/ui/brand-mark";
import { ButtonLink } from "@/components/ui/button";
import { APP_NAME } from "@/config/app";
import { NavLinks } from "./nav-links";
import { MobileMenu } from "./mobile-menu";

/** Navbar situs publik. `appHref` terisi bila pengguna sudah masuk. Di HP, tautan pindah ke menu. */
export function SiteNav({ appHref }: { appHref: string | null }) {
  return (
    // D-038: navbar berupa pil kaca yang mengambang di atas halaman.
    <header className="sticky top-0 z-30 px-3 pt-3 lg:px-6">
      <div className="glass mx-auto flex h-16 max-w-page items-center gap-3 rounded-full pr-2.5 pl-4 shadow-card lg:gap-8 lg:pl-5">
        <Link href="/" className="flex min-h-11 items-center gap-2.5">
          <BrandMark />
          <span className="type-title">{APP_NAME}</span>
        </Link>
        <nav aria-label="Navigasi situs" className="hidden flex-1 items-center gap-1 md:flex">
          <NavLinks />
        </nav>
        <div className="ml-auto flex items-center gap-2">
          {appHref ? (
            <ButtonLink pill href={appHref}>
              Buka aplikasi
            </ButtonLink>
          ) : (
            <>
              <ButtonLink pill variant="ghost" href="/masuk" className="px-4">
                Masuk
              </ButtonLink>
              <ButtonLink pill href="/daftar" className="max-sm:hidden">
                Daftar
              </ButtonLink>
            </>
          )}
          <MobileMenu signedIn={appHref !== null} />
        </div>
      </div>
    </header>
  );
}
