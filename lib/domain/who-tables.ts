import { readFileSync } from "node:fs";
import path from "node:path";

export type Sex = "L" | "P";
export type TableName = "lhfa" | "wfa" | "wfl" | "wfh";
export type Lms = { L: number; M: number; S: number };
export type LmsTable = { min: number; max: number; step: number; rows: Lms[] };

const cache = new Map<string, LmsTable>();

export function parseTable(csv: string): LmsTable {
  const keys: number[] = [];
  const rows = csv
    .trim()
    .split(/\r?\n/)
    .slice(1)
    .map((line) => {
      const [x = NaN, L = NaN, M = NaN, S = NaN] = line.split(",").map(Number);
      if (![x, L, M, S].every(Number.isFinite)) throw new Error(`Baris tabel WHO rusak: ${line}`);
      keys.push(x);
      return { L, M, S };
    });
  const min = keys[0];
  const max = keys.at(-1);
  if (min === undefined || max === undefined || keys.length < 2) throw new Error("Tabel WHO kosong.");
  return { min, max, step: (max - min) / (keys.length - 1), rows };
}

export function getTable(name: TableName, sex: Sex): LmsTable {
  const id = `${name}-${sex === "L" ? "boys" : "girls"}`;
  let table = cache.get(id);
  if (!table) {
    table = parseTable(readFileSync(path.join(process.cwd(), "data", "who", "csv", `${id}.csv`), "utf8"));
    cache.set(id, table);
  }
  return table;
}

/** Interpolasi linear L, M, S antar baris. null bila x di luar rentang tabel. */
export function lookupLms(table: LmsTable, x: number): Lms | null {
  const eps = 1e-9;
  if (!Number.isFinite(x) || x < table.min - eps || x > table.max + eps) return null;
  const pos = Math.min(Math.max((x - table.min) / table.step, 0), table.rows.length - 1);
  const nearest = Math.round(pos);
  if (Math.abs(pos - nearest) < 1e-6) return table.rows[nearest] ?? null;
  const lo = table.rows[Math.floor(pos)];
  const hi = table.rows[Math.ceil(pos)];
  if (!lo || !hi) return null;
  const t = pos - Math.floor(pos);
  return { L: lo.L + (hi.L - lo.L) * t, M: lo.M + (hi.M - lo.M) * t, S: lo.S + (hi.S - lo.S) * t };
}
