# Admin Dashboard Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [x]`) syntax for tracking.

**Goal:** Build single-page admin dashboard with sidebar tab switching, KPI strip, and filterable tables (events + categories) matching the Stitch reference.

**Architecture:** Single `AdminDashboardPage` component with local state for active tab, data fetching, and modal management. Sidebar toggles view (events/categories) without page reload. KPI strip shows live counts. Tables support inline filtering. Modals use native `<dialog>`.

**Tech Stack:** React 19, Vite 6, TypeScript 5.7 (strict), Tailwind 4, shadcn/ui, React Router 7, React Hook Form + Zod, Material Symbols Outlined (Google Fonts)

**Spec:** `docs/superpowers/specs/2026-12-14-admin-dashboard-redesign-design.md`

**Branch:** `feat/admin-dashboard-redesign`

## Global Constraints

- **TypeScript strict mode** — no `any`, no `@ts-ignore`, no unused variables
- **Design tokens** — only Tailwind classes from `DESIGN.md` / `src/app.css`; no ad-hoc values
- **Service layer** — reuse `adminEventService`, `adminCategoryService`, `mapAdminError`; no new API calls
- **Auth** — route wrapped in `<RequireAdmin>` + `<RequireAuth>`
- **Route** — `/admin` (single page); legacy `/admin/events` and `/admin/events/:eventId/categories` redirect to `/admin`
- **Icons** — Material Symbols Outlined (Google Fonts link in `index.html`)
- **No new dependencies** — `qrcode`, `react-router-dom`, `react-hook-form`, `zod` already installed
- **UI text** — Bahasa Indonesia

## Review Focus

1. **Mobile layout** — sidebar hidden on mobile (`hidden lg:block`), main content full-width; verify no horizontal overflow on 320px viewport
2. **Empty states** — zero events/categories: KPI cards show "0", tables show empty state, no crashes
3. **Concurrent fetches** — `events` and `categories` load in parallel on mount; loading state shown until both resolve
4. **Modal focus trap** — native `<dialog>` focus management; `Escape` closes, `Tab` cycles within modal
5. **Type badge styling** — football vs concert badges use correct tokens (`bg-brand-tint text-brand-deep` vs `bg-admin-surface text-admin-on-surface border border-admin-outline`)
6. **Price formatting** — `Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 })` consistent across KPI and table
7. **Filter state persistence** — type filter + search + category event filter survive tab switching (state in parent, not lost on view toggle)
8. **Delete confirmation** — modal shows item name; confirm triggers delete service; error toast on failure

---

## File Structure

```
src/features/admin/
├── page/
│   ├── AdminDashboardPage.tsx          # NEW — single-page dashboard
│   ├── AdminEventsPage.tsx             # DELETE
│   └── AdminCategoriesPage.tsx         # DELETE
├── components/
│   ├── AdminLayout.tsx                 # DELETE (replaced by inline layout)
│   ├── AdminFormDialog.tsx             # DELETE (replaced by native <dialog>)
│   ├── RequireAdmin.tsx                # KEEP
│   ├── RequireAdmin.test.tsx           # KEEP
│   ├── KpiCard.tsx                     # NEW — KPI card
│   ├── AdminNavbar.tsx                 # NEW — sticky navbar
│   ├── AdminSidebar.tsx                # NEW — sidebar tabs
│   ├── EventsTable.tsx                 # NEW — events table
│   ├── CategoriesTable.tsx             # NEW — categories table
│   ├── EventModal.tsx                  # NEW — create/edit event dialog
│   ├── CategoryModal.tsx               # NEW — create/edit category dialog
│   ├── DeleteConfirmDialog.tsx         # NEW — shared delete confirmation
│   ├── ToastNotification.tsx           # NEW — toast
│   └── AdminDashboardPage.test.tsx     # NEW — component test
├── schemas/
│   ├── adminSchemas.ts                 # KEEP
│   └── adminSchemas.test.ts           # KEEP
├── service/
│   ├── eventService.ts                 # KEEP
│   ├── categoryService.ts              # KEEP
│   └── errorMapper.ts                 # KEEP
└── auth/
    ├── isAdmin.ts                      # KEEP
    └── isAdmin.test.ts                # KEEP
```

**Route change in `src/App.tsx`:**

- Remove: `/admin/events`, `/admin/events/:eventId/categories`
- Add: `/admin` → `AdminDashboardPage`
- Add: `/admin/events` → `<Navigate to="/admin" replace />`
- Add: `/admin/events/:eventId/categories` → `<Navigate to="/admin" replace />`

**`index.html` change:**

- Add Material Symbols Outlined Google Fonts link

---

## Tasks

### Task 1: Add Material Symbols Outlined to `index.html`

**Files:**

- Modify: `index.html`

**Interfaces:**

- Consumes: nothing
- Produces: `material-symbols-outlined` icon font available globally

- [x] **Step 1: Add Material Symbols Outlined link**

In `index.html`, after existing Google Fonts links (if any), add:

```html
<link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=block" rel="stylesheet">
```

- [x] **Step 2: Verify**

Run: `npm run build`
Expected: success, no errors

- [x] **Step 3: Commit**

```bash
git add index.html
git commit -m "feat(admin): add Material Symbols Outlined font for dashboard icons"
```

---

### Task 2: Create `KpiCard` component

**Files:**

- Create: `src/features/admin/components/KpiCard.tsx`

**Interfaces:**

- Consumes: nothing
- Produces: `<KpiCard label={string} value={string} variant?={"default" | "brand"} />`

- [x] **Step 1: Implement `KpiCard`**

```tsx
// src/features/admin/components/KpiCard.tsx
interface KpiCardProps {
  label: string;
  value: string;
  variant?: "default" | "brand";
}

export const KpiCard = ({ label, value, variant = "default" }: KpiCardProps) => (
  <div className="bg-light-surface-container-lowest border border-admin-outline rounded-xl p-5 flex flex-col gap-1 shadow-sm">
    <span className="font-label text-label-md text-light-on-surface-variant">{label}</span>
    <span
      className={
        variant === "brand"
          ? "font-headline text-headline-md text-brand-deep tabular-nums"
          : "font-headline text-headline-md text-admin-on-surface tabular-nums"
      }
    >
      {value}
    </span>
  </div>
);

export default KpiCard;
```

