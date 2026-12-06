import { z } from "zod";
import type { FoodGroupId } from "@/lib/domain/mdd";

const slug = z.string().regex(/^[a-z0-9-]+$/);
const source = z.string().trim().min(1, "Sumber wajib diisi.");
const ageRange = z
  .tuple([z.number().int().min(0), z.number().int().max(60)])
  .refine(([min, max]) => min <= max, { message: "Rentang usia terbalik." });

export const lessonSchema = z.object({
  slug,
  draft: z.boolean().default(false),
  /** Jalur yang menampilkan materi ini (D-010). */
  tracks: z.array(z.enum(["balita", "hamil"])).min(1),
  /** Tahap jalur belajar: Pahami, Praktikkan, Pantau & jaga. */
  stage: z.enum(["pahami", "praktikkan", "pantau"]),
  order: z.number().int().positive(),
  title: z.string().min(1),
  /** Label pendek untuk jalur belajar, mis. "MP-ASI per usia". */
  shortTitle: z.string().min(1).max(24),
  ageMonths: ageRange.optional(),
  trimesters: z.array(z.union([z.literal(1), z.literal(2), z.literal(3)])).optional(),
  minutes: z.number().int().positive(),
  cards: z
    .array(
      z.object({
        title: z.string().min(1),
        body: z.string().min(1),
        table: z
          .object({
            columns: z.array(z.string()).min(2),
            rows: z.array(
              z.object({
                ageMonths: ageRange,
                cells: z.array(z.string()),
                /** Kalimat setelah "Anak Anda X bulan: ". */
                personal: z.string().min(1),
              }),
            ),
          })
          .refine((t) => t.rows.every((r) => r.cells.length === t.columns.length), {
            message: "Jumlah sel harus sama dengan jumlah kolom.",
          })
          .optional(),
        source,
      }),
    )
    .length(4, "Satu materi = 4 kartu."),
  quiz: z
    .array(
      z
        .object({
          q: z.string().min(1),
          /** `why` = penjelasan yang tampil untuk pilihan itu (D-012). */
          options: z
            .array(z.object({ text: z.string().min(1), why: z.string().min(1).optional() }))
            .min(2)
            .max(4),
          answer: z.number().int().min(0),
          explanation: z.string().min(1).optional(),
        })
        .refine((q) => q.answer < q.options.length, { message: "Indeks jawaban di luar pilihan." })
        .refine((q) => q.explanation !== undefined || q.options.every((o) => o.why), {
          message: "Setiap pilihan butuh penjelasan bila soal tidak punya penjelasan umum.",
        }),
    )
    .length(3, "Satu materi = 3 soal."),
});

export const foodItemSchema = z.object({
  key: slug,
  name: z.string().min(1),
  group: z
    .number()
    .int()
    .min(1)
    .max(8)
    .transform((n) => n as FoodGroupId),
  animalSource: z.boolean(),
  aliases: z.array(z.string()).default([]),
  /** Tampil langsung di layar Catat makan. */
  featured: z.boolean().default(false),
  /** Kode bahan di data/tkpi/tkpi-2017.csv; null bila TKPI 2017 tidak memuat bahan ini. */
  tkpiCode: z.string().nullable().default(null),
});

export const foodFileSchema = z.object({
  draft: z.boolean().default(false),
  source,
  items: z.array(foodItemSchema).min(1),
});

export const recipeSchema = z.object({
  slug,
  draft: z.boolean().default(false),
  title: z.string().min(1),
  ageMonths: ageRange,
  // null = sumber tidak mencantumkan waktu memasak.
  minutes: z.number().int().positive().nullable(),
  // null = sumber tidak menyebut jumlah porsi; nilai gizi berlaku per resep.
  portions: z.number().int().positive().nullable(),
  ingredients: z
    .array(
      z.object({
        foodKey: slug,
        // null = sumber tidak mencantumkan gram.
        grams: z.number().positive().nullable(),
        tkpiCode: z.string().nullable(),
        /** Takaran persis seperti tertulis di sumber. */
        text: z.string().min(1).optional(),
      }),
    )
    .min(1),
  /** Bahan di luar 8 kelompok pangan (minyak, kaldu, bumbu), ditulis seperti di sumber. */
  extras: z.array(z.string().min(1)).default([]),
  steps: z.array(z.string().min(1)).min(1),
  // DECISION O-07: null bila belum ada angka bersumber.
  nutrition: z
    .object({
      energyKcal: z.number().positive(),
      proteinG: z.number().nonnegative(),
      fatG: z.number().nonnegative().optional(),
      per: z.enum(["porsi", "resep"]),
      basis: z.enum(["buku", "tkpi"]),
    })
    .nullable(),
  note: z.string().min(1).optional(),
  source,
});

/** Daftar dokumen sumber untuk halaman Sumber pedoman. `url` null bila belum ada salinan resmi yang bisa ditautkan. */
export const sourceDocSchema = z.object({
  title: z.string().min(1),
  publisher: z.string().min(1),
  year: z.number().int().min(1990).max(2100),
  usedFor: z.string().min(1),
  url: z.url().nullable(),
});

export const tipSchema = z.object({ draft: z.boolean().default(false), text: z.string().min(1), source });

export type Lesson = z.infer<typeof lessonSchema>;
export type Track = Lesson["tracks"][number];
export type Stage = Lesson["stage"];
export type FoodItem = z.infer<typeof foodItemSchema>;
export type Recipe = z.infer<typeof recipeSchema>;
export type Tip = z.infer<typeof tipSchema>;
export type SourceDoc = z.infer<typeof sourceDocSchema>;
