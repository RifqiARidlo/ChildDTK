"use server";

import { and, eq, isNotNull } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { MANAGER_ROLES, requireRole } from "@/lib/auth/require-role";
import { db } from "@/lib/db/client";
import { getArchivedChild } from "@/lib/db/queries/admin";
import { children, pregnancies } from "@/lib/db/schema";
import { canRestoreChild } from "@/lib/domain/accounts";
import { confirmsName } from "@/lib/domain/archive";
import { formValues, invalid, zId, type FormState } from "@/lib/form";

const restoreSchema = z.object({ childId: zId });
const purgeSchema = z.object({ childId: zId, confirmName: z.string().max(200) });

function refresh() {
  revalidatePath("/kader", "layout");
  revalidatePath("/ibu", "layout");
}

export async function restoreChild(_prev: FormState, data: FormData): Promise<FormState> {
  const actor = await requireRole(MANAGER_ROLES);
  const parsed = restoreSchema.safeParse(formValues(data));
  if (!parsed.success) return { error: "Data anak tidak ditemukan." };
  const child = await getArchivedChild(parsed.data.childId);
  if (!child || !canRestoreChild(actor, child.posyanduId)) return { error: "Data anak tidak ditemukan di arsip." };
  await db()
    .update(children)
    .set({ archivedAt: null, archivedBy: null, archiveReason: null })
    .where(eq(children.id, child.id));
  refresh();
  return { success: `${child.name} dipulihkan ke daftar Posyandu.` };
}

/** Hapus permanen: pengukuran, peringatan, kuesioner, dan catatan makan ikut terhapus (ON DELETE CASCADE). */
export async function purgeChild(_prev: FormState, data: FormData): Promise<FormState> {
  await requireRole(["admin"]);
  const values = formValues(data);
  const parsed = purgeSchema.safeParse(values);
  if (!parsed.success) return invalid(parsed.error, values);
  const child = await getArchivedChild(parsed.data.childId);
  if (!child) return { error: "Data anak tidak ditemukan di arsip." };
  if (!confirmsName(parsed.data.confirmName, child.name)) {
    return { error: "Nama tidak cocok.", fieldErrors: { confirmName: `Ketik "${child.name}" untuk konfirmasi.` }, values };
  }
  await db().transaction(async (tx) => {
    // Kehamilan yang terhubung tetap ada; tautannya saja yang dilepas.
    await tx.update(pregnancies).set({ linkedChildId: null }).where(eq(pregnancies.linkedChildId, child.id));
    await tx.delete(children).where(and(eq(children.id, child.id), isNotNull(children.archivedAt)));
  });
  refresh();
  return { success: `Data ${child.name} dihapus permanen.` };
}
