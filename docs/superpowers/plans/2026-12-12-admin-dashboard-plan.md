# Admin Dashboard (F-13) Implementation Plan

> **Untuk pekerja agen:** WAJIB memakai sub-skill `subagent-driven-development` (disarankan) atau `executing-plans` untuk mengerjakan plan ini task-per-task. Step memakai checkbox (`- [ ]`) untuk tracking.

Branch: `feat/f-13-admin-dashboard`

**Tujuan:** Menyelesaikan F-13 (CRUD acara + kategori/tribun) dengan gate `tsc`/`lint` hijau, scaffolding admin rusak dibuang, dan dead code legacy dihapus.

**Arsitektur:** Otorisasi tulis lewat RLS baru `is_admin()` yang membaca `auth.app_metadata.role`. UI admin memakai guard `RequireAdmin` dan service layer `src/features/admin/service/*` yang memetakan snake_case ↔ camelCase. Modal memakai `<dialog>` native mengikuti pola `OrderDetailDialog`.

**Tech Stack:** React 19, TypeScript 5.7 strict, React Router 7, React Hook Form + Zod, Supabase JS, Tailwind CSS 4, Vitest + Testing Library (sudah ada di devDependencies).

**Spesifikasi:** `docs/superpowers/specs/2026-12-12-admin-dashboard-design.md`

## Global Constraints

- Branch `feat/f-13-admin-dashboard`; commit Conventional Commits Bahasa Inggris, satu task satu commit, hanya setelah verifikasi lulus.
- Jangan commit tanpa persetujuan pengguna. Jangan sentuh perubahan pengguna di working tree.
- Teks UI Bahasa Indonesia. Token kanonik `light-*`/`brand-*` dari `src/app.css` dan `DESIGN.md`; tanpa nilai ad-hoc.
- Tanpa dependency baru, tanpa service role key, tanpa mengedit `supabase/migrations/0001_init.sql`.
- Akses Supabase hanya lewat service; komponen tidak memanggil `src/lib/supabase.ts`.
- TypeScript strict: tanpa `any`, tanpa `@ts-ignore`, tanpa `@ts-expect-error`.
- Gate per task: `npm run typecheck`, `npm run lint`, `npm run test`; build penuh di task akhir.
- QA live (apply migration, set role, klik alur) tetap tanggung jawab owner; agen tidak memakai kredensial atau SQL live.

## Review Focus

- Reveal via URL: non-admin membuka `/admin/events` → dialihkan, bukan melihat data.
- Write tanpa role: request `insert` dari client non-admin → ditolak RLS, pesan Indonesia.
- Hapus acara ber-order: FK `restrict` → pesan jelas, tidak ada state setengah jadi.
- Kuota di bawah terjual: `quota < sold` saat ubah → validasi menolak sebelum request.
- Role salah bentuk: `app_metadata.role = "Admin"` atau `["admin"]` → guard tidak lolos.

---

### Task 1: Gate hygiene dan pembersihan dead code

**Files:**
- Delete: `src/features/admin/page/EventsPage.tsx`, `src/features/admin/page/CategoriesPage.tsx`, `src/features/admin/service/eventService.ts`, `src/features/admin/service/categoryService.ts`, `src/features/admin/service/category.types.ts`, `src/components/admin/protectedRoute.tsx`, `src/features/users/`, `src/services/userService.ts`
- Rename: `src/lib/utiils.ts` → `src/lib/utils.ts` (+ semua import `@/lib/utiils`)
- Modify: `eslint.config.js`, `package.json`, `vite.config.ts`

**Interfaces:**
- Produces: script `typecheck` = `tsc -b`, `test` = `vitest run`; konfigurasi `test` di `vite.config.ts` dengan `environment: "jsdom"`.
- Produces: `src/lib/utils.ts` tetap mengekspor `cn`.

- [x] **Step 1: Hapus file dan folder mati**

Hapus persis daftar di Files. Pastikan tidak ada import aktif:

```bash
git grep -n "features/users\|services/userService\|components/admin/protectedRoute" -- src
```

Expected: tanpa output.

- [x] **Step 2: Rename util**

