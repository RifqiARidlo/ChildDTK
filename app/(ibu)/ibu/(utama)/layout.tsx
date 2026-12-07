import type { ReactNode } from "react";
import { BottomNav } from "@/components/ui/bottom-nav";
import { requireMother } from "@/lib/auth/require-role";
import { GuideTour } from "@/components/guide/guide-tour";

export default async function MainLayout({ children }: { children: ReactNode }) {
  const profile = await requireMother();
  return (
    <>
      <div className="flex flex-1 flex-col">{children}</div>
      <BottomNav />
      <GuideTour kind={profile.onboardingTrack === "hamil" ? "ibu-hamil" : "ibu-balita"} userId={profile.id} />
    </>
  );
}
