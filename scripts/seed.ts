/**
 * Isi data contoh (fiktif). Aman dijalankan berulang: akun dan anak contoh dibuat ulang dengan ID tetap,
 * tanggal mengikuti hari ini. Data lain tidak disentuh.
 */
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { eq, inArray } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { clinicalRules, TTD_REMINDER } from "../config/clinical-rules";
import { today } from "../lib/date";
import * as s from "../lib/db/schema";
import { addDays, daysBetween, fullYears, gestationalAge } from "../lib/domain/age";
import { assessMeasurement } from "../lib/domain/assess";
import type { EwsVisit } from "../lib/domain/ews";
import { evaluatePrenatal } from "../lib/domain/prenatal";
import { getTable, lookupLms, type Sex } from "../lib/domain/who-tables";
import { CALC_VERSION, sdValue } from "../lib/domain/zscore";

function env(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`${name} belum diatur di .env.local.`);
  return value;
}

const uuid = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
const POSYANDU_ID = uuid(1);

const ACCOUNTS = [
  { key: "admin", email: "admin@example.com", name: "Admin Contoh", role: "admin", track: null },
  { key: "kader", email: "kader@example.com", name: "Bu Rina", role: "kader", track: null },
  { key: "bidan", email: "bidan@example.com", name: "Bu Wati", role: "bidan", track: null },
  { key: "faskes", email: "faskes@example.com", name: "Pengelola Melati", role: "faskes", track: null },
  { key: "lestari", email: "ibu.balita@example.com", name: "Ibu Lestari", role: "ibu", track: "balita" },
  { key: "sari", email: "ibu.hamil@example.com", name: "Ibu Sari", role: "ibu", track: "hamil" },
] as const;
type AccountKey = (typeof ACCOUNTS)[number]["key"];

type Visit = { daysAgo: number } & (
  | { weightKg: number; lengthHeightCm: number }
  /** Target z-score; berat dan panjang dihitung dari tabel WHO. */
  | { lhfa: number; wflh: number }
);

const CHILDREN: {
  id: string;
  name: string;
  sex: Sex;
  months: number;
  mother: string;
  motherKey?: AccountKey;
  visits: Visit[];
}[] = [
  {
    id: uuid(11),
    name: "Aisyah Putri",
    sex: "P",
    months: 9,
    mother: "Ibu Lestari",
    motherKey: "lestari",
    visits: [
      { daysAgo: 84, lhfa: -0.6, wflh: 0.3 },
      { daysAgo: 56, lhfa: -0.7, wflh: 0.3 },
      { daysAgo: 28, lhfa: -0.8, wflh: 0.2 },
      { daysAgo: 0, lhfa: -0.8, wflh: 0.2 },
    ],
  },
  {
    id: uuid(12),
    name: "Bima Saputra",
    sex: "L",
    months: 14,
    mother: "Ibu Wulan",
    visits: [
      { daysAgo: 84, weightKg: 8.8, lengthHeightCm: 69.7 },
      { daysAgo: 56, weightKg: 9, lengthHeightCm: 70.5 },
      { daysAgo: 28, weightKg: 9, lengthHeightCm: 71.2 },
      { daysAgo: 0, weightKg: 9, lengthHeightCm: 72.1 },
    ],
  },
  {
    id: uuid(13),
    name: "Citra Ayu",
    sex: "P",
    months: 7,
    mother: "Ibu Ningsih",
    visits: [
      { daysAgo: 84, lhfa: -0.3, wflh: 0.1 },
      { daysAgo: 56, lhfa: -0.3, wflh: 0.2 },
      { daysAgo: 28, lhfa: -0.4, wflh: 0.2 },
    ],
  },
  {
    id: uuid(14),
    name: "Dimas Ramadhan",
    sex: "L",
    months: 22,
    mother: "Ibu Yanti",
    visits: [
      { daysAgo: 84, lhfa: -2.9, wflh: -1.8 },
      { daysAgo: 56, lhfa: -3, wflh: -1.9 },
      { daysAgo: 28, lhfa: -3.1, wflh: -2 },
      { daysAgo: 0, lhfa: -3.2, wflh: -2.2 },
    ],
  },
  {
    id: uuid(15),
    name: "Eka Nuraini",
    sex: "P",
    months: 18,
    mother: "Ibu Murni",
    visits: [
      { daysAgo: 84, lhfa: -1, wflh: 1.2 },
      { daysAgo: 56, lhfa: -1, wflh: 1.3 },
      { daysAgo: 28, lhfa: -1.1, wflh: 1.4 },
      { daysAgo: 0, lhfa: -1.1, wflh: 1.4 },
    ],
  },
  {
    id: uuid(16),
    name: "Fajar Maulana",
    sex: "L",
    months: 11,
    mother: "Ibu Tuti",
    visits: [
      { daysAgo: 84, lhfa: -0.9, wflh: -0.4 },
      { daysAgo: 56, lhfa: -0.9, wflh: -0.4 },
      { daysAgo: 28, lhfa: -1, wflh: -0.5 },
    ],
  },
];

