import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { checkoutSchema, type CheckoutSchema } from "../schema/checkoutSchema";

export const useCheckoutForm = () =>
  useForm<CheckoutSchema>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      paymentMethod: "qris",
      qty: 1,
      gender: "Laki-laki",
    },
  });
