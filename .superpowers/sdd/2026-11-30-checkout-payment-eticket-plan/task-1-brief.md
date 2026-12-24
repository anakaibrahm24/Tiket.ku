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

- [ ] **Step 1: Buat tipe order**
  Buat `src/features/orders/types/order.types.ts` berisi `OrderItemRecord` dan `OrderRecord` persis seperti pada Interfaces. `items` dibaca dari kolom jsonb `orders.items` yang ditulis RPC dengan kunci `categoryId`, `categoryName`, `qty`, `price`.

- [ ] **Step 2: Tambah `getOrderById` ke `orderService.ts`**
  Query `.from("orders").select("id, event_id, buyer_name, buyer_email, identity_number, gender, items, total_amount, status, payment_method, created_at").eq("id", orderId).single()`. Kembalikan `null` untuk kode `PGRST116`, lempar error lain, dan petakan snake_case ke `OrderRecord`. Jangan memanggil RPC atau menulis data.

- [ ] **Step 3: Buat `checkoutSchema.ts`**
  Ekspor `checkoutSchema` dan `CheckoutSchema` dengan field:
  - `fullName`: string, minimal 3 karakter, pesan `"Nama lengkap minimal 3 karakter."`
  - `identityNumber`: string, regex `/^\d{16}$/`, pesan `"NIK harus 16 angka."`
  - `email`: string, `.email("Email tidak valid.")`
  - `gender`: enum `["Laki-laki", "Perempuan"]`
  - `qty`: `z.coerce.number().int().min(1, "Jumlah tiket minimal 1.")`
  - `paymentMethod`: enum `["qris", "va", "card"]`, default `qris`
  - `cardNumber`, `cardExpiry`, `cardCvv`: string opsional
  Gunakan `superRefine`: jika `paymentMethod === "card"`, `cardNumber` wajib `/^\d{16}$/`, `cardExpiry` wajib `/^(0[1-9]|1[0-2])\/\d{2}$/`, `cardCvv` wajib `/^\d{3,4}$/`. Pesan kartu memakai Bahasa Indonesia.

- [ ] **Step 4: Buat `useCheckoutForm.ts`**
  Ekspor `useCheckoutForm()` yang mengembalikan `useForm<CheckoutSchema>({ resolver: zodResolver(checkoutSchema), defaultValues: { paymentMethod: "qris", qty: 1, gender: "Laki-laki" } })`.

- [ ] **Step 5: Verifikasi Task 1**
  Jalankan `npm run lint`, lalu `$env:NODE_OPTIONS='--max-old-space-size=4096'; npx tsc -b`. Expected: tidak ada error baru di `src/`.

- [ ] **Step 6: Commit Task 1**
  Centang semua step Task 1, lalu commit: `feat(checkout): add order lookup and checkout schema`.
  Commit: `(pending)`

---

