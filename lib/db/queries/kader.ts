import "server-only";
import { and, asc, desc, eq, gte, ilike, inArray, isNull, lt, sql, type SQL } from "drizzle-orm";
import { authUsers } from "drizzle-orm/supabase";
import type { Profile } from "@/lib/auth/require-role";
import { db } from "@/lib/db/client";
import {
  alerts,
  ancVisits,
  children,
  feedingAssessments,
  measurements,
  posyandu,
  pregnancies,
  profiles,
} from "@/lib/db/schema";
import type { EwsVisit } from "@/lib/domain/ews";
import type { ReportRow } from "@/lib/domain/report";

export type Child = typeof children.$inferSelect;
export type Measurement = typeof measurements.$inferSelect;
export type Alert = typeof alerts.$inferSelect;
export type Pregnancy = typeof pregnancies.$inferSelect;

const NOTHING = sql`false`;

/** Petugas hanya melihat Posyandu-nya; admin melihat semua. */
function scope(profile: Profile, column: typeof children.posyanduId | typeof pregnancies.posyanduId): SQL {
  if (profile.role === "admin") return sql`true`;
  if (profile.role === "ibu" || !profile.posyanduId) return NOTHING;
  return eq(column, profile.posyanduId);
}

/** Anak aktif di wilayah petugas. Anak yang diarsipkan hanya terlihat di halaman Arsip (admin). */
export const childScope = (profile: Profile): SQL =>
  and(scope(profile, children.posyanduId), isNull(children.archivedAt)) ?? NOTHING;

export async function getPosyandu(profile: Profile) {
  if (!profile.posyanduId) return null;
  const [row] = await db().select().from(posyandu).where(eq(posyandu.id, profile.posyanduId));
  return row ?? null;
}

export function listPosyandu() {
  return db().select().from(posyandu).orderBy(asc(posyandu.name));
}

export function listChildren(profile: Profile, search = ""): Promise<Child[]> {
  const pattern = `%${search.replace(/[\\%_]/g, "\\$&")}%`;
  return db()
    .select()
    .from(children)
    .where(and(childScope(profile), search ? ilike(children.name, pattern) : undefined))
    .orderBy(asc(children.name));
}

export async function getChild(profile: Profile, childId: string): Promise<Child | null> {
  const [row] = await db()
    .select()
    .from(children)
    .where(and(eq(children.id, childId), childScope(profile)));
  return row ?? null;
}

export function listMeasurements(childId: string): Promise<Measurement[]> {
  return db()
    .select()
    .from(measurements)
    .where(eq(measurements.childId, childId))
    .orderBy(asc(measurements.measuredOn));
}

export async function getMeasurement(childId: string, id: string): Promise<Measurement | null> {
  const [row] = await db()
    .select()
    .from(measurements)
    .where(and(eq(measurements.id, id), eq(measurements.childId, childId)));
  return row ?? null;
}

export function toEwsVisit(m: Measurement): EwsVisit {
  return {
    measuredOn: m.measuredOn,
    ageDays: m.ageDays,
    weightKg: m.weightKg,
    z: {
      lhfa: m.flags.lhfa ? null : m.zLhfa,
      wfa: m.flags.wfa ? null : m.zWfa,
      wflh: m.flags.wflh ? null : m.zWflh,
    },
  };
}

export async function ewsHistory(childId: string, before: string): Promise<EwsVisit[]> {
  const rows = await db()
    .select()
    .from(measurements)
    .where(and(eq(measurements.childId, childId), lt(measurements.measuredOn, before)))
    .orderBy(asc(measurements.measuredOn));
  return rows.map(toEwsVisit);
}

export function listAlertsFor(measurementId: string): Promise<Alert[]> {
  return db().select().from(alerts).where(eq(alerts.measurementId, measurementId)).orderBy(levelOrder);
}

const levelOrder = sql`case ${alerts.level} when 'bahaya' then 0 when 'risiko' then 1 else 2 end`;

