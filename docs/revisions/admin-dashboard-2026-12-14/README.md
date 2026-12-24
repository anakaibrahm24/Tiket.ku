# Admin Dashboard Revision - Mockup Files

## Struktur Folder
```
docs/revisions/admin-dashboard-2026-12-14/
├── index.html              → Entry point dengan navigasi demo
├── admin-events-list.html  → Halaman daftar acara (revised)
├── admin-event-detail.html → Halaman detail acara + kelola tribun (new)
└── README.md               → File ini
```

## Desain Yang Diperbarui

### 1. Admin Events List (`admin-events-list.html`)
- **Perubahan**: Hanya 1 tab "Acara" (hapus tab "Kategori Tribun" global)
- **Baru**: Kolom "Tribun" (jumlah kategori) dan "Status" (Tersedia/Hampir Habis/Habis)
- **Aksi**: Klik row → navigasi ke detail; tombol Edit/Hapus per row
- **KPI**: Total Acara, Total Kategori, Sisa Kuota

### 2. Admin Event Detail (`admin-event-detail.html`) - **NEW PAGE**
Route: `/admin/events/:eventId`

**Layout**: 2 kolom (Sidebar kiri + Main kanan)

#### Sidebar (Left Rail)
- **Back to Events** link
- **Event Info Card**: Gambar, Title, Type badge, Status badge, Date/Time, Venue
- **Quick Actions**: Edit Event, Delete Event
- **Stats**: Total Kategori, Total Kuota, Sisa Tiket (brand colored)

#### Main Content - Tabs
**Tab 1: Info Acara**
- Form read-only fields: Nama, Tipe, Tanggal, Waktu, Venue, Gambar, Deskripsi
- Tombol "Edit Info Acara" → buka modal edit

**Tab 2: Kelola Tribun**
- Toolbar: "Tambah Kategori" button
- Stats row: Total Kategori, Kuota Total, Sisa Tiket
- **Table**: Nama | Harga | Kuota | Terjual | Sisa | Level Terjual (progress bar) | Aksi
- Progress bar berwarna: hijau (<70%), kuning (70-90%), merah (>90%)
- Row actions: Edit, Hapus

### 3. Modals (Reusable)
- **Event Modal**: Create/Edit acara (reuse existing `EventModal` logic)
- **Category Modal**: Create/Edit kategori tribun (pre-filled eventId)
- **Delete Confirm**: Reusable untuk event & kategori

## Design Tokens (per DESIGN.md)
- Colors: `brand-blue`, `brand-tint`, `brand-deep`, `light-surface-container-lowest`, `light-outline-variant`, `admin-outline`, `success`, `warning`, `danger`
- Typography: `font-display` (Plus Jakarta Sans) untuk headline, `font-body` (Inter) untuk body/UI
- Spacing: `gutter-md` (16px), `gutter-lg` (24px), `gutter-xl` (32px)
- Radius: `rounded-lg` (14px) button/input, `rounded-xl` (24px) card/modal
- Shadow: `shadow-sm` card, `shadow-lg` modal
- Motion: `duration-state-change` (150ms ease-out)

## Cara Membuka
Buka `index.html` di browser, atau langsung buka:
- `admin-events-list.html` - daftar acara
- `admin-event-detail.html?id=evt-001` - detail event (default tab Info)
- `admin-event-detail.html?id=evt-001#tab=tribun` - detail event (tab Tribun)

## Navigasi Demo
Tombol fixed di kanan bawah untuk berpindah antar halaman mockup.

## Next Steps (Setelah ACC UI/UX)
1. Write design spec: `docs/superpowers/specs/2026-12-14-admin-dashboard-revision-design.md`
2. Write implementation plan: `docs/superpowers/plans/2026-12-14-admin-dashboard-revision-plan.md`
3. Implement:
   - New `AdminEventDetailPage` component
   - Update `AdminDashboardPage` (remove Categories tab)
   - Update `App.tsx` routes
   - Reuse `EventModal`, `CategoryModal`, `DeleteConfirmDialog`
   - Add `adminEventService.getEventById()` method