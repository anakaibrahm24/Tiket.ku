# Katalog Tiket GBK Mengikuti Stitch — Implementation Plan

Branch: `feat/event-catalog-stitch`

> **Untuk pekerja agen:** WAJIB memakai sub-skill `subagent-driven-development` (disarankan) atau `executing-plans` untuk mengerjakan plan ini task-per-task. Step memakai checkbox (`- [x]`) untuk tracking.

**Goal:** Mengganti halaman katalog lama dengan katalog tiket GBK sesuai Stitch, terhubung ke data backend `events`/`ticket_categories`, dengan search, filter, kartu acara, dan drawer pemilihan tier/jumlah.

**Architecture:** Satu halaman `EventsPage` mengambil data via `getEvents()`, menyimpan state filter/UI lokal, dan merender kartu + drawer. Rute `/events` menggantikan `/matchs`; Home dan Navbar diperbarui ke `/events`.

**Tech Stack:** React 19, TypeScript 5.7 strict, React Router 7, Tailwind CSS 4, komponen existing (`Tabs`, `Searchbar`, `CardAction`, `Drawer`, `Button`, `Alerts`, `Badge`).

**Spec:** `docs/superpowers/specs/2026-11-28-event-catalog-stitch-design.md`

## Global Constraints

- Branch: `feat/event-catalog-stitch`.
- Teks UI dalam Bahasa Indonesia.
- Token Stitch kanonik (`light-*`, `brand-*`); hindari alias lama pada kode halaman baru.
- Reuse komponen existing; jangan duplikasi.
- Tidak menambah dependency baru.
- Tidak menambah migrasi database.
- TypeScript strict harus lulus.
- Setiap task yang selesai dan lulus verifikasi dibuat commit terpisah.

## Review Focus

- `imageUrl` null → gambar rusak. Harus fallback ikon.
- Gagal fetch backend → halaman tidak kosong selamanya; tampilkan error + coba lagi.
- Data kosong → empty state dengan reset filter.
- Jumlah tiket di drawer melebihi 4 atau kurang dari 1 → tombol disabled.
- Status badge harus mengikuti sisa kuota, bukan status statis.
- Filter kategori hanya memetakan `football`/`concert` ke tab yang tersedia.

---

### Task 1: Buat halaman EventsPage

**Files:**
- Create: `src/features/events/page/EventsPage.tsx`

**Interfaces:**
- Consumes: `getEvents(): Promise<EventRecord[]>`, `EventRecord`, `EventCategoryRecord`.
- Produces: default export `EventsPage`.

- [x] **Step 1: Implementasi fetch + state dasar**

Buat `EventsPage` dengan:
- state `events`, `isLoading`, `error`
- `useEffect` memanggil `getEvents()`; set error message jika gagal
- fungsi `reload()`

- [x] **Step 2: Implementasi filter/search**

Tambahkan state dan logika:
- `searchQuery`
- `activeCategory: "Semua" | "Sepak Bola" | "Konser"`
- `activeVenue: string`
- derived `filteredEvents`
- daftar `venues` unik dari `events`

- [x] **Step 3: Implementasi kartu acara**

Render grid 1/2/4 kolom. Setiap kartu:
- gambar dari `imageUrl` atau fallback
- badge kategori dan status
- tanggal format Indonesia
- judul, venue
- harga mulai dari kategori termurah
- tombol `Pilih Tiket` membuka drawer

- [x] **Step 4: Implementasi drawer tier & jumlah**

State:
- `selectedEvent`
- `selectedTierIndex`
- `ticketQty`
- `isConfirmed`

Render:
- detail acara
- daftar tier diurutkan harga ascending
- stepper 1–4
- total
- tombol `Pesan Sekarang` menampilkan konfirmasi lokal

- [x] **Step 5: Implementasi loading/error/empty state**

- loading: placeholder sederhana
- error: `Alerts` + tombol coba lagi
- empty: empty state + reset filter

- [x] **Step 6: Verifikasi lint, type-check, build**

Run:
- `npm run lint`
- `npx tsc -b`
- `npm run build`

Expected: semua lulus.

- [x] **Step 7: Commit**

```bash
git add src/features/events/page/EventsPage.tsx
git commit -m "feat(events): tambahkan katalog tiket GBK mengikuti Stitch"
```

---

Commit: `57757e8` feat(events): add GBK ticket catalog following Stitch

### Task 2: Hubungkan rute dan navigasi

**Files:**
- Modify: `src/App.tsx`
- Modify: `src/features/home/page/Home.tsx`
- Modify: `src/components/Navbar.tsx`

**Interfaces:**
- Consumes: `EventsPage` default export.
- Produces: rute `/events` aktif; navigasi Home/Navbar ke `/events`.

- [x] **Step 1: Perbarui `App.tsx`**

- import `EventsPage`
- ganti rute `/matchs` menjadi `/events`
- hapus import `Matches` jika tidak dipakai

- [x] **Step 2: Perbarui navigasi Home**

- ubah `handleLihatJadwal` dan `handlePesanTiket` (jika login) ke `/events`

- [x] **Step 3: Perbarui Navbar**

- ubah semua `navigate("/matchs")` menjadi `navigate("/events")`

- [x] **Step 4: Verifikasi lint, type-check, build**

Run:
- `npm run lint`
- `npx tsc -b`
- `npm run build`

Expected: semua lulus.

- [x] **Step 5: Commit**

```bash
git add src/App.tsx src/features/home/page/Home.tsx src/components/Navbar.tsx
git commit -m "feat(events): hubungkan rute dan navigasi katalog tiket"
```

---

Commit: `c389c2b` feat(events): wire catalog route and navigation

### Task 3: Verifikasi akhir

**Files:** tidak ada file baru.

- [x] **Step 1: Jalankan verifikasi final**

Run:
- `npm run lint`
- `npm run build`
- `npx tsc -b`

Expected: semua lulus.

- [x] **Step 2: Checklist manual di dev server**

Verifikasi:
- `/events` menampilkan acara dari backend.
- Search memfilter judul/venue.
- Tab kategori memfilter football/concert.
- Filter venue bekerja.
- Empty state muncul saat tidak ada hasil.
- Drawer membuka detail tier.
- Stepper qty 1–4 bekerja.
- Total berubah sesuai tier dan qty.

- [x] **Step 3: Commit jika ada perubahan kecil**

Jika tidak ada perubahan kode, tidak perlu commit.

---

## Self-review

- Spec coverage: fetch, filter, kartu, drawer, loading/error/empty, rute, navigasi tercakup.
- Type consistency: memakai `EventRecord` dan `EventCategoryRecord` dari `src/features/events/types/event.types.ts`.
- Review Focus: fallback gambar, error, empty, qty, status, kategori dipetakan ke task verifikasi manual.

Commit: `5e36624` fix(events): address final review findings
