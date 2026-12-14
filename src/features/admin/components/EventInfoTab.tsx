import { Edit } from "lucide-react";
import type { EventWithCategories } from "@/features/events/types/event.types";

interface EventInfoTabProps {
  event: EventWithCategories;
  onEdit: () => void;
}

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });

const getEventTypeLabel = (type: "football" | "concert") =>
  type === "football" ? "Sepak Bola" : "Konser";

export const EventInfoTab = ({ event, onEdit }: EventInfoTabProps) => {
  return (
    <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6">
      <h2 className="font-title text-title-lg text-admin-on-surface mb-6">Detail Acara</h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Nama Acara */}
        <div className="flex flex-col gap-1.5">
          <label className="font-label text-label-md text-light-on-surface-variant">Nama Acara</label>
          <input
            type="text"
            value={event.title}
            readOnly
            className="rounded-lg border border-light-outline-variant bg-light-surface-container px-3.5 py-2.5 text-body-md text-light-on-surface font-body"
            aria-label="Nama Acara"
          />
        </div>

        {/* Tipe Acara */}
        <div className="flex flex-col gap-1.5">
          <label className="font-label text-label-md text-light-on-surface-variant">Tipe Acara</label>
          <input
            type="text"
            value={getEventTypeLabel(event.type)}
            readOnly
            className="rounded-lg border border-light-outline-variant bg-light-surface-container px-3.5 py-2.5 text-body-md text-light-on-surface font-body"
            aria-label="Tipe Acara"
          />
        </div>

        {/* Tanggal */}
        <div className="flex flex-col gap-1.5">
          <label className="font-label text-label-md text-light-on-surface-variant">Tanggal</label>
          <input
            type="text"
            value={formatDate(event.eventDate)}
            readOnly
            className="rounded-lg border border-light-outline-variant bg-light-surface-container px-3.5 py-2.5 text-body-md text-light-on-surface font-body"
            aria-label="Tanggal Acara"
          />
        </div>

        {/* Waktu */}
        <div className="flex flex-col gap-1.5">
          <label className="font-label text-label-md text-light-on-surface-variant">Waktu</label>
          <input
            type="text"
            value={`${event.eventTime} ${event.timeZone}`}
            readOnly
            className="rounded-lg border border-light-outline-variant bg-light-surface-container px-3.5 py-2.5 text-body-md text-light-on-surface font-body"
            aria-label="Waktu Acara"
          />
        </div>

        {/* Venue */}
        <div className="sm:col-span-2 flex flex-col gap-1.5">
          <label className="font-label text-label-md text-light-on-surface-variant">Venue</label>
          <input
            type="text"
            value={event.venue}
            readOnly
            className="rounded-lg border border-light-outline-variant bg-light-surface-container px-3.5 py-2.5 text-body-md text-light-on-surface font-body"
            aria-label="Venue"
          />
        </div>

        {/* URL Gambar */}
        <div className="sm:col-span-2 flex flex-col gap-1.5">
          <label className="font-label text-label-md text-light-on-surface-variant">URL Gambar</label>
          <input
            type="text"
            value={event.imageUrl ?? "-"}
            readOnly
            className="rounded-lg border border-light-outline-variant bg-light-surface-container px-3.5 py-2.5 text-body-md text-light-on-surface font-body"
            aria-label="URL Gambar"
          />
        </div>

        {/* Deskripsi */}
        <div className="sm:col-span-2 flex flex-col gap-1.5">
          <label className="font-label text-label-md text-light-on-surface-variant">Deskripsi</label>
          <textarea
            value={event.description ?? "-"}
            readOnly
            rows={4}
            className="rounded-lg border border-light-outline-variant bg-light-surface-container px-3.5 py-2.5 text-body-md text-light-on-surface font-body resize-none"
            aria-label="Deskripsi Acara"
          />
        </div>
      </div>

      {/* Edit Info Acara button */}
      <div className="mt-6 flex justify-end">
        <button
          type="button"
          className="btn btn-primary"
          onClick={onEdit}
        >
          <Edit className="w-4 h-4" aria-hidden="true" />
          Edit Info Acara
        </button>
      </div>
    </div>
  );
};

export default EventInfoTab;