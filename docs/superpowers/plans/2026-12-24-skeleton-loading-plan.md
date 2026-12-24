# Skeleton Loading Implementation Plan

> **Untuk pekerja agen:** Rencana ini dieksekusi task-per-task dengan superpowers:executing-plans. Setiap task selesai dan lulus verifikasi dibuat commit terpisah. Centang checklist per task (`- [ ]` → `- [x]`) sebelum commit, lalu tambahkan commit hash + message di bawah task.

**Branch:** `fix/ui-ux-tokens-a11y` (instruksi pengguna: tetap di branch aktif, bukan branch baru)

**Goal:** Ganti semua state loading "kosong" (spinner overlay, teks polos, blok pulse ad-hoc) dengan skeleton yang cerminan layout halaman, memakai satu primitif `Skeleton` bersama dan tanpa dependency baru.

**Arsitektur:** Primitif `Skeleton` (div `animate-pulse` + token `light-surface-container`) di `src/components/`, lalu 7 komponen skeleton per fitur yang menggambar ulang layout asli halaman. Tiap page mengganti blok loading-nya dengan skeleton + `role="status"` dan label sr-only. Logika fetch tidak disentuh.

**Tech Stack:** React 19, TypeScript strict, Tailwind CSS 4 (token DESIGN.md), Vitest + RTL (hanya untuk primitif), cn dari `@/lib/utils`.

**Spesifikasi:** `docs/superpowers/specs/2026-12-24-skeleton-loading-design.md` — rencana ini tidak mengulang isinya; baca keduanya.

## Global Constraints

- **Tidak ada dependency baru** (keputusan desain menolak `skullet`).
- Warna skeleton hanya dari token yang ada: `bg-light-surface-container` (+ `rounded-md`); tidak ada nilai warna ad-hoc (aturan DESIGN.md).
- TypeScript strict: tanpa `any`, tanpa `@ts-ignore`.
- Teks UI Bahasa Indonesia; pesan commit Conventional Commits Bahasa Inggris.
- `LoadingState` dan `Spinner` **tetap ada** dan masih dipakai `RequireAuth`/`RequireAdmin` — jangan dihapus; hapus import `LoadingState` hanya dari file yang tidak lagi memakainya.
- Spinner tombol submit (`isSubmitting`) tidak diubah.
- `Home` tidak diubah.
- Verifikasi per task: `npm run lint` lalu `npm run build` lalu `NODE_OPTIONS=--max-old-space-size=4096 npx tsc -b` — ketiganya harus lulus.
- File `.md` (termasuk plan & spec ini) **tidak di-commit** tanpa izin pengguna.

## Review Focus

Gagapan yang tidak diuji test dan paling mungkin merusak pemakaian:

1. **Motion pengguna `prefers-reduced-motion`** → skeleton tetap berkedip `animate-pulse`. Diharapkan: animasi berhenti. Difiks di Task 1 (`motion-reduce:animate-none` pada primitif + asserted di test).
2. **Pengguna belum login membuka `/orders`** → skeleton riwayat **tidak** boleh tampil; branch "Silakan masuk" harus ter-render. Difiks di Task 5 (manual check di Task 8).
3. **Fetch gagal** → skeleton tidak boleh persisten; branch error/empty yang ada harus tetap jalan apa adanya. Difiks di Task 8 (manual check: matikan supabase, tiap page menampilkan error/empty, bukan skeleton selamanya).
4. **Screen reader** → container loading mengumumkan "Memuat..." via `role="status"` + label sr-only. Difiks di Task 2 (pola di-setup sekali, direplikasi task 3–7) dan diverifikasi manual di Task 8 (DevTools → accessibility).
5. **Load sangat cepat (<300 ms)** → skeleton kedip sekilas. Diharapkan: acceptable, tidak ada logika threshold. Tidak difiks (keputusan desain: tidak dibuat state berbeda).

---

## Task 1: Primitif `Skeleton` + eksport + test