function bodySize(visit: Visit, sex: Sex, ageDays: number) {
  if ("weightKg" in visit) return { weightKg: visit.weightKg, lengthHeightCm: visit.lengthHeightCm };
  const lhfa = lookupLms(getTable("lhfa", sex), ageDays);
  if (!lhfa) throw new Error(`Usia ${ageDays} hari di luar tabel WHO.`);
  const lengthHeightCm = Math.round(sdValue(lhfa, visit.lhfa) * 10) / 10;
  const wfl = lookupLms(getTable("wfl", sex), lengthHeightCm);
  if (!wfl) throw new Error(`Panjang ${lengthHeightCm} cm di luar tabel WHO.`);
  return { weightKg: Math.round(sdValue(wfl, visit.wflh) * 10) / 10, lengthHeightCm };
}

async function ensureUsers(admin: SupabaseClient, password: string): Promise<Record<AccountKey, string>> {
  const existing = new Map<string, string>();
  for (let page = 1; ; page++) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 200 });
    if (error) throw error;
    for (const user of data.users) if (user.email) existing.set(user.email, user.id);
    if (data.users.length < 200) break;
  }
  const ids = {} as Record<AccountKey, string>;
  for (const account of ACCOUNTS) {
    const attributes = { password, email_confirm: true, user_metadata: { full_name: account.name } };
    const id = existing.get(account.email);
    const { data, error } = id
      ? await admin.auth.admin.updateUserById(id, attributes)
      : await admin.auth.admin.createUser({ email: account.email, ...attributes });
    if (error) throw error;
    ids[account.key] = data.user.id;
  }
  return ids;
}

