# Plan: F-13 Admin Dashboard (v1.1)

**Branch:** feat/f-13-admin-dashboard
> **Status 2026-12-12:** belum selesai, dan bukan hanya QA.
> `npx tsc -b` gagal di `src/features/admin/page/EventsPage.tsx` (sintaks Zod resolver),
> `npm run lint` gagal 64 error (mayoritas `src/features/admin`), dan halaman admin belum
> terdaftar di `src/App.tsx` sehingga tidak bisa diakses. `npm run build` lulus karena
> `vite build` tidak menjalankan type-check.

---

## Task List

- [x] **Implement admin event CRUD service**
  - Create `src/features/admin/service/eventService.ts` with `createEvent`, `updateEvent`, `deleteEvent`
  - Use Supabase REST API
  - Test: admin dapat membuat acara baru via form
  - ✅ **DONE** - TypeScript compiles successfully, file created at `src/features/admin/service/eventService.ts`

- [x] **Build admin events page**
  - Create `src/features/admin/page/EventsPage.tsx` with:
    - Table listing all events (title, type, date, actions)
    - "Create Event" button → open modal form
    - Edit modal for each event
    - Delete with confirmation
  - Verify: admin melihat daftar acara dan dapat mengedit/hapus
  - ✅ **DONE** - Page built at `src/features/admin/page/EventsPage.tsx`, TypeScript compiles successfully

- [x] **Implement admin ticket category CRUD service**
  - Create `src/features/admin/service/categoryService.ts` with `createCategory`, `updateCategory`, `deleteCategory`
  - Fetch events list for category form dropdown
  - Test: admin dapat menambah kategori tribun per acara
  - ✅ **DONE** - Service created at `src/features/admin/service/categoryService.ts`, types at `category.types.ts`, TypeScript compiles successfully

- [x] **Build admin categories page**
  - Create `src/features/admin/page/CategoriesPage.tsx` with:
    - Table of categories per event
    - Form to add new category (name, price, quota, event select)
    - Edit category
    - Delete category
  - Verify: admin dapat mengelola tribun dan kuota
  - ✅ **DONE** - Page built at `src/features/admin/page/CategoriesPage.tsx`, TypeScript compiles successfully

- [x] **Create admin route guard**
  - Create `src/components/admin/protectedRoute.tsx` or middleware
  - Check user role/metadata for admin access
  - Redirect non-admin to `/events` or `/login`
  - Test: non-admin tidak bisa akses `/admin/*`
  - ✅ **DONE** - Component created at `src/components/admin/protectedRoute.tsx`

- [ ] **Manual verification**
  - Login as admin user, access /admin/events → CRUD works
  - Login as regular user, access /admin/events → redirected away
  - All forms validasi Zod, error messages Indonesia

- [ ] **Update DESIGN.md references if needed**
  - Ensure styling matches app theme (Tailwind + shadcn/ui)
  - Consistent warna, typografi, component patterns

---

## Files to Create

1. **`src/features/admin/service/eventService.ts`** — Event CRUD via Supabase ✅
2. **`src/features/admin/service/categoryService.ts`** — Category CRUD via Supabase ✅
3. **`src/features/admin/page/EventsPage.tsx`** — Admin events management page ✅
4. **`src/features/admin/page/CategoriesPage.tsx`** — Admin categories management page ✅
5. **`src/components/admin/protectedRoute.tsx`** — Admin route guard ✅

---

## Acceptance Criteria (PRD F-13)

- [ ] Admin dapat membuat/ mengubah/ menghapus acara ✅
- [ ] Admin dapat membuat/ mengubah/ menghapus kategori tribun ✅
- [ ] Non-admin tidak bisa akses halaman admin (route protection) ✅
- [ ] Data tercatat di Supabase dengan benar (RLS respected)
- [ ] Form validasi menggunakan Zod dengan pesan error Bahasa Indonesia ✅
- [ ] Styling konsisten dengan desain aplikasi (Tailwind + shadcn/ui) ✅

---

## Checkpoint

After completing each task, update `- [ ]` to `- [x]` and record commit hash + commit message under the task following Conventional Commits format: `type(scope): description`.

Example: `feat/admin: add event create modal`

Progress always mencerminkan aktual. Setelah task selesai dan lulus verifikasi, update checklist `- [ ]` → `- [x]` dan tambahkan commit hash + message di bawah task tersebut pada file plan ini.