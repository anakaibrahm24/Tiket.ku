import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  adminEventSchema,
  type AdminEventInput,
} from "@/features/admin/schemas/adminSchemas";
import type { EventRecord } from "@/features/events/types/event.types";

type EventFormValues = import("zod").input<typeof adminEventSchema>;

const emptyForm: EventFormValues = {
  type: "football",
  title: "",
  subtitle: "",
  eventDate: "",
  eventTime: "",
  timeZone: "WIB",
  venue: "Stadion Utama Gelora Bung Karno",
  description: "",
  imageUrl: "",
};

interface EventModalProps {
  open: boolean;
  mode: "create" | "edit";
  event?: EventRecord;
  onClose: () => void;
  onSubmit: (data: AdminEventInput) => Promise<void>;
}

export const EventModal = ({ open, mode, event, onClose, onSubmit }: EventModalProps) => {
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<EventFormValues>({
    resolver: zodResolver(adminEventSchema),
    defaultValues: emptyForm,
  });

  useEffect(() => {
    if (open) {
      if (mode === "edit" && event) {
        reset({
          type: event.type,
          title: event.title,
          subtitle: event.subtitle,
          eventDate: event.eventDate,
          eventTime: event.eventTime,
          timeZone: event.timeZone,
          venue: event.venue,
          description: event.description,
          imageUrl: event.imageUrl ?? "",
        });
      } else {
        reset(emptyForm);
      }
    }
  }, [open, mode, event, reset]);

  const handleSubmitForm = handleSubmit(async (data) => {
    setSubmitting(true);
    try {
      const payload: AdminEventInput = {
        type: data.type,
        title: data.title,
        subtitle: data.subtitle ?? "",
        eventDate: data.eventDate,
        eventTime: data.eventTime,
        timeZone: data.timeZone ?? "WIB",
        venue: data.venue,
        description: data.description ?? "",
        imageUrl: data.imageUrl,
      };
      await onSubmit(payload);
      onClose();
    } finally {
      setSubmitting(false);
    }
  });

  if (!open) return null;

  return (
    <div
      id="event-modal"
      className="fixed inset-0 z-40 flex items-center justify-center bg-light-inverse-surface/60 p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg rounded-xl border border-admin-outline shadow-xl bg-light-surface-container-lowest text-admin-on-surface max-h-[calc(100vh-2rem)] overflow-y-auto">
        <form onSubmit={handleSubmitForm} className="flex flex-col">
          <header className="flex items-center justify-between px-6 py-4 border-b border-admin-outline">
            <div className="flex flex-col">
              <h3 className="font-title text-title-lg text-admin-on-surface">
                {mode === "edit" ? "Edit Acara" : "Tambah Acara Baru"}
              </h3>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Isi formulir di bawah ini untuk menyimpan data acara GBK.
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup"
              className="inline-flex cursor-pointer items-center justify-center w-9 h-9 rounded-lg border border-admin-outline hover:bg-admin-surface text-admin-on-surface"
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                close
              </span>
            </button>
          </header>

          <div className="p-6 flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="font-label text-label-md text-admin-on-surface">
                Nama Acara
              </label>
              <input
                {...register("title")}
                type="text"
                required
                placeholder="Misal: Indonesia vs Bahrain"
                className="rounded-lg border border-admin-outline bg-light-surface-container-lowest px-3.5 py-2.5 text-body-md focus:border-brand-blue focus:ring-1 focus:ring-brand-blue"
              />
              {errors.title && (
                <p className="font-label text-label-md text-danger">{errors.title.message}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="font-label text-label-md text-admin-on-surface">
                  Tipe Acara
                </label>
                <select
                  {...register("type")}
                  className="rounded-lg border border-admin-outline bg-light-surface-container-lowest px-3.5 py-2.5 text-body-md focus:border-brand-blue focus:ring-1 focus:ring-brand-blue"
                >
                  <option value="football">Sepak Bola</option>
                  <option value="concert">Konser</option>
                </select>
              </div>
              <div className="flex flex-col gap-1.5">
                <label className="font-label text-label-md text-admin-on-surface">
                  Tanggal
                </label>
                <input
                  {...register("eventDate")}
                  type="date"
                  required
                  className="rounded-lg border border-admin-outline bg-light-surface-container-lowest px-3.5 py-2.5 text-body-md focus:border-brand-blue focus:ring-1 focus:ring-brand-blue"
                />
                {errors.eventDate && (
                  <p className="font-label text-label-md text-danger">{errors.eventDate.message}</p>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="font-label text-label-md text-admin-on-surface">
                Venue
              </label>
              <input
                {...register("venue")}
                type="text"
                required
                defaultValue="Stadion Utama Gelora Bung Karno"
                className="rounded-lg border border-admin-outline bg-admin-surface px-3.5 py-2.5 text-body-md text-light-on-surface-variant focus:border-brand-blue focus:ring-1 focus:ring-brand-blue"
              />
              {errors.venue && (
                <p className="font-label text-label-md text-danger">{errors.venue.message}</p>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="font-label text-label-md text-admin-on-surface">
                URL Gambar
              </label>
              <input
                {...register("imageUrl")}
                type="text"
                placeholder="https://..."
                className="rounded-lg border border-admin-outline bg-light-surface-container-lowest px-3.5 py-2.5 text-body-md focus:border-brand-blue focus:ring-1 focus:ring-brand-blue"
              />
            </div>
          </div>

          <footer className="flex items-center justify-end gap-3 px-6 py-4 border-t border-admin-outline bg-admin-surface">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer px-4 py-2 rounded-lg border border-admin-outline bg-light-surface-container-lowest hover:bg-admin-surface font-label text-label-lg text-admin-on-surface"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="cursor-pointer px-5 py-2 rounded-lg bg-brand-blue hover:bg-brand-deep text-light-on-primary font-label text-label-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? "Menyimpan..." : "Simpan Acara"}
            </button>
          </footer>
        </form>
      </div>
    </div>
  );
};

export default EventModal;