export type TodayRow = { child: Child; measurement: Measurement | null; alerts: Alert[] };

export async function todayBoard(profile: Profile, date: string): Promise<TodayRow[]> {
  const rows = await db()
    .select({ child: children, measurement: measurements })
    .from(children)
    .leftJoin(measurements, and(eq(measurements.childId, children.id), eq(measurements.measuredOn, date)))
    .where(childScope(profile))
    .orderBy(asc(children.name));
  const ids = rows.flatMap((r) => (r.measurement ? [r.measurement.id] : []));
  const found = ids.length
    ? await db()
        .select()
        .from(alerts)
        .where(and(inArray(alerts.measurementId, ids), eq(alerts.status, "open")))
        .orderBy(levelOrder)
    : [];
  return rows.map((r) => ({ ...r, alerts: found.filter((a) => a.measurementId === r.measurement?.id) }));
}

export async function listAlerts(profile: Profile) {
  return db()
    .select({ alert: alerts, child: children, measurement: measurements, resolver: profiles.fullName })
    .from(alerts)
    .innerJoin(children, eq(alerts.childId, children.id))
    .innerJoin(measurements, eq(alerts.measurementId, measurements.id))
    .leftJoin(profiles, eq(alerts.resolvedBy, profiles.id))
    .where(childScope(profile))
    .orderBy(levelOrder, desc(measurements.measuredOn), asc(children.name));
}

export function listPregnancies(profile: Profile): Promise<Pregnancy[]> {
  return db()
    .select()
    .from(pregnancies)
    .where(scope(profile, pregnancies.posyanduId))
    .orderBy(asc(pregnancies.motherName));
}

export async function getPregnancy(profile: Profile, id: string): Promise<Pregnancy | null> {
  const [row] = await db()
    .select()
    .from(pregnancies)
    .where(and(eq(pregnancies.id, id), scope(profile, pregnancies.posyanduId)));
  return row ?? null;
}

export function listAncVisits(pregnancyId: string) {
  return db()
    .select()
    .from(ancVisits)
    .where(eq(ancVisits.pregnancyId, pregnancyId))
    .orderBy(desc(ancVisits.visitDate));
}

export async function latestFeeding(childId: string) {
  const [row] = await db()
    .select()
    .from(feedingAssessments)
    .where(eq(feedingAssessments.childId, childId))
    .orderBy(desc(feedingAssessments.assessedOn), desc(feedingAssessments.createdAt))
    .limit(1);
  return row ?? null;
}

/** K-08: anak di wilayah petugas + pengukuran terakhir pada bulan `month` (YYYY-MM) + peringatan terbukanya. */
/** Baris laporan untuk beberapa bulan sekaligus (tren); tanpa daftar peringatan. Anak = yang terdaftar sekarang. */
export async function trendRows(profile: Profile, months: readonly string[]): Promise<Map<string, ReportRow[]>> {
  const result = new Map<string, ReportRow[]>(months.map((m) => [m, []]));
  const first = months[0];
  const last = months.at(-1);
  if (!first || !last) return result;
  const [year, mon] = last.split("-").map(Number) as [number, number];
  const to = mon === 12 ? `${year + 1}-01-01` : `${year}-${String(mon + 1).padStart(2, "0")}-01`;
  const kids = await db().select().from(children).where(childScope(profile));
  if (kids.length === 0) return result;
  const rows = await db()
    .select()
    .from(measurements)
    .where(
      and(
        inArray(
          measurements.childId,
          kids.map((c) => c.id),
        ),
        gte(measurements.measuredOn, `${first}-01`),
        lt(measurements.measuredOn, to),
      ),
    )
    .orderBy(desc(measurements.measuredOn));
  for (const month of months) {
    const latest = new Map<string, Measurement>();
    for (const m of rows) if (m.measuredOn.startsWith(month) && !latest.has(m.childId)) latest.set(m.childId, m);
    result.set(
      month,
      kids.map((child) => {
        const m = latest.get(child.id);
        return {
          name: child.name,
          sex: child.sex,
          birthDate: child.birthDate,
          motherName: child.motherName,
          measurement: m
            ? {
                measuredOn: m.measuredOn,
                ageDays: m.ageDays,
                weightKg: m.weightKg,
                lengthHeightCm: m.lengthHeightCm,
                position: m.position,
                z: { lhfa: m.zLhfa, wfa: m.zWfa, wflh: m.zWflh },
                categories: m.categories,
              }
            : null,
          openAlerts: [],
        };
      }),
    );
  }
  return result;
}

