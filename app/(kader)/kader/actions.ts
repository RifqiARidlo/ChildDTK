"use server";

import { and, eq, isNull } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { clinicalRules } from "@/config/clinical-rules";
import { features } from "@/config/features";
import { ANC_ROLES, requireRole, STAFF_ROLES } from "@/lib/auth/require-role";
import { today } from "@/lib/date";
import { db } from "@/lib/db/client";
import {
  ewsHistory,
  findMotherByEmail,
  getChild,
  getPregnancy,
  listPosyandu,
  possibleDuplicates,
} from "@/lib/db/queries/kader";
import { alerts, ancVisits, children, feedingAssessments, measurements, pregnancies, profiles } from "@/lib/db/schema";
import { ageMonths, daysBetween, fullYears, gestationalAge } from "@/lib/domain/age";
import { ARCHIVE_REASONS, confirmsName, type ArchiveReason } from "@/lib/domain/archive";
import { assessMeasurement } from "@/lib/domain/assess";
import { evaluateFeeding } from "@/lib/domain/feeding-rules";
import { FOOD_GROUPS, type FoodGroupId } from "@/lib/domain/mdd";
import { evaluatePrenatal } from "@/lib/domain/prenatal";
import { CALC_VERSION } from "@/lib/domain/zscore";
import {
  formValues,
  invalid,
  zDate,
  zId,
  zName,
  zOptionalDecimal,
  zOptionalInt,
  type FormState,
} from "@/lib/form";

/** Posyandu petugas; admin memilih lewat formulir. */
async function resolvePosyandu(own: string | null, role: string, chosen: string | undefined): Promise<string | null> {
  if (role !== "admin") return own;
  const all = await listPosyandu();
  return all.find((p) => p.id === chosen)?.id ?? null;
}

const ANC_HIDDEN = "Modul ANC sedang disembunyikan sampai konsultasi dengan dokter Obgyn.";

/* ---------- K-06 ---------- */

const childSchema = z.object({
  name: zName("Nama anak"),
  sex: z.enum(["L", "P"], { error: "Pilih jenis kelamin." }),
  birthDate: zDate("Tanggal lahir").superRefine((value, ctx) => {
    const days = daysBetween(value, today());
    if (days < 0) ctx.addIssue({ code: "custom", message: "Tanggal lahir tidak boleh di masa depan." });
    else if (ageMonths(days) > clinicalRules.measurement.maxRegisterAgeMonths)
      ctx.addIssue({ code: "custom", message: "Hanya untuk anak usia 0–59 bulan." });
  }),
  motherName: zName("Nama ibu"),
  posyanduId: z.string().optional(),
  preterm: z.enum(["ya", "tidak"], { error: "Pilih apakah anak lahir prematur." }),
});

export async function addChild(_prev: FormState, data: FormData): Promise<FormState> {
  const profile = await requireRole(STAFF_ROLES);
  const values = formValues(data);
  const parsed = childSchema.safeParse(values);
  if (!parsed.success) return invalid(parsed.error, values);
  const posyanduId = await resolvePosyandu(profile.posyanduId, profile.role, parsed.data.posyanduId);
  if (!posyanduId) return { error: "Pilih Posyandu.", fieldErrors: { posyanduId: "Pilih Posyandu." }, values };
  const { name, sex, birthDate, motherName, preterm } = parsed.data;
  const [row] = await db()
    .insert(children)
    .values({ name, sex, birthDate, motherName, posyanduId, bornPreterm: preterm === "ya", createdBy: profile.id })
    .returning({ id: children.id });
  revalidatePath("/kader", "layout");
  redirect(`/kader/anak/${row!.id}`);
}

/** Melengkapi jawaban prematur untuk anak yang didaftarkan sebelum pertanyaan ini ada (D-042). */
const pretermSchema = z.object({ childId: zId, preterm: z.enum(["ya", "tidak"], { error: "Pilih ya atau tidak." }) });

