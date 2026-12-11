"use server";

import { and, eq, notInArray, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { clinicalRules, TTD_REMINDER } from "@/config/clinical-rules";
import { requireMother, requireRole } from "@/lib/auth/require-role";
import { getFood, getLesson } from "@/lib/content";
import { today } from "@/lib/date";
import { db } from "@/lib/db/client";
import { activePregnancy, CHILD_COOKIE, getMyChild, listMyChildren } from "@/lib/db/queries/ibu";
import { children, foodLogs, lessonProgress, pregnancies, profiles, reminders } from "@/lib/db/schema";
import { ageMonths, daysBetween } from "@/lib/domain/age";
import { formValues, invalid, zDate, zId, zName, type FormState } from "@/lib/form";
import { parseCustomFood } from "@/lib/domain/custom-food";

async function rememberChild(childId: string) {
  (await cookies()).set(CHILD_COOKIE, childId, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/ibu",
    maxAge: 60 * 60 * 24 * 365,
  });
}

/* ---------- I-07 ---------- */

const childSchema = z.object({
  name: zName("Nama anak"),
  sex: z.enum(["L", "P"], { error: "Pilih jenis kelamin anak." }),
  birthDate: zDate("Tanggal lahir").superRefine((value, ctx) => {
    const days = daysBetween(value, today());
    if (days < 0) ctx.addIssue({ code: "custom", message: "Tanggal lahir tidak boleh di masa depan." });
    else if (ageMonths(days) > clinicalRules.measurement.maxRegisterAgeMonths)
      ctx.addIssue({ code: "custom", message: "Hanya untuk anak di bawah 5 tahun." });
  }),
  preterm: z.enum(["ya", "tidak"], { error: "Pilih apakah anak lahir prematur." }),
});

export async function onboardChild(_prev: FormState, data: FormData): Promise<FormState> {
  const profile = await requireRole(["ibu"]);
  const values = formValues(data);
  const parsed = childSchema.safeParse(values);
  if (!parsed.success) return invalid(parsed.error, values);
  const childId = await db().transaction(async (tx) => {
    const [row] = await tx
      .insert(children)
      .values({
        name: parsed.data.name,
        sex: parsed.data.sex,
        birthDate: parsed.data.birthDate,
        bornPreterm: parsed.data.preterm === "ya",
        motherName: profile.fullName,
        motherProfileId: profile.id,
        createdBy: profile.id,
      })
      .returning({ id: children.id });
    await tx.update(profiles).set({ onboardingTrack: "balita" }).where(eq(profiles.id, profile.id));
    return row!.id;
  });
  await rememberChild(childId);
  revalidatePath("/ibu", "layout");
  redirect("/ibu/beranda");
}

const lmpSchema = z.object({
  lmpDate: zDate("Tanggal hari pertama haid terakhir").superRefine((value, ctx) => {
    const days = daysBetween(value, today());
    if (days < 0) ctx.addIssue({ code: "custom", message: "Tanggal tidak boleh di masa depan." });
    else if (days > 310) ctx.addIssue({ code: "custom", message: "Tanggal terlalu lama. Periksa lagi." });
  }),
});

export async function onboardPregnancy(_prev: FormState, data: FormData): Promise<FormState> {
  const profile = await requireRole(["ibu"]);
  const values = formValues(data);
  const parsed = lmpSchema.safeParse(values);
  if (!parsed.success) return invalid(parsed.error, values);
  const existing = await activePregnancy(profile.id);
  await db().transaction(async (tx) => {
    if (existing) {
      await tx.update(pregnancies).set(parsed.data).where(eq(pregnancies.id, existing.id));
    } else {
      await tx
        .insert(pregnancies)
        .values({ ...parsed.data, motherName: profile.fullName, motherProfileId: profile.id });
    }
    const [ttd] = await tx
      .select({ id: reminders.id })
      .from(reminders)
      .where(and(eq(reminders.profileId, profile.id), eq(reminders.type, "ttd")));
    if (!ttd) {
      // O-09: 1 tablet/hari selama hamil (Permenkes 41/2014 hlm. 50; Permenkes 21/2021 Ps. 13 ayat 7g).
      await tx.insert(reminders).values({
        profileId: profile.id,
        type: "ttd",
        label: TTD_REMINDER,
      });
    }
    await tx.update(profiles).set({ onboardingTrack: "hamil" }).where(eq(profiles.id, profile.id));
  });
  revalidatePath("/ibu", "layout");
  redirect("/ibu/beranda");
}

/* ---------- I-01 ---------- */

export async function selectChild(data: FormData): Promise<void> {
  const profile = await requireMother();
  const parsed = zId.safeParse(data.get("childId"));
  if (parsed.success && (await getMyChild(profile.id, parsed.data))) await rememberChild(parsed.data);
  revalidatePath("/ibu", "layout");
}

/* ---------- I-03 / I-09 ---------- */

const quizSchema = z.object({ slug: z.string().max(100), answers: z.array(z.number().int().min(0).max(9)).length(3) });

export type QuizResult = { score: number; total: number; passed: boolean } | { error: string };

