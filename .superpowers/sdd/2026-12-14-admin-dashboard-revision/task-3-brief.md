# Task 3: Create `EventHeaderCard` Component

## Plan Context
- **Plan:** docs/superpowers/plans/2026-12-14-admin-dashboard-revision-plan.md
- **Spec:** docs/superpowers/specs/2026-12-14-admin-event-detail-design.md (Sections 4.5, 3.2, 3.3)
- **Goal:** Sidebar card showing event image, title, badges, meta, quick actions, description, stats.

## Requirements

### Create file: `src/features/admin/components/EventHeaderCard.tsx`

**Props:**
```typescript
interface EventHeaderCardProps {
  event: EventWithCategories;
  onEdit: () => void;
  onDelete: () => void;
}
```

**Content (per spec §4.5):**
1. **Image + Title + Badges** (flex row):
   - Image: `w-20 h-14 rounded-lg bg-light-surface-container object-cover` — if `event.imageUrl` show `<img>`, else placeholder icon `material-symbols-outlined` "image"
   - Title: `font-headline text-headline-md text-admin-on-surface truncate`
   - Type badge: football → `bg-brand-tint text-brand-deep`, concert → `bg-admin-surface text-admin-on-surface border border-admin-outline` — `px-2.5 py-1 rounded-full font-label text-label-md`
   - Status pill: `status-pill` with `status-available` (success bg), `status-low` (warning bg), `status-soldout` (danger bg) — `px-2.5 py-1 rounded-full font-label text-label-md` + white text

2. **Meta rows** (flex items-center gap-2, `text-body-md text-light-on-surface-variant`):
   - Date/Time: icon `event` + `{formatDate(event.eventDate)} · {event.eventTime} {event.timeZone}`
   - Venue: icon `location_on` + `{event.venue}`

3. **Quick Actions** (flex gap-2, `pt-2 border-t border-light-outline-variant`):
   - Edit button: `btn btn-secondary` with `edit` icon
   - Delete button: `btn btn-danger` with `delete` icon

4. **Description** (optional, `pt-2 border-t border-light-outline-variant`): `font-body text-body-md text-light-on-surface-variant`

5. **Stats** (grid grid-cols-3 gap-3, `pt-2 border-t border-light-outline-variant`):
   - Total Kategori: `event.categories.length`
   - Kuota Total: `categories.reduce((s, c) => s + c.quota, 0)`
   - Sisa Tiket: `categories.reduce((s, c) => s + c.quota - c.sold, 0)` — variant "brand" (text-brand-blue)

**Helper functions (inline or exported):**
- `formatDate(iso: string): string` — `new Date(iso).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })`
- `StatItem` sub-component: `{ label, value, variant? }` — label `font-label text-label-sm text-light-on-surface-variant`, value `text-3xl font-bold tabular-nums` (brand → `text-brand-blue`, default → `text-admin-on-surface`)

**Design tokens (per spec §3):**
- Card: `bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6 shadow-md space-y-4`
- Badge: `rounded-full`, font `font-label text-label-md`
- Progress/spacing: `gap-4`, `gap-3`, `gap-2`
- Icons: `material-symbols-outlined`

**Imports:**
- `EventWithCategories` from `@/features/events/types/event.types`
- `formatNumber` can use `toLocaleString("id-ID")`

**Commit message:** `feat(admin): add EventHeaderCard component`

## Report File
Write full report to: `.superpowers/sdd/2026-12-14-admin-dashboard-revision/task-3-report.md`

Return only: status, commits, one-line test summary, concerns.