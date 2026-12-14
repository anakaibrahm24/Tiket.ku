### Task 4: Verifikasi akhir

**Files:** tidak ada file baru.

- [ ] **Step 1: Jalankan verifikasi lengkap**
  Jalankan `npm run lint`, `$env:NODE_OPTIONS='--max-old-space-size=4096'; npx tsc -b`, dan `npm run build`. Expected: tsc dan build exit 0; lint hanya error pre-existing di `.agents/skills/**`.

- [ ] **Step 2: Checklist manual akhir**
  Pastikan tidak ada `alert()`, tidak ada teks `...`, tidak ada pemanggilan Supabase langsung di komponen, tidak ada dependency baru, dan tidak ada perubahan migration/RLS/RPC.

- [ ] **Step 3: Commit jika ada perubahan kecil**
  Jika ada perubahan kecil dari verifikasi, commit terpisah dengan pesan Conventional Commit Bahasa Inggris. Jika tidak ada, tandai task selesai tanpa commit.
