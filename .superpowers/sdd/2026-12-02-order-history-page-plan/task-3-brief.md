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

- [ ] **Step 1: Buat `OrderHistoryCard.tsx`**
  Tampilkan `order.id` dengan `font-mono`, waktu `createdAt` dari `Intl.DateTimeFormat("id-ID")` dengan tanggal dan jam WIB, badge status (`Menunggu Bayar`, `Selesai`, `Dibatalkan`), judul/tanggal/venue event, ringkasan `order.items` sebagai `${qty}× ${categoryName}`, dan `formatRupiah(order.totalAmount)` seperti di `TicketPage.tsx`. Tampilkan gambar event hanya jika `event.imageUrl` ada, dengan `width`/`height` eksplisit. Tombol `Detail` memanggil `onDetail`. Tautan `Lihat E-Tiket` hanya untuk `status === "paid" && hasTicket`; tautan `Cari Acara Lain` ke `/events` untuk `status === "cancelled"`; order `pending` tidak mendapat CTA bayar.

- [ ] **Step 2: Buat `OrderDetailDialog.tsx`**
  Pakai `<dialog>` native dan `showModal()` saat `item` tidak null; panggil `onClose` saat dialog ditutup. Tampilkan judul/tanggal/venue event, status, kategori tiket dari `order.items`, metode pembayaran dari `paymentMethod` (`card` → `Kartu`, `bank` → `Transfer Bank`, `null` → `Belum dipilih`), subtotal dan total dari `order.totalAmount`. Jangan menampilkan `Biaya Layanan`.

- [ ] **Step 3: Buat `OrderHistoryPage.tsx`**
  Panggil `useSession()` dan `useOrderHistory(isLoggedIn)`. Saat `isLoading`, kembalikan `<LoadingState message="Memuat riwayat pesanan..." />`. Jika tidak login setelah loading, tampil kartu berisi pesan `Silakan masuk untuk melihat riwayat pesanan.` dan tautan `/login`. Jika `error`, tampilkan pesan error inline dan tautan kembali ke `/events`.

- [ ] **Step 4: Implementasi hero, filter, dan pencarian**
  Hero gelap menampilkan nama dari `session.user.user_metadata.full_name` atau email sebagai fallback, judul `Riwayat Pemesanan & Tiket`, dan tiga angka: jumlah `Selesai`, `Menunggu`, `Dibatalkan`. Filter status memakai tombol inline `role="tablist"` dengan id `semua`, `menunggu`, `selesai`, `dibatalkan` dan token kanonik; label `Semua (n)` memakai total item. Pencarian memakai `<input type="search">` dengan `onChange`, bukan `Searchbar`, agar filter langsung berjalan. Haystack: `order.id`, `event.title`, `event.venue`, dan `item.categoryName`, semua huruf kecil.

- [ ] **Step 5: Implementasi empty state dan dialog**
  Jika hasil filter kosong, tampilkan pesan `Tidak ada pesanan ditemukan.` dan petunjuk `Coba ubah filter status atau kata kunci pencarian Anda.` Jika tidak kosong, render `OrderHistoryCard` untuk tiap item. Simpan item yang dipilih di state dan render `OrderDetailDialog`.

- [ ] **Step 6: Daftarkan route**
  Di `src/App.tsx`, import `OrderHistoryPage` dan tambah `<Route path="/orders" element={<OrderHistoryPage />} />` sebelum route legacy `/matchs`. Jangan mengubah route lain.

- [ ] **Step 7: Sambung Navbar**
  Di `src/components/Navbar.tsx`, tombol menu `Riwayat Pemesanan` memanggil `setIsProfileOpen(false)` lalu `navigate("/orders")`. Biarkan menu `Tiket Saya` tidak berubah.

- [ ] **Step 8: Verifikasi Task 3**
  Jalankan `npm run lint`, `$env:NODE_OPTIONS='--max-old-space-size=4096'; npx tsc -b`, dan `npm run build`. Expected: tsc dan build exit 0; lint hanya error pre-existing di `.agents/skills/**`.

- [ ] **Step 9: QA manual Task 3**
  Jalankan `npm run dev`. Pastikan: login → menu profil → `Riwayat Pemesanan` → `/orders`; refresh tetap tampil; tab filter mengubah daftar; pencarian huruf besar tetap cocok; empty state muncul saat tidak ada hasil; `Detail` membuka dialog dan Escape menutupnya; `Lihat E-Tiket` hanya muncul untuk order `paid` bertiket; tampilan 320px–1440px tidak overflow.

- [ ] **Step 10: Commit Task 3**
  `git commit -m "feat(orders): add order history page and route"`.

---
