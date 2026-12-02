# Rencana Implementasi Checkout, Pembayaran, dan E-Ticket

Branch: `feat/checkout-payment-eticket`

> **Untuk pekerja agen:** WAJIB memakai sub-skill `subagent-driven-development` (disarankan) atau `executing-plans` untuk mengerjakan plan ini task-per-task. Step memakai checkbox (`- [ ]`) untuk tracking.

**Tujuan:** Menyambung alur checkout–pembayaran–e-ticket MVP memakai service dan RPC yang sudah ada, dengan halaman checkout gabungan sesuai desain Stitch.

**Arsitektur:** Satu halaman checkout gabungan di `src/features/checkout/` memanggil `createOrder` lalu `completePayment`. Satu halaman tiket di `src/features/tickets/page/` membaca order dan tiket dari DB lewat service. Route dan CTA di `EventDetailPage` disambungkan; file legacy yang tergantikan dihapus.

**Tech Stack:** React 19, Vite 6, TypeScript 5.7 strict, Tailwind CSS 4, React Hook Form + Zod, Supabase, `qrcode`.

**Spesifikasi:** `docs/superpowers/specs/2026-11-30-checkout-payment-eticket-design.md`

## Global Constraints

- Branch: `feat/checkout-payment-eticket`.
- Teks UI dalam Bahasa Indonesia.
- Token kanonik Stitch (`light-*`, `brand-*`) sesuai `.stitch/tiket.ku_checkout_pembayaran/code.html` dan `DESIGN.md`.
- Akses data hanya lewat module service; Supabase tidak dipanggil langsung dari komponen.
- Form memakai React Hook Form + `zodResolver`.
- Penamaan `eventId` dan `orderId`; dilarang `matchId`/`userId` untuk order.
- TypeScript strict aktif; jangan gunakan `any` atau `@ts-ignore`.
- `npm run lint` wajib dijalankan. 49 error pre-existing di `.agents/skills/**` di luar scope; pastikan tidak ada error baru di `src/`.
- Validasi: `npm run lint`, `npx tsc -b` dengan `NODE_OPTIONS=--max-old-space-size=4096`, dan `npm run build` harus lolos sebelum commit.
- Agen tidak menjalankan SQL live atau memakai kredensial; QA live menjadi tanggung jawab owner.
- Setiap task yang lulus verifikasi mendapat commit terpisah. Checklist task dicentang sebelum commit, lalu hash dan pesan commit ditambahkan di bawah task.

## Review Focus

- Query `categoryId`/`qty` tidak ada atau tidak valid → checkout menampilkan pesan dan tautan kembali ke katalog, bukan crash. Task 2.
- `qty` melebihi sisa kuota → error RPC `"Kuota tiket tidak mencukupi."` tampil inline, form tidak navigasi. Task 2.
- Metode `card` tanpa field kartu lengkap → validasi Zod menolak submit. Task 1 dan Task 2.
- QRIS/VA dikirim sebagai `bank`, bukan `qris`/`va` → payload `complete_payment` sesuai constraint DB. Task 2.
- Refresh halaman tiket → data tetap tampil dari DB lewat `getOrderById` dan `getTicketByOrderId`, bukan router state. Task 3.

---

### Task 1: Tipe order, lookup order, dan schema checkout

**Files:**
- Create: `src/features/orders/types/order.types.ts`
- Modify: `src/features/orders/service/orderService.ts`
- Create: `src/features/checkout/schema/checkoutSchema.ts`
- Create: `src/features/checkout/hooks/useCheckoutForm.ts`

**Interfaces:**
- Consumes: `supabase` dari `@/lib/supabase`; pola `mapEvent` di `src/features/events/service/eventService.ts`.
- Produces:
  - `OrderItemRecord = { categoryId: string; categoryName: string; qty: number; price: number }`
  - `OrderRecord = { id: string; eventId: string; buyerName: string; buyerEmail: string; identityNumber: string; gender: "Laki-laki" | "Perempuan"; items: OrderItemRecord[]; totalAmount: number; status: "pending" | "paid" | "cancelled"; paymentMethod: "card" | "bank" | null; createdAt: string }`
  - `getOrderById(orderId: string): Promise<OrderRecord | null>`
  - `CheckoutSchema` serta `useCheckoutForm(): UseFormReturn<CheckoutSchema>`

