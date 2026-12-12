import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Alerts from "@/components/Alerts";
import Button from "@/components/Button";
import InputField from "@/components/InputField";
import { useSession } from "@/hooks/useSession";
import { adminCategoryService } from "@/features/admin/service/categoryService";
import { AdminFormDialog } from "@/features/admin/components/AdminFormDialog";
import { AdminLayout } from "@/features/admin/components/AdminLayout";
import { getEventById } from "@/features/events/service/eventService";
import type { EventCategoryRecord } from "@/features/events/types/event.types";
import { AdminCategoryForm } from "@/features/admin/schemas/adminSchemas";

const AdminCategoriesPage = () => {
  const { eventId } = useParams<{ eventId: string }>();
  const { isLoggedIn } = useSession();
  const [categories, setCategories] = useState<EventCategoryRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [formData, setFormData] = useState<AdminCategoryForm>({
    name: "",
    price: 0,
    quota: 0,
  });
  const [editingId, setEditingId] = useState<string | null>(null);

  // Load categories for the event
  useEffect(() => {
    if (eventId) {
      loadCategories();
    }
  }, [eventId]);

  const loadCategories = async () => {
    setIsLoading(true);
    try {
      const data = await adminCategoryService.listCategories(eventId);
      setCategories(data);
      setError(null);
    } catch (e: any) {
      setError(mapAdminError(e));
    } finally {
      setIsLoading(false);
    }
  };

  const onSubmit = async (data: AdminCategoryForm) => {
    try {
      if (editingId) {
        await adminCategoryService.updateCategory(editingId, {
          name: data.name,
          price: data.price,
          quota: data.quota,
        });
      } else {
        await adminCategoryService.createCategory(eventId!, {
          name: data.name,
          price: data.price,
          quota: data.quota,
        });
      }
      setDialogOpen(false);
      loadCategories();
    } catch (e: any) {
      setError(mapAdminError(e));
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm("Yakin menghapus kategori ini?")) {
      try {
        await adminCategoryService.deleteCategory(id);
        loadCategories();
      } catch (e: any) {
        setError(mapAdminError(e));
      }
    }
  };

  if (isLoading && categories.length === 0) {
    return <p>Memuat daftar tribun…</p>;
  }

  return (
    <AdminLayout title="Kelola Kategori">
      {error && <Alerts variant="destructive">{error}</Alerts>}
      {eventId ? (
        <>
          <h2>Tribun untuk acara ID: {eventId}</h2>
          <Button onClick={() => setDialogOpen(true)}>Tambah Kategori</Button>
          <br />
          <br />
          {categories.map((cat) => (
            <div key={cat.id} className="border rounded p-3 mb-2">
              <span className="font-medium">{cat.name}</span>
              <span className="ml-4">{cat.price.toLocaleString("id-ID")}</span>
              <span className="ml-4">
                {cat.remaining > 0 ? `${cat.remaining} sisa` : "Habis"}
              </span>
              <Button
                size="sm"
                onClick={() => setEditingId(cat.id)}
              >
                Ubah
              </Button>
              <Button
                size="sm"
                variant="destructive"
                onClick={() => handleDelete(cat.id)}
              >
                Hapus
              </Button>
            </div>
          ))}
          {eventId ? (
            <p>Kuota dihitung dari record sold di database.</p>
          ) : (
            <p>Tidak ada eventId</p>
          )}
        </>
      ) : (
        <p>ID acara wajib diisi.</p>
      )}
      <AdminFormDialog
        open={dialogOpen}
        title={editingId ? "Ubah Kategori" : "Tambah Kategori"}
        onClose={() => setDialogOpen(false)}
        footer={
          <button onClick={onSubmit} className="mr-2">
            Simpan
          </button>
          <button onClick={() => setDialogOpen(false)}>Batal</button>
        }
      >
        <form>
          <InputField
            name="name"
            label="Nama*
            type="text"
            defaultValue={""}
            rule={({ valueAsString }: { valueAsString: string }) => valueAsString.length > 0 || "Nama wajib diisi"}
          />
          <InputField
            name="price"
            label="Harga*
            type="number"
            defaultValue={0}
            rule={({ value }): string => (value && Number(value) > 0) || "Harga harus positif"}
          />
          <InputField
            name="quota"
            label="Kuota*
            type="number"
            defaultValue={0}
            rule={({ value }): string => (value && Number(value) >= 0) || "Kuota harus nol atau positif"}
          />
        </form>
      </AdminFormDialog>
    </AdminLayout>
  );
};

export default AdminCategoriesPage;
