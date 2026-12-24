### Task 5: Verifikasi akhir

**Files:** tidak ada file baru.

- [ ] **Step 1: Jalankan verifikasi lengkap**
  Jalankan `npm run lint`, `$env:NODE_OPTIONS='--max-old-space-size=4096'; npx tsc -b`, dan `npm run build`. Expected: tsc dan build exit 0; lint hanya gagal pada 49 error pre-existing di `.agents/skills/**`.

- [ ] **Step 2: Checklist manual**
  Pastikan: detail acara → checkout → bayar → tiket → refresh tiket berfungsi; QRIS/VA terkirim sebagai `bank`; kartu tanpa field ditolak; error kuota tampil inline; tidak ada `alert()`; tidak ada teks `...`; tombol submit disabled saat loading.

- [ ] **Step 3: Commit jika ada perubahan kecil**
  Jika ada perubahan kecil dari verifikasi, commit terpisah dengan pesan Conventional Commit Bahasa Inggris. Jika tidak ada, tandai task selesai tanpa commit.

---

## Self-review

- Spec coverage: checkout gabungan, pembayaran simulasi, e-ticket QR, service `getOrderById`, mapping metode, cleanup file legacy, dan route tercakup.
- Type consistency: `OrderRecord`, `OrderItemRecord`, `CheckoutSchema`, dan `getOrderById` memakai nama yang sama di semua task.
- Review Focus: query invalid, kuota, kartu, mapping `bank`, dan refresh tiket masing-masing punya langkah verifikasi di task terkait.
- Proportion: plan berisi keputusan dan verifikasi, bukan transcript implementasi.
