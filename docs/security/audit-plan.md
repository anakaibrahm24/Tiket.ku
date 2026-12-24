# Audit Plan & Implementation Roadmap — Security Remediation Tiket.ku_Fork_V.2

Dokumen ini berisi tahapan eksekusi remediasi keamanan berdasarkan `findings.md`. Ditargetkan untuk diimplementasikan oleh **Project Implementer**.

## Task Breakdown & Phasing

### Phase 1: Immediate Containment (Target: 2026-12-26)
*Owner: Worker / Project Implementer*

1. **[F1] Clean Credentials & Git History**
   - Pastikan `.env.local` tidak di-track.
   - Hapus `.env.local` dari git history repo.
   - Petunjuk untuk owner: Rotasi `VITE_SUPABASE_PUBLISHABLE_KEY` di Supabase Dashboard.
   - Skill: `surgical-patch`

2. **[F2] Remove External Scripts**
   - Edit `index.html`: hapus `<script src="http://localhost:8097"></script>` dan `<script src="http://192.168.8.106:8097"></script>`.
   - Tambahkan gate `import.meta.env.DEV` jika butuh dev tooling lokal.
   - Skill: `surgical-patch`

### Phase 2: Core Authorization & Logic Hardening (Target: 2026-12-27)
*Owner: Worker / Project Implementer*

3. **[F3] Server-Side Admin Authorization**
   - Tambahkan RLS policy / database function di Supabase untuk memastikan role admin dicek di sisi database (`auth.jwt()->>'role' = 'admin'`).
   - `isAdmin.ts` client hanya dipakai untuk tampilan UI (hide/show menu).
   - Skill: `supabase-postgres-best-practices`

4. **[F4] Webhook & Server-Validated Checkout**
   - Hapus timer 5 detik di `CheckoutPage.tsx`.
   - Ubah `complete_payment` agar payment status diperbarui oleh server (Webhook / Supabase Edge Function).
   - Pastikan RLS mencegah user mengubah status `paid` milik order orang lain.
   - Skill: `supabase` / `surgical-patch`

5. **[F5] Unguessable QR Ticket Tokens**
   - Tambahkan kolom `qr_token` (UUIDv4 / random bytes) di tabel ticket DB via migrasi Supabase.
   - Perbarui `TicketPage.tsx` untuk memakai `qr_token` (bukan `orderId|ticketId`).
   - Skill: `supabase` / `surgical-patch`

### Phase 3: Defense-in-Depth & Testing (Target: 2026-12-28)
*Owner: Worker / Project Implementer*

6. **[F6] Sanitize Admin Error Messages**
   - Update `errorMapper.ts` untuk mengembalikan pesan ramah pengguna dan tidak membocorkan detail query/DB.

7. **[F7] Content Security Policy (CSP)**
   - Tambahkan `<meta http-equiv="Content-Security-Policy" ...>` di `index.html`.

8. **[F8] Auth Return Validation & Dashboard Note**
   - Dokumentasikan verifikasi Supabase Auth redirect allow-list.

9. **[F9] Security Test Suite**
   - Tambahkan automated tests (Vitest) untuk menguji RLS rejection, admin authorization, unguessable QR token, dan validasi payment ownership.

10. **[F10 & F12] Enum Consolidation & Dependency Cleanup**
    - Consolidation enum payment method.
    - Run `npm audit` dan bersihkan dependency tak terpakai (`json-server`).

---

## Technical Specifications & Rules for Implementation

1. **Setiap fix harus diverifikasi:** Jalankan test/build sebelum commit.
2. **Jangan ubah scope:** Hanya kerjakan apa yang tertera di plan ini.
3. **Komunikasi:** Update status per task di `remediation-tracker.md`.