export async function submitQuiz(input: unknown): Promise<QuizResult> {
  const profile = await requireMother();
  const parsed = quizSchema.safeParse(input);
  const lesson = parsed.success ? getLesson(parsed.data.slug) : undefined;
  if (!parsed.success || !lesson) return { error: "Jawaban tidak bisa disimpan. Ulangi kuis." };
  const total = lesson.quiz.length;
  const score = lesson.quiz.filter((q, i) => parsed.data.answers[i] === q.answer).length;
  const passed = score * 3 >= total * 2;
  const completedAt = passed ? new Date() : null;
  await db()
    .insert(lessonProgress)
    .values({
      profileId: profile.id,
      lessonSlug: lesson.slug,
      bestScore: score,
      firstScore: score,
      attempts: 1,
      completedAt,
    })
    .onConflictDoUpdate({
      target: [lessonProgress.profileId, lessonProgress.lessonSlug],
      set: {
        bestScore: sql`greatest(${lessonProgress.bestScore}, excluded.best_score)`,
        attempts: sql`${lessonProgress.attempts} + 1`,
        completedAt: sql`coalesce(${lessonProgress.completedAt}, excluded.completed_at)`,
      },
    });
  revalidatePath("/ibu", "layout");
  return { score, total, passed };
}

/* ---------- I-05 ---------- */

const foodSchema = z.object({
  childId: zId,
  keys: z
    .array(z.string().refine((key) => Boolean(getFood(key) ?? parseCustomFood(key)), { message: "Bahan tidak dikenal." }))
    .max(300),
});

export async function saveFoodLog(_prev: FormState, data: FormData): Promise<FormState> {
  const profile = await requireMother();
  const parsed = foodSchema.safeParse({ childId: data.get("childId"), keys: data.getAll("keys") });
  if (!parsed.success) return { error: "Catatan tidak bisa disimpan. Muat ulang halaman." };
  const { childId } = parsed.data;
  if (!(await getMyChild(profile.id, childId))) return { error: "Data anak tidak ditemukan." };
  const logDate = today();
  const keys = [...new Set(parsed.data.keys)];
  await db().transaction(async (tx) => {
    const sameDay = and(eq(foodLogs.childId, childId), eq(foodLogs.logDate, logDate));
    await tx.delete(foodLogs).where(keys.length ? and(sameDay, notInArray(foodLogs.foodKey, keys)) : sameDay);
    if (keys.length) {
      await tx
        .insert(foodLogs)
        .values(keys.map((foodKey) => ({ childId, logDate, foodKey, createdBy: profile.id })))
        .onConflictDoNothing();
    }
  });
  revalidatePath("/ibu", "layout");
  return { success: "Catatan hari ini tersimpan." };
}

/* ---------- I-06 ---------- */

const reminderSchema = z.object({
  label: z.string().trim().min(3, "Tulis tempat atau catatan kontrol.").max(100, "Catatan terlalu panjang."),
  dueOn: zDate("Tanggal kontrol").refine((v) => v >= today(), { message: "Pilih hari ini atau sesudahnya." }),
});

export async function addAncReminder(_prev: FormState, data: FormData): Promise<FormState> {
  const profile = await requireMother();
  const values = formValues(data);
  const parsed = reminderSchema.safeParse(values);
  if (!parsed.success) return invalid(parsed.error, values);
  await db()
    .insert(reminders)
    .values({ profileId: profile.id, type: "anc", ...parsed.data });
  revalidatePath("/ibu/beranda");
  return { success: "Jadwal kontrol tersimpan." };
}

export async function toggleReminder(data: FormData): Promise<void> {
  const profile = await requireMother();
  const parsed = zId.safeParse(data.get("id"));
  if (!parsed.success) return;
  const mine = and(eq(reminders.id, parsed.data), eq(reminders.profileId, profile.id));
  const [row] = await db().select().from(reminders).where(mine);
  if (!row) return;
  // TTD berulang tiap hari: selesai hanya berlaku untuk hari ini.
  const done = row.type === "ttd" ? row.doneOn === today() : row.doneOn !== null;
  await db()
    .update(reminders)
    .set({ doneOn: done ? null : today() })
    .where(mine);
  revalidatePath("/ibu/beranda");
}

export async function deleteReminder(data: FormData): Promise<void> {
  const profile = await requireMother();
  const parsed = zId.safeParse(data.get("id"));
  if (!parsed.success) return;
  await db()
    .delete(reminders)
    .where(and(eq(reminders.id, parsed.data), eq(reminders.profileId, profile.id), eq(reminders.type, "anc")));
  revalidatePath("/ibu/beranda");
}

/* ---------- Fokus ibu yang hamil sambil mengasuh balita (D-035) ---------- */

/** Pindah fokus beranda/Belajar. Hanya ke fokus yang datanya ada (anak terdaftar / kehamilan aktif). */
export async function setFocus(data: FormData): Promise<void> {
  const profile = await requireMother();
  const parsed = z.object({ fokus: z.enum(["balita", "hamil"]) }).safeParse(formValues(data));
  if (!parsed.success || parsed.data.fokus === profile.onboardingTrack) return;
  const available =
    parsed.data.fokus === "hamil"
      ? (await activePregnancy(profile.id)) !== null
      : (await listMyChildren(profile.id)).length > 0;
  if (!available) return;
  await db().update(profiles).set({ onboardingTrack: parsed.data.fokus }).where(eq(profiles.id, profile.id));
  revalidatePath("/ibu", "layout");
}
