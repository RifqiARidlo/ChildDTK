"use server";

import { createClient } from "@supabase/supabase-js";
import { eq } from "drizzle-orm";
import { authUsers } from "drizzle-orm/supabase";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { MANAGER_ROLES, requireRole } from "@/lib/auth/require-role";
import { supabaseEnv, supabaseStateless } from "@/lib/auth/server";
import { siteUrl } from "@/lib/auth/site-url";
import { db } from "@/lib/db/client";
import { posyandu, profiles, ROLES } from "@/lib/db/schema";
import { assignableRoles, canManage, canSendReset, needsPosyandu, posyanduFor } from "@/lib/domain/accounts";
import { formValues, invalid, zName, type FormState } from "@/lib/form";

const zRole = z.enum(ROLES, { error: "Pilih peran." });
const zPosyandu = z.union([z.literal(""), z.uuid("Pilih Posyandu.")]).default("");

const createSchema = z.object({
  fullName: zName("Nama"),
  email: z.email("Tulis alamat email yang benar.").trim().toLowerCase(),
  password: z.string().min(8, "Kata sandi minimal 8 karakter.").max(72, "Kata sandi terlalu panjang."),
  role: zRole,
  posyanduId: zPosyandu,
});

const updateSchema = z.object({ id: z.uuid("Akun tidak ditemukan."), role: zRole, posyanduId: zPosyandu });

type Manager = Awaited<ReturnType<typeof requireRole>>;
type RoleValue = z.infer<typeof zRole>;

/** Kader, bidan, dan faskes wajib punya Posyandu yang ada; ibu dan admin tanpa Posyandu. */
async function checkPosyandu(actor: Manager, role: RoleValue, chosen: string): Promise<string | null | false> {
  if (!needsPosyandu(role)) return null;
  const posyanduId = posyanduFor(actor, role, chosen);
  if (!posyanduId) return false;
  const [row] = await db().select({ id: posyandu.id }).from(posyandu).where(eq(posyandu.id, posyanduId));
  return row ? row.id : false;
}

const NO_POSYANDU = "Kader, bidan, dan akun faskes wajib terhubung ke satu Posyandu.";
const NOT_ALLOWED = "Anda tidak berwenang memberi peran ini.";

export async function createAccount(_prev: FormState, data: FormData): Promise<FormState> {
  const actor = await requireRole(MANAGER_ROLES);
  const values = formValues(data);
  delete values.password;
  const parsed = createSchema.safeParse(formValues(data));
  if (!parsed.success) return invalid(parsed.error, values);
  const { fullName, email, password, role } = parsed.data;
  if (!assignableRoles(actor).includes(role)) return { error: NOT_ALLOWED, values };
  const posyanduId = await checkPosyandu(actor, role, parsed.data.posyanduId);
  if (posyanduId === false) {
    return { error: NO_POSYANDU, fieldErrors: { posyanduId: "Pilih Posyandu." }, values };
  }

  // Klien terpisah tanpa cookie: pendaftaran ini tidak mengganti sesi admin. Kunci service role tidak dipakai.
  const { url, key } = supabaseEnv();
  const auth = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } }).auth;
  const { data: result, error } = await auth.signUp({ email, password, options: { data: { full_name: fullName } } });
  if (error) {
    const message =
      error.code === "over_email_send_rate_limit"
        ? "Batas kirim email konfirmasi tercapai. Coba lagi sejam lagi, atau buat akun lewat `npm run akun:buat`."
        : "Akun gagal dibuat. Periksa email dan kata sandi, lalu coba lagi.";
    return { error: message, values };
  }
  // Supabase menyamarkan email yang sudah terdaftar sebagai user tanpa identitas.
  if (!result.user || result.user.identities?.length === 0) {
    return { error: "Email ini sudah terdaftar. Ubah perannya di daftar akun di bawah.", values };
  }
  const row = { role, fullName, posyanduId };
  await db()
    .insert(profiles)
    .values({ id: result.user.id, ...row })
    .onConflictDoUpdate({ target: profiles.id, set: row });
  revalidatePath("/kader/akun");
  const next = result.session ? "Akun bisa langsung dipakai masuk." : "Minta pemilik akun membuka tautan di emailnya dulu.";
  return { success: `Akun ${email} dibuat. ${next}` };
}

/** Akun target + pengecekan wewenang pengelola (faskes hanya kader/bidan Posyandu-nya). */
async function managedTarget(actor: Manager, id: string) {
  const [target] = await db()
    .select({ role: profiles.role, posyanduId: profiles.posyanduId })
    .from(profiles)
    .where(eq(profiles.id, id));
  return target && canManage(actor, target) ? target : null;
}

export async function updateAccount(_prev: FormState, data: FormData): Promise<FormState> {
  const actor = await requireRole(MANAGER_ROLES);
  const values = formValues(data);
  const parsed = updateSchema.safeParse(values);
  if (!parsed.success) return invalid(parsed.error, values);
  const { id, role } = parsed.data;
  if (id === actor.id) return { error: "Peran akun Anda sendiri tidak bisa diubah di sini.", values };
  if (!(await managedTarget(actor, id))) return { error: "Akun ini di luar wewenang Anda.", values };
  if (!assignableRoles(actor).includes(role)) return { error: NOT_ALLOWED, values };
  const posyanduId = await checkPosyandu(actor, role, parsed.data.posyanduId);
  if (posyanduId === false) return { error: NO_POSYANDU, values };
  const updated = await db()
    .update(profiles)
    .set({ role, posyanduId })
    .where(eq(profiles.id, id))
    .returning({ id: profiles.id });
  if (updated.length === 0) return { error: "Akun tidak ditemukan.", values };
  revalidatePath("/kader/akun");
  return { success: "Tersimpan." };
}

/** Pengelola mengirim tautan atur ulang sandi ke email akun (tanpa kunci service role; sandi tidak pernah terlihat). */
export async function sendPasswordReset(_prev: FormState, data: FormData): Promise<FormState> {
  const actor = await requireRole(MANAGER_ROLES);
  const parsed = z.object({ id: z.uuid("Akun tidak ditemukan.") }).safeParse(formValues(data));
  if (!parsed.success) return { error: "Akun tidak ditemukan." };
  const [target] = await db()
    .select({ role: profiles.role, posyanduId: profiles.posyanduId })
    .from(profiles)
    .where(eq(profiles.id, parsed.data.id));
  if (!target || !canSendReset(actor, target)) return { error: "Akun ini di luar wewenang Anda." };
  const [row] = await db().select({ email: authUsers.email }).from(authUsers).where(eq(authUsers.id, parsed.data.id));
  if (!row?.email) return { error: "Akun ini tidak punya email." };
  const { error } = await supabaseStateless().auth.resetPasswordForEmail(row.email, {
    redirectTo: `${await siteUrl()}/auth/pulih`,
  });
  if (error?.status === 429) return { error: "Batas kirim email tercapai. Coba lagi nanti." };
  if (error) return { error: "Email belum bisa dikirim. Coba lagi nanti." };
  return { success: `Tautan atur ulang sandi dikirim ke ${row.email}.` };
}