- [x] **Step 1: Buat tipe order**
  Buat `src/features/orders/types/order.types.ts` berisi `OrderItemRecord` dan `OrderRecord` persis seperti pada Interfaces. `items` dibaca dari kolom jsonb `orders.items` yang ditulis RPC dengan kunci `categoryId`, `categoryName`, `qty`, `price`.

- [x] **Step 2: Tambah `getOrderById` ke `orderService.ts`**
  Query `.from("orders").select("id, event_id, buyer_name, buyer_email, identity_number, gender, items, total_amount, status, payment_method, created_at").eq("id", orderId).single()`. Kembalikan `null` untuk kode `PGRST116`, lempar error lain, dan petakan snake_case ke `OrderRecord`. Jangan memanggil RPC atau menulis data.

- [x] **Step 3: Buat `checkoutSchema.ts`**
  Ekspor `checkoutSchema` dan `CheckoutSchema` dengan field:
  - `fullName`: string, minimal 3 karakter, pesan `"Nama lengkap minimal 3 karakter."`
  - `identityNumber`: string, regex `/^\d{16}$/`, pesan `"NIK harus 16 angka."`
  - `email`: string, `.email("Email tidak valid.")`
  - `gender`: enum `["Laki-laki", "Perempuan"]`
  - `qty`: `z.coerce.number().int().min(1, "Jumlah tiket minimal 1.")`
  - `paymentMethod`: enum `["qris", "va", "card"]`, default `qris`
  - `cardNumber`, `cardExpiry`, `cardCvv`: string opsional
  Gunakan `superRefine`: jika `paymentMethod === "card"`, `cardNumber` wajib `/^\d{16}$/`, `cardExpiry` wajib `/^(0[1-9]|1[0-2])\/\d{2}$/`, `cardCvv` wajib `/^\d{3,4}$/`. Pesan kartu memakai Bahasa Indonesia.

- [x] **Step 4: Buat `useCheckoutForm.ts`**
  Ekspor `useCheckoutForm()` yang mengembalikan `useForm<CheckoutSchema>({ resolver: zodResolver(checkoutSchema), defaultValues: { paymentMethod: "qris", qty: 1, gender: "Laki-laki" } })`.

- [x] **Step 5: Verifikasi Task 1**
  Jalankan `npm run lint`, lalu `$env:NODE_OPTIONS='--max-old-space-size=4096'; npx tsc -b`. Expected: tidak ada error baru di `src/`.

- [x] **Step 6: Commit Task 1**
  Centang semua step Task 1, lalu commit: `feat(checkout): add order lookup and checkout schema`.
  Commit: `4cfd0a9` — `feat(checkout): add order lookup and checkout schema`

---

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

- [x] **Step 1: Hapus file payment legacy**
  Hapus `src/features/payment/page/Payment.tsx`, `src/features/payment/schemas/paymentSchema.ts`, dan `src/features/payment/hooks/usePayment.ts`. Ketiganya tergantikan oleh `CheckoutPage`, `checkoutSchema`, dan `useCheckoutForm`.

- [x] **Step 2: Siapkan data checkout**
  Di `CheckoutPage`, baca `eventId` dari `useParams()` serta `categoryId` dan `qty` dari `useSearchParams()`. Jika salah satu tidak ada, kategori tidak ditemukan, atau `qty < 1`, tampilkan pesan Bahasa Indonesia dan tautan ke `/events`. Jangan lanjut render form.

- [x] **Step 3: Render layout sesuai Stitch**
  Bangun layout: tautan kembali ke detail acara, breadcrumb `"1. Pilih Tribun / 2. Data & Pembayaran / 3. E-Tiket QR"`, seksi `"Data Pemegang Tiket"`, seksi `"Metode Pembayaran"`, dan ringkasan order sticky. Pakai token `light-*`/`brand-*` dan komponen existing. Ringkasan menampilkan `event.title`, nama kategori, `qty`, dan total dari `category.price * qty`. Jangan tampilkan biaya layanan.