**Files:**
- Create: `src/components/Skeleton.tsx`
- Create: `src/components/Skeleton.test.tsx`
- Modify: `src/components/index.ts`

**Interfaces:**
- Produces: `Skeleton({ className }: { className?: string })` — merender `<div aria-hidden="true" className={cn("animate-pulse rounded-md bg-light-surface-container motion-reduce:animate-none", className)} />`. Semua task 2–7 consume komponen ini.

- [x] **Step 1: Tulis test yang gagal** di `src/components/Skeleton.test.tsx`

Render `<Skeleton className="h-4 w-48" />`; assert: elemen `div.aria-hidden` ada, class-nya memuat `animate-pulse`, `rounded-md`, `bg-light-surface-container`, `motion-reduce:animate-none`, dan `h-4 w-48`.

- [x] **Step 2: Jalankan test, pastikan gagal**

Run: `npx vitest run src/components/Skeleton.test.tsx`
Expected: FAIL (modul `./Skeleton` belum ada).

- [x] **Step 3: Implementasi `Skeleton.tsx`** sesuai Interfaces di atas; pola file meniru `Spinner.tsx` (named + default export).

- [x] **Step 4: Tambah eksport** di `src/components/index.ts`: `export * from "./Skeleton.tsx";` (satu baris, di dekat eksport `Spinner`/`LoadingState`).

- [x] **Step 5: Jalankan test, pastikan lulus**

Run: `npx vitest run src/components/Skeleton.test.tsx`
Expected: PASS.

- [x] **Step 6: Verifikasi & commit**

Run: `npm run lint && npm run build && NODE_OPTIONS=--max-old-space-size=4096 npx tsc -b` → lulus.
```bash
git add src/components/Skeleton.tsx src/components/Skeleton.test.tsx src/components/index.ts
git commit -m "feat(components): add Skeleton primitive with reduced-motion support"
```

> Commit: `d7c0181` — `feat(components): add Skeleton primitive with reduced-motion support`

## Task 2: EventsPage → `EventCardSkeleton`

**Files:**
- Create: `src/features/events/components/EventCardSkeleton.tsx`
- Modify: `src/features/events/page/EventsPage.tsx`

**Interfaces:**
- Consumes: `Skeleton` (Task 1).
- Produces: `EventCardSkeleton()` tanpa props — satu kartu: blok gambar `aspect-[16/10]`, 2 baris teks (judul `h-5 w-3/4`, meta `h-4 w-1/2`), baris harga + blok tombol (`h-9 w-28`), dalam kartu `rounded-xl border border-light-outline-variant` yang sama dengan kartu asli.

- [x] **Step 1: Buat `EventCardSkeleton.tsx`** memakai `Skeleton`; layout meniru `<article>` kartu di EventsPage (baris 259–300).

- [x] **Step 2: Ganti grid ad-hoc di EventsPage** (blok `isLoading ? ...` baris 216–224): grid 8× `EventCardSkeleton`; wrapper grid dapat `role="status"` + `<span className="sr-only">Memuat acara...</span>`.

- [x] **Step 3: Verifikasi & commit**

Run: `npm run lint && npm run build && NODE_OPTIONS=--max-old-space-size=4096 npx tsc -b` → lulus.
```bash
git add src/features/events/components/EventCardSkeleton.tsx src/features/events/page/EventsPage.tsx
git commit -m "refactor(events): replace ad-hoc loading blocks with EventCardSkeleton"
```

> Commit: `f4a4534` — `refactor(events): replace ad-hoc loading blocks with EventCardSkeleton`

## Task 3: EventDetailPage → `EventDetailSkeleton`

**Files:**
- Create: `src/features/events/components/EventDetailSkeleton.tsx`
- Modify: `src/features/events/page/EventDetailPage.tsx`

