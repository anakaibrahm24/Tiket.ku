import { cn } from "@/lib/utiils";

export type SpinnerSize = "sm" | "md" | "lg";

interface SpinnerProps {
  size?: SpinnerSize;
  className?: string;
  label?: string;
}

const sizeClass: Record<SpinnerSize, string> = {
  sm: "h-4 w-4 border-2",
  md: "h-8 w-8 border-4",
  lg: "h-12 w-12 border-[5px]",
};

export const Spinner = ({
  size = "md",
  className,
  label = "Memuat",
}: SpinnerProps) => (
  <span
    role="status"
    aria-label={label}
    className={cn(
      "inline-block animate-spin rounded-full border-solid border-brand-blue/20 border-t-brand-blue motion-reduce:animate-none",
      sizeClass[size],
      className,
    )}
  />
);

export default Spinner;
