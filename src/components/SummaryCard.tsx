import { cn } from "@/lib/utils";
import { Button } from "./Button";
import { ReactNode } from "react";

interface SummaryCardProps {
  title?: string;
  children: ReactNode;
  totalLabel?: string;
  totalValue?: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export const SummaryCard = ({
  title = "Ringkasan",
  children,
  totalLabel = "Total",
  totalValue,
  actionLabel,
  onAction,
  className = "",
}: SummaryCardProps) => {
  return (
    <div className={cn("rounded-xl border border-light-outline-variant bg-light-surface-bright p-5 shadow-sm", className)}>
      <h3 className="font-title text-title-lg text-light-on-surface">{title}</h3>
      <div className="mt-4 flex flex-col gap-3">{children}</div>
      {totalValue ? (
        <div className="mt-4 flex items-center justify-between border-t border-light-outline-variant pt-4">
          <span className="font-label text-label-lg text-light-on-surface-variant">{totalLabel}</span>
          <span className="font-mono text-mono-md text-light-on-surface">{totalValue}</span>
        </div>
      ) : null}
      {actionLabel ? (
        <Button type="button" label={actionLabel} variant="primary" className="mt-4 w-full" onClick={onAction} />
      ) : null}
    </div>
  );
};

export default SummaryCard;