- [x] **Step 4: Sesuaikan `PaymentMethods`**
  Terima opsi `qris`, `va`, `card` dengan label `"QRIS Instan"`, `"Transfer Virtual Account"`, `"Kartu Debit / Kredit"`. Ganti kelas warna hard-coded dengan token Stitch. `value` bertipe `"qris" | "va" | "card"`. Opsi VA boleh menampilkan pilihan bank sebagai UI saja; nilainya tidak dikirim ke RPC.

- [x] **Step 5: Conditional card fields**
  Tampilkan field `cardNumber`, `cardExpiry`, `cardCvv` hanya saat `paymentMethod === "card"`. Field tersebut terhubung ke `register` dari `useCheckoutForm`. Pastikan submit dengan metode `qris`/`va` tidak diblokir oleh schema.

- [x] **Step 6: Alur submit**
  `onSubmit` memanggil `createOrder({ eventId, items: [{ categoryId, qty }], buyer: { fullName, email, identityNumber, gender } })`. Setelah order dibuat, panggil `completePayment({ orderId, method: paymentMethod === "card" ? "card" : "bank" })`. Jika berhasil, navigate ke `/orders/${orderId}/ticket`. Nonaktifkan tombol dan tampilkan spinner selama proses; tampilkan error RPC via `Alerts` atau inline tanpa `alert()`.

- [x] **Step 7: Verifikasi Manual Task 2**
  Jalankan `npm run lint`, `$env:NODE_OPTIONS='--max-old-space-size=4096'; npx tsc -b`, dan `npm run build`, lalu buka `npm run dev` dan kunjungi `/events/11111111-1111-4111-8111-111111111112/checkout?categoryId=<id>&qty=2` memakai kategori dari seed. Expected: verifikasi statis lolos tanpa error baru di `src/`; halaman tampil, pilih `card` tanpa isi kartu → validasi menolak; pilih QRIS → submit mengirim `method: "bank"`; error kuota tampil inline bila `qty` melebihi sisa.

- [x] **Step 8: Commit Task 2**
  Centang semua step Task 2, lalu commit: `feat(checkout): add combined checkout payment page`.
  Commit: `cbc9908` — `feat(checkout): add combined checkout payment page`

---

### Task 3: Halaman e-ticket dengan QR

**Files:**
- Create: `src/features/tickets/page/TicketPage.tsx`
- Delete: `src/features/tickets/component/Ticket.tsx`
- Modify: `package.json`
- Modify: `package-lock.json`

**Interfaces:**
- Consumes: `getOrderById(orderId)`, `getTicketByOrderId(orderId)`, `getEventById(eventId)`, `QRCode.toDataURL(text): Promise<string>` dari `qrcode`.
- Produces: `TicketPage` default export, dirender di `/orders/:orderId/ticket`.

- [x] **Step 1: Pasang dependency QR**
  Jalankan `npm install qrcode`, lalu `npm install -D @types/qrcode` karena paket `qrcode` tidak menyediakan deklarasi TypeScript. Pastikan hanya `package.json` dan `package-lock.json` yang berubah.

- [x] **Step 2: Muat data tiket**
  Di `TicketPage`, baca `orderId` dari `useParams()`. Panggil `getOrderById(orderId)` terlebih dahulu; jika `null`, tampilkan pesan `"Pesanan tidak ditemukan."` dan tautan ke `/events`. Setelah order ada, panggil `getTicketByOrderId(orderId)` dan `getEventById(order.eventId)`. Jika tiket `null`, tampilkan pesan `"E-ticket belum tersedia."`.

- [x] **Step 3: Render e-ticket**
  Tampilkan kartu tiket berisi judul acara, tanggal/waktu, venue, nama pembeli, kategori dan jumlah tiket dari `order.items`, nomor order, serta QR dari `await QRCode.toDataURL(ticket.qrCode)`. Sertakan tombol `"Cetak E-Ticket"` yang memanggil `window.print()`.

