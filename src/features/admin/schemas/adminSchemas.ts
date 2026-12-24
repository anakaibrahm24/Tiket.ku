import { z } from "zod";

export const adminEventSchema = z.object({
  type: z.enum(["football", "concert"]),
  title: z.string().min(1, "Judul wajib diisi"),
  subtitle: z.string().default(""),
  eventDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal salah"),
  eventTime: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Format waktu salah"),
  timeZone: z.string().default("WIB"),
  venue: z.string().min(1, "Venue wajib diisi"),
  description: z.string().default(""),
  imageUrl: z.string().or(z.literal("")),
});

export type AdminEventInput = z.infer<typeof adminEventSchema>;

export const AdminCategoryInput = z.object({
  name: z.string().min(1, "Nama harus diisi"),
  gate: z.string().min(1, "Gate harus diisi"),
  price: z.number().int().positive("Harga harus positif"),
  quota: z.number().int().nonnegative("Kuota harus nol atau positif"),
  remaining: z.number().int().nonnegative("Sisa kuota harus nol atau positif"),
}).strict();

export const AdminCategoryForm = AdminCategoryInput.extend({
  sold: z.number().int().default(0).optional(),
}).refine(
  data => data.sold === undefined || data.sold <= data.quota,
  { message: "Kuota sold tidak boleh melebihi kuota", path: ["sold"] }
);

export const adminCategorySchema = AdminCategoryForm;

export type AdminCategoryInput = z.infer<typeof AdminCategoryInput>;
export type AdminCategoryForm = z.infer<typeof AdminCategoryForm>;
