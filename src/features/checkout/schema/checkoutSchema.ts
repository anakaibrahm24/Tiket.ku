import { z } from "zod";

export const checkoutSchema = z
  .object({
    fullName: z.string().min(3, { message: "Nama lengkap minimal 3 karakter." }),
    identityNumber: z.string().regex(/^\d{16}$/, { message: "NIK harus 16 angka." }),
    email: z.string().email({ message: "Email tidak valid." }),
    gender: z.enum(["Laki-laki", "Perempuan"]),
    qty: z.coerce.number().int().min(1, { message: "Jumlah tiket minimal 1." }),
    paymentMethod: z.enum(["qris", "va", "card", "bank"]),
    cardNumber: z.string().optional(),
    cardExpiry: z.string().optional(),
    cardCvv: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.paymentMethod !== "card") return;

    if (!/^\d{16}$/.test(data.cardNumber ?? "")) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["cardNumber"],
        message: "Nomor kartu harus 16 angka.",
      });
    }

    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(data.cardExpiry ?? "")) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["cardExpiry"],
        message: "Masa berlaku harus BB/TT.",
      });
    }

    if (!/^\d{3,4}$/.test(data.cardCvv ?? "")) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["cardCvv"],
        message: "CVV harus 3 atau 4 angka.",
      });
    }
  });

export type CheckoutSchema = z.infer<typeof checkoutSchema>;
