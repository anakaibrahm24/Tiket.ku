# Spesifikasi Halaman Riwayat Pemesanan — Design

Branch: `feat/order-history-page`

Referensi produk: `PRD.md` F-16 (`Riwayat pembelian user`) dan Phase 2 (`Logout, riwayat pembelian`).
Referensi visual: `.stitch/tiket.ku_riwayat_pemesanan_gbk/code.html`.

## Intent

Memberi pengguna yang sudah login satu tempat untuk melihat semua pesanan tiket GBK miliknya, memfilter status, mencari berdasarkan kode order atau nama acara, membuka rincian transaksi, dan masuk ke e-ticket yang sudah terbit. Data sudah tersedia di `orders`, `events`, dan `tickets`; yang hilang hanya halaman, service pembaca, dan tautan navigasi.

## Goals

1. Route `/orders` menampilkan daftar pesanan milik user yang sedang login, diurutkan dari terbaru.
2. Filter status dan pencarian teks berjalan di sisi klien tanpa request tambahan.
3. Setiap kartu menampilkan kode order, waktu pemesanan, status, nama acara, tanggal/venue, ringkasan kategori, dan total.
4. Kartu dengan tiket terbit memiliki tautan ke `/orders/:orderId/ticket`.
5. Modal rincian menampilkan data yang benar-benar ada di DB, bukan field dekoratif mockup.
6. Menu `Riwayat Pemesanan` di Navbar mengarah ke halaman ini.

## Non-Goals

- Payment gateway, pembatalan/refund, dan pembayaran ulang order `pending`.
- Perubahan skema DB, migration, RLS, atau RPC.
- Pagination server-side, infinite scroll, dan sort kolom.
- Filter tanggal, filter jenis acara, dan ekspor riwayat.
- Verifikasi QR, admin dashboard, seat-level selection, dan notifikasi email.
- Test otomatis; verifikasi tetap manual via dev server sampai Vitest disiapkan.
- Eksekusi SQL live atau pemakaian kredensial oleh agen.

## Constraints

- React 19, Vite 6, TypeScript 5.7 strict (`noUnusedLocals`, `noUnusedParameters`).
- Tailwind CSS 4 + token kanonik `DESIGN.md` / Stitch (`light-*`, `brand-*`); teks UI Bahasa Indonesia.
- Akses data hanya lewat module service; Supabase tidak dipanggil langsung dari komponen.
- Penamaan `eventId` dan `orderId`; dilarang `matchId`/`userId` untuk order.
- RLS `orders_select_owner` dan `tickets_select_owner` sudah ada; service tidak bypass dengan service role key.
- Loading state: `LoadingState` + tombol/taut nonaktif saat data belum siap. Error ditampilkan inline, bukan `alert()`.
- Tanpa dependency baru. Modal memakai elemen `<dialog>` native.
- Setiap task yang lulus verifikasi mendapat commit terpisah memakai Conventional Commits Bahasa Inggris.

## Approaches

### A — Ambil semua order user, lalu filter di klien (dipilih)

Tambah `getOrders()`, `getEventsByIds()`, dan `getTicketsByOrderIds()` ke service yang sudah ada. Hook menyatukan ketiganya menjadi `OrderHistoryItem[]`. Halaman memfilter array tersebut berdasarkan status dan query.

Tradeoff: diff paling pendek, tanpa migration/RPC, cocok untuk volume MVP. Kekurangan: semua baris dimuat sekaligus; tidak masalah untuk skala saat ini.

### B — RPC server-side filter + pagination

Buat RPC baru untuk mengembalikan order user dengan filter dan batas halaman.

Tradeoff: lebih scalable, tapi menambah migration, RPC, dan QA live owner. Ditolak karena F-16 tidak membutuhkan pagination dan agen dilarang menjalankan SQL live.

### C — Halaman statis mengikuti mockup

Render empat kartu contoh tanpa service.

Tradeoff: paling cepat, tapi tidak menampilkan data user dan melanggar F-16. Ditolak.

## Keputusan Implementasi

- Route aktif: `/orders`. Tidak ada `/orders/:orderId` untuk rincian; rincian memakai modal di halaman yang sama.
- Akses halaman dibatasi `useSession`. Jika belum login, tampil pesan dan tautan `/login`; tidak auto-redirect agar tidak mengganggu alur publik.
- `getOrders()` mengandalkan RLS owner dan mengurutkan `created_at desc`. Tidak menambah `.eq("user_id", ...)` di klien.
- Filter status memakai tiga nilai DB yang sudah ada: `pending`, `paid`, `cancelled`. Label UI: `Menunggu Bayar`, `Selesai`, `Dibatalkan`. Tab `Tiket Aktif` dan turunan status berbasis tanggal acara dari mockup tidak dipakai.
- Kode pesanan ditampilkan sebagai `order.id` (UUID). Format `TKT-GBK-xxxxx` tidak dibuat karena tidak ada kolom kode di DB.
- `Biaya Layanan`, `Batas bayar: ... menit lagi`, dan nomor kursi tidak ditampilkan karena tidak ada di skema. Subtotal = `order.totalAmount`; total = angka yang sama.
- CTA `Bayar Sekarang` tidak dibuat. Alur checkout saat ini langsung memanggil `createOrder` lalu `completePayment`, sehingga order `pending` bukan alur normal.
- CTA `Lihat E-Tiket` hanya muncul jika `status === "paid"` dan tiket ditemukan. Untuk order `cancelled`, CTA menjadi `Cari Acara Lain` ke `/events`.
- Pencarian mencocokkan `order.id`, `event.title`, `event.venue`, dan `item.categoryName` dengan huruf kecil.
- `getEventsByIds()` sengaja tidak memakai filter `event_date >= hari ini` milik `getEvents()`, karena riwayat harus tetap menampilkan acara lama.
- Modal rincian memakai `<dialog>` native dengan `showModal()`; tidak menambah shadcn `Dialog` atau dependency baru.
- Ringkasan tiga angka pada hero memakai jumlah `Selesai`, `Menunggu`, dan `Dibatalkan` dari data yang sudah dimuat.
- Navbar hanya menyambung menu `Riwayat Pemesanan`; menu `Tiket Saya` tidak diubah dalam scope ini.

## Yang Diserahkan ke Pembuat Rencana

- Task per service/types, hook, lalu halaman + route + Navbar, diakhiri verifikasi.
- Satu commit per task yang lulus lint, `tsc -b`, dan build.
- Validasi manual: login → Navbar → `/orders` → filter → search → detail → e-ticket → refresh.
