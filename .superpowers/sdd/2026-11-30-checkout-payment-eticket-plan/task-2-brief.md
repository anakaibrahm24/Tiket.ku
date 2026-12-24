### Task 2: Halaman checkout dan pembayaran gabungan

**Files:**
- Create: `src/features/checkout/page/CheckoutPage.tsx`
- Modify: `src/features/payment/components/PaymentMethods.tsx`
- Delete: `src/features/payment/page/Payment.tsx`
- Delete: `src/features/payment/schemas/paymentSchema.ts`
- Delete: `src/features/payment/hooks/usePayment.ts`

**Interfaces:**
- Consumes: `getEventById(eventId): Promise<EventRecord | null>`, `createOrder({ eventId, items, buyer }): Promise<{ orderId, totalAmount }>`, `completePayment({ orderId, method }): Promise<{ ticketId }>`, `useCheckoutForm`, `PaymentMethods`, `Button`, `InputField`, `Alerts`.
- Produces: `CheckoutPage` default export, dirender di `/events/:eventId/checkout`.

- [ ] **Step 1: Hapus file payment legacy**
  Hapus `src/features/payment/page/Payment.tsx`, `src/features/payment/schemas/paymentSchema.ts`, dan `src/features/payment/hooks/usePayment.ts`. Ketiganya tergantikan oleh `CheckoutPage`, `checkoutSchema`, dan `useCheckoutForm`.

- [ ] **Step 2: Siapkan data checkout**
  Di `CheckoutPage`, baca `eventId` dari `useParams()` serta `categoryId` dan `qty` dari `useSearchParams()`. Jika salah satu tidak ada, kategori tidak ditemukan, atau `qty < 1`, tampilkan pesan Bahasa Indonesia dan tautan ke `/events`. Jangan lanjut render form.

- [ ] **Step 3: Render layout sesuai Stitch**
  Bangun layout: tautan kembali ke detail acara, breadcrumb `"1. Pilih Tribun / 2. Data & Pembayaran / 3. E-Tiket QR"`, seksi `"Data Pemegang Tiket"`, seksi `"Metode Pembayaran"`, dan ringkasan order sticky. Pakai token `light-*`/`brand-*` dan komponen existing. Ringkasan menampilkan `event.title`, nama kategori, `qty`, dan total dari `category.price * qty`. Jangan tampilkan biaya layanan.

- [ ] **Step 4: Sesuaikan `PaymentMethods`**
  Terima opsi `qris`, `va`, `card` dengan label `"QRIS Instan"`, `"Transfer Virtual Account"`, `"Kartu Debit / Kredit"`. Ganti kelas warna hard-coded dengan token Stitch. `value` bertipe `"qris" | "va" | "card"`. Opsi VA boleh menampilkan pilihan bank sebagai UI saja; nilainya tidak dikirim ke RPC.

- [ ] **Step 5: Conditional card fields**
  Tampilkan field `cardNumber`, `cardExpiry`, `cardCvv` hanya saat `paymentMethod === "card"`. Field tersebut terhubung ke `register` dari `useCheckoutForm`. Pastikan submit dengan metode `qris`/`va` tidak diblokir oleh schema.

- [ ] **Step 6: Alur submit**
  `onSubmit` memanggil `createOrder({ eventId, items: [{ categoryId, qty }], buyer: { fullName, email, identityNumber, gender } })`. Setelah order dibuat, panggil `completePayment({ orderId, method: paymentMethod === "card" ? "card" : "bank" })`. Jika berhasil, navigate ke `/orders/${orderId}/ticket`. Nonaktifkan tombol dan tampilkan spinner selama proses; tampilkan error RPC via `Alerts` atau inline tanpa `alert()`.

- [ ] **Step 7: Verifikasi Manual Task 2**
  Jalankan `npm run lint`, `$env:NODE_OPTIONS='--max-old-space-size=4096'; npx tsc -b`, dan `npm run build`, lalu buka `npm run dev` dan kunjungi `/events/11111111-1111-4111-8111-111111111112/checkout?categoryId=<id>&qty=2` memakai kategori dari seed. Expected: verifikasi statis lolos tanpa error baru di `src/`; halaman tampil, pilih `card` tanpa isi kartu → validasi menolak; pilih QRIS → submit mengirim `method: "bank"`; error kuota tampil inline bila `qty` melebihi sisa.

- [ ] **Step 8: Commit Task 2**
  Centang semua step Task 2, lalu commit: `feat(checkout): add combined checkout payment page`.
  Commit: `(pending)`

---

