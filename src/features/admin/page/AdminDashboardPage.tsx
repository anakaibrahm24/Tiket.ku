import { useState, useEffect, useCallback } from "react";
import { AdminNavbar } from "@/features/admin/components/AdminNavbar";
import { AdminSidebar } from "@/features/admin/components/AdminSidebar";
import { KpiCard } from "@/features/admin/components/KpiCard";
import { EventsTable } from "@/features/admin/components/EventsTable";
import { CategoriesTable } from "@/features/admin/components/CategoriesTable";
import { EventModal } from "@/features/admin/components/EventModal";
import { CategoryModal } from "@/features/admin/components/CategoryModal";
import { DeleteConfirmDialog } from "@/features/admin/components/DeleteConfirmDialog";
import { ToastNotification } from "@/features/admin/components/ToastNotification";
import { adminEventService } from "@/features/admin/service/eventService";
import { adminCategoryService } from "@/features/admin/service/categoryService";
import { mapAdminError } from "@/features/admin/service/errorMapper";
import { useSession } from "@/hooks/useSession";
import type { EventRecord, EventCategoryRecord } from "@/features/events/types/event.types";
import type { AdminEventInput, AdminCategoryInput } from "@/features/admin/schemas/adminSchemas";

type AdminTab = "events" | "categories";
type EventTypeFilter = "all" | "football" | "concert";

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

