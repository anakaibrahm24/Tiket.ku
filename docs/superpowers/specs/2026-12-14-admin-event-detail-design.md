# Admin Event Detail & Tribun Management — Design Spec

> **For agentic workers:** This spec defines the UI/UX contract. Implementation plan follows in `docs/superpowers/plans/2026-12-14-admin-dashboard-revision-plan.md`.

---

## 1. Ringkasan Perubahan

| Aspek | Sebelum (Current) | Sesudah (Target) |
|-------|-------------------|------------------|
| Route daftar acara | `/admin` (tab Acara & Kategori Tribun) | `/admin` — hanya tab **Acara** |
| Route detail acara | Tidak ada | `/admin/events/:eventId` — halaman detail + tribun |
| Kelola tribun | Tab global "Kategori Tribun" (semua event) | Tab **Kelola Tribun** di detail event (scoped ke `eventId`) |
| Navigasi | Klik row → tidak ada aksi | Klik row → navigate ke `/admin/events/:eventId` |

---

## 2. Arsitektur Halaman

### 2.1 `/admin` — Events List (Revised)

```
┌─────────────────────────────────────────────────────────────┐
│ Header: Tiket.ku Admin | Nav: Beranda Katalog | Kelola Acara │
├─────────────────────────────────────────────────────────────┤
│ Page Header: "Kelola Acara" + [Tambah Acara]                │
├─────────────────────────────────────────────────────────────┤
│ Filter: [Semua] [Sepak Bola] [Konser]  [Search...]          │
├─────────────────────────────────────────────────────────────┤
│ Table: Nama | Tipe | Tanggal | Venue | Tribun | Status | ⋮  │
│       (row clickable → /admin/events/:eventId)              │
├─────────────────────────────────────────────────────────────┤
│ Pagination                                                  │
└─────────────────────────────────────────────────────────────┘
```

### 2.2 `/admin/events/:eventId` — Event Detail (New)

**Layout 2-kolom (lg≥1024px):**

```
┌──────────────────┬─────────────────────────────────────────┐
│  SIDEBAR (3/12)  │  MAIN CONTENT (9/12)                    │
│  ─────────────   │  ─────────────────                      │
│  [← Kembali]     │  Tab Bar: [Info Acara] [Kelola Tribun]  │
│                  │  ─────────────────                      │
│  Event Card      │  TAB: Info Acara                        │
│  ├─ Image 80×56  │  ├─ Read-only form fields (grid 2-col)  │
│  ├─ Title + Badges│  │  Nama, Tipe, Tanggal, Waktu,        │
│  ├─ Type badge   │  │  Venue, Gambar, Deskripsi             │
│  ├─ Status pill  │  └─ [Edit Info Acara] button            │
│  ├─ Date/Time    │                                         │
│  ├─ Venue        │  TAB: Kelola Tribun                     │
│  ├─ Description  │  ├─ Toolbar: [Tambah Kategori]          │
│  ├─ Quick Actions│  ├─ Stats Row (3 KPI cards)             │
│  │  [Edit] [Hapus]│  │  Total Kategori | Kuota Total | Sisa │
│  └─ Stats (3)    │  ├─ Table: Nama | Harga | Kuota |       │
│       Total Kat  │  │  Terjual | Sisa | Level Terjual | ⋮  │
│       Total Kuota│  │  (progress bar colored by %)          │
│       Sisa Tiket │  └─ Row actions: [Edit] [Hapus]         │
└──────────────────┴─────────────────────────────────────────┘
```

**Mobile (<1024px):** Sidebar collapsed → drawer/off-canvas atau stacked di atas tabs. Prioritas: tabs + content.

---

## 3. Design Tokens (Kanonik dari DESIGN.md)

### 3.1 Warna
| Token | Hex | Penggunaan |
|-------|-----|------------|
| `brand-blue` | #146DFC | Primary actions, focus ring, active tab underline |
| `brand-deep` | #0056EC | Hover primary, active tab text |
| `brand-tint` | #DEF1FF | Info badges, timer bg |
| `light-surface-container-lowest` | #FFFFFF | Card bg, modal bg, input bg |
| `light-surface-container` | #F2F2F3 | Disabled input bg, table header bg (`admin-surface` alias) |
| `light-outline-variant` | #E2E8F0 | Card border, table divider, input border |
| `light-on-surface` | #27272A | Primary text |
| `light-on-surface-variant` | #606169 | Secondary text, placeholder |
| `light-inverse-surface` | #020918 | Kategori badge bg |
| `light-inverse-on-surface` | #FFFFFF | Kategori badge text |
| `success` | #16A34A | Status "Tersedia", progress <70% |
| `warning` | #F59E0B | Status "Hampir Habis", progress 70-90% |
| `danger` | #DC2626 | Status "Habis", progress >90%, delete actions |
| `admin-brand` | #DC2626 | Admin header accent, admin badge |
| `admin-brand-tint` | #FEF2F2 | Admin badge bg |
| `admin-surface` | #F3F4F6 | Admin table header, modal footer |
| `admin-outline` | #E5E7EB | Admin card border, modal border |

