import "server-only";
import { and, asc, desc, eq, isNull } from "drizzle-orm";
import { cookies } from "next/headers";
import { db } from "@/lib/db/client";
import { children, foodLogs, lessonProgress, measurements, pregnancies, reminders } from "@/lib/db/schema";

export const CHILD_COOKIE = "anak";

export function listMyChildren(profileId: string) {
  return db()
    .select()
    .from(children)
    .where(and(eq(children.motherProfileId, profileId), isNull(children.archivedAt)))
    .orderBy(desc(children.birthDate));
}

export async function getMyChild(profileId: string, childId: string) {
  const [row] = await db()
    .select()
    .from(children)
    .where(and(eq(children.id, childId), eq(children.motherProfileId, profileId), isNull(children.archivedAt)));
  return row ?? null;
}

/** Anak yang sedang dipilih (cookie), atau anak termuda. */
export async function selectedChild(profileId: string) {
  const all = await listMyChildren(profileId);
  const chosen = (await cookies()).get(CHILD_COOKIE)?.value;
  return { all, child: all.find((c) => c.id === chosen) ?? all[0] ?? null };
}

export async function foodKeysOn(childId: string, date: string): Promise<string[]> {
  const rows = await db()
    .select({ key: foodLogs.foodKey })
    .from(foodLogs)
    .where(and(eq(foodLogs.childId, childId), eq(foodLogs.logDate, date)));
  return rows.map((r) => r.key);
}

export function listProgress(profileId: string) {
  return db().select().from(lessonProgress).where(eq(lessonProgress.profileId, profileId));
}

export async function activePregnancy(profileId: string) {
  const [row] = await db()
    .select()
    .from(pregnancies)
    .where(and(eq(pregnancies.motherProfileId, profileId), isNull(pregnancies.linkedChildId)))
    .orderBy(desc(pregnancies.createdAt))
    .limit(1);
  return row ?? null;
}

export function listReminders(profileId: string) {
  return db()
    .select()
    .from(reminders)
    .where(eq(reminders.profileId, profileId))
    .orderBy(asc(reminders.type), asc(reminders.dueOn));
}

/** Stretch 1: hasil ukur dari kader untuk anak milik ibu ini (hanya-baca). Urut dari terlama. */
export async function myChildMeasurements(profileId: string, childId: string) {
  const child = await getMyChild(profileId, childId);
  if (!child) return [];
  return db().select().from(measurements).where(eq(measurements.childId, child.id)).orderBy(asc(measurements.measuredOn));
}

/** Anak + kehamilan aktif ibu: dasar kartu "hamil sambil mengasuh si kecil" (D-035). */
export async function motherSituation(profileId: string) {
  const [all, pregnancy] = await Promise.all([listMyChildren(profileId), activePregnancy(profileId)]);
  return { children: all, pregnancy };
}
