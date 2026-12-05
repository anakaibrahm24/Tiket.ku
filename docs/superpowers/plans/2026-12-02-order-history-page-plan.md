# Rencana Implementasi Halaman Riwayat Pemesanan

Branch: `feat/order-history-page`

> **Untuk pekerja agen:** WAJIB memakai sub-skill `subagent-driven-development` (disarankan) atau `executing-plans` untuk mengerjakan plan ini task-per-task. Step memakai checkbox (`- [ ]`) syntax untuk tracking.

**Tujuan:** Menyediakan halaman `/orders` bagi user login untuk melihat, memfilter, mencari, dan membuka rincian pesanan tiket GBK miliknya, dengan tautan ke e-ticket yang sudah terbit.

**Arsitektur:** Service pembaca ditambahkan ke modul `orders`, `events`, dan `tickets` yang sudah ada. Satu hook menyatukan order, event, dan tiket menjadi `OrderHistoryItem[]`. Halaman melakukan filter status dan pencarian secara lokal; rincian memakai `<dialog>` native. Tidak ada perubahan DB, RPC, atau dependency baru.

**Tech Stack:** React 19, Vite 6, TypeScript 5.7 strict, Tailwind CSS 4, Supabase client, React Router 7.

**Spesifikasi:** `docs/superpowers/specs/2026-12-02-order-history-page-design.md`

## Global Constraints

- Branch: `feat/order-history-page`.
- Teks UI dalam Bahasa Indonesia.
- Token kanonik Stitch (`light-*`, `brand-*`) sesuai `.stitch/tiket.ku_riwayat_pemesanan_gbk/code.html` dan `DESIGN.md`.
- Akses data hanya lewat module service; Supabase tidak dipanggil langsung dari komponen.
- Penamaan `eventId` dan `orderId`; dilarang `matchId`/`userId` untuk order.
- TypeScript strict aktif; jangan gunakan `any` atau `@ts-ignore`.
- Test otomatis belum dikonfigurasi; verifikasi memakai `npm run lint`, `npx tsc -b` dengan `NODE_OPTIONS=--max-old-space-size=4096`, `npm run build`, dan QA manual via dev server.
- `npm run lint` wajib dijalankan. Error pre-existing di `.agents/skills/**` di luar scope; pastikan tidak ada error baru di `src/`.
- Agen tidak menjalankan SQL live atau memakai kredensial; QA live menjadi tanggung jawab owner.
- Setiap task yang lulus verifikasi mendapat commit terpisah. Checklist task dicentang sebelum commit, lalu hash dan pesan commit ditambahkan di bawah task.
- File `.md` di `docs/superpowers/` tidak di-commit tanpa persetujuan pengguna.

## Review Focus

- User belum login → halaman menampilkan pesan dan tautan `/login`, bukan daftar kosong atau error Supabase. Task 3.
- Event sudah lewat atau tidak lagi lolos filter `getEvents()` → tetap tampil di riwayat lewat `getEventsByIds()`. Task 1.
- Order tanpa tiket (status `pending`/`cancelled`) → CTA e-ticket tidak muncul, tidak ada link ke halaman tiket yang error. Task 3.
- Pencarian dengan huruf besar/spasi berlebih → tetap cocok karena query dinormalisasi dan dibandingkan dengan haystack huruf kecil. Task 3.
- Filter status aktif + query tidak cocok → empty state tampil, bukan halaman kosong tanpa pesan. Task 3.
- RLS lintas-user → user lain tidak melihat order pengguna lain karena service mengandalkan policy owner, bukan query buatan klien. Task 1.

---

### Task 1: Tipe dan service pembaca riwayat

**Files:**
- Modify: `src/features/orders/service/orderService.ts`
- Modify: `src/features/events/service/eventService.ts`
- Modify: `src/features/tickets/service/ticketService.ts`
- Create: `src/features/orders/types/orderHistory.types.ts`

