import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { AdminNavbar } from "@/features/admin/components/AdminNavbar";
import { EventModal } from "@/features/admin/components/EventModal";
import { CategoryModal } from "@/features/admin/components/CategoryModal";
import { DeleteConfirmDialog } from "@/features/admin/components/DeleteConfirmDialog";
import { ToastNotification } from "@/features/admin/components/ToastNotification";
import { EventHeaderCard } from "@/features/admin/components/EventHeaderCard";
import { AdminEventDetailTabs } from "@/features/admin/components/AdminEventDetailTabs";
import { adminEventService } from "@/features/admin/service/eventService";
import { adminCategoryService } from "@/features/admin/service/categoryService";
import { mapAdminError } from "@/features/admin/service/errorMapper";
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

const AdminEventDetailPage = () => {
  const { eventId } = useParams<{ eventId: string }>();
  const navigate = useNavigate();
  const { logout } = useSession();

  // Data
  const [event, setEvent] = useState<EventWithCategories | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Mobile sidebar drawer
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Modals
  const [eventModal, setEventModal] = useState<{
    open: boolean;
    mode: "create" | "edit";
    event?: EventWithCategories;
  }>({ open: false, mode: "create" });
  const [categoryModal, setCategoryModal] = useState<{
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

  const handleCategorySubmit = async (data: AdminCategoryInput, targetEventId: string) => {
    setSubmitting(true);
    try {
      if (categoryModal.category) {
        await adminCategoryService.updateCategory(categoryModal.category.id, data);
        setToast({ message: "Kategori tribun berhasil diperbarui", type: "success" });
      } else {
        await adminCategoryService.createCategory(targetEventId, data);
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

  const openCategoryModal = (cat?: EventCategoryRecord) => {
    setCategoryModal({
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
        <main className="flex-1 max-w-[1280px] w-full mx-auto px-6 lg:px-10 py-8 flex items-center justify-center">
          <p className="font-body text-body-md text-light-on-surface-variant">Memuat detail acara...</p>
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

  return (
    <div className="min-h-screen flex flex-col bg-admin-surface text-admin-on-surface font-body">
      {/* Sticky Navbar */}
      <AdminNavbar onLogout={logout} />

      {/* Page Content */}
      <main className="flex-1 max-w-[1280px] w-full mx-auto px-6 lg:px-10 py-8">
        {/* Breadcrumb with back button and mobile drawer toggle */}
        <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-1.5 font-label text-label-md text-light-on-surface-variant">
          <button
            type="button"
            onClick={() => navigate("/admin")}
            className="flex items-center gap-1.5 text-brand-blue hover:text-brand-deep transition-colors duration-state-change lg:hidden"
            aria-label="Kembali ke daftar acara"
          >
            <span className="material-symbols-outlined text-lg">arrow_back</span>
            <span>Kembali</span>
          </button>
          <Link to="/admin" className="hidden lg:inline-flex text-brand-blue hover:text-brand-deep transition-colors duration-state-change">
            Acara
          </Link>
          <span aria-hidden="true" className="hidden lg:inline">/</span>
          <span className="text-light-on-surface truncate max-w-[300px]">{event.title}</span>
          {/* Mobile sidebar toggle */}
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="ml-auto lg:hidden p-2 rounded-lg hover:bg-light-surface-container transition-colors duration-state-change"
            aria-label="Buka detail acara"
            aria-expanded={sidebarOpen}
          >
            <span className="material-symbols-outlined text-lg text-light-on-surface">info</span>
          </button>
        </nav>

        {/* 2-Column Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Sidebar - Event Header Card (hidden on mobile, shown on lg+) */}
          <aside className="hidden lg:block lg:col-span-3">
            <EventHeaderCard
              event={event}
              onEdit={() => openEventModal(event)}
              onDelete={() => confirmDelete("event", event.id, event.title)}
            />
          </aside>

          {/* Main Content - Tabs */}
          <section className="lg:col-span-9">
            <AdminEventDetailTabs
              event={event}
              onCategoryCreate={() => openCategoryModal()}
              onCategoryEdit={openCategoryModal}
              onCategoryDelete={confirmDelete}
              submitting={submitting}
            />
          </section>
        </div>

        {/* Mobile Sidebar Drawer */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 z-50 lg:hidden"
            role="dialog"
            aria-modal="true"
            aria-labelledby="drawer-title"
          >
            {/* Overlay */}
            <div
              className="fixed inset-0 bg-light-inverse-surface/60"
              onClick={() => setSidebarOpen(false)}
              aria-hidden="true"
            />
            {/* Drawer Panel */}
            <div className="fixed inset-y-0 right-0 w-full max-w-sm bg-light-surface-container-lowest border-l border-light-outline-variant shadow-lg overflow-y-auto duration-surface-enter ease-surface-enter">
              <div className="p-4 border-b border-light-outline-variant">
                <h2 id="drawer-title" className="font-headline text-title-lg text-admin-on-surface">Detail Acara</h2>
              </div>
              <EventHeaderCard
                event={event}
                onEdit={() => {
                  openEventModal(event);
                  setSidebarOpen(false);
                }}
                onDelete={() => {
                  confirmDelete("event", event.id, event.title);
                  setSidebarOpen(false);
                }}
                showBackButton
                onBack={() => setSidebarOpen(false)}
              />
            </div>
          </div>
        )}
      </main>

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
        events={event ? [event] : []}
        defaultEventId={eventId ?? undefined}
        onClose={() => setCategoryModal({ open: false, mode: "create" })}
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