export async function setChildPreterm(_prev: FormState, data: FormData): Promise<FormState> {
  const profile = await requireRole(STAFF_ROLES);
  const values = formValues(data);
  const parsed = pretermSchema.safeParse(values);
  if (!parsed.success) return invalid(parsed.error, values);
  const child = await getChild(profile, parsed.data.childId);
  if (!child) return { error: "Anak tidak ditemukan.", values };
  await db()
    .update(children)
    .set({ bornPreterm: parsed.data.preterm === "ya" })
    .where(eq(children.id, child.id));
  revalidatePath(`/kader/anak/${child.id}`);
  return { success: "Jawaban tersimpan." };
}

/* ---------- Hapus (arsip) anak ---------- */

const archiveSchema = z.object({
  childId: zId,
  reason: z.enum(ARCHIVE_REASONS.map((r) => r.value) as [ArchiveReason, ...ArchiveReason[]], {
    error: "Pilih alasan.",
  }),
  confirmName: z.string().max(200),
});

/** Kader/bidan/admin menghapus anak dari daftar: data diarsipkan, bukan dihapus permanen. */
export async function archiveChild(_prev: FormState, data: FormData): Promise<FormState> {
  const profile = await requireRole(STAFF_ROLES);
  const values = formValues(data);
  const parsed = archiveSchema.safeParse(values);
  if (!parsed.success) return invalid(parsed.error, values);
  const child = await getChild(profile, parsed.data.childId);
  if (!child) return { error: "Data anak tidak ditemukan atau sudah dihapus." };
  if (!confirmsName(parsed.data.confirmName, child.name)) {
    return { error: "Nama tidak cocok.", fieldErrors: { confirmName: `Ketik "${child.name}" untuk konfirmasi.` }, values };
  }
  await db()
    .update(children)
    .set({ archivedAt: new Date(), archivedBy: profile.id, archiveReason: parsed.data.reason })
    .where(and(eq(children.id, child.id), isNull(children.archivedAt)));
  revalidatePath("/kader", "layout");
  revalidatePath("/ibu", "layout");
  redirect("/kader/anak?dihapus=1");
}

/* ---------- K-02 ---------- */

const measurementSchema = z.object({
  childId: zId,
  position: z.enum(["recumbent", "standing"], { error: "Pilih posisi ukur." }),
  weightKg: zOptionalDecimal("Berat badan", 0.1, 99),
  lengthHeightCm: zOptionalDecimal("Panjang/tinggi badan", 1, 200),
});

export async function saveMeasurement(_prev: FormState, data: FormData): Promise<FormState> {
  const profile = await requireRole(STAFF_ROLES);
  const values = formValues(data);
  const parsed = measurementSchema.safeParse(values);
  if (!parsed.success) return invalid(parsed.error, values);
  const { childId, position } = parsed.data;
  // Presisi kolom database: BB 2 desimal, PB/TB 1 desimal. Hitung dari nilai yang disimpan.
  const weightKg = parsed.data.weightKg === null ? null : Math.round(parsed.data.weightKg * 100) / 100;
  const lengthHeightCm =
    parsed.data.lengthHeightCm === null ? null : Math.round(parsed.data.lengthHeightCm * 10) / 10;
  if (weightKg === null && lengthHeightCm === null) {
    return { error: "Isi berat badan atau panjang/tinggi badan.", values };
  }
  const child = await getChild(profile, childId);
  if (!child) return { error: "Data anak tidak ditemukan.", values };

  const measuredOn = today();
  let result;
  try {
    const history = await ewsHistory(childId, measuredOn);
    result = assessMeasurement({
      sex: child.sex,
      birthDate: child.birthDate,
      measuredOn,
      weightKg,
      lengthHeightCm,
      position,
      history,
    });
  } catch (error) {
    if (error instanceof RangeError) return { error: error.message, values };
    throw error;
  }

  const { scores, ageDays, categories, flags } = result;
  const fieldErrors: Record<string, string> = {};
  const outOfRange = `Di luar rentang wajar untuk usia ${ageMonths(ageDays)} bulan. Ukur ulang.`;
  if (scores.lhfa.flagged) fieldErrors.lengthHeightCm = outOfRange;
  if (scores.wfa.flagged) fieldErrors.weightKg = outOfRange;
  if (Object.keys(fieldErrors).length) return { error: "Periksa lagi isian yang ditandai.", fieldErrors, values };

  const row = {
    childId,
    measuredOn,
    ageDays,
    weightKg,
    lengthHeightCm,
    position,
    source: "manual" as const,
    measuredBy: profile.id,
    zLhfa: scores.lhfa.z,
    zWfa: scores.wfa.z,
    zWflh: scores.wflh.z,
    categories,
    flags,
    calcVersion: CALC_VERSION,
  };
  const measurementId = await db().transaction(async (tx) => {
    const [saved] = await tx
      .insert(measurements)
      .values(row)
      .onConflictDoUpdate({ target: [measurements.childId, measurements.measuredOn], set: row })
      .returning({ id: measurements.id });
    const id = saved!.id;
    // Ukur ulang di hari yang sama: peringatan lama yang belum ditindaklanjuti diganti.
    await tx.delete(alerts).where(and(eq(alerts.measurementId, id), eq(alerts.status, "open")));
    if (result.alerts.length) {
      await tx.insert(alerts).values(result.alerts.map((a) => ({ ...a, childId, measurementId: id })));
    }
    return id;
  });
  revalidatePath("/kader", "layout");
  redirect(`/kader/anak/${childId}/hasil/${measurementId}`);
}