const AdminDashboardPage = () => {
  const { logout } = useSession();
  const [activeTab, setActiveTab] = useState<AdminTab>("events");

  // Data
  const [events, setEvents] = useState<EventRecord[]>([]);
  const [categories, setCategories] = useState<EventCategoryRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Filters
  const [eventTypeFilter, setEventTypeFilter] = useState<EventTypeFilter>("all");
  const [eventSearch, setEventSearch] = useState("");
  const [categoryEventFilter, setCategoryEventFilter] = useState<string>("all");

  // Modals
  const [eventModal, setEventModal] = useState<{
    open: boolean;
    mode: "create" | "edit";
    event?: EventRecord;
  }>({ open: false, mode: "create" });
  const [categoryModal, setCategoryModal] = useState<{
    open: boolean;
    mode: "create" | "edit";
    category?: EventCategoryRecord;
  }>({ open: false, mode: "create" });
  const [deleteConfirm, setDeleteConfirm] = useState<DeleteConfirmState | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  // KPI: total remaining quota
  const totalRemaining = categories.reduce(
    (sum, c) => sum + Math.max(0, c.quota - c.sold),
    0
  );

  // Data fetching
  const fetchEvents = useCallback(async () => {
    try {
      const data = await adminEventService.listEvents();
      setEvents(data);
    } catch (e) {
      setToast({ message: mapAdminError(e), type: "error" });
    }
  }, []);

  const fetchCategories = useCallback(async () => {
    try {
      // Load all categories for KPI + all-events view
      const allCategories: EventCategoryRecord[] = [];
      for (const event of events) {
        const cats = await adminCategoryService.listCategories(event.id);
        allCategories.push(...cats.map((c) => ({ ...c, eventId: event.id })));
      }
      setCategories(allCategories);
    } catch (e) {
      setToast({ message: mapAdminError(e), type: "error" });
    }
  }, [events]);

  useEffect(() => {
    const load = async () => {
      setIsLoading(true);
      await fetchEvents();
      await fetchCategories();
      setIsLoading(false);
    };
    load();
  }, [fetchEvents, fetchCategories]);

  // Toast auto-hide
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  // Filtered events
  const filteredEvents = events.filter((ev) => {
    const matchType = eventTypeFilter === "all" || ev.type === eventTypeFilter;
    const q = eventSearch.trim().toLowerCase();
    const matchQuery =
      !q || ev.title.toLowerCase().includes(q) || ev.venue.toLowerCase().includes(q);
    return matchType && matchQuery;
  });

  // Filtered categories
  const filteredCategories = categories.filter(
    (c) =>
      (categoryEventFilter === "all" || c.eventId === categoryEventFilter)
  );

  // Event handlers
  const handleEventSubmit = async (data: AdminEventInput) => {
    setSubmitting(true);
    try {
      if (eventModal.event) {
        await adminEventService.updateEvent(eventModal.event.id, data);
        setToast({ message: "Acara berhasil diperbarui", type: "success" });
      } else {
        await adminEventService.createEvent(data);
        setToast({ message: "Acara baru berhasil ditambahkan", type: "success" });
      }
      await fetchEvents();
      await fetchCategories();
    } catch (e) {
      setToast({ message: mapAdminError(e), type: "error" });
    } finally {
      setSubmitting(false);
    }
  };

  const handleCategorySubmit = async (data: AdminCategoryInput, eventId: string) => {
    setSubmitting(true);
    try {
      if (categoryModal.category) {
        await adminCategoryService.updateCategory(categoryModal.category.id, data);
        setToast({ message: "Kategori tribun berhasil diperbarui", type: "success" });
      } else {
        await adminCategoryService.createCategory(eventId, data);
        setToast({ message: "Kategori tribun baru ditambahkan", type: "success" });
      }
      await fetchCategories();
    } catch (e) {
      setToast({ message: mapAdminError(e), type: "error" });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteConfirm) return;
    setSubmitting(true);
    try {
      if (deleteConfirm.kind === "event") {
        await adminEventService.deleteEvent(deleteConfirm.id);
        setToast({ message: "Acara telah dihapus", type: "success" });
      } else {
        await adminCategoryService.deleteCategory(deleteConfirm.id);
        setToast({ message: "Kategori tribun telah dihapus", type: "success" });
      }
      setDeleteConfirm(null);
      await fetchEvents();
      await fetchCategories();
    } catch (e) {
      setToast({ message: mapAdminError(e), type: "error" });
      setDeleteConfirm(null);
    } finally {
      setSubmitting(false);
    }
  };

  const openEventModal = (event?: EventRecord) => {
    setEventModal({
      open: true,
      mode: event ? "edit" : "create",
      event,
    });
  };

  const openCategoryModal = (category?: EventCategoryRecord) => {
    setCategoryModal({
      open: true,
      mode: category ? "edit" : "create",
      category,
    });
  };

  const confirmDelete = (kind: "event" | "category", id: string, label: string) => {
    setDeleteConfirm({ open: true, kind, id, label });
  };

  return (
    <div className="min-h-screen flex flex-col bg-admin-surface text-admin-on-surface font-body">
      {/* Sticky Navbar */}
      <AdminNavbar onLogout={logout} />

      {/* Sidebar + Content Grid */}
      <div className="flex-1 max-w-[1280px] w-full mx-auto px-6 lg:px-10 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Sidebar */}
        <AdminSidebar activeTab={activeTab} onTabChange={setActiveTab} />

        {/* Main Content */}
        <main className="flex flex-col gap-6 lg:col-span-9">
          {/* KPI Strip */}
          <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <KpiCard label="Total Acara Terjadwal" value={`${events.length} Acara`} />
            <KpiCard label="Kategori Tribun Aktif" value={`${categories.length} Kategori`} />
            <KpiCard
              label="Sisa Kuota Tiket GBK"
              value={`${totalRemaining.toLocaleString("id-ID")} Tiket`}
              variant="brand"
            />
          </section>

          {/* VIEW 1: Events */}
          <section
            id="view-events"
            className={activeTab === "events" ? "flex flex-col gap-5" : "hidden"}
          >
            {/* Page Header */}
            <div className="bg-light-surface-container-lowest border border-admin-outline rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
              <div className="flex flex-col gap-1">
                <h1 className="font-headline text-headline-md text-admin-on-surface">
                  Kelola Acara
                </h1>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Tambah, edit, atau hapus acara pertandingan dan konser di kawasan GBK.
                </p>
              </div>
              <button
                type="button"
                onClick={() => openEventModal()}
                className="inline-flex items-center justify-center gap-2 bg-brand-blue hover:bg-brand-deep text-light-on-primary px-5 py-2.5 rounded-lg font-label text-label-lg transition-colors duration-state-change shrink-0"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  add
                </span>
                Tambah Acara
              </button>
            </div>

            {/* Filter Bar */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                {(["all", "football", "concert"] as const).map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => setEventTypeFilter(type)}
                    className={`px-4 py-2 rounded-lg font-label text-label-md transition-colors duration-state-change ${
                      eventTypeFilter === type
                        ? "bg-brand-blue text-light-on-primary"
                        : "bg-light-surface-container-lowest border border-admin-outline text-admin-on-surface hover:bg-admin-surface"
                    }`}
                  >
                    {type === "all" ? "Semua" : type === "football" ? "Sepak Bola" : "Konser"}
                  </button>
                ))}
              </div>

              <div className="w-full sm:w-64 flex items-center bg-light-surface-container-lowest border border-admin-outline focus-within:border-brand-blue rounded-lg px-3 py-1.5">
                <span
                  className="material-symbols-outlined text-title-md text-light-on-surface-variant"
                  aria-hidden="true"
                >
                  search
                </span>
                <input
                  type="search"
                  placeholder="Cari nama acara..."
                  value={eventSearch}
                  onChange={(e) => setEventSearch(e.target.value)}
                  className="w-full border-0 bg-transparent px-2 py-1 font-body text-body-md text-admin-on-surface placeholder:text-light-on-surface-variant focus:ring-0"
                />
              </div>
            </div>

            {/* Events Table */}
            {isLoading ? (
              <p className="font-body text-body-md text-light-on-surface-variant">
                Memuat acara...
              </p>
            ) : (
              <EventsTable
                events={filteredEvents}
                onEdit={openEventModal}
                onDelete={(ev) => confirmDelete("event", ev.id, ev.title)}
              />
            )}
          </section>

          {/* VIEW 2: Categories */}
          <section
            id="view-categories"
            className={activeTab === "categories" ? "flex flex-col gap-5" : "hidden"}
          >
            {/* Page Header */}
            <div className="bg-light-surface-container-lowest border border-admin-outline rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
              <div className="flex flex-col gap-1">
                <h1 className="font-headline text-headline-md text-admin-on-surface">
                  Kelola Kategori Tribun
                </h1>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Atur harga tiket, kuota total, dan sisa kursi untuk setiap acara di GBK.
                </p>
              </div>
              <button
                type="button"
                onClick={() => openCategoryModal()}
                className="inline-flex items-center justify-center gap-2 bg-brand-blue hover:bg-brand-deep text-light-on-primary px-5 py-2.5 rounded-lg font-label text-label-lg transition-colors duration-state-change shrink-0"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  add
                </span>
                Tambah Kategori
              </button>
            </div>

            {/* Event Filter */}
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <label
                  htmlFor="cat-event-filter"
                  className="font-label text-label-md text-admin-on-surface"
                >
                  Filter Acara:
                </label>
                <select
                  id="cat-event-filter"
                  value={categoryEventFilter}
                  onChange={(e) => setCategoryEventFilter(e.target.value)}
                  className="rounded-lg border border-admin-outline bg-light-surface-container-lowest px-3.5 py-2 font-body text-body-md text-admin-on-surface focus:border-brand-blue focus:ring-1 focus:ring-brand-blue"
                >
                  <option value="all">Semua Acara</option>
                  {events.map((ev) => (
                    <option key={ev.id} value={ev.id}>
                      {ev.title}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Categories Table */}
            {isLoading ? (
              <p className="font-body text-body-md text-light-on-surface-variant">
                Memuat kategori...
              </p>
            ) : (
              <CategoriesTable
                categories={filteredCategories}
                onEdit={openCategoryModal}
                onDelete={(cat) => confirmDelete("category", cat.id, cat.name)}
              />
            )}
          </section>
        </main>
      </div>

      {/* Modals */}
      <EventModal
        open={eventModal.open}
        mode={eventModal.mode}
        event={eventModal.event}
        onClose={() => setEventModal({ open: false, mode: "create" })}
        onSubmit={handleEventSubmit}
      />

      <CategoryModal
        open={categoryModal.open}
        mode={categoryModal.mode}
        category={categoryModal.category}
        events={events}
        defaultEventId={categoryModal.category?.eventId}
        onClose={() => setCategoryModal({ open: false, mode: "create" })}
        onSubmit={handleCategorySubmit}
      />

      <DeleteConfirmDialog
        open={deleteConfirm?.open ?? false}
        title={
          deleteConfirm?.kind === "event"
            ? "Hapus Acara?"
            : "Hapus Kategori?"
        }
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

export default AdminDashboardPage;