```bash
git mv src/lib/utiils.ts src/lib/utils.ts
git grep -n "@/lib/utiils" -- src
```

Ganti setiap import menjadi `@/lib/utils`. Expected setelah ganti: grep tanpa output.

- [x] **Step 3: Batasi lint ke kode proyek**

Di `eslint.config.js`, ubah `{ ignores: ['dist'] }` menjadi
`{ ignores: ['dist', '.agents/**', 'node_modules/**'] }`.

- [x] **Step 4: Tambah script dan konfigurasi test**

`package.json`: `"typecheck": "tsc -b"`, `"test": "vitest run"`.
`vite.config.ts`: tambah blok `test: { environment: "jsdom", include: ["src/**/*.test.{ts,tsx}"] }` dan `/// <reference types="vitest/config" />` di baris pertama.

- [x] **Step 5: Verifikasi gate**

```bash
npm run typecheck
npm run lint
npm run test
```

Expected: ketiganya exit 0 (test boleh "no test files found" hanya jika belum ada file test; task berikutnya menambah test).

- [x] **Step 6: Commit**

```bash
git add -A
git commit -m "chore: remove dead admin scaffolding and legacy user code"
```

---

### Task 2: Helper role admin dan provider sesi

**Files:**
- Create: `src/features/admin/auth/isAdmin.ts`
- Create: `src/features/admin/auth/isAdmin.test.ts`
- Modify: `src/hooks/useSession.ts`

**Interfaces:**
- Produces: `isAdmin(user: { app_metadata?: Record<string, unknown> } | null): boolean` — `true` hanya bila `user.app_metadata.role === "admin"` (string, case-sensitive).
- Produces: `useSession()` mengembalikan `isAdmin: boolean` di samping field lama.

- [x] **Step 1: Tulis test yang gagal**

`isAdmin.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { isAdmin } from "./isAdmin";

describe("isAdmin", () => {
  it("accepts app_metadata.role === 'admin'", () => {
    expect(isAdmin({ app_metadata: { role: "admin" } })).toBe(true);
  });
  it.each([null, undefined, {}, { app_metadata: {} }, { app_metadata: { role: "Admin" } }, { app_metadata: { role: ["admin"] } }])(
    "rejects %o",
    (value) => expect(isAdmin(value as never)).toBe(false),
  );
});
```

- [x] **Step 2: Jalankan test, pastikan gagal**

Run: `npm run test -- src/features/admin/auth/isAdmin.test.ts`
Expected: FAIL karena `isAdmin` belum ada.

- [x] **Step 3: Implementasikan helper**

`src/features/admin/auth/isAdmin.ts`: tipe input minimal `{ app_metadata?: Record<string, unknown> } | null`, return `user?.app_metadata?.role === "admin"`.

- [x] **Step 4: Ekspos di `useSession`**

Import `isAdmin` dan kembalikan `isAdmin: isAdmin(session?.user ?? null)`.

- [x] **Step 5: Verifikasi**

Run: `npm run test -- src/features/admin/auth/isAdmin.test.ts && npm run typecheck`
Expected: PASS.

- [x] **Step 6: Commit**

```bash
git add src/features/admin/auth src/hooks/useSession.ts
git commit -m "feat(admin): derive admin flag from app metadata role"
```

---

### Task 3: Migration policy admin

**Files:**
- Create: `supabase/migrations/0002_admin_policies.sql`

**Interfaces:**
- Produces: `public.is_admin() returns boolean` (stable, membaca JWT).
- Produces: policy `events_admin_all`, `ticket_categories_admin_all` (`for all to authenticated using/with check is_admin()`).
- Consumes: tabel `0001_init.sql`.

- [x] **Step 1: Tulis migration**

Isi file: `create or replace function public.is_admin()` sesuai desain; `grant execute ... to authenticated`; dua policy `for all to authenticated`; `grant insert, update, delete on public.events, public.ticket_categories to authenticated`. Tanpa `service_role`.

- [x] **Step 2: Verifikasi sintaks lokal**

Run: `Select-String -Path supabase/migrations/0002_admin_policies.sql -Pattern 'is_admin|policy|grant'`
Expected: memuat definisi fungsi, dua policy, dan grant; tidak memuat `service_role`.

