import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import type { z } from "zod";
import {
  foodFileSchema,
  lessonSchema,
  recipeSchema,
  sourceDocSchema,
  tipSchema,
  type FoodItem,
  type Lesson,
  type Recipe,
  type SourceDoc,
  type Tip,
} from "./content-schema";

const root = () => path.join(process.cwd(), "content");

function read<T extends z.ZodType>(file: string, schema: T): z.output<T> {
  const parsed = schema.safeParse(JSON.parse(readFileSync(path.join(root(), file), "utf8")));
  if (!parsed.success) throw new Error(`content/${file}: ${parsed.error.message}`);
  return parsed.data;
}

function readDir<T extends z.ZodType>(dir: string, schema: T): z.output<T>[] {
  return readdirSync(path.join(root(), dir))
    .filter((f) => f.endsWith(".json"))
    .sort()
    .map((f) => read(`${dir}/${f}`, schema));
}

function once<T>(load: () => T): () => T {
  let value: T | undefined;
  return () => (value ??= load());
}

export const lessons = once((): Lesson[] => readDir("lessons", lessonSchema).sort((a, b) => a.order - b.order));
export const recipes = once((): Recipe[] => readDir("recipes", recipeSchema));
export const foodItems = once((): FoodItem[] => read("food-items.json", foodFileSchema).items);
export const tips = once((): Tip[] => read("tips.json", tipSchema.array().min(1)));
export const sourceDocs = once((): SourceDoc[] => read("sources.json", sourceDocSchema.array().min(1)));

export const getLesson = (slug: string) => lessons().find((l) => l.slug === slug);
export const getRecipe = (slug: string) => recipes().find((r) => r.slug === slug);
export const getFood = (key: string) => foodItems().find((f) => f.key === key);

export function recipeHasAnimal(recipe: Recipe): boolean {
  return recipe.ingredients.some((i) => getFood(i.foodKey)?.animalSource);
}
