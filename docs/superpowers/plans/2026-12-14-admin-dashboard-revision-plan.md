# Admin Dashboard Revision — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace global "Kategori Tribun" tab with inline tribun management at `/admin/events/:eventId` — event detail page with two tabs: "Info Acara" | "Kelola Tribun".

**Architecture:** Add new route + page component for event detail; modify existing AdminDashboardPage to remove Categories tab and make events table rows navigable; reuse existing EventModal, CategoryModal, DeleteConfirmDialog; add `getEventById` to eventService.

**Tech Stack:** React 19, React Router 7, TypeScript 5.7 strict, Tailwind CSS 4 + shadcn/ui, Supabase (Postgres + RLS), React Hook Form + Zod.

**Spec:** `docs/superpowers/specs/2026-12-14-admin-event-detail-design.md`

## Global Constraints

- TypeScript strict mode (`strict`, `noUnusedLocals`, `noUnusedParameters`, `noFallthroughCasesInSwitch`) — no `any`, no `@ts-ignore`.
- Follow DESIGN.md tokens exactly: colors, typography, spacing, radius, elevation, motion.
- UI text in Bahasa Indonesia.
- Data access via service layer only (`src/features/admin/service/*.ts`), never call Supabase directly from components.
- RLS on all tables; `orders`/`tickets` owner-based. No service role key on client.
- Path aliases: `@/*` → `src/*`, `@/home/*` → `src/features/home/*`.
- Run `npm run lint`, `npm run build`, `npx tsc -b` before commit — all must pass.
- No dead code — remove commented blocks and unused imports when touching files.

## Review Focus

| Input / Condition | Expected Behavior |
|-------------------|-------------------|
| `eventId` tidak valid / tidak ditemukan di URL | Redirect ke `/admin` + toast error, tidak crash |
| Event tanpa kategori (kategori array kosong) | Tab "Kelola Tribun" tampil empty state, tombol "Tambah Kategori" aktif |
| Kategori dengan `sold > quota` (data korup) | Progress bar clamp max 100%, sisa = 0, status danger |
| Mobile viewport (<1024px) | Sidebar tidak menghilangkan content, tabs stacked, content scrollable |
| Modal buka saat data loading | Disable submit, tampilkan spinner, hindari double-submit |
| Tekan ESC / klik overlay modal | Tutup modal, tidak submit form, tidak tutup browser tab |

---

### Task 1: Add `getEventById` to Event Service

**Files:**
- Modify: `src/features/admin/service/eventService.ts`

**Interfaces:**
- Consumes: `supabase` client from `@/lib/supabase`
- Produces: `adminEventService.getEventById(id: string): Promise<EventWithCategories>`

- [ ] **Step 1: Add `EventWithCategories` type to event types**

```typescript
// src/features/events/types/event.types.ts (or inline in service)
interface EventWithCategories extends EventRecord {
  categories: EventCategoryRecord[];
}
```

- [ ] **Step 2: Implement `getEventById` in `eventService.ts`**

```typescript
async getEventById(id: string): Promise<EventWithCategories> {
  const { data: eventData, error: eventError } = await supabase
    .from("events")
    .select("*")
    .eq("id", id)
    .single();
  if (eventError) throw new Error(mapAdminError(eventError));

  const { data: catData, error: catError } = await supabase
    .from("ticket_categories")
    .select("*")
    .eq("event_id", id)
    .order("price", { ascending: false });
  if (catError) throw new Error(mapAdminError(catError));

  return {
    ...mapEvent(eventData as EventRow),
    categories: (catData as CategoryRow[]).map(mapCategory),
  };
}
```

- [ ] **Step 3: Verify TypeScript compiles**

Run: `npx tsc -b`
Expected: PASS

- [ ] **Step 4: Commit**

```bash
git add src/features/admin/service/eventService.ts
git commit -m "feat(admin): add getEventById to event service"
```

---

### Task 2: Create `AdminEventDetailPage` Component

**Files:**
- Create: `src/features/admin/page/AdminEventDetailPage.tsx`

**Interfaces:**
- Consumes: `adminEventService.getEventById`, `adminCategoryService` (listCategories, createCategory, updateCategory, deleteCategory), `useNavigate`, `useParams` from `react-router-dom`
- Produces: Page component rendering event detail with tabs

