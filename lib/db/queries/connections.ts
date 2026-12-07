import "server-only";
import { and, asc, count, desc, eq, inArray, isNull } from "drizzle-orm";
import { authUsers } from "drizzle-orm/supabase";
import type { Profile } from "@/lib/auth/require-role";
import { db } from "@/lib/db/client";
import { children, connectionRequests, posyandu, pregnancies, profiles } from "@/lib/db/schema";

/** Permintaan yang boleh dilihat petugas: Posyandu-nya sendiri; admin semua. */
function requestScope(actor: Profile) {
  if (actor.role === "admin") return undefined;
  return eq(connectionRequests.posyanduId, actor.posyanduId ?? "00000000-0000-0000-0000-000000000000");
}

export async function pendingRequestCount(actor: Profile): Promise<number> {
  const [row] = await db()
    .select({ n: count() })
    .from(connectionRequests)
    .where(and(eq(connectionRequests.status, "pending"), requestScope(actor)));
  return row?.n ?? 0;
}

export type RequestRow = {
  id: string;
  status: (typeof connectionRequests.$inferSelect)["status"];
  note: string | null;
  createdAt: Date;
  decidedAt: Date | null;
  motherId: string;
  motherName: string;
  motherEmail: string | null;
  motherTrack: "balita" | "hamil" | null;
  posyanduName: string;
  children: { name: string; birthDate: string }[];
};

/** Permintaan menunggu + 20 keputusan terakhir, dengan nama anak ibu (tanpa data kesehatan). */
export async function listRequests(actor: Profile): Promise<RequestRow[]> {
  const select = () =>
    db()
      .select({
        id: connectionRequests.id,
        status: connectionRequests.status,
        note: connectionRequests.note,
        createdAt: connectionRequests.createdAt,
        decidedAt: connectionRequests.decidedAt,
        motherId: profiles.id,
        motherName: profiles.fullName,
        motherEmail: authUsers.email,
        motherTrack: profiles.onboardingTrack,
        posyanduName: posyandu.name,
      })
      .from(connectionRequests)
      .innerJoin(profiles, eq(profiles.id, connectionRequests.motherProfileId))
      .innerJoin(posyandu, eq(posyandu.id, connectionRequests.posyanduId))
      .leftJoin(authUsers, eq(authUsers.id, profiles.id));
  const [pending, decided] = await Promise.all([
    select()
      .where(and(eq(connectionRequests.status, "pending"), requestScope(actor)))
      .orderBy(asc(connectionRequests.createdAt)),
    select()
      .where(and(inArray(connectionRequests.status, ["accepted", "rejected"]), requestScope(actor)))
      .orderBy(desc(connectionRequests.decidedAt))
      .limit(20),
  ]);
  const rows = [...pending, ...decided];
  const ids = [...new Set(rows.map((r) => r.motherId))];
  const kids = ids.length
    ? await db()
        .select({ motherId: children.motherProfileId, name: children.name, birthDate: children.birthDate })
        .from(children)
        .where(and(inArray(children.motherProfileId, ids), isNull(children.archivedAt)))
        .orderBy(desc(children.birthDate))
    : [];
  return rows.map((r) => ({ ...r, children: kids.filter((k) => k.motherId === r.motherId) }));
}

/** Status koneksi ibu: Posyandu terhubung (bila ada) + permintaan terakhir. */
export async function myConnection(motherId: string) {
  const [me] = await db()
    .select({ posyanduId: profiles.posyanduId, posyanduName: posyandu.name, village: posyandu.village })
    .from(profiles)
    .leftJoin(posyandu, eq(posyandu.id, profiles.posyanduId))
    .where(eq(profiles.id, motherId));
  const [latest] = await db()
    .select({
      id: connectionRequests.id,
      status: connectionRequests.status,
      posyanduName: posyandu.name,
      createdAt: connectionRequests.createdAt,
      decidedAt: connectionRequests.decidedAt,
    })
    .from(connectionRequests)
    .innerJoin(posyandu, eq(posyandu.id, connectionRequests.posyanduId))
    .where(eq(connectionRequests.motherProfileId, motherId))
    .orderBy(desc(connectionRequests.createdAt))
    .limit(1);
  return { connected: me?.posyanduId ? { name: me.posyanduName ?? "", village: me.village ?? "" } : null, latest: latest ?? null };
}

export type PosyanduStats = {
  id: string;
  name: string;
  village: string;
  puskesmas: string;
  faskes: number;
  kader: number;
  bidan: number;
  mothers: number;
  children: number;
  pregnancies: number;
  pending: number;
};

/** Ringkasan tiap Posyandu untuk admin pusat. */
export async function posyanduStats(): Promise<PosyanduStats[]> {
  const places = await db().select().from(posyandu).orderBy(asc(posyandu.name));
  const [staff, kids, preg, pend] = await Promise.all([
    db()
      .select({ posyanduId: profiles.posyanduId, role: profiles.role, n: count() })
      .from(profiles)
      .groupBy(profiles.posyanduId, profiles.role),
    db()
      .select({ posyanduId: children.posyanduId, n: count() })
      .from(children)
      .where(isNull(children.archivedAt))
      .groupBy(children.posyanduId),
    db().select({ posyanduId: pregnancies.posyanduId, n: count() }).from(pregnancies).groupBy(pregnancies.posyanduId),
    db()
      .select({ posyanduId: connectionRequests.posyanduId, n: count() })
      .from(connectionRequests)
      .where(eq(connectionRequests.status, "pending"))
      .groupBy(connectionRequests.posyanduId),
  ]);
  const by = (rows: { posyanduId: string | null; n: number }[], id: string) =>
    rows.filter((r) => r.posyanduId === id).reduce((n, r) => n + r.n, 0);
  return places.map((p) => {
    const role = (r: string) => by(staff.filter((s) => s.role === r), p.id);
    return {
      id: p.id,
      name: p.name,
      village: p.village,
      puskesmas: p.puskesmas,
      faskes: role("faskes"),
      kader: role("kader"),
      bidan: role("bidan"),
      mothers: role("ibu"),
      children: by(kids, p.id),
      pregnancies: by(preg, p.id),
      pending: by(pend, p.id),
    };
  });
}

/** Ibu tanpa Posyandu (mandiri) — untuk ringkasan admin. */
export async function independentMothers(): Promise<number> {
  const [row] = await db()
    .select({ n: count() })
    .from(profiles)
    .where(and(eq(profiles.role, "ibu"), isNull(profiles.posyanduId)));
  return row?.n ?? 0;
}

