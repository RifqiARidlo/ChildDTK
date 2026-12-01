import "server-only";
import { notFound } from "next/navigation";
import { requireRole, STAFF_ROLES } from "@/lib/auth/require-role";
import { getChild } from "@/lib/db/queries/kader";
import { zId } from "@/lib/form";

/** Anak dalam lingkup petugas, atau 404. */
export async function loadChild(params: Promise<{ childId: string }>) {
  const profile = await requireRole(STAFF_ROLES);
  const { childId } = await params;
  if (!zId.safeParse(childId).success) notFound();
  const child = await getChild(profile, childId);
  if (!child) notFound();
  return { profile, child };
}

export const sexLabel = (sex: "L" | "P") => (sex === "L" ? "Laki-laki" : "Perempuan");
