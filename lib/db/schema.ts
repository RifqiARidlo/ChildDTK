import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  date,
  index,
  integer,
  jsonb,
  numeric,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";
import { authUsers } from "drizzle-orm/supabase";
import type { Indicator } from "@/config/clinical-rules";
import type { FeedingAnswers, FeedingRecommendation } from "@/lib/domain/feeding-rules";
import type { PrenatalResult } from "@/lib/domain/prenatal";

/** `faskes` = akun pengelola satu Posyandu/faskes: menaungi kader & bidan-nya (D-033). */
export const ROLES = ["ibu", "kader", "bidan", "faskes", "admin"] as const;
export type Role = (typeof ROLES)[number];

const id = () => uuid("id").primaryKey().defaultRandom();
const createdAt = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();

export const posyandu = pgTable("posyandu", {
  id: id(),
  name: text("name").notNull(),
  village: text("village").notNull(),
  puskesmas: text("puskesmas").notNull(),
  createdAt: createdAt(),
}).enableRLS();

export const profiles = pgTable(
  "profiles",
  {
    id: uuid("id")
      .primaryKey()
      .references(() => authUsers.id, { onDelete: "cascade" }),
    role: text("role", { enum: ROLES }).notNull().default("ibu"),
    fullName: text("full_name").notNull(),
    posyanduId: uuid("posyandu_id").references(() => posyandu.id),
    onboardingTrack: text("onboarding_track", { enum: ["balita", "hamil"] }),
    createdAt: createdAt(),
  },
  (t) => [
    check("profiles_role_check", sql`${t.role} in ('ibu', 'kader', 'bidan', 'faskes', 'admin')`),
    check("profiles_track_check", sql`${t.onboardingTrack} in ('balita', 'hamil')`),
  ],
).enableRLS();

export const children = pgTable(
  "children",
  {
    id: id(),
    name: text("name").notNull(),
    sex: text("sex", { enum: ["L", "P"] }).notNull(),
    birthDate: date("birth_date", { mode: "string" }).notNull(),
    // D-042: lahir prematur (< 37 minggu). null = belum ditanyakan (anak yang didaftarkan sebelum 11 Des 2026).
    bornPreterm: boolean("born_preterm"),
    motherName: text("mother_name").notNull(),
    motherProfileId: uuid("mother_profile_id").references(() => profiles.id),
    posyanduId: uuid("posyandu_id").references(() => posyandu.id),
    createdBy: uuid("created_by")
      .notNull()
      .references(() => profiles.id),
    createdAt: createdAt(),
    // Dihapus kader/bidan = diarsipkan; hilang dari semua tampilan, bisa dipulihkan atau dihapus permanen oleh admin.
    archivedAt: timestamp("archived_at", { withTimezone: true }),
    archivedBy: uuid("archived_by").references(() => profiles.id),
    archiveReason: text("archive_reason"),
  },
  (t) => [
    check("children_sex_check", sql`${t.sex} in ('L', 'P')`),
    index("children_posyandu_idx").on(t.posyanduId),
    index("children_mother_idx").on(t.motherProfileId),
  ],
).enableRLS();

export type StoredCategory = { code: string; label: string; status: string } | null;

export const measurements = pgTable(
  "measurements",
  {
    id: id(),
    childId: uuid("child_id")
      .notNull()
      .references(() => children.id, { onDelete: "cascade" }),
    measuredOn: date("measured_on", { mode: "string" }).notNull(),
    ageDays: integer("age_days").notNull(),
    weightKg: numeric("weight_kg", { precision: 5, scale: 2, mode: "number" }),
    lengthHeightCm: numeric("length_height_cm", { precision: 5, scale: 1, mode: "number" }),
    position: text("position", { enum: ["recumbent", "standing"] }).notNull(),
    source: text("source", { enum: ["manual", "device"] })
      .notNull()
      .default("manual"),
    measuredBy: uuid("measured_by")
      .notNull()
      .references(() => profiles.id),
    zLhfa: numeric("z_lhfa", { mode: "number" }),
    zWfa: numeric("z_wfa", { mode: "number" }),
    zWflh: numeric("z_wflh", { mode: "number" }),
    categories: jsonb("categories").$type<Record<Indicator, StoredCategory>>().notNull(),
    flags: jsonb("flags").$type<Record<Indicator, string | null>>().notNull(),
    calcVersion: text("calc_version").notNull(),
    createdAt: createdAt(),
  },
  (t) => [
    // Satu pengukuran per anak per hari: ukur ulang di hari yang sama memperbarui baris.
    unique("measurements_child_day_unique").on(t.childId, t.measuredOn),
    check("measurements_position_check", sql`${t.position} in ('recumbent', 'standing')`),
    check("measurements_source_check", sql`${t.source} in ('manual', 'device')`),
  ],
).enableRLS();

