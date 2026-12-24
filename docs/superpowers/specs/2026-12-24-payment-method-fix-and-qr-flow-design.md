# Spesifikasi: Perbaikan Metode Pembayaran di Riwayat + Alur Bayar QR Dummy

Branch: `feat/payment-qr-flow`
Tanggal: 2026-12-24
Status: Menunggu persetujuan pemilik

## Intent

1. Riwayat pemesanan harus menampilkan metode pembayaran yang sama persis dengan yang dipilih user di checkout (QRIS, VA, atau Kartu) — saat ini QRIS dan VA keduanya tersimpan dan ditampilkan sebagai "Transfer Bank".
2. Setelah user klik tombol "Bayar", tampilkan konfirmasi visual yang sesuai metode (QR dummy untuk QRIS, nomor VA untuk VA, kartu masked untuk Kartu), tunggu beberapa detik, lalu tampilkan "Pembayaran berhasil" sebelum e-tiket diterbitkan.

Untuk scope testing, QR adalah generate dummy (tidak ada gateway nyata), dan "beberapa detik" adalah simulasi client-side.

## Why (mengapa ini penting)

User melaporkan bahwa di detail tiket di riwayat pemesanan, metode yang ditampil­kan tidak sesuai dengan yang dipilih saat checkout. Padahal UI menawarkan 3 metode (QRIS, VA, Card), DB dan tipe TypeScript hanya menerima 2 nilai (`card`, `bank`), sehingga QRIS dan VA dilumpat ke `"bank"` saat `completePayment` dipanggil. Selain itu, alur setelah klik "Bayar" terlalu cepat (langsung `createOrder` → `completePayment` → navigate), tanpa konfirmasi visual yang membuat pembayaran terasa nyata bagi user testing.

## Goals

1. Migrasi DB memperpanjang check constraint `payment_method` agar menerima `qris`, `va`, `card` selain `bank` (untuk data lama).
2. `paymentMethod` yang dipilih di checkout dikirim ke RPC `complete_payment` dengan nilai asli (`qris` / `va` / `card`), bukan dipaksa menjadi `card` atau `bank`.
3. Label metode di riwayat pemesanan (`OrderDetailDialog`) mencakup `qris` → "QRIS", `va` → "Transfer Bank (VA)", `card` → "Kartu Debit/Kredit", `bank` → "Transfer Bank" (untuk order lama).
4. Saat klik "Bayar" pada checkout: form terkunci, panel konfirmasi menurut metode muncul (QR dummy / VA dummy / konfirmasi kartu), hitung mundur 5 detik, lalu panel "Pembayaran berhasil!" + tombol "Lihat E-Tiket".
5. Klik "Lihat E-Tiket" memanggil `completePayment` → e-ticket diterbitkan → navigate ke `/orders/:orderId/ticket`.
6. Untuk VA dan Card: panel tunggu serupa ("Menunggu konfirmasi...") 5 detik, lalu sukses.
7. Semua verifikasi (`lint`, `tsc`, `build`, `vitest`) lulus; skenario manual lulus.

## Non-Goals

- Gateway pembayaran nyata (Midtrans/Xendit/dll) dan verifikasi QR server-side.
- Simpan nomor VA / kartu asli ke DB; mereka hanya dummy client-side untuk testing.
- Pembatalan order `pending` dari UI user, hold timer, biaya layanan, notifikasi email/WhatsApp.
- Perubahan skema di luar `payment_method` (tidak ada kolom baru).
- Backfill data order lama (`bank` tetap tampil "Transfer Bank" — tidak perlu diubah).

## Constraints

- React 19, Vite 6, TypeScript 5.7 strict (`noUnusedLocals`, `noUnusedParameters`).
- Tailwind CSS 4 + token `DESIGN.md` / Stitch (`light-*`, `brand-*`); teks UI Bahasa Indonesia.
- Akses data hanya lewat module service; Supabase tidak dipanggil langsung dari komponen.
- Form tetap React Hook Form + Zod (`zodResolver`).
- `qrcode` sudah ada di `package.json` (tidak perlu install baru).
- Migration baru dalam 1 file SQL di `supabase/migrations/`; agen TIDAK menjalankan SQL live (owner menjalankan).
- Branch aktif `fix/ui-ux-tokens-a11y` tidak disentuh; work ini di branch baru `feat/payment-qr-flow`.
- Satu commit per task yang lulus lint, `tsc -b`, dan build (Conventional Commits Bahasa Inggris).

## Approaches

