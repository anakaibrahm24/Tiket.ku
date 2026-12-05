import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import Alerts from "@/components/Alerts";
import Button from "@/components/Button";
import InputField from "@/components/InputField";
import { useSession } from "@/hooks/useSession";
import { adminCategoryService } from "@/features/admin/service/categoryService";
import { adminEventService } from "@/features/admin/service/eventService";
import type { EventRecord, CategoryRecord } from "@/features/events/types/event.types";
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogBody, DialogFooter } from "@/components/ui/dialog";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

const CategoriesPage = () => {
  const navigate = useNavigate();
  const { isLoggedIn, displayName } = useSession();
  const [categories, setCategories] = useState<CategoryRecord[]>([]);
  const [events, setEvents] = useState<EventRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<{
    name: string;
    price: number;
    quota: number;
    eventId: string;
  }>({
    name: "",
    price: 0,
    quota: 0,
    eventId: "",
  });

  // Load events for the category form dropdown
  useEffect(() => {
    adminEventService.listEvents().then((data) => setEvents(data));
  }, []);

  // Load categories
  useEffect(() => {
    adminCategoryService.listCategories().then((data) => {
      setCategories(data);
      setIsLoading(false);
    });
  }, []);

  const onSubmit = async (values: {
    name: string;
    price: number;
    quota: number;
    eventId: string;
  }) => {
    setIsLoading(true);
    setError(null);
    try {
      await adminCategoryService.createCategory(values);
      setOpen(false);
      await loadCategories();
      setError("Kategori berhasil ditambahkan");
    } catch (err: any) {
      setError(err instanceof Error ? err.message : "Gagal membuat kategori");
    } finally {
      setIsLoading(false);
    }
  };

  const loadCategories = async () => {
    setIsLoading(true);
    try {
      const data = await adminCategoryService.listCategories();
      setCategories(data);
      setError(null);
    } catch (err: any) {
      setError(err instanceof Error ? err.message : "Gagal memuat kategori");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-light-surface text-light-on-surface">
      <Navbar user={isLoggedIn} userName={displayName} />

      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-6 py-10 lg:px-16">
        {/* Sidebar Navigation */}
        <nav className="border-r border-light-outline-variant bg-light-surface p-4 shadow-sm lg:fixed lg:h-screen lg:top-0 lg:left-0 lg:bottom-0">
          <div className="flex items-center gap-3 mb-6">
            <span className="material-symbols-outlined text-2xl text-brand-blue">
              grid_view
            </span>
            <span className="font-display text-xl font-bold text-light-on-surface">Admin</span>
          </div>

          <div className="space-y-2">
            <button
              type="button"
              onClick={() => navigate("/admin/events")}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors hover:bg-light-surface-container-low cursor-pointer ${
                true ? "bg-brand-tint text-brand-deep" : "text-light-on-surface-variant hover:text-light-on-surface"
              }`}
              aria-label="Halaman Acara"
            >
              <span className="material-symbols-outlined text-lg">event</span>
              <span>Acara</span>
            </button>
            <button
              type="button"
              onClick={() => navigate("/admin/categories")}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors hover:bg-light-surface-container-low cursor-pointer bg-brand-tint text-brand-deep`}
              aria-label="Kategori Tribun"
            >
              <span className="material-symbols-outlined text-lg">ticket</span>
              <span>Kategori Tribun</span>
            </button>
          </div>
        </nav>

        {/* Main Content */}
        <div className="lg:ml-64 lg:p-8">
          {/* Page Header */}
          <div className="flex flex-col gap-2 border-b border-light-outline-variant pb-4">
            <h1 className="font-display text-display-lg-mobile text-balance text-light-inverse-on-surface lg:text-display-lg">
              Manage Categories
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Tambah, edit, atau hapus kategori tribun di Tiket.ku.
            </p>
          </div>

          {/* Create Category Form */}
          <Dialog>
            <DialogTrigger asChild open={false} onOpenChange={setOpen}>
              <Button variant="outline" size="sm">
                <span className="material-symbols-outlined text-lg">add</span>
                <span className="ml-1">Create Category</span>
              </Button>
            </DialogTrigger>

            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>Tambah Kategori Tribunal Baru</DialogTitle>
                <DialogDescription>
                  Pilih acara dan isi formulir kategori tribun di bawah ini
                </DialogDescription>
              </DialogHeader>

              <DialogBody className="space-y-4">
                <form
                  onSubmit={handleSubmit(onSubmit)}
                  className="space-y-4"
                  noValidate
                >
                  <select
                    {...register("eventId", { required: true })}
                    className="w-full rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-sm focus:border-brand-blue focus:ring-1 focus:ring-brand-blue"
                  >
                    <option value="">-- Pilih Acara --</option>
                    {events.map((event) => (
                      <option key={event.id} value={event.id}>
                        {event.title}
                      </option>
                    ))}
                  </select>

                  <InputField
                    labelName="Nama Kategori"
                    placeholder="Misal: VIP Barat"
                    {...register("name", { required: true })}
                    error={formErrors.name?.message}
                  />

                  <InputField
                    labelName="Harga (Rp)"
                    placeholder="Misal: 50000"
                    type="number"
                    {...register("price", { required: true, min: 0 }) }
                    error={formErrors.price?.message}
                  />

                  <InputField
                    labelName="Kuota"
                    placeholder="Misal: 1000"
                    type="number"
                    {...register("quota", { required: true, min: 1 }) }
                    error={formErrors.quota?.message}
                  />
                </form>
              </DialogBody>

              <DialogFooter>
                <Button type="button" onClick={() => setOpen(false)} variant="outline" size="sm">
                  Batal
                </Button>
                <Button type="submit">Simpan Kategori</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* Categories Table */}
          {isLoading ? (
            <div className="h-96 animate-pulse rounded-xl bg-light-surface-container">
              <span className="self-center text-light-outline" />
            </div>
          ) : error ? (
            <Alerts variant="danger" desc={error} duration={5000} />
          ) : (
            <div className="overflow-x-auto rounded-lg bg-light-surface-container-lowest shadow-sm">
              <table className="w-full text-sm text-light-on-surface-variant">
                <thead>
                  <tr className="border-b border-light-outline-variant">
                    <th className="p-3 font-label text-label-md text-light-on-surface">Kategori</th>
                    <th className="p-3 font-label text-label-md text-light-on-surface">Harga</th>
                    <th className="p-3 font-label text-label-md text-light-on-surface">Kuota</th>
                    <th className="p-3 font-label text-label-md text-light-on-surface">Event</th>
                    <th className="p-3 font-label text-label-md text-light-on-surface">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {categories.map((category) => (
                    <tr key={category.id} className="border-b border-light-outline-variant hover:bg-light-surface-container">
                      <td className="p-3">
                        <p className="font-label text-label-md text-light-on-surface">{category.name}</p>
                      </td>
                      <td className="p-3">
                        <span className="font-mono text-mono-sm tabular-nums text-brand-deep">
                          {formatRupiah(category.price)}
                        </span>
                      </td>
                      <td className="p-3">
                        <span className="font-mono text-mono-sm tabular-nums text-light-on-surface">
                          {category.remaining} / {category.quota}
                        </span>
                      </td>
                      <td className="p-3">
                        {events.find((e) => e.id === category.eventId)?.title || "-"}
                      </td>
                      <td className="p-3 gap-1 flex">
                        <Button
                          type="button"
                          label="Edit"
                          variant="secondary"
                          size="sm"
                          className="flex items-center gap-1"
                        >
                          <span className="material-symbols-outlined text-xs">edit</span>
                        </Button>
                        <Button
                          type="button"
                          label="Hapus"
                          variant="danger"
                          size="sm"
                          className="flex items-center gap-1"
                          onClick={() => {
                            if (
                              window.confirm(
                                `Apakah yakin menghapus kategori "${category.name}"?`
                              )
                            ) {
                              adminCategoryService.deleteCategory(category.id).then(() => {
                                loadCategories();
                                setError("Kategori berhasil dihapus");
                              }).catch((err: any) => {
                                setError(err instanceof Error ? err.message : "Gagal menghapus");
                              });
                            }
                          }}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Empty state */}
          {categories.length === 0 && !isLoading && !error && (
            <div className="flex flex-col items-center gap-4 py-12">
              <span className="material-symbols-outlined text-3xl text-light-outline">
                event_busy
              </span>
              <h2 className="font-title text-title-lg text-light-on-surface">
                Tidak ada kategori
              </h2>
              <p className="max-w-md font-body text-body-md text-light-on-surface-variant">
                Belum ada kategori tribunal yang terdaftar. Klik "Create Category" untuk menambah kategori pertama.
              </p>
            </div>
          )}
        </div>
      </div>
    </main>
  );
};

export default CategoriesPage;

const formatRupiah = (amount: number): string =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);