"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { supabaseServer, supabaseStateless } from "@/lib/auth/server";
import { RECOVERY_COOKIE, siteUrl } from "@/lib/auth/site-url";
import { formValues, invalid, zName, type FormState } from "@/lib/form";

const credentials = {
  email: z.email("Tulis alamat email yang benar.").trim(),
  password: z.string().min(8, "Kata sandi minimal 8 karakter.").max(72, "Kata sandi terlalu panjang."),
};
const signInSchema = z.object(credentials);
const signUpSchema = z.object({ fullName: zName("Nama"), ...credentials });

const withoutPassword = (data: FormData) => {
  const values = formValues(data);
  delete values.password;
  return values;
};

export async function signIn(_prev: FormState, data: FormData): Promise<FormState> {
  const values = withoutPassword(data);
  const parsed = signInSchema.safeParse(formValues(data));
  if (!parsed.success) return invalid(parsed.error, values);
  const supabase = await supabaseServer();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) {
    const message =
      error.code === "email_not_confirmed"
        ? "Email belum dikonfirmasi. Buka tautan di email Anda dulu."
        : "Email atau kata sandi salah.";
    return { error: message, values };
  }
  redirect("/mulai");
}

export async function signUp(_prev: FormState, data: FormData): Promise<FormState> {
  const values = withoutPassword(data);
  const parsed = signUpSchema.safeParse(formValues(data));
  if (!parsed.success) return invalid(parsed.error, values);
  const { fullName, email, password } = parsed.data;
  const supabase = await supabaseServer();
  const { data: result, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { full_name: fullName } },
  });
  if (error) return { error: "Pendaftaran gagal. Coba email lain atau ulangi nanti.", values };
  if (!result.session) {
    return { success: "Pendaftaran diterima. Buka tautan di email Anda, lalu masuk.", values };
  }
  redirect("/mulai");
}

export async function signOut(): Promise<void> {
  const supabase = await supabaseServer();
  await supabase.auth.signOut();
  redirect("/masuk");
}

/* ---------- Kata sandi ---------- */

const zNewPassword = credentials.password;
const resetSchema = z.object({ email: credentials.email });
const newPasswordSchema = z
  .object({ password: zNewPassword, confirm: z.string() })
  .refine((v) => v.password === v.confirm, { message: "Kata sandi tidak sama.", path: ["confirm"] });
const changeSchema = z
  .object({ current: z.string().min(1, "Tulis kata sandi sekarang."), password: zNewPassword, confirm: z.string() })
  .refine((v) => v.password === v.confirm, { message: "Kata sandi tidak sama.", path: ["confirm"] })
  .refine((v) => v.password !== v.current, { message: "Pakai kata sandi yang berbeda.", path: ["password"] });

/** Kirim tautan atur ulang. Pesan selalu sama supaya tidak membocorkan email mana yang terdaftar. */
export async function requestPasswordReset(_prev: FormState, data: FormData): Promise<FormState> {
  const values = formValues(data);
  const parsed = resetSchema.safeParse(values);
  if (!parsed.success) return invalid(parsed.error, values);
  const { error } = await supabaseStateless().auth.resetPasswordForEmail(parsed.data.email, {
    redirectTo: `${await siteUrl()}/auth/pulih`,
  });
  if (error?.status === 429) return { error: "Terlalu banyak permintaan. Coba lagi beberapa menit lagi.", values };
  return {
    success: "Bila email ini terdaftar, tautan atur ulang kata sandi sudah dikirim. Periksa juga folder spam.",
    values,
  };
}

/** Setelah membuka tautan email: atur sandi baru tanpa sandi lama. */
export async function setNewPassword(_prev: FormState, data: FormData): Promise<FormState> {
  const jar = await cookies();
  if (!jar.get(RECOVERY_COOKIE)) return { error: "Tautan sudah kedaluwarsa. Minta tautan baru di halaman Lupa kata sandi." };
  const parsed = newPasswordSchema.safeParse(formValues(data));
  if (!parsed.success) return invalid(parsed.error, {});
  const supabase = await supabaseServer();
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) return { error: "Kata sandi belum bisa disimpan. Minta tautan baru lalu coba lagi." };
  jar.delete(RECOVERY_COOKIE);
  redirect("/mulai");
}

/** Pengguna yang sedang masuk mengganti sandi; sandi lama diperiksa dulu. */
export async function changePassword(_prev: FormState, data: FormData): Promise<FormState> {
  const parsed = changeSchema.safeParse(formValues(data));
  if (!parsed.success) return invalid(parsed.error, {});
  const supabase = await supabaseServer();
  const { data: auth } = await supabase.auth.getUser();
  const email = auth.user?.email;
  if (!email) redirect("/masuk");
  const check = await supabase.auth.signInWithPassword({ email, password: parsed.data.current });
  if (check.error) return { error: "Kata sandi sekarang salah.", fieldErrors: { current: "Kata sandi sekarang salah." } };
  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) return { error: "Kata sandi belum bisa disimpan. Coba lagi nanti." };
  return { success: "Kata sandi diganti. Pakai sandi baru saat masuk berikutnya." };
}
