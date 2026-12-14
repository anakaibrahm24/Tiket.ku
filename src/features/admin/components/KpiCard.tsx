interface KpiCardProps {
  label: string;
  value: string;
  variant?: "default" | "brand";
}

export const KpiCard = ({ label, value, variant = "default" }: KpiCardProps) => (
  <div className="bg-light-surface-container-lowest border border-admin-outline rounded-xl p-5 flex flex-col gap-1 shadow-sm">
    <span className="font-label text-label-md text-light-on-surface-variant">{label}</span>
    <span
      className={
        variant === "brand"
          ? "font-headline text-headline-md text-brand-deep tabular-nums"
          : "font-headline text-headline-md text-admin-on-surface tabular-nums"
      }
    >
      {value}
    </span>
  </div>
);

export default KpiCard;