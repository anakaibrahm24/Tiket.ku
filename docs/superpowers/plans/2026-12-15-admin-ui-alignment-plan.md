# Admin UI Alignment (Stitch + DESIGN.md) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Align all admin views (`/admin` dashboard + `/admin/events/:eventId` detail) with the latest Stitch designs (`.stitch/tiket.ku_admin_dashboard_gbk/code.html` & `.stitch/tiket.ku_admin_detail_acara_gbk/code.html`) and DESIGN.md tokens.

**Architecture:** Two pages, 12 components. Refactor dashboard to single-column (remove sidebar), restructure event detail to single-column with banner card + KPIs + table (remove tabs & sidebar), add category slide-over drawer, sync all styling to DESIGN.md tokens.

**Tech Stack:** React 19, TypeScript 5.7 strict, Tailwind CSS 4 + shadcn/ui, React Hook Form + Zod, React Router 7, Supabase.

**Spec:** 
- Stitch Dashboard: `.stitch/tiket.ku_admin_dashboard_gbk/code.html`
- Stitch Event Detail: `.stitch/tiket.ku_admin_detail_acara_gbk/code.html`
- Design tokens: `DESIGN.md`

## Global Constraints

- TypeScript strict mode: `strict`, `noUnusedLocals`, `noUnusedParameters`, `noFallthroughCasesInSwitch` — no `any` or `@ts-ignore`
- No dead code: delete commented blocks, unused files
- Consistent naming: `eventId` (not `matchId`), `orderId` (not `userId` for orders)
- UI text in Bahasa Indonesia
- Follow DESIGN.md for colors, typography, spacing, radius, motion
- Validation via Zod schemas in `src/features/admin/schemas/`
- Data access via service layer (`src/features/admin/service/`)
- RLS policies on all Supabase tables
- Before commit: `npm run lint` && `npx tsc -b` && `npm run build` must pass
- One task = one commit with Conventional Commits message

## Review Focus

1. **Mobile responsive breakpoints** — sidebar/drawer behavior at `< lg` must match Stitch (no sidebar on dashboard, full-width on detail)
2. **Keyboard accessibility** — all dialogs/drawers trap focus, ESC closes, tab order logical
3. **Form validation** — Zod schemas enforce required fields, error messages in Indonesian
4. **Loading/error states** — spinners on submit, toasts for success/error, disabled buttons during submit
5. **Design token drift** — no ad-hoc color/radius/spacing values; all from DESIGN.md token palette

---

### Task 1: AdminNavbar — Unify Height & Branding

**Files:**
- Modify: `src/features/admin/components/AdminNavbar.tsx`

**Interfaces:**
- Consumes: `useSession()` hook (user email)
- Produces: Same props (`onLogout: () => void`), same export

- [x] **Step 1: Update Navbar height to h-20**
  - Change `h-16` → `h-20` on header
- [x] **Step 2: Update logo/icon sizing & typography**
  - Icon: `w-8 h-8` + `text-title-md` → `w-9 h-9` + `text-title-lg`
  - Brand text: `font-display text-title-lg` (already correct)
  - "Admin" badge: `px-2.5 py-0.5 rounded-full font-label text-label-md`
- [x] **Step 3: Remove "Beranda Katalog" nav link**
  - Delete `<nav aria-label="Navigasi admin">` block entirely
- [x] **Step 4: Update avatar & logout button**
  - Avatar: `w-6 h-6 rounded-full bg-light-inverse-surface text-light-inverse-on-surface font-label text-label-md`
  - Logout: `inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-admin-outline bg-light-surface-container-lowest hover:bg-admin-surface font-label text-label-lg text-admin-brand`
- [x] **Step 5: Verify**
  - `npm run lint && npx tsc -b && npm run build`
- [x] **Step 6: Commit**
  ```bash
  git add src/features/admin/components/AdminNavbar.tsx
  git commit -m "feat(admin): unify navbar height & branding per Stitch"
  ```

---

### Task 2: AdminDashboardPage — Single-Column Layout + 3 KPIs

**Files:**
- Modify: `src/features/admin/page/AdminDashboardPage.tsx`

**Interfaces:**
- Consumes: `AdminNavbar`, `EventsTable`, `EventModal`, `DeleteConfirmDialog`, `ToastNotification`, `KpiCard`, `adminEventService`
- Produces: Default export page component