### 3.2 Tipografi
| Token | Size/Line | Weight | Font | Penggunaan |
|-------|-----------|--------|------|------------|
| `headline-md` | 24/32 | 600 | Inter | Page title "Kelola Acara", Section title |
| `title-lg` | 18/24 | 600 | Inter | Card title "Detail Acara", "Kategori Tribun" |
| `title-md` | 16/22 | 600 | Inter | Table header, modal title |
| `body-lg` | 16/24 | 400 | Inter | Description, paragraph |
| `body-md` | 14/20 | 400 | Inter | Table cell, UI text |
| `label-lg` | 14/20 | 600 | Inter | Form label |
| `label-md` | 12/16 | 500 | Inter | Metadata, badge |
| `mono-md` | 16/22 | 700 | Inter | Price, qty numbers (tabular) |
| `mono-sm` | 12/16 | 500 | Inter | Progress % |

Font family: `font-display`/`font-headline` (Plus Jakarta Sans) untuk display; `font-body`/`font-label`/`font-mono` (Inter) untuk UI.

### 3.3 Spacing & Radius
| Token | Nilai | Penggunaan |
|-------|-------|------------|
| `gutter-xs` | 4px | Icon gap, badge padding |
| `gutter-sm` | 8px | Input gap, inline gap |
| `gutter-md` | 16px | Card padding, form field gap |
| `gutter-lg` | 24px | Section gap, card gap |
| `gutter-xl` | 32px | Page padding, major section gap |
| `radius-lg` | 14px | Button, input, select |
| `radius-xl` | 24px | Card, modal, table container |
| `radius-full` | 9999px | Badge, status pill, progress bar |

### 3.4 Elevation
| Token | Penggunaan |
|-------|------------|
| `shadow-sm` | Card, input, button default |
| `shadow-md` | Card elevated (event header card) |
| `shadow-lg` | Modal, drawer |

### 3.5 Motion
| Token | Durasi | Easing | Class |
|-------|--------|--------|-------|
| `state-change` | 150ms | ease-out | `duration-state-change ease-state-change` |
| `surface-enter` | 220ms | cubic-bezier(0.2,0,0,1) | `duration-surface-enter ease-surface-enter` |

---

## 4. Komponen & Spesifikasi Visual

### 4.1 Page Header (Events List & Event Detail)
- **Container**: `max-w-7xl mx-auto px-6 lg:px-10 py-10 lg:py-8`
- **Title**: `text-headline-md text-admin-on-surface`
- **Subtitle**: `text-body-md text-light-on-surface-variant`
- **Action button**: `btn-primary` (brand-blue, radius-lg, px-6 py-3, transition 150ms)

### 4.2 Table (Events List & Tribun)
- **Container**: `overflow-x-auto rounded-xl border border-light-outline-variant bg-light-surface-container-lowest`
- **Header**: `bg-admin-surface border-b border-admin-outline`, `px-4 py-3 text-label-md text-admin-on-surface uppercase tracking-wider`
- **Row**: `divide-y divide-admin-outline`, hover `bg-admin-surface transition-colors duration-150`
- **Cell**: `px-4 py-3 text-body-md text-light-on-surface`
- **Row clickable**: `cursor-pointer` (Events List only)

### 4.3 KPI Card (Stats Row)
- **Card**: `bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-5 shadow-sm`
- **Brand variant**: `border-brand-blue`
- **Label**: `label-sm text-light-on-surface-variant`
- **Value**: `text-3xl font-bold tabular-nums` — brand: `text-brand-blue`, default: `text-admin-on-surface`

### 4.4 Tab Bar (Underline Style)
- **Container**: `flex border-b border-light-outline-variant mb-6`
- **Tab**: `px-4 py-3 text-label-lg text-light-outline border-b-2 border-transparent hover:text-light-on-surface transition-colors duration-150`
- **Active**: `text-brand-blue border-brand-blue`

### 4.5 Event Header Card (Event Detail Sidebar/Main top)
- **Card**: `bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6 shadow-md`
- **Image**: `w-20 h-14 rounded-lg object-cover bg-light-surface-container`
- **Title**: `text-headline-md text-admin-on-surface truncate`
- **Type badge**: `badge-brand` (football) / `bg-admin-surface text-admin-on-surface border border-admin-outline` (concert)
- **Status pill**: `px-2.5 py-1 rounded-full label-md` — success/warning/danger bg + white text
- **Meta row**: `flex items-center gap-2 text-body-md text-light-on-surface-variant` + icon `material-symbols-outlined`