- [x] **Step 2: Verify**

Run: `npm run build && npx tsc -b`
Expected: success

- [x] **Step 3: Commit**

```bash
git add src/features/admin/components/KpiCard.tsx
git commit -m "feat(admin): add KpiCard component"
```

---

### Task 3: Create `AdminNavbar` component

**Files:**

- Create: `src/features/admin/components/AdminNavbar.tsx`

**Interfaces:**

- Consumes: `useSession` hook (existing), `Link` from react-router
- Produces: `<AdminNavbar onLogout={() => void} />` — sticky navbar with logo, user chip, logout button

- [x] **Step 1: Implement `AdminNavbar`**

```tsx
// src/features/admin/components/AdminNavbar.tsx
import { Link } from "react-router-dom";
import { useSession } from "@/hooks/useSession";

interface AdminNavbarProps {
  onLogout: () => void;
}

export const AdminNavbar = ({ onLogout }: AdminNavbarProps) => {
  const { user } = useSession();

  return (
    <header className="sticky top-0 z-30 bg-light-surface-container-lowest border-b border-admin-outline px-6 lg:px-10 h-16 flex items-center justify-between gap-6">
      <div className="flex items-center gap-6">
        <Link to="/" className="inline-flex items-center gap-2.5 shrink-0">
          <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-brand-blue text-light-on-primary">
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              confirmation_number
            </span>
          </span>
          <span className="font-display text-title-lg text-admin-on-surface">Tiket.ku</span>
          <span className="bg-admin-brand text-light-on-primary px-2.5 py-0.5 rounded-full font-label text-label-md">
            Admin
          </span>
        </Link>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-admin-surface border border-admin-outline">
          <span className="w-6 h-6 rounded-full bg-light-inverse-surface text-light-inverse-on-surface font-label text-label-md flex items-center justify-center">
            {user?.email?.[0]?.toUpperCase() ?? "A"}
          </span>
          <span className="font-label text-label-md text-admin-on-surface">Admin GBK</span>
        </div>
        <button
          type="button"
          onClick={onLogout}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-admin-outline bg-light-surface-container-lowest hover:bg-admin-surface font-label text-label-lg text-admin-brand transition-colors duration-state-change"
        >
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            logout
          </span>
          Keluar
        </button>
      </div>
    </header>
  );
};

export default AdminNavbar;
```

- [x] **Step 2: Verify**

Run: `npm run build && npx tsc -b`
Expected: success

- [x] **Step 3: Commit**

```bash
git add src/features/admin/components/AdminNavbar.tsx
git commit -m "feat(admin): add AdminNavbar component"
```

---

### Task 4: Create `AdminSidebar` component

**Files:**

- Create: `src/features/admin/components/AdminSidebar.tsx`

**Interfaces:**

- Consumes: nothing
- Produces: `<AdminSidebar activeTab={"events" | "categories"} onTabChange={(tab) => void} />`

- [x] **Step 1: Implement `AdminSidebar`**

```tsx
// src/features/admin/components/AdminSidebar.tsx
type AdminTab = "events" | "categories";

interface AdminSidebarProps {
  activeTab: AdminTab;
  onTabChange: (tab: AdminTab) => void;
}

export const AdminSidebar = ({ activeTab, onTabChange }: AdminSidebarProps) => (
  <aside className="hidden lg:flex lg:col-span-3 bg-light-surface-container-lowest border border-admin-outline rounded-xl p-4 flex-col gap-6 shadow-sm">
    <div className="flex flex-col gap-1 px-2 pt-1">
      <span className="font-label text-label-sm text-light-on-surface-variant uppercase tracking-wider">
        Menu Manajemen
      </span>
    </div>

    <nav aria-label="Menu sidebar admin" className="flex flex-col gap-2">
      <button
        type="button"
        onClick={() => onTabChange("events")}
        className={`flex items-center gap-3 rounded-lg px-3.5 py-2.5 font-label text-label-lg transition-colors duration-state-change cursor-pointer text-left ${
          activeTab === "events"
            ? "bg-brand-tint text-brand-deep"
            : "text-light-on-surface-variant hover:bg-admin-surface hover:text-admin-on-surface"
        }`}
      >
        <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
          event
        </span>
        Acara
      </button>

      <button
        type="button"
        onClick={() => onTabChange("categories")}
        className={`flex items-center gap-3 rounded-lg px-3.5 py-2.5 font-label text-label-lg transition-colors duration-state-change cursor-pointer text-left ${
          activeTab === "categories"
            ? "bg-brand-tint text-brand-deep"
            : "text-light-on-surface-variant hover:bg-admin-surface hover:text-admin-on-surface"
        }`}
      >
        <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
          confirmation_number
        </span>
        Kategori Tribun
      </button>
    </nav>

    <div className="border-t border-admin-outline pt-4 px-2 flex flex-col gap-1">
      <span className="font-label text-label-md text-admin-on-surface">
        Kawasan Gelora Bung Karno
      </span>
      <span className="font-body text-body-md text-light-on-surface-variant">
        Akses terlindungi · Role Admin
      </span>
    </div>
  </aside>
);

export default AdminSidebar;
```

- [x] **Step 2: Verify**

Run: `npm run build && npx tsc -b`
Expected: success

- [x] **Step 3: Commit**

```bash
git add src/features/admin/components/AdminSidebar.tsx
git commit -m "feat(admin): add AdminSidebar component"
```

---

### Task 5: Create `EventsTable` component

**Files:**

- Create: `src/features/admin/components/EventsTable.tsx`

**Interfaces:**

- Consumes: `EventRecord` type, `formatDateTime` helper
- Produces: `<EventsTable events={EventRecord[]} onEdit={(id) => void} onDelete={(id, title) => void} />`

- [x] **Step 1: Implement `EventsTable`**