- [x] **Step 1: Remove AdminSidebar import & usage**
  - Delete `import { AdminSidebar }`
  - Remove `<AdminSidebar activeTab={activeTab} onTabChange={setActiveTab} />` from JSX
  - Remove grid `lg:grid-cols-12` and sidebar column
- [x] **Step 2: Restructure main content to single column**
  - Outer: `div className="flex-1 max-w-[1280px] w-full mx-auto px-6 lg:px-10 py-8 flex flex-col gap-6"`
  - Remove `lg:col-span-9` from main
- [x] **Step 3: Update KPI Strip to 3 cards**
  - Replace single `KpiCard` with grid: `grid grid-cols-1 sm:grid-cols-3 gap-4`
  - Cards: "Total Acara Terjadwal" (`events.length`), "Kategori Tribun Aktif" (compute from events?), "Sisa Kuota Tiket GBK" (sum remaining)
- [x] **Step 4: Update Page Header card styling**
  - `bg-light-surface-container-lowest border border-admin-outline rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm`
- [x] **Step 5: Update Filter Bar**
  - Type pills: `bg-light-surface-container-lowest border border-admin-outline` (active: `bg-brand-blue text-light-on-primary`)
  - Search: `w-full sm:w-64 flex items-center bg-light-surface-container-lowest border border-admin-outline focus-within:border-brand-blue rounded-lg px-3 py-1.5`
- [x] **Step 6: Verify**
  - `npm run lint && npx tsc -b && npm run build`
- [x] **Step 7: Commit**
  ```bash
  git add src/features/admin/page/AdminDashboardPage.tsx
  git commit -m "feat(admin): dashboard single-column layout + 3 KPIs per Stitch"
  ```

---

### Task 3: EventsTable — Style Sync

**Files:**
- Modify: `src/features/admin/components/EventsTable.tsx`

**Interfaces:**
- Consumes: `EventRecord[]`, `onEdit`, `onDelete`, `onNavigate`
- Produces: Same props, same export

- [x] **Step 1: Update container class**
  - `overflow-x-auto rounded-xl bg-light-surface-container-lowest border border-admin-outline shadow-sm`
- [x] **Step 2: Update header row**
  - `border-b border-admin-outline bg-admin-surface`
  - `th` → `p-4 font-label text-label-md text-admin-on-surface`
- [x] **Step 3: Update body rows**
  - `divide-y divide-admin-outline text-body-md`
  - `tr` → `hover:bg-admin-surface transition-colors duration-state-change`
- [x] **Step 4: Update action buttons**
  - Edit: `px-3 py-1.5 rounded-lg border border-admin-outline bg-light-surface-container-lowest hover:bg-admin-surface font-label text-label-md text-admin-on-surface`
  - Hapus: `px-3 py-1.5 rounded-lg border border-admin-outline bg-light-surface-container-lowest hover:bg-admin-brand hover:text-light-on-primary font-label text-label-md text-admin-brand transition-colors`
- [x] **Step 5: Verify**
  - `npm run lint && npx tsc -b && npm run build`
- [x] **Step 6: Commit**
  ```bash
  git add src/features/admin/components/EventsTable.tsx
  git commit -m "fix(admin): events table style sync per Stitch"
  ```

---

### Task 4: KpiCard — Variant Sync

**Files:**
- Modify: `src/features/admin/components/KpiCard.tsx`

**Interfaces:**
- Consumes: `label: string`, `value: string`, `variant?: "default" | "brand"`
- Produces: Same

- [x] **Step 1: Ensure variant="brand" uses text-brand-deep**
  - Already correct in current code
- [x] **Step 2: Verify container matches Stitch**
  - `bg-light-surface-container-lowest border border-admin-outline rounded-xl p-5 flex flex-col gap-1 shadow-sm`
  - Label: `font-label text-label-md text-light-on-surface-variant`
  - Value: `font-headline text-headline-md tabular-nums` (brand: `text-brand-deep`, default: `text-admin-on-surface`)
- [x] **Step 3: Verify**
  - `npm run lint && npx tsc -b && npm run build`
- [x] **Step 4: Commit**
  ```bash
  git add src/features/admin/components/KpiCard.tsx
  git commit -m "fix(admin): kpi card variant sync per Stitch"
  ```

