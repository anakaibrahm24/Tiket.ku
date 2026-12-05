# Auth Guard Route + Loading Overlay + Placeholder UI

## Konteks

Progress berikutnya setelah order history: menutup celah UX auth pada flow MVP. PRD US-02/Open Question #5 merekomendasikan pembelian wajib login. Saat ini checkout/ticket bisa dibuka guest dan gagal telat di RPC. User juga meminta polish UI kecil: loading overlay blur dan komponen klik tanpa fungsi dinonaktifkan.

## Tujuan

- Proteksi route yang butuh login agar guest diarahkan ke login dengan aman.
- Jadikan loading state tampil center, overlay, blur di atas page aktif.
- Tandai kontrol clickable tanpa fungsi sebagai disabled.

## Non-goal

- Tidak ubah logic RPC/order/payment/ticket.
- Tidak ubah schema/migration Supabase.
- Tidak refactor auth besar (tanpa context baru).
- Tidak tambah fitur baru selain guard + polish yang diminta.

## Pendekatan

Pilih 1 pendekatan: route wrapper `RequireAuth` pakai `useSession` existing.

Alternatif ditolak:
- Cek auth manual per page: duplikasi, mudah drift.
- Global auth context/refactor besar: overbuild untuk kebutuhan sekarang.

## Desain

### 1. Auth guard

- Tambah komponen `src/components/RequireAuth.tsx`.
- Input: `children`.
- Perilaku:
  - `isLoading`: render `LoadingState` overlay (center, blur backdrop).
  - `!isLoggedIn`: `Navigate` ke `/login` dengan `state={{ from: location.pathname + location.search }}` dan `replace`.
  - login: render `children`.

### 2. Routing

- Ubah `src/App.tsx`.
- Bungkus route:
  - `/events/:eventId/checkout`
  - `/orders/:orderId/ticket`
  - `/orders`
- Route publik tetap publik: `/`, `/events`, `/events/:eventId`, `/login`, `/signup`, `/auth/callback`, redirect `/matchs`.

### 3. Loading overlay

- Ubah `src/components/LoadingState.tsx`.
- Tambah prop `overlay?: boolean` (default `false`).
- `overlay=true`: container `fixed inset-0 z-50 flex items-center justify-center bg-light-surface/60 backdrop-blur-sm` (atau token setara), spinner+message di card kecil center.
- `fullPage` existing tetap dipakai untuk fallback non-overlay.
- Initial-load page yang saat ini `return <LoadingState />` diganti ke pola overlay yang sesuai konteks; karena data belum ada, tampilkan shell sederhana + overlay blur (tanpa konten sensitif).

### 4. Clickable tanpa fungsi

- Ubah `src/components/Navbar.tsx`.
- `Notifikasi`, `Tentang`, `Bantuan`: `disabled`, `aria-disabled`, hapus handler placeholder, tambah `cursor-not-allowed opacity-60` (atau token setara), tanpa efek hover aktif.
- Tombol/link yang punya fungsi tetap normal.

## Dampak file

- `src/components/RequireAuth.tsx` (baru)
- `src/components/LoadingState.tsx`
- `src/components/Navbar.tsx`
- `src/App.tsx`
- (cek saat implementasi) `src/features/checkout/page/CheckoutPage.tsx`, `src/features/orders/page/OrderHistoryPage.tsx`, `src/features/tickets/page/TicketPage.tsx` untuk penyesuaian loading overlay/shell.

## Risiko / catatan

- Hindari flicker redirect: guard harus tunggu `isLoading` selesai.
- Jangan ubah perilaku login callback existing (`from` sudah dipakai).
- RLS tetap sumber kebenaran akses data; guard ini lapisan UX.

## Kriteria terima

- Guest akses checkout/orders/ticket -> diarahkan ke `/login`.
- Setelah login dari redirect itu -> kembali ke tujuan awal.
- Loading tampil center overlay blur.
- Notifikasi/Tentang/Bantuan tampil disabled + cursor not-allowed.
- `npm run lint`, `npm run build`, `npx tsc -b` lulus (heap 4096MB untuk tsc).