import { cn } from "@/lib/utils";

interface QrPassCardProps {
  title: string;
  subtitle?: string;
  code?: string;
  status?: string;
  className?: string;
}

export const QrPassCard = ({
  title,
  subtitle,
  code,
  status,
  className = "",
}: QrPassCardProps) => {
  return (
    <div className={cn("rounded-xl border border-light-outline-variant bg-light-surface-bright p-5 shadow-sm", className)}>
      <div className="flex items-center justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h3 className="font-title text-title-md text-light-on-surface">{title}</h3>
          {subtitle ? <p className="font-body text-body-md text-light-on-surface-variant">{subtitle}</p> : null}
        </div>
        {status ? (
          <span
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-label text-label-md bg-brand-tint text-brand-deep"
            aria-hidden="true"
          >
            {status}
          </span>
        ) : null}
      </div>
      <div className="mt-4 flex h-40 items-center justify-center rounded-lg border border-light-outline-variant bg-light-surface-container-high">
        <span
          className="material-symbols-outlined text-5xl text-light-outline"
          aria-hidden="true"
        >
          qr_code_2
        </span>
      </div>
      {code ? (
        <p className="mt-3 font-mono text-mono-sm text-light-on-surface-variant">{code}</p>
      ) : null}
    </div>
  );
};

export default QrPassCard;