- [ ] **Step 1: Create component skeleton with data fetching**

```tsx
// src/features/admin/page/AdminEventDetailPage.tsx
import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { adminEventService } from "@/features/admin/service/eventService";
import { adminCategoryService } from "@/features/admin/service/categoryService";
import { mapAdminError } from "@/features/admin/service/errorMapper";
import { AdminNavbar } from "@/features/admin/components/AdminNavbar";
import { AdminEventDetailTabs } from "@/features/admin/components/AdminEventDetailTabs";
import { EventModal } from "@/features/admin/components/EventModal";
import { CategoryModal } from "@/features/admin/components/CategoryModal";
import { DeleteConfirmDialog } from "@/features/admin/components/DeleteConfirmDialog";
import { ToastNotification } from "@/features/admin/components/ToastNotification";
import { useSession } from "@/hooks/useSession";
import type { EventWithCategories, EventCategoryRecord } from "@/features/events/types/event.types";
import type { AdminEventInput, AdminCategoryInput } from "@/features/admin/schemas/adminSchemas";

const AdminEventDetailPage = () => {
  const { eventId } = useParams<{ eventId: string }>();
  const navigate = useNavigate();
  const { logout } = useSession();
  const [event, setEvent] = useState<EventWithCategories | null>(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);
  // ... modal states, handlers
};
```

- [ ] **Step 2: Implement `fetchEvent` with error handling + redirect**

```tsx
const fetchEvent = async () => {
  if (!eventId) { navigate("/admin"); return; }
  setLoading(true);
  try {
    const data = await adminEventService.getEventById(eventId);
    setEvent(data);
  } catch (e) {
    setToast({ message: mapAdminError(e), type: "error" });
    navigate("/admin");
  } finally {
    setLoading(false);
  }
};

useEffect(() => { fetchEvent(); }, [eventId, navigate]);
```

- [ ] **Step 3: Implement modal handlers (reuse existing patterns from AdminDashboardPage)**

- `handleEventSubmit` → call `adminEventService.updateEvent` + `fetchEvent`
- `handleCategorySubmit` → call `adminCategoryService.createCategory/updateCategory` + `fetchEvent`
- `handleDeleteEvent` → call `adminEventService.deleteEvent` + `navigate("/admin")`
- `handleDeleteCategory` → call `adminCategoryService.deleteCategory` + `fetchEvent`

- [ ] **Step 4: Render layout per spec (2-col grid lg, stacked mobile)**

```tsx
return (
  <div className="min-h-screen bg-admin-surface text-admin-on-surface font-body">
    <AdminNavbar onLogout={logout} />
    {loading ? <LoadingSkeleton /> : event ? (
      <main className="max-w-[1280px] mx-auto px-6 lg:px-10 py-8">
        {/* Breadcrumb */}
        <nav className="mb-6 flex items-center gap-1.5 text-label-md text-light-on-surface-variant" aria-label="Breadcrumb">
          <a href="/admin" className="text-brand-blue hover:text-brand-deep">Acara</a>
          <span aria-hidden="true">/</span>
          <span className="text-light-on-surface truncate max-w-[300px]">{event.title}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Sidebar - Event Header Card */}
          <aside className="lg:col-span-3 hidden lg:block">
            <EventHeaderCard event={event} onEdit={openEditEventModal} onDelete={confirmDeleteEvent} />
          </aside>

          {/* Main - Tabs */}
          <section className="lg:col-span-9">
            <AdminEventDetailTabs
              event={event}
              onEditEvent={openEditEventModal}
              onDeleteEvent={confirmDeleteEvent}
              onCreateCategory={openCreateCategoryModal}
              onEditCategory={openEditCategoryModal}
              onDeleteCategory={confirmDeleteCategory}
            />
          </section>
        </div>
      </main>
    ) : null}

    {/* Modals: EventModal, CategoryModal, DeleteConfirmDialog, ToastNotification */}
  </div>
);
```

- [ ] **Step 5: Verify TypeScript compiles + lint**

Run: `npx tsc -b && npm run lint`
Expected: PASS

- [ ] **Step 6: Commit**

```bash
git add src/features/admin/page/AdminEventDetailPage.tsx
git commit -m "feat(admin): add AdminEventDetailPage with tabs"
```

---

