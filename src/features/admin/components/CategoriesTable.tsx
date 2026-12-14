import type { EventCategoryRecord, EventRecord } from "@/features/events/types/event.types";

const priceFormatter = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

interface CategoriesTableProps {
  categories: EventCategoryRecord[];
  events: EventRecord[];
  onEdit: (category: EventCategoryRecord) => void;
  onDelete: (category: EventCategoryRecord) => void;
}

export const CategoriesTable = ({ categories, events, onEdit, onDelete }: CategoriesTableProps) => {
  const eventTitleMap = new Map(events.map((e) => [e.id, e.title]));

  return (
    <div className="overflow-x-auto rounded-xl bg-light-surface-container-lowest border border-admin-outline shadow-sm">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-admin-outline bg-admin-surface">
            <th className="p-4 font-label text-label-md text-admin-on-surface">Kategori</th>
            <th className="p-4 font-label text-label-md text-admin-on-surface">Harga</th>
            <th className="p-4 font-label text-label-md text-admin-on-surface">
              Kuota (Sisa / Total)
            </th>
            <th className="p-4 font-label text-label-md text-admin-on-surface">Acara</th>
            <th className="p-4 font-label text-label-md text-admin-on-surface text-right">Aksi</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-admin-outline text-body-md">
          {categories.length === 0 ? (
            <tr>
              <td colSpan={5} className="p-4 text-center text-light-on-surface-variant">
                Belum ada kategori.
              </td>
            </tr>
          ) : (
            categories.map((category) => (
              <tr key={category.id} className="hover:bg-admin-surface transition-colors duration-state-change">
                <td className="p-4 font-label text-label-lg text-admin-on-surface">
                  {category.name}
                </td>
                <td className="p-4 font-mono text-mono-sm text-admin-on-surface tabular-nums">
                  {priceFormatter.format(category.price)}
                </td>
                <td className="p-4 font-mono text-mono-sm text-light-on-surface-variant tabular-nums">
                  {category.remaining.toLocaleString("id-ID")} / {category.quota.toLocaleString("id-ID")}
                </td>
                <td className="p-4 text-light-on-surface-variant">
                  {eventTitleMap.get(category.eventId) ?? "—"}
                </td>
                <td className="p-4 text-right">
                  <div className="inline-flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onEdit(category)}
                      className="px-3 py-1.5 rounded-lg border border-admin-outline bg-light-surface-container-lowest hover:bg-admin-surface font-label text-label-md text-admin-on-surface"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(category)}
                      className="px-3 py-1.5 rounded-lg border border-admin-outline bg-light-surface-container-lowest hover:bg-admin-brand hover:text-light-on-primary font-label text-label-md text-admin-brand transition-colors"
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
  );
};

export default CategoriesTable;