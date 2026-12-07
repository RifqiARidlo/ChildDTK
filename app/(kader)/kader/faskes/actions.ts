"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireRole } from "@/lib/auth/require-role";
import { db } from "@/lib/db/client";
import { posyandu } from "@/lib/db/schema";
import { formValues, invalid, zName, type FormState } from "@/lib/form";

const schema = z.object({ name: zName("Nama Posyandu/faskes"), village: zName("Desa/kelurahan"), puskesmas: zName("Puskesmas") });

/** Admin pusat menambah Posyandu/faskes baru (D-033). Akun faskes-nya dibuat di Kelola akun. */
export async function createPosyandu(_prev: FormState, data: FormData): Promise<FormState> {
  await requireRole(["admin"]);
  const values = formValues(data);
  const parsed = schema.safeParse(values);
  if (!parsed.success) return invalid(parsed.error, values);
  await db().insert(posyandu).values(parsed.data);
  revalidatePath("/kader", "layout");
  return { success: `${parsed.data.name} ditambahkan. Buat akun faskes, kader, dan bidan-nya di Kelola akun.` };
}