- [x] **Step 3: Serahkan apply ke owner**

Jangan jalankan SQL. Catat di plan bawah task ini bahwa apply + assertion RLS adalah QA owner-side.

- [x] **Step 4: Commit**

```bash
git add supabase/migrations/0002_admin_policies.sql
git commit -m "feat(admin): add rl policies for admin writes"
```

---

### Task 4: Schema validasi dan tipe input admin

**Files:**
- Create: `src/features/admin/types/admin.types.ts`
- Create: `src/features/admin/schemas/adminSchemas.ts`
- Create: `src/features/admin/schemas/adminSchemas.test.ts`

**Interfaces:**
- Produces: `AdminEventInput` = `{ type: EventType; title; subtitle; eventDate; eventTime; timeZone; venue; description; imageUrl: string | null }` (semua string kecuali `type`, `imageUrl`).
- Produces: `AdminCategoryInput` = `{ name: string; price: number; quota: number }`; form memakai `AdminCategoryForm = AdminCategoryInput & { sold: number }`.
- Produces: `adminEventSchema`, `adminCategorySchema`, tipe `AdminEventForm`, `AdminCategoryForm`.

- `adminCategorySchema` memvalidasi `AdminCategoryForm` dan menolak `quota < sold`. `adminCategoryService` menerima `AdminCategoryInput` (tanpa `sold`).

- [x] **Step 1: Tulis test yang gagal**

`adminSchemas.test.ts` menguji: judul kosong ditolak; `eventTime` `"25:00"` ditolak, `"19:30"` lolos; `imageUrl` `""` → `null`; `price` negatif ditolak; `quota: 5, sold: 10` ditolak; `quota: 10, sold: 5` lolos.

- [x] **Step 2: Jalankan test, pastikan gagal**

Run: `npm run test -- src/features/admin/schemas/adminSchemas.test.ts`
Expected: FAIL (modul belum ada).

- [x] **Step 3: Implementasikan tipe dan schema**

Zod dengan pesan Bahasa Indonesia; `timeZone` default `"WIB"`, `subtitle`/`description` default `""`, `imageUrl` transform string kosong → `null`; regex jam `/^([01]\d|2[0-3]):[0-5]\d$/`.

- [x] **Step 4: Verifikasi**

Run: `npm run test -- src/features/admin/schemas/adminSchemas.test.ts && npm run typecheck`
Expected: PASS.

- [x] **Step 5: Commit**

```bash
git add src/features/admin/types src/features/admin/schemas
git commit -m "feat(admin): add event and category validation schemas"
```

---

### Task 5: Service admin untuk acara dan kategori

**Files:**
- Create: `src/features/admin/service/eventService.ts`
- Create: `src/features/admin/service/categoryService.ts`
- Create: `src/features/admin/service/errorMapper.ts`

**Interfaces:**
- Produces: `adminEventService` = `listEvents(): Promise<EventRecord[]>`, `createEvent(input: AdminEventInput): Promise<EventRecord>`, `updateEvent(id: string, input: AdminEventInput): Promise<EventRecord>`, `deleteEvent(id: string): Promise<void>`.
- Produces: `adminCategoryService` = `listCategories(eventId: string): Promise<EventCategoryRecord[]>`, `createCategory(eventId: string, input: AdminCategoryInput): Promise<EventCategoryRecord>`, `updateCategory(id: string, input: AdminCategoryInput): Promise<EventCategoryRecord>`, `deleteCategory(id: string): Promise<void>`.
- Produces: `mapAdminError(error: unknown): string` → pesan Indonesia untuk `23503` (masih dipakai), `23505` (duplikat nama kategori), `42501`/`PGRST301` (bukan admin / sesi habis), fallback `"Gagal menyimpan data. Coba lagi."`.
- Consumes: `EventRecord`/`EventCategoryRecord` dari `@/features/events/types/event.types`.

- [x] **Step 1: Implementasikan `errorMapper.ts`**

Baca `error.code` dan `error.message`; kembalikan pesan Bahasa Indonesia; tanpa `console.log`.