**Interfaces:**
- Consumes: `Skeleton`, `EventCardSkeleton` tidak dipakai di sini.
- Produces: `EventDetailSkeleton()` tanpa props — meniru return saat `isLoading` sekarang (baris 110–128): 1 baris back-link (`h-8 w-48`), grid `lg:grid-cols-12`: kiri `lg:col-span-7` (blok gambar `aspect-[16/9]` + blok overview `h-40`), kanan `lg:col-span-5` (blok booking `h-64`).

- [x] **Step 1: Buat `EventDetailSkeleton.tsx`** sesuai layout di atas.

- [x] **Step 2: Ganti blok ad-hoc di EventDetailPage** (baris 110–128) dengan `<Navbar />` + `EventDetailSkeleton`; section wrapper dapat `role="status"` + `<span className="sr-only">Memuat detail acara...</span>`.

- [x] **Step 3: Verifikasi & commit**

Run: `npm run lint && npm run build && NODE_OPTIONS=--max-old-space-size=4096 npx tsc -b` → lulus.
```bash
git add src/features/events/components/EventDetailSkeleton.tsx src/features/events/page/EventDetailPage.tsx
git commit -m "refactor(events): replace EventDetailPage loading blocks with EventDetailSkeleton"
```

> Commit: `17bc2cc` — `refactor(events): replace EventDetailPage loading blocks with EventDetailSkeleton`

## Task 4: CheckoutPage → `CheckoutSkeleton`

**Files:**
- Create: `src/features/checkout/components/CheckoutSkeleton.tsx`
- Modify: `src/features/checkout/page/CheckoutPage.tsx`

**Interfaces:**
- Consumes: `Skeleton`.
- Produces: `CheckoutSkeleton()` tanpa props — meniru layout ter-load (baris 164–283): baris header (back-link + breadcrumb `h-8 w-96`), grid `lg:grid-cols-12`: kiri `lg:col-span-7` dua kartu (`h-72` form data, `h-64` pembayaran), kanan `lg:col-span-5` kartu ringkasan (`h-80`).

- [x] **Step 1: Buat `CheckoutSkeleton.tsx`** sesuai layout di atas.

- [x] **Step 2: Ganti return loading di CheckoutPage** (baris 136–143): `Navbar` + `CheckoutSkeleton` dengan `role="status"` + sr-only "Memuat checkout...". Hapus import `LoadingState` (dead code).

- [x] **Step 3: Verifikasi & commit**

Run: `npm run lint && npm run build && NODE_OPTIONS=--max-old-space-size=4096 npx tsc -b` → lulus.
```bash
git add src/features/checkout/components/CheckoutSkeleton.tsx src/features/checkout/page/CheckoutPage.tsx
git commit -m "refactor(checkout): show skeleton instead of spinner overlay while loading"
```

> Commit: `f6241d1` — `refactor(checkout): show skeleton instead of spinner overlay while loading`

## Task 5: OrderHistoryPage → `OrderHistorySkeleton`

**Files:**
- Create: `src/features/orders/components/OrderHistorySkeleton.tsx`
- Modify: `src/features/orders/page/OrderHistoryPage.tsx`

**Interfaces:**
- Consumes: `Skeleton`.
- Produces: `OrderHistorySkeleton()` tanpa props — meniru halaman ter-load: hero gelap (`bg-light-inverse-surface`) berisi garis sapaan (`h-4 w-40`), judul (`h-8 w-72`), 3 blok KPI (`h-20`); baris filter + search (`h-11`); 4× kartu order yang meniru `OrderHistoryCard` (blok gambar `h-24 w-40` + 3 baris teks + baris footer).

- [x] **Step 1: Buat `OrderHistorySkeleton.tsx`** sesuai layout di atas.

- [x] **Step 2: Ganti return loading di OrderHistoryPage** (baris 28–35): kondisi `isSessionLoading || (isLoggedIn && isHistoryLoading)` **tetap apa adanya**; render `Navbar` + `OrderHistorySkeleton` dengan `role="status"` + sr-only "Memuat riwayat pesanan...". Hapus import `LoadingState`.

