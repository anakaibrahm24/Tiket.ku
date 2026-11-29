# Perbaikan UI/UX Hasil Audit — Design

Tanggal: 2026-11-29

## Intent dan Why

Audit web-design-guidelines menemukan inkonsistensi token, redirect legacy `/matchs`, gambar tanpa dimensi, ellipsis `...`, dan checkbox persetujuan pre-checked. Perbaikan ini menyelaraskan UI dengan Stitch canonical dan aksesibilitas dasar.

## Goals

- Sinkronkan token lama (`surface-*`, `ink-*`) ke canonical (`light-*`, `brand-*`) pada Home, Login, Signup, Navbar.
- Ganti redirect legacy `/matchs` menjadi `/events`.
- Tambah `width`/`height` pada gambar acara.
- Ganti `...` menjadi `…` pada loading/placeholder/status.
- Hapus `defaultChecked` pada checkbox persetujuan Signup.
- Perbaiki minor a11y: `aria-live` count, fokus setelah pilih kategori, dropdown keyboard.

## Non-Goals

- Tidak redesign besar.
- Tidak menambah dependency.
- Tidak mengubah backend.

## Constraints

- TypeScript strict, lint/build lulus.
- Teks UI Bahasa Indonesia.
- Token Stitch kanonik.

## Approaches

1. Perbaikan bertahap per halaman (dipilih).
2. Refactor global token sekaligus (terlalu besar, risiko).

Dipilih #1 agar diff kecil dan mudah review.

## Design

### Token
- Home/Login/Signup/Navbar: ganti `bg-surface-white`→`bg-light-surface`, `text-ink-900`→`text-light-on-surface`, `border-line-soft`→`border-light-outline-variant`, dll.

### Redirect
- Login `from` default `/events`.
- AuthCallback default `/events`.

### Images
- EventsPage/EventDetailPage: tambahkan `width`/`height` atau wrapper dengan aspect ratio (sudah aspect, tambahkan width/height atribut).

### Ellipsis
- Ganti `"..."` dengan `"…"` pada loading/placeholder/status.

### Consent
- Signup checkbox tanpa `defaultChecked`.

### A11y minor
- Filter count `aria-live="polite"`.
- EventDetail: fokus ke ringkasan setelah pilih kategori (opsional).
- Navbar dropdown: close on Escape.