### Task 3: Create `EventHeaderCard` Component

**Files:**
- Create: `src/features/admin/components/EventHeaderCard.tsx`

**Interfaces:**
- Consumes: `EventWithCategories` prop
- Produces: Card with image, title, badges, meta, quick actions, stats

- [ ] **Step 1: Implement component per spec**

```tsx
// src/features/admin/components/EventHeaderCard.tsx
import type { EventWithCategories } from "@/features/events/types/event.types";

interface EventHeaderCardProps {
  event: EventWithCategories;
  onEdit: () => void;
  onDelete: () => void;
}

export const EventHeaderCard = ({ event, onEdit, onDelete }: EventHeaderCardProps) => {
  const totalQuota = event.categories.reduce((sum, c) => sum + c.quota, 0);
  const totalSold = event.categories.reduce((sum, c) => sum + c.sold, 0);
  const remaining = totalQuota - totalSold;

  return (
    <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6 shadow-md space-y-4">
      {/* Image + Title + Badges */}
      <div className="flex items-start gap-4">
        <div className="w-20 h-14 rounded-lg bg-light-surface-container flex items-center justify-center shrink-0">
          {event.imageUrl ? (
            <img src={event.imageUrl} alt="" className="w-full h-full rounded-lg object-cover" />
          ) : (
            <span className="material-symbols-outlined text-title-lg text-light-outline">image</span>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-headline text-headline-md text-admin-on-surface truncate">{event.title}</h2>
            <span className={`px-2.5 py-1 rounded-full font-label text-label-md ${
              event.type === "football" ? "bg-brand-tint text-brand-deep"
              : "bg-admin-surface text-admin-on-surface border border-admin-outline"
            }`}>
              {event.type === "football" ? "Sepak Bola" : "Konser"}
            </span>
            <span className={`status-pill ${event.status === "available" ? "status-available" : event.status === "low" ? "status-low" : "status-soldout"}`}>
              {event.status === "available" ? "Tersedia" : event.status === "low" ? "Hampir Habis" : "Habis"}
            </span>
          </div>
          <p className="font-body text-body-md text-light-on-surface-variant mt-2 flex items-center gap-2">
            <span className="material-symbols-outlined text-body-md" aria-hidden="true">event</span>
            <span>{formatDate(event.eventDate)} · {event.eventTime} {event.timeZone}</span>
          </p>
          <p className="font-body text-body-md text-light-on-surface-variant flex items-center gap-2">
            <span className="material-symbols-outlined text-body-md" aria-hidden="true">location_on</span>
            <span>{event.venue}</span>
          </p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="flex items-center gap-2 pt-2 border-t border-light-outline-variant">
        <button type="button" onClick={onEdit} className="btn btn-secondary">
          <span className="material-symbols-outlined">edit</span> Edit
        </button>
        <button type="button" onClick={onDelete} className="btn btn-danger">
          <span className="material-symbols-outlined">delete</span> Hapus
        </button>
      </div>

      {/* Description */}
      {event.description && (
        <p className="font-body text-body-md text-light-on-surface-variant pt-2 border-t border-light-outline-variant">
          {event.description}
        </p>
      )}

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 pt-2 border-t border-light-outline-variant">
        <StatItem label="Total Kategori" value={event.categories.length} />
        <StatItem label="Kuota Total" value={totalQuota.toLocaleString("id-ID")} />
        <StatItem label="Sisa Tiket" value={remaining.toLocaleString("id-ID")} variant="brand" />
      </div>
    </div>
  );
};
```

- [ ] **Step 2: Add `StatItem` sub-component + `formatDate` helper**

- [ ] **Step 3: Verify TypeScript compiles**

Run: `npx tsc -b`
Expected: PASS

- [ ] **Step 4: Commit**

```bash
git add src/features/admin/components/EventHeaderCard.tsx
git commit -m "feat(admin): add EventHeaderCard component"
```

---

### Task 4: Create `AdminEventDetailTabs` Component

**Files:**
- Create: `src/features/admin/components/AdminEventDetailTabs.tsx`

**Interfaces:**
- Consumes: `EventWithCategories`, handlers for edit/delete event, create/edit/delete category
- Produces: Tab bar + two tab panels (Info Acara, Kelola Tribun)

- [ ] **Step 1: Implement tab bar with underline indicator**