export async function reportRows(profile: Profile, month: string): Promise<ReportRow[]> {
  const from = `${month}-01`;
  const [year, mon] = month.split("-").map(Number) as [number, number];
  const to = mon === 12 ? `${year + 1}-01-01` : `${year}-${String(mon + 1).padStart(2, "0")}-01`;
  const kids = await db().select().from(children).where(childScope(profile)).orderBy(asc(children.name));
  const ids = kids.map((c) => c.id);
  if (ids.length === 0) return [];
  const inMonth = await db()
    .select()
    .from(measurements)
    .where(and(inArray(measurements.childId, ids), gte(measurements.measuredOn, from), lt(measurements.measuredOn, to)))
    .orderBy(desc(measurements.measuredOn));
  const latest = new Map<string, Measurement>();
  for (const m of inMonth) if (!latest.has(m.childId)) latest.set(m.childId, m);
  const measurementIds = [...latest.values()].map((m) => m.id);
  const open = measurementIds.length
    ? await db()
        .select()
        .from(alerts)
        .where(and(inArray(alerts.measurementId, measurementIds), eq(alerts.status, "open")))
        .orderBy(levelOrder)
    : [];
  return kids.map((child) => {
    const m = latest.get(child.id);
    return {
      name: child.name,
      sex: child.sex,
      birthDate: child.birthDate,
      motherName: child.motherName,
      measurement: m
        ? {
            measuredOn: m.measuredOn,
            ageDays: m.ageDays,
            weightKg: m.weightKg,
            lengthHeightCm: m.lengthHeightCm,
            position: m.position,
            z: { lhfa: m.zLhfa, wfa: m.zWfa, wflh: m.zWflh },
            categories: m.categories,
          }
        : null,
      openAlerts: open.filter((a) => a.measurementId === m?.id).map((a) => ({ ruleCode: a.ruleCode, level: a.level, title: a.title })),
    };
  });
}

/** Akun ibu (peran `ibu`) berdasarkan email login. Email dibaca dari auth.users di server saja. */
export async function findMotherByEmail(email: string) {
  const [row] = await db()
    .select({ id: profiles.id, fullName: profiles.fullName })
    .from(profiles)
    .innerJoin(authUsers, eq(authUsers.id, profiles.id))
    .where(and(eq(profiles.role, "ibu"), sql`lower(${authUsers.email}) = ${email.toLowerCase()}`));
  return row ?? null;
}

/** Nama dan email akun ibu yang tertaut ke anak, untuk ditampilkan ke petugas. */
export async function linkedMother(profileId: string | null) {
  if (!profileId) return null;
  const [row] = await db()
    .select({ fullName: profiles.fullName, email: authUsers.email })
    .from(profiles)
    .leftJoin(authUsers, eq(authUsers.id, profiles.id))
    .where(eq(profiles.id, profileId));
  return row ?? null;
}

/** Anak lain milik ibu yang tanggal lahirnya sama: kemungkinan data ganda yang dibuat ibu sendiri. */
export function possibleDuplicates(motherId: string, child: Child) {
  return db()
    .select({ id: children.id, name: children.name })
    .from(children)
    .where(
      and(
        eq(children.motherProfileId, motherId),
        eq(children.birthDate, child.birthDate),
        sql`${children.id} <> ${child.id}`,
        isNull(children.archivedAt),
      ),
    );
}
