# Protected Flow Hardening Design

**Tanggal:** 5 Desember 2026
**Branch:** `fix/protected-flow-hardening`
**Status:** Menunggu persetujuan

## Tujuan

Memperbaiki kontinuitas alur pengguna yang sudah login maupun yang baru login:

1. Setelah login Google, pengguna kembali ke halaman tujuan semula, termasuk path dan query.
2. Navigasi utama tetap dapat diakses di viewport mobile.
3. Halaman detail acara, checkout, dan e-ticket memakai Navbar yang konsisten dengan status sesi.
4. E-ticket dapat dicetak tanpa navbar, tombol aksi, atau background aplikasi.

Test harness (Vitest/RTL) tidak termasuk desain ini; dikerjakan terpisah di progress C.

## Non-Goals

- Mengubah alur pembayaran, order, tiket, atau RPC Supabase.
- Menambah provider autentikasi baru.
- Menambah dependency baru.
- Menambah route baru.
- Mengubah desain visual di luar kebutuhan mobile nav dan print.
- Test otomatis; masuk progress terpisah `test/vitest-smoke`.

## Constraints

- Ikuti `AGENTS.md`: TypeScript strict, alias `@/*`, teks UI Bahasa Indonesia, tanpa `any`.
- Jangan memakai service role key atau memanggil Supabase langsung dari komponen.
- Return path hanya boleh path internal; jangan pernah navigasi ke URL eksternal dari parameter/state.
- Perilaku login email yang sudah ada tidak boleh berubah.
- Tombol placeholder `Tentang` dan `Bantuan` tetap disabled.
- Verifikasi wajib: `npm run lint`, `npm run build`, `npx tsc -b` dengan heap 4096 MB.

## Pendekatan

### 1. Return path setelah Google OAuth

**Pilihan yang dipertimbangkan:**

- **Query param `next` pada `redirectTo`** — eksplisit dan mudah di-debug, tetapi menambah ketergantungan pada konfigurasi Redirect URLs Supabase dan encoding path/query berlapis. Ditolak untuk scope ini.
- **`localStorage`** — bertahan terlalu lama dan bisa dipakai ulang oleh login berikutnya. Ditolak.
- **`sessionStorage`** — hanya untuk tab yang sama, cukup untuk redirect OAuth, dan tidak butuh perubahan konfigurasi Supabase. **Dipilih.**

**Keputusan:**

- Tambah helper `src/features/auth/service/authReturn.ts`:
  - `rememberAuthReturn(path: string): void`
  - `readAuthReturn(): string | null`
  - `clearAuthReturn(): void`
  - `safeAuthReturn(path: string | null | undefined): string`
- Key `sessionStorage`: `tiketku:auth-return`.
- `safeAuthReturn` hanya menerima path internal:
  - diawali `/`
  - tidak diawali `//`
  - tidak mengandung backslash di awal path
  - fallback `/events`
- `LoginPage` dan `SignupPage` memanggil `rememberAuthReturn(from)` tepat sebelum `signInWithGoogle()`. Login email tetap memakai `location.state.from` seperti sekarang.
- `AuthCallbackPage`:
  - baca return path dari `sessionStorage` lebih dulu, lalu `location.state.from`, lalu `/events`;
  - validasi dengan `safeAuthReturn`;
  - jika sesi berhasil dibuat, navigasi ke path tersebut lalu `clearAuthReturn()`;
  - jika gagal, navigasi ke `/login` dan biarkan return path tersimpan untuk percobaan berikutnya.
- Return path yang tidak valid tidak pernah dipakai untuk `navigate`.

### 2. Navigasi mobile

**Pilihan yang dipertimbangkan:**

- **Reuse `Drawer`** — konsisten dengan komponen yang ada, tetapi drawer full-height untuk tiga link navigasi terasa berat dan menambah state overlay/focus trap. Ditolak.
- **Panel disclosure inline di bawah Navbar** — satu state boolean, tanpa dependency, tanpa overlay, dan cukup untuk tiga link. **Dipilih.**
- **Bottom sheet** — perubahan visual lebih besar dan tidak sepadan untuk scope ini. Ditolak.

**Keputusan:**

- `Navbar` menambah tombol hamburger yang hanya tampil di bawah breakpoint `md`.
- Tombol memakai `aria-label="Buka menu navigasi"`, `aria-expanded`, dan `aria-controls`.
- Panel menu tampil sebagai dropdown absolute di bawah Navbar, berisi:
  - `Jadwal` aktif menuju `/events`;
  - `Tentang` disabled;
  - `Bantuan` disabled.
- Menu tertutup saat link diklik, saat tombol ditutup, dan saat `Escape`.
- Kontrol autentikasi di sisi kanan tidak diduplikasi di panel.
- Navbar root dan panel memakai `print:hidden`.