---

### Task 5: AdminEventDetailPage — Single-Column Restructure

**Files:**
- Modify: `src/features/admin/page/AdminEventDetailPage.tsx`

**Interfaces:**
- Consumes: `AdminNavbar`, `EventHeaderCard` (removed), `AdminEventDetailTabs` (removed), `CategoryDrawer` (NEW), `EventModal`, `DeleteConfirmDialog`, `ToastNotification`, `adminEventService`, `adminCategoryService`
- Produces: Default export page component

- [x] **Step 1: Update imports**
  - Remove `EventHeaderCard`, `AdminEventDetailTabs`
  - Add `CategoryDrawer` (to be created in Task 6)
- [x] **Step 2: Remove sidebar state & mobile drawer**
  - Delete `sidebarOpen`, `setSidebarOpen`
  - Delete entire mobile drawer JSX block (lines 240-274)
- [x] **Step 3: Restructure main content to single column**
  - Outer: `main className="flex-1 max-w-[1280px] w-full mx-auto px-6 lg:px-10 py-8 flex flex-col gap-6"`
  - Remove `grid lg:grid-cols-12` and sidebar column
- [x] **Step 4: Add Back Link Row**
  - `div className="flex flex-wrap items-center justify-between gap-4"`
  - Left: `<Link to="/admin" className="inline-flex items-center gap-2 font-label text-label-lg text-brand-deep hover:text-brand-blue transition-colors duration-state-change">` with arrow_back icon
  - Right: `<span className="font-label text-label-md text-light-on-surface-variant">Detail Acara & Manajemen Kategori Tribun</span>`
- [x] **Step 5: Add Event Summary Banner Card (horizontal)**
  - `section className="bg-light-surface-container-lowest border border-admin-outline rounded-xl p-6 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-6"`
  - Left: `div className="flex flex-col sm:flex-row sm:items-center gap-5"`
    - Image: `w-20 h-14 rounded-lg bg-light-surface-container object-cover` (img or placeholder)
    - Meta: badges (Sepak Bola/Konser, EVT-ID), `h1 font-headline text-headline-md`, date/venue `font-body text-body-md text-light-on-surface-variant`
  - Right: "Tambah Kategori Tribun" primary button
- [x] **Step 6: Add Event KPI Strip (3 cards)**
  - `section className="grid grid-cols-1 sm:grid-cols-3 gap-4"`
  - Cards: "Kategori Tribun di Acara Ini", "Total Kuota Kursi", "Sisa Kuota Tersedia"
  - Use `KpiCard` with `variant="brand"` for remaining
- [x] **Step 7: Add Category Table Section**
  - Title + subtitle + search input
  - Table: same styling as `EventsTable` but with columns: Nama Kategori, Gate Akses, Harga, Kuota (Sisa/Total), Status, Aksi
  - Status badge: "Tersedia" (green dot) / "Habis" (red dot)
  - Actions: Edit (outline) / Hapus (admin-brand outline → hover solid)
- [x] **Step 8: Update modal handlers**
  - `openCategoryModal` → open `CategoryDrawer` with optional category data
  - `confirmDelete` for category → `DeleteConfirmDialog`
- [x] **Step 9: Verify**
  - `npm run lint && npx tsc -b && npm run build`
- [x] **Step 10: Commit**
  ```bash
  git add src/features/admin/page/AdminEventDetailPage.tsx
  git commit -m "feat(admin): event detail single-column + banner + kpi + table per Stitch"
  ```

---

### Task 6: CategoryDrawer — New Slide-Over Component

**Files:**
- Create: `src/features/admin/components/CategoryDrawer.tsx`

**Interfaces:**
- Consumes: `open: boolean`, `mode: "create" | "edit"`, `category?: EventCategoryRecord`, `eventId: string`, `onClose: () => void`, `onSubmit: (data: AdminCategoryInput) => Promise<void>`
- Produces: Default export component

- [x] **Step 1: Create component structure**
  - Slide-over: `fixed inset-0 z-40 hidden justify-end bg-light-inverse-surface/50` (show `flex` when open)
  - Overlay click → `onClose`
  - Panel: `aside aria-labelledby="cat-modal-title" className="w-full max-w-lg bg-light-surface-container-lowest h-full shadow-2xl border-l border-admin-outline flex flex-col"`
