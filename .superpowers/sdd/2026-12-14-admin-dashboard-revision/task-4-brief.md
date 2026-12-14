# Task 4: Create `AdminEventDetailTabs` Component

## Plan Context
- **Plan:** docs/superpowers/plans/2026-12-14-admin-dashboard-revision-plan.md
- **Spec:** docs/superpowers/specs/2026-12-14-admin-event-detail-design.md (Sections 4.4, 4.5, 5)
- **Goal:** Tab bar + two tab panels (Info Acara, Kelola Tribun) — URL hash sync, fade-in animation.

## Requirements

### Create file: `src/features/admin/components/AdminEventDetailTabs.tsx`

**Props:**
```typescript
interface AdminEventDetailTabsProps {
  event: EventWithCategories;
  onCategoryCreate: () => void;
  onCategoryEdit: (category: EventCategoryRecord) => void;
  onCategoryDelete: (kind: "category", id: string, label: string) => void;
  submitting: boolean;
}
```

**Structure:**
1. **Tab Bar** (per spec §4.4):
   - Container: `flex border-b border-light-outline-variant` `role="tablist"`
   - Tab buttons: `px-4 py-3 font-label text-label-lg border-b-2 transition-colors duration-150`
     - Active: `text-brand-blue border-brand-blue`
     - Inactive: `text-light-outline hover:text-light-on-surface`
   - Tabs: "Info Acara" (`data-tab="info"`), "Kelola Tribun" (`data-tab="tribun"`)
   - `aria-selected`, `role="tab"`, click handler updates state + `window.location.hash = "tab=..."`

2. **Tab Panels** (per spec §5):
   - Container: `p-6`
   - Panel fade-in: CSS animation `fadeIn 150ms ease-out` (use inline style or class)
   - Active panel visible, inactive `display: none`

3. **Tab 1: Info Acara** — delegate to `<EventInfoTab event={event} />` (Task 5)
   - For now: render inline read-only fields matching spec §4.6
   - Fields: Nama Acara, Tipe Acara, Tanggal, Waktu, Venue, URL Gambar, Deskripsi
   - Read-only inputs: `rounded-lg border border-light-outline-variant bg-light-surface-container px-3.5 py-2.5 text-body-md text-light-on-surface`
   - "Edit Info Acara" button: `btn btn-primary`

4. **Tab 2: Kelola Tribun** — delegate to `<CategoryManagementTab event={event} onCreate={...} onEdit={...} onDelete={...} />` (Task 6)
   - For now: render inline stats + table matching spec §4.6
   - Stats row: 3 KPI cards (Total Kategori, Kuota Total, Sisa Tiket) — use existing `KpiCard` component if available, else inline
   - Table: columns per spec §4.6 with progress bars colored by threshold

**Helper functions:**
- `formatDate(iso: string)` — `toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })`
- `formatRupiah(n: number)` — `new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(n)`
- `formatNumber(n: number)` — `n.toLocaleString("id-ID")`
- `getProgressColor(pct: number)` — `pct >= 90 ? "danger" : pct >= 70 ? "warning" : "primary"`

**Design tokens (per spec §3):**
- Card container: `bg-light-surface-container-lowest border border-light-outline-variant rounded-xl shadow-sm`
- Tab bar: `border-b border-light-outline-variant`, active `text-brand-blue border-brand-blue`
- Table: `overflow-x-auto`, header `bg-admin-surface border-b border-admin-outline`, hover `bg-admin-surface`
- Progress bar: `h-1.5 bg-light-surface-container rounded-full overflow-hidden`, bar `h-full rounded-full transition-all duration-300` + color class
- KPI card: `bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5 shadow-sm` (brand variant: `border-brand-blue`)

**Imports:**
- `EventWithCategories`, `EventCategoryRecord` from `@/features/events/types/event.types`
- `KpiCard` from `@/features/admin/components/KpiCard` (if exists)

**Commit message:** `feat(admin): add AdminEventDetailTabs component`

## Report File
Write full report to: `.superpowers/sdd/2026-12-14-admin-dashboard-revision/task-4-report.md`

Return only: status, commits, one-line test summary, concerns.