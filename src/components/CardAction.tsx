import { cn } from "@/lib/utils";
import { Button } from "./Button";
import { StatusBadge } from "./StatusBadge";
import { ReactNode } from "react";

interface CardActionProps {
  media?: ReactNode;
  category?: string;
  status?: "available" | "low" | "sold-out" | "pending" | "success" | "error";
  date?: string;
  title: string;
  location?: string;
  price?: string;
  actionLabel?: string;
  onAction?: () => void;
  disabled?: boolean;
  className?: string;
}

export const CardAction = ({
  media,
  category,
  status,
  date,
  title,
  location,
  price,
  actionLabel = "Pilih Kursi",
  onAction,
  disabled = false,
  className = "",
}: CardActionProps) => {
  return (
    <article
      className={cn(
        "flex flex-col justify-between overflow-hidden rounded-xl border border-light-outline-variant bg-light-surface-bright shadow-sm transition-colors duration-150 ease-out motion-reduce:transition-none",
        disabled ? "opacity-80" : "hover:border-brand-blue",
        className
      )}
    >
      <div className="relative aspect-[16/10] overflow-hidden bg-light-surface-container-high">
        {media ?? (
          <div
            aria-hidden="true"
            className="flex h-full w-full items-center justify-center bg-light-surface-container-high"
          >
            <span className="material-symbols-outlined text-4xl text-light-outline">image</span>
          </div>
        )}
        {category ? (
          <span className="absolute left-3 top-3 rounded-full bg-light-inverse-surface px-3 py-1 font-label text-label-md text-light-inverse-on-surface">
            {category}
          </span>
        ) : null}
        {status ? (
          <StatusBadge variant={status} size="sm" className="absolute right-3 top-3" />
        ) : null}
      </div>
      <div className="flex flex-col gap-2 p-5">
        {date ? (
          <p className="font-label text-label-md text-brand-deep tabular-nums">
            {date}
          </p>
        ) : null}
        <h3 className="font-title text-title-md text-light-on-surface">{title}</h3>
        {location ? (
          <p className="flex items-center gap-1.5 font-body text-body-md text-light-on-surface-variant">
            <span
              className="material-symbols-outlined text-body-lg text-light-outline"
              aria-hidden="true"
            >
              location_on
            </span>
            {location}
          </p>
        ) : null}
      </div>
      {price || actionLabel ? (
        <div className="flex items-center justify-between gap-3 border-t border-light-outline-variant px-5 py-4">
          {price ? (
            <div className="flex flex-col">
              <span className="font-label text-label-md text-light-outline">
                Mulai dari
              </span>
              <span className="font-mono text-mono-md text-light-on-surface tabular-nums">
                {price}
              </span>
            </div>
          ) : null}
          <Button
            type="button"
            label={actionLabel}
            variant={disabled ? "secondary" : "primary"}
            size="sm"
            onClick={onAction}
            disabled={disabled}
          />
        </div>
      ) : null}
    </article>
  );
};

export default CardAction;
