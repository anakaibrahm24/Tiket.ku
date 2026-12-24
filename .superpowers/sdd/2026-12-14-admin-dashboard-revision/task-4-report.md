# Task 4 Report: AdminEventDetailTabs Component

## Status
✅ **Completed** — Component created, TypeScript compiles, lint passes, build succeeds.

## Files Created
- `src/features/admin/components/AdminEventDetailTabs.tsx`

## Files Modified
- `src/app.css` — Added `fadeIn` keyframes and `.animate-fade-in` utility class

## Commits
None yet (awaiting user to commit per workflow).

## Implementation Summary

### Component: `AdminEventDetailTabs.tsx`
- **Props interface** matches spec exactly: `event: EventWithCategories`, `onCategoryCreate`, `onCategoryEdit(category)`, `onCategoryDelete(kind, id, label)`, `submitting`
- **Tab Bar** (§4.4):
  - Container: `flex border-b border-light-outline-variant` with `role="tablist"`
  - Two tabs: "Info Acara" (`data-tab="info"`), "Kelola Tribun" (`data-tab="tribun"`)
  - Active state: `text-brand-blue border-brand-blue`; Inactive: `text-light-outline hover:text-light-on-surface`
  - ARIA: `role="tab"`, `aria-selected`, `aria-controls`, `id`/`aria-labelledby` linkage
  - Click handler updates local state + `window.location.hash = "tab=..."`
  - Hash sync on mount via `hashchange` listener
- **Tab Panels** (§5):
  - Container: `p-6` with `role="tabpanel"`, `aria-labelledby`, `hidden` attribute for inactive
  - Fade-in animation via `.animate-fade-in` class (150ms ease-out, defined in `app.css`)
- **Tab 1: Info Acara** (inline, per spec §4.6):
  - Read-only fields in 2-col grid: Nama Acara, Tipe Acara, Tanggal, Waktu, Venue, URL Gambar, Deskripsi
  - Input style: `rounded-lg border border-light-outline-variant bg-light-surface-container px-3.5 py-2.5 text-body-md text-light-on-surface`
  - "Edit Info Acara" button: `btn btn-primary` (disabled when `submitting`)
- **Tab 2: Kelola Tribun** (inline, per spec §4.6):
  - Toolbar with "Tambah Kategori" button (`btn btn-primary`)
  - Stats row: 3 KPI cards using `KpiCard` component (Total Kategori — brand variant, Kuota Total, Sisa Tiket)
  - Table with columns: Nama Kategori, Harga (Rp), Kuota, Terjual, Sisa, Level Terjual (progress bar), Aksi
  - Progress bar color logic: `<70%` brand-blue, `70-90%` warning, `>90%` danger
  - Row actions: Edit (btn-secondary btn-sm), Hapus (btn-danger btn-sm) — both disabled when `submitting`
  - Empty state when no categories

### Helper Functions
- `formatDate(iso)` — Indonesian locale, "14 Des 2026"
- `formatRupiah(n)` — IDR currency, no decimals
- `formatNumber(n)` — Indonesian locale thousands separator
- `getProgressColor(pct)` — returns "success" | "warning" | "danger"

### Design Tokens Used
- Card: `bg-light-surface-container-lowest border border-light-outline-variant rounded-xl shadow-sm`
- Tab bar: `border-b border-light-outline-variant`, active `text-brand-blue border-brand-blue`
- Table: `overflow-x-auto rounded-xl border border-light-outline-variant bg-light-surface-container-lowest`, header `bg-admin-surface border-b border-admin-outline`
- Progress bar: `h-1.5 bg-light-surface-container rounded-full overflow-hidden`, bar `h-full rounded-full transition-all duration-300` + color class
- KPI card: `bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5 shadow-sm` (brand: `border-brand-blue`)

## Verification
- `npx tsc -b` → ✅ No errors
- `npm run lint` → ✅ No errors (pre-existing skill errors excluded)
- `npm run build` → ✅ Success

## Concerns
- The "Edit Info Acara" button currently has a placeholder onClick; parent page (`AdminEventDetailPage`) passes no handler for it yet — will be wired when `EventInfoTab` (Task 5) or `EventModal` edit flow is integrated.
- `onCategoryEdit`/`onCategoryDelete` receive `EventCategoryRecord` and `("category", id, label)` respectively — matches parent page usage.
- Animation respects `prefers-reduced-motion` via global CSS media query.