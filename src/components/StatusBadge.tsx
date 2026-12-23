import { cn } from "@/lib/utils";

export type StatusBadgeVariant =
  | "available"
  | "low"
  | "sold-out"
  | "pending"
  | "success"
  | "error";

export type StatusBadgeSize = "sm" | "md";

interface StatusBadgeProps {
  variant: StatusBadgeVariant;
  children?: React.ReactNode;
  size?: StatusBadgeSize;
  className?: string;
}

export const StatusBadge = ({
  variant,
  children,
  size = "md",
  className = "",
}: StatusBadgeProps) => {
  const statusConfig: Record<
    StatusBadgeVariant,
    { bg: string; text: string; dot: string; defaultLabel: string }
  > = {
    available: {
      bg: "bg-light-surface-container-high",
      text: "text-light-on-surface-variant",
      dot: "bg-success",
      defaultLabel: "Tersedia",
    },
    low: {
      bg: "bg-brand-tint",
      text: "text-brand-deep",
      dot: "bg-warning",
      defaultLabel: "Hampir Habis",
    },
    "sold-out": {
      bg: "bg-danger/10",
      text: "text-danger",
      dot: "bg-danger",
      defaultLabel: "Habis",
    },
    pending: {
      bg: "bg-brand-tint",
      text: "text-brand-deep",
      dot: "bg-brand-blue",
      defaultLabel: "Menunggu Bayar",
    },
    success: {
      bg: "bg-success/10",
      text: "text-success",
      dot: "bg-success",
      defaultLabel: "Selesai",
    },
    error: {
      bg: "bg-danger/10",
      text: "text-danger",
      dot: "bg-danger",
      defaultLabel: "Dibatalkan",
    },
  };

  const config = statusConfig[variant];
  const sizeClass = size === "sm" ? "px-2.5 py-1 text-label-sm" : "px-3 py-1.5 text-label-md";

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full font-label",
        config.bg,
        config.text,
        sizeClass,
        className
      )}
    >
      <span
        className={cn(
          "h-2 w-2 rounded-full",
          config.dot,
          size === "sm" && "h-1.5 w-1.5"
        )}
        aria-hidden="true"
      />
      {children ?? config.defaultLabel}
    </span>
  );
};

export default StatusBadge;