```tsx
// src/features/admin/components/AdminEventDetailTabs.tsx
import { useState, useEffect } from "react";
import { EventInfoTab } from "./EventInfoTab";
import { CategoryManagementTab } from "./CategoryManagementTab";
import type { EventWithCategories } from "@/features/events/types/event.types";

type Tab = "info" | "tribun";

interface AdminEventDetailTabsProps {
  event: EventWithCategories;
  onEditEvent: () => void;
  onDeleteEvent: () => void;
  onCreateCategory: () => void;
  onEditCategory: (category: EventCategoryRecord) => void;
  onDeleteCategory: (category: EventCategoryRecord) => void;
}

export const AdminEventDetailTabs = ({
  event,
  onEditEvent,
  onDeleteEvent,
  onCreateCategory,
  onEditCategory,
  onDeleteCategory,
}: AdminEventDetailTabsProps) => {
  const [activeTab, setActiveTab] = useState<Tab>("info");

  // Sync with URL hash
  useEffect(() => {
    const hash = window.location.hash.replace("#tab=", "");
    if (hash === "tribun" || hash === "info") setActiveTab(hash);
  }, []);

  const handleTabChange = (tab: Tab) => {
    setActiveTab(tab);
    window.location.hash = `tab=${tab}`;
  };

  return (
    <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl shadow-sm">
      {/* Tab Bar */}
      <div className="flex border-b border-light-outline-variant" role="tablist" aria-label="Kelola acara">
        <button
          role="tab"
          aria-selected={activeTab === "info"}
          className={`px-4 py-3 font-label text-label-lg border-b-2 transition-colors duration-150 ${
            activeTab === "info"
              ? "text-brand-blue border-brand-blue"
              : "text-light-outline hover:text-light-on-surface"
          }`}
          onClick={() => handleTabChange("info")}
        >
          Info Acara
        </button>
        <button
          role="tab"
          aria-selected={activeTab === "tribun"}
          className={`px-4 py-3 font-label text-label-lg border-b-2 transition-colors duration-150 ${
            activeTab === "tribun"
              ? "text-brand-blue border-brand-blue"
              : "text-light-outline hover:text-light-on-surface"
          }`}
          onClick={() => handleTabChange("tribun")}
        >
          Kelola Tribun
        </button>
      </div>

      {/* Tab Panels */}
      <div className="p-6">
        {activeTab === "info" && (
          <EventInfoTab event={event} onEdit={onEditEvent} onDelete={onDeleteEvent} />
        )}
        {activeTab === "tribun" && (
          <CategoryManagementTab
            event={event}
            onCreate={onCreateCategory}
            onEdit={onEditCategory}
            onDelete={onDeleteCategory}
          />
        )}
      </div>
    </div>
  );
};
```

- [ ] **Step 2: Verify TypeScript compiles**

Run: `npx tsc -b`
Expected: PASS

- [ ] **Step 3: Commit**

```bash
git add src/features/admin/components/AdminEventDetailTabs.tsx
git commit -m "feat(admin): add AdminEventDetailTabs component"
```

---

### Task 5: Create `EventInfoTab` Component

**Files:**
- Create: `src/features/admin/components/EventInfoTab.tsx`

**Interfaces:**
- Consumes: `EventWithCategories`, `onEdit`, `onDelete`
- Produces: Read-only form fields grid + Edit button

- [ ] **Step 1: Implement per spec (read-only inputs + Edit button)**

