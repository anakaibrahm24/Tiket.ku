import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import Alerts from "@/components/Alerts";
import Button from "@/components/Button";
import InputField from "@/components/InputField";
import { adminCategoryService } from "@/features/admin/service/categoryService";
import { mapAdminError } from "@/features/admin/service/errorMapper";
import { AdminFormDialog } from "@/features/admin/components/AdminFormDialog";
import { AdminLayout } from "@/features/admin/components/AdminLayout";
import { getEventById } from "@/features/events/service/eventService";
import type { EventCategoryRecord } from "@/features/events/types/event.types";
import {
  AdminCategoryForm,
  type AdminCategoryInput,
} from "@/features/admin/schemas/adminSchemas";

const emptyCategoryForm: AdminCategoryInput = {
  name: "",
  price: 0,
  quota: 0,
};

const priceFormatter = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

const AdminCategoriesPage = () => {
  const { eventId } = useParams<{ eventId: string }>();
  const [eventTitle, setEventTitle] = useState<string | null>(null);
  const [categories, setCategories] = useState<EventCategoryRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<EventCategoryRecord | null>(null);
  const [deleting, setDeleting] = useState<EventCategoryRecord | null>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AdminCategoryForm>({
    resolver: zodResolver(AdminCategoryForm),
    defaultValues: emptyCategoryForm,
  });

  useEffect(() => {
    if (!eventId) return;
    getEventById(eventId)
      .then((event) => setEventTitle(event?.title ?? null))
      .catch(() => setEventTitle(null));

    setIsLoading(true);
    adminCategoryService
      .listCategories(eventId)
      .then((data) => {
        setCategories(data);
        setError(null);
      })
      .catch((e) => {
        setError(mapAdminError(e));
      })
      .finally(() => {
        setIsLoading(false);
      });
  }, [eventId]);

  const refreshCategories = async () => {
    if (!eventId) return;
    try {
      const data = await adminCategoryService.listCategories(eventId);
      setCategories(data);
      setError(null);
    } catch (e) {
      setError(mapAdminError(e));
    }
  };

  const openCreate = () => {
    setEditing(null);
    reset(emptyCategoryForm);
    setDialogOpen(true);
  };

  const openEdit = (category: EventCategoryRecord) => {
    setEditing(category);
    reset({
      name: category.name,
      price: category.price,
      quota: category.quota,
      sold: category.sold,
    });
    setDialogOpen(true);
  };

  const onSubmit = handleSubmit(async (data) => {
    setSubmitting(true);
    try {
      const payload: AdminCategoryInput = {
        name: data.name,
        price: data.price,
        quota: data.quota,
      };
      if (editing) {
        await adminCategoryService.updateCategory(editing.id, payload);
      } else if (eventId) {
        await adminCategoryService.createCategory(eventId, payload);
      }
      setDialogOpen(false);
      await refreshCategories();
    } catch (e) {
      setError(mapAdminError(e));
    } finally {
      setSubmitting(false);
    }
  });

  const confirmDelete = async () => {
    if (!deleting) return;
    setSubmitting(true);
    try {
      await adminCategoryService.deleteCategory(deleting.id);
      setDeleteConfirmOpen(false);
      setDeleting(null);
      await refreshCategories();
    } catch (e) {
      setError(mapAdminError(e));
      setDeleteConfirmOpen(false);
    } finally {
      setSubmitting(false);
    }
  };

  const openDeleteConfirm = (category: EventCategoryRecord) => {
    setDeleting(category);
    setDeleteConfirmOpen(true);
  };

  if (!eventId) {
    return (
      <AdminLayout title="Kelola Kategori">
        <Alerts variant="danger" desc="ID acara tidak ditemukan." />
      </AdminLayout>
    );
  }

  return (
    <AdminLayout
      title={`Kelola Tribun — ${eventTitle ?? eventId}`}
      description="Kelola nama, harga, dan kuota tribun untuk acara ini."
      actions={
        <div className="flex items-center gap-3">
          <Link
            to="/admin/events"
            className="font-label text-label-md text-brand-blue hover:text-brand-deep"
          >
            ← Kembali ke Acara
          </Link>
          <Button onClick={openCreate}>Tambah Kategori</Button>
        </div>
      }
    >
      {error && <Alerts variant="danger" desc={error} />}

      {isLoading ? (
        <p className="font-body text-body-md text-ink-500">Memuat daftar tribun…</p>
      ) : categories.length === 0 ? (
        <p className="font-body text-body-md text-ink-500">Belum ada tribun.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {categories.map((category) => (
            <li
              key={category.id}
              className="flex items-center justify-between gap-4 rounded-lg border border-line-soft bg-surface-white p-4"
            >
              <div className="flex flex-col gap-1">
                <span className="font-label text-label-lg font-semibold text-ink-900">
                  {category.name}
                </span>
                <span className="font-body text-body-md text-ink-700">
                  {priceFormatter.format(category.price)}
                </span>
                <span className="font-body text-body-sm text-ink-500">
                  Kuota {category.quota} · Terjual {category.sold} · Sisa{" "}
                  {category.remaining > 0 ? category.remaining : "Habis"}
                </span>
              </div>
              <div className="flex gap-2">
                <Button size="sm" variant="secondary" onClick={() => openEdit(category)}>
                  Ubah
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => openDeleteConfirm(category)}
                >
                  Hapus
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <AdminFormDialog
        open={dialogOpen}
        title={editing ? "Ubah Kategori" : "Tambah Kategori"}
        onClose={() => setDialogOpen(false)}
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setDialogOpen(false)}>
              Batal
            </Button>
            <Button onClick={onSubmit} disabled={submitting}>
              {submitting ? "Menyimpan…" : "Simpan"}
            </Button>
          </div>
        }
      >
        <form className="flex flex-col gap-4" onSubmit={onSubmit}>
          <InputField labelName="Nama*" required {...register("name")} />
          {errors.name && (
            <p className="font-label text-label-md text-danger">{errors.name.message}</p>
          )}
          <div className="flex flex-col gap-1.5">
            <label className="font-label text-label-md text-ink-700">Harga*</label>
            <input
              {...register("price", { valueAsNumber: true })}
              type="number"
              min={0}
              step={1000}
              className="h-11 w-full rounded-lg border border-line-soft bg-surface-white px-3.5 font-body text-body-md text-ink-900 focus:border-brand-blue focus:outline-none focus:ring-1 focus:ring-brand-blue"
            />
            {errors.price && (
              <p className="font-label text-label-md text-danger">
                {errors.price.message}
              </p>
            )}
          </div>
          <div className="flex flex-col gap-1.5">
            <label className="font-label text-label-md text-ink-700">Kuota*</label>
            <input
              {...register("quota", { valueAsNumber: true })}
              type="number"
              min={0}
              step={1}
              className="h-11 w-full rounded-lg border border-line-soft bg-surface-white px-3.5 font-body text-body-md text-ink-900 focus:border-brand-blue focus:outline-none focus:ring-1 focus:ring-brand-blue"
            />
            {errors.quota && (
              <p className="font-label text-label-md text-danger">
                {errors.quota.message}
              </p>
            )}
            {errors.sold && (
              <p className="font-label text-label-md text-danger">
                {errors.sold.message}
              </p>
            )}
          </div>
        </form>
      </AdminFormDialog>

      <AdminFormDialog
        open={deleteConfirmOpen}
        title="Hapus Kategori"
        onClose={() => setDeleteConfirmOpen(false)}
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setDeleteConfirmOpen(false)}>
              Batal
            </Button>
            <Button
              onClick={confirmDelete}
              disabled={submitting}
              className="bg-danger text-surface-white hover:bg-danger/90"
            >
              {submitting ? "Menghapus…" : "Hapus"}
            </Button>
          </div>
        }
      >
        <p className="font-body text-body-md text-ink-700">
          Yakin menghapus tribun <strong>{deleting?.name}</strong>? Tindakan ini tidak
          dapat dibatalkan.
        </p>
      </AdminFormDialog>
    </AdminLayout>
  );
};

export default AdminCategoriesPage;