export const alerts = pgTable(
  "alerts",
  {
    id: id(),
    childId: uuid("child_id")
      .notNull()
      .references(() => children.id, { onDelete: "cascade" }),
    measurementId: uuid("measurement_id")
      .notNull()
      .references(() => measurements.id, { onDelete: "cascade" }),
    ruleCode: text("rule_code").notNull(),
    level: text("level", { enum: ["waspada", "risiko", "bahaya"] }).notNull(),
    title: text("title").notNull(),
    reason: text("reason").notNull(),
    recommendation: text("recommendation").notNull(),
    provisional: boolean("provisional").notNull(),
    status: text("status", { enum: ["open", "done"] })
      .notNull()
      .default("open"),
    resolvedBy: uuid("resolved_by").references(() => profiles.id),
    resolvedAt: timestamp("resolved_at", { withTimezone: true }),
    resolutionNote: text("resolution_note"),
    createdAt: createdAt(),
  },
  (t) => [
    check("alerts_level_check", sql`${t.level} in ('waspada', 'risiko', 'bahaya')`),
    check("alerts_status_check", sql`${t.status} in ('open', 'done')`),
    index("alerts_child_idx").on(t.childId),
    index("alerts_measurement_idx").on(t.measurementId),
  ],
).enableRLS();

export const pregnancies = pgTable(
  "pregnancies",
  {
    id: id(),
    motherProfileId: uuid("mother_profile_id").references(() => profiles.id),
    motherName: text("mother_name").notNull(),
    // Kosong bila dibuat ibu saat onboarding (hanya HPHT yang diminta); diisi bidan.
    motherBirthDate: date("mother_birth_date", { mode: "string" }),
    lmpDate: date("lmp_date", { mode: "string" }).notNull(),
    gravida: integer("gravida"),
    posyanduId: uuid("posyandu_id").references(() => posyandu.id),
    linkedChildId: uuid("linked_child_id").references(() => children.id),
    createdAt: createdAt(),
  },
  (t) => [index("pregnancies_posyandu_idx").on(t.posyanduId), index("pregnancies_mother_idx").on(t.motherProfileId)],
).enableRLS();

export const ancVisits = pgTable(
  "anc_visits",
  {
    id: id(),
    pregnancyId: uuid("pregnancy_id")
      .notNull()
      .references(() => pregnancies.id, { onDelete: "cascade" }),
    visitDate: date("visit_date", { mode: "string" }).notNull(),
    gestationalWeeks: integer("gestational_weeks").notNull(),
    maternalHeightCm: numeric("maternal_height_cm", { precision: 4, scale: 1, mode: "number" }),
    muacCm: numeric("muac_cm", { precision: 4, scale: 1, mode: "number" }),
    hbGdl: numeric("hb_g_dl", { precision: 4, scale: 1, mode: "number" }),
    intervalMonths: integer("interval_months"),
    // null = draf yang belum dihitung skornya.
    riskFactors: jsonb("risk_factors").$type<PrenatalResult>(),
    riskCount: integer("risk_count"),
    rulesVersion: text("rules_version").notNull(),
    recordedBy: uuid("recorded_by")
      .notNull()
      .references(() => profiles.id),
    createdAt: createdAt(),
  },
  (t) => [unique("anc_visits_day_unique").on(t.pregnancyId, t.visitDate)],
).enableRLS();

export const foodLogs = pgTable(
  "food_logs",
  {
    id: id(),
    childId: uuid("child_id")
      .notNull()
      .references(() => children.id, { onDelete: "cascade" }),
    logDate: date("log_date", { mode: "string" }).notNull(),
    foodKey: text("food_key").notNull(),
    createdBy: uuid("created_by")
      .notNull()
      .references(() => profiles.id),
    createdAt: createdAt(),
  },
  (t) => [unique("food_logs_unique").on(t.childId, t.logDate, t.foodKey)],
).enableRLS();

