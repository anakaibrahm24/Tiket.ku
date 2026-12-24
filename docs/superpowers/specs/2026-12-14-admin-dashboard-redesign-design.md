# Design Spec: Admin Dashboard Redesign (GBK)

**Tanggal:** 2026-12-14  
**Branch:** `feat/admin-dashboard-redesign`  
**Referensi:** `.stitch/tiket.ku_admin_dashboard_gbk/code.html`  
**Status:** Draft — menunggu approval

---

## 1. Intent & Why

Mengganti admin dashboard dua-halaman terpisah (`/admin/events` + `/admin/events/:eventId/categories`) dengan **single-page dashboard** terpadu seperti desain Stitch. Tujuan: UX admin lebih efisien (switch tab tanpa reload), overview KPI langsung terlihat, konsisten dengan design system Tiket.ku.

---

## 2. Goals / Non-Goals / Anti-Goals

| Goals | Non-Goals | Anti-Goals |
|-------|-----------|------------|
| Single-page dashboard dengan sidebar tab switching | Multi-page routing untuk setiap fitur admin | Memindahkan logika backend/service |
| KPI summary strip (3 cards) di atas | Real-time WebSocket updates (v1.1) | Mengganti shadcn/ui ke komponen custom |
| Tabel events & categories dengan filter/search inline | Role-based permission granular (hanya admin/non-admin) | Menambah fitur baru di luar scope Stitch |
| `<dialog>` modals + toast notifications | Export CSV/PDF (v1.1) | Mengubah skema DB |

---

## 3. Constraints

- **Tech stack:** React 19, Vite 6, TypeScript strict, Tailwind 4, shadcn/ui, React Router 7
- **Design tokens:** Hanya pakai token dari `DESIGN.md` / `src/app.css` (sudah match Stitch)
- **Backend:** Reuse `adminEventService`, `adminCategoryService`, `mapAdminError` — **no changes**
- **Auth:** Tetap `RequireAdmin` + `RequireAuth` wrapper
- **Routing:** Single route `/admin` (atau `/admin/dashboard`) menggantikan dua route lama
- **No new deps** — gunakan `dialog` native, `material-symbols-outlined` via Google Fonts (sudah di `code.html`)

---

## 4. Approaches Considered

| Approach | Trade-off | Decision |
|----------|-----------|----------|
| **A. Single-page dashboard (Stitch)** | + UX terpadu, KPI visible, modern<br>- Refactor routing & state | **Dipilih** — match referensi, UX lebih baik |
| B. Keep two pages, hanya polish UI | + Minimal refactor<br>- Tidak ada KPI strip, tab switch butuh reload | Tidak dipilih — tidak follow referensi |
| C. Hybrid: dashboard overview + link ke halaman detail | + KPI di overview<br>- Masih dua halaman terpisah | Tidak dipilih — kompleksitas campur |

---

## 5. Architecture & Components

### 5.1 Route Structure

```
/admin                    → AdminDashboardPage (single page, default tab: events)
/admin/events             → Redirect ke /admin?tab=events (legacy compat)
/admin/events/:eventId/categories → Redirect ke /admin?tab=categories&eventId=... (legacy compat)
```

### 5.2 Component Tree

```
AdminDashboardPage
├── AdminNavbar (sticky, logo, user, logout)
├── AdminSidebar (nav tabs: Acara | Kategori Tribun, role badge)
├── KpiStrip (3 cards: Total Acara, Kategori Aktif, Sisa Kuota)
├── ViewEvents
│   ├── PageHeader (title, desc, Tambah Acara button)
│   ├── FilterBar (type pills: Semua/Sepak Bola/Konser + search input)
│   └── EventsTable (columns: Nama, Tipe badge, Tanggal, Venue, Aksi Edit/Hapus)
├── ViewCategories
│   ├── PageHeader (title, desc, Tambah Kategori button)
│   ├── EventFilterSelect (dropdown filter by event)
│   └── CategoriesTable (columns: Kategori, Harga, Kuota Sisa/Total, Acara, Aksi)
├── EventModal (dialog) — create/edit event
├── CategoryModal (dialog) — create/edit category
├── DeleteConfirmDialog (dialog) — shared for both
└── ToastNotification (fixed bottom-right)
```

