import { cn } from "@/lib/utils";

export const SkipLink = () => {
  return (
    <a
      href="#main"
      className={cn(
        "sr-only focus:not-sr-only focus:absolute focus:z-50 focus:top-4 focus:left-4",
        "inline-flex items-center gap-1.5 rounded-lg bg-brand-blue px-4 py-2",
        "font-label text-label-md text-light-on-primary",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
      )}
    >
      <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
        skip_next
      </span>
      Lewati ke konten utama
    </a>
  );
};

export default SkipLink;