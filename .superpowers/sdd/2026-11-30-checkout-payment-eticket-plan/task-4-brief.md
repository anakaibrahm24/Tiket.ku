### Task 4: Route, CTA detail acara, dan cleanup

**Files:**
- Modify: `src/App.tsx`
- Modify: `src/features/events/page/EventDetailPage.tsx`

**Interfaces:**
- Consumes: `CheckoutPage`, `TicketPage`, state lokal `selectedCategory` dan `qty` di `EventDetailPage`.
- Produces: route aktif `/events/:eventId/checkout` dan `/orders/:orderId/ticket`; CTA detail acara mengarah ke checkout.

- [ ] **Step 1: Daftarkan route**
  Di `src/App.tsx`, hapus import dan route legacy yang di-comment untuk `Ticket`, `RegisterForm`, dan `Payment`. Tambah import `CheckoutPage` dan `TicketPage`, lalu daftarkan `<Route path="/events/:eventId/checkout" element={<CheckoutPage />} />` dan `<Route path="/orders/:orderId/ticket" element={<TicketPage />} />`. Pastikan tag `<Route />` tidak dua dalam satu baris.

- [ ] **Step 2: Arahkan CTA detail acara**
  Di `EventDetailPage`, ubah `onClick` tombol `"Lanjut ke Pembayaran"` menjadi `navigate(`/events/${eventId}/checkout?categoryId=${selectedCategory.id}&qty=${qty}`)`. Hapus state `isConfirmed`, setter, dan blok konfirmasi inline yang sudah tidak dipakai.

- [ ] **Step 3: Verifikasi Task 4**
  Jalankan `npm run lint`, `$env:NODE_OPTIONS='--max-old-space-size=4096'; npx tsc -b`, dan `npm run build`. Expected: lolos tanpa error baru di `src/`. Klik CTA di detail acara lewat dev server; Expected: masuk ke halaman checkout dengan kategori dan qty terpilih.

- [ ] **Step 4: Commit Task 4**
  Centang semua step Task 4, lalu commit: `feat(routing): wire checkout and ticket routes`.
  Commit: `(pending)`

---