| Opsi | Deskripsi | Trade-off | Keputusan |
|------|-----------|-----------|-----------|
| **A. State machine di `CheckoutPage` (inline panel)** | Panel konfirmasi menggantikan tombol bayar di dalam halaman yang sama. QR dummy via `qrcode`. Tidak ada route baru. | Diff terpendek, memanfaatkan komponen dan service yang sudah ada. Satu halaman menampung state tambahan (`idle` / `paying` / `success`). | **Dipilih** |
| B. Halaman pembayaran terpisah (`/orders/:orderId/pay`) | Route baru untuk QR/tunggu/sukses, lalu navigate ke e-ticket. | Lebih rapi struktur, tapi lebih banyak kerja dan state harus dipindah antar route. Berlebihan untuk scope testing. | Ditolak |
| C. `completePayment` otomatis saat submit | Tidak ada panel tunggu, langsung `createOrder` → `completePayment` → e-tiket. | Tidak memenuhi kebutuhan user (konfirmasi visual QR + tunggu beberapa detik). | Ditolak |

## Desain (bagian yang diputuskan)

### 1. Migrasi DB — `supabase/migrations/0002_payment_method_qr_va.sql`

```sql
alter table public.orders
  drop constraint orders_payment_method_check,
  add constraint orders_payment_method_check
  check (payment_method is null or payment_method in ('qris', 'va', 'card', 'bank'));
```

- `bank` tetap ada agar order lama tidak gagal validasi; tidak perlu backfill.
- File migration baru (tidak mengedit `0001_init.sql` yang sudah ada).
- Owner menjalankan migrasi di SQL Editor; agen tidak mengeksekusi SQL live.

### 2. Tipe TypeScript — `src/features/orders/types/order.types.ts`

```ts
export type OrderRecord = {
  ...
  paymentMethod: "qris" | "va" | "card" | "bank" | null;
  ...
};
```

### 3. Service — `src/features/orders/service/orderService.ts`

- `CompletePaymentInput.method` diperluas: `("qris" | "va" | "card" | "bank")`.
- `completePayment` melewatkan nilai asli ke RPC `p_payment_method` (tidak ada mapping `card`/`bank` lagi).
- `getOrderById` dan `getOrders` sudah ada, tidak diubah.

### 4. Checkout — `src/features/checkout/page/CheckoutPage.tsx`

- Hapus baris `method: values.paymentMethod === "card" ? "card" : "bank"` → ganti dengan `method: values.paymentMethod`.
- Tambah state machine `paymentStatus: "idle" | "paying" | "success" | "error"`.
- Saat submit berhasil:
  - `createOrder` → `paymentStatus = "paying"`, form terkunci, panel konfirmasi muncul.
  - Hitung mundur 5 detik → `paymentStatus = "success"` → tampil "Pembayaran berhasil!" + tombol "Lihat E-Tiket".
- Klik "Lihat E-Tiket" → `completePayment({ orderId, method })` → sukses → navigate `/orders/:orderId/ticket`.
- Jika `completePayment` gagal → `paymentStatus = "error"`, tampil error + tombol "Coba lagi" (kembali ke `paying`).

Panel konfirmasi menurut metode:
- `qris`: QR dummy via `qrcode.react` (encode `https://tiket.ku/pay/{orderId}`), teks "Pindai QR untuk membayar", nominal.
- `va`: "Menunggu konfirmasi Transfer Bank VA", nomor VA dummy, pilihan bank tetap ditampilkan.
- `card`: "Menunggu konfirmasi Kartu Debit/Kredit", nomor kartu masked.

### 5. Riwayat pemesanan — `src/features/orders/components/OrderDetailDialog.tsx`

- `paymentLabels` diperluas:
  ```ts
  const paymentLabels: Record<OrderRecord["paymentMethod"], string> = {
    qris: "QRIS",
    va: "Transfer Bank (VA)",
    card: "Kartu Debit / Kredit",
    bank: "Transfer Bank",
    null: "Belum dipilih",
  };
  ```
- `paymentMethod: null` ditangani (tidak error TypeScript).

### 6. Verifikasi (vitest, TDD)

- Unit test state machine di `CheckoutPage`: idle → paying → success, timer 5 detik, form terkunci saat `paying`.
- Unit test `paymentLabels`: semua nilai `paymentMethod` termasuk `null`.
- Test migrasi: skrip verifikasi SQL (pola yang sudah ada di `0001_init.sql`, tidak dijalankan oleh agen).

## Yang Diserahkan ke Pembuat Rencana (worker)

- Task per file: migration → type → service → CheckoutPage → OrderDetailDialog → test → verifikasi akhir.
- Urutan: migration & type dulu, baru service dan komponen.
- Satu commit per task yang lulus lint, `tsc -b`, dan build.
- Validasi manual via dev server: pilih QRIS → klik Bayar → QR muncul → 5 detik → sukses → e-tiket → di riwayat tampil "QRIS"; VA dan card analog.

---

Keputusan yang saya ambil sendiri (bukan setuju-menolak Anda): 5 detik tunggu, screen sukses dengan tombol "Lihat E-Tiket" (bukan langsung redirect), branch dari `main`, dan tidak mengubah order lama (`bank`).

Mohon konfirmasi: **setuju dengan design ini?** Setelah disetujui, saya tulis plan implementasi dengan skill `writing-plans` dan beri tahu worker untuk mulai.
