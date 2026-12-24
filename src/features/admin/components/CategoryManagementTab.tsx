import type { EventWithCategories, EventCategoryRecord } from "@/features/events/types/event.types";
import { KpiCard } from "@/features/admin/components/KpiCard";

interface CategoryManagementTabProps {
  event: EventWithCategories;
  onCreate: () => void;
  onEdit: (category: EventCategoryRecord) => void;
  onDelete: (kind: "category", id: string, label: string) => void;
  submitting: boolean;
}

const formatRupiah = (n: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(n);

const formatNumber = (n: number) => n.toLocaleString("id-ID");

const getProgressColor = (pct: number): "primary" | "warning" | "danger" =>
  pct >= 90 ? "danger" : pct >= 70 ? "warning" : "primary";

export const CategoryManagementTab = ({
  event,
  onCreate,
  onEdit,
  onDelete,
  submitting,
}: CategoryManagementTabProps) => {
  const categories = event.categories;
  const totalCategories = categories.length;
  const totalQuota = categories.reduce((s, c) => s + c.quota, 0);
  const remainingTickets = categories.reduce((s, c) => s + c.quota - c.sold, 0);

  return (
    <div className="space-y-6">
      {/* Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <KpiCard
          label="Total Kategori"
          value={formatNumber(totalCategories)}
          variant="brand"
        />
        <KpiCard
          label="Kuota Total"
          value={formatNumber(totalQuota)}
        />
        <KpiCard
          label="Sisa Tiket"
          value={formatNumber(remainingTickets)}
        />
      </div>

      {/* Table Container */}
      <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl shadow-sm overflow-hidden">
        {/* Toolbar */}
        <div className="p-4 border-b border-light-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h3 className="font-title text-title-lg text-admin-on-surface">
            Kategori Tribun
          </h3>
          <button
            type="button"
            className="btn btn-primary shrink-0 cursor-pointer"
            onClick={onCreate}
            disabled={submitting}
          >
            Tambah Kategori
          </button>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-admin-surface border-b border-admin-outline">
                <th className="px-4 py-3 text-label-md text-admin-on-surface uppercase tracking-wider text-left">
                  Nama Kategori
                </th>
                <th className="px-4 py-3 text-label-md text-admin-on-surface uppercase tracking-wider text-right">
                  Harga
                </th>
                <th className="px-4 py-3 text-label-md text-admin-on-surface uppercase tracking-wider text-right">
                  Kuota
                </th>
                <th className="px-4 py-3 text-label-md text-admin-on-surface uppercase tracking-wider text-right">
                  Terjual
                </th>
                <th className="px-4 py-3 text-label-md text-admin-on-surface uppercase tracking-wider text-right">
                  Sisa
                </th>
                <th className="px-4 py-3 text-label-md text-admin-on-surface uppercase tracking-wider text-left">
                  Level Terjual
                </th>
                <th className="px-4 py-3 text-label-md text-admin-on-surface uppercase tracking-wider text-center">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-admin-outline">
              {categories.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-12 text-center text-body-md text-light-on-surface-variant"
                  >
                    Belum ada kategori tribun. Klik "Tambah Kategori" untuk memulai.
                  </td>
                </tr>
              ) : (
                categories.map((category) => {
                  const pct = category.quota > 0 ? (category.sold / category.quota) * 100 : 0;
                  const clampedPct = Math.min(pct, 100);
                  const progressColor = getProgressColor(clampedPct);
                  const remaining = category.quota - category.sold;

                  return (
                    <tr
                      key={category.id}
                      className="hover:bg-admin-surface transition-colors duration-150"
                    >
                      <td className="px-4 py-3 font-label text-label-lg text-admin-on-surface">
                        {category.name}
                      </td>
                      <td className="px-4 py-3 font-mono text-mono-sm tabular-nums text-right text-light-on-surface">
                        {formatRupiah(category.price)}
                      </td>
                      <td className="px-4 py-3 font-mono text-mono-sm tabular-nums text-right text-light-on-surface-variant">
                        {formatNumber(category.quota)}
                      </td>
                      <td className="px-4 py-3 font-mono text-mono-sm tabular-nums text-right text-light-on-surface-variant">
                        {formatNumber(category.sold)}
                      </td>
                      <td className="px-4 py-3 font-mono text-mono-sm tabular-nums text-right text-light-on-surface">
                        {formatNumber(remaining)}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3 min-w-[200px]">
                          <div className="flex-1 h-1.5 bg-light-surface-container rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all duration-300 ${
                                progressColor === "danger"
                                  ? "bg-danger"
                                  : progressColor === "warning"
                                  ? "bg-warning"
                                  : "bg-brand-blue"
                              }`}
                              style={{ width: `${clampedPct}%` }}
                            />
                          </div>
                          <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums w-12 text-right">
                            {clampedPct.toFixed(0)}%
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="inline-flex gap-2 justify-center">
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => onEdit(category)}
                            disabled={submitting}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            onClick={() => onDelete("category", category.id, category.name)}
                            disabled={submitting}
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
    </div>
  );
};

export default CategoryManagementTab;