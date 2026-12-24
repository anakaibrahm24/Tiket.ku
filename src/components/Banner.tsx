import { cn } from "@/lib/utils";
import { ReactNode } from "react";

interface BannerProps {
  title: string;
  description?: string;
  code?: string;
  icon?: string;
  className?: string;
  children?: ReactNode;
}

export const Banner = ({
  title,
  description,
  code,
  icon = "verified",
  className = "",
  children,
}: BannerProps) => {
  return (
    <div
      className={cn(
        "flex items-start gap-4 rounded-xl border border-light-outline-variant bg-light-surface-container-low p-5 transition-colors duration-150 ease-out motion-reduce:transition-none",
        className
      )}
    >
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-tint text-brand-deep">
        <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
          {icon}
        </span>
      </div>
      <div className="flex flex-col gap-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-title text-title-md text-light-on-surface">{title}</h3>
          {code ? (
            <span className="rounded-full border border-light-outline-variant bg-light-surface-container-high px-2.5 py-0.5 font-mono text-mono-sm text-light-on-surface-variant">
              {code}
            </span>
          ) : null}
        </div>
        {description ? (
          <p className="font-body text-body-md text-light-on-surface-variant">{description}</p>
        ) : null}
        {children}
      </div>
    </div>
  );
};

export default Banner;
