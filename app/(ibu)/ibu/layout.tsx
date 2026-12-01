import type { ReactNode } from "react";
import { requireRole } from "@/lib/auth/require-role";

export default async function IbuLayout({ children }: { children: ReactNode }) {
  await requireRole(["ibu"]);
  return <div className="mx-auto flex min-h-dvh max-w-phone flex-col">{children}</div>;
}
