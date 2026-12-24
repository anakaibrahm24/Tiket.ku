export type PaymentMethod = "qris" | "va" | "card" | "bank";

export const allowedPaymentMethods: readonly PaymentMethod[] = ["qris", "va", "card", "bank"] as const;

export const isValidPaymentMethod = (method: string): method is PaymentMethod =>
  allowedPaymentMethods.includes(method as PaymentMethod);