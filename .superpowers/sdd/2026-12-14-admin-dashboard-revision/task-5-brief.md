# Task 5: Create `EventInfoTab` Component

## Plan Context
- **Plan:** docs/superpowers/plans/2026-12-14-admin-dashboard-revision-plan.md
- **Spec:** docs/superpowers/specs/2026-12-14-admin-event-detail-design.md (Sections 4.6, 3.2)
- **Goal:** Read-only form fields for event info + "Edit Info Acara" button. Used inside `AdminEventDetailTabs` Tab 1.

## Requirements

### Create file: `src/features/admin/components/EventInfoTab.tsx`

**Props:**
```typescript
interface EventInfoTabProps {
  event: EventWithCategories;
  onEdit: () => void;
}
```

**Content (per spec §4.6):**
- Container: `bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6`
- Title: `font-title text-title-lg text-admin-on-surface mb-6` — "Detail Acara"
- Grid `grid-cols-1 sm:grid-cols-2 gap-4`:
  - Each field: `flex flex-col gap-1.5`
    - Label: `font-label text-label-md text-light-on-surface-variant`
    - Input (read-only): `rounded-lg border border-light-outline-variant bg-light-surface-container px-3.5 py-2.5 text-body-md text-light-on-surface`
  - Fields: Nama Acara, Tipe Acara, Tanggal, Waktu, Venue, URL Gambar
- Description (optional): full-width `md:col-span-2` — textarea read-only, 4 rows
- "Edit Info Acara" button: `btn btn-primary` with `edit` icon, `mt-6 flex justify-end`

**Helper:**
- `formatDate(iso: string)` — `toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })`

**Design tokens (per spec §3):**
- Card: `bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6`
- Input: `rounded-lg border border-light-outline-variant bg-light-surface-container`
- Text: `font-label text-label-md`, `font-body text-body-md`
- Button: `btn btn-primary` (brand-blue, radius-lg, transition 150ms)

**Imports:**
- `EventWithCategories` from `@/features/events/types/event.types`

**Commit message:** `feat(admin): add EventInfoTab component`

## Report File
Write full report to: `.superpowers/sdd/2026-12-14-admin-dashboard-revision/task-5-report.md`

Return only: status, commits, one-line test summary, concerns.