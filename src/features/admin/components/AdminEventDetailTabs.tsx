import { useState, useEffect } from "react";
import { KpiCard } from "@/features/admin/components/KpiCard";
import type { EventWithCategories, EventCategoryRecord } from "@/features/events/types/event.types";

interface AdminEventDetailTabsProps {
  event: EventWithCategories;
  onCategoryCreate: () => void;
  onCategoryEdit: (category: EventCategoryRecord) => void;
  onCategoryDelete: (kind: "category", id: string, label: string) => void;
  submitting: boolean;
}

type ActiveTab = "info" | "tribun";

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });

const formatRupiah = (n: number) =>
  new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(n);

const formatNumber = (n: number) => n.toLocaleString("id-ID");

const getProgressColor = (pct: number): "success" | "warning" | "danger" =>
  pct >= 90 ? "danger" : pct >= 70 ? "warning" : "success";

const progressColorClass = (color: "success" | "warning" | "danger") =>
  color === "success" ? "bg-brand-blue" : color === "warning" ? "bg-warning" : "bg-danger";

const initialTabFromHash = (): ActiveTab => {
  if (typeof window === "undefined") return "info";
  const hash = window.location.hash.slice(1);
  const params = new URLSearchParams(hash);
  return params.get("tab") === "tribun" ? "tribun" : "info";
};

