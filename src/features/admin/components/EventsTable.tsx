import type { EventRecord } from "@/features/events/types/event.types";

const eventTypeLabels: Record<string, string> = {
  football: "Sepak Bola",
  concert: "Konser",
};

const formatDateTime = (date: string, time: string): string => {
  const d = new Date(`${date}T${time}`);
  return d.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

interface EventsTableProps {
  events: EventRecord[];
  onEdit: (event: EventRecord) => void;
  onDelete: (event: EventRecord) => void;
  onNavigate?: (id: string) => void;
}

export const EventsTable = ({
  events,
  onEdit,
  onDelete,
  onNavigate,
}: EventsTableProps) => (
  <div className="overflow-x-auto rounded-xl bg-light-surface-container-lowest border border-admin-outline shadow-sm">
    <table className="w-full text-left border-collapse">
      <thead>
        <tr className="border-b border-admin-outline bg-admin-surface">
          <th className="p-4 font-label text-label-md text-admin-on-surface">Nama Acara</th>
          <th className="p-4 font-label text-label-md text-admin-on-surface">Tipe</th>
          <th className="p-4 font-label text-label-md text-admin-on-surface">Tanggal</th>
          <th className="p-4 font-label text-label-md text-admin-on-surface">Venue</th>
          <th className="p-4 font-label text-label-md text-admin-on-surface text-right">Aksi</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-admin-outline text-body-md">
        {events.length === 0 ? (
          <tr>
            <td colSpan={5} className="p-4 text-center text-light-on-surface-variant">
              Belum ada acara.
            </td>
          </tr>
        ) : (
          events.map((event) => (
            <tr
              key={event.id}
              className={`hover:bg-admin-surface transition-colors duration-state-change ${onNavigate ? "cursor-pointer" : ""}`}
              onClick={() => onNavigate?.(event.id)}
            >
              <td className="p-4 font-label text-label-lg text-admin-on-surface">
                {event.title}
              </td>
              <td className="p-4">
                <span
                  className={`px-2.5 py-1 rounded-full font-label text-label-md ${
                    event.type === "football"
                      ? "bg-brand-tint text-brand-deep"
                      : "bg-admin-surface text-admin-on-surface border border-admin-outline"
                  }`}
                >
                  {eventTypeLabels[event.type] ?? event.type}
                </span>
              </td>
              <td className="p-4 text-light-on-surface-variant tabular-nums">
                {formatDateTime(event.eventDate, event.eventTime)}
              </td>
              <td className="p-4 text-light-on-surface-variant">{event.venue}</td>
              <td className="p-4 text-right">
                <div className="inline-flex items-center gap-2">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onEdit(event);
                    }}
                    className="px-3 py-1.5 rounded-lg border border-admin-outline bg-light-surface-container-lowest hover:bg-admin-surface font-label text-label-md text-admin-on-surface"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete(event);
                    }}
                    className="px-3 py-1.5 rounded-lg border border-admin-outline bg-light-surface-container-lowest hover:bg-admin-brand hover:text-light-on-primary font-label text-label-md text-admin-brand transition-colors"
                  >
                    Hapus
                  </button>
                </div>
              </td>
            </tr>
          ))
        )}
      </tbody>
    </table>
  </div>
);

export default EventsTable;