**Interfaces:**
- Consumes: `supabase` dari `@/lib/supabase`; `OrderRecord`, `OrderItemRecord` dari `order.types.ts`; `EventRecord` dari `event.types.ts`; `OrderTicket` dari `event.types.ts`; `requireUserId` dari `authService.ts`.
- Produces:
  - `OrderHistoryStatusFilter = "semua" | "menunggu" | "selesai" | "dibatalkan"`
  - `OrderHistoryItem = { order: OrderRecord; event: EventRecord | null; hasTicket: boolean }`
  - `getOrders(): Promise<OrderRecord[]>`
  - `getEventsByIds(eventIds: string[]): Promise<EventRecord[]>`
  - `getTicketsByOrderIds(orderIds: string[]): Promise<OrderTicket[]>`

- [x] **Step 1: Buat branch kerja**
  Buat branch `feat/order-history-page` dari branch kerja saat ini. Pastikan tidak ada perubahan user yang ikut ter-commit.

- [x] **Step 2: Buat tipe riwayat**
  Buat `src/features/orders/types/orderHistory.types.ts` berisi `OrderHistoryStatusFilter` dan `OrderHistoryItem` persis seperti pada Interfaces. Tidak boleh mengubah `OrderRecord` yang sudah dipakai checkout dan tiket.

- [x] **Step 3: Tambah `getOrders` ke `orderService.ts`**
  Panggil `requireUserId()`, lalu query `.from("orders").select("id, event_id, buyer_name, buyer_email, identity_number, gender, items, total_amount, status, payment_method, created_at").order("created_at", { ascending: false })`. Petakan `OrderRow` yang sudah ada ke `OrderRecord`. Lempar error Supabase apa adanya; jangan menambah `.eq("user_id", ...)`.

- [x] **Step 4: Tambah `getEventsByIds` ke `eventService.ts`**
  Kembalikan `[]` untuk `eventIds` kosong. Untuk sisanya, query `.from("events").select("*, ticket_categories(*)").in("id", eventIds)` tanpa filter tanggal, lalu petakan dengan `mapEvent` yang sudah ada. Lempar error Supabase apa adanya.

- [x] **Step 5: Tambah `getTicketsByOrderIds` ke `ticketService.ts`**
  Kembalikan `[]` untuk `orderIds` kosong. Untuk sisanya, query `.from("tickets").select("id, order_id, qr_code, issued_at").in("order_id", orderIds)` dan petakan setiap baris ke `OrderTicket`. Jangan pakai `.single()`.

- [x] **Step 6: Verifikasi Task 1**
  Jalankan `npm run lint`, `$env:NODE_OPTIONS='--max-old-space-size=4096'; npx tsc -b`, dan `npm run build`. Expected: tsc dan build exit 0; lint hanya error pre-existing di `.agents/skills/**`.

- [x] **Step 7: Commit Task 1**
  `git commit -m "feat(orders): add order history read services"`.

Commit: `6bd62d0` - `feat(orders): add order history read services`

---

### Task 2: Hook penggabung data riwayat

**Files:**
- Create: `src/features/orders/hooks/useOrderHistory.ts`

**Interfaces:**
- Consumes: `getOrders`, `getEventsByIds`, `getTicketsByOrderIds`, `OrderHistoryItem`.
- Produces: `useOrderHistory(enabled: boolean): { items: OrderHistoryItem[]; isLoading: boolean; error: string | null }`.

- [x] **Step 1: Buat hook dengan guard `enabled`**
  Buat `src/features/orders/hooks/useOrderHistory.ts`. Jika `enabled` false, jangan menjalankan query dan kembalikan `items: []`, `isLoading: false`, `error: null`. Gunakan pola `let active = true` seperti `TicketPage.tsx` agar setState setelah unmount tidak terjadi.

- [x] **Step 2: Gabungkan order, event, dan tiket**
  Dari hasil `getOrders()`, kumpulkan `eventId` unik dan `orderId` unik. Panggil `getEventsByIds` dan `getTicketsByOrderIds` secara paralel. Bangun `Map` event berdasarkan `id` dan `Set` ticket berdasarkan `orderId`. Petakan tiap order ke `OrderHistoryItem`: `event` boleh `null`; `hasTicket` bernilai true jika `orderId` ada di `Set`.

