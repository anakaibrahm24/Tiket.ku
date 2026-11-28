# Detail Acara GBK Mengikuti Stitch — Implementation Plan

Branch: `feat/event-detail-page`

> **Untuk pekerja agen:** WAJIB memakai sub-skill `subagent-driven-development` (disarankan) atau `executing-plans` untuk mengerjakan plan ini task-per-task. Step memakai checkbox (`- [x]`) untuk tracking.

**Goal:** Mengganti Drawer pemilihan tiket di katalog dengan halaman detail acara terpisah yang mengikuti design Stitch, dengan rute `/events/:eventId`.

**Architecture:** `EventsPage` hanya menampilkan katalog dan menavigasi ke `EventDetailPage`. Halaman detail memuat event via `getEventById`, menampilkan overview, zona/kategori, ringkasan pesanan sticky, dan konfirmasi inline. Semua state pemilihan bersifat lokal.

**Tech Stack:** React 19, TypeScript 5.7 strict, React Router 7, Tailwind CSS 4, komponen existing (`Button`, `Alerts`).

**Spec:** `docs/superpowers/specs/2026-11-28-event-detail-page-design.md`

## Global Constraints

- Branch: `feat/event-detail-page`.
- Teks UI dalam Bahasa Indonesia.
- Token Stitch kanonik (`light-*`, `brand-*`); hindari alias lama.
- Reuse komponen existing; jangan duplikasi.
- Tidak menambah dependency baru.
- Tidak menambah migrasi database.
- TypeScript strict harus lulus.
- Setiap task yang selesai dan lulus verifikasi dibuat commit terpisah.

## Review Focus

- Event id tidak valid/tidak ditemukan → tampilkan not-found, bukan crash.
- Refresh halaman detail tetap memuat data dari backend.
- Qty di luar 1–4 → tombol disabled dan total tidak berubah.
- Kategori dengan sisa 0 → tidak bisa dipilih.
- Service fee tetap Rp 15.000 dan total konsisten.
- Navigasi kembali ke katalog mempertahankan scroll? Tidak wajib; minimal tidak error.

---

### Task 1: Buat EventDetailPage

**Files:**
- Create: `src/features/events/page/EventDetailPage.tsx`

**Interfaces:**
- Consumes: `getEventById(eventId): Promise<EventRecord | null>`, `EventRecord`, `EventCategoryRecord`.
- Produces: default export `EventDetailPage`.

- [x] **Step 1: Implementasi fetch + state dasar**

Buat `EventDetailPage` dengan:
- `useParams<{ eventId: string }>()`
- state `event`, `isLoading`, `error`
- `useEffect` memanggil `getEventById(eventId)`; set error jika gagal; null → not-found
- fungsi `reload()`

- [x] **Step 2: Implementasi overview + kategori**

Render:
- link kembali ke `/events`
- breadcrumb (Katalog GBK / kategori / judul)
- overview card: gambar/fallback, badge kategori & status, tanggal, judul, deskripsi, venue
- daftar kategori diurutkan harga asc; klik memilih `selectedCategoryId`
- zona schematic 3x3 dengan tombol aktif bila ada kategori yang cocok; klik memilih kategori pertama yang cocok
- kategori sisa 0 ditandai disabled

- [x] **Step 3: Implementasi ringkasan pesanan**

State:
- `selectedCategoryId`
- `qty` (1–4)
- `isConfirmed`

Render sidebar sticky:
- nama acara, tanggal
- kategori terpilih + harga
- stepper qty dengan tombol disabled di batas
- subtotal, biaya layanan Rp 15.000, total
- tombol "Lanjut ke Pembayaran" → tampilkan feedback inline
- feedback box dengan teks konfirmasi

- [x] **Step 4: Implementasi loading/error/not-found**

- loading: placeholder
- error: `Alerts` + coba lagi
- not-found: pesan + link kembali

- [x] **Step 5: Verifikasi lint, type-check, build**

Run:
- `npm run lint` (src)
- `npx tsc -b`
- `npm run build`

Expected: semua lulus.

- [x] **Step 6: Commit**

```bash
git add src/features/events/page/EventDetailPage.tsx
git commit -m "feat(events): tambahkan halaman detail acara mengikuti Stitch"
```

---

Commit: `d7762fb` feat(events): tambahkan halaman detail acara mengikuti Stitch

### Task 2: Hubungkan rute dan navigasi

**Files:**
- Modify: `src/App.tsx`
- Modify: `src/features/events/page/EventsPage.tsx`

**Interfaces:**
- Consumes: `EventDetailPage` default export.
- Produces: rute `/events/:eventId` aktif; `EventsPage` tanpa Drawer.

- [x] **Step 1: Perbarui `App.tsx`**

- import `EventDetailPage`
- tambah rute `/events/:eventId`
- pertahankan `/events`

- [x] **Step 2: Perbarui `EventsPage`**

- hapus import `Drawer`, `Stepper`, state tier/qty/confirmed
- ubah `openDrawer` menjadi `navigate(`/events/${event.id}`)` (gunakan `useNavigate`)
- tombol "Pilih Tiket" dan klik kartu mengarah ke detail
- hapus JSX Drawer

- [x] **Step 3: Verifikasi lint, type-check, build**

Run:
- `npm run lint` (src)
- `npx tsc -b`
- `npm run build`

Expected: semua lulus.

- [x] **Step 4: Commit**

```bash
git add src/App.tsx src/features/events/page/EventsPage.tsx
git commit -m "feat(events): hubungkan rute detail dan hapus drawer"
```

---

Commit: `7b4f884` feat(events): hubungkan rute detail dan hapus drawer

### Task 3: Verifikasi akhir

**Files:** tidak ada file baru.

- [x] **Step 1: Jalankan verifikasi final**

Run:
- `npm run lint` (src)
- `npm run build`
- `npx tsc -b`

Expected: semua lulus.

- [x] **Step 2: Checklist manual di dev server**

Verifikasi:
- `/events` → klik acara → `/events/:id` detail tampil.
- Refresh detail tetap load.
- ID tidak valid → not-found + link kembali.
- Pilih kategori → ringkasan berubah.
- Qty 1–4 → total berubah; batas disabled.
- Tombol checkout → feedback inline muncul.
- Kembali ke katalog berfungsi.

- [x] **Step 3: Commit jika ada perubahan kecil**

Jika tidak ada perubahan kode, tidak perlu commit.

---

## Self-review

- Spec coverage: fetch, overview, zona/kategori, ringkasan, konfirmasi, loading/error/not-found, rute, navigasi tercakup.
- Type consistency: memakai `EventRecord`, `EventCategoryRecord`, `getEventById`.
- Review Focus: not-found, refresh, qty, sisa 0, fee, navigasi dipetakan ke task verifikasi manual.
