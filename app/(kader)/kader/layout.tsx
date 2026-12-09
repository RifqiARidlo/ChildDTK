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
const FOOT = "flex min-h-11 items-center gap-3 rounded-xl px-3 hover:bg-bg-subtle";

export default async function KaderLayout({ children }: { children: ReactNode }) {
  const profile = await requireRole(STAFF_ROLES);
  const [posyandu, pending] = await Promise.all([getPosyandu(profile), pendingRequestCount(profile)]);
  return (
    <div className="min-h-dvh lg:flex lg:gap-2 lg:p-3">
      {/* D-038: sidebar = panel kaca mengambang (desktop); bilah atas kartu kaca (HP/tablet). */}
      <aside className="glass z-20 mx-3 mt-3 flex shrink-0 flex-col gap-2 rounded-2xl px-3 pt-3 shadow-card lg:sticky lg:top-3 lg:m-0 lg:h-[calc(100dvh-1.5rem)] lg:w-sidebar lg:overflow-y-auto lg:py-5">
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
            className="inline-flex size-11 items-center justify-center rounded-full text-action-primary hover:bg-bg-subtle lg:hidden"
          >
            <KeyRound aria-hidden className="size-5" />
          </Link>
          <form action={signOut} className="lg:hidden">
            <Button type="submit" variant="ghost" pill className="-mr-1 px-3">
              Keluar
            </Button>
          </form>
        </div>
        <div className="rounded-xl bg-bg-surface/70 p-3 max-lg:hidden">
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
      <main className="flex min-w-0 flex-1 flex-col gap-6 px-4 py-7 md:px-8 lg:py-5">{children}</main>
      <GuideTour kind={profile.role === "ibu" ? "kader" : profile.role} userId={profile.id} />
    </div>
  );
}
