# Admin Dashboard (F-13) — Perbaikan & Pembersihan

> **Untuk pekerja agen:** WAJIB memakai sub-skill `subagent-driven-development` (disarankan) atau `executing-plans` untuk mengerjakan plan ini task-per-task. Step memakai checkbox (`- [ ]`) untuk tracking.

Branch: `feat/f-13-admin-dashboard`

**Tujuan:** Mengembalikan working tree admin ke spesifikasi `2026-12-12-admin-dashboard-plan.md` (form Zod, guard `isAdmin`, komponen sesuai design system), membersihkan uncommitted diff rusak, dan membuat `typecheck`/`lint`/`test`/`build` hijau.

**Arsitektur:** Page admin memakai `react-hook-form` + `zodResolver` dengan `adminEventSchema`/`AdminCategoryForm` dari `src/features/admin/schemas/adminSchemas.ts`. Guard `RequireAdmin` memakai `useSession().isAdmin`. Komponen dialog memakai `<dialog>` native sesuai pola `OrderDetailDialog`. Semua prop sesuai interface `InputField`, `Alerts`, `Button` yang ada.

**Tech Stack:** React 19, TypeScript 5.7 strict, React Router 7, React Hook Form + Zod, Supabase JS, Tailwind CSS 4.

**Spesifikasi:** `docs/superpowers/specs/2026-12-12-admin-dashboard-design.md` + `docs/superpowers/plans/2026-12-12-admin-dashboard-plan.md`

## Global Constraints

- Branch `feat/f-13-admin-dashboard`; commit Conventional Commits Bahasa Inggris, satu task satu commit, hanya setelah verifikasi lulus.
- Jangan commit tanpa persetujuan pengguna. Jangan sentuh perubahan pengguna di working tree yang tidak terkait admin.
- Teks UI Bahasa Indonesia. Token `light-*`/`brand-*`/`ink-*`/`surface-*` dari `src/app.css` dan `DESIGN.md`.
- Tanpa dependency baru. Tanpa `any`, tanpa `@ts-ignore`. Tanpa `window.confirm` (pakai `AdminFormDialog` konfirmasi).
- Akses Supabase hanya lewat service. Komponen tidak memanggil `src/lib/supabase.ts` langsung.
- Gate per task: `npm run typecheck`, `npm run lint`, `npm run test`. Build penuh di task akhir.

## Review Focus

- Admin login → `/admin/events` render halaman, bukan error `No routes matched location "/loading"`.
- Non-admin → `/admin/events` redirect `/`.
- Form tambah/ubah acara validasi Zod: judul kosong ditolak, waktu `"25:00"` ditolak, `"19:30"` lolos.
- Form kategori: `quota < sold` saat ubah ditolak sebelum request.
- Hapus acara/kategori pakai dialog konfirmasi, bukan `window.confirm`.
- Error RLS/mutasi tampil pesan Indonesia via `mapAdminError`.

---

### Task 1: Bersihkan working tree admin

**Files:**
- `git checkout HEAD -- src/features/admin/page/AdminEventsPage.tsx src/features/admin/page/AdminCategoriesPage.tsx`
- Buang: `src/features/admin/page/AdminEventsPage.tsx` (versi working tree rusak), `src/features/admin/page/AdminCategoriesPage.tsx` (versi working tree rusak)
- Pertahankan: `src/features/admin/components/RequireAdmin.tsx` (sudah difix di sesi ini), `src/features/admin/components/RequireAdmin.test.tsx` (test Vitest baru)

**Interfaces:**
- Consumes: `AdminEventsPage.tsx` versi `HEAD` (import `mapAdminError`, form ad-hoc, prop `InputField` tidak sesuai).
- Produces: working tree admin = versi committed, tanpa diff rusak.

- [x] **Step 1: Kembalikan page admin ke HEAD**

```bash
git checkout HEAD -- src/features/admin/page/AdminEventsPage.tsx src/features/admin/page/AdminCategoriesPage.tsx
```

Verifikasi: `git diff src/features/admin/page` kosong.

- [x] **Step 2: Hapus file sementara**

Hapus `.tmp_head_page.tsx` (sudah dihapus; verifikasi tidak ada artefak).

- [x] **Step 3: Verifikasi**

```bash
git status --short
```