### 4.6 Tribun Table Columns
| Kolom | Tipe | Format |
|-------|------|--------|
| Nama Kategori | Text | `font-label text-label-lg text-admin-on-surface` |
| Harga | Number | `font-mono text-mono-sm tabular-nums` (Rp x,xxx,xxx) |
| Kuota | Number | `font-mono text-mono-sm text-light-on-surface-variant tabular-nums` |
| Terjual | Number | `font-mono text-mono-sm text-light-on-surface-variant tabular-nums` |
| Sisa | Number | `font-mono text-mono-sm text-light-on-surface tabular-nums` |
| Level Terjual | Progress | `progress` (h=6px, rounded-full) + `mono-sm` % label |
| Aksi | Actions | `inline-flex gap-2` → `btn-secondary btn-sm` Edit, `btn-danger btn-sm` Hapus |

**Progress bar color logic:**
- `< 70%` → `bg-brand-blue`
- `70% - 90%` → `bg-warning`
- `> 90%` → `bg-danger`

### 4.7 Modal (Create/Edit Event, Create/Edit Category, Delete Confirm)
- **Overlay**: `fixed inset-0 bg-light-inverse-surface/60 flex items-center justify-center p-6 z-50` — fade-in 220ms
- **Container**: `max-w-lg w-full max-h-[90vh] overflow-y-auto bg-light-surface-container-lowest border border-admin-outline rounded-xl shadow-lg` — scale 0.95→1 220ms
- **Header**: `flex items-center justify-between px-6 py-4 border-b border-admin-outline`
- **Body**: `p-6 space-y-4`
- **Footer**: `flex items-center justify-end gap-3 px-6 py-4 border-t border-admin-outline bg-admin-surface rounded-b-xl`
- **Form field**: `label-lg` + `input`/`select` (h-11, rounded-lg, border-light-outline-variant, focus:border-brand-blue focus:ring-3 focus:ring-brand-tint)
- **Buttons**: Primary (brand-blue), Secondary (surface + border), Danger (surface + danger text → hover danger bg + white text)

### 4.8 Badge & Status Pill
- **Kategori badge**: `px-2.5 py-0.5 rounded-full label-md bg-light-inverse-surface text-light-inverse-on-surface`
- **Status pill**: `px-2.5 py-1 rounded-full label-md` — success/warning/danger bg + white text
- **Football badge**: `badge-brand` (brand-tint + brand-deep)
- **Concert badge**: `bg-admin-surface text-admin-on-surface border border-admin-outline`

### 4.9 Breadcrumb
- `flex items-center gap-1.5 text-label-md text-light-on-surface-variant`
- Link: `text-brand-blue hover:text-brand-deep`
- Separator: `/` aria-hidden
- Current: `text-light-on-surface`

---

## 5. State & Interaksi

| Interaksi | Behavior |
|-----------|----------|
| Klik row Events List | Navigate ke `/admin/events/:eventId` (React Router) |
| Klik tab | Switch panel, update URL hash `#tab=info\|tribun`, animate fade-in 150ms |
| Klik "Tambah Acara" | Open EventModal (create mode) |
| Klik "Edit" row | Open EventModal/CategoryModal (edit mode, pre-filled) |
| Klik "Hapus" | Open DeleteConfirmDialog → on confirm call service delete |
| Submit modal | Loading state (disabled + spinner), on success close modal + refresh data |
| ESC / Overlay click | Close modal |
| Responsive | lg≥1024px: 2-col grid; <1024px: stacked, sidebar as drawer or collapsed |

---

## 6. Data & Service Contracts

### 6.1 Event Service (`src/features/admin/service/eventService.ts`)
```typescript
// Existing
export const adminEventService = {
  listEvents(): Promise<Event[]>
  createEvent(data: CreateEventInput): Promise<Event>
  updateEvent(id: string, data: UpdateEventInput): Promise<Event>
  deleteEvent(id: string): Promise<void>
  // NEW
  getEventById(id: string): Promise<EventWithCategories>
}
```

### 6.2 Category Service (`src/features/admin/service/categoryService.ts`)
```typescript
// Existing
export const categoryService = {
  listCategories(eventId: string): Promise<Category[]>
  createCategory(eventId: string, data: CreateCategoryInput): Promise<Category>
  updateCategory(id: string, data: UpdateCategoryInput): Promise<Category>
  deleteCategory(id: string): Promise<void>
}
```

