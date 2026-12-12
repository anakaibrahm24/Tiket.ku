import { z } from "zod";

export const AdminCategoryInput = z.object({
  name: z.string().min(1, "Nama harus diisi"),
  price: z.number().int().positive("Harga harus positif"),
  quota: z.number().int().nonnegative("Kuota harus nol atau positif"),
}).strict();

export const AdminCategoryForm = AdminCategoryInput.extend({
  sold: z.number().int().default(0).optional(),
});

export const adminCategorySchema = AdminCategoryForm.safeParse;

export type AdminCategoryInput = z.infer<typeof AdminCategoryInput>;
export type AdminCategoryForm = z.infer<typeof AdminCategoryForm>;
