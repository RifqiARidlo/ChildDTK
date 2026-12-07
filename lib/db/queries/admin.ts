import "server-only";
import { and, desc, asc, eq, inArray, isNotNull } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { authUsers } from "drizzle-orm/supabase";
import { db } from "@/lib/db/client";
import { children, measurements, posyandu, profiles } from "@/lib/db/schema";

/** UUID yang tidak pernah ada: faskes tanpa Posyandu tidak melihat akun apa pun. */
const NONE = "00000000-0000-0000-0000-000000000000";

export type AccountRow = {
  id: string;
  fullName: string;
  email: string | null;
  role: (typeof profiles.$inferSelect)["role"];
  posyanduId: string | null;
  posyanduName: string | null;
  confirmed: boolean;
};

/**
 * Akun yang dikelola: admin melihat semua; akun faskes hanya akun Posyandu-nya (kader, bidan, faskes, ibu terhubung).
 * Email dibaca dari auth.users di server, tidak pernah lewat klien.
 */
export async function listAccounts(actor: { role: string; posyanduId: string | null }): Promise<AccountRow[]> {
  const where =
    actor.role === "admin"
      ? undefined
      : and(eq(profiles.posyanduId, actor.posyanduId ?? NONE), inArray(profiles.role, ["kader", "bidan", "faskes", "ibu"]));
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
    .where(where)
    .orderBy(asc(profiles.role), asc(profiles.fullName));
  return rows.map(({ confirmedAt, ...row }) => ({ ...row, confirmed: confirmedAt !== null }));
}

export type ArchivedChild = {
  id: string;
  name: string;
  sex: "L" | "P";
  birthDate: string;
  motherName: string;
  posyanduName: string | null;
  archivedAt: Date;
  archivedByName: string | null;
  archiveReason: string | null;
  measurementCount: number;
};

const archiver = alias(profiles, "archiver");

/** Anak yang diarsipkan, terbaru dulu. Admin semua; faskes hanya Posyandu-nya. */
export async function listArchivedChildren(actor: { role: string; posyanduId: string | null }): Promise<ArchivedChild[]> {
  const scope = actor.role === "admin" ? undefined : eq(children.posyanduId, actor.posyanduId ?? NONE);
  const rows = await db()
    .select({
      id: children.id,
      name: children.name,
      sex: children.sex,
      birthDate: children.birthDate,
      motherName: children.motherName,
      posyanduName: posyandu.name,
      archivedAt: children.archivedAt,
      archivedByName: archiver.fullName,
      archiveReason: children.archiveReason,
    })
    .from(children)
    .leftJoin(posyandu, eq(posyandu.id, children.posyanduId))
    .leftJoin(archiver, eq(archiver.id, children.archivedBy))
    .where(and(isNotNull(children.archivedAt), scope))
    .orderBy(desc(children.archivedAt));
  const counts = await Promise.all(
    rows.map((r) => db().$count(measurements, eq(measurements.childId, r.id))),
  );
  return rows.map((r, i) => ({ ...r, archivedAt: r.archivedAt!, measurementCount: counts[i] ?? 0 }));
}

export async function getArchivedChild(id: string) {
  const [row] = await db()
    .select({ id: children.id, name: children.name, posyanduId: children.posyanduId })
    .from(children)
    .where(and(eq(children.id, id), isNotNull(children.archivedAt)));
  return row ?? null;
}