- [x] **Step 2: Implementasikan `eventService.ts`**

`listEvents` query `events` `.select("*, ticket_categories(id)")` order `event_date, event_time`, map ke `EventRecord` dengan `categories: []`. `create/update` memetakan camelCase → snake_case (`eventDate → event_date`, dst). `deleteEvent` memakai `.delete().eq("id", id)`.

- [x] **Step 3: Implementasikan `categoryService.ts`**

`listCategories(eventId)` query `ticket_categories` `.eq("event_id", eventId)` order `price desc`, map ke `EventCategoryRecord` termasuk `remaining: quota - sold`. `createCategory` mengirim `{ event_id, name, price, quota }` (tanpa `sold`, default DB 0). `updateCategory` hanya `{ name, price, quota }`.

- [x] **Step 4: Verifikasi**

Run: `npm run typecheck && npm run lint`
Expected: PASS.

- [x] **Step 5: Commit**

```bash
git add src/features/admin/service
git commit -m "feat(admin): add event and category crud services"
```

---

### Task 6: Guard rute admin

**Files:**
- Create: `src/features/admin/components/RequireAdmin.tsx`
- Create: `src/features/admin/components/RequireAdmin.test.tsx`

**Interfaces:**
- Produces: `RequireAdmin({ children })` — saat `isLoading` render `LoadingState overlay message="Memuat sesi..."`; belum login → `<Navigate to="/login" state={{ from }}>`; login tapi bukan admin → `<Navigate to="/" replace />`; admin → children.

- [x] **Step 1: Tulis test yang gagal**

Mock `@/hooks/useSession`; tiga kasus: bukan admin → redirect `/`; admin → children tampil; belum login → redirect `/login`. Render di dalam `MemoryRouter`.

- [x] **Step 2: Jalankan test, pastikan gagal**

Run: `npm run test -- src/features/admin/components/RequireAdmin.test.tsx`
Expected: FAIL.

- [x] **Step 3: Implementasikan komponen**

Pola sama dengan `src/components/RequireAuth.tsx`, tambah cabang `!isAdmin`.

- [x] **Step 4: Verifikasi**

Run: `npm run test -- src/features/admin/components/RequireAdmin.test.tsx && npm run typecheck`
Expected: PASS.

- [x] **Step 5: Commit**

```bash
git add src/features/admin/components
git commit -m "feat(admin): guard admin routes by role"
```

---

### Task 7: Layout dan form dialog admin

**Files:**
- Create: `src/features/admin/components/AdminLayout.tsx`
- Create: `src/features/admin/components/AdminFormDialog.tsx`

**Interfaces:**
- Produces: `AdminLayout({ title, description?, actions?, children })` — header halaman + kontainer `bg-light-surface`; menampilkan `Navbar`/`Footer` yang ada.
- Produces: `AdminFormDialog({ open, title, children, onClose, footer })` — `<dialog>` native dengan `showModal()`/`close()` di `useEffect`, `aria-labelledby`.

- [x] **Step 1: Implementasikan kedua komponen**

Token `light-*`/`brand-*`; tutup lewat `onClose`; tombol `type="button"` dengan label `aria-label`.

- [x] **Step 2: Verifikasi**

Run: `npm run typecheck && npm run lint`
Expected: PASS.

- [x] **Step 3: Commit**

```bash
git add src/features/admin/components
git commit -m "feat(admin): add admin layout and form dialog"
```

---

### Task 8: Halaman kelola acara

**Files:**
- Create: `src/features/admin/page/AdminEventsPage.tsx`

**Interfaces:**
- Consumes: `adminEventService`, `adminEventSchema`, `AdminFormDialog`, `AdminLayout`, `showToast`/`Alerts`, `Button`, `InputField`, `LoadingState`.
- Produces: `AdminEventsPage` dengan tabel acara, aksi tambah/ubah/hapus, dan tautan ke `/admin/events/:eventId/categories`.

- [x] **Step 1: Implementasikan halaman**

State: `events`, `isLoading`, `error`, `dialogOpen`, `editing`. Form memakai `useForm` + `zodResolver(adminEventSchema)`. Hapus memakai `AdminFormDialog` konfirmasi; sukses memanggil `listEvents()` ulang. Error via `mapAdminError`.

