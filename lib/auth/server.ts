import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { createClient } from "@supabase/supabase-js";

export function supabaseEnv(): { url: string; key: string } {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) throw new Error("Env Supabase belum diatur. Lihat .env.example.");
  return { url, key };
}

export async function supabaseServer() {
  const store = await cookies();
  const { url, key } = supabaseEnv();
  return createServerClient(url, key, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (items) => {
        try {
          for (const { name, value, options } of items) store.set(name, value, options);
        } catch {
          // Server Component tidak boleh menulis cookie; proxy.ts yang menyegarkan sesi.
        }
      },
    },
  });
}

/**
 * Klien tanpa sesi dan tanpa PKCE, untuk mengirim email atur ulang sandi. Tautannya membawa token di fragmen URL
 * (dibaca /auth/pulih), jadi tetap jalan walau dibuka di browser/HP lain atau dikirim oleh admin.
 */
export function supabaseStateless() {
  const { url, key } = supabaseEnv();
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false, flowType: "implicit" },
  });
}
