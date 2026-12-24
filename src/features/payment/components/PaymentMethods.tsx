import { cn } from "@/lib/utils";

export type CheckoutPaymentMethod = "qris" | "va" | "card" | "bank";

interface PaymentMethodsProps {
  label: string;
  value: CheckoutPaymentMethod;
  selected: boolean;
  onSelect: (value: CheckoutPaymentMethod) => void;
}

const PaymentMethods = ({ label, value, selected, onSelect }: PaymentMethodsProps) => (
  <button
    type="button"
    onClick={() => onSelect(value)}
    aria-pressed={selected}
    className={cn(
      "flex cursor-pointer items-center justify-center rounded-lg border px-5 py-3 font-label text-label-lg transition-colors duration-150 ease-out motion-reduce:transition-none",
      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-2 focus-visible:ring-offset-light-surface-container-lowest",
      selected
        ? "border-2 border-brand-blue bg-brand-tint/40 text-brand-deep"
        : "border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:border-brand-blue hover:text-brand-deep"
    )}
  >
    {label}
  </button>
);

export default PaymentMethods;
