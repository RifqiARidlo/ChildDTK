"use server";

import { and, eq, isNull } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireRole, STAFF_ROLES } from "@/lib/auth/require-role";
import { db } from "@/lib/db/client";
import { children, connectionRequests, pregnancies, profiles } from "@/lib/db/schema";
import { canDecideConnection } from "@/lib/domain/accounts";
import { formValues, zId, type FormState } from "@/lib/form";

const schema = z.object({ id: zId, decision: z.enum(["accept", "reject"], { error: "Pilih setujui atau tolak." }) });

/**
 * Kader/bidan/faskes Posyandu tujuan (atau admin) memutuskan permintaan ibu (D-033). Disetujui: akun ibu terhubung,
 * lalu anak dan kehamilan ibu yang belum punya Posyandu masuk ke Posyandu ini.
 */
export async function decideConnection(_prev: FormState, data: FormData): Promise<FormState> {
  const actor = await requireRole(STAFF_ROLES);
  const parsed = schema.safeParse(formValues(data));
  if (!parsed.success) return { error: "Permintaan tidak dikenali." };
  const [request] = await db().select().from(connectionRequests).where(eq(connectionRequests.id, parsed.data.id));
  if (!request || !canDecideConnection(actor, request.posyanduId)) return { error: "Permintaan di luar wewenang Anda." };
  if (request.status !== "pending") return { error: "Permintaan ini sudah diproses." };

  const decided = { decidedBy: actor.id, decidedAt: new Date() };
  if (parsed.data.decision === "reject") {
    await db().update(connectionRequests).set({ status: "rejected", ...decided }).where(eq(connectionRequests.id, request.id));
  } else {
    await db().transaction(async (tx) => {
      await tx.update(connectionRequests).set({ status: "accepted", ...decided }).where(eq(connectionRequests.id, request.id));
      await tx
        .update(profiles)
        .set({ posyanduId: request.posyanduId })
        .where(and(eq(profiles.id, request.motherProfileId), eq(profiles.role, "ibu")));
      await tx
        .update(children)
        .set({ posyanduId: request.posyanduId })
        .where(and(eq(children.motherProfileId, request.motherProfileId), isNull(children.posyanduId)));
      await tx
        .update(pregnancies)
        .set({ posyanduId: request.posyanduId })
        .where(and(eq(pregnancies.motherProfileId, request.motherProfileId), isNull(pregnancies.posyanduId)));
    });
  }
  revalidatePath("/kader", "layout");
  return { success: parsed.data.decision === "accept" ? "Disetujui. Anak ibu ini sekarang ada di Daftar anak." : "Ditolak." };
}
