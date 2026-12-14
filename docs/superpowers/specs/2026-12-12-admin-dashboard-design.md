# Desain: Admin Dashboard (F-13, v1.1)

Tanggal: 2026-12-12
Branch rencana: `feat/f-13-admin-dashboard`

## Tujuan

Menyelesaikan F-13 (CRUD acara dan kategori/tribun) sebagai satu kesatuan dengan
pembersihan teknis: gate `tsc`/`lint` hijau, scaffolding admin rusak dibuang, dan
dead code legacy dihapus. Fitur admin menjadi satu-satunya cara tulis katalog selain
Supabase Dashboard.

## Kondisi saat ini

- `src/features/admin/` berisi 2 halaman + 2 service yang **tidak dapat dikompilasi**:
  import `@/components/ui/dialog` tidak ada, `zodResolver` diberi objek fungsi, dan
  halaman tidak terdaftar di `src/App.tsx`.
- `src/components/admin/protectedRoute.tsx` tidak direferensikan.
- `src/features/users/` dan `src/services/userService.ts` legacy tanpa referensi aktif.
- `src/lib/utiils.ts` typo dan dipakai beberapa komponen.
- `npx tsc -b` gagal hanya karena modul admin; `npm run lint` gagal di modul admin
  ditambah 49 error pre-existing di `.agents/skills/**` yang di luar scope.

## Keputusan (disetujui)

1. **Otorisasi:** role disimpan di `auth.app_metadata.role = 'admin'` (server-side,
   tidak dapat diubah client). Guard UI membaca `session.user.app_metadata.role`;
   penegakan sebenarnya di RLS. Tanpa tabel `profiles`.
2. **Cakupan:** CRUD `events` + CRUD `ticket_categories` (nama, harga, kuota).
   Order/tiket di luar scope.
3. **Kebersihan:** dead code lama dihapus, bukan dipertahankan.
4. **Modal:** memakai `<dialog>` native lewat pola `OrderDetailDialog`, bukan dependency
   dialog baru. `Drawer` yang ada dipakai hanya jika layout memang butuh panel samping.
5. **Tidak ada dependency baru.** Semua UI memakai komponen shared dan token kanonik
   (`light-*`, `brand-*`) dari `DESIGN.md`.

## Arsitektur

```
AdminEventsPage ─┐
                 ├─ adminEventService / adminCategoryService (src/features/admin/service)
AdminCategories ─┘            │
                              └─ supabase (RLS: is_admin())
```

- RLS menjadi satu-satunya otorisasi tulis. Policy baru hanya mengizinkan
  `insert/update/delete` untuk `authenticated` yang `is_admin()`.
- `is_admin()` membaca `auth.jwt() -> 'app_metadata' ->> 'role' = 'admin'`.
- UI guard (`RequireAdmin`) hanya pengalaman pengguna: menyembunyikan tautan dan
  mengalihkan non-admin; bukan pengaman.
- Service memetakan snake_case DB ↔ camelCase TS dan melempar error Supabase mentah;
  halaman menerjemahkan lewat `mapAdminError`.

## Perubahan skema

Tabel tidak berubah. Tambahan:

```sql
create or replace function public.is_admin() returns boolean
language sql stable as $$
  select coalesce((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false);
$$;
```

Policy baru untuk `events` dan `ticket_categories`:
`admin_insert`, `admin_update`, `admin_delete` → `for all to authenticated using (public.is_admin()) with check (public.is_admin())`.
Grant `insert, update, delete` pada kedua tabel ke `authenticated`; RLS tetap penentu.

Migration baru: `supabase/migrations/0002_admin_policies.sql`. `0001_init.sql` tidak diubah.

## Alur pengguna

- Navbar menampilkan tautan **Admin** hanya bila `isAdmin`.
- `/admin/events`: tabel acara (judul, tipe, tanggal, venue, jumlah kategori) + tombol
  **Tambah Acara**, **Ubah**, **Hapus** (konfirmasi dialog).
- `/admin/events/:eventId/categories`: tabel tribun (nama, harga, kuota, terjual, sisa)
  + CRUD.
- Non-admin membuka `/admin/*` → dialihkan ke `/`; belum login → `/login` dengan `from`.
- Hapus acara yang sudah punya order ditolak oleh FK `on delete restrict`; UI menampilkan
  pesan Indonesia, bukan crash.

## Risiko

| Risiko | Mitigasi |
|---|---|
| Owner lupa set `app_metadata.role` | Langkah QA terdokumentasi; halaman menampilkan pesan "Akun ini bukan admin." |
| Hapus kategori yang sudah terjual | Konfirmasi eksplisit + pesan error FK |
| Edit kuota di bawah `sold` | Zod: `quota >= sold` saat ubah (nilai `sold` dari record) |
| Client memalsukan role | RLS `is_admin()` membaca JWT server-side; UI guard bukan pengaman |
| Gate kembali merah | `typecheck` + `lint` dijalankan di setiap task |

## Di luar scope

- Lihat/manage order dan tiket.
- Upload gambar acara (tetap URL).
- Role lain (operator, finance), audit log, pagination server-side.