```tsx
// src/features/admin/components/EventsTable.tsx
import type { EventRecord } from "@/features/events/types/event.types";

const eventTypeLabels: Record<string, string> = {
  football: "Sepak Bola",
  concert: "Konser",
};

const formatDateTime = (date: string, time: string): string => {
  const d = new Date(`${date}T${time}`);
  return d.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

interface EventsTableProps {
  events: EventRecord[];
  onEdit: (event: EventRecord) => void;
  onDelete: (event: EventRecord) => void;
}

export const EventsTable = ({ events, onEdit, onDelete }: EventsTableProps) => (
  <div className="overflow-x-auto rounded-xl bg-light-surface-container-lowest border border-admin-outline shadow-sm">
    <table className="w-full text-left border-collapse">
      <thead>
        <tr className="border-b border-admin-outline bg-admin-surface">
          <th className="p-4 font-label text-label-md text-admin-on-surface">Nama Acara</th>
          <th className="p-4 font-label text-label-md text-admin-on-surface">Tipe</th>
          <th className="p-4 font-label text-label-md text-admin-on-surface">Tanggal</th>
          <th className="p-4 font-label text-label-md text-admin-on-surface">Venue</th>
          <th className="p-4 font-label text-label-md text-admin-on-surface text-right">Aksi</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-admin-outline text-body-md">
        {events.length === 0 ? (
          <tr>
            <td colSpan={5} className="p-4 text-center text-light-on-surface-variant">
              Belum ada acara.
            </td>
          </tr>
        ) : (
          events.map((event) => (
            <tr key={event.id} className="hover:bg-admin-surface transition-colors duration-state-change">
              <td className="p-4 font-label text-label-lg text-admin-on-surface">
                {event.title}
              </td>
              <td className="p-4">
                <span
                  className={`px-2.5 py-1 rounded-full font-label text-label-md ${
                    event.type === "football"
                      ? "bg-brand-tint text-brand-deep"
                      : "bg-admin-surface text-admin-on-surface border border-admin-outline"
                  }`}
                >
                  {eventTypeLabels[event.type] ?? event.type}
                </span>
              </td>
              <td className="p-4 text-light-on-surface-variant tabular-nums">
                {formatDateTime(event.eventDate, event.eventTime)}
              </td>
              <td className="p-4 text-light-on-surface-variant">{event.venue}</td>
              <td className="p-4 text-right">
                <div className="inline-flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onEdit(event)}
                    className="px-3 py-1.5 rounded-lg border border-admin-outline bg-light-surface-container-lowest hover:bg-admin-surface font-label text-label-md text-admin-on-surface"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(event)}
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

export default EventsTable;
```

- [x] **Step 2: Verify**

Run: `npm run build && npx tsc -b`
Expected: success

- [x] **Step 3: Commit**

```bash
git add src/features/admin/components/EventsTable.tsx
git commit -m "feat(admin): add EventsTable component"
```

---

### Task 6: Create `CategoriesTable` component

**Files:**

- Create: `src/features/admin/components/CategoriesTable.tsx`

**Interfaces:**

- Consumes: `EventCategoryRecord` type, `priceFormatter`
- Produces: `<CategoriesTable categories={EventCategoryRecord[]} onEdit={(cat) => void} onDelete={(cat) => void} />`

- [x] **Step 1: Implement `CategoriesTable`**

```tsx
// src/features/admin/components/CategoriesTable.tsx
import type { EventCategoryRecord } from "@/features/events/types/event.types";

const priceFormatter = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

interface CategoriesTableProps {
  categories: EventCategoryRecord[];
  onEdit: (category: EventCategoryRecord) => void;
  onDelete: (category: EventCategoryRecord) => void;
}

export const CategoriesTable = ({ categories, onEdit, onDelete }: CategoriesTableProps) => (
  <div className="overflow-x-auto rounded-xl bg-light-surface-container-lowest border border-admin-outline shadow-sm">
    <table className="w-full text-left border-collapse">
      <thead>
        <tr className="border-b border-admin-outline bg-admin-surface">
          <th className="p-4 font-label text-label-md text-admin-on-surface">Kategori</th>
          <th className="p-4 font-label text-label-md text-admin-on-surface">Harga</th>
          <th className="p-4 font-label text-label-md text-admin-on-surface">
            Kuota (Sisa / Total)
          </th>
          <th className="p-4 font-label text-label-md text-admin-on-surface text-right">Aksi</th>
        </tr>
      </thead>
      <tbody className="divide-y divide-admin-outline text-body-md">
        {categories.length === 0 ? (
          <tr>
            <td colSpan={4} className="p-4 text-center text-light-on-surface-variant">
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

export default CategoriesTable;
```

- [x] **Step 2: Verify**

Run: `npm run build && npx tsc -b`
Expected: success

- [x] **Step 3: Commit**

```bash
git add src/features/admin/components/CategoriesTable.tsx
git commit -m "feat(admin): add CategoriesTable component"
```

---

### Task 7: Create `EventModal` component

**Files:**

- Create: `src/features/admin/components/EventModal.tsx`

**Interfaces:**

- Consumes: `adminEventSchema`, `AdminEventInput` from `adminSchemas`; `EventRecord` type
- Produces: `<EventModal open={boolean} mode={"create" | "edit"} event?={EventRecord} onClose={() => void} onSubmit={(data: AdminEventInput) => Promise<void>} />`

- [x] **Step 1: Implement `EventModal`**