### 5.3 State Management (local to `AdminDashboardPage`)

```typescript
// Active view
type AdminTab = 'events' | 'categories';
const [activeTab, setActiveTab] = useState<AdminTab>('events');

// Data
const [events, setEvents] = useState<EventRecord[]>([]);
const [categories, setCategories] = useState<EventCategoryRecord[]>([]);
const [isLoading, setIsLoading] = useState(true);

// UI state
const [eventTypeFilter, setEventTypeFilter] = useState<'all' | 'football' | 'concert'>('all');
const [eventSearch, setEventSearch] = useState('');
const [categoryEventFilter, setCategoryEventFilter] = useState<string>('all');

// Modals
const [eventModal, setEventModal] = useState<{ open: boolean; mode: 'create' | 'edit'; data?: EventRecord }>({ open: false, mode: 'create' });
const [categoryModal, setCategoryModal] = useState<{ open: boolean; mode: 'create' | 'edit'; data?: EventCategoryRecord }>({ open: false, mode: 'create' });
const [deleteConfirm, setDeleteConfirm] = useState<{ open: boolean; kind: 'event' | 'category'; id: string; label: string } | null>(null);
const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
```

### 5.4 Data Fetching

- `useEffect` load `events` & `categories` on mount (parallel)
- `categories` load semua (untuk KPI & tabel all-events), filter di client
- Refresh setelah mutasi sukses (create/update/delete)

---

## 6. UI Spec (match Stitch `code.html`)

### 6.1 Layout Shell

```tsx
<div className="min-h-screen flex flex-col bg-admin-surface text-admin-on-surface font-body">
  {/* Sticky Navbar */}
  <header className="sticky top-0 z-30 bg-light-surface-container-lowest border-b border-admin-outline px-6 lg:px-10 h-16 flex items-center justify-between gap-6">
    {/* Logo + Nav */}
    {/* User + Logout */}
  </header>

  {/* Sidebar + Content Grid */}
  <div className="flex-1 max-w-[1280px] w-full mx-auto px-6 lg:px-10 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
    {/* Sidebar (lg:col-span-3) */}
    <aside className="lg:col-span-3 bg-light-surface-container-lowest border border-admin-outline rounded-xl p-4 flex flex-col gap-6 shadow-sm">
      {/* Menu Manajemen + tabs + role badge */}
    </aside>

    {/* Main Content (lg:col-span-9) */}
    <main className="lg:col-span-9 flex flex-col gap-6">
      {/* KPI Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <KpiCard label="Total Acara Terjadwal" value={`${events.length} Acara`} />
        <KpiCard label="Kategori Tribun Aktif" value={`${categories.length} Kategori`} />
        <KpiCard label="Sisa Kuota Tiket GBK" value={`${totalRemaining.toLocaleString('id-ID')} Tiket`} variant="brand" />
      </section>

      {/* View Events */}
      <section id="view-events" className={activeTab === 'events' ? 'flex' : 'hidden'}>

      {/* View Categories */}
      <section id="view-categories" className={activeTab === 'categories' ? 'flex' : 'hidden'}>
    </main>
  </div>

  {/* Modals & Toast */}
</div>
```

### 6.2 Key Components

