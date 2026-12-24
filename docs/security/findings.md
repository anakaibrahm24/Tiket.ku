# Findings — Security Audit Tiket.ku_Fork_V.2

Audit read-only oleh Security Auditor, diverifikasi Planning Manager terhadap file aktual (2026-12-25).
Verdict: **FAIL** — must-fix 1–5 wajib selesai sebelum rilis.

## Must Fix

### F1. Committed credentials in .env.local (configuration security)
- **Bukti:** `.env.local` berisi `VITE_SUPABASE_URL` dan `VITE_SUPABASE_PUBLISHABLE_KEY`, dan file ini ter-commit ke git (gitignore ada pola `*.local` tapi file sudah masuk history).
- **Risiko:** Siapa pun yang punya repo bisa memakai URL + publishable key.
- **Remediation:** pastikan `.env.local` di-.gitignore (`*.local` sudah ada — verifikasi tak ada lagi track), hapus dari git history (`git filter-repo`/BFG + force push), rotasi publishable key di Supabase dashboard, **jangan pernah reproduksi nilai key di mana pun** (termasuk di docs ini).
- **Acceptance:** `git log --all -- .env.local` kosong setelah history rewrite; key baru sudah dirotasi; build dev pakai env baru.

### F2. External uncontrolled scripts in index.html (XSS / supply chain)
- **Bukti:** `index.html` memuat `<script src="http://localhost:8097"></script>` dan `<script src="http://192.168.8.106:8097"></script>` — alamat dev tooling yang tak terkontrol, dan `http://` (mixed content di produksi).
- **Remediation:** hapus kedua tag script itu; jika tooling dev benar-benar perlu, gate di balik env flag (mis. `import.meta.env.DEV && VITE_DEV_TOOL_URL`) dan jangan pernah ship ke build produksi.
- **Acceptance:** tidak ada tag `<script>` ke URL eksternal apa pun di `index.html` hasil build produksi; grep `8097` pada `dist/` kosong.

### F3. Admin authorization client-side only (authorization)
- **Bukti:** `src/features/admin/auth/isAdmin.ts` hanya cek `user.app_metadata.role === "admin"` di client; `src/features/admin/components/RequireAdmin.tsx` hanya redirect UI. Tidak ada enforcement server-side.
- **Remediation:** untuk setiap aksi admin, enforcement di server: RLS policy di Supabase / security definer function yang me-recheck `auth.jwt()->>'role'` (atau `app_metadata`) untuk semua write ke tabel admin. `isAdmin` client jadi sekadar UI hint.
- **Acceptance:** query write admin via API langsung (bukan UI) dengan user non-admin ditolak RLS; test yang membuktikan rejection ini ada.

### F4. Checkout auto-confirms payment via client-side 5-second timer (payment / business logic)
- **Bukti:** `src/features/checkout/page/CheckoutPage.tsx` mengonfirmasi pembayaran sendiri lewat timer 5 detik dan menetapkan status "paid" dari sisi client.
- **Remediation:** konfirmasi pembayaran pindah ke server-trusted source (webhook provider / Supabase Edge Function yang diverifikasi); hapus auto-success dan status paid yang ditentukan client. Client hanya menampilkan status dari server.
- **Acceptance:** tanpa webhook/konfirmasi server, order tidak pernah jadi `paid` apa pun yang dilakukan client; test service menolak `complete_payment` untuk order milik user lain.

### F5. Predictable e-ticket QR code = orderId|ticketId (data security)
- **Bukti:** `src/features/tickets/page/TicketPage.tsx` membuat QR dari `orderId|ticketId` — bisa ditebak/enumerasi, jadi setara bearer token.
- **Remediation:** buat random token unguessable (mis. `crypto.getRandomValues` / UUIDv4 di sisi server saat ticket dibuat), simpan di kolom DB, QR memuat token itu; validasi token saat scan. Jangan expose `orderId|ticketId` sebagai token.
- **Acceptance:** token tidak derivable dari orderId/ticketId (test: token acak, entropy ≥ 128 bit); scan ticket dengan token hasil prediksi `orderId|ticketId` ditolak.

## Should Fix

### F6. Raw error messages leak internals
- **Bukti:** `src/features/admin/service/errorMapper.ts` membalikan `err.message` mentah dari Supabase ke UI.
- **Remediation:** kembalikan pesan generik ke client; detail lengkap hanya di-log server-side.
- **Acceptance:** UI tidak pernah menampilkan message backend mentah; log server memuat detail.

### F7. No Content Security Policy
- **Bukti:** `index.html` tanpa CSP.
- **Remediation:** tambah CSP ketat: scripts/styles hanya `self` (+ origin terpercaya yang memang dipakai, mis. Supabase client & fonts yang diizinkan).
- **Acceptance:** header/meta CSP aktif di build produksi; inline & script dari origin tak dikenal diblok (verifikasi di browser).

### F8. Session-based auth-return path client-enforced only
- **Bukti:** `src/features/auth/service/authReturn.ts` memvalidasi path return di sessionStorage (client) — mencegah open redirect di UI, tapi bukan enforcement.
- **Remediation:** pastikan Supabase Auth redirect allow-list di dashboard diset (situs sendiri saja), sehingga open redirect ditolak di sisi auth provider, bukan hanya UI.
- **Acceptance:** dokumentasi setting dashboard ada di `docs/security/`; redirect ke origin lain ditolak Supabase.

## Nice to Have

### F9. Security-critical logic lacks tests
- Tambah test: RLS bypass ditolak; `complete_payment` menolak order tak milik `auth.uid()`; QR token unguessable; admin authorization ditegakkan server.
- **Acceptance:** keempat test berjalan di CI dan gagal kalau regresi terjadi.

### F10. Duplicate payment-method enum
- Enum checkout payment method terduplikasi di checkout schema, `orderService`, dan constraint DB.
- **Remediation:** definisikan `CheckoutPaymentMethod` sekali (satu modul bersama), import ke semua; constraint DB tetap otoritas final.
- **Acceptance:** satu sumber enum di TS; grep menunjukkan import dari modul itu di semua tempat.

### F11. Weak dummy hash for VA/card generation
- Jangan pernah kumpulkan nomor kartu sungguhan di client; serahkan pembayaran riil ke provider PCI-compliant via integrasi server-side.
- **Acceptance:** tidak ada input/card number yang di-hash atau disimpan di client.

### F12. Dependency hygiene
- `npm audit` di CI; hapus `json-server` jika tak terpakai; pin version.
- **Acceptance:** `npm audit --audit-level=high` bersih; `json-server` tidak ada di `package.json`.

## Not Checked (out of scope read-only audit — tindak lanjuti manual)
- Setting dashboard Supabase: Auth rate limits, redirect allow-list, JWT secret, status live RLS.
- Apakah credential yang terekspos (F1) sudah disalahgunakan (cek logs akses).
- `dist/`, `node_modules/`, dan migration berikutnya.
- Audit tidak menjalankan build/lint/typecheck/test.
