# Protected Flow Hardening Implementation Plan

> **Untuk pekerja agen:** WAJIB gunakan sub-skill superpowers:subagent-driven-development (disarankan) atau superpowers:executing-plans untuk mengerjakan plan ini task-per-task. Langkah memakai sintaks checkbox (`- [ ]`) untuk tracking.

**Goal:** Mengembalikan pengguna ke halaman tujuan setelah login Google, menyediakan navigasi mobile, menyamakan Navbar di alur terlindungi, dan merapikan cetak e-ticket.

**Architecture:** Simpan return path OAuth di `sessionStorage` lewat helper kecil yang memvalidasi path internal. Tambah panel navigasi mobile di `Navbar`, perluas `useSession` dengan `displayName`, lalu pasang Navbar di halaman detail/checkout/tiket. Print memakai utility `print:` dan satu aturan `@page`.

**Tech Stack:** React 19, TypeScript strict, React Router 7, Tailwind CSS 4, Supabase Auth existing.

**Spec:** `docs/superpowers/specs/2026-12-05-protected-flow-hardening-design.md`

**Branch:** `fix/protected-flow-hardening`

## Global Constraints

- Buat branch dari `feat/auth-route-guard-ui-polish` karena plan memakai `RequireAuth` yang sudah ada di branch tersebut.
- Jangan ubah logic RPC/order/payment/ticket atau schema Supabase.
- Jangan tambah dependency baru; Vitest/RTL adalah progress C dan di luar plan ini.
- Ikuti `AGENTS.md`: alias `@/*`, TypeScript strict tanpa `any`, teks UI Bahasa Indonesia, tanpa dead code.
- Return path hanya boleh path internal: diawali `/`, bukan `//`, bukan `/\`; fallback `/events`.
- Jangan commit `.md` plan/spec tanpa izin user; jangan `git add`/`git commit` tanpa persetujuan user.
- Verifikasi per task: `npx eslint src` (exit 0), `npx tsc -b` dengan `$env:NODE_OPTIONS='--max-old-space-size=4096'`, dan `npm run build`.
- `npm run lint` penuh masih memuat error pre-existing di `.agents/skills/**`; jangan menambah error baru di `src`.
- Satu task = satu commit, setelah verifikasi lulus.
- Loading overlay yang sudah ada tidak boleh berubah menjadi flicker redirect.

## Review Focus

- Return path eksternal/berbahaya (`https://...`, `//...`, `/\...`) tidak boleh dipakai `navigate`; harus jatuh ke `/events`.
- `sessionStorage` yang melempar error (mode privat) tidak boleh membuat login gagal.
- OAuth gagal atau callback tanpa sesi harus kembali ke `/login`, bukan loop ke callback.
- Menu mobile harus bisa dibuka/tutup dengan keyboard; `Escape` menutup; `Tentang`/`Bantuan` tetap disabled.
- Print e-ticket harus menyembunyikan navbar/tombol tetapi tetap menampilkan QR dan data tiket.

---

### Task 1: Return path OAuth

**Files:**
- Create: `src/features/auth/service/authReturn.ts`
- Modify: `src/features/auth/page/LoginPage.tsx`
- Modify: `src/features/auth/page/SignupPage.tsx`
- Modify: `src/features/auth/page/AuthCallbackPage.tsx`

**Interfaces:**
- Consumes: `from` existing di Login/Signup (`location.state.from` atau `/events`); `signInWithGoogle()` existing.
- Produces: `rememberAuthReturn(path: string): void`
- Produces: `readAuthReturn(): string | null`
- Produces: `clearAuthReturn(): void`
- Produces: `safeAuthReturn(path: string | null | undefined): string`

- [x] **Step 1: Buat helper return path**

Buat `src/features/auth/service/authReturn.ts` dengan key `tiketku:auth-return`.

`safeAuthReturn` mengembalikan `path` hanya jika:
- `typeof path === "string"` dan tidak kosong;
- `path.startsWith("/")`;
- bukan `path.startsWith("//")`;
- bukan `path.startsWith("/\\")`.

Selain itu kembalikan `"/events"`.

`rememberAuthReturn` menyimpan `safeAuthReturn(path)` ke `sessionStorage`.
`readAuthReturn` membaca key atau `null`.
`clearAuthReturn` menghapus key.
Ketiga fungsi storage dibungkus `try/catch`; error diabaikan.

- [x] **Step 2: Simpan return path sebelum Google OAuth**

Di `LoginPage.handleGoogle` dan `SignupPage.handleGoogle`, panggil `rememberAuthReturn(from)` tepat sebelum `await signInWithGoogle()`.

Jangan ubah alur login email atau navigasi `from` existing.

- [x] **Step 3: Pakai return path di callback**

Di `AuthCallbackPage`:
- baca `readAuthReturn()`;
- resolve `from = safeAuthReturn(readAuthReturn() ?? (location.state as { from?: string } | null)?.from)`;
- jika `getSession()` menghasilkan sesi: `clearAuthReturn()` lalu `navigate(from, { replace: true })`;
- jika error/tanpa sesi: `navigate("/login", { replace: true })` dan jangan hapus return path.

- [x] **Step 4: Verifikasi statis**

Run:
```powershell
npx eslint src
$env:NODE_OPTIONS='--max-old-space-size=4096'; npx tsc -b
$env:NODE_OPTIONS='--max-old-space-size=4096'; npm run build
```
Expected: eslint exit 0, tsc exit 0, build PASS.

- [x] **Step 5: Verifikasi manual**

Dengan kredensial owner-side, cek:
- guest buka `/events/:eventId/checkout?categoryId=...&qty=2` → login Google → kembali ke URL checkout lengkap.
- guest buka `/orders/:orderId/ticket` → login Google → kembali ke tiket.
- buka `/login` langsung → login Google → `/events`.
- login email dari checkout tetap kembali ke checkout.
- isi `sessionStorage.tiketku:auth-return` dengan `https://contoh.com`, `//contoh.com`, dan `/\contoh.com`; hasil harus `/events`.
- batalkan OAuth atau buka `/auth/callback` tanpa sesi → harus mendarat di `/login`, bukan loop.
- di DevTools, buat `sessionStorage.setItem` melempar error; login Google tetap berjalan dan fallback ke `/events`.

- [x] **Step 6: Commit task**

```bash
git add src/features/auth/service/authReturn.ts src/features/auth/page/LoginPage.tsx src/features/auth/page/SignupPage.tsx src/features/auth/page/AuthCallbackPage.tsx
git commit -m "fix(auth): return to intended route after oauth"
```

Commit: `e28f6d8` — `fix(auth): return to intended route after oauth`

### Task 2: Navigasi mobile di Navbar

**Files:**
- Modify: `src/components/Navbar.tsx`

**Interfaces:**
- Consumes: struktur Navbar existing; `useNavigate`; `Escape` handling pattern existing.
- Produces: tombol menu mobile dengan `aria-controls="mobile-navigation"` dan panel `id="mobile-navigation"`.

- [x] **Step 1: Tambah state dan tombol menu**

Tambah state `isMobileMenuOpen`.

Di sisi kanan kontrol, sebelum tombol auth/profil, tambah tombol `type="button"` yang hanya tampil di bawah `md`:
- `aria-label={isMobileMenuOpen ? "Tutup menu navigasi" : "Buka menu navigasi"}`
- `aria-expanded={isMobileMenuOpen}`
- `aria-controls="mobile-navigation"`
- ikon `menu` saat tertutup, `close` saat terbuka.

- [x] **Step 2: Render panel mobile**

Tambah panel absolute di bawah Navbar (`absolute inset-x-0 top-full`), `md:hidden`, `id="mobile-navigation"`, background dan border mengikuti token existing.

Isi panel:
- tombol `Jadwal` → `navigate("/events")` lalu tutup menu;
- tombol `Tentang` disabled + `cursor-not-allowed opacity-60`;
- tombol `Bantuan` disabled + `cursor-not-allowed opacity-60`.

Jangan menduplikasi tombol Masuk/Daftar/profil di panel.

- [x] **Step 3: Perilaku tutup**

- Klik link menutup panel.
- `Escape` menutup panel.
- Membuka dropdown profil menutup panel mobile.
- Tutup panel saat viewport melebar ke `md` tidak wajib; cukup pastikan panel `md:hidden`.

- [x] **Step 4: Print dan layout**

Tambah `relative` pada root `<nav>` agar panel absolute menempel.
Tambah `print:hidden` pada root `<nav>` dan panel mobile.
Pastikan tombol menu tidak menggeser logo/kontrol kanan pada 320 px.

- [x] **Step 5: Verifikasi statis**

Run:
```powershell
npx eslint src
$env:NODE_OPTIONS='--max-old-space-size=4096'; npx tsc -b
$env:NODE_OPTIONS='--max-old-space-size=4096'; npm run build
```
Expected: eslint exit 0, tsc exit 0, build PASS.

- [x] **Step 6: Verifikasi manual**

- Viewport 375 px: tombol menu tampil; panel terbuka; `Jadwal` menuju `/events`.
- Tab ke tombol menu lalu Enter/Space membuka panel.
- `Tentang`/`Bantuan` tidak bisa diklik dan memakai cursor not-allowed.
- `Escape` menutup panel.
- Desktop ≥768 px: tombol menu hilang, nav desktop tetap tampil.

- [x] **Step 7: Commit task**

Commit: `d4f40b9` — `fix(ui): add mobile navbar menu`

```bash
git add src/components/Navbar.tsx
git commit -m "fix(ui): add mobile navbar menu"
```

### Task 3: Navbar konsisten di alur terlindungi

**Files:**
- Modify: `src/hooks/useSession.ts`
- Modify: `src/features/events/page/EventDetailPage.tsx`
- Modify: `src/features/checkout/page/CheckoutPage.tsx`
- Modify: `src/features/tickets/page/TicketPage.tsx`
- Modify: `src/features/orders/page/OrderHistoryPage.tsx`

**Interfaces:**
- Consumes: `Navbar` props `user?: boolean`, `userName?: string`, `userEmail?: string`.
- Produces: `useSession()` juga mengembalikan `displayName: string`.
- Produces: `displayName` = `user_metadata.full_name` yang berupa string tidak kosong, lalu `session.user.email`, lalu `"Pengguna"`.

- [ ] **Step 1: Tambah `displayName` ke useSession**

Di `useSession`, ambil `session?.user.user_metadata?.full_name` sebagai `unknown`, cek `typeof === "string"` dan `trim()` tidak kosong. Return `displayName` bersama field existing.

Jangan ubah `isLoggedIn`, `isLoading`, `session`, atau `user`.

- [ ] **Step 2: Pakai `displayName` di OrderHistoryPage**

Ganti perhitungan lokal `rawName`/`displayName` dengan `displayName` dari `useSession`. Perilaku teks harus tetap sama.

- [ ] **Step 3: Pasang Navbar di EventDetailPage**

Import `Navbar` dan `useSession`. Ambil `{ session, isLoggedIn, displayName }`.

Tambahkan `<Navbar user={isLoggedIn} userName={displayName} userEmail={session?.user.email} />` di semua state render: loading, error, tidak ditemukan, dan sukses.

Pertahankan tombol kembali, breadcrumb, dan layout existing.

- [ ] **Step 4: Pasang Navbar di CheckoutPage**

Import `Navbar` dan `useSession`. Ambil `{ session, isLoggedIn, displayName }`.

Tambahkan Navbar di state loading, error, dan sukses. Loading overlay tetap boleh menutup viewport.

Jangan ubah submit, RPC, atau validasi form.

- [ ] **Step 5: Pasang Navbar di TicketPage**

Import `Navbar` dan `useSession`. Ambil `{ session, isLoggedIn, displayName }`.

Tambahkan Navbar di state loading, error, dan sukses. Tombol kembali dan tombol cetak tetap ada.

- [ ] **Step 6: Verifikasi statis**

Run:
```powershell
npx eslint src
$env:NODE_OPTIONS='--max-old-space-size=4096'; npx tsc -b
$env:NODE_OPTIONS='--max-old-space-size=4096'; npm run build
```
Expected: eslint exit 0, tsc exit 0, build PASS.

- [ ] **Step 7: Verifikasi manual**

- Guest buka halaman protected → redirect login; setelah login halaman menampilkan Navbar dengan nama/email.
- Logout dari detail/checkout/tiket kembali ke `/`.
- Nama tampil dari `full_name`; jika kosong memakai email; jika keduanya kosong memakai `Pengguna`.
- Riwayat pesanan tetap menampilkan nama yang sama.

- [ ] **Step 8: Commit task**

```bash
git add src/hooks/useSession.ts src/features/events/page/EventDetailPage.tsx src/features/checkout/page/CheckoutPage.tsx src/features/tickets/page/TicketPage.tsx src/features/orders/page/OrderHistoryPage.tsx
git commit -m "feat(ui): show navbar across protected flow"
```

### Task 4: Print e-ticket

**Files:**
- Modify: `src/features/tickets/page/TicketPage.tsx`
- Modify: `src/app.css`

**Interfaces:**
- Consumes: Navbar root `print:hidden` dari Task 2.
- Produces: hasil cetak hanya berisi konten tiket.

- [ ] **Step 1: Sembunyikan kontrol di TicketPage**

Tambahkan `print:hidden` pada:
- header halaman yang memuat judul dan link kembali;
- tombol `Cetak E-Ticket`.

Pertahankan QR, nama pemegang, nomor order, kategori, total, dan detail acara.

- [ ] **Step 2: Rapikan layout print**

Pada `main` TicketPage tambahkan `print:bg-white print:px-0 print:py-0`.
Pada wrapper konten tambahkan `print:max-w-none`.
Pada kartu tiket tambahkan `print:max-w-none print:rounded-none print:border-0 print:p-0 print:shadow-none`.

Jangan mengubah tampilan layar biasa.

- [ ] **Step 3: Tambah margin halaman print**

Di `src/app.css`, tambah:

```css
@media print {
  @page {
    margin: 12mm;
  }
}
```

- [ ] **Step 4: Verifikasi statis**

Run:
```powershell
npx eslint src
$env:NODE_OPTIONS='--max-old-space-size=4096'; npx tsc -b
$env:NODE_OPTIONS='--max-old-space-size=4096'; npm run build
```
Expected: eslint exit 0, tsc exit 0, build PASS.

- [ ] **Step 5: Verifikasi manual print**

Buka halaman tiket → `Ctrl+P` atau tombol cetak:
- navbar, link kembali, dan tombol cetak tidak muncul;
- background abu-abu aplikasi tidak tercetak;
- QR dan data tiket tetap terlihat;
- margin kertas ±12 mm.

- [ ] **Step 6: Commit task**

```bash
git add src/features/tickets/page/TicketPage.tsx src/app.css
git commit -m "fix(ticket): clean up print layout"
```

## Catatan Eksekusi

- Sebelum Task 1: `git switch -c fix/protected-flow-hardening` dari `feat/auth-route-guard-ui-polish`.
- Gunakan `superpowers:subagent-driven-development` atau `superpowers:executing-plans` saat implementasi.
- Setelah tiap task lulus verifikasi: centang checklist, tambahkan hash + pesan commit di bawah task, lalu commit.
- Test otomatis belum tersedia; validasi memakai scoped ESLint, tsc, build, dan manual browser. Test harness masuk progress C.