```tsx
// src/features/admin/components/EventInfoTab.tsx
import type { EventWithCategories } from "@/features/events/types/event.types";

interface EventInfoTabProps {
  event: EventWithCategories;
  onEdit: () => void;
  onDelete: () => void;
}

const field = (label: string, value: string) => (
  <div className="flex flex-col gap-1.5">
    <label className="font-label text-label-md text-light-on-surface-variant">{label}</label>
    <input
      type="text"
      value={value || "—"}
      readOnly
      className="rounded-lg border border-light-outline-variant bg-light-surface-container px-3.5 py-2.5 text-body-md text-light-on-surface"
    />
  </div>
);

export const EventInfoTab = ({ event, onEdit }: EventInfoTabProps) => (
  <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6">
    <h3 className="font-title text-title-lg text-admin-on-surface mb-6">Detail Acara</h3>
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {field("Nama Acara", event.title)}
      {field("Tipe Acara", event.type === "football" ? "Sepak Bola" : "Konser")}
      {field("Tanggal", formatDate(event.eventDate))}
      {field("Waktu", `${event.eventTime} ${event.timeZone}`)}
      {field("Venue", event.venue)}
      {field("URL Gambar", event.imageUrl || "Tidak ada gambar")}
    </div>
    {event.description && (
      <div className="mt-6 flex flex-col gap-1.5">
        <label className="font-label text-label-md text-light-on-surface-variant">Deskripsi</label>
        <textarea
          value={event.description}
          readOnly
          rows={4}
          className="rounded-lg border border-light-outline-variant bg-light-surface-container px-3.5 py-2.5 text-body-md text-light-on-surface resize-none"
        />
      </div>
    )}
    <div className="mt-6 flex items-center gap-2">
      <button type="button" onClick={onEdit} className="btn btn-primary">
        <span className="material-symbols-outlined">edit</span> Edit Info Acara
      </button>
    </div>
  </div>
);
```

- [ ] **Step 2: Add `formatDate` helper**

- [ ] **Step 3: Verify TypeScript compiles**

Run: `npx tsc -b`
Expected: PASS

- [ ] **Step 4: Commit**

```bash
git add src/features/admin/components/EventInfoTab.tsx
git commit -m "feat(admin): add EventInfoTab component"
```

---

### Task 6: Create `CategoryManagementTab` Component

**Files:**
- Create: `src/features/admin/components/CategoryManagementTab.tsx`

**Interfaces:**
- Consumes: `EventWithCategories`, `onCreate`, `onEdit(category)`, `onDelete(category)`
- Produces: Stats row (3 KPI cards) + tribun table with progress bars

- [ ] **Step 1: Implement stats row + table per spec**

```tsx
// src/features/admin/components/CategoryManagementTab.tsx
import type { EventWithCategories, EventCategoryRecord } from "@/features/events/types/event.types";

interface CategoryManagementTabProps {
  event: EventWithCategories;
  onCreate: () => void;
  onEdit: (category: EventCategoryRecord) => void;
  onDelete: (category: EventCategoryRecord) => void;
}

const formatRupiah = (n: number) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(n);
const formatNumber = (n: number) => n.toLocaleString("id-ID");
const getProgressColor = (pct: number) => pct >= 90 ? "danger" : pct >= 70 ? "warning" : "primary";

export const CategoryManagementTab = ({ event, onCreate, onEdit, onDelete }: CategoryManagementTabProps) => {
  const categories = event.categories;
  const totalQuota = categories.reduce((s, c) => s + c.quota, 0);
  const totalSold = categories.reduce((s, c) => s + c.sold, 0);
  const totalRemaining = totalQuota - totalSold;

  return (
    <div className="flex flex-col gap-6">
      {/* Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <KpiCard label="Total Kategori" value={categories.length} />
        <KpiCard label="Kuota Total" value={formatNumber(totalQuota)} />
        <KpiCard label="Sisa Tiket" value={formatNumber(totalRemaining)} variant="brand" />
      </div>

      {/* Table */}
      <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-xl shadow-sm overflow-hidden">
        <div className="p-4 border-b border-light-outline-variant flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h3 className="font-title text-title-lg text-admin-on-surface">Kategori Tribun</h3>
          <button type="button" onClick={onCreate} className="btn btn-primary shrink-0">
            <span className="material-symbols-outlined">add</span> Tambah Kategori
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-admin-outline bg-admin-surface">
                <th className="p-4 font-label text-label-md text-admin-on-surface">Nama Kategori</th>
                <th className="p-4 font-label text-label-md text-admin-on-surface">Harga</th>
                <th className="p-4 font-label text-label-md text-admin-on-surface">Kuota</th>
                <th className="p-4 font-label text-label-md text-admin-on-surface">Terjual</th>
                <th className="p-4 font-label text-label-md text-admin-on-surface">Sisa</th>
                <th className="p-4 font-label text-label-md text-admin-on-surface">Level Terjual</th>
                <th className="p-4 font-label text-label-md text-admin-on-surface text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-admin-outline text-body-md">
              {categories.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-4 text-center text-light-on-surface-variant">
                    Belum ada kategori tribun. Klik "Tambah Kategori" untuk memulai.
                  </td>
                </tr>
              ) : (
                categories.map((cat) => {
                  const soldPct = cat.quota > 0 ? Math.round((cat.sold / cat.quota) * 100) : 0;
                  const clampedPct = Math.min(100, soldPct);
                  const progressColor = getProgressColor(clampedPct);
                  return (
                    <tr key={cat.id} className="hover:bg-admin-surface transition-colors duration-150">
                      <td className="p-4 font-label text-label-lg text-admin-on-surface">{cat.name}</td>
                      <td className="p-4 font-mono text-mono-sm tabular-nums">{formatRupiah(cat.price)}</td>
                      <td className="p-4 font-mono text-mono-sm text-light-on-surface-variant tabular-nums">{formatNumber(cat.quota)}</td>
                      <td className="p-4 font-mono text-mono-sm text-light-on-surface-variant tabular-nums">{formatNumber(cat.sold)}</td>
                      <td className="p-4 font-mono text-mono-sm text-light-on-surface tabular-nums">{formatNumber(Math.max(0, cat.quota - cat.sold))}</td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <div className="progress h-1.5 bg-light-surface-container rounded-full overflow-hidden flex-1 min-w-0">
                            <div className={`progress-bar h-full rounded-full transition-all duration-300 ${progressColor === "danger" ? "bg-danger" : progressColor === "warning" ? "bg-warning" : "bg-brand-blue"}`} style={{ width: `${clampedPct}%` }} />
                          </div>
                          <span className="font-mono text-mono-sm text-light-on-surface-variant tabular-nums w-10 text-right">{clampedPct}%</span>
                        </div>
                      </td>
                      <td className="p-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button type="button" onClick={() => onEdit(cat)} className="btn btn-secondary btn-sm">Edit</button>
                          <button type="button" onClick={() => onDelete(cat)} className="btn btn-danger btn-sm">Hapus</button>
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
```