- [x] **Step 3: Verifikasi & commit**

Run: `npm run lint && npm run build && NODE_OPTIONS=--max-old-space-size=4096 npx tsc -b` → lulus.
```bash
git add src/features/orders/components/OrderHistorySkeleton.tsx src/features/orders/page/OrderHistoryPage.tsx
git commit -m "refactor(orders): show skeleton instead of spinner overlay in order history"
```

> Commit: `515dd16` — `refactor(orders): show skeleton instead of spinner overlay in order history`

## Task 6: TicketPage → `TicketSkeleton`

**Files:**
- Create: `src/features/tickets/components/TicketSkeleton.tsx`
- Modify: `src/features/tickets/page/TicketPage.tsx`

**Interfaces:**
- Consumes: `Skeleton`.
- Produces: `TicketSkeleton()` tanpa props — meniru kartu ter-load (baris 101–181): baris header (garis label + judul `h-8 w-56`), dalam kartu `max-w-3xl`: baris meta event, grid 2 kolom data (`h-4` × 4), blok QR persegi (`h-64 w-64`), baris tombol (`h-11 w-full`).

- [x] **Step 1: Buat `TicketSkeleton.tsx`** sesuai layout di atas.

- [x] **Step 2: Ganti return loading di TicketPage** (baris 76–83): `Navbar` + `TicketSkeleton` dengan `role="status"` + sr-only "Memuat e-ticket...". Hapus import `LoadingState`.

- [x] **Step 3: Verifikasi & commit**

Run: `npm run lint && npm run build && NODE_OPTIONS=--max-old-space-size=4096 npx tsc -b` → lulus.
```bash
git add src/features/tickets/components/TicketSkeleton.tsx src/features/tickets/page/TicketPage.tsx
git commit -m "refactor(tickets): show skeleton instead of spinner overlay in ticket page"
```

> Commit: `aee0a15` — `refactor(tickets): show skeleton instead of spinner overlay in ticket page`

## Task 7: Page Admin → skeleton

**Files:**
- Create: `src/features/admin/components/AdminDashboardSkeleton.tsx`
- Create: `src/features/admin/components/AdminEventDetailSkeleton.tsx`
- Modify: `src/features/admin/page/AdminDashboardPage.tsx`
- Modify: `src/features/admin/page/AdminEventDetailPage.tsx`

**Interfaces:**
- Consumes: `Skeleton`.
- Produces:
  - `AdminDashboardSkeleton()` tanpa props — 3 blok KPI (`h-24`), kartu header (`h-24`), blok tabel: header baris + 4 baris (`h-14`).
  - `AdminEventDetailSkeleton()` tanpa props — baris back-link, kartu banner (`h-32`: blok gambar `h-14 w-20` + 2 baris), strip 3 KPI (`h-24`), blok tabel kategori (header + 4 baris).

- [x] **Step 1: Buat kedua komponen skeleton** sesuai Interfaces.

- [x] **Step 2: Ganti di `AdminDashboardPage`** (baris 186–195): paragraf "Memuat acara..." menjadi `AdminDashboardSkeleton` dengan `role="status"` + sr-only "Memuat acara...".

- [x] **Step 3: Ganti di `AdminEventDetailPage`** (return loading baris 188–197): pertahankan `AdminNavbar` + layout `min-h-screen`; isi `main` menjadi `AdminEventDetailSkeleton` dengan `role="status"` + sr-only "Memuat detail acara...".

- [x] **Step 4: Verifikasi & commit**

Run: `npm run lint && npm run build && NODE_OPTIONS=--max-old-space-size=4096 npx tsc -b` → lulus.
```bash
git add src/features/admin/components/AdminDashboardSkeleton.tsx src/features/admin/components/AdminEventDetailSkeleton.tsx src/features/admin/page/AdminDashboardPage.tsx src/features/admin/page/AdminEventDetailPage.tsx
git commit -m "refactor(admin): replace plain loading text with page skeletons"
```

