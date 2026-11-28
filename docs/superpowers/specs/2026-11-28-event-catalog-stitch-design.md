# Design: Katalog Tiket GBK Mengikuti Stitch

Tanggal: 2026-11-28  
Topik: event-catalog-stitch

## Tujuan

Mengganti halaman katalog lama (`Matches`) dengan halaman katalog tiket GBK yang mengikuti design Stitch `tiket.ku_katalog_tiket_gbk`, memakai data backend `events`/`ticket_categories`, serta komponen reusable yang sudah ada.

## Konteks saat ini

- `src/features/events/service/eventService.ts` sudah menyediakan `getEvents(type?)` dan `getEventById`.
- `src/features/matches/page/Matches.tsx` masih memakai data dummy dan `matchId` (legacy).
- Rute aplikasi masih `/matchs`, sedangkan PRD memakai `/events`.
- Belum ada halaman katalog yang memakai `EventRecord` dari backend.
- Komponen reusable yang relevan: `Tabs`, `Searchbar`, `CardAction`, `Drawer`, `Button`, `Badge`.

## Tujuan & non-tujuan

Tujuan:
- Halaman `/events` menampilkan daftar acara dari Supabase.
- Search, filter kategori, dan filter venue sesuai Stitch.
- Empty state, loading state, dan error state.
- Kartu acara dengan gambar, badge kategori/status, tanggal, venue, dan harga mulai.
- Drawer detail acara: tier tiket, jumlah tiket, total, dan konfirmasi lokal.
- Navigasi Home/Navbar ke `/events`.

Non-tujuan:
- Tidak membuat order/pembayaran pada progress ini.
- Tidak mengubah schema database.
- Tidak mengimplementasikan checkout dari drawer (hanya konfirmasi lokal).
- Tidak menambah dependency baru.

## Pendekatan yang dipertimbangkan

1. **Halaman tunggal dengan state lokal** — dipilih. Sederhana, sesuai ukuran MVP, reuse komponen yang ada.
2. **Hook khusus `useEventsCatalog`** — ditolak untuk progress ini karena menambah file tanpa manfaat besar; logika tetap di page.
3. **Drawer sebagai route terpisah** — ditolak karena Stitch memakai dialog slide-over dan tidak perlu route baru.

## Keputusan desain

- Rute utama: `/events`. Rute lama `/matchs` dihapus; referensi Home dan Navbar diperbarui.
- Data diambil sekali saat mount dengan `getEvents()`; state `isLoading`, `error`, `events`.
- Pencarian client-side berdasarkan `title`, `venue`, `type`, dan nama kategori.
- Tab kategori: `Semua`, `Sepak Bola` (`football`), `Konser` (`concert`).
- Filter venue dari daftar unik `venue` pada data.
- Kartu memakai `imageUrl` jika ada; fallback ikon `image`.
- Status badge berdasarkan sisa kuota total event:
  - `0` → `Habis` (`danger`)
  - `<= 10%` → `Hampir Habis` (`danger`)
  - `<= 40%` → `Terbatas` (`brand`)
  - lainnya → `Tersedia` (`neutral`)
- Harga mulai = harga terendah pada `categories`.
- Tanggal format Indonesia: `Sab, 14 Des · 19:30 WIB` (weekday pendek, tanggal, bulan pendek, jam, zona).
- Drawer memakai komponen `Drawer` atau dialog native. Karena design Stitch memakai slide-over kanan, pakai `Drawer` yang sudah ada dengan konten kustom.
- Tier tiket diurutkan berdasarkan harga ascending.
- Jumlah tiket 1–4; tombol +/- disabled di batas.
- Total dihitung dari tier terpilih × jumlah.
- `Pesan Sekarang` menampilkan kotak konfirmasi lokal; tidak memanggil service order.

## Struktur komponen

File utama: `src/features/events/page/EventsPage.tsx`

State:
- `events: EventRecord[]`
- `isLoading: boolean`
- `error: string | null`
- `searchQuery: string`
- `activeCategory: "Semua" | "Sepak Bola" | "Konser"`
- `activeVenue: string`
- `selectedEvent: EventRecord | null`
- `selectedTierIndex: number`
- `ticketQty: number`
- `isDrawerOpen: boolean`
- `isConfirmed: boolean`

Helper lokal:
- `formatRupiah`
- `formatEventDate`
- `getEventStatus`
- `getLowestPrice`
- `getTotalRemaining`

## Error handling & loading

- Saat loading: tampilkan skeleton/grid placeholder sederhana.
- Saat error: tampilkan `Alerts` dengan pesan dan tombol coba lagi.
- Saat kosong: tampilkan empty state dengan tombol reset filter.

## Aksesibilitas

- Tab memakai `role="tab"`, `aria-selected`, dan keyboard focus.
- Drawer memiliki `aria-labelledby` dan tombol close dengan label.
- Semua tombol interaktif memiliki label/aria-label.
- Focus visible dari CSS global.

## File yang disentuh

- Create: `src/features/events/page/EventsPage.tsx`
- Modify: `src/App.tsx` (rute `/events`)
- Modify: `src/features/home/page/Home.tsx` (navigasi ke `/events`)
- Modify: `src/components/Navbar.tsx` (navigasi ke `/events`)

## Risiko

- Data seed hanya memiliki venue GBK, sehingga filter venue tidak banyak variasi.
- Gambar event dari backend bisa `null`; fallback harus konsisten.
- Tidak ada test otomatis; verifikasi manual dan type-check.

## Persetujuan

Menunggu persetujuan pengguna sebelum lanjut ke plan.