- [ ] **Step 2: Verify TypeScript compiles**

Run: `npx tsc -b`
Expected: PASS

- [ ] **Step 3: Commit**

```bash
git add src/features/admin/components/CategoryManagementTab.tsx
git commit -m "feat(admin): add CategoryManagementTab component"
```

---

### Task 7: Update `App.tsx` — Add Route

**Files:**
- Modify: `src/App.tsx`

**Interfaces:**
- Consumes: `AdminEventDetailPage` component
- Produces: Route `/admin/events/:eventId`

- [ ] **Step 1: Import AdminEventDetailPage**

```tsx
import AdminEventDetailPage from "./features/admin/page/AdminEventDetailPage";
```

- [ ] **Step 2: Add route inside RequireAdmin + RequireAuth**

```tsx
<Route
  path="/admin/events/:eventId"
  element={
    <RequireAdmin>
      <RequireAuth>
        <AdminEventDetailPage />
      </RequireAuth>
    </RequireAdmin>
  }
/>
```

- [ ] **Step 3: Verify TypeScript compiles + lint + build**

Run: `npx tsc -b && npm run lint && npm run build`
Expected: PASS

- [ ] **Step 4: Commit**

```bash
git add src/App.tsx
git commit -m "feat(admin): add /admin/events/:eventId route"
```

---

### Task 8: Modify `AdminDashboardPage` — Remove Categories Tab + Add Row Navigation

**Files:**
- Modify: `src/features/admin/page/AdminDashboardPage.tsx`

**Changes:**
- Remove `AdminTab` type "categories", `activeTab` state, `CategoriesTable` import
- Remove Categories tab from `AdminNavbar` (if it renders tabs) or `AdminSidebar`
- Update `EventsTable` to accept `onNavigate` prop (or make rows clickable)
- Remove Categories-related state: `categories`, `categoryEventFilter`, `filteredCategories`, `categoryModal`, `handleCategorySubmit`, `openCategoryModal`
- Update KPI strip: remove "Kategori Tribun Aktif" card, keep "Total Acara" + "Sisa Kuota"
- Remove Categories view section (lines 291-356)
- Remove `CategoryModal` from modals section

- [ ] **Step 1: Update imports — remove CategoriesTable, CategoryModal**

- [ ] **Step 2: Simplify state — keep only events, event filters, eventModal, deleteConfirm, toast**

