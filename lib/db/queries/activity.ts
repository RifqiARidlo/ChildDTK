import "server-only";
import { desc, eq, gte, lt, sql } from "drizzle-orm";
import { APP_TIME_ZONE } from "@/config/app";
import { db } from "@/lib/db/client";
import { pageViews, profiles } from "@/lib/db/schema";
import { RETENTION_DAYS } from "@/lib/domain/activity";

const since = (days: number) => sql`now() - make_interval(days => ${days})`;
// Zona waktu ditulis sebagai literal (konstanta config, bukan input) supaya SELECT dan GROUP BY identik.
const TZ = sql.raw(`'${APP_TIME_ZONE.replace(/'/g, "")}'`);
const localDay = sql<string>`to_char(${pageViews.startedAt} at time zone ${TZ}, 'YYYY-MM-DD')`;
const visitors = sql<number>`count(distinct ${pageViews.visitorId})::int`;
const sessions = sql<number>`count(distinct ${pageViews.sessionId})::int`;
const views = sql<number>`count(*)::int`;
const totalMs = sql<number>`coalesce(sum(${pageViews.durationMs}), 0)::bigint`;

/** Hapus log lebih tua dari masa simpan (dipanggil saat admin membuka laporan). */
export async function pruneActivity() {
  await db()
    .delete(pageViews)
    .where(lt(pageViews.startedAt, since(RETENTION_DAYS)));
}

export async function activitySummary(days: number) {
  const [row] = await db()
    .select({
      visitors,
      accounts: sql<number>`count(distinct ${pageViews.profileId})::int`,
      sessions,
      views,
      totalMs,
    })
    .from(pageViews)
    .where(gte(pageViews.startedAt, since(days)));
  return {
    visitors: row?.visitors ?? 0,
    accounts: row?.accounts ?? 0,
    sessions: row?.sessions ?? 0,
    views: row?.views ?? 0,
    totalMs: Number(row?.totalMs ?? 0),
  };
}

export async function activityByDay(days: number) {
  const rows = await db()
    .select({ day: localDay, visitors, sessions, views, totalMs })
    .from(pageViews)
    .where(gte(pageViews.startedAt, since(days)))
    .groupBy(localDay)
    .orderBy(desc(localDay));
  return rows.map((r) => ({ ...r, totalMs: Number(r.totalMs) }));
}

const roleOrGuest = sql<string>`coalesce(${pageViews.role}, 'tamu')`;

export async function activityByRole(days: number) {
  const rows = await db()
    .select({ role: roleOrGuest, visitors, sessions, views, totalMs })
    .from(pageViews)
    .where(gte(pageViews.startedAt, since(days)))
    .groupBy(roleOrGuest)
    .orderBy(desc(sessions));
  return rows.map((r) => ({ ...r, totalMs: Number(r.totalMs) }));
}

/** Log per akun: siapa saja yang membuka aplikasi, kapan terakhir, berapa sesi, dan total waktu aktif. */
export async function activityByAccount(days: number) {
  const lastSeen = sql<Date>`max(${pageViews.startedAt})`;
  const rows = await db()
    .select({
      profileId: profiles.id,
      fullName: profiles.fullName,
      role: profiles.role,
      lastSeen,
      sessions,
      views,
      totalMs,
    })
    .from(pageViews)
    .innerJoin(profiles, eq(profiles.id, pageViews.profileId))
    .where(gte(pageViews.startedAt, since(days)))
    .groupBy(profiles.id, profiles.fullName, profiles.role)
    .orderBy(desc(lastSeen))
    .limit(300);
  return rows.map((r) => ({ ...r, lastSeen: new Date(r.lastSeen), totalMs: Number(r.totalMs) }));
}

export async function topPages(days: number) {
  const avgMs = sql<number>`coalesce(avg(${pageViews.durationMs}), 0)::int`;
  return db()
    .select({ path: pageViews.path, views, visitors, avgMs })
    .from(pageViews)
    .where(gte(pageViews.startedAt, since(days)))
    .groupBy(pageViews.path)
    .orderBy(desc(views))
    .limit(15);
}

export async function accountLog(profileId: string, days: number) {
  return db()
    .select({ id: pageViews.id, startedAt: pageViews.startedAt, path: pageViews.path, durationMs: pageViews.durationMs })
    .from(pageViews)
    .where(sql`${pageViews.profileId} = ${profileId} and ${gte(pageViews.startedAt, since(days))}`)
    .orderBy(desc(pageViews.startedAt))
    .limit(300);
}