/* ---------- K-04 ---------- */

const resolveSchema = z.object({
  alertId: zId,
  note: z.string().trim().min(5, "Tulis catatan tindakan, minimal 5 huruf.").max(500, "Catatan terlalu panjang."),
});

export async function resolveAlert(_prev: FormState, data: FormData): Promise<FormState> {
  const profile = await requireRole(STAFF_ROLES);
  const values = formValues(data);
  const parsed = resolveSchema.safeParse(values);
  if (!parsed.success) return invalid(parsed.error, values);
  const [alert] = await db().select().from(alerts).where(eq(alerts.id, parsed.data.alertId));
  const child = alert && (await getChild(profile, alert.childId));
  if (!alert || !child) return { error: "Peringatan tidak ditemukan.", values };
  await db()
    .update(alerts)
    .set({
      status: "done",
      resolvedBy: profile.id,
      resolvedAt: new Date(),
      resolutionNote: parsed.data.note,
    })
    .where(and(eq(alerts.id, alert.id), eq(alerts.status, "open")));
  revalidatePath("/kader", "layout");
  return { success: "Tindak lanjut tersimpan." };
}

/* ---------- K-05 ---------- */

const pregnancySchema = z.object({
  motherName: zName("Nama ibu"),
  motherBirthDate: zDate("Tanggal lahir ibu").refine((v) => v < today(), { message: "Tanggal lahir ibu tidak benar." }),
  lmpDate: zDate("HPHT").superRefine((value, ctx) => {
    const days = daysBetween(value, today());
    if (days < 0) ctx.addIssue({ code: "custom", message: "HPHT tidak boleh di masa depan." });
    else if (days > 310) ctx.addIssue({ code: "custom", message: "HPHT terlalu lama. Periksa lagi." });
  }),
  gravida: z.coerce
    .number({ error: "Isi kehamilan ke berapa." })
    .int("Isi bilangan bulat.")
    .min(1, "Minimal 1.")
    .max(20, "Periksa lagi."),
  posyanduId: z.string().optional(),
});

export async function addPregnancy(_prev: FormState, data: FormData): Promise<FormState> {
  const profile = await requireRole(ANC_ROLES);
  if (!features.anc) return { error: ANC_HIDDEN };
  const values = formValues(data);
  const parsed = pregnancySchema.safeParse(values);
  if (!parsed.success) return invalid(parsed.error, values);
  const posyanduId = await resolvePosyandu(profile.posyanduId, profile.role, parsed.data.posyanduId);
  if (!posyanduId) return { error: "Pilih Posyandu.", fieldErrors: { posyanduId: "Pilih Posyandu." }, values };
  const { motherName, motherBirthDate, lmpDate, gravida } = parsed.data;
  const [row] = await db()
    .insert(pregnancies)
    .values({ motherName, motherBirthDate, lmpDate, gravida, posyanduId })
    .returning({ id: pregnancies.id });
  revalidatePath("/kader/anc");
  redirect(`/kader/anc/${row!.id}`);
}

