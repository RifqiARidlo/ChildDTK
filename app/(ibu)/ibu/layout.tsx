import type { ReactNode } from "react";
import { TopNav } from "@/components/ui/top-nav";
import { requireRole } from "@/lib/auth/require-role";

export default async function IbuLayout({ children }: { children: ReactNode }) {
  await requireRole(["ibu"]);
  return (
    <div className="flex min-h-dvh flex-col">
      <TopNav />
      <div className="mx-auto flex w-full max-w-phone flex-1 flex-col lg:max-w-page">{children}</div>
    </div>
  );
}
