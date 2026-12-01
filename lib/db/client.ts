import "server-only";
import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

type Db = PostgresJsDatabase<typeof schema>;

const globalStore = globalThis as unknown as { __db?: Db };

/** Koneksi dibuat saat pertama dipakai supaya build tidak butuh DATABASE_URL. */
export function db(): Db {
  if (!globalStore.__db) {
    const url = process.env.DATABASE_URL;
    if (!url) throw new Error("DATABASE_URL belum diatur. Lihat .env.example.");
    // Transaction pooler Supabase tidak mendukung prepared statement.
    globalStore.__db = drizzle(postgres(url, { prepare: false, max: 5 }), { schema });
  }
  return globalStore.__db;
}