const ancSchema = z.object({
  pregnancyId: zId,
  intent: z.enum(["draft", "score"]),
  heightCm: zOptionalDecimal("Tinggi badan ibu", 100, 220),
  muacCm: zOptionalDecimal("LILA", 10, 60),
  hbGdl: zOptionalDecimal("Hb", 2, 25),
  intervalMonths: zOptionalInt("Jarak kehamilan", 0, 360),
});

export async function saveAncVisit(_prev: FormState, data: FormData): Promise<FormState> {
  const profile = await requireRole(ANC_ROLES);
  if (!features.anc) return { error: ANC_HIDDEN };
  const values = formValues(data);
  const parsed = ancSchema.safeParse(values);
  if (!parsed.success) return invalid(parsed.error, values);
  const { pregnancyId, intent, heightCm, muacCm, hbGdl, intervalMonths } = parsed.data;
  const pregnancy = await getPregnancy(profile, pregnancyId);
  if (!pregnancy) return { error: "Data kehamilan tidak ditemukan.", values };
  const visitDate = today();
  const gestation = gestationalAge(pregnancy.lmpDate, visitDate);
  if (!gestation) return { error: "HPHT berada di masa depan. Perbaiki data kehamilan.", values };

  const result =
    intent === "draft"
      ? null
      : evaluatePrenatal({
          heightCm,
          muacCm,
          hbGdl,
          intervalMonths,
          gravida: pregnancy.gravida,
          ageYears: pregnancy.motherBirthDate ? fullYears(pregnancy.motherBirthDate, visitDate) : null,
        });
  const row = {
    pregnancyId,
    visitDate,
    gestationalWeeks: gestation.weeks,
    maternalHeightCm: heightCm,
    muacCm,
    hbGdl,
    intervalMonths,
    riskFactors: result,
    riskCount: result ? result.triggered.length : null,
    rulesVersion: clinicalRules.version,
    recordedBy: profile.id,
  };
  await db()
    .insert(ancVisits)
    .values(row)
    .onConflictDoUpdate({ target: [ancVisits.pregnancyId, ancVisits.visitDate], set: row });
  revalidatePath(`/kader/anc/${pregnancyId}`);
  return { success: intent === "draft" ? "Draf tersimpan." : "Skor dihitung dan disimpan.", values };
}

/* ---------- Tautkan anak ke akun ibu ---------- */

const motherLinkSchema = z.object({
  childId: zId,
  email: z.email("Tulis email akun ibu yang benar.").trim().toLowerCase(),
});

/** Kader/bidan menautkan anak ke akun ibu, supaya hasil ukur tampil di aplikasi ibu. */
export async function linkChildToMother(_prev: FormState, data: FormData): Promise<FormState> {
  const profile = await requireRole(STAFF_ROLES);
  const values = formValues(data);
  const parsed = motherLinkSchema.safeParse(values);
  if (!parsed.success) return invalid(parsed.error, values);
  const child = await getChild(profile, parsed.data.childId);
  if (!child) return { error: "Data anak tidak ditemukan.", values };
  const mother = await findMotherByEmail(parsed.data.email);
  if (!mother) {
    const message = "Akun ibu dengan email ini tidak ditemukan. Pastikan ibu sudah daftar di SapaTumbuh.";
    return { error: message, fieldErrors: { email: message }, values };
  }
  await db().transaction(async (tx) => {
    await tx.update(children).set({ motherProfileId: mother.id }).where(eq(children.id, child.id));
    // D-033: ibu yang belum punya Posyandu ikut terhubung ke Posyandu anak yang ditautkan petugas.
    if (child.posyanduId) {
      await tx
        .update(profiles)
        .set({ posyanduId: child.posyanduId })
        .where(and(eq(profiles.id, mother.id), eq(profiles.role, "ibu"), isNull(profiles.posyanduId)));
    }
  });
  const dupes = await possibleDuplicates(mother.id, child);
  revalidatePath(`/kader/anak/${child.id}`);
  revalidatePath("/ibu", "layout");
  const note = dupes.length
    ? ` Catatan: ${mother.fullName} juga punya data anak "${dupes.map((d) => d.name).join(", ")}" dengan tanggal lahir sama yang ia buat sendiri. Bila itu anak yang sama, minta ibu memakai data ini.`
    : "";
  return { success: `Tertaut ke akun ${mother.fullName}. Hasil ukur kini tampil di aplikasi ibu.${note}` };
}

