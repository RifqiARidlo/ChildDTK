import type { ReactNode } from "react";
import { BottomNav } from "@/components/ui/bottom-nav";
import { requireMother } from "@/lib/auth/require-role";

export default async function MainLayout({ children }: { children: ReactNode }) {
  await requireMother();
  return (
    <>
      <div className="flex flex-1 flex-col">{children}</div>
      <BottomNav />
    </>
  );
}
