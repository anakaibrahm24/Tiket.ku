import { useState, useEffect, useCallback, useMemo } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { AdminNavbar } from "@/features/admin/components/AdminNavbar";
import { AdminEventDetailSkeleton } from "@/features/admin/components/AdminEventDetailSkeleton";
import { EventModal } from "@/features/admin/components/EventModal";
import { CategoryDrawer } from "@/features/admin/components/CategoryDrawer";
import { DeleteConfirmDialog } from "@/features/admin/components/DeleteConfirmDialog";
import { ToastNotification } from "@/features/admin/components/ToastNotification";
import { KpiCard } from "@/features/admin/components/KpiCard";
import { adminEventService } from "@/features/admin/service/eventService";
import { adminCategoryService } from "@/features/admin/service/categoryService";
import { mapAdminError } from "@/features/admin/service/errorMapper";
import { useDebounce } from "@/hooks/useDebounce";
import { useSession } from "@/hooks/useSession";
import type { EventWithCategories, EventCategoryRecord } from "@/features/events/types/event.types";
import type { AdminEventInput, AdminCategoryInput } from "@/features/admin/schemas/adminSchemas";

interface DeleteConfirmState {
  open: boolean;
  kind: "event" | "category";
  id: string;
  label: string;
}

interface ToastState {
  message: string;
  type: "success" | "error";
}

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });

const formatRupiah = (n: number) =>
  new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(n);

const formatNumber = (n: number) => n.toLocaleString("id-ID");

