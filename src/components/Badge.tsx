import { cn } from "@/lib/utils";

interface BadgeProps {
  children: React.ReactNode;
  variant?: "brand" | "sky" | "neutral" | "outline" | "dark" | "status";
  className?: string;
}

export const Badge = ({ children, variant = "neutral", className = "" }: BadgeProps) => {
  const variants: Record<string, string> = {
    brand: "bg-brand-blue text-light-on-primary",
    sky: "bg-brand-sky text-light-on-surface",
    neutral: "bg-light-surface-container-high text-light-on-surface-variant",
    outline: "border border-light-outline-variant text-light-on-surface bg-transparent",
    dark: "bg-light-inverse-surface text-light-inverse-on-surface",
    status: "bg-brand-tint text-brand-deep",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-label text-label-md",
        variants[variant],
        className
      )}
    >
      {children}
    </span>
  );
};

export default Badge;