- [x] **Step 3: Tangani error dan loading**
  Tetap `isLoading: true` sampai ketiga query selesai. Tangkap error dan simpan pesan `caught instanceof Error ? caught.message : "Gagal memuat riwayat pesanan."`. Kembalikan `items: []` saat error.

- [x] **Step 4: Verifikasi Task 2**
  Jalankan `npm run lint`, `$env:NODE_OPTIONS='--max-old-space-size=4096'; npx tsc -b`, dan `npm run build`. Expected: tsc dan build exit 0; lint hanya error pre-existing di `.agents/skills/**`.

- [x] **Step 5: Commit Task 2**
  `git commit -m "feat(orders): add order history hook"`.

Commit: `cb0e021` - `feat(orders): add order history hook`

---

### Task 3: Halaman, komponen, route, dan Navbar

**Files:**
- Create: `src/features/orders/components/OrderHistoryCard.tsx`
- Create: `src/features/orders/components/OrderDetailDialog.tsx`
- Create: `src/features/orders/page/OrderHistoryPage.tsx`
- Modify: `src/App.tsx`
- Modify: `src/components/Navbar.tsx`

**Interfaces:**
- Consumes: `useSession`, `useOrderHistory`, `OrderHistoryItem`, `OrderHistoryStatusFilter`, `EventRecord`, `OrderRecord`, `Button`, `LoadingState`.
- Produces:
  - `OrderHistoryCard({ item, onDetail }: { item: OrderHistoryItem; onDetail: (item: OrderHistoryItem) => void })`
  - `OrderDetailDialog({ item, onClose }: { item: OrderHistoryItem | null; onClose: () => void })`
  - `OrderHistoryPage` default export, dipakai di rute `/orders`.

- [x] **Step 1: Buat `OrderHistoryCard.tsx`**
  Tampilkan `order.id` dengan `font-mono`, waktu `createdAt` dari `Intl.DateTimeFormat("id-ID")` dengan tanggal dan jam WIB, badge status (`Menunggu Bayar`, `Selesai`, `Dibatalkan`), judul/tanggal/venue event, ringkasan `order.items` sebagai `${qty}× ${categoryName}`, dan `formatRupiah(order.totalAmount)` seperti di `TicketPage.tsx`. Tampilkan gambar event hanya jika `event.imageUrl` ada, dengan `width`/`height` eksplisit. Tombol `Detail` memanggil `onDetail`. Tautan `Lihat E-Tiket` hanya untuk `status === "paid" && hasTicket`; tautan `Cari Acara Lain` ke `/events` untuk `status === "cancelled"`; order `pending` tidak mendapat CTA bayar.

- [x] **Step 2: Buat `OrderDetailDialog.tsx`**
  Pakai `<dialog>` native dan `showModal()` saat `item` tidak null; panggil `onClose` saat dialog ditutup. Tampilkan judul/tanggal/venue event, status, kategori tiket dari `order.items`, metode pembayaran dari `paymentMethod` (`card` → `Kartu`, `bank` → `Transfer Bank`, `null` → `Belum dipilih`), subtotal dan total dari `order.totalAmount`. Jangan menampilkan `Biaya Layanan`.

- [x] **Step 3: Buat `OrderHistoryPage.tsx`**
  Panggil `useSession()` dan `useOrderHistory(isLoggedIn)`. Saat `isLoading`, kembalikan `<LoadingState message="Memuat riwayat pesanan..." />`. Jika tidak login setelah loading, tampil kartu berisi pesan `Silakan masuk untuk melihat riwayat pesanan.` dan tautan `/login`. Jika `error`, tampilkan pesan error inline dan tautan kembali ke `/events`.

- [x] **Step 4: Implementasi hero, filter, dan pencarian**
  Hero gelap menampilkan nama dari `session.user.user_metadata.full_name` atau email sebagai fallback, judul `Riwayat Pemesanan & Tiket`, dan tiga angka: jumlah `Selesai`, `Menunggu`, `Dibatalkan`. Filter status memakai tombol inline `role="tablist"` dengan id `semua`, `menunggu`, `selesai`, `dibatalkan` dan token kanonik; label `Semua (n)` memakai total item. Pencarian memakai `<input type="search">` dengan `onChange`, bukan `Searchbar`, agar filter langsung berjalan. Haystack: `order.id`, `event.title`, `event.venue`, dan `item.categoryName`, semua huruf kecil.

