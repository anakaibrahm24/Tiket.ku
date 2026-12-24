# Task 10: Final Verification & Cleanup

## Plan Context
- **Plan:** docs/superpowers/plans/2026-12-14-admin-dashboard-revision-plan.md
- **Goal:** Verify full flow works, remove unused imports/files, run full test suite.

## Requirements

### Verification checklist:

1. **Route access:** `/admin` → shows dashboard with "Acara" tab only → click row → navigates to `/admin/events/:eventId` → shows detail page with two tabs ("Info Acara", "Kelola Tribun")

2. **Tabs work:**
   - "Info Acara" → read-only fields + Edit button
   - "Kelola Tribun" → stats + table + create/edit/delete
   - URL hash sync (`#tab=info` / `#tab=tribun`)
   - Fade-in animation on switch

3. **Modals work:**
   - Edit event (EventModal) → save → refreshes
   - Create category (CategoryModal) → save → refreshes
   - Edit category → save → refreshes
   - Delete event → confirm → redirects to `/admin`
   - Delete category → confirm → refreshes

4. **Responsive:**
   - lg (≥1024px): sidebar visible
   - < lg: sidebar hidden, content full-width
   - Table horizontal scroll on mobile

5. **Error states:**
   - Invalid eventId → toast + redirect `/admin`
   - Empty categories → "Belum ada kategori tribun..."
   - Loading skeletons/text

6. **Cleanup:**
   - Remove unused imports in `AdminEventDetailPage.tsx` (verify all used)
   - Remove unused files: `CategoriesTable.tsx` (if not used anywhere)
   - Check `CategoriesTable.tsx` usage

### Commands to run:
- `npx tsc -b` → PASS
- `npm run lint` → PASS
- `npm run build` → PASS
- Manual browser test of `/admin` → `/admin/events/:eventId` flow

### Commit message:
`feat(admin): complete admin dashboard revision - event detail with tabs`

## Report File
Write full report to: `.superpowers/sdd/2026-12-14-admin-dashboard-revision/task-10-report.md`

Return only: status, commits, one-line test summary, concerns.