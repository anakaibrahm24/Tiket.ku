# Task 8 Report: Remove Categories Tab + Add Row Navigation

## Status
✅ Completed

## Commits
- `7f81a59` feat(admin): remove Categories tab, add row navigation to detail

## Changes Made

### `src/features/admin/page/AdminDashboardPage.tsx`
- Removed imports: `CategoriesTable`, `CategoryModal`, `adminCategoryService`, `EventCategoryRecord`, `AdminCategoryInput`
- Removed state: `categories`, `categoryEventFilter`, `filteredCategories`, `categoryModal`, `handleCategorySubmit`, `openCategoryModal`
- Updated `AdminTab` type to only `"events"`
- Simplified KPI strip: kept only "Total Acara Terjadwal" (removed "Kategori Tribun Aktif" and "Sisa Kuota Tiket GBK")
- Added `useNavigate` hook
- Passed `onNavigate={(id) => navigate(\`/admin/events/\${id}\`)}` to `EventsTable`
- Removed entire Categories View section (`<section id="view-categories">`)
- Removed `CategoryModal` from JSX
- Updated `DeleteConfirmState.kind` to only `"event"`
- Updated `confirmDelete` to only take `id` and `label`

### `src/features/admin/components/EventsTable.tsx`
- Added optional `onNavigate?: (id: string) => void` prop to `EventsTableProps`
- Made rows clickable: added `cursor-pointer` class and `onClick={() => onNavigate?.(event.id)}` when `onNavigate` provided
- Added `e.stopPropagation()` to Edit/Delete button handlers to prevent row click interference

### `src/features/admin/components/AdminNavbar.tsx`
- Removed unused `activeTab` prop
- Simplified nav label to always show "Kelola Acara"

### `src/features/admin/components/AdminSidebar.tsx`
- Updated `AdminTab` type to only `"events"`
- Removed "Kategori Tribun" button from nav

### `src/features/admin/page/AdminEventDetailPage.tsx`
- Removed `activeTab` prop from all three `AdminNavbar` usages (lines 159, 171, 182)

## Test Summary
- `npx tsc -b` ✅ (no errors)
- `npm run lint` ✅ (no new errors)
- `npm run build` ✅ (production build succeeds)

## Concerns
- AdminEventDetailPage.tsx still imports `CategoryModal`, `adminCategoryService`, and uses category-related state/handlers — this is expected per task scope (Task 8 only modifies dashboard page). Categories functionality on detail page remains for now.
- Sisa Kuota Tiket GBK KPI card removed from dashboard but data still computed in detail page — OK per spec.
- EventsTable rows are now clickable everywhere except Edit/Delete buttons — standard UX pattern.