### 3. Navbar di halaman alur terlindungi

**Keputusan:**

- Perluas `useSession` dengan `displayName` turunan dari `user_metadata.full_name`, lalu `email`, lalu `"Pengguna"`. Ini menghindari pengulangan logika nama di beberapa halaman.
- Pasang `Navbar` di:
  - `EventDetailPage`
  - `CheckoutPage`
  - `TicketPage`
- Semua halaman memakai `user={isLoggedIn}`, `userName={displayName}`, dan `userEmail={session?.user.email}`.
- Halaman yang sedang loading tetap menampilkan Navbar bila memungkinkan; overlay loading tetap menutup viewport.
- `EventDetailPage` tetap menampilkan tombol kembali dan breadcrumb yang sudah ada.
- `CheckoutPage` tetap mempertahankan tombol kembali dan indikator tahapan.
- `TicketPage` tetap mempertahankan tombol kembali dan tombol cetak.

### 4. Print e-ticket

**Pilihan yang dipertimbangkan:**

- **Global `@media print` yang menyembunyikan elemen berdasarkan class** — perlu penamaan class baru dan selector global.
- **Tailwind `print:` utility langsung pada elemen** — perubahan terlokalisasi, mudah dibaca, dan mengikuti styling utility-first project. **Dipilih.**
- **Halaman print terpisah** — route dan layout baru, berlebihan untuk MVP. Ditolak.

**Keputusan:**

- `Navbar` root memakai `print:hidden`, sehingga semua halaman otomatis tidak mencetak navigasi.
- `TicketPage`:
  - link kembali, header halaman, dan tombol cetak memakai `print:hidden`;
  - `main` memakai `print:bg-white print:px-0 print:py-0`;
  - kartu tiket memakai `print:max-w-none print:border-0 print:p-0 print:shadow-none`;
  - QR dan data tiket tetap terlihat.
- Tambah aturan `@page { margin: 12mm; }` di `src/app.css` agar hasil cetak tidak menempel ke tepi kertas.

## Acceptance Criteria

1. Guest membuka `/events/:eventId/checkout?categoryId=...&qty=2`, diarahkan ke `/login`, memilih Google, lalu mendarat kembali persis di URL checkout tersebut.
2. Guest membuka `/orders/:orderId/ticket`, login Google, lalu mendarat kembali di halaman tiket.
3. Return path berbahaya seperti `https://contoh.com`, `//contoh.com`, atau `javascript:...` jatuh ke `/events`.
4. Login email tetap kembali ke `location.state.from` seperti sebelumnya.
5. Di viewport 320–767 px, tombol menu tampil; menu membuka link `Jadwal`; `Tentang` dan `Bantuan` tetap disabled; `Escape` menutup menu.
6. `EventDetailPage`, `CheckoutPage`, dan `TicketPage` menampilkan Navbar dengan nama/email pengguna; logout dari halaman tersebut kembali ke `/`.
7. Print preview e-ticket hanya menampilkan konten tiket: tanpa navbar, link kembali, tombol cetak, atau background aplikasi.
8. `npm run lint`, `npm run build`, dan `npx tsc -b` lulus (kecuali error pre-existing `.agents/skills/**`).

## Risiko

- `sessionStorage` bisa diblokir browser; helper harus menelan error dan fallback ke `/events`.
- Redirect Google bisa kembali tanpa sesi bila konfigurasi Supabase salah; callback tetap mengarah ke `/login`.
- Panel mobile absolute bisa bertabrakan dengan dropdown profil; panel ditutup saat navigasi dan berada di bawah kontrol kanan.
- Print rendering berbeda antar browser; verifikasi manual di Chrome/Edge minimal.

## File yang Disentuh

- `src/features/auth/service/authReturn.ts` (baru)
- `src/features/auth/page/LoginPage.tsx`
- `src/features/auth/page/SignupPage.tsx`
- `src/features/auth/page/AuthCallbackPage.tsx`
- `src/hooks/useSession.ts`
- `src/components/Navbar.tsx`
- `src/features/events/page/EventDetailPage.tsx`
- `src/features/checkout/page/CheckoutPage.tsx`
- `src/features/tickets/page/TicketPage.tsx`
- `src/app.css`

## Verifikasi Manual

- Guest checkout → login Google → kembali ke checkout dengan query utuh.
- Guest ticket → login Google → kembali ke tiket.
- Login email dari checkout tetap kembali ke checkout.
- Buka `/login` langsung, login Google → `/events`.
- Mobile 375 px: menu, link Jadwal, Escape, tombol disabled.
- Desktop: Navbar tetap seperti sekarang.
- Print preview halaman tiket.
