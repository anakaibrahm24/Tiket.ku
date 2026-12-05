# Tiket.ku — Platform Pemesanan Tiket Acara Stadion GBK

**Versi:** 1.0 (Development)
**Tanggal:** 5 Desember 2026
**Status:** MVP Development
**Bahasa:** Bahasa Indonesia

---

## Tentang Proyek

**Tiket.ku** adalah platform web untuk pemesanan tiket pertandingan sepak bola dan konser di Stadion Gelora Bung Karno (GBK), Jakarta. Pengguna dapat melihat jadwal acara, memilih tribun, mengisi data pembeli, melakukan pembayaran (simulasi pada MVP), dan menerima e-ticket digital dengan QR code.

Produk ini membangun platform web "Tiket.ku" yang memungkinkan pengguna melihat jadwal acara (pertandingan sepak bola maupun konser) di Stadion GBK, memilih tribun dan jumlah tiket, mengisi data pembeli, melakukan pembayaran, dan menerima e-ticket digital (QR code + cetak).

### KPI Success Criteria

1. **Alur end-to-end berfungsi:** 100% flow (lihat jadwal → pilih tribun → isi data → bayar → terima e-ticket) dapat diselesaikan tanpa error pada manual QA.
2. **Waktu muat jadwal:** daftar acara tampil dalam ≤ 2 detik pada koneksi 3G.
3. **Autentikasi:** login & signup berhasil 100% untuk kredensial valid; pesan error jelas untuk kredensial invalid.
4. **Pembayaran:** 100% transaksi simulasi (MVP) tercatat dengan status yang benar.
5. **Aksesibilitas:** skor Lighthouse Accessibility ≥ 90 pada halaman utama (mobile).
6. **Cakupan MVP:** seluruh fitur prioritas P0 selesai dan dapat didemonstrasikan.

---

## Struktur Proyek

```text
src/
├── app.css
├── App.tsx
├── main.tsx
├── components/              # primitif UI bersama
├── features/
│   ├── auth/                # page, schema, service
│   ├── events/              # service, types
│   ├── home/                # page
│   ├── matches/             # components, hooks, page, service, types (legacy)
│   ├── orders/              # service
│   ├── payment/             # components, hooks, page, schemas
│   ├── tickets/             # component, service
│   └── users/               # components, hooks, page, schema, service, types
├── hooks/
├── lib/                     # supabase client, utils (cn)
└── services/                # helper service legacy

supabase/
├── migrations/              # schema, index, RLS, RPC
└── seed.sql
```

### Aturan Development

- **Feature-first:** simpan kode spesifik fitur di `src/features/<fitur>/`.
- **Primitif bersama diletakkan di `src/components/`.**
- **Rute dideklarasikan di `src/App.tsx`.**
- **`matches` masih memakai `matchId` (legacy); fitur baru memakai `eventId`.**

### Tech Stack

- **Frontend:** React 19, Vite 6, TypeScript 5.7 (strict mode).
- **Routing:** React Router 7.
- **Styling:** Tailwind CSS 4 + shadcn/ui (berbasis Radix).
- **Form/Validasi:** React Hook Form + Zod.
- **State:** React hooks + Context API (tanpa global store pada MVP).
- **Backend/Auth/DB:** Supabase (Postgres + Auth + RLS).
- **Payment (MVP):** simulasi via RPC `complete_payment`; gateway nyata (Midtrans/Xendit) pada v1.1.
- **QR Code:** `qrcode` (planned, dependency belum terpasang).
- **Testing (rencana):** Vitest + React Testing Library.
- **Supabase assets:** migration dan seed berada di `supabase/migrations` dan `supabase/seed.sql`.

### Lingkungan