- [ ] **Step 3: Update `EventsTable` prop — add `onNavigate?: (id: string) => void`**

```tsx
// In EventsTable.tsx
interface EventsTableProps {
  events: EventRecord[];
  onEdit: (event: EventRecord) => void;
  onDelete: (event: EventRecord) => void;
  onNavigate?: (id: string) => void; // NEW
}
```

- [ ] **Step 4: Make table rows clickable in `EventsTable.tsx`**

```tsx
<tr
  key={event.id}
  className={`hover:bg-admin-surface transition-colors duration-150 ${onNavigate ? "cursor-pointer" : ""}`}
  onClick={() => onNavigate?.(event.id)}
>
```

- [ ] **Step 5: Pass `onNavigate` from `AdminDashboardPage`**

```tsx
<EventsTable
  events={filteredEvents}
  onEdit={openEventModal}
  onDelete={(ev) => confirmDelete("event", ev.id, ev.title)}
  onNavigate={(id) => navigate(`/admin/events/${id}`)}
/>
```

- [ ] **Step 6: Remove Categories view section + CategoryModal + category state**

- [ ] **Step 7: Verify TypeScript compiles + lint + build**

Run: `npx tsc -b && npm run lint && npm run build`
Expected: PASS

- [ ] **Step 8: Commit**

```bash
git add src/features/admin/page/AdminDashboardPage.tsx src/features/admin/components/EventsTable.tsx
git commit -m "feat(admin): remove Categories tab, add row navigation to detail"
```

---

### Task 9: Update `AdminNavbar` / `AdminSidebar` — Remove Categories Tab

**Files:**
- Modify: `src/features/admin/components/AdminNavbar.tsx` (or `AdminSidebar.tsx`)

**Changes:**
- Remove "Kategori Tribun" tab/button from sidebar navigation
- Keep only "Acara" (now sole item)

- [ ] **Step 1: Check which component renders the tabs** (likely `AdminSidebar`)

- [ ] **Step 2: Remove categories tab from nav items array**

- [ ] **Step 3: Verify TypeScript compiles**

Run: `npx tsc -b`
Expected: PASS

- [ ] **Step 4: Commit**

```bash
git add src/features/admin/components/AdminSidebar.tsx
git commit -m "feat(admin): remove Categories tab from sidebar"
```

---

### Task 10: Verify & Test Full Flow

**Files:**
- No new files

- [ ] **Step 1: Start dev server**

Run: `npm run dev`
Expected: Server starts on port 5173

- [ ] **Step 2: Manual verification checklist**
  - [ ] `/admin` loads → shows only "Acara" tab, KPI strip (2 cards), events table
  - [ ] Click row → navigates to `/admin/events/:eventId`
  - [ ] Detail page loads → sidebar shows event info + stats, tabs "Info Acara" | "Kelola Tribun"
  - [ ] Tab "Info Acara" → read-only fields populated, "Edit Info Acara" opens EventModal (edit mode)
  - [ ] Tab "Kelola Tribun" → stats row (3 KPI), table with progress bars colored correctly
  - [ ] "Tambah Kategori" → opens CategoryModal (create mode, eventId pre-filled)
  - [ ] Edit category row → opens CategoryModal (edit mode, pre-filled)
  - [ ] Delete category → confirm dialog → deletes → refresh
  - [ ] Edit event from detail page → EventModal edit → saves → refresh
  - [ ] Delete event from detail page → confirm dialog → deletes → redirect to `/admin`
  - [ ] Mobile viewport (<1024px) → sidebar stacks or collapses, tabs work, tables scroll horizontally
  - [ ] ESC / overlay click closes modals
  - [ ] Loading states show spinners, submit buttons disabled during async

- [ ] **Step 3: Run lint + build + type-check**

Run: `npm run lint && npm run build && npx tsc -b`
Expected: All PASS

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "feat(admin): complete admin dashboard revision with event detail tabs"
```

---

## Execution Notes

- Tasks 1-6 can be done in parallel (independent new files)
- Task 7 depends on Task 2 (page exists)
- Task 8 depends on Task 7 (route exists) + Task 1 (service method)
- Task 9 can be done anytime
- Task 10 is final integration test

**Recommended execution:** Subagent-driven (fresh context per task) for Tasks 1-6, then sequential for 7-10.