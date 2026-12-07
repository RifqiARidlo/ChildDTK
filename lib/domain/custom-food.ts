import type { FoodGroupId } from "@/lib/domain/mdd";

/**
 * Makanan yang tidak ada di daftar bahan: ibu menulis namanya dan memilih kelompok pangannya sendiri.
 * Disimpan di kolom `food_logs.food_key` sebagai `custom:<kelompok>:<nama>`, tanpa tabel baru.
 */
export const CUSTOM_PREFIX = "custom:";
/** ASI (kelompok 1) tidak bisa ditambah sendiri; sudah ada di daftar. */
export const CUSTOM_GROUPS: readonly FoodGroupId[] = [2, 3, 4, 5, 6, 7, 8];
/** Kelompok susu, daging/ikan, dan telur dihitung sebagai pangan hewani (sama dengan data bahan). */
const ANIMAL_GROUPS: readonly FoodGroupId[] = [4, 5, 6];
export const CUSTOM_NAME_MAX = 40;
const NAME_PATTERN = /^[\p{L}\p{N} .,'()/-]+$/u;

export type CustomFood = { key: string; name: string; group: FoodGroupId; animalSource: boolean; custom: true };

/** Merapikan nama; null bila kosong, terlalu panjang, atau berisi karakter tidak wajar. */
export function cleanFoodName(raw: string): string | null {
  const name = raw.replace(/\s+/g, " ").trim();
  if (name.length < 2 || name.length > CUSTOM_NAME_MAX || !NAME_PATTERN.test(name)) return null;
  return name;
}

export function customFoodKey(group: FoodGroupId, rawName: string): string | null {
  const name = cleanFoodName(rawName);
  if (!name || !CUSTOM_GROUPS.includes(group)) return null;
  return `${CUSTOM_PREFIX}${group}:${name}`;
}

export function parseCustomFood(key: string): CustomFood | null {
  if (!key.startsWith(CUSTOM_PREFIX)) return null;
  const rest = key.slice(CUSTOM_PREFIX.length);
  const sep = rest.indexOf(":");
  if (sep < 1) return null;
  const group = Number(rest.slice(0, sep)) as FoodGroupId;
  const name = cleanFoodName(rest.slice(sep + 1));
  if (!name || !CUSTOM_GROUPS.includes(group) || rest.slice(sep + 1) !== name) return null;
  return { key, name, group, animalSource: ANIMAL_GROUPS.includes(group), custom: true };
}
