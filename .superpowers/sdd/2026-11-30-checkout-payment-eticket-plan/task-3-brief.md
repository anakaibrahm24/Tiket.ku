### Task 3: Halaman e-ticket dengan QR

**Files:**
- Create: `src/features/tickets/page/TicketPage.tsx`
- Delete: `src/features/tickets/component/Ticket.tsx`
- Modify: `package.json`
- Modify: `package-lock.json`

**Interfaces:**
- Consumes: `getOrderById(orderId)`, `getTicketByOrderId(orderId)`, `getEventById(eventId)`, `QRCode.toDataURL(text): Promise<string>` dari `qrcode`.
- Produces: `TicketPage` default export, dirender di `/orders/:orderId/ticket`.

- [ ] **Step 1: Pasang dependency QR**
  Jalankan `npm install qrcode`. Pastikan hanya `package.json` dan `package-lock.json` yang berubah. Jangan menambah dependency lain.

- [ ] **Step 2: Muat data tiket**
  Di `TicketPage`, baca `orderId` dari `useParams()`. Panggil `getOrderById(orderId)` terlebih dahulu; jika `null`, tampilkan pesan `"Pesanan tidak ditemukan."` dan tautan ke `/events`. Setelah order ada, panggil `getTicketByOrderId(orderId)` dan `getEventById(order.eventId)`. Jika tiket `null`, tampilkan pesan `"E-ticket belum tersedia."`.

- [ ] **Step 3: Render e-ticket**
  Tampilkan kartu tiket berisi judul acara, tanggal/waktu, venue, nama pembeli, kategori dan jumlah tiket dari `order.items`, nomor order, serta QR dari `await QRCode.toDataURL(ticket.qrCode)`. Sertakan tombol `"Cetak E-Ticket"` yang memanggil `window.print()`.

- [ ] **Step 4: Verifikasi Manual Task 3**
  Jalankan `npm run lint`, `$env:NODE_OPTIONS='--max-old-space-size=4096'; npx tsc -b`, dan `npm run build`, lalu buka halaman tiket hasil checkout Task 2 dan refresh. Expected: verifikasi statis lolos tanpa error baru di `src/`; data tetap tampil dari DB dan QR tidak kosong.

- [ ] **Step 5: Commit Task 3**
  Centang semua step Task 3, lalu commit: `feat(tickets): add e-ticket page with qr`.
  Commit: `(pending)`

---

