"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { supabaseServer } from "@/lib/auth/server";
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
  redirect("/");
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
  redirect("/");
}

export async function signOut(): Promise<void> {
  const supabase = await supabaseServer();
  await supabase.auth.signOut();
  redirect("/masuk");
}
