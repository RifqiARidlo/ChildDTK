import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { supabaseServer } from "@/lib/auth/server";
import { RECOVERY_COOKIE } from "@/lib/auth/site-url";

const schema = z.object({
  accessToken: z.string().min(20).max(4000),
  refreshToken: z.string().min(5).max(500),
  type: z.string().max(40).nullable(),
});

/** Menjadikan token dari tautan email sebagai sesi cookie. Token divalidasi Supabase lewat setSession. */
export async function POST(request: NextRequest) {
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Tautan tidak sah." }, { status: 400 });
  const supabase = await supabaseServer();
  const { error } = await supabase.auth.setSession({
    access_token: parsed.data.accessToken,
    refresh_token: parsed.data.refreshToken,
  });
  if (error) return NextResponse.json({ error: "Tautan tidak berlaku." }, { status: 401 });
  const response = new NextResponse(null, { status: 204 });
  if (parsed.data.type === "recovery") {
    response.cookies.set(RECOVERY_COOKIE, "1", {
      httpOnly: true,
      sameSite: "lax",
      secure: request.nextUrl.protocol === "https:",
      maxAge: 10 * 60,
      path: "/",
    });
  }
  return response;
}
