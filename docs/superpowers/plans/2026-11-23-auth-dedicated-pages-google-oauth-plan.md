# Plan: Auth Dedicated Pages + Google OAuth

Branch: `feat/auth-dedicated-pages-google-oauth`  
Scope: migrasi auth modal ke halaman dedicated `/login` & `/signup` + tambah Google OAuth (email/password tetap). Redirect sukses ke `/matchs`. Frontend only (profil dari auth metadata). Forgot password & tabel `profiles` di luar scope.

## Status

Diperbarui 2026-12-12. Task 1, 2, dan 6–8 terkonfirmasi di kode (route auth, service,
`useSession`, `AuthCallbackPage`; `AuthModal`, `AuthContainer`, `useAuth` sudah dihapus).
Task 3–5 digantikan `2026-11-28-auth-login-signup-stitch-plan.md`: signup kini memakai
`phone` dan password 8–72 tanpa `confirmPassword`, redirect default `/events`.
Prasyarat Supabase Dashboard dan QA OAuth tetap tanggung jawab owner.

## Prasyarat (di luar kode)

- [ ] Enable Google provider di Supabase Dashboard.
- [ ] Tambah redirect URL: `http://localhost:5173/auth/callback` + URL produksi.
- [ ] Pastikan `.env.local` berisi `VITE_SUPABASE_URL` & `VITE_SUPABASE_PUBLISHABLE_KEY`.
- [x] (Opsional) Buat `.env.example`.

## Task 1 — Branch & fondasi

- [x] Buat branch `feat/auth-dedicated-pages-google-oauth` dari branch kerja saat ini.
- [x] Tambah route `/login`, `/signup`, `/auth/callback` di `src/App.tsx`.
- [x] Buat `src/hooks/useSession.ts` untuk cek sesi + `onAuthStateChange`.

## Task 2 — Service layer auth

- [x] Buat `src/features/auth/service/authService.ts`.
  - `getSession()`, `onAuthStateChange()`
  - `signInWithEmail(email, password)`
  - `signUpWithEmail(email, password, fullName)` dengan `options.data.full_name`
  - `signInWithGoogle()` → `signInWithOAuth({ provider: 'google', options: { redirectTo: \`${origin}/auth/callback\` } })`
  - `signOut()`
  - `mapAuthError(error, mode)` → pesan Indonesia.
- [x] Pastikan komponen tidak memanggil Supabase langsung.

## Task 3 — Schema & validasi

> Digantikan `2026-11-28-auth-login-signup-stitch-plan.md`; lihat catatan Status.

- [ ] Update `src/features/auth/schema/authSchemas.ts`:
  - alias `loginSchema` dari schema existing.
  - tambah `signupSchema`: `name` (huruf/spasi, wajib), `email` valid, `password` 6–20, `confirmPassword` sama dengan password.
- [ ] Export tipe `LoginSchema`, `SignupSchema`.

## Task 4 — Halaman Login

> Layout canvas lama digantikan plan Stitch; lihat catatan Status.

- [ ] Buat `src/features/auth/page/LoginPage.tsx`.
  - Layout per canvas: hero band gradient, card 440px, back button, footer.
  - Google button di atas form + divider "atau".
  - Form email/password dengan `react-hook-form` + `zodResolver(loginSchema)`.
  - Loading state: disable tombol + spinner; Google button state terpisah.
  - Error submit via `Alerts`; field error inline.
  - Jika sudah login → redirect `/matchs`.

## Task 5 — Halaman Signup

> Field konfirmasi kata sandi dihapus plan Stitch; lihat catatan Status.

- [ ] Buat `src/features/auth/page/SignupPage.tsx`.
  - Field: Nama, Email, Kata Sandi, Konfirmasi Kata Sandi.
  - Google button di atas form + divider "atau".
  - Form dengan `signupSchema`.
  - Signup email tanpa session → alert "Cek email untuk verifikasi akun."
  - Jika sudah login → redirect `/matchs`.

## Task 6 — Callback OAuth

- [x] Buat `src/features/auth/page/AuthCallbackPage.tsx`.
  - Tunggu `getSession()`; redirect ke `/matchs` jika sukses, `/login` jika gagal.
  - Tampilkan spinner saat menunggu.

## Task 7 — Navbar & Home

- [x] Update `src/components/Navbar.tsx`: tombol Masuk/Daftar navigate ke `/login` & `/signup`; hapus props callback.
- [x] Update `src/features/home/page/Home.tsx`: hapus `AuthModal` & `handleFormSubmit`; CTA yang butuh login navigate ke `/login`.
- [x] Gunakan `useSession` untuk state login.

## Task 8 — Cleanup

- [x] Hapus penggunaan `AuthModal` di `Home.tsx`.
- [x] Hapus `src/components/AuthModal.tsx` dan `src/features/auth/components/AuthContainer.tsx` jika tidak direferensikan.
- [x] (Opsional) Rapikan `useAuth.tsx` agar sesuai schema per halaman. — `useAuth.tsx` sudah tidak ada.

## Task 9 — Styling & aksesibilitas

> Token final mengikuti `DESIGN.md` versi Stitch; QA visual belum dijalankan.

- [ ] Terapkan token DESIGN.md: card radius 14, padding 32, gap 24, input height 44, radius 14.
- [ ] Pastikan label, aria, focus ring, dan kontras WCAG AA.
- [ ] Responsive mobile (320px–1440px).

## Task 10 — Verifikasi

> Gate belum lulus 2026-12-12: `npx tsc -b` dan `npm run lint` gagal di `src/features/admin/*`.
> QA OAuth manual tetap owner-side.

- [ ] Jalankan `npm run lint` (0 error).
- [ ] Jalankan `npm run build` (sukses).
- [ ] Manual QA:
  - [ ] Login email valid/invalid.
  - [ ] Signup valid/invalid (termasuk password mismatch).
  - [ ] Google OAuth round-trip ke `/matchs`.
  - [ ] Redirect saat sudah login mengakses `/login`/`/signup`.
  - [ ] Session persist setelah refresh.
  - [ ] Tidak ada error console.

## Di luar scope

- Forgot password / reset password.
- Tabel `profiles` / avatar.
- Logout UI.
- Admin dashboard.