async function main() {
  const password = env("SEED_PASSWORD");
  if (password.length < 8) throw new Error("SEED_PASSWORD minimal 8 karakter.");
  const admin = createClient(env("NEXT_PUBLIC_SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"), {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const client = postgres(process.env.DIRECT_URL || env("DATABASE_URL"), { prepare: false, max: 1 });
  const date = today();
  try {
    const ids = await ensureUsers(admin, password);
    await drizzle(client).transaction(async (tx) => {
      const place = { name: "Posyandu Melati (contoh)", village: "Desa Contoh", puskesmas: "Puskesmas Contoh" };
      await tx
        .insert(s.posyandu)
        .values({ id: POSYANDU_ID, ...place })
        .onConflictDoUpdate({ target: s.posyandu.id, set: place });

      for (const a of ACCOUNTS) {
        const row = {
          role: a.role,
          fullName: a.name,
          onboardingTrack: a.track,
          posyanduId: a.role === "kader" || a.role === "bidan" || a.role === "faskes" ? POSYANDU_ID : null,
        };
        await tx
          .insert(s.profiles)
          .values({ id: ids[a.key], ...row })
          .onConflictDoUpdate({ target: s.profiles.id, set: row });
      }

      const childIds = CHILDREN.map((c) => c.id);
      await tx.update(s.pregnancies).set({ linkedChildId: null }).where(inArray(s.pregnancies.linkedChildId, childIds));
      await tx.delete(s.pregnancies).where(eq(s.pregnancies.motherProfileId, ids.sari));
      await tx.delete(s.children).where(inArray(s.children.id, childIds));

      for (const child of CHILDREN) {
        const birthDate = addDays(date, -Math.round(child.months * 30.4375 + 10));
        await tx.insert(s.children).values({
          id: child.id,
          name: child.name,
          sex: child.sex,
          birthDate,
          motherName: child.mother,
          motherProfileId: child.motherKey ? ids[child.motherKey] : null,
          posyanduId: POSYANDU_ID,
          createdBy: ids.kader,
        });
        const history: EwsVisit[] = [];
        for (const visit of child.visits) {
          const measuredOn = addDays(date, -visit.daysAgo);
          const size = bodySize(visit, child.sex, daysBetween(birthDate, measuredOn));
          const position = "recumbent" as const;
          const r = assessMeasurement({ sex: child.sex, birthDate, measuredOn, ...size, position, history });
          const [row] = await tx
            .insert(s.measurements)
            .values({
              childId: child.id,
              measuredOn,
              ageDays: r.ageDays,
              ...size,
              position,
              measuredBy: ids.kader,
              zLhfa: r.scores.lhfa.z,
              zWfa: r.scores.wfa.z,
              zWflh: r.scores.wflh.z,
              categories: r.categories,
              flags: r.flags,
              calcVersion: CALC_VERSION,
            })
            .returning({ id: s.measurements.id });
          if (r.alerts.length) {
            const past = visit.daysAgo > 0;
            await tx.insert(s.alerts).values(
              r.alerts.map((a) => ({
                ...a,
                childId: child.id,
                measurementId: row!.id,
                ...(past && {
                  status: "done" as const,
                  resolvedBy: ids.kader,
                  resolvedAt: new Date(`${measuredOn}T05:00:00Z`),
                  resolutionNote: "Konseling pemberian makan sudah diberikan (data contoh).",
                }),
              })),
            );
          }
          history.push({
            measuredOn,
            ageDays: r.ageDays,
            weightKg: size.weightKg,
            z: { lhfa: r.scores.lhfa.z, wfa: r.scores.wfa.z, wflh: r.scores.wflh.z },
          });
        }
      }

      await tx.insert(s.foodLogs).values(
        ["asi", "nasi", "ikan-kembung", "wortel"].map((foodKey) => ({
          childId: uuid(11),
          logDate: date,
          foodKey,
          createdBy: ids.lestari,
        })),
      );

      const lmpDate = addDays(date, -168);
      const motherBirthDate = addDays(date, -Math.round(19.5 * 365.25));
      const [pregnancy] = await tx
        .insert(s.pregnancies)
        .values({
          motherProfileId: ids.sari,
          motherName: "Ibu Sari",
          motherBirthDate,
          lmpDate,
          gravida: 1,
          posyanduId: POSYANDU_ID,
        })
        .returning({ id: s.pregnancies.id });
      const visitDate = addDays(date, -28);
      const vitals = { heightCm: 152, muacCm: 22.8, hbGdl: 10.4, intervalMonths: null };
      const risk = evaluatePrenatal({ ...vitals, gravida: 1, ageYears: fullYears(motherBirthDate, visitDate) });
      await tx.insert(s.ancVisits).values({
        pregnancyId: pregnancy!.id,
        visitDate,
        gestationalWeeks: gestationalAge(lmpDate, visitDate)!.weeks,
        maternalHeightCm: vitals.heightCm,
        muacCm: vitals.muacCm,
        hbGdl: vitals.hbGdl,
        intervalMonths: vitals.intervalMonths,
        riskFactors: risk,
        riskCount: risk.triggered.length,
        rulesVersion: clinicalRules.version,
        recordedBy: ids.bidan,
      });

      await tx.delete(s.reminders).where(eq(s.reminders.profileId, ids.sari));
      await tx.insert(s.reminders).values([
        { profileId: ids.sari, type: "ttd", label: TTD_REMINDER },
        { profileId: ids.sari, type: "anc", label: "Puskesmas Contoh", dueOn: addDays(date, 7) },
      ]);
      await tx
        .delete(s.lessonProgress)
        .where(inArray(s.lessonProgress.profileId, [ids.lestari, ids.sari]));
    });
    process.stdout.write(`Seed selesai: ${ACCOUNTS.length} akun, ${CHILDREN.length} anak, tanggal ${date}.\n`);
  } finally {
    await client.end();
  }
}

main().catch((error: unknown) => {
  process.stderr.write(`Seed gagal: ${error instanceof Error ? error.message : String(error)}\n`);
  process.exitCode = 1;
});