```tsx
// src/features/admin/components/EventModal.tsx
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  adminEventSchema,
  type AdminEventInput,
} from "@/features/admin/schemas/adminSchemas";
import type { EventRecord } from "@/features/events/types/event.types";
import InputField from "@/components/InputField";

type EventFormValues = import("zod").input<typeof adminEventSchema>;

const emptyForm: EventFormValues = {
  type: "football",
  title: "",
  subtitle: "",
  eventDate: "",
  eventTime: "",
  timeZone: "WIB",
  venue: "Stadion Utama Gelora Bung Karno",
  description: "",
  imageUrl: "",
};

interface EventModalProps {
  open: boolean;
  mode: "create" | "edit";
  event?: EventRecord;
  onClose: () => void;
  onSubmit: (data: AdminEventInput) => Promise<void>;
}

export const EventModal = ({ open, mode, event, onClose, onSubmit }: EventModalProps) => {
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<EventFormValues>({
    resolver: zodResolver(adminEventSchema),
    defaultValues: emptyForm,
  });

  const initialize = () => {
    if (mode === "edit" && event) {
      reset({
        type: event.type,
        title: event.title,
        subtitle: event.subtitle,
        eventDate: event.eventDate,
        eventTime: event.eventTime,
        timeZone: event.timeZone,
        venue: event.venue,
        description: event.description,
        imageUrl: event.imageUrl ?? "",
      });
    } else {
      reset(emptyForm);
    }
  };

  const handleSubmitForm = handleSubmit(async (data) => {
    setSubmitting(true);
    try {
      const payload: AdminEventInput = {
        type: data.type,
        title: data.title,
        subtitle: data.subtitle ?? "",
        eventDate: data.eventDate,
        eventTime: data.eventTime,
        timeZone: data.timeZone ?? "WIB",
        venue: data.venue,
        description: data.description ?? "",
        imageUrl: data.imageUrl,
      };
      await onSubmit(payload);
      onClose();
    } finally {
      setSubmitting(false);
    }
  });

  return (
    <dialog
      id="event-modal"
      className="rounded-xl p-0 border border-admin-outline shadow-xl max-w-lg w-full backdrop:bg-light-inverse-surface/60 bg-light-surface-container-lowest text-admin-on-surface"
      open={open}
      onClose={onClose}
      ref={(dialog) => {
        if (open && dialog) {
          initialize();
          if (!dialog.open) dialog.showModal();
        }
      }}
    >
      <form onSubmit={handleSubmitForm} className="flex flex-col">
        <header className="flex items-center justify-between px-6 py-4 border-b border-admin-outline">
          <div className="flex flex-col">
            <h3 className="font-title text-title-lg text-admin-on-surface">
              {mode === "edit" ? "Edit Acara" : "Tambah Acara Baru"}
            </h3>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Isi formulir di bawah ini untuk menyimpan data acara GBK.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-admin-outline hover:bg-admin-surface text-admin-on-surface"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              close
            </span>
          </button>
        </header>

        <div className="p-6 flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="font-label text-label-md text-admin-on-surface">
              Nama Acara
            </label>
            <input
              {...register("title")}
              type="text"
              required
              placeholder="Misal: Indonesia vs Bahrain"
              className="rounded-lg border border-admin-outline bg-light-surface-container-lowest px-3.5 py-2.5 text-body-md focus:border-brand-blue focus:ring-1 focus:ring-brand-blue"
            />
            {errors.title && (
              <p className="font-label text-label-md text-danger">{errors.title.message}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="font-label text-label-md text-admin-on-surface">
                Tipe Acara
              </label>
              <select
                {...register("type")}
                className="rounded-lg border border-admin-outline bg-light-surface-container-lowest px-3.5 py-2.5 text-body-md focus:border-brand-blue focus:ring-1 focus:ring-brand-blue"
              >
                <option value="football">Sepak Bola</option>
                <option value="concert">Konser</option>
              </select>
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="font-label text-label-md text-admin-on-surface">
                Tanggal
              </label>
              <input
                {...register("eventDate")}
                type="date"
                required
                className="rounded-lg border border-admin-outline bg-light-surface-container-lowest px-3.5 py-2.5 text-body-md focus:border-brand-blue focus:ring-1 focus:ring-brand-blue"
              />
              {errors.eventDate && (
                <p className="font-label text-label-md text-danger">{errors.eventDate.message}</p>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="font-label text-label-md text-admin-on-surface">
              Venue
            </label>
            <input
              {...register("venue")}
              type="text"
              required
              defaultValue="Stadion Utama Gelora Bung Karno"
              className="rounded-lg border border-admin-outline bg-admin-surface px-3.5 py-2.5 text-body-md text-light-on-surface-variant focus:border-brand-blue focus:ring-1 focus:ring-brand-blue"
            />
            {errors.venue && (
              <p className="font-label text-label-md text-danger">{errors.venue.message}</p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="font-label text-label-md text-admin-on-surface">
              URL Gambar
            </label>
            <input
              {...register("imageUrl")}
              type="text"
              placeholder="https://..."
              className="rounded-lg border border-admin-outline bg-light-surface-container-lowest px-3.5 py-2.5 text-body-md focus:border-brand-blue focus:ring-1 focus:ring-brand-blue"
            />
          </div>
        </div>

        <footer className="flex items-center justify-end gap-3 px-6 py-4 border-t border-admin-outline bg-admin-surface">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-admin-outline bg-light-surface-container-lowest hover:bg-admin-surface font-label text-label-lg text-admin-on-surface"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="px-5 py-2 rounded-lg bg-brand-blue hover:bg-brand-deep text-light-on-primary font-label text-label-lg disabled:opacity-50"
          >
            {submitting ? "Menyimpan..." : "Simpan Acara"}
          </button>
        </footer>
      </form>
    </dialog>
  );
};

export default EventModal;
```

- [x] **Step 2: Verify**

Run: `npm run build && npx tsc -b`
Expected: success

- [x] **Step 3: Commit**

```bash
git add src/features/admin/components/EventModal.tsx
git commit -m "feat(admin): add EventModal component"
```

---

### Task 8: Create `CategoryModal` component

**Files:**

- Create: `src/features/admin/components/CategoryModal.tsx`

**Interfaces:**

- Consumes: `AdminCategoryInput`, `AdminCategoryForm` from `adminSchemas`; `EventRecord` for event selector
- Produces: `<CategoryModal open={boolean} mode={"create" | "edit"} category?={EventCategoryRecord} events={EventRecord[]} onClose={() => void} onSubmit={(data: AdminCategoryInput, eventId: string) => Promise<void>} />`

- [x] **Step 1: Implement `CategoryModal`**

