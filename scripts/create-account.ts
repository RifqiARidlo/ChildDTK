/**
 * Buat akun yang langsung terkonfirmasi, tanpa email. Dijalankan lokal saja karena memakai SUPABASE_SERVICE_ROLE_KEY.
 *
 *   npm run akun:buat -- --email nama@contoh.id --nama "Bu Ani" --peran kader [--posyandu <uuid>]
 *
 * Kata sandi dibaca dari env AKUN_PASSWORD supaya tidak tersimpan di riwayat shell.
 */
import { createClient } from "@supabase/supabase-js";
import { asc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { parseArgs } from "node:util";
import { z } from "zod";
import { posyandu, profiles, ROLES } from "../lib/db/schema";

const schema = z.object({
  email: z.email("Email tidak valid.").trim().toLowerCase(),
  nama: z.string().trim().min(2, "Nama minimal 2 huruf.").max(100),
  peran: z.enum(ROLES, { error: `Peran harus salah satu dari: ${ROLES.join(", ")}.` }),
  posyandu: z.uuid("ID Posyandu tidak valid.").optional(),
  password: z.string().min(8, "AKUN_PASSWORD minimal 8 karakter.").max(72),
});

function env(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`${name} belum diatur di .env.local.`);
  return value;
}

async function main() {
  const { values } = parseArgs({
    options: { email: { type: "string" }, nama: { type: "string" }, peran: { type: "string" }, posyandu: { type: "string" } },
  });
  const parsed = schema.safeParse({ ...values, password: process.env.AKUN_PASSWORD ?? "" });
  if (!parsed.success) throw new Error(parsed.error.issues.map((i) => i.message).join(" "));
  const { email, nama, peran, password } = parsed.data;

  const client = postgres(process.env.DIRECT_URL || env("DATABASE_URL"), { prepare: false, max: 1 });
  try {
    const db = drizzle(client);
    let posyanduId: string | null = null;
    if (peran === "kader" || peran === "bidan" || peran === "faskes") {
      const places = await db.select().from(posyandu).orderBy(asc(posyandu.name));
      const chosen = parsed.data.posyandu ?? (places.length === 1 ? places[0]!.id : undefined);
      if (!chosen || !places.some((p) => p.id === chosen)) {
        const list = places.map((p) => `  ${p.id}  ${p.name}`).join("\n");
        throw new Error(`Kader/bidan/faskes wajib --posyandu. Pilihan:\n${list}`);
      }
      posyanduId = chosen;
    }

    const admin = createClient(env("NEXT_PUBLIC_SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"), {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data, error } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name: nama },
    });
    if (error) throw new Error(`Akun gagal dibuat: ${error.message}`);
    const row = { role: peran, fullName: nama, posyanduId };
    await db
      .insert(profiles)
      .values({ id: data.user.id, ...row })
      .onConflictDoUpdate({ target: profiles.id, set: row });
    process.stdout.write(`Akun ${email} (${peran}) dibuat dan sudah terkonfirmasi.\n`);
  } finally {
    await client.end();
  }
}

main().catch((error: unknown) => {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
  process.exit(1);
});
