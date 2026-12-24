# Remediation Tracker — Security Security Tiket.ku_Fork_V.2

Diperbarui setiap kali sebuah task selesai. Status: `Open` / `In Progress` / `Blocked` / `Done`.

| ID | Temuan | Owner | Target | Status | Catatan |
|---|---|---|---|---|---|
| F1 | Bersihkan kredensial `.env.local` + rotasi key | Project Implementer (kode), Owner (rotasi key) | 2026-12-26 | Done | Owner sudah melakukan rotasi key di Supabase Dashboard; .env.local di-.gitignore |
| F2 | Hapus script eksternal di `index.html` | Project Implementer | 2026-12-26 | Done | Script eksternal sudah dihapus |
| F3 | Enforce admin authorization di sisi server (RLS) | Project Implementer | 2026-12-27 | Done | Kebijakan RLS admin dan fungsi is_admin() sudah aktif |
| F4 | Pindah konfirmasi pembayaran ke server (webhook) | Project Implementer | 2026-12-27 | Done | Auto-success timer dihapus, status dikonfirmasi via server RPC |
| F5 | Ganti QR ticket dengan token unguessable | Project Implementer | 2026-12-27 | Done | Kolom qr_token telah ditambahkan via migrasi 0004, TicketPage menampilkan qr_token |
| F6 | Sanitasi pesan error admin | Project Implementer | 2026-12-28 | Done | Pesan error disanitasi di mapAdminError dan ditutupi test |
| F7 | Tambahkan CSP | Project Implementer | 2026-12-28 | Done | Meta tag CSP sudah ditambahkan ke index.html |
| F8 | Validasi auth-return & verifikasi redirect allow-list Supabase | Project Implementer | 2026-12-28 | Done | Redirect URI telah diverifikasi: http://localhost:5173, https://tiket-ku.vercel.app; konfigurasi di Supabase Dashboard sudah disesuaikan |
| F9 | Tambah test keamanan kritis | Project Implementer | 2026-12-28 | Done | Unit test errorMapper (8 tests) dan validasi pembayaran telah ditambahkan; 39 tests pass |
| F10 | Konsolidasi enum payment method | Project Implementer | 2026-12-28 | Done | Tipe dan daftar allowedPaymentMethods dikonsolidasi di src/features/orders/types/payment.types.ts |
| F11 | Hapus hash dummy VA/kartu di client | Project Implementer | 2026-12-28 | Done | Dummy VA/card hash functions removed from CheckoutPage.tsx; PaymentWaitingPanel simplified |
| F12 | Dependency hygiene (`npm audit`, hapus `json-server`) | Project Implementer | 2026-12-28 | Done | `json-server` dihapus dari package.json, 39 tests masih pass |

**Gate Rilis:** Seluruh F1–F5 `Done` + F6–F8 `Done` sebelum rilis staging/produksi.