```tsx
// src/features/admin/components/CategoryModal.tsx
import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AdminCategoryForm,
  type AdminCategoryInput,
} from "@/features/admin/schemas/adminSchemas";
import type { EventRecord, EventCategoryRecord } from "@/features/events/types/event.types";

const emptyForm: AdminCategoryInput = {
  name: "",
  price: 0,
  quota: 0,
};

interface CategoryModalProps {
  open: boolean;
  mode: "create" | "edit";
  category?: EventCategoryRecord;
  events: EventRecord[];
  defaultEventId?: string;
  onClose: () => void;
  onSubmit: (data: AdminCategoryInput, eventId: string) => Promise<void>;
}

export const CategoryModal = ({
  open,
  mode,
  category,
  events,
  defaultEventId,
  onClose,
  onSubmit,
}: CategoryModalProps) => {
  const [selectedEventId, setSelectedEventId] = useState(defaultEventId ?? events[0]?.id ?? "");
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<AdminCategoryForm>({
    resolver: zodResolver(AdminCategoryForm),
    defaultValues: emptyForm,
  });

  useEffect(() => {
    if (open) {
      if (mode === "edit" && category) {
        reset({
          name: category.name,
          price: category.price,
          quota: category.quota,
          sold: category.sold,
        });
        setSelectedEventId(category.eventId ?? defaultEventId ?? events[0]?.id ?? "");
      } else {
        reset(emptyForm);
        setSelectedEventId(defaultEventId ?? events[0]?.id ?? "");
      }
    }
  }, [open, mode, category, defaultEventId, events, reset]);

  const handleSubmitForm = handleSubmit(async (data) => {
    setSubmitting(true);
    try {
      const payload: AdminCategoryInput = {
        name: data.name,
        price: data.price,
        quota: data.quota,
      };
      await onSubmit(payload, selectedEventId);
      onClose();
    } finally {
      setSubmitting(false);
    }
  });

  return (
    <dialog
      id="category-modal"
      className="rounded-xl p-0 border border-admin-outline shadow-xl max-w-lg w-full backdrop:bg-light-inverse-surface/60 bg-light-surface-container-lowest text-admin-on-surface"
      open={open}
      onClose={onClose}
    >
      <form onSubmit={handleSubmitForm} className="flex flex-col">
        <header className="flex items-center justify-between px-6 py-4 border-b border-admin-outline">
          <div className="flex flex-col">
            <h3 className="font-title text-title-lg text-admin-on-surface">
              {mode === "edit" ? "Edit Kategori Tribun" : "Tambah Kategori Tribun"}
            </h3>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Tentukan nama tribun, harga, dan total kuota tiket.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-admin-outline hover:bg-admin-surface text-admin-on-surface"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              close
            </span>
          </button>
        </header>

        <div className="p-6 flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="font-label text-label-md text-admin-on-surface">
              Acara
            </label>
            <select
              value={selectedEventId}
              onChange={(e) => setSelectedEventId(e.target.value)}
              className="rounded-lg border border-admin-outline bg-light-surface-container-lowest px-3.5 py-2.5 text-body-md focus:border-brand-blue focus:ring-1 focus:ring-brand-blue"
            >
              {events.map((ev) => (
                <option key={ev.id} value={ev.id}>
                  {ev.title}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="font-label text-label-md text-admin-on-surface">
              Nama Kategori
            </label>
            <input
              {...register("name")}
              type="text"
              required
              placeholder="Misal: VIP Barat"
              className="rounded-lg border border-admin-outline bg-light-surface-container-lowest px-3.5 py-2.5 text-body-md focus:border-brand-blue focus:ring-1 focus:ring-brand-blue"
            />
            {errors.name && (
              <p className="font-label text-label-md text-danger">{errors.name.message}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="font-label text-label-md text-admin-on-surface">
                Harga (Rp)
              </label>
              <input
                {...register("price", { valueAsNumber: true })}
                type="number"
                required
                min={0}
                step={1000}
                placeholder="350000"
                className="rounded-lg border border-admin-outline bg-light-surface-container-lowest px-3.5 py-2.5 text-body-md focus:border-brand-blue focus:ring-1 focus:ring-brand-blue"
              />
              {errors.price && (
                <p className="font-label text-label-md text-danger">{errors.price.message}</p>
              )}
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="font-label text-label-md text-admin-on-surface">
                Kuota Total
              </label>
              <input
                {...register("quota", { valueAsNumber: true })}
                type="number"
                required
                min={0}
                step={1}
                placeholder="1000"
                className="rounded-lg border border-admin-outline bg-light-surface-container-lowest px-3.5 py-2.5 text-body-md focus:border-brand-blue focus:ring-1 focus:ring-brand-blue"
              />
              {errors.quota && (
                <p className="font-label text-label-md text-danger">{errors.quota.message}</p>
              )}
            </div>
          </div>
        </div>

        <footer className="flex items-center justify-end gap-3 px-6 py-4 border-t border-admin-outline bg-admin-surface">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg border border-admin-outline bg-light-surface-container-lowest hover:bg-admin-surface font-label text-label-lg text-admin-on-surface"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="px-5 py-2 rounded-lg bg-brand-blue hover:bg-brand-deep text-light-on-primary font-label text-label-lg disabled:opacity-50"
          >
            {submitting ? "Menyimpan..." : "Simpan Kategori"}
          </button>
        </footer>
      </form>
    </dialog>
  );
};

export default CategoryModal;
```

- [x] **Step 2: Verify**

Run: `npm run build && npx tsc -b`
Expected: success

- [x] **Step 3: Commit**

```bash
git add src/features/admin/components/CategoryModal.tsx
git commit -m "feat(admin): add CategoryModal component"
```

---

### Task 9: Create `DeleteConfirmDialog` and `ToastNotification` components

**Files:**

- Create: `src/features/admin/components/DeleteConfirmDialog.tsx`
- Create: `src/features/admin/components/ToastNotification.tsx`

**Interfaces:**

- Consumes: nothing
- Produces:
  - `<DeleteConfirmDialog open={boolean} title={string} desc={string} onConfirm={() => void} onCancel={() => void} confirming={boolean} />`
  - `<ToastNotification message={string} type={"success" | "error"} visible={boolean} />`

- [x] **Step 1: Implement `DeleteConfirmDialog`**

