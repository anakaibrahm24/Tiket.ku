# Desain: Skeleton Loading untuk Seluruh Page Data

- **Tanggal:** 2026-12-24
- **Status:** Menunggu persetujuan
- **Branch:** sesuai instruksi pengguna, dikerjakan di branch aktif saat ini (bukan branch baru)

## Tujuan

Ganti semua state loading "kosong" (spinner full-page, teks polos, blok pulse ad-hoc)
dengan **skeleton loading** yang cerminan layout halaman aslinya, supaya:

1. Halaman terasa lebih cepat (performa persepsi) — struktur sudah terlihat saat data dimuat.
2. Tidak ada lompatan layout (CLS) saat data tiba.
3. Satu primitif `Skeleton` bersama menggantikan 3 pola ad-hoc yang tersebar
   (`LoadingState` overlay, blok `animate-pulse` inline di EventsPage/EventDetailPage,
   dan paragraf "Memuat..." di page admin).

## Non-goal

- **TIDAK** mengganti spinner di tombol submit (standar AGENTS.md: tombol async tetap
  disabled + spinner, mis. `isSubmitting` di CheckoutPage).
- **TIDAK** mengubah auth gate `RequireAuth`/`RequireAdmin` ("Memuat sesi...") —
  state blocking pendek, tetap pakai `LoadingState` overlay.
- **TIDAK** menambah dependency baru (keputusan menolak `skullet` 0.0.3, lihat Approaches).
- **TIDAK** mengubah logika fetch, service, atau tipe data — hanya render state loading.
- **TIDAK** menambah animasi reveal (crossfade/sweep) di luar `animate-pulse`.

## Constraints

- Warna skeleton wajib dari token DESIGN.md yang sudah ada: `light-surface-container`
  (latar blok) — konsisten dengan blok ad-hoc yang sudah dipakai.
- TypeScript strict, tanpa `any`.
- Komponen bersama masuk `src/components/`; skeleton spesifik fitur masuk
  `src/features/<fitur>/components/`.
- Teks UI Bahasa Indonesia.

## Approaches

| Opsi | Deskripsi | Trade-off | Keputusan |
|------|-----------|-----------|-----------|
| **A. Primitif `Skeleton` sendiri** | 1 komponen dasar (`div` + `animate-pulse` + token warna) + layout skeleton per page | ~30 baris primitif; layout skeleton digambar manual mengikuti layout asli; nol dependency | **Dipilih** |
| B. Package `skullet` | Skeleton terukur dari konten + reveal animation | Dependency 0.0.3 (umur 2 bulan, 1 maintainer), perlu provider + theming + objek sample per tipe + persist shape di storage + `forgetShapes()` saat logout | Ditolak; bisa dievaluasi ulang nanti (swap terpusat di komponen `Skeleton`) |

## Desain

### Primitif baru: `src/components/Skeleton.tsx`

```tsx
// props: className? (merge via cn)
const Skeleton = ({ className }: { className?: string }) => (
  <div className={cn("animate-pulse rounded-md bg-light-surface-container", className)} aria-hidden="true" />
);
```

- Di-eksport dari `src/components/index.ts` (baris baru, pola sama dengan export lainnya).
- Container skeleton di tiap page diberi `role="status"` + teks sr-only "Memuat..."
  (pola a11y yang sama dengan `LoadingState` saat ini: `role="status"`, `aria-busy`).

### Layout skeleton per page (semua menggambar ulang layout asli halaman)

| File baru | Dipakai di | Bentuk |
|-----------|-----------|--------|
| `src/features/events/components/EventCardSkeleton.tsx` | EventsPage | Grid 8 kartu: blok gambar `aspect-[16/10]`, 2 garis judul, 1 garis meta, garis harga + blok tombol |
| `src/features/events/components/EventDetailSkeleton.tsx` | EventDetailPage | Blok judul, blok gambar 16/9, blok section kategori (menggantikan blok ad-hoc baris 115–122) |
| `src/features/checkout/components/CheckoutSkeleton.tsx` | CheckoutPage | Header row + grid 2 kolom (7/5): 2 kartu form di kiri, kartu ringkasan di kanan |
| `src/features/orders/components/OrderHistorySkeleton.tsx` | OrderHistoryPage | Hero gelap: garis sapaan + judul + 3 blok KPI; baris filter; 4 blok kartu order |
| `src/features/tickets/components/TicketSkeleton.tsx` | TicketPage | Kartu tengah `max-w-3xl`: garis judul, baris meta, blok QR persegi, baris footer |
| `src/features/admin/components/AdminDashboardSkeleton.tsx` | AdminDashboardPage | 3 blok KPI, kartu header, blok tabel (baris) — menggantikan paragraf "Memuat acara..." |
| `src/features/admin/components/AdminEventDetailSkeleton.tsx` | AdminEventDetailPage | Baris back-link, kartu banner, strip KPI, blok tabel kategori — menggantikan paragraf "Memuat detail acara..." |

Catatan: skeleton admin memakai token latar admin yang sama dengan kontennya
(`bg-light-surface-container` tersedia; outline `admin-outline` bila perlu),
konsisten dengan `AdminNavbar` yang tetap dirender di atasnya.

### Per-page: penggantian state loading

| Page | Saat ini | Menjadi |
|------|----------|---------|
| EventsPage | 8 blok `animate-pulse` ad-hoc (baris 216–224) | Grid 8× `EventCardSkeleton` |
| EventDetailPage | blok `animate-pulse` ad-hoc | `EventDetailSkeleton` |
| CheckoutPage | `LoadingState overlay` ("Memuat checkout...") | Navbar + `CheckoutSkeleton` |
| OrderHistoryPage | `LoadingState overlay` ("Memuat riwayat pesanan...") | Navbar + `OrderHistorySkeleton` |
| TicketPage | `LoadingState overlay` ("Memuat e-ticket...") | Navbar + `TicketSkeleton` |
| AdminDashboardPage | paragraf "Memuat acara..." | `AdminDashboardSkeleton` (AdminNavbar tetap tampil) |
| AdminEventDetailPage | paragraf "Memuat detail acara..." | `AdminEventDetailSkeleton` (AdminNavbar tetap tampil) |
| RequireAuth / RequireAdmin | `LoadingState overlay` | **tidak diubah** |

### Keputusan yang tertahan di builder (call, bukan keputusan pengguna)

1. `LoadingState` tetap dipertahankan (masih dipakai 2 gate); import-nya dihapus
   dari 3 page yang tidak lagi memakainya (aturan dead code).
2. Skeleton dirender **di bawah** `Navbar`/`AdminNavbar` yang sudah jadi, bukan
   menggantikan navbar (navbar tidak bergantung data).
3. Reload manual ("Coba Lagi" di EventsPage) memakai skeleton yang sama dengan
   load awal — tidak dibuat state berbeda.
4. `Home` tidak diubah (tidak fetch data konten; hanya cek sesi).

## Verifikasi

- Per task: `npm run lint`, `npm run build`, `npx tsc -b` (heap 4096 MB) lulus.
- Manual via dev server: tiap page di atas menampilkan skeleton yang menyerupai
  layout aslinya, lalu beralih ke konten tanpa lompatan layout yang besar;
  error/empty state tetap berfungsi; tombol submit tetap spinner; gate auth tidak berubah.