- [x] **Step 2: Header**
  - `header className="flex items-center justify-between px-6 py-5 border-b border-admin-outline"`
  - Title: `font-title text-title-lg text-admin-on-surface` (dynamic: "Tambah Kategori Tribun" / "Edit Kategori Tribun")
  - Subtitle: `font-body text-body-md text-light-on-surface-variant`
  - Close btn: `inline-flex items-center justify-center w-9 h-9 rounded-lg border border-admin-outline hover:bg-admin-surface`
- [x] **Step 3: Form**
  - `form onSubmit={handleSubmit} className="flex-1 flex flex-col justify-between overflow-hidden"`
  - Fields (grid 2-col where appropriate):
    - Nama Kategori (required)
    - Gate Akses (required)
    - Harga (number, required)
    - Kuota Total (number, required)
    - Sisa Kuota (number, required)
  - Input style: `rounded-lg border border-admin-outline bg-light-surface-container-lowest px-3.5 py-2.5 text-body-md focus:border-brand-blue focus:ring-1 focus:ring-brand-blue`
- [x] **Step 4: Footer**
  - `footer className="flex items-center justify-end gap-3 px-6 py-4 border-t border-admin-outline bg-admin-surface"`
  - Batal: outline button
  - Simpan: primary button (`bg-brand-blue hover:bg-brand-deep text-light-on-primary`)
- [x] **Step 5: Integrate react-hook-form + zod**
  - Use `adminCategorySchema` from `@/features/admin/schemas/adminSchemas`
- [x] **Step 6: Verify**
  - `npm run lint && npx tsc -b && npm run build`
- [x] **Step 7: Commit**
  ```bash
  git add src/features/admin/components/CategoryDrawer.tsx
  git commit -m "feat(admin): category slide-over drawer per Stitch"
  ```

---

### Task 7: DeleteConfirmDialog — Styling Sync

**Files:**
- Modify: `src/features/admin/components/DeleteConfirmDialog.tsx`

**Interfaces:**
- Consumes: `open: boolean`, `title: string`, `desc: string`, `onConfirm: () => void`, `onCancel: () => void`, `confirming: boolean`
- Produces: Same

- [x] **Step 1: Update dialog wrapper**
  - `<dialog className="rounded-xl p-0 border border-admin-outline shadow-xl max-w-md w-full backdrop:bg-light-inverse-surface/60 bg-light-surface-container-lowest text-admin-on-surface">`
- [x] **Step 2: Update content**
  - Header: `div className="flex items-start gap-3"` with icon `w-10 h-10 rounded-full bg-admin-brand text-light-on-primary flex items-center justify-center shrink-0` + `material-symbols-outlined text-title-lg` (delete)
  - Title: `font-title text-title-lg text-admin-on-surface`
  - Desc: `font-body text-body-md text-light-on-surface-variant`
- [x] **Step 3: Update actions**
  - `div className="grid grid-cols-2 gap-3 pt-2"`
  - Batal: `px-4 py-2.5 rounded-lg border border-admin-outline bg-light-surface-container-lowest hover:bg-admin-surface font-label text-label-lg text-admin-on-surface`
  - Hapus Permanen: `px-4 py-2.5 rounded-lg bg-admin-brand hover:bg-danger text-light-on-primary font-label text-label-lg`
- [x] **Step 4: Verify**
  - `npm run lint && npx tsc -b && npm run build`
- [x] **Step 5: Commit**
  ```bash
  git add src/features/admin/components/DeleteConfirmDialog.tsx
  git commit -m "fix(admin): delete confirm dialog styling per Stitch"
  ```

---

### Task 8: ToastNotification — Styling Sync

**Files:**
- Modify: `src/features/admin/components/ToastNotification.tsx`

**Interfaces:**
- Consumes: `message: string`, `type: "success" | "error"`, `visible: boolean`
- Produces: Same

- [x] **Step 1: Update wrapper**
  - `div className={`fixed bottom-6 right-6 z-50 bg-light-inverse-surface text-light-inverse-on-surface px-5 py-3.5 rounded-xl shadow-lg flex items-center gap-3 transition-opacity duration-300 ${visible ? "opacity-100" : "opacity-0 pointer-events-none"}`}`