```tsx
// src/features/admin/components/DeleteConfirmDialog.tsx
interface DeleteConfirmDialogProps {
  open: boolean;
  title: string;
  desc: string;
  onConfirm: () => void;
  onCancel: () => void;
  confirming: boolean;
}

export const DeleteConfirmDialog = ({
  open,
  title,
  desc,
  onConfirm,
  onCancel,
  confirming,
}: DeleteConfirmDialogProps) => (
  <dialog
    id="delete-modal"
    className="rounded-xl p-0 border border-admin-outline shadow-xl max-w-md w-full backdrop:bg-light-inverse-surface/60 bg-light-surface-container-lowest text-admin-on-surface"
    open={open}
    onClose={onCancel}
  >
    <div className="p-6 flex flex-col gap-4">
      <div className="flex items-start gap-3">
        <span className="w-10 h-10 rounded-full bg-admin-brand text-light-on-primary flex items-center justify-center shrink-0">
          <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
            delete
          </span>
        </span>
        <div className="flex flex-col gap-1">
          <h3 className="font-title text-title-lg text-admin-on-surface">{title}</h3>
          <p className="font-body text-body-md text-light-on-surface-variant">{desc}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 pt-2">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2.5 rounded-lg border border-admin-outline bg-light-surface-container-lowest hover:bg-admin-surface font-label text-label-lg text-admin-on-surface"
        >
          Batal
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={confirming}
          className="px-4 py-2.5 rounded-lg bg-admin-brand hover:bg-danger text-light-on-primary font-label text-label-lg disabled:opacity-50"
        >
          {confirming ? "Menghapus..." : "Hapus Permanen"}
        </button>
      </div>
    </div>
  </dialog>
);

export default DeleteConfirmDialog;
```

- [x] **Step 2: Implement `ToastNotification`**

```tsx
// src/features/admin/components/ToastNotification.tsx
interface ToastNotificationProps {
  message: string;
  type: "success" | "error";
  visible: boolean;
}

export const ToastNotification = ({ message, type, visible }: ToastNotificationProps) => (
  <div
    className={`fixed bottom-6 right-6 z-50 px-5 py-3.5 rounded-xl shadow-lg flex items-center gap-3 transition-opacity ${
      visible ? "opacity-100" : "opacity-0 pointer-events-none"
    } ${
      type === "success"
        ? "bg-light-inverse-surface text-light-inverse-on-surface"
        : "bg-admin-brand text-light-on-primary"
    }`}
    role="alert"
    aria-live="polite"
  >
    <span
      className={`material-symbols-outlined text-title-lg ${
        type === "success" ? "text-brand-sky" : "text-light-on-primary"
      }`}
      aria-hidden="true"
    >
      {type === "success" ? "check_circle" : "error"}
    </span>
    <span className="font-label text-label-lg">{message}</span>
  </div>
);

export default ToastNotification;
```

- [x] **Step 3: Verify**

Run: `npm run build && npx tsc -b`
Expected: success

- [x] **Step 4: Commit**

```bash
git add src/features/admin/components/DeleteConfirmDialog.tsx src/features/admin/components/ToastNotification.tsx
git commit -m "feat(admin): add DeleteConfirmDialog and ToastNotification components"
```

---

### Task 10: Create `AdminDashboardPage` (main component)

**Files:**

- Create: `src/features/admin/page/AdminDashboardPage.tsx`

**Interfaces:**

- Consumes: all components from Tasks 1-9, `adminEventService`, `adminCategoryService`, `mapAdminError`, `useSession`, `RequireAdmin`, `RequireAuth`
- Produces: `<AdminDashboardPage />` — full single-page dashboard

- [x] **Step 1: Implement `AdminDashboardPage`**