| Component | Spec |
|-----------|------|
| **KpiCard** | `bg-light-surface-container-lowest border border-admin-outline rounded-xl p-5 shadow-sm` — label `font-label text-label-md text-light-on-surface-variant`, value `font-headline text-headline-md text-admin-on-surface tabular-nums` (brand variant: `text-brand-deep`) |
| **AdminNavbar** | Sticky, height `h-16`, logo `Tiket.ku` + `Admin` badge (`bg-admin-brand text-light-on-primary`), nav link "Beranda Katalog", user chip "AG Admin GBK", logout button (`border-admin-outline bg-light-surface-container-lowest hover:bg-admin-surface`) |
| **AdminSidebar** | `lg:col-span-3`, tabs: "Acara" (event icon) + "Kategori Tribun" (ticket icon), active: `bg-brand-tint text-brand-deep`, inactive: `text-light-on-surface-variant hover:bg-admin-surface` |
| **EventsTable** | `overflow-x-auto rounded-xl bg-light-surface-container-lowest border border-admin-outline shadow-sm`, thead `bg-admin-surface border-b border-admin-outline`, row hover `hover:bg-admin-surface`, type badge: football=`bg-brand-tint text-brand-deep`, concert=`bg-admin-surface text-admin-on-surface border border-admin-outline` |
| **CategoriesTable** | Same table shell, columns: Kategori, Harga (mono), Kuota (mono, "Sisa / Total"), Acara, Aksi |
| **Modals** | Native `<dialog>`: `rounded-xl p-0 border border-admin-outline shadow-xl max-w-lg w-full backdrop:bg-light-inverse-surface/60 bg-light-surface-container-lowest`, header `px-6 py-4 border-b`, body `p-6 gap-4`, footer `px-6 py-4 border-t bg-admin-surface` |
| **Toast** | Fixed bottom-right, `bg-light-inverse-surface text-light-inverse-on-surface px-5 py-3.5 rounded-xl shadow-lg`, auto-hide 3.5s |

### 6.3 Icons

- Gunakan **Material Symbols Outlined** (Google Fonts, sudah di `code.html` link)
- Icons: `event`, `confirmation_number`, `add`, `edit` (tidak ada di material, pakai `edit`), `delete`, `close`, `search`, `logout`, `check_circle`

---

## 7. Migration Steps

1. **Create new `AdminDashboardPage.tsx`** di `src/features/admin/page/` — implement full spec di atas
2. **Update `App.tsx`** — replace dua route lama dengan single `/admin` route
3. **Add redirect routes** untuk legacy URL (`/admin/events` → `/admin?tab=events`, `/admin/events/:eventId/categories` → `/admin?tab=categories&eventId=...`)
4. **Delete lama:** `AdminEventsPage.tsx`, `AdminCategoriesPage.tsx` (setelah verify tidak ada import lain)
5. **Verify:** `npm run lint && npm run build && npx tsc -b`

---

## 8. Review Focus

- [ ] Layout responsive: sidebar collapse di mobile (hidden lg:block), tabel horizontal scroll
- [ ] Token compliance: tidak ada warna/spasi/typo ad-hoc, semua pakai class Tailwind dari DESIGN.md
- [ ] Accessibility: dialog focus trap, keyboard nav, ARIA labels, toast announced
- [ ] TypeScript strict: no `any`, proper types untuk state & handlers
- [ ] Error handling: `mapAdminError` dipakai, toast error untuk gagal mutasi
- [ ] Loading states: skeleton/placeholder saat fetch awal, disabled buttons saat submit

---

## 9. Open Questions (for human)

1. **Route path:** `/admin` atau `/admin/dashboard`? (Stitch pakai root-relative, tapi app kita pakai `/admin` prefix)
2. **Legacy redirect:** Perlu maintain `/admin/events` dan `/admin/events/:eventId/categories` sebagai redirect, atau hapus saja?
3. **Mobile sidebar:** Stitch pakai `hidden lg:block` — di mobile pakai drawer (slide-in) atau cukup hide sidebar? (Rekomendasi: drawer untuk mobile, tapi butuh state & portal)

---

**Approval needed:** Setelah review, approve design doc → lanjut `writing-plans`.