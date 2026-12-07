import "server-only";
import { eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { cache } from "react";
import { db } from "@/lib/db/client";
import { profiles, type Role } from "@/lib/db/schema";
import { supabaseServer } from "./server";

export type Profile = typeof profiles.$inferSelect;

export const STAFF_ROLES = ["kader", "bidan", "faskes", "admin"] as const satisfies readonly Role[];
/** Pengelola akun: admin (semua) dan akun faskes (Posyandu-nya sendiri), D-033. */
export const MANAGER_ROLES = ["faskes", "admin"] as const satisfies readonly Role[];
/** PRD §3: data kehamilan hanya untuk bidan dan admin (DECISION O-13). */
export const ANC_ROLES = ["bidan", "admin"] as const satisfies readonly Role[];

export function homeFor(role: Role): string {
  return role === "ibu" ? "/ibu/beranda" : "/kader/hari-ini";
}

export const getProfile = cache(async (): Promise<Profile | null> => {
  const supabase = await supabaseServer();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return null;

  const [existing] = await db().select().from(profiles).where(eq(profiles.id, data.user.id));
  if (existing) return existing;

  // Profil dibuat saat pertama masuk. Peran selalu `ibu`, tidak pernah dari metadata pengguna.
  const metaName: unknown = data.user.user_metadata?.full_name;
  const fullName = typeof metaName === "string" && metaName.trim() ? metaName.trim().slice(0, 100) : "Ibu";
  await db().insert(profiles).values({ id: data.user.id, role: "ibu", fullName }).onConflictDoNothing();
  const [created] = await db().select().from(profiles).where(eq(profiles.id, data.user.id));
  return created ?? null;
});

export async function requireRole(roles: readonly Role[]): Promise<Profile> {
  const profile = await getProfile();
  if (!profile) redirect("/masuk");
  if (!roles.includes(profile.role)) redirect(homeFor(profile.role));
  return profile;
}

/** Ibu yang sudah menyelesaikan onboarding. */
export async function requireMother(): Promise<Profile & { onboardingTrack: "balita" | "hamil" }> {
  const profile = await requireRole(["ibu"]);
  if (!profile.onboardingTrack) redirect("/ibu/onboarding");
  return { ...profile, onboardingTrack: profile.onboardingTrack };
}
