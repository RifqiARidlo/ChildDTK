import type { ReactNode } from "react";
import { signOut } from "@/app/(auth)/actions";
import { KeyRound, LogOut } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { SidebarNav } from "@/components/ui/sidebar-nav";
import { APP_NAME } from "@/config/app";
import { requireRole, STAFF_ROLES } from "@/lib/auth/require-role";
import { pendingRequestCount } from "@/lib/db/queries/connections";
import { getPosyandu } from "@/lib/db/queries/kader";
import { canManageAccounts } from "@/lib/domain/accounts";
import { BrandMark } from "@/components/ui/brand-mark";
import { GuideButton, GuideTour } from "@/components/guide/guide-tour";

const ROLE_LABEL = { ibu: "Ibu", kader: "Kader", bidan: "Bidan", faskes: "Faskes", admin: "Admin" } as const;

/** Baris aksi di kaki sidebar: sejajar dengan item navigasi. */
const FOOT = "flex min-h-11 items-center gap-3 rounded-sm px-3 hover:bg-bg-subtle";

export default async function KaderLayout({ children }: { children: ReactNode }) {
  const profile = await requireRole(STAFF_ROLES);
  const [posyandu, pending] = await Promise.all([getPosyandu(profile), pendingRequestCount(profile)]);
  return (
    <div className="min-h-dvh lg:flex">
      <aside className="flex shrink-0 flex-col gap-2 border-border-default bg-bg-surface px-3 pt-3 max-lg:border-b lg:sticky lg:top-0 lg:h-dvh lg:w-sidebar lg:overflow-y-auto lg:border-r lg:py-5">
        <div className="flex items-center gap-2.5 px-2">
          <BrandMark />
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="type-body-strong">{APP_NAME} · Kader</span>
            <span className="truncate type-caption text-text-secondary lg:hidden">
              {posyandu?.name ?? "Semua Posyandu"} · {ROLE_LABEL[profile.role]}: {profile.fullName}
            </span>
          </span>
          <GuideButton className="lg:hidden max-sm:[&>span]:sr-only" />
          <Link
            href="/ganti-sandi"
            aria-label="Ganti kata sandi"
            className="inline-flex size-12 items-center justify-center rounded-sm text-action-primary hover:bg-bg-subtle lg:hidden"
          >
            <KeyRound aria-hidden className="size-5" />
          </Link>
          <form action={signOut} className="lg:hidden">
            <Button type="submit" variant="ghost" className="-mr-2 px-3">
              Keluar
            </Button>
          </form>
        </div>
        <div className="rounded-md bg-bg-page p-3 max-lg:hidden">
          <p className="type-label">{posyandu?.name ?? "Semua Posyandu"}</p>
          <p className="type-small text-text-secondary">
            {ROLE_LABEL[profile.role]}: {profile.fullName}
          </p>
        </div>
        <SidebarNav
          canSeeAnc={profile.role === "bidan" || profile.role === "admin"}
          isAdmin={profile.role === "admin"}
          canManage={canManageAccounts(profile)}
          pendingRequests={pending}
        />
        <div className="flex flex-col gap-1 border-t border-border-default pt-3 max-lg:hidden lg:mt-auto">
          <GuideButton unstyled className={`${FOOT} type-small text-action-primary`} />
          <Link href="/ganti-sandi" className={`${FOOT} type-small text-action-primary`}>
            <KeyRound aria-hidden className="size-5" />
            Ganti kata sandi
          </Link>
          <form action={signOut}>
            <button type="submit" className={`${FOOT} w-full type-small text-action-primary`}>
              <LogOut aria-hidden className="size-5" />
              Keluar
            </button>
          </form>
        </div>
      </aside>
      <main className="flex min-w-0 flex-1 flex-col gap-6 px-4 py-7 md:px-8">{children}</main>
      <GuideTour kind={profile.role === "ibu" ? "kader" : profile.role} userId={profile.id} />
    </div>
  );
}