- **Runtime:** Node.js v20+ (diuji pada v26), npm v10+.
- **Package manager:** npm (lockfile: `package-lock.json`). Jangan perkenalkan lockfile pnpm/yarn.
- **Instal dependensi:** `npm install`
- **Jalankan dev server (Vite):** `npm run dev` (port default 5173)
- **Build (bundle):** `npm run build` (Vite bundle). Type-check terpisah memakai tsc; di lingkungan ini gunakan `NODE_OPTIONS=--max-old-space-size=4096`.
- **Lint:** ESLint terhadap `.`. Warning pre-existing di `.agents/skills/...` bukan scope task.
- **Preview build produksi:** `npm run preview`
- **Variabel lingkungan:** buat `.env.local` dari `.env.example` dengan:
  - `VITE_SUPABASE_URL`
  - `VITE_SUPABASE_PUBLISHABLE_KEY`
  - Jangan commit `.env.local` atau expose service role key Supabase.
  - Guard modul: jika env kosong, lempar `"Supabase URL dan publishable key wajib diisi. Salin .env.example ke .env.local."`.
- **Alias path (tsconfig):**
  - `@/` → `src/*`
  - `@/home/*` → `src/features/home/*`
  - Gunakan alias pada import, bukan path relatif `../../../`.
- **Styling:** Tailwind CSS v4 via `@tailwindcss/vite` + komponen shadcn/ui. Ikuti token di `DESIGN.md`.

### Alur Kerja

- **Kontrol versi:** jangan langsung `git add`/`git commit`. Jangan pernah commit tanpa persetujuan pengguna. Biarkan pengguna meninjau perubahan kode terlebih dahulu.
- **Standar DevOps untuk commit:** gunakan Conventional Commits `type(scope): deskripsi`. Type: `feat`, `fix`, `docs`, `chore`, `refactor`, `test`, `perf`, `build`, `ci`, `style`, `revert`; scope opsional; deskripsi imperatif Bahasa Inggris, huruf kecil, tanpa titik akhir. Contoh: `docs(agents): regroup agent rules`.
- **Bahasa & standar commit:** deskripsi commit wajib Bahasa Inggris dan mengikuti standar Conventional Commits (DevOps). Jangan gunakan Bahasa Indonesia pada pesan commit.
- **Perubahan yang tidak dibuat agen pada sesi ini:** percepai perubahan pengguna; jangan revert atau timpa ke versi agen. Jika ragu, tanyakan apakah perubahan itu dari pengguna.
- **Branch per progress:** setiap progress/fitur/perbaikan harus dikerjakan di branch baru yang namanya sesuai progress (mis. `feat/<nama-fitur>`, `fix/<nama-bug>`). Jangan commit langsung ke `main`/`master`.
- **Scope task:** jangan keluar dari scope task. Jika ada yang membingungkan, interview pengguna sebelum bertindak.

- Test otomatis belum dikonfigurasi. Sampai Vitest disiapkan, validasi perubahan secara manual via dev server.
- Saat test ditambahkan (v1.1), jalankan `npm test` dan pastikan suite hijau.
- Tambah atau perbarui test untuk setiap perubahan kode setelah harness test tersedia.
- Status QA MVP dicatat di `README.md`: verifikasi statis selesai; QA live owner-side pending. Agen tidak menjalankan SQL live atau memakai kredensial.

- **Branch:** buat branch baru sesuai progress sebelum mulai bekerja.
- **Format judul:** `[tiket.ku] <short description>` (Bahasa Inggris)
- **Sebelum commit:** jalankan `npm run lint`, `npm run build`, dan `npx tsc -b`; ketiganya harus lulus.
- **Scope:** PR fokus pada satu fitur/perbaikan. Referensikan bagian `PRD.md` jika relevan.
- **Commit per task:** setiap task selesai dan lulus verifikasi dibuat commit terpisah.
- **Jangan commit** `.env.local`, artefak build, atau `node_modules`.

---

## Perencanaan

