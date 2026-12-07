"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireRole } from "@/lib/auth/require-role";
import { db } from "@/lib/db/client";
import { connectionRequests, posyandu, profiles } from "@/lib/db/schema";
import { formValues, invalid, zId, type FormState } from "@/lib/form";

const requestSchema = z.object({
  posyanduId: z.uuid("Pilih Posyandu."),
  note: z.string().trim().max(200, "Catatan maksimal 200 karakter.").optional().default(""),
});

/** Ibu meminta terhubung ke satu Posyandu (D-033). Hanya satu permintaan menunggu sekaligus. */
export async function requestConnection(_prev: FormState, data: FormData): Promise<FormState> {
  const mother = await requireRole(["ibu"]);
  const values = formValues(data);
  const parsed = requestSchema.safeParse(values);
  if (!parsed.success) return invalid(parsed.error, values);
  if (mother.posyanduId) return { error: "Akun Anda sudah terhubung ke Posyandu.", values };
  const [place] = await db().select({ id: posyandu.id }).from(posyandu).where(eq(posyandu.id, parsed.data.posyanduId));
  if (!place) return { error: "Posyandu tidak ditemukan.", fieldErrors: { posyanduId: "Pilih Posyandu." }, values };
  const [open] = await db()
    .select({ id: connectionRequests.id })
    .from(connectionRequests)
    .where(and(eq(connectionRequests.motherProfileId, mother.id), eq(connectionRequests.status, "pending")));
  if (open) return { error: "Masih ada permintaan yang menunggu. Batalkan dulu bila ingin memilih Posyandu lain.", values };
  await db()
    .insert(connectionRequests)
    .values({ motherProfileId: mother.id, posyanduId: place.id, note: parsed.data.note || null });
  revalidatePath("/ibu/profil");
  return { success: "Permintaan terkirim. Kader atau bidan Posyandu akan menyetujuinya." };
}

export async function cancelConnection(_prev: FormState, data: FormData): Promise<FormState> {
  const mother = await requireRole(["ibu"]);
  const parsed = z.object({ id: zId }).safeParse(formValues(data));
  if (!parsed.success) return { error: "Permintaan tidak ditemukan." };
  const done = await db()
    .update(connectionRequests)
    .set({ status: "cancelled", decidedAt: new Date() })
    .where(
      and(
        eq(connectionRequests.id, parsed.data.id),
        eq(connectionRequests.motherProfileId, mother.id),
        eq(connectionRequests.status, "pending"),
      ),
    )
    .returning({ id: connectionRequests.id });
  if (done.length === 0) return { error: "Permintaan sudah diproses." };
  revalidatePath("/ibu/profil");
  return { success: "Permintaan dibatalkan." };
}

/** Lepas dari Posyandu: akun ibu kembali mandiri. Data anak yang sudah dicatat Posyandu tetap tersimpan di sana. */
export async function leavePosyandu(): Promise<FormState> {
  const mother = await requireRole(["ibu"]);
  await db().update(profiles).set({ posyanduId: null }).where(eq(profiles.id, mother.id));
  revalidatePath("/ibu/profil");
  return { success: "Akun Anda tidak lagi terhubung ke Posyandu." };
}
