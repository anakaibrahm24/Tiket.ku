# Task 9: Update `AdminSidebar` — Remove Categories Tab

## Plan Context
- **Plan:** docs/superpowers/plans/2026-12-14-admin-dashboard-revision-plan.md
- **Goal:** Sidebar now only shows "Acara" (single item). No "Kategori Tribun" button.

## Requirements

### Modify: `src/features/admin/components/AdminSidebar.tsx`

**Current state (lines 1-59):**
- `AdminTab` type: `"events" | "categories"`
- Two buttons in nav: "Acara" and "Kategori Tribun"
- `activeTab` prop accepts both values

**Changes:**
1. Change `AdminTab` type to `"events"` only
2. Remove "Kategori Tribun" button from nav
3. Keep only "Acara" button (always active)
4. Simplify or keep `onTabChange` prop (unused now, but keep for interface compatibility)

**Commit message:** `feat(admin): remove Categories tab from sidebar`

## Report File
Write full report to: `.superpowers/sdd/2026-12-14-admin-dashboard-revision/task-9-report.md`

Return only: status, commits, one-line test summary, concerns.