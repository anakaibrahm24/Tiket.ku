# Task 8: Modify `AdminDashboardPage` — Remove Categories Tab + Add Row Navigation

## Plan Context
- **Plan:** docs/superpowers/plans/2026-12-14-admin-dashboard-revision-plan.md
- **Spec:** docs/superpowers/specs/2026-12-14-admin-event-detail-design.md (Sections 2.1, 4.2, 5)
- **Goal:** `/admin` now shows only "Acara" tab (no Categories tab). Events table rows clickable → navigate to `/admin/events/:eventId`.

## Requirements

### Modify: `src/features/admin/page/AdminDashboardPage.tsx`

**Changes:**

1. **Remove imports:**
   - Remove `CategoriesTable` import
   - Remove `CategoryModal` import (no longer used here)

2. **Remove state:**
   - Remove `categories` state
   - Remove `categoryEventFilter` state
   - Remove `filteredCategories` derived state
   - Remove `categoryModal` state
   - Remove `handleCategorySubmit` function
   - Remove `openCategoryModal` function
   - Remove `CategoryModal` from JSX
   - Remove `AdminTab` type "categories" (now only "events")

3. **Update KPI Strip (lines 204-212):**
   - Keep: Total Acara, Sisa Kuota Tiket GBK
   - Remove: "Kategori Tribun Aktif" card

4. **Update EventsTable to support row navigation:**
   - Modify `EventsTable` component (separate file) to accept `onNavigate?: (id: string) => void` prop
   - Make table rows clickable when `onNavigate` provided: `cursor-pointer` + `onClick={() => onNavigate(event.id)}`
   - In AdminDashboardPage, pass `onNavigate={(id) => navigate(\`/admin/events/\${id}\`)}`

5. **Remove Categories View section (lines 291-356):**
   - Delete entire `<section id="view-categories">` block
   - Remove `categoryEventFilter` select dropdown
   - Remove `CategoriesTable` usage

6. **Update `AdminNavbar` / `AdminSidebar` usage:**
   - `AdminSidebar` receives `activeTab` and `onTabChange` — since only "events" tab exists, can simplify or keep as-is (sidebar will only show "Acara")
   - `AdminNavbar` `activeTab` prop only ever "events" — can remove or keep default

**Modify: `src/features/admin/components/EventsTable.tsx`**

**Add prop:**
```typescript
interface EventsTableProps {
  events: EventRecord[];
  onEdit: (event: EventRecord) => void;
  onDelete: (event: EventRecord) => void;
  onNavigate?: (id: string) => void; // NEW
}
```

**Update row render:**
```tsx
<tr
  key={event.id}
  className={`hover:bg-admin-surface transition-colors duration-150 ${onNavigate ? "cursor-pointer" : ""}`}
  onClick={() => onNavigate?.(event.id)}
>
```

**Commit message:** `feat(admin): remove Categories tab, add row navigation to detail`

## Report File
Write full report to: `.superpowers/sdd/2026-12-14-admin-dashboard-revision/task-8-report.md`

Return only: status, commits, one-line test summary, concerns.