- Sebelum membangun fitur atau perbaikan yang tidak trivial, ikuti alur skill superpowers: `brainstorming` untuk menyepakati desain, lalu `writing-plans` untuk menyusun rencana. Implementasi baru dimulai setelah desain disetujui pengguna.
- **Lokasi wajib:** desain di `docs/superpowers/specs/YYYY-MM-DD-<topik>-design.md`; rencana di `docs/superpowers/plans/YYYY-MM-DD-<topik>-plan.md`. Jangan menyimpan plan final di root repositori atau di folder workspace agen (mis. `.opencode/plan`); lokasi itu hanya workspace sementara.
- File rencana mengikuti format `writing-plans`: blockquote "Untuk pekerja agen", `Tujuan`, `Arsitektur`, `Tech Stack`, `Spesifikasi` yang menunjuk ke file desain, `Global Constraints`, `Review Focus`, lalu task bertanda `- [ ]` dengan `Files`, `Interfaces`, langkah implementasi, dan langkah verifikasi yang bisa dicek.
- Gunakan `Spesifikasi` sebagai sumber keputusan; plan tidak boleh mengulang seluruh isi desain atau menulis kode lengkap sebagai transcript.
- Eksekusi plan memakai `subagent-driven-development` atau `executing-plans` sesuai instruksi pada blockquote plan. Jangan mulai implementasi tanpa memilih salah satu.
- Plan dipecah menjadi task kecil yang bisa diverifikasi.
- Setiap task yang selesai dan lulus verifikasi dibuat commit terpisah (satu task = satu commit). Jangan gabungkan beberapa task dalam satu commit.
- Setelah task selesai, centang checklist task di plan (`- [ ]` → `- [x]`).
- **Centang per task:** setelah implementasi per task selesai dan lulus verifikasi, update checklist masing-masing task di file plan sebelum membuat commit.
- Plan selalu mencerminkan progress aktual.
- **Plan progress atas permintaan pengguna:** saat pengguna meminta membuat plan progress, buat plan dengan format superpowers terlebih dahulu, lalu minta persetujuan pengguna sebelum eksekusi. Jangan implementasi sebelum ACC.
- **Header branch wajib:** setiap file plan harus memiliki header branch yang akan digunakan, mis. `Branch: feat/<nama-progress>`.
- **Commit per task di plan:** setelah semua checklist pada suatu task selesai dan lulus verifikasi, tambahkan commit hash dan commit message di bawah task tersebut pada file plan.
- Semua file `.md` di `docs/superpowers/` ditulis dalam Bahasa Indonesia dan tidak di-commit tanpa persetujuan pengguna.

---

## Dokumentasi & Referensi

- **Bahasa dokumentasi:** semua file `.md` (PRD, DESIGN, AGENTS) ditulis dalam Bahasa Indonesia.
- **Izin file `.md`:** jangan memperbarui file `.md` (termasuk AGENTS, PRD, DESIGN, docs/superpowers) tanpa izin pengguna terlebih dahulu.

### Issue Tracker

Issues tracked di GitHub repo ini via `gh` CLI. Lihat `docs/agents/issue-tracker.md`.

### Triage Labels

Label default: needs-triage, needs-info, ready-for-agent, ready-for-human, wontfix. Lihat `docs/agents/triage-labels.md`.

### Domain Docs

Single-context: `GLOSSARY.md` + `docs/adr/` di root (dibuat lazily). Lihat `docs/agents/domain.md`.

### Catatan

- `npm run lint` wajib lulus tetapi 49 error pre-existing ada di `.agents/skills/**`.
- `.md` dilarang di-commit tanpa izin tetapi plan di `docs/superpowers/` pernah di-commit.
- branch per progress diwajibkan tetapi tracking terakhir di branch yang sudah ada.

---

## Quick Links

- [PRD.md]() — Product Requirements Document
- [DESIGN.md]() — Design System
- [AGENTS.md]() — Agent Guidelines
- [GLOSSARY.md]() — Glossary