const AdminEventDetailPage = () => {
  const { eventId } = useParams<{ eventId: string }>();
  const navigate = useNavigate();
  const { logout } = useSession();

  // Data
  const [event, setEvent] = useState<EventWithCategories | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Modals/Drawer
  const [eventModal, setEventModal] = useState<{
    open: boolean;
    mode: "create" | "edit";
    event?: EventWithCategories;
  }>({ open: false, mode: "create" });
  const [categoryDrawer, setCategoryDrawer] = useState<{
    open: boolean;
    mode: "create" | "edit";
    category?: EventCategoryRecord;
  }>({ open: false, mode: "create" });
  const [deleteConfirm, setDeleteConfirm] = useState<DeleteConfirmState | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  // Fetch event with categories
  const fetchEvent = useCallback(async () => {
    if (!eventId) return;
    setIsLoading(true);
    try {
      const data = await adminEventService.getEventById(eventId);
      setEvent(data);
    } catch (e) {
      setToast({ message: mapAdminError(e), type: "error" });
      navigate("/admin");
    } finally {
      setIsLoading(false);
    }
  }, [eventId, navigate]);

  useEffect(() => {
    fetchEvent();
  }, [fetchEvent]);

  // Toast auto-hide
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  // Search state
  const [searchQuery, setSearchQuery] = useState("");
  const debouncedSearchQuery = useDebounce(searchQuery, 300);

  // Computed values
  const totalCategories = event?.categories.length ?? 0;
  const totalQuota = useMemo(() =>
    event?.categories.reduce((sum, c) => sum + c.quota, 0) ?? 0,
    [event]
  );
  const totalRemaining = useMemo(() =>
    event?.categories.reduce((sum, c) => sum + c.remaining, 0) ?? 0,
    [event]
  );

  // Filtered categories
  const filteredCategories = useMemo(() => {
    if (!event) return [];
    const q = debouncedSearchQuery.trim().toLowerCase();
    if (!q) return event.categories;
    return event.categories.filter(
      (c) => c.name.toLowerCase().includes(q) || c.gate.toLowerCase().includes(q)
    );
  }, [event, debouncedSearchQuery]);

  // Handlers
  const handleEventSubmit = async (data: AdminEventInput) => {
    if (!eventId) return;
    setSubmitting(true);
    try {
      await adminEventService.updateEvent(eventId, data);
      setToast({ message: "Acara berhasil diperbarui", type: "success" });
      await fetchEvent();
    } catch (e) {
      setToast({ message: mapAdminError(e), type: "error" });
    } finally {
      setSubmitting(false);
    }
  };

  const handleCategorySubmit = async (data: AdminCategoryInput) => {
    if (!eventId) return;
    setSubmitting(true);
    try {
      if (categoryDrawer.category) {
        await adminCategoryService.updateCategory(categoryDrawer.category.id, data);
        setToast({ message: "Kategori tribun berhasil diperbarui", type: "success" });
      } else {
        await adminCategoryService.createCategory(eventId, data);
        setToast({ message: "Kategori tribun baru ditambahkan", type: "success" });
      }
      await fetchEvent();
    } catch (e) {
      setToast({ message: mapAdminError(e), type: "error" });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteConfirm || !eventId) return;
    setSubmitting(true);
    try {
      if (deleteConfirm.kind === "event") {
        await adminEventService.deleteEvent(deleteConfirm.id);
        setToast({ message: "Acara telah dihapus", type: "success" });
        setDeleteConfirm(null);
        navigate("/admin");
      } else {
        await adminCategoryService.deleteCategory(deleteConfirm.id);
        setToast({ message: "Kategori tribun telah dihapus", type: "success" });
        setDeleteConfirm(null);
        await fetchEvent();
      }
    } catch (e) {
      setToast({ message: mapAdminError(e), type: "error" });
      setDeleteConfirm(null);
    } finally {
      setSubmitting(false);
    }
  };

  const openEventModal = (ev?: EventWithCategories) => {
    setEventModal({
      open: true,
      mode: ev ? "edit" : "create",
      event: ev,
    });
  };

  const openCategoryDrawer = (cat?: EventCategoryRecord) => {
    setCategoryDrawer({
      open: true,
      mode: cat ? "edit" : "create",
      category: cat,
    });
  };

  const confirmDelete = (kind: "event" | "category", id: string, label: string) => {
    setDeleteConfirm({ open: true, kind, id, label });
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-admin-surface text-admin-on-surface font-body">
        <AdminNavbar onLogout={logout} />
        <main className="flex-1 max-w-[1280px] w-full mx-auto px-6 lg:px-10 py-8 flex flex-col gap-6">
          <div role="status" className="flex flex-col gap-6">
            <span className="sr-only">Memuat detail acara...</span>
            <AdminEventDetailSkeleton />
          </div>
        </main>
      </div>
    );
  }

  // Event not found (should have redirected, but guard anyway)
  if (!event) {
    return (
      <div className="min-h-screen flex flex-col bg-admin-surface text-admin-on-surface font-body">
        <AdminNavbar onLogout={logout} />
        <main className="flex-1 max-w-[1280px] w-full mx-auto px-6 lg:px-10 py-8 flex items-center justify-center">
          <p className="font-body text-body-md text-light-on-surface-variant">Acara tidak ditemukan.</p>
        </main>
      </div>
    );
  }

  const isFootball = event.type === "football";

  return (
    <div className="min-h-screen flex flex-col bg-admin-surface text-admin-on-surface font-body">
      {/* Sticky Navbar */}
      <AdminNavbar onLogout={logout} />

      {/* Page Content */}
      <main className="flex-1 max-w-[1280px] w-full mx-auto px-6 lg:px-10 py-8 flex flex-col gap-6">
        {/* Back Link Row */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            to="/admin"
            className="inline-flex cursor-pointer items-center gap-2 font-label text-label-lg text-brand-deep hover:text-brand-blue transition-colors duration-state-change"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              arrow_back
            </span>
            <span>Kembali ke Daftar Acara</span>
          </Link>
          <span className="font-label text-label-md text-light-on-surface-variant">
            Detail Acara &amp; Manajemen Kategori Tribun
          </span>
        </div>

        {/* Event Summary Banner Card */}
        <section className="bg-light-surface-container-lowest border border-admin-outline rounded-xl p-6 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row sm:items-center gap-5">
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
            <div className="flex flex-col gap-2">
              <div className="flex flex-wrap items-center gap-2.5">
                <span
                  className={`px-3 py-1 rounded-full font-label text-label-md ${
                    isFootball
                      ? "bg-brand-tint text-brand-deep"
                      : "bg-admin-surface text-admin-on-surface border border-admin-outline"
                  }`}
                >
                  {isFootball ? "Sepak Bola" : "Konser"}
                </span>
                <span className="bg-admin-surface border border-admin-outline text-admin-on-surface px-3 py-1 rounded-full font-mono text-mono-sm">
                  {event.id}
                </span>
              </div>
              <h1 className="font-headline text-headline-md text-admin-on-surface">
                {event.title}
              </h1>
              <div className="flex flex-wrap items-center gap-4 text-body-md text-light-on-surface-variant">
                <span className="inline-flex items-center gap-1.5 tabular-nums">
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    calendar_today
                  </span>
                  <span>{formatDate(event.eventDate)} · {event.eventTime} {event.timeZone}</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    location_on
                  </span>
                  <span>{event.venue}</span>
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => openEventModal(event)}
              disabled={submitting}
              className="inline-flex cursor-pointer items-center justify-center gap-2 border border-admin-outline bg-light-surface-container-lowest hover:bg-admin-surface text-admin-on-surface px-5 py-2.5 rounded-lg font-label text-label-lg transition-colors duration-state-change disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                edit
              </span>
              <span>Edit Acara</span>
            </button>
            <button
              type="button"
              onClick={() => openCategoryDrawer()}
              disabled={submitting}
              className="inline-flex cursor-pointer items-center justify-center gap-2 bg-brand-blue hover:bg-brand-deep text-light-on-primary px-5 py-2.5 rounded-lg font-label text-label-lg transition-colors duration-state-change disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                add
              </span>
              <span>Tambah Kategori Tribun</span>
            </button>
          </div>
        </section>

        {/* Event KPI Strip */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <KpiCard label="Kategori Tribun di Acara Ini" value={`${totalCategories} Kategori`} />
          <KpiCard label="Total Kuota Kursi" value={`${formatNumber(totalQuota)} Kursi`} />
          <KpiCard label="Sisa Kuota Tersedia" value={`${formatNumber(totalRemaining)} Kursi`} variant="brand" />
        </section>

        {/* Category Table Section */}
        <section className="flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-col gap-0.5">
              <h2 className="font-title text-title-lg text-admin-on-surface">Daftar Kategori Tribun</h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Kelola harga, gate masuk, dan kuota tiket per kategori untuk acara ini.
              </p>
            </div>

            <div className="w-full sm:w-64 flex items-center bg-light-surface-container-lowest border border-admin-outline focus-within:border-brand-blue rounded-lg px-3 py-1.5">
              <span className="material-symbols-outlined text-title-md text-light-on-surface-variant" aria-hidden="true">
                search
              </span>
              <input
                type="search"
                placeholder="Cari kategori atau gate..."
                 value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full border-0 bg-transparent px-2 py-1 font-body text-body-md text-admin-on-surface placeholder:text-light-on-surface-variant focus:ring-0"
              />
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl bg-light-surface-container-lowest border border-admin-outline shadow-sm">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-admin-outline bg-admin-surface">
                  <th className="p-4 font-label text-label-md text-admin-on-surface">Nama Kategori</th>
                  <th className="p-4 font-label text-label-md text-admin-on-surface">Gate Akses</th>
                  <th className="p-4 font-label text-label-md text-admin-on-surface">Harga Tiket</th>
                  <th className="p-4 font-label text-label-md text-admin-on-surface">Kuota (Sisa / Total)</th>
                  <th className="p-4 font-label text-label-md text-admin-on-surface">Status</th>
                  <th className="p-4 font-label text-label-md text-admin-on-surface text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-admin-outline text-body-md">
                {event.categories.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-4 text-center text-light-on-surface-variant">
                      Belum ada kategori tribun. Klik "Tambah Kategori Tribun" untuk memulai.
                    </td>
                  </tr>
                ) : (
                  filteredCategories.map((cat) => (
                    <tr key={cat.id} className="hover:bg-admin-surface transition-colors duration-state-change">
                      <td className="p-4 font-label text-label-lg text-admin-on-surface">{cat.name}</td>
                      <td className="p-4 font-label text-label-md text-light-on-surface-variant">{cat.gate}</td>
                      <td className="p-4 font-mono text-mono-sm text-admin-on-surface tabular-nums">{formatRupiah(cat.price)}</td>
                      <td className="p-4 font-mono text-mono-sm text-light-on-surface-variant tabular-nums">{formatNumber(cat.remaining)} / {formatNumber(cat.quota)}</td>
                      <td className="p-4">
                        {cat.remaining <= 0 ? (
                          <span className="inline-flex items-center gap-1.5 bg-light-surface-container-lowest border border-admin-outline text-danger px-3 py-1 rounded-full font-label text-label-md">
                            <span className="w-2 h-2 rounded-full bg-danger" />
                            Habis
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 bg-light-surface-container-lowest border border-admin-outline text-admin-on-surface px-3 py-1 rounded-full font-label text-label-md">
                            <span className="w-2 h-2 rounded-full bg-success" />
                            Tersedia
                          </span>
                        )}
                      </td>
                      <td className="p-4 text-right">
                        <div className="inline-flex items-center gap-2 justify-end">
                          <button
                            type="button"
                            disabled={submitting}
                            onClick={() => openCategoryDrawer(cat)}
                            className="cursor-pointer px-3 py-1.5 rounded-lg border border-admin-outline bg-light-surface-container-lowest hover:bg-admin-surface font-label text-label-md text-admin-on-surface disabled:cursor-not-allowed"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            disabled={submitting}
                            onClick={() => confirmDelete("category", cat.id, cat.name)}
                            className="cursor-pointer px-3 py-1.5 rounded-lg border border-admin-outline bg-light-surface-container-lowest hover:bg-admin-brand hover:text-light-on-primary font-label text-label-md text-admin-brand transition-colors disabled:cursor-not-allowed"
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
        </section>
      </main>

      {/* Modals & Drawer */}
      <EventModal
        open={eventModal.open}
        mode={eventModal.mode}
        event={eventModal.event}
        onClose={() => setEventModal({ open: false, mode: "create" })}
        onSubmit={handleEventSubmit}
      />

      <CategoryDrawer
        open={categoryDrawer.open}
        mode={categoryDrawer.mode}
        category={categoryDrawer.category}
        eventTitle={event.title}
        onClose={() => setCategoryDrawer({ open: false, mode: "create" })}
        onSubmit={handleCategorySubmit}
      />

      <DeleteConfirmDialog
        open={deleteConfirm?.open ?? false}
        title={deleteConfirm?.kind === "event" ? "Hapus Acara?" : "Hapus Kategori?"}
        desc={`Apakah Anda yakin ingin menghapus "${deleteConfirm?.label}"? Tindakan ini tidak dapat dibatalkan.`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteConfirm(null)}
        confirming={submitting}
      />

      <ToastNotification
        message={toast?.message ?? ""}
        type={toast?.type ?? "success"}
        visible={!!toast}
      />
    </div>
  );
};

export default AdminEventDetailPage;