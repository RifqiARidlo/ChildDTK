import "server-only";
import { and, desc, asc, eq, isNotNull } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { authUsers } from "drizzle-orm/supabase";
import { db } from "@/lib/db/client";
import { children, measurements, posyandu, profiles } from "@/lib/db/schema";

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

/** Anak yang diarsipkan kader/bidan, terbaru dulu (khusus admin). */
export async function listArchivedChildren(): Promise<ArchivedChild[]> {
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
    .where(isNotNull(children.archivedAt))
    .orderBy(desc(children.archivedAt));
  const counts = await Promise.all(
    rows.map((r) => db().$count(measurements, eq(measurements.childId, r.id))),
  );
  return rows.map((r, i) => ({ ...r, archivedAt: r.archivedAt!, measurementCount: counts[i] ?? 0 }));
}

export async function getArchivedChild(id: string) {
  const [row] = await db()
    .select({ id: children.id, name: children.name })
    .from(children)
    .where(and(eq(children.id, id), isNotNull(children.archivedAt)));
  return row ?? null;
}
