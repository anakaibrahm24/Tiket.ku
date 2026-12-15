import { useState, useEffect, useCallback, useMemo } from "react";
import { AdminNavbar } from "@/features/admin/components/AdminNavbar";
import { KpiCard } from "@/features/admin/components/KpiCard";
import { EventsTable } from "@/features/admin/components/EventsTable";
import { EventModal } from "@/features/admin/components/EventModal";
import { DeleteConfirmDialog } from "@/features/admin/components/DeleteConfirmDialog";
import { ToastNotification } from "@/features/admin/components/ToastNotification";
import { adminEventService } from "@/features/admin/service/eventService";
import { mapAdminError } from "@/features/admin/service/errorMapper";
import { useSession } from "@/hooks/useSession";
import type { EventRecord } from "@/features/events/types/event.types";
import type { AdminEventInput } from "@/features/admin/schemas/adminSchemas";
import { useNavigate } from "react-router-dom";

type EventTypeFilter = "all" | "football" | "concert";

interface DeleteConfirmState {
  open: boolean;
  kind: "event";
  id: string;
  label: string;
}

interface ToastState {
  message: string;
  type: "success" | "error";
}

const AdminDashboardPage = () => {
  const { logout } = useSession();
  const navigate = useNavigate();

  // Data
  const [events, setEvents] = useState<EventRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Filters
  const [eventTypeFilter, setEventTypeFilter] = useState<EventTypeFilter>("all");
  const [eventSearch, setEventSearch] = useState("");

  // Modals
  const [eventModal, setEventModal] = useState<{
    open: boolean;
    mode: "create" | "edit";
    event?: EventRecord;
  }>({ open: false, mode: "create" });
  const [deleteConfirm, setDeleteConfirm] = useState<DeleteConfirmState | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  // Data fetching
  const refreshAll = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await adminEventService.listEvents();
      setEvents(data);
    } catch (e) {
      setToast({ message: mapAdminError(e), type: "error" });
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshAll();
  }, [refreshAll]);

  // Toast auto-hide
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  // KPI values computed from events
  const totalCategories = useMemo(() =>
    events.reduce((sum, ev) => sum + (ev.categories?.length ?? 0), 0),
    [events]
  );
  const totalRemaining = useMemo(() =>
    events.reduce((sum, ev) => sum + (ev.categories?.reduce((s, c) => s + (c.remaining ?? 0), 0) ?? 0), 0),
    [events]
  );

  // Filtered events
  const filteredEvents = useMemo(() =>
    events.filter((ev) => {
      const matchType = eventTypeFilter === "all" || ev.type === eventTypeFilter;
      const q = eventSearch.trim().toLowerCase();
      const matchQuery =
        !q || ev.title.toLowerCase().includes(q) || ev.venue.toLowerCase().includes(q);
      return matchType && matchQuery;
    }),
    [events, eventTypeFilter, eventSearch]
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
      await refreshAll();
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
      await adminEventService.deleteEvent(deleteConfirm.id);
      setToast({ message: "Acara telah dihapus", type: "success" });
      setDeleteConfirm(null);
      await refreshAll();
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

  const confirmDelete = (id: string, label: string) => {
    setDeleteConfirm({ open: true, kind: "event", id, label });
  };

  return (
    <div className="min-h-screen flex flex-col bg-admin-surface text-admin-on-surface font-body">
      {/* Sticky Navbar */}
      <AdminNavbar onLogout={logout} />

      {/* Main Content */}
      <div className="flex-1 max-w-[1280px] w-full mx-auto px-6 lg:px-10 py-8 flex flex-col gap-6">
        <main className="flex flex-col gap-6">
          {/* KPI Strip */}
          <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <KpiCard label="Total Acara Terjadwal" value={`${events.length} Acara`} />
            <KpiCard label="Kategori Tribun Aktif" value={`${totalCategories} Kategori`} />
            <KpiCard label="Sisa Kuota Tiket GBK" value={`${totalRemaining.toLocaleString("id-ID")} Tiket`} variant="brand" />
          </section>

          {/* VIEW 1: Events */}
          <section id="view-events" className="flex flex-col gap-5">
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
                onDelete={(ev) => confirmDelete(ev.id, ev.title)}
                onNavigate={(id) => navigate(`/admin/events/${id}`)}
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

      <DeleteConfirmDialog
        open={deleteConfirm?.open ?? false}
        title="Hapus Acara?"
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