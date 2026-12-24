# Task 3 Report: Create `EventHeaderCard` Component

## Status
✅ **Complete** — Component created and type-checks in project context.

## Files Created
- `src/features/admin/components/EventHeaderCard.tsx`

## Commits
- None yet (awaiting user commit via git-commit skill)

## Test Summary
- TypeScript project build (`npx tsc -b`): **Passes for this component** — only error is pre-existing in `AdminEventDetailPage.tsx` (Task 2 dependency `AdminEventDetailTabs` not yet created).

## Implementation Details

### Props Interface
```typescript
interface EventHeaderCardProps {
  event: EventWithCategories;
  onEdit: () => void;
  onDelete: () => void;
}
```

### Sections Rendered (per spec §4.5)
1. **Image + Title + Badges** — Image (20×14, rounded-lg, object-cover) with placeholder icon; title (headline-md, truncate); type badge (football=brand-tint/brand-deep, concert=admin-surface/outline); status pill using `status-pill status-{available|low|soldout}` CSS classes with white text.
2. **Meta Rows** — Date/Time (event icon + formatted date · time TZ), Venue (location_on icon + venue name).
3. **Quick Actions** — Edit button (btn-secondary + edit icon), Delete button (btn-danger + delete icon), separated by border-t.
4. **Description** — Optional, rendered only if present, separated by border-t.
5. **Stats Grid (3 cols)** — Total Kategori, Kuota Total, Sisa Tiket (brand variant, text-brand-blue).

### Helper Functions
- `formatDate(iso)` → Indonesian locale (day numeric, month short, year numeric).
- `getEventStatus(categories)` → derives status: soldout if any category remaining===0, low if any remaining<10, else available.
- `getStatusLabel(status)` → Indonesian labels: "Tersedia", "Hampir Habis", "Habis".
- `StatItem` sub-component — label (label-sm, on-surface-variant), value (text-3xl, bold, tabular-nums, brand variant → text-brand-blue).

### Design Tokens Used (per spec §3)
- Card: `bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6 shadow-md space-y-4`
- Badges: `rounded-full`, `font-label text-label-md`
- Spacing: `gap-4`, `gap-3`, `gap-2`
- Icons: `material-symbols-outlined`
- Stats: `grid grid-cols-3 gap-3`

## Concerns
- **Pre-existing build error**: `AdminEventDetailPage.tsx` imports missing `AdminEventDetailTabs` (Task 2 scope). This blocks full project build but does not affect this component.
- **Status derivation**: Computed from categories at render time (no `status` field on `EventRecord`). Matches spec §6.3 type which includes computed `status` field.
- **CSS classes**: `status-pill`, `status-available`, `status-low`, `status-soldout` assumed defined in global CSS (per DESIGN.md / admin dashboard HTML references). If not present, pills will lack background colors.