- [x] **Step 4: Verifikasi Manual Task 3**
  Jalankan `npm run lint`, `$env:NODE_OPTIONS='--max-old-space-size=4096'; npx tsc -b`, dan `npm run build`, lalu buka halaman tiket hasil checkout Task 2 dan refresh. Expected: verifikasi statis lolos tanpa error baru di `src/`; data tetap tampil dari DB dan QR tidak kosong.

- [x] **Step 5: Commit Task 3**
  Centang semua step Task 3, lalu commit: `feat(tickets): add e-ticket page with qr`.
  Commit: `188f2f0` — `feat(tickets): add e-ticket page with qr`

---

### Task 4: Route, CTA detail acara, dan cleanup

**Files:**
- Modify: `src/App.tsx`
- Modify: `src/features/events/page/EventDetailPage.tsx`

**Interfaces:**
- Consumes: `CheckoutPage`, `TicketPage`, state lokal `selectedCategory` dan `qty` di `EventDetailPage`.
- Produces: route aktif `/events/:eventId/checkout` dan `/orders/:orderId/ticket`; CTA detail acara mengarah ke checkout.

- [x] **Step 1: Daftarkan route**
  Di `src/App.tsx`, hapus import dan route legacy yang di-comment untuk `Ticket`, `RegisterForm`, dan `Payment`. Tambah import `CheckoutPage` dan `TicketPage`, lalu daftarkan `<Route path="/events/:eventId/checkout" element={<CheckoutPage />} />` dan `<Route path="/orders/:orderId/ticket" element={<TicketPage />} />`. Pastikan tag `<Route />` tidak dua dalam satu baris.

- [x] **Step 2: Arahkan CTA detail acara**
  Di `EventDetailPage`, ubah `onClick` tombol `"Lanjut ke Pembayaran"` menjadi `navigate(`/events/${eventId}/checkout?categoryId=${selectedCategory.id}&qty=${qty}`)`. Hapus state `isConfirmed`, setter, dan blok konfirmasi inline yang sudah tidak dipakai.

- [x] **Step 3: Verifikasi Task 4**
  Jalankan `npm run lint`, `$env:NODE_OPTIONS='--max-old-space-size=4096'; npx tsc -b`, dan `npm run build`. Expected: lolos tanpa error baru di `src/`. Klik CTA di detail acara lewat dev server; Expected: masuk ke halaman checkout dengan kategori dan qty terpilih.

- [x] **Step 4: Commit Task 4**
  Centang semua step Task 4, lalu commit: `feat(routing): wire checkout and ticket routes`.
  Commit: `6bcbf08` - `feat(routing): wire checkout and ticket routes`

---

### Task 5: Verifikasi akhir

**Files:** tidak ada file baru.

- [x] **Step 1: Jalankan verifikasi lengkap**
  Jalankan `npm run lint`, `$env:NODE_OPTIONS='--max-old-space-size=4096'; npx tsc -b`, dan `npm run build`. Expected: tsc dan build exit 0; lint hanya gagal pada 49 error pre-existing di `.agents/skills/**`.

- [x] **Step 2: Checklist manual**
  Pastikan: detail acara → checkout → bayar → tiket → refresh tiket berfungsi; QRIS/VA terkirim sebagai `bank`; kartu tanpa field ditolak; error kuota tampil inline; tidak ada `alert()`; tidak ada teks `...`; tombol submit disabled saat loading.

- [x] **Step 3: Commit jika ada perubahan kecil**
  Jika ada perubahan kecil dari verifikasi, commit terpisah dengan pesan Conventional Commit Bahasa Inggris. Jika tidak ada, tandai task selesai tanpa commit.

---

## Self-review

- Spec coverage: checkout gabungan, pembayaran simulasi, e-ticket QR, service `getOrderById`, mapping metode, cleanup file legacy, dan route tercakup.
- Type consistency: `OrderRecord`, `OrderItemRecord`, `CheckoutSchema`, dan `getOrderById` memakai nama yang sama di semua task.
- Review Focus: query invalid, kuota, kartu, mapping `bank`, dan refresh tiket masing-masing punya langkah verifikasi di task terkait.
- Proportion: plan berisi keputusan dan verifikasi, bukan transcript implementasi.