- [x] **Step 5: Implementasi empty state dan dialog**
  Jika hasil filter kosong, tampilkan pesan `Tidak ada pesanan ditemukan.` dan petunjuk `Coba ubah filter status atau kata kunci pencarian Anda.` Jika tidak kosong, render `OrderHistoryCard` untuk tiap item. Simpan item yang dipilih di state dan render `OrderDetailDialog`.

- [x] **Step 6: Daftarkan route**
  Di `src/App.tsx`, import `OrderHistoryPage` dan tambah `<Route path="/orders" element={<OrderHistoryPage />} />` sebelum route legacy `/matchs`. Jangan mengubah route lain.

- [x] **Step 7: Sambung Navbar**
  Di `src/components/Navbar.tsx`, tombol menu `Riwayat Pemesanan` memanggil `setIsProfileOpen(false)` lalu `navigate("/orders")`. Biarkan menu `Tiket Saya` tidak berubah.

- [x] **Step 8: Verifikasi Task 3**
  Jalankan `npm run lint`, `$env:NODE_OPTIONS='--max-old-space-size=4096'; npx tsc -b`, dan `npm run build`. Expected: tsc dan build exit 0; lint hanya error pre-existing di `.agents/skills/**`.

- [ ] **Step 9: QA manual Task 3**
  Jalankan `npm run dev`. Pastikan: login → menu profil → `Riwayat Pemesanan` → `/orders`; refresh tetap tampil; tab filter mengubah daftar; pencarian huruf besar tetap cocok; empty state muncul saat tidak ada hasil; `Detail` membuka dialog dan Escape menutupnya; `Lihat E-Tiket` hanya muncul untuk order `paid` bertiket; tampilan 320px–1440px tidak overflow.
  Catatan: QA live belum dijalankan karena butuh kredensial dan sesi login; menunggu owner.

- [x] **Step 10: Commit Task 3**
  `git commit -m "feat(orders): add order history page and route"`.

Commit: `7b74a4a` - `feat(orders): add order history page and route`

Catatan tindak lanjut: menu `Tiket Saya` dihapus pada commit `da27ff6`; `cursor-pointer` ditambahkan ke elemen interaktif pada commit `3b09bbf`.

---

### Task 4: Verifikasi akhir

**Files:** tidak ada file baru.

- [x] **Step 1: Jalankan verifikasi lengkap**
  Jalankan `npm run lint`, `$env:NODE_OPTIONS='--max-old-space-size=4096'; npx tsc -b`, dan `npm run build`. Expected: tsc dan build exit 0; lint hanya error pre-existing di `.agents/skills/**`.

- [x] **Step 2: Checklist manual akhir**
  Pastikan tidak ada `alert()`, tidak ada teks `...`, tidak ada pemanggilan Supabase langsung di komponen, tidak ada dependency baru, dan tidak ada perubahan migration/RLS/RPC.

- [x] **Step 3: Commit jika ada perubahan kecil**
  Jika ada perubahan kecil dari verifikasi, commit terpisah dengan pesan Conventional Commit Bahasa Inggris. Jika tidak ada, tandai task selesai tanpa commit.
  Catatan: tidak ada perubahan kecil tersisa; tanpa commit.

---

## Self-review

- Spec coverage: F-16, route, auth guard, filter, pencarian, kartu, modal detail, e-ticket CTA, Navbar, dan batasan DB tercakup.
- Type consistency: `OrderHistoryStatusFilter`, `OrderHistoryItem`, `getOrders`, `getEventsByIds`, `getTicketsByOrderIds`, dan `useOrderHistory` memakai nama yang sama di semua task.
- Review Focus: user belum login, event lama, order tanpa tiket, normalisasi query, empty state, dan RLS owner masing-masing punya langkah verifikasi di task terkait.
- Proportion: plan berisi keputusan dan verifikasi, bukan transcript implementasi.