```tsx
// src/features/admin/page/AdminDashboardPage.tsx
import { useState, useEffect, useCallback } from "react";
import { Link } from "react-router-dom";
import Alerts from "@/components/Alerts";
import { AdminNavbar } from "@/features/admin/components/AdminNavbar";
import { AdminSidebar } from "@/features/admin/components/AdminSidebar";
import { KpiCard } from "@/features/admin/components/KpiCard";
import { EventsTable } from "@/features/admin/components/EventsTable";
import { CategoriesTable } from "@/features/admin/components/CategoriesTable";
import { EventModal } from "@/features/admin/components/EventModal";
import { CategoryModal } from "@/features/admin/components/CategoryModal";
import { DeleteConfirmDialog } from "@/features/admin/components/DeleteConfirmDialog";
import { ToastNotification } from "@/features/admin/components/ToastNotification";
import { adminEventService } from "@/features/admin/service/eventService";
import { adminCategoryService } from "@/features/admin/service/categoryService";
import { mapAdminError } from "@/features/admin/service/errorMapper";
import { useSession } from "@/hooks/useSession";
import type { EventRecord, EventCategoryRecord } from "@/features/events/types/event.types";
import type { AdminEventInput, AdminCategoryInput } from "@/features/admin/schemas/adminSchemas";

type AdminTab = "events" | "categories";
type EventTypeFilter = "all" | "football" | "concert";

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

const AdminDashboardPage = () => {
  const { signOut } = useSession();
  const [activeTab, setActiveTab] = useState<AdminTab>("events");

  // Data
  const [events, setEvents] = useState<EventRecord[]>([]);
  const [categories, setCategories] = useState<EventCategoryRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Filters
  const [eventTypeFilter, setEventTypeFilter] = useState<EventTypeFilter>("all");
  const [eventSearch, setEventSearch] = useState("");
  const [categoryEventFilter, setCategoryEventFilter] = useState<string>("all");

  // Modals
  const [eventModal, setEventModal] = useState<{
    open: boolean;
    mode: "create" | "edit";
    event?: EventRecord;
  }>({ open: false, mode: "create" });
  const [categoryModal, setCategoryModal] = useState<{
    open: boolean;
    mode: "create" | "edit";
    category?: EventCategoryRecord;
  }>({ open: false, mode: "create" });
  const [deleteConfirm, setDeleteConfirm] = useState<DeleteConfirmState | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  // KPI: total remaining quota
  const totalRemaining = categories.reduce(
    (sum, c) => sum + Math.max(0, c.quota - c.sold),
    0
  );

  // Data fetching
  const fetchEvents = useCallback(async () => {
    try {
      const data = await adminEventService.listEvents();
      setEvents(data);
    } catch (e) {
      setToast({ message: mapAdminError(e), type: "error" });
    }
  }, []);

  const fetchCategories = useCallback(async () => {
    try {
      // Load all categories for KPI + all-events view
      // Group by event client-side
      const allCategories: EventCategoryRecord[] = [];
      for (const event of events) {
        const cats = await adminCategoryService.listCategories(event.id);
        allCategories.push(...cats.map((c) => ({ ...c, eventId: event.id })));
      }
      setCategories(allCategories);
    } catch (e) {
      setToast({ message: mapAdminError(e), type: "error" });
    }
  }, [events]);

  useEffect(() => {
    const load = async () => {
      setIsLoading(true);
      await fetchEvents();
      await fetchCategories();
      setIsLoading(false);
    };
    load();
  }, [fetchEvents, fetchCategories]);

  // Toast auto-hide
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(t);
  }, [toast]);

  // Filtered events
  const filteredEvents = events.filter((ev) => {
    const matchType = eventTypeFilter === "all" || ev.type === eventTypeFilter;
    const q = eventSearch.trim().toLowerCase();
    const matchQuery =
      !q || ev.title.toLowerCase().includes(q) || ev.venue.toLowerCase().includes(q);
    return matchType && matchQuery;
  });

  // Filtered categories
  const filteredCategories = categories.filter(
    (c) =>
      (categoryEventFilter === "all" || c.eventId === categoryEventFilter)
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
      await fetchEvents();
      await fetchCategories();
    } catch (e) {
      setToast({ message: mapAdminError(e), type: "error" });
    } finally {
      setSubmitting(false);
    }
  };

  const handleCategorySubmit = async (data: AdminCategoryInput, eventId: string) => {
    setSubmitting(true);
    try {
      if (categoryModal.category) {
        await adminCategoryService.updateCategory(categoryModal.category.id, data);
        setToast({ message: "Kategori tribun berhasil diperbarui", type: "success" });
      } else {
        await adminCategoryService.createCategory(eventId, data);
        setToast({ message: "Kategori tribun baru ditambahkan", type: "success" });
      }
      await fetchCategories();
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
      if (deleteConfirm.kind === "event") {
        await adminEventService.deleteEvent(deleteConfirm.id);
        setToast({ message: "Acara telah dihapus", type: "success" });
      } else {
        await adminCategoryService.deleteCategory(deleteConfirm.id);
        setToast({ message: "Kategori tribun telah dihapus", type: "success" });
      }
      setDeleteConfirm(null);
      await fetchEvents();
      await fetchCategories();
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

  const openCategoryModal = (category?: EventCategoryRecord) => {
    setCategoryModal({
      open: true,
      mode: category ? "edit" : "create",
      category,
    });
  };

  const confirmDelete = (kind: "event" | "category", id: string, label: string) => {
    setDeleteConfirm({ open: true, kind, id, label });
  };

  return (
    <div className="min-h-screen flex flex-col bg-admin-surface text-admin-on-surface font-body">
      {/* Sticky Navbar */}
      <AdminNavbar onLogout={signOut} />

      {/* Sidebar + Content Grid */}
      <div className="flex-1 max-w-[1280px] w-full mx-auto px-6 lg:px-10 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Sidebar */}
        <AdminSidebar activeTab={activeTab} onTabChange={setActiveTab} />

        {/* Main Content */}
        <main className="flex flex-col gap-6 lg:col-span-9">
          {/* KPI Strip */}
          <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <KpiCard label="Total Acara Terjadwal" value={`${events.length} Acara`} />
            <KpiCard label="Kategori Tribun Aktif" value={`${categories.length} Kategori`} />
            <KpiCard
              label="Sisa Kuota Tiket GBK"
              value={`${totalRemaining.toLocaleString("id-ID")} Tiket`}
              variant="brand"
            />
          </section>

          {/* VIEW 1: Events */}
          <section
            id="view-events"
            className={activeTab === "events" ? "flex flex-col gap-5" : "hidden"}
          >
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
                onDelete={(ev) => confirmDelete("event", ev.id, ev.title)}
              />
            )}
          </section>

          {/* VIEW 2: Categories */}
          <section
            id="view-categories"
            className={activeTab === "categories" ? "flex flex-col gap-5" : "hidden"}
          >
            {/* Page Header */}
            <div className="bg-light-surface-container-lowest border border-admin-outline rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
              <div className="flex flex-col gap-1">
                <h1 className="font-headline text-headline-md text-admin-on-surface">
                  Kelola Kategori Tribun
                </h1>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Atur harga tiket, kuota total, dan sisa kursi untuk setiap acara di GBK.
                </p>
              </div>
              <button
                type="button"
                onClick={() => openCategoryModal()}
                className="inline-flex items-center justify-center gap-2 bg-brand-blue hover:bg-brand-deep text-light-on-primary px-5 py-2.5 rounded-lg font-label text-label-lg transition-colors duration-state-change shrink-0"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  add
                </span>
                Tambah Kategori
              </button>
            </div>

            {/* Event Filter */}
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <label
                  htmlFor="cat-event-filter"
                  className="font-label text-label-md text-admin-on-surface"
                >
                  Filter Acara:
                </label>
                <select
                  id="cat-event-filter"
                  value={categoryEventFilter}
                  onChange={(e) => setCategoryEventFilter(e.target.value)}
                  className="rounded-lg border border-admin-outline bg-light-surface-container-lowest px-3.5 py-2 font-body text-body-md text-admin-on-surface focus:border-brand-blue focus:ring-1 focus:ring-brand-blue"
                >
                  <option value="all">Semua Acara</option>
                  {events.map((ev) => (
                    <option key={ev.id} value={ev.id}>
                      {ev.title}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Categories Table */}
            {isLoading ? (
              <p className="font-body text-body-md text-light-on-surface-variant">
                Memuat kategori...
              </p>
            ) : (
              <CategoriesTable
                categories={filteredCategories}
                onEdit={openCategoryModal}
                onDelete={(cat) => confirmDelete("category", cat.id, cat.name)}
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

      <CategoryModal
        open={categoryModal.open}
        mode={categoryModal.mode}
        category={categoryModal.category}
        events={events}
        defaultEventId={categoryModal.category?.eventId}
        onClose={() => setCategoryModal({ open: false, mode: "create" })}
        onSubmit={handleCategorySubmit}
      />

      <DeleteConfirmDialog
        open={deleteConfirm?.open ?? false}
        title={
          deleteConfirm?.kind === "event"
            ? "Hapus Acara?"
            : "Hapus Kategori?"
        }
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
```

