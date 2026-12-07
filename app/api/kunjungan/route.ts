import { and, eq, sql } from "drizzle-orm";
import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getProfile } from "@/lib/auth/require-role";
import { db } from "@/lib/db/client";
import { pageViews } from "@/lib/db/schema";
import { MAX_VIEW_MS, normalizePath } from "@/lib/domain/activity";

const beaconSchema = z.object({
  viewId: z.uuid(),
  visitorId: z.uuid(),
  sessionId: z.uuid(),
  path: z.string().max(500),
  ms: z.number().int().min(0).max(MAX_VIEW_MS),
});

/**
 * Detak kunjungan dari ActivityTracker (sendBeacon). Peran dan akun dibaca dari sesi di server,
 * bukan dari klien. Pengunjung dihitung lewat ID acak per perangkat (localStorage), tanpa data pribadi.
 */
export async function POST(request: NextRequest) {
  // Dev memakai database yang sama dengan produksi; jangan mengotori log kecuali diminta.
  if (process.env.NODE_ENV !== "production" && process.env.ACTIVITY_DEV !== "1") {
    return new NextResponse(null, { status: 204 });
  }
  let body: unknown;
  try {
    body = JSON.parse(await request.text());
  } catch {
    return NextResponse.json({ error: "Format tidak dikenal." }, { status: 400 });
  }
  const parsed = beaconSchema.safeParse(body);
  const path = parsed.success ? normalizePath(parsed.data.path) : null;
  if (!parsed.success || !path) return NextResponse.json({ error: "Data kunjungan tidak sah." }, { status: 400 });

  const profile = await getProfile();
  const { viewId, visitorId, sessionId, ms } = parsed.data;

  await db()
    .insert(pageViews)
    .values({
      id: viewId,
      visitorId,
      sessionId,
      profileId: profile?.id ?? null,
      role: profile?.role ?? null,
      path,
      durationMs: ms,
    })
    .onConflictDoUpdate({
      target: pageViews.id,
      set: { durationMs: sql`greatest(${pageViews.durationMs}, excluded.duration_ms)` },
      // Hanya pemilik tampilan (tab dan perangkat yang sama) yang boleh memperbarui durasinya.
      setWhere: and(eq(pageViews.sessionId, sessionId), eq(pageViews.visitorId, visitorId)),
    });

  return new NextResponse(null, { status: 204 });
}
