import type { ReactNode } from "react";
import { signOut } from "@/app/(auth)/actions";
import { Button, ButtonLink } from "@/components/ui/button";
import { SidebarNav } from "@/components/ui/sidebar-nav";
import { APP_NAME } from "@/config/app";
import { requireRole, STAFF_ROLES } from "@/lib/auth/require-role";
import { getPosyandu } from "@/lib/db/queries/kader";
import { BrandMark } from "@/components/ui/brand-mark";
import { GuideButton, GuideTour } from "@/components/guide/guide-tour";

const ROLE_LABEL = { ibu: "Ibu", kader: "Kader", bidan: "Bidan", admin: "Admin" } as const;

export default async function KaderLayout({ children }: { children: ReactNode }) {
  const profile = await requireRole(STAFF_ROLES);
  const posyandu = await getPosyandu(profile);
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
          <GuideButton className="lg:hidden" />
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
        <SidebarNav canSeeAnc={profile.role !== "kader"} isAdmin={profile.role === "admin"} />
        <GuideButton className="w-full justify-center max-lg:hidden lg:mt-auto" />
        <ButtonLink variant="ghost" href="/ganti-sandi" className="w-full max-lg:hidden">
          Ganti kata sandi
        </ButtonLink>
        <form action={signOut} className="max-lg:hidden">
          <Button type="submit" variant="ghost" className="w-full">
            Keluar
          </Button>
        </form>
      </aside>
      <main className="flex min-w-0 flex-1 flex-col gap-6 px-4 py-7 md:px-8">{children}</main>
      <GuideTour kind={profile.role === "ibu" ? "kader" : profile.role} userId={profile.id} />
    </div>
  );
}
