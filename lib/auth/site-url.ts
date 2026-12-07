import "server-only";
import { headers } from "next/headers";

/** Alamat situs dari header permintaan (Vercel mengisi x-forwarded-*). Supabase tetap memeriksa daftar Redirect URLs. */
export async function siteUrl(): Promise<string> {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
  const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

/** Cookie penanda "baru membuka tautan atur ulang sandi" (10 menit), syarat halaman /sandi-baru. */
export const RECOVERY_COOKIE = "st_atur_sandi";
