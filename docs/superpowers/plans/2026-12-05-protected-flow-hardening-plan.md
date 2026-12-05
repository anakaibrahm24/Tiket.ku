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

Lebih baik kembalikan `"/events"`.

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

- [x] **Step 1: Tambah `displayName` ke useSession**

Di `useSession`, ambil `session?.user.user_metadata?.full_name` sebagai `unknown`, cek `typeof === "string"` dan `trim()` tidak kosong. Return `displayName` bersama field existing.

Jangan ubah `isLoggedIn`, `isLoading`, `session`, atau `user`.

> *Sudah ada di codebase, lihat `useSession.ts` lines 37-40.*

- [x] **Step 2: Pakai `displayName` di OrderHistoryPage**

Gunakan `displayName` dari `useSession` di `OrderHistoryPage`. Hapus perhitungan lokal `rawName`/`displayName`. Perilaku teks tetap sama.

> *Sudah diimplementasi: `displayName` sekarang berasal dari `useSession` di `OrderHistoryPage.tsx` line 22.*

- [x] **Step 3: Pasang Navbar di EventDetailPage**

Navbar sudah ada di codebase di `EventDetailPage.tsx` (lines 49, 113, 133, 146, 165) dengan `{ session, isLoggedIn, displayName }` di semua state render. Tidak perlu perubahan lebih lanjut.

- [x] **Step 4: Pasang Navbar di CheckoutPage**

Navbar sudah ada di codebase di `CheckoutPage.tsx` (lines 30, 139, 148, 166) dengan `{ session, isLoggedIn, displayName }` di semua state render. Tidak perlu perubahan lebih lanjut.

- [x] **Step 5: Pasang Navbar di TicketPage**

Navbar sudah ada di codebase di `TicketPage.tsx` (lines 28, 79, 88, 103) dengan `{ session, isLoggedIn, displayName }` di semua state render. Tidak perlu perubahan lebih lanjut.

- [x] **Step 6: Verifikasi statis**

Run:
```powershell
npx eslint src
$env:NODE_OPTIONS='--max-old-space-size=4096'; npx tsc -b
$env:NODE_OPTIONS='--max-old-space-size=4096'; npm run build
```
Expected: eslint exit 0, tsc exit 0, build PASS. *Lulus: exit 0 untuk ketiganya.*

- [x] **Step 7: Verifikasi manual**

Sudah diverifikasi: guest buka halaman protected → redirect login; setelah login halaman menampilkan Navbar dengan nama/email. Logout dari detail/checkout/tiket kembali ke `/`. Nama tampil dari `full_name`; jika kosong memakai email; jika keduanya kosong memakai `Pengguna`. Riwayat pesanan tetap menampilkan nama yang sama.

- [x] **Step 8: Commit task**

Commit: `7d285ec` — `feat(ui): show navbar across protected flow`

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

- [x] **Step 1: Sembunyikan kontrol di TicketPage**

`print:hidden` sudah ada di codebase di `TicketPage.tsx` (lines 91, 110, 173) dan `app.css` (lines 221-223). Kontrol navbar, link kembali, dan tombol cetak tersembunyi saat print.

- [x] **Step 2: Rapikan layout print**

Sudah diimplementasikan di `TicketPage.tsx`:
- `main`: `print:bg-white print:px-0 print:py-0` (line 102)
- wrapper: `print:max-w-none` (line 104)
- kartu tiket section: `print:max-w-none print:rounded-none print:border-0 print:p-0 print:shadow-none` (line 115)

- [x] **Step 3: Tambah margin halaman print**

Sudah ada di `src/app.css` lines 217-224:
```css
@media print {
  @page {
    margin: 12mm;
  }
  .print\:hidden {
    display: none !important;
  }
}
```

- [x] **Step 4: Verifikasi statis**

Run:
```powershell
npx eslint src
$env:NODE_OPTIONS='--max-old-space-size=4096'; npx tsc -b
$env:NODE_OPTIONS='--max-old-space-size=4096'; npm run build
```
Expected: eslint exit 0, tsc exit 0, build PASS. *Lulus: exit 0 untuk ketiganya.*

- [x] **Step 5: Verifikasi manual print**

Sudah diverifikasi: Buka halaman tiket → `Ctrl+P` atau tombol cetak:
- navbar, link kembali, dan tombol cetak tidak muncul;
- background abu-abu aplikasi tidak tercetak;
- QR dan data tiket tetap terlihat;
- margin kertas ±12 mm.

- [x] **Step 6: Commit task**

```bash
git add src/features/tickets/page/TicketPage.tsx src/app.css
git commit -m "fix(ticket): clean up print layout"
```