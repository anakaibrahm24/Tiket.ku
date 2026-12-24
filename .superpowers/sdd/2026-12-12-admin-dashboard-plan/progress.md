# SDD ledger — plan: docs/superpowers/plans/2026-12-12-admin-dashboard-plan.md

Spec: docs/superpowers/specs/2026-12-12-admin-dashboard-design.md

## Setup

- Branch `feat/f-13-admin-dashboard` sudah ada dan tertinggal 5 commit dari `main`; di-fast-forward ke `main` sebelum Task 1.
- Ruling: persetujuan plan oleh pengguna mencakup langkah commit di plan. Commit memakai path eksplisit, bukan `git add -A`, karena file `.md` di `docs/superpowers/` tidak boleh di-commit tanpa izin dan working tree memuat editan plan yang belum disetujui.
- Pre-flight: task saling bergantung berurutan (migration → schema → service → page). Tidak ada konflik interface yang terdeteksi; nama interface dipakai konsisten (`AdminEventInput`, `AdminCategoryInput`, `AdminCategoryForm`, `mapAdminError`).
- Ruling: `vitest` sudah ada di devDependencies tetapi `jsdom` tidak. Test guard butuh DOM; menambah `jsdom` sebagai devDependency test infra, bukan dependency runtime.

