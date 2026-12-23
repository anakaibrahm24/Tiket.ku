import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  adminCategorySchema,
  type AdminCategoryInput,
} from "@/features/admin/schemas/adminSchemas";
import type { EventCategoryRecord } from "@/features/events/types/event.types";

type CategoryFormValues = import("zod").input<typeof adminCategorySchema>;

const emptyForm: CategoryFormValues = {
  name: "",
  gate: "",
  price: 0,
  quota: 0,
  remaining: 0,
};

interface CategoryDrawerProps {
  open: boolean;
  mode: "create" | "edit";
  category?: EventCategoryRecord;
  eventTitle?: string;
  onClose: () => void;
  onSubmit: (data: AdminCategoryInput) => Promise<void>;
}

export const CategoryDrawer = ({
  open,
  mode,
  category,
  eventTitle,
  onClose,
  onSubmit,
}: CategoryDrawerProps) => {
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(adminCategorySchema),
    defaultValues: emptyForm,
  });

  useEffect(() => {
    if (open) {
      if (mode === "edit" && category) {
        reset({
          name: category.name,
          gate: category.gate,
          price: category.price,
          quota: category.quota,
          remaining: category.remaining,
        });
      } else {
        reset(emptyForm);
      }
    }
  }, [open, mode, category, reset]);

  const handleSubmitForm = handleSubmit(async (data) => {
    setSubmitting(true);
    try {
      const payload: AdminCategoryInput = {
        name: data.name,
        gate: data.gate,
        price: data.price,
        quota: data.quota,
        remaining: data.remaining,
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
      id="category-drawer"
      className="fixed inset-0 z-40 flex justify-end bg-light-inverse-surface/50"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside
        aria-labelledby="cat-modal-title"
        className="w-full max-w-lg bg-light-surface-container-lowest h-full shadow-2xl border-l border-admin-outline flex flex-col"
      >
        <header className="flex items-center justify-between px-6 py-5 border-b border-admin-outline">
          <div className="flex flex-col gap-0.5">
            <h3 id="cat-modal-title" className="font-title text-title-lg text-admin-on-surface">
              {mode === "edit" ? "Edit Kategori Tribun" : "Tambah Kategori Tribun"}
            </h3>
            {eventTitle && (
              <p className="font-body text-body-md text-light-on-surface-variant">
                Untuk acara {eventTitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup drawer"
            className="inline-flex cursor-pointer items-center justify-center w-9 h-9 rounded-lg border border-admin-outline hover:bg-admin-surface text-admin-on-surface"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              close
            </span>
          </button>
        </header>

        <form onSubmit={handleSubmitForm} className="flex-1 flex flex-col justify-between overflow-hidden">
          <div className="flex-1 overflow-y-auto p-6 flex flex-col gap-5">
            <input type="hidden" name="id" value={category?.id ?? ""} />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="cat-name" className="font-label text-label-md text-admin-on-surface">
                  Nama Kategori
                </label>
                <input
                  {...register("name")}
                  id="cat-name"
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
                <label htmlFor="cat-gate" className="font-label text-label-md text-admin-on-surface">
                  Gate Akses
                </label>
                <input
                  {...register("gate")}
                  id="cat-gate"
                  type="text"
                  required
                  placeholder="Misal: Gate 5–8"
                  className="rounded-lg border border-admin-outline bg-light-surface-container-lowest px-3.5 py-2.5 text-body-md focus:border-brand-blue focus:ring-1 focus:ring-brand-blue"
                />
                {errors.gate && (
                  <p className="font-label text-label-md text-danger">{errors.gate.message}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="cat-price" className="font-label text-label-md text-admin-on-surface">
                  Harga (Rp)
                </label>
                <input
                  {...register("price", { valueAsNumber: true })}
                  id="cat-price"
                  type="number"
                  required
                  placeholder="350000"
                  className="rounded-lg border border-admin-outline bg-light-surface-container-lowest px-3.5 py-2.5 text-body-md focus:border-brand-blue focus:ring-1 focus:ring-brand-blue"
                />
                {errors.price && (
                  <p className="font-label text-label-md text-danger">{errors.price.message}</p>
                )}
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="cat-quota" className="font-label text-label-md text-admin-on-surface">
                  Kuota Total
                </label>
                <input
                  {...register("quota", { valueAsNumber: true })}
                  id="cat-quota"
                  type="number"
                  required
                  placeholder="1000"
                  className="rounded-lg border border-admin-outline bg-light-surface-container-lowest px-3.5 py-2.5 text-body-md focus:border-brand-blue focus:ring-1 focus:ring-brand-blue"
                />
                {errors.quota && (
                  <p className="font-label text-label-md text-danger">{errors.quota.message}</p>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="cat-remaining" className="font-label text-label-md text-admin-on-surface">
                Sisa Kuota Tersedia
              </label>
              <input
                {...register("remaining", { valueAsNumber: true })}
                id="cat-remaining"
                type="number"
                required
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
              className="cursor-pointer px-4 py-2.5 rounded-lg border border-admin-outline bg-light-surface-container-lowest hover:bg-admin-surface font-label text-label-lg text-admin-on-surface"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="cursor-pointer px-5 py-2.5 rounded-lg bg-brand-blue hover:bg-brand-deep text-light-on-primary font-label text-label-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {submitting ? "Menyimpan..." : "Simpan Kategori"}
            </button>
          </footer>
        </form>
      </aside>
    </div>
  );
};

export default CategoryDrawer;