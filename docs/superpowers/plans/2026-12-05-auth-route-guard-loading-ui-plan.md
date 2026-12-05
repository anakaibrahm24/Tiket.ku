# Auth Guard + Loading Overlay + Placeholder UI Implementation Plan

> **Untuk pekerja agen:** WAJIB gunakan sub-skill superpowers:subagent-driven-development (disarankan) atau superpowers:executing-plans untuk mengerjakan plan ini task-per-task. Langkah memakai sintaks checkbox (`- [ ]`) untuk tracking.

**Goal:** Melindungi route yang butuh login, mengubah loading state jadi overlay blur center, dan menonaktifkan tombol navbar tanpa fungsi.

**Architecture:** Tambah komponen `RequireAuth` kecil berbasis `useSession` untuk guard route di `App.tsx`. Perluas `LoadingState` dengan mode overlay (`fixed`, center, backdrop blur) agar bisa dipakai guard dan loading page. Ubah Navbar untuk menandai kontrol placeholder sebagai disabled.

**Tech Stack:** React 19, TypeScript strict, React Router 7, Tailwind CSS 4, hook `useSession` existing, util `cn`.

**Spec:** `docs/superpowers/specs/2026-12-05-auth-route-guard-loading-ui-design.md`

**Branch:** `feat/auth-route-guard-ui-polish`

## Global Constraints

- Ikuti AGENTS.md: alias `@/*`, tidak panggil Supabase langsung dari komponen, teks UI Bahasa Indonesia.
- Jangan ubah logic RPC/order/payment/ticket atau schema Supabase.
- Jangan tambah dependency baru.
- Jangan commit `.md` tanpa izin user; jangan `git add`/`git commit` tanpa persetujuan user.
- Verifikasi wajib sebelum commit task: `npm run lint`, `npm run build`, dan `npx tsc -b` dengan `$env:NODE_OPTIONS='--max-old-space-size=4096'` (PowerShell) / setara; semua lulus.
- Loading guard tidak boleh flicker redirect: tunggu status session loading selesai.

## Review Focus

- Guest direct URL ke route protected (`/events/:id/checkout`, `/orders`, `/orders/:id/ticket`) saat session belum siap: harus tampil loading overlay dulu, lalu redirect ke `/login` dengan `state.from` yang benar (path + query).
- User sudah login: route protected tetap render normal, tidak redirect loop.
- Loading overlay menutup layar (`fixed inset-0`) dan tetap center saat page punya konten/scroll; background blur terlihat.
- Tombol disabled (Notifikasi/Tentang/Bantuan) tidak memicu navigasi/aksi dan punya `cursor-not-allowed`.
- Tidak ada regression route publik (`/`, `/events`, `/events/:eventId`, `/login`, `/signup`, `/auth/callback`, `/matchs` redirect).

---

### Task 1: Perluas LoadingState jadi overlay blur center

**Files:**
- Modify: `src/components/LoadingState.tsx`

**Interfaces:**
- Consumes: `cn`, `Spinner`, `SpinnerSize` existing.
- Produces: `LoadingStateProps.overlay?: boolean`; default `false`.
- Produces: saat `overlay=true`, render overlay full viewport center dengan backdrop blur.

- [x] **Step 1: Ubah props dan render**

Tambahkan `overlay?: boolean` ke `LoadingStateProps`. Pertahankan API existing (`message`, `size`, `fullPage`, `className`).

- [x] **Step 2: Implementasikan mode overlay**

Saat `overlay=true`:
- wrapper: `fixed inset-0 z-50 flex items-center justify-center bg-light-surface/60 backdrop-blur-sm px-6`
- konten: blok center kecil (spinner + message) dengan gaya konsisten token existing (`bg-light-surface-container-lowest`, border, rounded, padding) agar terbaca di atas blur.
- `message` default tetap "Memuat...".

Saat `overlay=false`, pertahankan perilaku existing (`fullPage` / non-fullPage).

- [x] **Step 3: Verifikasi tipe/lint/build**

Run:
```powershell
npm run lint
npm run build
$env:NODE_OPTIONS='--max-old-space-size=4096'; npx tsc -b
```
Expected: lint 0 error (warning pre-existing `.agents/skills/**` boleh), build PASS, tsc exit 0.

- [x] **Step 4: Commit task**

```bash
git add src/components/LoadingState.tsx
git commit -m "feat(ui): add blurred overlay loading state"
```

Commit: `f0c29be` — `feat(ui): add blurred overlay loading state`

### Task 2: Tambah RequireAuth route guard

**Files:**
- Create: `src/components/RequireAuth.tsx`

**Interfaces:**
- Consumes: `Navigate`, `useLocation` dari `react-router-dom`; `useSession` dari `@/hooks/useSession`; `LoadingState`.
- Produces: `RequireAuth({ children }: { children: React.ReactNode }): JSX.Element`

- [x] **Step 1: Buat komponen guard**

Implementasi:
- ambil `{ isLoading, isLoggedIn }` dari `useSession()`
- ambil `location` dari `useLocation()`
- jika `isLoading` -> `return <LoadingState overlay message="Memuat sesi..." />`
- jika `!isLoggedIn` -> `return <Navigate to="/login" replace state={{ from: `${location.pathname}${location.search}` }} />`
- return `children` (dibungkus fragment bila perlu tipe)

- [x] **Step 2: Pastikan import alias dan tipe strict**

Tidak ada `any`. Tidak ada side effect selain hook existing.

