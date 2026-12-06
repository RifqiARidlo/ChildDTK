import "server-only";
import { asc, eq } from "drizzle-orm";
import { authUsers } from "drizzle-orm/supabase";
import { db } from "@/lib/db/client";
import { posyandu, profiles } from "@/lib/db/schema";

export type AccountRow = {
  id: string;
  fullName: string;
  email: string | null;
  role: (typeof profiles.$inferSelect)["role"];
  posyanduId: string | null;
  posyanduName: string | null;
  confirmed: boolean;
};

/** Semua akun untuk admin. Email dibaca dari auth.users di server, tidak pernah lewat klien. */
export async function listAccounts(): Promise<AccountRow[]> {
  const rows = await db()
    .select({
      id: profiles.id,
      fullName: profiles.fullName,
      email: authUsers.email,
      confirmedAt: authUsers.emailConfirmedAt,
      role: profiles.role,
      posyanduId: profiles.posyanduId,
      posyanduName: posyandu.name,
    })
    .from(profiles)
    .leftJoin(authUsers, eq(authUsers.id, profiles.id))
    .leftJoin(posyandu, eq(posyandu.id, profiles.posyanduId))
    .orderBy(asc(profiles.role), asc(profiles.fullName));
  return rows.map(({ confirmedAt, ...row }) => ({ ...row, confirmed: confirmedAt !== null }));
}
