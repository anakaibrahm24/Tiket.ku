import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AdminCategoryForm,
  type AdminCategoryInput,
} from "@/features/admin/schemas/adminSchemas";
import type { EventRecord, EventCategoryRecord } from "@/features/events/types/event.types";

const emptyForm: AdminCategoryInput = {
  name: "",
  gate: "",
  price: 0,
  quota: 0,
  remaining: 0,
};

interface CategoryModalProps {
  open: boolean;
  mode: "create" | "edit";
  category?: EventCategoryRecord;
  events: EventRecord[];
  defaultEventId?: string;
  onClose: () => void;
  onSubmit: (data: AdminCategoryInput, eventId: string) => Promise<void>;
}

export const CategoryModal = ({
  open,
  mode,
  category,
  events,
  defaultEventId,
  onClose,
  onSubmit,
}: CategoryModalProps) => {
  const [selectedEventId, setSelectedEventId] = useState(defaultEventId ?? events[0]?.id ?? "");
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AdminCategoryForm>({
    resolver: zodResolver(AdminCategoryForm),
    defaultValues: emptyForm,
  });

  useEffect(() => {
    if (open) {
      if (mode === "edit" && category) {
        reset({
          name: category.name,
          gate: category.gate ?? "",
          price: category.price,
          quota: category.quota,
          remaining: category.remaining,
          sold: category.sold,
        });
        setSelectedEventId(category.eventId ?? defaultEventId ?? events[0]?.id ?? "");
      } else {
        reset(emptyForm);
        setSelectedEventId(defaultEventId ?? events[0]?.id ?? "");
      }
    }
  }, [open, mode, category, defaultEventId, events, reset]);

  const handleSubmitForm = handleSubmit(async (data) => {
    setSubmitting(true);
    try {
      const payload: AdminCategoryInput = {
        name: data.name,
        gate: data.gate ?? "",
        price: data.price,
        quota: data.quota,
        remaining: data.remaining ?? 0,
      };
      await onSubmit(payload, selectedEventId);
      onClose();
    } finally {
      setSubmitting(false);
    }
  });

  return (
    <dialog
      id="category-modal"
      className="rounded-xl p-0 border border-admin-outline shadow-xl max-w-lg w-full backdrop:bg-light-inverse-surface/60 bg-light-surface-container-lowest text-admin-on-surface"
      open={open}
      onClose={onClose}
    >
      <form onSubmit={handleSubmitForm} className="flex flex-col">
        <header className="flex items-center justify-between px-6 py-4 border-b border-admin-outline">
          <div className="flex flex-col">
            <h3 className="font-title text-title-lg text-admin-on-surface">
              {mode === "edit" ? "Edit Kategori Tribun" : "Tambah Kategori Tribun"}
            </h3>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Tentukan nama tribun, harga, dan total kuota tiket.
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
              Acara
            </label>
            <select
              value={selectedEventId}
              onChange={(e) => setSelectedEventId(e.target.value)}
              className="rounded-lg border border-admin-outline bg-light-surface-container-lowest px-3.5 py-2.5 text-body-md focus:border-brand-blue focus:ring-1 focus:ring-brand-blue"
            >
              {events.map((ev) => (
                <option key={ev.id} value={ev.id}>
                  {ev.title}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="font-label text-label-md text-admin-on-surface">
              Nama Kategori
            </label>
            <input
              {...register("name")}
              type="text"
              required
              placeholder="Misal: VIP Barat"
              className="rounded-lg border border-admin-outline bg-light-surface-container-lowest px-3.5 py-2.5 text-body-md focus:border-brand-blue focus:ring-1 focus:ring-brand-blue"
            />
            {errors.name && (
              <p className="font-label text-label-md text-danger">{errors.name.message}</p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="font-label text-label-md text-admin-on-surface">
              Gate Akses
            </label>
            <input
              {...register("gate")}
              type="text"
              required
              placeholder="Misal: Gate 5–8"
              className="rounded-lg border border-admin-outline bg-light-surface-container-lowest px-3.5 py-2.5 text-body-md focus:border-brand-blue focus:ring-1 focus:ring-brand-blue"
            />
            {errors.gate && (
              <p className="font-label text-label-md text-danger">{errors.gate.message}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="font-label text-label-md text-admin-on-surface">
                Harga (Rp)
              </label>
              <input
                {...register("price", { valueAsNumber: true })}
                type="number"
                required
                min={0}
                step={1000}
                placeholder="350000"
                className="rounded-lg border border-admin-outline bg-light-surface-container-lowest px-3.5 py-2.5 text-body-md focus:border-brand-blue focus:ring-1 focus:ring-brand-blue"
              />
              {errors.price && (
                <p className="font-label text-label-md text-danger">{errors.price.message}</p>
              )}
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="font-label text-label-md text-admin-on-surface">
                Kuota Total
              </label>
              <input
                {...register("quota", { valueAsNumber: true })}
                type="number"
                required
                min={0}
                step={1}
                placeholder="1000"
                className="rounded-lg border border-admin-outline bg-light-surface-container-lowest px-3.5 py-2.5 text-body-md focus:border-brand-blue focus:ring-1 focus:ring-brand-blue"
              />
              {errors.quota && (
                <p className="font-label text-label-md text-danger">{errors.quota.message}</p>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="font-label text-label-md text-admin-on-surface">
              Sisa Kuota Tersedia
            </label>
            <input
              {...register("remaining", { valueAsNumber: true })}
              type="number"
              required
              min={0}
              step={1}
              placeholder="1000"
              className="rounded-lg border border-admin-outline bg-light-surface-container-lowest px-3.5 py-2.5 text-body-md focus:border-brand-blue focus:ring-1 focus:ring-brand-blue"
            />
            {errors.remaining && (
              <p className="font-label text-label-md text-danger">{errors.remaining.message}</p>
            )}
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
            {submitting ? "Menyimpan..." : "Simpan Kategori"}
          </button>
        </footer>
      </form>
    </dialog>
  );
};

export default CategoryModal;