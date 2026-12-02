# Spesifikasi Alur Checkout, Pembayaran, dan E-Ticket — Design

Branch: `feat/checkout-payment-eticket`

Referensi visual: `.stitch/tiket.ku_checkout_pembayaran/code.html` (satu halaman gabungan checkout + pembayaran).

## Intent

Menyambung alur inti MVP yang belum terpakai: dari detail acara, pengguna memilih tribun dan jumlah tiket, mengisi data pembeli, melakukan pembayaran simulasi, lalu menerima e-ticket dengan QR. Service dan RPC backend sudah ada; yang hilang adalah halaman, route, dan penyambungannya.

## Goals

1. Halaman checkout gabungan dengan parameter `eventId`: pilih kategori + jumlah, form data pembeli, metode pembayaran, dan ringkasan order sesuai desain Stitch. Satu submit menjalankan `createOrder` lalu `completePayment`.
2. Halaman e-ticket dengan parameter `orderId`: ambil tiket via `getTicketByOrderId`, tampilkan detail acara/order, QR code, dan tombol cetak.
3. Route aktif di `src/App.tsx`; route legacy yang di-comment dibersihkan.
4. Komponen `Ticket.tsx` lama yang seluruh isinya komentar dihapus, diganti halaman tiket baru.

## Non-Goals

- Halaman pembayaran terpisah. Desain Stitch sudah menggabungkan checkout dan pembayaran dalam satu halaman.
- Gateway pembayaran nyata (Midtrans/Xendit), verifikasi QR server-side, admin dashboard, seat-level selection, riwayat pembelian.
- Hold timer, biaya layanan, pengiriman email/WhatsApp, dan field nomor telepon dari mockup Stitch. Tidak ada kolom DB untuk telepon dan RPC tidak menghitung biaya layanan.
- Perubahan skema DB, migration, atau RLS. RPC `create_order` dan `complete_payment` sudah tersedia di `supabase/migrations/0001_init.sql`.
- Test otomatis; validasi manual lewat dev server sampai Vitest disiapkan.
- Eksekusi SQL live atau penggunaan kredensial oleh agen.

## Constraints

- React 19, Vite 6, TypeScript 5.7 strict (`noUnusedLocals`, `noUnusedParameters`).
- Tailwind CSS 4 + token `DESIGN.md`; teks UI Bahasa Indonesia.
- Ikut token kanonik Stitch pada file referensi (`light-*`, `brand-*`), bukan warna ad-hoc.
- Akses data hanya lewat module service; Supabase tidak dipanggil langsung dari komponen.
- Form memakai React Hook Form + Zod (`zodResolver`).
- Penamaan `eventId` dan `orderId`; tidak memakai `matchId` atau `userId` untuk order.
- Loading state: tombol submit dinonaktifkan + spinner; error via komponen `Alerts` atau inline field error.
- Dependency QR (`qrcode`) belum terpasang dan perlu ditambahkan; ini pengecualian disengaja dari aturan "tanpa dependency baru".

## Approaches

### A — Sambungkan service yang sudah ada, satu halaman gabungan (dipilih)

Pakai `orderService.createOrder`, `orderService.completePayment`, `ticketService.getTicketByOrderId`, dan `PaymentMethods`. Bangun satu halaman checkout/pembayaran mengikuti layout Stitch, plus satu halaman tiket. Wire route, hapus `Ticket.tsx` dead code. QR dirender dengan `qrcode`.

Tradeoff: diff paling pendek dan backend sudah siap, tapi alur perlu diverifikasi manual terhadap RPC live oleh owner (agen tidak menjalankan SQL).

### B — Bangun ulang dari nol

Buat feature `checkout/` baru dengan service, schema, dan komponen sendiri tanpa memakai file legacy.

Tradeoff: struktur lebih bersih, tapi menduplikasi service yang sudah sesuai kontrak RPC. Ditolak karena YAGNI.

### C — Dua atau tiga halaman terpisah

Checkout → payment → tiket, masing-masing route sendiri.

Tradeoff: lebih modular, tapi menyimpang dari desain Stitch dan menambah perpindahan state antar halaman. Ditolak.

### D — E-ticket tanpa QR

Tampilkan kode tiket sebagai teks saja.

Tradeoff: lebih kecil, tapi melanggar PRD F-07. Ditolak.

## Keputusan Implementasi

- Route: `/events/:eventId/checkout` dan `/orders/:orderId/ticket`. Tidak ada `/orders/:orderId/payment`.
- Submit checkout: `createOrder` → `completePayment` → navigasi ke `/orders/:orderId/ticket`. `ticketId` hasil RPC tidak dipakai sebagai parameter route.
- Metode pembayaran mengikuti Stitch: QRIS Instan, Transfer Virtual Account, Kartu Debit/Kredit. QRIS dan VA dikirim ke RPC sebagai `bank`; kartu sebagai `card`. Tidak ada perubahan migration.
- Pilihan bank pada opsi VA hanya informasi UI; tidak dikirim atau disimpan karena tabel `orders` hanya punya `payment_method`.
- Field kartu hanya wajib dan ditampilkan saat metode `card`; untuk QRIS/VA field kartu disembunyikan dan tidak divalidasi.
- Data pembeli: nama lengkap, NIK, email, dan jenis kelamin. Field telepon pada mockup tidak dibuat karena tidak ada kolom DB. `gender` wajib ditambahkan karena dibutuhkan RPC.
- Total bayar = `total_amount` hasil `createOrder`. Biaya layanan pada mockup tidak diterapkan.
- Checkout memilih satu kategori + jumlah tiket, dikirim sebagai array `items` berisi satu elemen. Dukungan multi-kategori menyusul jika dibutuhkan.
- `getOrderById` ditambahkan ke `orderService` untuk ringkasan order, memakai RLS owner yang sudah ada sehingga halaman tetap bisa di-refresh. Detail acara diambil lewat `getEventById` di `eventService`; tidak mengandalkan router state.
- Tombol pembelian di `EventDetailPage` diarahkan ke `/events/:eventId/checkout?categoryId=<id>&qty=<n>`; checkout membaca kedua query param sehingga pilihan tetap ada setelah refresh.
- Prefill data pembeli memakai metadata sesi Supabase melalui `authService` yang sudah ada. Tidak membuat service user baru.
- `PaymentMethods` dan stylesheet checkout disesuaikan ke token file referensi Stitch.
- `Ticket.tsx` lama dihapus karena 100% commented dead code.
- Format judul commit dan branch mengikuti `AGENTS.md`.

## Yang Diserahkan ke Pembuat Rencana

- Task per halaman/service/route, kecil dan bisa diverifikasi.
- Urutan: schema + service → checkout gabungan → tiket + QR → route & cleanup → verifikasi akhir.
- Satu commit per task yang lulus lint, `tsc -b`, dan build.