export const lessonProgress = pgTable(
  "lesson_progress",
  {
    id: id(),
    profileId: uuid("profile_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    lessonSlug: text("lesson_slug").notNull(),
    completedAt: timestamp("completed_at", { withTimezone: true }),
    bestScore: integer("best_score").notNull().default(0),
    /** Skor percobaan pertama, untuk evaluasi pre-post M4 (D-012). */
    firstScore: integer("first_score"),
    attempts: integer("attempts").notNull().default(0),
    createdAt: createdAt(),
  },
  (t) => [unique("lesson_progress_unique").on(t.profileId, t.lessonSlug)],
).enableRLS();

export const reminders = pgTable(
  "reminders",
  {
    id: id(),
    profileId: uuid("profile_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    type: text("type", { enum: ["ttd", "anc"] }).notNull(),
    label: text("label").notNull(),
    dueOn: date("due_on", { mode: "string" }),
    doneOn: date("done_on", { mode: "string" }),
    createdAt: createdAt(),
  },
  (t) => [
    check("reminders_type_check", sql`${t.type} in ('ttd', 'anc')`),
    index("reminders_profile_idx").on(t.profileId),
  ],
).enableRLS();

export const feedingAssessments = pgTable(
  "feeding_assessments",
  {
    id: id(),
    childId: uuid("child_id")
      .notNull()
      .references(() => children.id, { onDelete: "cascade" }),
    assessedOn: date("assessed_on", { mode: "string" }).notNull(),
    answers: jsonb("answers").$type<FeedingAnswers>().notNull(),
    recommendations: jsonb("recommendations").$type<FeedingRecommendation[]>().notNull(),
    rulesVersion: text("rules_version").notNull(),
    assessedBy: uuid("assessed_by")
      .notNull()
      .references(() => profiles.id),
    createdAt: createdAt(),
  },
  (t) => [index("feeding_child_idx").on(t.childId)],
).enableRLS();

/**
 * Log kunjungan halaman untuk laporan aktivitas admin. Hanya jalur halaman (tanpa query, ID diganti `:id`)
 * dan lama halaman terlihat; isi formulir/data kesehatan tidak dicatat. Disimpan 180 hari.
 */
export const pageViews = pgTable(
  "page_views",
  {
    // Dibuat klien per tampilan halaman supaya detak berikutnya memperbarui baris yang sama.
    id: uuid("id").primaryKey(),
    visitorId: uuid("visitor_id").notNull(),
    sessionId: uuid("session_id").notNull(),
    profileId: uuid("profile_id").references(() => profiles.id, { onDelete: "set null" }),
    role: text("role", { enum: ROLES }),
    path: text("path").notNull(),
    startedAt: timestamp("started_at", { withTimezone: true }).notNull().defaultNow(),
    durationMs: integer("duration_ms").notNull().default(0),
  },
  (t) => [
    index("page_views_started_idx").on(t.startedAt),
    index("page_views_profile_idx").on(t.profileId),
    check("page_views_duration_check", sql`${t.durationMs} >= 0`),
  ],
).enableRLS();

export const CONNECTION_STATUSES = ["pending", "accepted", "rejected", "cancelled"] as const;

/**
 * Permintaan ibu untuk terhubung ke Posyandu/faskes (D-033). Disetujui kader/bidan/akun faskes Posyandu itu
 * (atau admin). Setelah disetujui, `profiles.posyandu_id` ibu terisi dan anak/kehamilannya masuk wilayah Posyandu.
 */
export const connectionRequests = pgTable(
  "connection_requests",
  {
    id: id(),
    motherProfileId: uuid("mother_profile_id")
      .notNull()
      .references(() => profiles.id, { onDelete: "cascade" }),
    posyanduId: uuid("posyandu_id")
      .notNull()
      .references(() => posyandu.id, { onDelete: "cascade" }),
    status: text("status", { enum: CONNECTION_STATUSES }).notNull().default("pending"),
    note: text("note"),
    decidedBy: uuid("decided_by").references(() => profiles.id, { onDelete: "set null" }),
    decidedAt: timestamp("decided_at", { withTimezone: true }),
    createdAt: createdAt(),
  },
  (t) => [
    index("connection_requests_posyandu_idx").on(t.posyanduId, t.status),
    index("connection_requests_mother_idx").on(t.motherProfileId),
    check("connection_requests_status_check", sql`${t.status} in ('pending', 'accepted', 'rejected', 'cancelled')`),
    check("connection_requests_note_check", sql`char_length(${t.note}) <= 200`),
  ],
).enableRLS();