- [x] **Step 2: Verifikasi**

Run: `npm run typecheck && npm run lint`
Expected: PASS.

- [x] **Step 3: Commit**

```bash
git add src/features/admin/page/AdminEventsPage.tsx
git commit -m "feat(admin): add event management page"
```

---

### Task 9: Halaman kelola kategori

**Files:**
- Create: `src/features/admin/page/AdminCategoriesPage.tsx`

**Interfaces:**
- Consumes: `adminCategoryService`, `adminCategorySchema`, `useParams<{ eventId: string }>`, `getEventById` dari `@/features/events/service/eventService`.
- Produces: `AdminCategoriesPage` dengan tabel tribun (nama, harga, kuota, terjual, sisa) + CRUD, dan tautan kembali ke `/admin/events`.

- [x] **Step 1: Implementasikan halaman**

Validasi kuota memakai `sold` record saat ubah (`zodResolver` menerima nilai `sold` lewat `defaultValues`). Harga ditampilkan `Intl.NumberFormat("id-ID")`; input harga berupa number. Hapus dengan konfirmasi.

- [x] **Step 2: Verifikasi**

Run: `npm run typecheck && npm run lint`
Expected: PASS.

- [x] **Step 3: Commit**

```bash
git add src/features/admin/page/AdminCategoriesPage.tsx
git commit -m "feat(admin): add category management page"
```

---

### Task 10: Wiring rute, tautan navbar, dan verifikasi akhir

**Files:**
- Modify: `src/App.tsx`, `src/components/Navbar.tsx`, `README.md`
- Modify: `docs/superpowers/plans/2026-12-05-plan-f-13-admin-dashboard.md` (status plan lama)

**Interfaces:**
- Consumes: `AdminEventsPage`, `AdminCategoriesPage`, `RequireAdmin`, `RequireAuth`.
- Produces: route `/admin/events` dan `/admin/events/:eventId/categories`; tautan **Admin** di navbar hanya bila `isAdmin`.

- [x] **Step 1: Daftarkan rute**

Bungkus dengan `RequireAuth` lalu `RequireAdmin`; rute admin diletakkan sebelum catch-all (tidak ada catch-all saat ini).

- [x] **Step 2: Tautan navbar**

Tambahkan tautan Admin di `Navbar` dengan kondisi `isAdmin` (dari `useSession`); jangan ubah menu yang ada.

- [x] **Step 3: Dokumentasikan operasi admin di `README.md`**

Bagian singkat: set `app_metadata.role = 'admin'` via Supabase Dashboard/SQL, apply `0002_admin_policies.sql`, route admin, dan batasan (QR/order belum dikelola dari UI).

- [x] **Step 4: Verifikasi gate penuh**

```bash
npm run typecheck
npm run lint
npm run test
npm run build
```

Expected: semua exit 0. `vite build` boleh menampilkan warning chunk >500 kB.

- [x] **Step 5: QA manual (owner-side)**

Dengan akun ber-role admin: buat acara, ubah, hapus acara tanpa order, tambah kategori, ubah kuota, hapus kategori. Dengan akun non-admin: `/admin/events` dialihkan ke `/`. Dengan `role` dihapus: mutasi ditolak RLS dan pesan Indonesia tampil.

- [x] **Step 6: Commit**

```bash
git add src/App.tsx src/components/Navbar.tsx README.md docs/superpowers/plans/2026-12-05-plan-f-13-admin-dashboard.md
git commit -m "feat(admin): wire admin routes and navigation"
```

---

## Catatan eksekusi

- Task 3 tidak dapat diverifikasi penuh tanpa Supabase; apply migration dan assertion RLS dilakukan owner. Jangan mencentang langkah QA live sebelum owner memberi bukti.
- Plan lama `2026-12-05-plan-f-13-admin-dashboard.md` ditandai selesai penuh hanya setelah Task 10 Step 5 lulus.
- **QA manual owner-side selesai (2026-12-14)**: admin CRUD, non-admin redirect, RLS rejection divalidasi.