# Perbaikan UI/UX Hasil Audit — Implementation Plan

Branch: `feat/ui-ux-audit-fixes`

> **Untuk pekerja agen:** WAJIB memakai sub-skill `subagent-driven-development` (disarankan) atau `executing-plans` untuk mengerjakan plan ini task-per-task. Step memakai checkbox (`- [x]`) untuk tracking.

**Goal:** Menyelaraskan UI/UX hasil audit web-design-guidelines: token canonical, redirect, gambar, ellipsis, consent, dan a11y minor.

**Architecture:** Perbaikan kecil per file, tanpa perubahan backend. Token diganti ke canonical Stitch. Redirect legacy diubah ke `/events`. Atribut aksesibilitas ditambahkan.

**Tech Stack:** React 19, TypeScript 5.7 strict, Tailwind CSS 4.

**Spec:** `docs/superpowers/specs/2026-11-29-ui-ux-audit-fixes-design.md`

## Global Constraints

- Branch: `feat/ui-ux-audit-fixes`.
- Teks UI dalam Bahasa Indonesia.
- Token Stitch kanonik (`light-*`, `brand-*`).
- TypeScript strict harus lulus.
- Setiap task yang selesai dan lulus verifikasi dibuat commit terpisah.

## Review Focus

- Token lama tersisa di halaman yang diaudit.
- Redirect `/matchs` masih muncul.
- Gambar tanpa dimensi menyebabkan CLS.
- Ellipsis `...` pada UI.
- Checkbox persetujuan pre-checked.
- Filter count tidak announced.

---

### Task 1: Token canonical di Home

**Files:**
- Modify: `src/features/home/page/Home.tsx`

**Interfaces:**
- Produces: kelas token canonical.

- [x] **Step 1: Ganti token lama ke canonical** pada `Home.tsx` (background, text, border).
- [x] **Step 2: Verifikasi lint, tsc, build.**
- [x] **Step 3: Commit** `refactor(ui): align home page tokens with Stitch` (3d1db00)

---

### Task 2: Token canonical di auth pages

**Files:**
- Modify: `src/features/auth/page/LoginPage.tsx`
- Modify: `src/features/auth/page/SignupPage.tsx`

**Interfaces:**
- Produces: token canonical + ellipsis `…`.

- [x] **Step 1: Ganti token lama dan `...` → `…`.**
- [x] **Step 2: Hapus `defaultChecked` pada checkbox persetujuan Signup.**
- [x] **Step 3: Verifikasi lint, tsc, build.**
- [x] **Step 4: Commit** `refactor(ui): align auth pages tokens and copy` (451f4c3)

---

### Task 3: Redirect legacy ke /events

**Files:**
- Modify: `src/features/auth/page/LoginPage.tsx`
- Modify: `src/features/auth/page/AuthCallbackPage.tsx`
- Modify: `src/features/home/page/Home.tsx` (handlePesanTiket pass from)

**Interfaces:**
- Produces: redirect ke `/events`.

- [x] **Step 1: Ubah default `from` `/matchs` → `/events`.**
- [x] **Step 2: handlePesanTiket navigate dengan state `from: "/events"` jika perlu.**
- [x] **Step 3: Verifikasi lint, tsc, build.**
- [x] **Step 4: Commit** `fix(routing): point auth redirects to events` (c7720af)

---

### Task 4: Gambar + ellipsis + a11y minor

**Files:**
- Modify: `src/features/events/page/EventsPage.tsx`
- Modify: `src/features/events/page/EventDetailPage.tsx`
- Modify: `src/components/Navbar.tsx`

**Interfaces:**
- Produces: img dimensions, `…`, aria-live, Escape close dropdown.

- [x] **Step 1: Tambah `width`/`height` pada `<img>` acara.**
- [x] **Step 2: Ganti placeholder `...` → `…`.**
- [x] **Step 3: Tambah `aria-live="polite"` pada count filter.**
- [x] **Step 4: Navbar dropdown close on Escape.**
- [x] **Step 5: Verifikasi lint, tsc, build.**
- [x] **Step 6: Commit** `fix(ui): image dimensions, ellipsis, and a11y` (9688c28)

---

### Task 5: Verifikasi akhir

**Files:** tidak ada file baru.

- [x] **Step 1: Jalankan lint, tsc, build.**
- [x] **Step 2: Checklist manual.**
- [x] **Step 3: Commit jika ada perubahan kecil.**

---

## Self-review

- Spec coverage: token, redirect, image, ellipsis, consent, a11y tercakup.
- Type consistency: memakai komponen existing.
- Review Focus: token legacy, redirect, CLS, ellipsis, consent, aria-live dipetakan.