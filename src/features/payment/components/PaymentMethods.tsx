export type CheckoutPaymentMethod = "qris" | "va" | "card";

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
    className={`flex cursor-pointer items-center justify-center rounded-lg border px-5 py-3 font-label text-label-lg transition-colors duration-state-change ease-state-change focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue ${
      selected
        ? "border-2 border-brand-blue bg-brand-tint/40 text-brand-deep"
        : "border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface hover:border-brand-blue hover:text-brand-deep"
    }`}
  >
    {label}
  </button>
);

export default PaymentMethods;