export const AdminEventDetailTabs = ({
  event,
  onCategoryCreate,
  onCategoryEdit,
  onCategoryDelete,
  submitting,
}: AdminEventDetailTabsProps) => {
  const [activeTab, setActiveTab] = useState<ActiveTab>(() => initialTabFromHash());

  useEffect(() => {
    const onHashChange = () => {
      const tab = initialTabFromHash();
      setActiveTab(tab);
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  const handleTabClick = (tab: ActiveTab) => {
    setActiveTab(tab);
    window.location.hash = `tab=${tab}`;
  };

  const totalCategories = event.categories.length;
  const totalQuota = event.categories.reduce((sum, c) => sum + c.quota, 0);
  const totalRemaining = event.categories.reduce((sum, c) => sum + c.remaining, 0);

  return (
    <>
      {/* Tab Bar - standalone at top per spec §4.4 */}
      <nav role="tablist" className="flex border-b border-light-outline-variant mb-6" aria-label="Detail Acara">
        <button
          role="tab"
          id="tab-info"
          aria-controls="panel-info"
          aria-selected={activeTab === "info"}
          data-tab="info"
          className={`px-4 py-3 font-label text-label-lg border-b-2 transition-colors duration-150 ${
            activeTab === "info"
              ? "text-brand-blue border-brand-blue"
              : "text-light-outline hover:text-light-on-surface"
          }`}
          onClick={() => handleTabClick("info")}
        >
          Info Acara
        </button>
        <button
          role="tab"
          id="tab-tribun"
          aria-controls="panel-tribun"
          aria-selected={activeTab === "tribun"}
          data-tab="tribun"
          className={`px-4 py-3 font-label text-label-lg border-b-2 transition-colors duration-150 ${
            activeTab === "tribun"
              ? "text-brand-blue border-brand-blue"
              : "text-light-outline hover:text-light-on-surface"
          }`}
          onClick={() => handleTabClick("tribun")}
        >
          Kelola Tribun
        </button>
      </nav>

      {/* Tab Panels - each in its own card per spec */}
      <div
        role="tabpanel"
        aria-labelledby="tab-info"
        id="panel-info"
        hidden={activeTab !== "info"}
        className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6 animate-fade-in"
      >
        {activeTab === "info" && (
          <div className="space-y-5">
            {/* Read-only fields grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Nama Acara */}
              <div className="space-y-1.5">
                <label className="font-label text-label-md text-light-on-surface-variant">Nama Acara</label>
                <input
                  type="text"
                  value={event.title}
                  readOnly
                  className="rounded-lg border border-light-outline-variant bg-light-surface-container px-3.5 py-2.5 text-body-md text-light-on-surface font-body"
                  aria-label="Nama Acara"
                />
              </div>

              {/* Tipe Acara */}
              <div className="space-y-1.5">
                <label className="font-label text-label-md text-light-on-surface-variant">Tipe Acara</label>
                <input
                  type="text"
                  value={event.type === "football" ? "Sepak Bola" : "Konser"}
                  readOnly
                  className="rounded-lg border border-light-outline-variant bg-light-surface-container px-3.5 py-2.5 text-body-md text-light-on-surface font-body"
                  aria-label="Tipe Acara"
                />
              </div>

              {/* Tanggal */}
              <div className="space-y-1.5">
                <label className="font-label text-label-md text-light-on-surface-variant">Tanggal</label>
                <input
                  type="text"
                  value={formatDate(event.eventDate)}
                  readOnly
                  className="rounded-lg border border-light-outline-variant bg-light-surface-container px-3.5 py-2.5 text-body-md text-light-on-surface font-body"
                  aria-label="Tanggal Acara"
                />
              </div>

              {/* Waktu */}
              <div className="space-y-1.5">
                <label className="font-label text-label-md text-light-on-surface-variant">Waktu</label>
                <input
                  type="text"
                  value={`${event.eventTime} ${event.timeZone}`}
                  readOnly
                  className="rounded-lg border border-light-outline-variant bg-light-surface-container px-3.5 py-2.5 text-body-md text-light-on-surface font-body"
                  aria-label="Waktu Acara"
                />
              </div>

              {/* Venue */}
              <div className="md:col-span-2 space-y-1.5">
                <label className="font-label text-label-md text-light-on-surface-variant">Venue</label>
                <input
                  type="text"
                  value={event.venue}
                  readOnly
                  className="rounded-lg border border-light-outline-variant bg-light-surface-container px-3.5 py-2.5 text-body-md text-light-on-surface font-body"
                  aria-label="Venue"
                />
              </div>

              {/* URL Gambar */}
              <div className="md:col-span-2 space-y-1.5">
                <label className="font-label text-label-md text-light-on-surface-variant">URL Gambar</label>
                <input
                  type="text"
                  value={event.imageUrl ?? "-"}
                  readOnly
                  className="rounded-lg border border-light-outline-variant bg-light-surface-container px-3.5 py-2.5 text-body-md text-light-on-surface font-body"
                  aria-label="URL Gambar"
                />
              </div>

              {/* Deskripsi */}
              <div className="md:col-span-2 space-y-1.5">
                <label className="font-label text-label-md text-light-on-surface-variant">Deskripsi</label>
                <textarea
                  value={event.description ?? "-"}
                  readOnly
                  rows={4}
                  className="rounded-lg border border-light-outline-variant bg-light-surface-container px-3.5 py-2.5 text-body-md text-light-on-surface font-body resize-none"
                  aria-label="Deskripsi Acara"
                />
              </div>
            </div>

            {/* Edit Info Acara button */}
            <div className="pt-2 flex justify-end">
              <button
                type="button"
                disabled={submitting}
                className="btn btn-primary"
                onClick={() => {
                  // EventModal will be opened via parent handler
                  // This is a placeholder - actual handler passed from parent
                }}
              >
                {submitting ? "Menyimpan..." : "Edit Info Acara"}
              </button>
            </div>
          </div>
        )}
      </div>

      <div
        role="tabpanel"
        aria-labelledby="tab-tribun"
        id="panel-tribun"
        hidden={activeTab !== "tribun"}
        className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6 animate-fade-in"
      >
        {activeTab === "tribun" && (
          <div className="space-y-6">
            {/* Toolbar */}
            <div className="flex items-center justify-between">
              <h2 className="font-headline text-title-lg text-admin-on-surface">Kelola Tribun</h2>
              <button
                type="button"
                disabled={submitting}
                className="btn btn-primary"
                onClick={onCategoryCreate}
              >
                {submitting ? "Menyimpan..." : "Tambah Kategori"}
              </button>
            </div>

            {/* Stats Row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <KpiCard label="Total Kategori" value={formatNumber(totalCategories)} variant="brand" />
              <KpiCard label="Kuota Total" value={formatNumber(totalQuota)} />
              <KpiCard label="Sisa Tiket" value={formatNumber(totalRemaining)} />
            </div>

            {/* Table */}
            <div className="overflow-x-auto rounded-xl border border-light-outline-variant bg-light-surface-container-lowest">
              <table className="w-full" role="table">
                <thead className="bg-admin-surface border-b border-admin-outline">
                  <tr>
                    <th className="px-4 py-3 text-label-md text-admin-on-surface uppercase tracking-wider text-left">Nama Kategori</th>
                    <th className="px-4 py-3 text-label-md text-admin-on-surface uppercase tracking-wider text-right">Harga</th>
                    <th className="px-4 py-3 text-label-md text-admin-on-surface uppercase tracking-wider text-right">Kuota</th>
                    <th className="px-4 py-3 text-label-md text-admin-on-surface uppercase tracking-wider text-right">Terjual</th>
                    <th className="px-4 py-3 text-label-md text-admin-on-surface uppercase tracking-wider text-right">Sisa</th>
                    <th className="px-4 py-3 text-label-md text-admin-on-surface uppercase tracking-wider text-left">Level Terjual</th>
                    <th className="px-4 py-3 text-label-md text-admin-on-surface uppercase tracking-wider text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-admin-outline">
                  {event.categories.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-8 text-center text-body-md text-light-on-surface-variant">
                        Belum ada kategori tribun. Klik "Tambah Kategori" untuk memulai.
                      </td>
                    </tr>
                  ) : (
                    event.categories.map((cat) => {
                      const pct = cat.quota > 0 ? Math.round((cat.sold / cat.quota) * 100) : 0;
                      const clampedPct = Math.min(pct, 100);
                      const progressColor = getProgressColor(clampedPct);
                      return (
                        <tr key={cat.id} className="hover:bg-admin-surface transition-colors duration-150">
                          <td className="px-4 py-3 font-label text-label-lg text-admin-on-surface">{cat.name}</td>
                          <td className="px-4 py-3 font-mono text-mono-sm tabular-nums text-right text-light-on-surface">
                            {formatRupiah(cat.price)}
                          </td>
                          <td className="px-4 py-3 font-mono text-mono-sm tabular-nums text-right text-light-on-surface-variant">
                            {formatNumber(cat.quota)}
                          </td>
                          <td className="px-4 py-3 font-mono text-mono-sm tabular-nums text-right text-light-on-surface-variant">
                            {formatNumber(cat.sold)}
                          </td>
                          <td className="px-4 py-3 font-mono text-mono-sm tabular-nums text-right text-light-on-surface">
                            {formatNumber(cat.remaining)}
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-3 min-w-[200px]">
                              <div className="flex-1 h-1.5 bg-light-surface-container rounded-full overflow-hidden" role="progressbar" aria-valuenow={clampedPct} aria-valuemin={0} aria-valuemax={100} aria-label={`${cat.name} level terjual ${clampedPct}%`}>
                                <div
                                  className={`h-full rounded-full transition-all duration-300 ${progressColorClass(progressColor)}`}
                                  style={{ width: `${clampedPct}%` }}
                                />
                              </div>
                              <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums w-12 text-right">
                                {clampedPct}%
                              </span>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-center">
                            <div className="inline-flex gap-2 justify-center">
                              <button
                                type="button"
                                disabled={submitting}
                                className="btn btn-secondary btn-sm"
                                onClick={() => onCategoryEdit(cat)}
                                aria-label={`Edit kategori ${cat.name}`}
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                disabled={submitting}
                                className="btn btn-danger btn-sm"
                                onClick={() => onCategoryDelete("category", cat.id, cat.name)}
                                aria-label={`Hapus kategori ${cat.name}`}
                              >
                                Hapus
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default AdminEventDetailTabs;