### 6.3 Types
```typescript
// src/features/admin/types.ts
interface Event {
  id: string
  title: string
  type: 'football' | 'concert'
  eventDate: string      // ISO date
  eventTime: string      // HH:mm
  timeZone: string       // 'WIB'
  venue: string
  imageUrl?: string
  description?: string
  status: 'available' | 'low' | 'soldout'
}

interface EventWithCategories extends Event {
  categories: Category[]
}

interface Category {
  id: string
  eventId: string
  name: string
  price: number          // integer rupiah
  quota: number
  sold: number
}

interface CreateEventInput { title, type, eventDate, eventTime, timeZone, venue, imageUrl?, description? }
interface UpdateEventInput extends Partial<CreateEventInput> {}
interface CreateCategoryInput { eventId: string; name: string; price: number; quota: number }
interface UpdateCategoryInput { name?: string; price?: number; quota?: number }
```

---

## 7. Routing (App.tsx)

```tsx
// Existing: /admin → AdminDashboardPage (tab Acara only)
// NEW:
<Route path="/admin/events/:eventId" element={<AdminEventDetailPage />} />
```

**Navigation guard**: Jika `eventId` tidak valid → redirect ke `/admin` dengan toast error.

---

## 8. Aksesibilitas

- Semantic HTML: `<nav>`, `<main>`, `<section>`, `<table>`, `<header>`, `<footer>`
- ARIA: `role="tablist"`, `role="tab"`, `aria-selected`, `role="tabpanel"`, `aria-modal="true"`, `aria-labelledby`
- Focus visible: `focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-2`
- Color contrast: WCAG AA pada semua teks/interaktif
- Keyboard: Tab navigasi, Enter/Space aktivasi, ESC tutup modal

---

## 9. File Yang Terdampak

| File | Jenis | Deskripsi |
|------|-------|-----------|
| `src/App.tsx` | Modify | Tambah route `/admin/events/:eventId` |
| `src/features/admin/page/AdminDashboardPage.tsx` | Modify | Hapus tab "Kategori Tribun", row clickable navigate |
| `src/features/admin/page/AdminEventDetailPage.tsx` | Create | Halaman detail baru dengan 2 tabs |
| `src/features/admin/components/AdminEventDetailTabs.tsx` | Create | Tab bar + panel container |
| `src/features/admin/components/EventInfoTab.tsx` | Create | Tab "Info Acara" content |
| `src/features/admin/components/CategoryManagementTab.tsx` | Create | Tab "Kelola Tribun" content |
| `src/features/admin/components/EventModal.tsx` | Reuse | Create/Edit event (existing) |
| `src/features/admin/components/CategoryModal.tsx` | Reuse | Create/Edit category (existing) |
| `src/features/admin/components/DeleteConfirmDialog.tsx` | Reuse | Confirm delete (existing) |
| `src/features/admin/service/eventService.ts` | Modify | Tambah `getEventById()` |
| `src/features/admin/hooks/useAdminEvents.ts` | Create/Modify | Hook untuk fetch event detail + categories |
| `src/features/admin/hooks/useCategories.ts` | Create/Modify | Hook CRUD kategori per event |

---

## 10. Review Focus (Critical Input Classes)

| Input / Condition | Expected Behavior |
|-------------------|-------------------|
| `eventId` tidak ada / invalid di URL | Redirect ke `/admin` + toast error, tidak crash |
| Event tanpa kategori | Tab "Kelola Tribun" menampilkan empty state, tombol "Tambah Kategori" aktif |
| Kategori dengan `sold > quota` (data korup) | Progress bar clamp max 100%, sisa = 0, status danger |
| Mobile viewport (<1024px) | Sidebar tidak menghilangkan content, tabs swipeable atau stacked |
| Modal buka saat data loading | Disable submit, tampilkan spinner, hindari double-submit |
| Tekan ESC saat modal terbuka | Tutup modal, tidak tutup browser tab |
| Klik overlay modal | Tutup modal (bukan form submit) |

---

## 11. Do's & Don'ts (Per DESIGN.md)

**Do:**
- Gunakan `brand-blue` untuk semua aksi utama & focus ring
- Pakai `rounded-xl` (24px) pada card & modal, `rounded-lg` (14px) pada button/input
- Pakai `shadow-sm` card, `shadow-lg` modal
- Transisi `150ms ease-out` pada hover/focus/active state
- Tab underline `brand-blue` 2px untuk active state
- Progress bar `rounded-full` h=6px, warna by threshold
- Font `Plus Jakarta Sans` untuk headline, `Inter` untuk body/UI

**Don't:**
- Jangan pakai warna di luar palet DESIGN.md untuk UI chrome
- Jangan pakai sudut tajam pada elemen interaktif
- Jangan tumpuk shadow berat (no `shadow-xl`, `shadow-2xl`)
- Jangan pakai `brand-blue` untuk elemen non-aksi
- Jangan intro ukuran font ad-hoc (pakai token typography)
- Jangan bypass RLS — semua fetch lewat service layer

---

*Spec ini mengikuti DESIGN.md token kanonik. Implementasi merujuk file ini sebagai single source of truth visual.*