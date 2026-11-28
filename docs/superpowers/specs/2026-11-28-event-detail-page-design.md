# Detail Acara GBK Mengikuti Stitch — Design

Tanggal: 2026-11-28

## Intent dan Why

Halaman katalog sudah menampilkan daftar acara. Saat ini pemilihan tier dan jumlah tiket dilakukan lewat Drawer di `EventsPage`. User ingin mengikuti design Stitch `tiket.ku_detail_acara_gbk`: detail acara menjadi halaman terpisah (direct page), bukan drawer. Ini memberi ruang untuk denah zona stadion, ringkasan pesanan sticky, dan alur pemilihan yang lebih jelas.

## Goals

- Buat `EventDetailPage` di rute `/events/:eventId`.
- `EventsPage` tidak lagi memakai Drawer; tombol "Pilih Tiket"/kartu mengarah ke detail page.
- Halaman detail menampilkan: breadcrumb/kembali, overview acara, denah zona (Stitch), daftar kategori, ringkasan pesanan sticky, konfirmasi inline.
- Data diambil via `getEventById`.
- State pemilihan tier + qty lokal; qty 1–4; total = harga tier × qty + biaya layanan.
- Loading/error/not-found state.

## Non-Goals

- Tidak mengubah schema DB atau menambah migrasi.
- Tidak mengintegrasikan payment gateway nyata (konfirmasi tetap lokal).
- Tidak membuat denah zona interaktif penuh bila kategori backend tidak cocok; fallback ke daftar kategori.

## Constraints

- TypeScript strict, token Stitch kanonik (`light-*`, `brand-*`).
- Reuse komponen existing (`Button`, `Alerts`, `Stepper` bila perlu), tanpa dependency baru.
- Teks UI Bahasa Indonesia.
- Service layer tetap satu-satunya akses Supabase.

## Approaches

1. **Dedicated page + `getEventById` (dipilih):** rute `/events/:eventId`, fetch by id, robust (refresh/share), sesuai design.
2. Tetap Drawer tapi restyle: tidak sesuai permintaan "direct page".
3. Pass state via navigate: rapuh saat refresh, tidak disarankan.

Dipilih #1 karena sesuai permintaan dan memanfaatkan `getEventById` yang sudah ada.

## Design

### Routing

- `App.tsx`: tambah `<Route path="/events/:eventId" element={<EventDetailPage />} />`.
- `EventsPage`: hapus Drawer/state tier; `openDrawer` diganti `navigate(`/events/${event.id}`)`.

### Layout (mengikuti Stitch)

- Root `main` max-w-7xl, grid 12 kolom: kiri 7 (overview + zona + kategori), kanan 5 sticky (ringkasan).
- Atas: link "Kembali ke Katalog GBK" + breadcrumb (Katalog / kategori / judul).
- Overview card: gambar aspect 16/9, badge kategori + status, tanggal, judul, deskripsi, venue.
- Zona: schematic 3x3 (Utara atas, VIP kiri, Timur kanan, Selatan bawah, lapangan tengah). Tombol zona hanya aktif bila ada kategori yang cocok (name contains keyword). Pilih zona = pilih kategori pertama yang cocok.
- Kategori: cards daftar semua kategori (sorted harga asc), menampilkan nama, sisa, harga; klik memilih.
- Ringkasan sticky: nama acara, tanggal, kategori terpilih, harga, stepper qty, subtotal, biaya layanan (Rp 15.000), total, tombol "Lanjut ke Pembayaran", feedback inline.

### State

- `event`, `isLoading`, `error`
- `selectedCategoryId`
- `qty` (1–4)
- `isConfirmed`
- derived: `selectedCategory`, `subtotal`, `total`

### Data & Error

- Fetch `getEventById(eventId)`; not found -> pesan "Acara tidak ditemukan" + link kembali.
- Error -> `Alerts` + coba lagi.

### Aksesibilitas

- Tombol zona dengan aria-label; qty stepper aria-label; focus visible.

### Verifikasi

- Lint, tsc, build lulus.
- Manual: navigasi dari katalog, refresh halaman tetap load, qty 1–4, total berubah, feedback muncul.