- [x] **Step 2: Update icon & message**
  - Icon: `material-symbols-outlined text-title-lg text-brand-sky` (success) / `text-danger` (error)
  - Message: `font-label text-label-lg`
- [x] **Step 3: Verify**
  - `npm run lint && npx tsc -b && npm run build`
- [x] **Step 4: Commit**
  ```bash
  git add src/features/admin/components/ToastNotification.tsx
  git commit -m "fix(admin): toast notification styling per Stitch"
  ```

---

### Task 9: EventModal — Styling Sync

**Files:**
- Modify: `src/features/admin/components/EventModal.tsx`

**Interfaces:**
- Consumes: `open`, `mode`, `event?`, `onClose`, `onSubmit`
- Produces: Same

- [x] **Step 1: Sync dialog class**
  - Already close: `rounded-xl p-0 border border-admin-outline shadow-xl max-w-lg w-full backdrop:bg-light-inverse-surface/60 bg-light-surface-container-lowest text-admin-on-surface`
- [x] **Step 2: Sync header/footer padding**
  - Header: `px-6 py-4 border-b border-admin-outline`
  - Footer: `px-6 py-4 border-t border-admin-outline bg-admin-surface`
- [x] **Step 3: Sync input styling**
  - All inputs: `rounded-lg border border-admin-outline bg-light-surface-container-lowest px-3.5 py-2.5 text-body-md focus:border-brand-blue focus:ring-1 focus:ring-brand-blue`
- [x] **Step 4: Verify**
  - `npm run lint && npx tsc -b && npm run build`
- [x] **Step 5: Commit**
  ```bash
  git add src/features/admin/components/EventModal.tsx
  git commit -m "fix(admin): event modal styling sync per Stitch"
  ```

---

### Task 10: AdminSidebar — Delete

**Files:**
- Delete: `src/features/admin/components/AdminSidebar.tsx`

**Interfaces:**
- N/A

- [x] **Step 1: Delete file**
  - `rm src/features/admin/components/AdminSidebar.tsx`
- [x] **Step 2: Verify no imports remain**
  - `grep -r "AdminSidebar" src/` → should be empty
- [x] **Step 3: Verify**
  - `npm run lint && npx tsc -b && npm run build`
- [x] **Step 4: Commit**
  ```bash
  git add -u
  git commit -m "refactor(admin): remove unused AdminSidebar component"
  ```

---

### Task 11: AdminEventDetailTabs — Delete

**Files:**
- Delete: `src/features/admin/components/AdminEventDetailTabs.tsx`

**Interfaces:**
- N/A

- [x] **Step 1: Delete file**
  - `rm src/features/admin/components/AdminEventDetailTabs.tsx`
- [x] **Step 2: Verify no imports remain**
  - `grep -r "AdminEventDetailTabs" src/` → should be empty
- [x] **Step 3: Verify**
  - `npm run lint && npx tsc -b && npm run build`
- [x] **Step 4: Commit**
  ```bash
  git add -u
  git commit -m "refactor(admin): remove unused AdminEventDetailTabs component"
  ```

---

### Task 12: EventHeaderCard — Archive/Delete

**Files:**
- Delete: `src/features/admin/components/EventHeaderCard.tsx`

**Interfaces:**
- N/A

- [x] **Step 1: Check if used elsewhere**
  - `grep -r "EventHeaderCard" src/` — if only in AdminEventDetailPage (already removed), safe to delete
- [x] **Step 2: Delete file**
  - `rm src/features/admin/components/EventHeaderCard.tsx`
- [x] **Step 3: Verify**
  - `npm run lint && npx tsc -b && npm run build`
- [x] **Step 4: Commit**
  ```bash
  git add -u
  git commit -m "refactor(admin): remove unused EventHeaderCard component"
  ```

---

## Execution Order

Tasks 1-4 (Dashboard) → Task 5 (Detail page restructure) → Task 6 (CategoryDrawer) → Tasks 7-9 (Shared component sync) → Tasks 10-12 (Cleanup)

Each task is independent after its dependencies. Can parallelize 1-4, then 5 requires 6, then 7-9 can run parallel.

---

**Ready to execute.** Use `superpowers:executing-plans` to implement task-by-task.