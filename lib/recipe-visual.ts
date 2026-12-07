import { getFood } from "@/lib/content";
import type { Recipe } from "@/lib/content-schema";

export type RecipeIcon = "fish" | "shrimp" | "drumstick" | "beef" | "egg" | "bean" | "carrot" | "leaf" | "wheat";

/** Ikon bahan utama untuk kartu resep (pengganti foto). Pangan hewani didahulukan, sesuai urutan daftar resep. */
export function recipeIcon(recipe: Recipe): RecipeIcon {
  const keys = recipe.ingredients.map((i) => i.foodKey);
  const foods = keys.map((k) => getFood(k)).filter((f) => f !== undefined);
  const has = (pattern: RegExp) => keys.some((k) => pattern.test(k));
  if (has(/udang|rebon/)) return "shrimp";
  if (has(/ikan|lele|tuna|teri|kembung|nila|bandeng|patin/)) return "fish";
  if (has(/ayam|hati|unggas|bebek/)) return "drumstick";
  if (has(/daging|sapi|kambing/)) return "beef";
  if (foods.some((f) => f.group === 6)) return "egg";
  if (foods.some((f) => f.group === 5)) return "beef";
  if (foods.some((f) => f.group === 3)) return "bean";
  if (foods.some((f) => f.group === 7)) return "carrot";
  if (foods.some((f) => f.group === 8)) return "leaf";
  return "wheat";
}