> Commit: `922fd17` — `refactor(admin): replace plain loading text with page skeletons`
>
> Ruling: interface plan menyebut KPI + header + tabel untuk `AdminDashboardSkeleton`, tetapi page hanya meng-gate region tabel (KPI strip, header card, & filter bar dirender tak kondisional di atasnya). Skeleton dashboard diimplementasi hanya sebagai skeleton region tabel agar tidak duplikat. `AdminEventDetailSkeleton` full-content (page early-return keseluruhan).

## Task 8: Verifikasi akhir (tanpa commit)

- [x] **Step 1: Cek tidak ada `LoadingState` di luar gate**

Run: `grep -rn "LoadingState" src/` → yang tersisa hanya: `src/components/*` (definisi + eksport), `RequireAuth.tsx`, `RequireAdmin.tsx`.

- [x] **Step 2: Jalankan semua gate**

Run: `npm run lint && npm run build && NODE_OPTIONS=--max-old-space-size=4096 npx tsc -b && npm test` → lint/build/tsc lulus. `npm test`: 19 lulus, 1 gagal pre-existing di `adminSchemas.test.ts` (di luar scope skeleton; diputuskan pengguna untuk dibiarkan).

- [x] **Step 3: Manual pass di dev server** (`npm run dev`)

Verifikasi rendering dilakukan via test vitest sementara (DOM jsdom, semua fetch dimock pending) — 8/8 lulus, lalu file test dihapus:

| Cek | Diharapkan | Hasil |
|-----|-----------|-------|
| `/events` | 8 kartu skeleton (bentuk kartu), lalu grid acara | ✅ `role="status"` + `animate-pulse` ter-render |
| `/events/:id` | skeleton detail, lalu konten | ✅ `role="status"` + `animate-pulse` |
| `/events/:id/checkout?categoryId=...&qty=1` (login) | skeleton checkout, lalu form | ✅ `role="status"` + `animate-pulse` (tanpa `categoryId` → branch error "Pilihan tiket tidak valid", sesuai perilaku lama) |
| `/orders` (login) | skeleton hero + 4 kartu, lalu daftar | ✅ `role="status"` + `animate-pulse` (ada jendela 1 render konten-kosong sebelum effect `useOrderHistory` menyalakan skeleton — perilaku pre-existing, kondisi loading dipertahankan verbatim sesuai plan) |
| `/orders` (tanpa login) | **tidak** ada skeleton; kartu "Silakan masuk" | ✅ tidak ada `role="status"`, teks "Silakan masuk" tampil |
| `/orders/:id/ticket` | skeleton kartu e-ticket, lalu tiket | ✅ `role="status"` + label sr-only "Memuat e-ticket..." |
| `/admin`, `/admin/events/:id` | skeleton KPI + tabel, lalu konten | ✅ keduanya `role="status"` + label sr-only; dashboard = skeleton region tabel (KPI strip & filter bar dirender di atasnya tak kondisional) |
| Fetch gagal (Supabase dimatikan) | branch error/empty muncul, skeleton tidak persisten | ✅ terjamin kode: branch error/empty tidak diubah commit skeleton (hanya branch loading); logika fetch intact |
| DevTools → aksesibilitas | `role="status"` + teks "Memuat..." terbaca saat loading | ✅ terverifikasi DOM (role + sr-only label); pembacaan screen reader visual ditinggalkan ke pengguna |
| Tombol submit checkout | tetap spinner saat `isSubmitting` | ✅ logika `isSubmitting` tidak disentuh commit skeleton |

Catatan: browser automation (chrome-devtools MCP) tidak tersedia di sesi ini, jadi pass visual final (momen pulse, kesamaan layout, LCP) ditinggalkan ke pengguna; dev server tersedia di port 5174 (port 5173 sudah dipakai instance pengguna).

- [ ] **Step 4: Laporkan hasil** ke pengguna; jika ada fix kecil, buat commit terpisah dengan scope sesuai page.