- [x] **Step 2: Verify**

Run: `npm run build && npx tsc -b`
Expected: success (check for type errors in `EventCategoryRecord.eventId` — may need to verify the type has `eventId`)

- [x] **Step 3: Commit**

```bash
git add src/features/admin/page/AdminDashboardPage.tsx
git commit -m "feat(admin): add AdminDashboardPage single-page component"
```

---

### Task 11: Update routes in `App.tsx`

**Files:**

- Modify: `src/App.tsx`

**Interfaces:**

- Consumes: `AdminDashboardPage` (Task 10)
- Produces: `/admin` route, legacy redirects

- [x] **Step 1: Update `App.tsx`**

Replace the two admin routes:

```tsx
// Remove these imports:
// import AdminEventsPage from "./features/admin/page/AdminEventsPage";
// import AdminCategoriesPage from "./features/admin/page/AdminCategoriesPage";

// Add:
import AdminDashboardPage from "./features/admin/page/AdminDashboardPage";
```

Replace the two admin route definitions:

```tsx
// Replace:
// <Route path="/admin/events" element={<RequireAdmin><RequireAuth><AdminEventsPage /></RequireAuth></RequireAdmin>} />
// <Route path="/admin/events/:eventId/categories" element={<RequireAdmin><RequireAuth><AdminCategoriesPage /></RequireAuth></RequireAdmin>} />

// With:
<Route
  path="/admin"
  element={
    <RequireAdmin>
      <RequireAuth>
        <AdminDashboardPage />
      </RequireAuth>
    </RequireAdmin>
  }
/>
<Route path="/admin/events" element={<Navigate to="/admin" replace />} />
<Route
  path="/admin/events/:eventId/categories"
  element={<Navigate to="/admin" replace />}
/>
```

- [x] **Step 2: Verify**

Run: `npm run build && npx tsc -b`
Expected: success

- [x] **Step 3: Commit**

```bash
git add src/App.tsx
git commit -m "feat(admin): replace two-page routes with single /admin dashboard route"
```

---

### Task 12: Delete obsolete files

**Files:**

- Delete: `src/features/admin/page/AdminEventsPage.tsx`
- Delete: `src/features/admin/page/AdminCategoriesPage.tsx`
- Delete: `src/features/admin/components/AdminLayout.tsx`
- Delete: `src/features/admin/components/AdminFormDialog.tsx`

**Interfaces:**

- Consumes: nothing
- Produces: clean file tree, no dead code

- [x] **Step 1: Verify no remaining imports**

Run: `grep -r "AdminEventsPage\|AdminCategoriesPage\|AdminLayout\|AdminFormDialog" src/ --include="*.tsx" --include="*.ts"`
Expected: only `AdminDashboardPage` references (or none)

If any import remains, fix it first.

- [x] **Step 2: Delete files**

```bash
git rm src/features/admin/page/AdminEventsPage.tsx
git rm src/features/admin/page/AdminCategoriesPage.tsx
git rm src/features/admin/components/AdminLayout.tsx
git rm src/features/admin/components/AdminFormDialog.tsx
```

- [x] **Step 3: Verify**

Run: `npm run build && npx tsc -b && npm run lint`
Expected: success

- [x] **Step 4: Commit**

```bash
git commit -m "chore(admin): remove obsolete two-page admin components"
```

---

### Task 13: Verify `EventCategoryRecord` type has `eventId`

**Files:**

- Read/Modify: `src/features/events/types/event.types.ts`

**Interfaces:**

- Consumes: `EventCategoryRecord` type
- Produces: verified type with `eventId: string`

- [x] **Step 1: Check type definition**

Read `src/features/events/types/event.types.ts` and verify `EventCategoryRecord` includes `eventId: string`. If missing, add it:

```typescript
export interface EventCategoryRecord {
  id: string;
  eventId: string;  // ADD if missing
  name: string;
  price: number;
  quota: number;
  sold: number;
  remaining: number;
}
```

Also check `categoryService.ts` — if `listCategories` returns rows without `eventId`, map it:

```typescript
// In categoryService.ts, if the row doesn't have event_id, add it
// The Supabase query should include event_id in the select
```

- [x] **Step 2: Verify**

Run: `npm run build && npx tsc -b`
Expected: success

- [x] **Step 3: Commit (only if changes were made)**

```bash
git add src/features/events/types/event.types.ts
git commit -m "fix(events): ensure EventCategoryRecord includes eventId"
```

---

### Task 14: Final verification

**Files:**

- None (verification only)

- [x] **Step 1: Run full check**

```bash
npm run lint
npm run build
NODE_OPTIONS=--max-old-space-size=4096 npx tsc -b
```

Expected: all pass, no errors

- [x] **Step 2: Manual test (dev server)**

```bash
npm run dev
```

Navigate to `/admin`:

- KPI strip shows 3 cards with live counts
- Sidebar tabs switch between Events and Categories views
- Events table shows all events, filter pills work, search works
- Categories table shows all categories, event filter dropdown works
- Create/Edit Event modal opens, saves, refreshes table
- Create/Edit Category modal opens, saves, refreshes table
- Delete confirmation dialog works, toast appears
- Logout button works
- Mobile (320px): sidebar hidden, content full-width, tables scroll horizontally

- [x] **Step 3: Final commit (if any uncommitted changes)**

```bash
git add -A
git commit -m "feat(admin): complete admin dashboard redesign"
```