export async function unlinkChildFromMother(_prev: FormState, data: FormData): Promise<FormState> {
  const profile = await requireRole(STAFF_ROLES);
  const parsed = z.object({ childId: zId }).safeParse(formValues(data));
  if (!parsed.success) return { error: "Data anak tidak ditemukan." };
  const child = await getChild(profile, parsed.data.childId);
  if (!child) return { error: "Data anak tidak ditemukan." };
  await db().update(children).set({ motherProfileId: null }).where(eq(children.id, child.id));
  revalidatePath(`/kader/anak/${child.id}`);
  revalidatePath("/ibu", "layout");
  return { success: "Tautan ke akun ibu dilepas." };
}

const linkSchema = z.object({ pregnancyId: zId, childId: zId });

export async function linkPregnancyToChild(_prev: FormState, data: FormData): Promise<FormState> {
  const profile = await requireRole(ANC_ROLES);
  if (!features.anc) return { error: ANC_HIDDEN };
  const values = formValues(data);
  const parsed = linkSchema.safeParse(values);
  if (!parsed.success) return { error: "Pilih anak lebih dulu.", values };
  const pregnancy = await getPregnancy(profile, parsed.data.pregnancyId);
  const child = await getChild(profile, parsed.data.childId);
  if (!pregnancy || !child) return { error: "Data tidak ditemukan.", values };
  if (child.birthDate < pregnancy.lmpDate) return { error: "Anak lahir sebelum HPHT kehamilan ini.", values };
  await db().update(pregnancies).set({ linkedChildId: child.id }).where(eq(pregnancies.id, pregnancy.id));
  revalidatePath(`/kader/anc/${pregnancy.id}`);
  return { success: `Tertaut ke ${child.name}.` };
}

/* ---------- K-07 ---------- */

const groupIds = FOOD_GROUPS.map((g) => String(g.id));
const yesNo = z.enum(["ya", "tidak"], { error: "Pilih salah satu." }).transform((v) => v === "ya");
const feedingSchema = z.object({
  childId: zId,
  groups: z
    .array(z.string().refine((v) => groupIds.includes(v), { message: "Kelompok pangan tidak dikenal." }))
    .transform((list) => [...new Set(list)].map((v) => Number(v) as FoodGroupId)),
  mealsYesterday: zOptionalInt("Frekuensi makan", 0, 15),
  milkFeeds: zOptionalInt("Frekuensi minum susu", 0, 15),
  sweetDrink: yesNo,
  unhealthyFood: yesNo,
  foodInsecure: yesNo,
  recentIllness: yesNo,
});

export async function saveFeeding(_prev: FormState, data: FormData): Promise<FormState> {
  const profile = await requireRole(STAFF_ROLES);
  const values = formValues(data);
  const parsed = feedingSchema.safeParse({ ...values, groups: data.getAll("groups") });
  if (!parsed.success) return invalid(parsed.error, values);
  const { childId, ...answers } = parsed.data;
  const child = await getChild(profile, childId);
  if (!child) return { error: "Data anak tidak ditemukan.", values };
  const assessedOn = today();
  const months = ageMonths(daysBetween(child.birthDate, assessedOn));
  await db()
    .insert(feedingAssessments)
    .values({
      childId,
      assessedOn,
      answers,
      recommendations: evaluateFeeding(answers, months),
      rulesVersion: clinicalRules.version,
      assessedBy: profile.id,
    });
  revalidatePath(`/kader/anak/${childId}/praktik-makan`);
  return { success: "Jawaban tersimpan. Rekomendasi diperbarui.", values };
}
