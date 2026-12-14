import { EventWithCategories } from "@/features/events/types/event.types";

interface EventHeaderCardProps {
  event: EventWithCategories;
  onEdit: () => void;
  onDelete: () => void;
  showBackButton?: boolean;
  onBack?: () => void;
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getEventStatus(
  categories: EventWithCategories["categories"]
): "available" | "low" | "soldout" {
  if (categories.length === 0) return "available";
  if (categories.some((c) => c.remaining === 0)) return "soldout";
  if (categories.some((c) => c.remaining < 10)) return "low";
  return "available";
}

function getStatusLabel(status: "available" | "low" | "soldout"): string {
  switch (status) {
    case "available":
      return "Tersedia";
    case "low":
      return "Hampir Habis";
    case "soldout":
      return "Habis";
  }
}

interface StatItemProps {
  label: string;
  value: string | number;
  variant?: "brand";
}

function StatItem({ label, value, variant }: StatItemProps) {
  return (
    <div className="flex flex-col gap-1">
      <span className="font-label text-label-sm text-light-on-surface-variant">
        {label}
      </span>
      <span
        className={`text-3xl font-bold tabular-nums ${
          variant === "brand" ? "text-brand-blue" : "text-admin-on-surface"
        }`}
      >
        {typeof value === "number" ? value.toLocaleString("id-ID") : value}
      </span>
    </div>
  );
}

export function EventHeaderCard({ event, onEdit, onDelete, showBackButton, onBack }: EventHeaderCardProps) {
  const totalQuota = event.categories.reduce((sum, c) => sum + c.quota, 0);
  const remainingTickets = event.categories.reduce(
    (sum, c) => sum + c.quota - c.sold,
    0
  );

  const isFootball = event.type === "football";
  const status = getEventStatus(event.categories);

  return (
    <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6 shadow-md space-y-4">
      {/* Back button for mobile drawer context */}
      {showBackButton && onBack && (
        <button
          type="button"
          onClick={onBack}
          className="flex items-center gap-1.5 font-label text-label-md text-brand-blue hover:text-brand-deep transition-colors duration-state-change"
          aria-label="Kembali"
        >
          <span className="material-symbols-outlined text-lg">arrow_back</span>
          <span>Kembali</span>
        </button>
      )}

      {/* Image + Title + Badges */}
      <div className="flex items-start gap-4">
        <div
          className="w-20 h-14 rounded-lg bg-light-surface-container object-cover flex-shrink-0"
        >
          {event.imageUrl ? (
            <img
              src={event.imageUrl}
              alt={event.title}
              className="w-full h-full rounded-lg object-cover"
            />
          ) : (
            <span className="material-symbols-outlined text-light-on-surface-variant w-full h-full flex items-center justify-center text-3xl">
              image
            </span>
          )}
        </div>
        <div className="flex-1 min-w-0 flex flex-col gap-1">
          <h3 className="font-headline text-headline-md text-admin-on-surface truncate">
            {event.title}
          </h3>
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className={`px-2.5 py-1 rounded-full font-label text-label-md ${
                isFootball
                  ? "bg-brand-tint text-brand-deep"
                  : "bg-admin-surface text-admin-on-surface border border-admin-outline"
              }`}
            >
              {isFootball ? "Sepak Bola" : "Konser"}
            </span>
            <span className={`status-pill status-${status}`}>
              {getStatusLabel(status)}
            </span>
          </div>
        </div>
      </div>

      {/* Meta rows */}
      <div className="flex flex-col gap-2 text-body-md text-light-on-surface-variant">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-lg">event</span>
          <span>
            {formatDate(event.eventDate)} · {event.eventTime} {event.timeZone}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-lg">location_on</span>
          <span>{event.venue}</span>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="flex gap-2 pt-2 border-t border-light-outline-variant">
        <button
          type="button"
          onClick={onEdit}
          className="btn btn-secondary flex items-center gap-1.5"
        >
          <span className="material-symbols-outlined text-sm">edit</span>
          <span>Edit</span>
        </button>
        <button
          type="button"
          onClick={onDelete}
          className="btn btn-danger flex items-center gap-1.5"
        >
          <span className="material-symbols-outlined text-sm">delete</span>
          <span>Hapus</span>
        </button>
      </div>

      {/* Description */}
      {event.description && (
        <div className="pt-2 border-t border-light-outline-variant">
          <p className="font-body text-body-md text-light-on-surface-variant">
            {event.description}
          </p>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 pt-2 border-t border-light-outline-variant">
        <StatItem label="Total Kategori" value={event.categories.length} />
        <StatItem label="Kuota Total" value={totalQuota} />
        <StatItem label="Sisa Tiket" value={remainingTickets} variant="brand" />
      </div>
    </div>
  );
}