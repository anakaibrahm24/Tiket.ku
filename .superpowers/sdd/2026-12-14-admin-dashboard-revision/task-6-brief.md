# Task 6: Create `CategoryManagementTab` Component

## Plan Context
- **Plan:** docs/superpowers/plans/2026-12-14-admin-dashboard-revision-plan.md
- **Spec:** docs/superpowers/specs/2026-12-14-admin-event-detail-design.md (Sections 4.6, 3.2, 3.3)
- **Goal:** Stats row (3 KPI cards) + tribun table with progress bars + create/edit/delete actions. Used inside `AdminEventDetailTabs` Tab 2.

## Requirements

### Create file: `src/features/admin/components/CategoryManagementTab.tsx`

**Props:**
```typescript
interface CategoryManagementTabProps {
  event: EventWithCategories;
  onCreate: () => void;
  onEdit: (category: EventCategoryRecord) => void;
  onDelete: (kind: "category", id: string, label: string) => void;
  submitting: boolean;
}
```

**Content (per spec §4.6):**
- Container: `space-y-6`
- **Stats Row**: `grid grid-cols-1 sm:grid-cols-3 gap-3` — 3 KPI cards using `KpiCard`:
  - Total Kategori: `event.categories.length` (variant "brand")
  - Kuota Total: `categories.reduce((s, c) => s + c.quota, 0)`
  - Sisa Tiket: `categories.reduce((s, c) => s + c.quota - c.sold, 0)`
- **Table Container**: `bg-light-surface-container-lowest border border-light-outline-variant rounded-xl shadow-sm overflow-hidden`
  - Toolbar: `p-4 border-b border-light-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-3`
    - Title: `font-title text-title-lg text-admin-on-surface` — "Kategori Tribun"
    - "Tambah Kategori" button: `btn btn-primary shrink-0` (disabled when `submitting`)
  - Table: `overflow-x-auto` → `table className="w-full"`
    - Header: `bg-admin-surface border-b border-admin-outline`, cells `px-4 py-3 text-label-md text-admin-on-surface uppercase tracking-wider`
    - Columns: Nama Kategori, Harga, Kuota, Terjual, Sisa, Level Terjual, Aksi
    - Body: `divide-y divide-admin-outline`, hover `bg-admin-surface`
    - Rows: map `event.categories`
      - Progress bar: `flex items-center gap-3 min-w-[200px]` → track `flex-1 h-1.5 bg-light-surface-container rounded-full overflow-hidden`, bar `h-full rounded-full transition-all duration-300` + color class
      - Color logic: `<70%` → `bg-brand-blue`, `70-90%` → `bg-warning`, `>90%` → `bg-danger`
      - % label: `font-mono text-mono-sm text-light-on-surface-variant tabular-nums w-12 text-right`
      - Actions: `inline-flex gap-2 justify-center` → Edit (`btn btn-secondary btn-sm`), Hapus (`btn btn-danger btn-sm`), both disabled when `submitting`
    - Empty state: `Belum ada kategori tribun. Klik "Tambah Kategori" untuk memulai.`

**Helper functions:**
- `formatRupiah(n: number)` — `new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(n)`
- `formatNumber(n: number)` — `n.toLocaleString("id-ID")`
- `getProgressColor(pct: number)` — `pct >= 90 ? "danger" : pct >= 70 ? "warning" : "primary"`

**Design tokens (per spec §3):**
- Card: `bg-light-surface-container-lowest border border-light-outline-variant rounded-xl shadow-sm`
- Table: `overflow-x-auto`, header `bg-admin-surface border-b border-admin-outline`
- Progress bar: `h-1.5 bg-light-surface-container rounded-full overflow-hidden`
- KPI card: `bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5 shadow-sm` (brand: `border-brand-blue`)

**Imports:**
- `EventWithCategories`, `EventCategoryRecord` from `@/features/events/types/event.types`
- `KpiCard` from `@/features/admin/components/KpiCard`

**Commit message:** `feat(admin): add CategoryManagementTab component`

## Report File
Write full report to: `.superpowers/sdd/2026-12-14-admin-dashboard-revision/task-6-report.md`

Return only: status, commits, one-line test summary, concerns.