- [x] **Step 3: Verifikasi tipe/lint/build**

Run:
```powershell
npm run lint
npm run build
$env:NODE_OPTIONS='--max-old-space-size=4096'; npx tsc -b
```
Expected: PASS.

- [x] **Step 4: Commit task**

```bash
git add src/components/RequireAuth.tsx
git commit -m "feat(auth): add require auth route guard"
```

Commit: `2d488e8` — `feat(auth): add require auth route guard`

### Task 3: Pasang guard di route protected

**Files:**
- Modify: `src/App.tsx`

**Interfaces:**
- Consumes: `RequireAuth`.
- Produces: route `/events/:eventId/checkout`, `/orders/:orderId/ticket`, `/orders` dibungkus `RequireAuth`.

- [x] **Step 1: Import RequireAuth**

Tambah import alias `@/components/RequireAuth` (atau path alias yang dipakai project).

- [x] **Step 2: Wrap route protected**

Contoh bentuk:
```tsx
<Route path="/orders" element={<RequireAuth><OrderHistoryPage /></RequireAuth>} />
```
Terapkan ke 3 route protected saja. Jangan ubah route publik.

- [x] **Step 3: Verifikasi tipe/lint/build**

Run:
```powershell
npm run lint
npm run build
$env:NODE_OPTIONS='--max-old-space-size=4096'; npx tsc -b
```
Expected: PASS.

- [x] **Step 4: Commit task**

```bash
git add src/App.tsx
git commit -m "feat(auth): protect checkout and order routes"
```

Commit: `2ab29f2` — `feat(auth): protect checkout and order routes`

### Task 4: Disable tombol navbar tanpa fungsi

**Files:**
- Modify: `src/components/Navbar.tsx`

**Interfaces:**
- Consumes: struktur Navbar existing.
- Produces: tombol Notifikasi, Tentang, Bantuan non-interaktif.

- [x] **Step 1: Ubah tombol placeholder**

Untuk `Tentang` dan `Bantuan`:
- hapus `onClick` navigasi placeholder
- tambah `disabled`
- tambah class `cursor-not-allowed opacity-60` dan hapus hover aktif
- pertahankan label teks

Untuk tombol notifikasi:
- tambah `disabled`
- tambah `cursor-not-allowed opacity-60`
- pertahankan ikon/aria-label

- [x] **Step 2: Pastikan tombol aktif tetap normal**

`Beranda`, `Jadwal`, profile menu, logout tetap berfungsi.

- [x] **Step 3: Verifikasi tipe/lint/build**

Run:
```powershell
npm run lint
npm run build
$env:NODE_OPTIONS='--max-old-space-size=4096'; npx tsc -b
```
Expected: PASS.

- [x] **Step 4: Commit task**

```bash
git add src/components/Navbar.tsx
git commit -m "fix(ui): disable navbar placeholder actions"
```

Commit: `be17e0a` — `fix(ui): disable navbar placeholder actions`

### Task 5: Terapkan overlay loading ke page protected

**Files:**
- Modify: `src/features/checkout/page/CheckoutPage.tsx`
- Modify: `src/features/orders/page/OrderHistoryPage.tsx`
- Modify: `src/features/tickets/page/TicketPage.tsx`

**Interfaces:**
- Consumes: `LoadingState` overlay prop baru.
- Produces: initial loading page tampil sebagai overlay blur center.

- [x] **Step 1: Checkout page**

Ganti `return <LoadingState message="Memuat checkout..." />;` menjadi render shell minimal (`<main className="min-h-screen bg-light-surface ...">`) + `<LoadingState overlay message="Memuat checkout..." />` (tanpa konten data sensitif). Pastikan tidak ada interaksi form saat loading.

- [x] **Step 2: Order history page**

Untuk state loading (`isSessionLoading || (isLoggedIn && isHistoryLoading)`), render shell background + `<LoadingState overlay message="Memuat riwayat pesanan..." />`. Pertahankan perilaku data/error existing.

- [x] **Step 3: Ticket page**

Untuk loading, render shell background + `<LoadingState overlay message="Memuat e-ticket..." />`.

- [x] **Step 4: Verifikasi manual**

Jalankan `npm run dev` dan cek:
- guest buka `/orders` -> redirect `/login`.
- login dari redirect checkout -> balik ke checkout tujuan.
- loading page tampil center overlay blur.
- tombol Notifikasi/Tentang/Bantuan disabled cursor not-allowed.

- [x] **Step 5: Verifikasi tipe/lint/build**

Run:
```powershell
npm run lint
npm run build
$env:NODE_OPTIONS='--max-old-space-size=4096'; npx tsc -b
```
Expected: PASS.

- [x] **Step 6: Commit task**

```bash
git add src/features/checkout/page/CheckoutPage.tsx src/features/orders/page/OrderHistoryPage.tsx src/features/tickets/page/TicketPage.tsx
git commit -m "feat(ui): use overlay loading on protected pages"
```

Commit: `71e09fd` — `feat(ui): use overlay loading on protected pages`

## Catatan Eksekusi

- Gunakan `superpowers:subagent-driven-development` atau `superpowers:executing-plans` saat implementasi.
- Satu task = satu commit, setelah verifikasi lulus.
- Update checklist task (`- [ ]` -> `- [x]`) dan tambahkan hash+message commit di bawah task yang selesai.
- Jangan commit file `.md` plan/spec tanpa izin user.