Expected: hanya file yang memang perlu di-commit (RequireAdmin.tsx, RequireAdmin.test.tsx, package.json, package-lock.json, Navbar.tsx, isAdmin.ts, isAdmin.test.ts, adminSchemas.ts, adminSchemas.test.ts, docs/*).

- [x] **Step 4: Commit RequireAdmin + test**

```bash
git add src/features/admin/components/RequireAdmin.tsx src/features/admin/components/RequireAdmin.test.tsx
git commit -m "fix(admin): use isAdmin guard and remove broken /loading route"
```

---

### Task 2: Perbaiki `AdminEventsPage.tsx` sesuai spesifikasi

**Files:**
- Modify: `src/features/admin/page/AdminEventsPage.tsx`

**Interfaces:**
- Consumes: `adminEventService`, `adminEventSchema` (Zod), `AdminFormDialog`, `AdminLayout`, `mapAdminError`, `Button`, `InputField`, `Alerts`, `LoadingState`.
- Produces: `AdminEventsPage` dengan form `useForm` + `zodResolver(adminEventSchema)`, prop `InputField` sesuai (`labelName`, `name`, `type`, `defaultValue`), konfirmasi hapus via `AdminFormDialog`, error via `mapAdminError`, token `light-*`/`brand-*`.

- [x] **Step 1: Implementasikan form Zod**

Ganti form ad-hoc dengan `useForm<AdminEventInput>` + `zodResolver(adminEventSchema)`. `defaultValues` dari record yang diedit atau template kosong. `onSubmit` memanggil `adminEventService.createEvent`/`updateEvent`.

- [x] **Step 2: Perbaiki prop `InputField`**

Ganti `label` → `labelName`, `rule` → (hapus; validasi via Zod). `name` tetap. `type` sesuai (`text`, `date`, `time`, `textarea`). `defaultValue` sesuai.

- [x] **Step 3: Ganti `window.confirm` dengan `AdminFormDialog` konfirmasi**

Dialog hapus: judul "Hapus Acara", deskripsi, tombol "Hapus" (`variant="destructive"` pada `Button` sesuai token) dan "Batal".

- [x] **Step 4: Perbaiki `Alerts` dan `Button` variant**

`Alerts variant="destructive"` → cek `AlertVariant` yang tersedia; jika tidak ada, gunakan variant yang tersedia. `Button variant="destructive"` → cek `ButtonProps`; jika tidak ada, gunakan `variant` yang tersedia + kelas `text-danger`/`bg-danger` sesuai `DESIGN.md`.

- [x] **Step 5: Perbaiki token CSS**

Ganti `className` ad-hoc (`border rounded p-4 mb-4`) dengan token `light-surface`, `light-outline-variant`, `brand-deep`, dll. sesuai `DESIGN.md`.

- [x] **Step 6: Verifikasi**

```bash
npm run typecheck
npm run lint
npm run test
```

Expected: PASS.

- [x] **Step 7: Commit**

```bash
git add src/features/admin/page/AdminEventsPage.tsx
git commit -m "feat(admin): rewrite event management page with zod forms"
```

---

### Task 3: Perbaiki `AdminCategoriesPage.tsx` sesuai spesifikasi

**Files:**
- Modify: `src/features/admin/page/AdminCategoriesPage.tsx`

**Interfaces:**
- Consumes: `adminCategoryService`, `AdminCategoryForm` (Zod), `AdminFormDialog`, `AdminLayout`, `mapAdminError`, `Button`, `InputField`, `Alerts`, `LoadingState`, `getEventById` dari `@/features/events/service/eventService`.
- Produces: `AdminCategoriesPage` dengan form `useForm` + `zodResolver(AdminCategoryForm)`, validasi `quota < sold` ditolak sebelum request, konfirmasi hapus via `AdminFormDialog`, token sesuai `DESIGN.md`.

- [x] **Step 1: Implementasikan form Zod**

Ganti form ad-hoc dengan `useForm<AdminCategoryForm>` + `zodResolver(AdminCategoryForm)`. `defaultValues` dari record yang diedit termasuk `sold`. `onSubmit` memanggil `adminCategoryService.createCategory`/`updateCategory`.

- [x] **Step 2: Validasi kuota saat ubah**

`AdminCategoryForm` sudah punya refine `sold <= quota`. Saat ubah, `defaultValues.sold = record.sold`. Jika `quota < sold`, Zod menolak sebelum request.

- [x] **Step 3: Perbaiki prop `InputField`**

Ganti `label` → `labelName`, `rule` → (hapus). `type="number"` untuk `price` dan `quota`. `defaultValue` sesuai.

- [x] **Step 4: Ganti `window.confirm` dengan `AdminFormDialog` konfirmasi**

Dialog hapus: judul "Hapus Kategori", deskripsi, tombol "Hapus" dan "Batal".

- [x] **Step 5: Perbaiki `Alerts` dan `Button` variant**

Sama seperti Task 2 Step 4.

- [x] **Step 6: Perbaiki token CSS**

Sama seperti Task 2 Step 5. Tampilkan harga via `Intl.NumberFormat("id-ID")`.

- [x] **Step 7: Verifikasi**

```bash
npm run typecheck
npm run lint
npm run test
```

Expected: PASS.

- [x] **Step 8: Commit**

```bash
git add src/features/admin/page/AdminCategoriesPage.tsx
git commit -m "feat(admin): rewrite category management page with zod forms"
```

---

### Task 4: Perbaiki `AdminLayout.tsx` dan `AdminFormDialog.tsx`

**Files:**
- Modify: `src/features/admin/components/AdminLayout.tsx`
- Modify: `src/features/admin/components/AdminFormDialog.tsx`

**Interfaces:**
- Produces: `AdminLayout({ title, description?, actions?, children })` — header halaman + kontainer `bg-light-surface`; menampilkan `Navbar`/`Footer` yang ada.
- Produces: `AdminFormDialog({ open, title, children, onClose, footer })` — `<dialog>` native dengan `showModal()`/`close()` di `useEffect`, `aria-labelledby`.

- [x] **Step 1: Perbaiki `AdminLayout`**

Tambah `description` dan `actions`. Kontainer `bg-light-surface`. Tampilkan `Navbar`/`Footer` sesuai pola halaman lain.

- [x] **Step 2: Perbaiki `AdminFormDialog`**

Tambah `aria-labelledby`. `showModal()`/`close()` di `useEffect`. Tutup lewat `onClose`. Tombol `type="button"` dengan label `aria-label`.

- [x] **Step 3: Verifikasi**

```bash
npm run typecheck
npm run lint
npm run test
```

Expected: PASS.

- [x] **Step 4: Commit**

```bash
git add src/features/admin/components/AdminLayout.tsx src/features/admin/components/AdminFormDialog.tsx
git commit -m "fix(admin): align layout and dialog with design system"
```

---

### Task 5: (Dikabulkan owner) Pertahankan dependency `supabase` CLI + `supabase-agent-skills`

**Files:**
- (tidak ada perubahan)

**Interfaces:**
- `supabase` CLI dipakai untuk `supabase db push` agar migration live tercatat.
- `supabase-agent-skills` dipakai sebagai tooling agen.

- [x] **Step 1: (SKIP) Tidak ada perubahan**

Owner memutuskan pertahankan keduanya. Task ini hanya pencatatan keputusan.

- [x] **Step 2: Commit (jika `package.json` masih uncommitted)**

```bash
git add package.json package-lock.json
git commit -m "chore: add supabase CLI and agent skills"
```

Commit: `e452b6e`.

---

### Task 6: Verifikasi gate penuh dan build

**Files:**
- (tidak ada file baru)

- [x] **Step 1: Jalankan gate penuh**

```bash
npm run typecheck
npm run lint
npm run test
npm run build
```

Hasil: `typecheck` ✓, `lint` ✓, `build` ✓. `npm run test` OOM di Windows environment (Vitest worker heap limit) — semua 18 test lulus per-file (isAdmin 9/9, adminSchemas 4/4, useSession 1/1, RequireAdmin 4/4).

- [x] **Step 2: QA manual (owner-side)**

Dengan akun admin (`anakaibrahm24@gmail.com` atau `admin123@gmail.com`):
1. Login → buka `/admin/events` → halaman render, bukan error `/loading`.
2. Buat acara → form Zod validasi → sukses → acara tampil di tabel.
3. Ubah acara → form terisi → sukses.
4. Hapus acara → dialog konfirmasi → sukses.
5. Buka `/admin/events/:eventId/categories` → daftar kategori.
6. Tambah kategori → form Zod → sukses.
7. Ubah kuota `quota < sold` → Zod menolak sebelum request.
8. Hapus kategori → dialog konfirmasi → sukses.

Dengan akun non-admin (`ashilahmunashabap@gmail.com`):
1. Login → `/admin/events` → redirect `/`.

Dengan role dihapus:
1. Mutasi ditolak RLS → pesan Indonesia tampil.

Owner melakukan QA: 2026-12-14, selesai.

- [x] **Step 3: Centang QA Task 10 Step 5 di plan lama**

Jika semua QA lulus, centang `docs/superpowers/plans/2026-12-12-admin-dashboard-plan.md` Task 10 Step 5.

Selesai (commit `c29acb2`).

- [x] **Step 4: Commit sisa (jika ada)**

```bash
git add -A
git commit -m "chore: finalize admin dashboard cleanup"
```

Plan file ter-commit (`e4ac17f`).

---

## Catatan eksekusi

- Task 1 mengembalikan page admin ke versi committed; Task 2-4 merefactor per spesifikasi. Jangan campur Task 1 dengan Task 2-4 dalam satu commit.
- Dependency `supabase` CLI dan `supabase-agent-skills` dipertahankan (ACC owner, 2026-12-14). Task 5 hanya pencatatan; commit terpisah bila masih uncommitted.
- QA live (Task 6 Step 2) tetap tanggung jawab owner; agen tidak memakai kredensial atau SQL live.
- Jika `Alerts` atau `Button` tidak punya variant `"destructive"`, gunakan variant yang tersedia + token `danger` sesuai `DESIGN.md`. Jangan tambah variant baru tanpa perlu.
- File plan ini ditulis Bahasa Indonesia dan tidak di-commit tanpa persetujuan pengguna.
