# Task 2: Create `AdminEventDetailPage` Component

## Plan Context
- **Plan:** docs/superpowers/plans/2026-12-14-admin-dashboard-revision-plan.md
- **Spec:** docs/superpowers/specs/2026-12-14-admin-event-detail-design.md (Section 2.2, 4.5, 4.7, 5, 6, 7)
- **Goal:** New page component for `/admin/events/:eventId` — fetches event+categories, renders sidebar + tabs, manages all modals.

## Requirements

### Create file: `src/features/admin/page/AdminEventDetailPage.tsx`

**Structure:**
1. Import `useParams` for `eventId`, `useNavigate` for redirect after delete
2. State: `event` (EventWithCategories|null), `loading`, `toast`, modal states (eventModal, categoryModal, deleteConfirm), `submitting`
3. `fetchEvent` useEffect on `eventId` — calls `adminEventService.getEventById(eventId)`, on error → toast + navigate("/admin")
4. Modal handlers:
   - `handleEventSubmit(data: AdminEventInput)` → `adminEventService.updateEvent(eventId, data)` → refresh
   - `handleCategorySubmit(data: AdminCategoryInput, eventId: string)` → `adminCategoryService.createCategory/updateCategory` → refresh
   - `handleDelete()` → `adminEventService.deleteEvent` or `adminCategoryService.deleteCategory` → refresh or navigate("/admin")
5. Layout:
   - `<AdminNavbar onLogout={logout} activeTab="events" />`
   - Breadcrumb: "Acara / {event.title}" — link to `/admin`
   - Grid `grid-cols-1 lg:grid-cols-12 gap-6`:
     - Sidebar `lg:col-span-3 hidden lg:block` → `<EventHeaderCard event={event} onEdit={...} onDelete={...} />`
     - Main `lg:col-span-9` → `<AdminEventDetailTabs event={event} ...handlers />`
   - Modals: EventModal (edit mode), CategoryModal (create/edit, `defaultEventId={eventId}`), DeleteConfirmDialog, ToastNotification
6. Loading state: show skeleton or "Memuat..." text
7. Error state (event not found): navigate to `/admin` with toast

**Interfaces consumed:**
- `adminEventService.getEventById(id: string): Promise<EventWithCategories>` (from Task 1)
- `adminEventService.updateEvent(id, data): Promise<EventRecord>`
- `adminEventService.deleteEvent(id): Promise<void>`
- `adminCategoryService.createCategory(eventId, data): Promise<EventCategoryRecord>`
- `adminCategoryService.updateCategory(id, data): Promise<EventCategoryRecord>`
- `adminCategoryService.deleteCategory(id): Promise<void>`
- `EventWithCategories` from `@/features/events/types/event.types`
- `AdminEventInput`, `AdminCategoryInput` from `@/features/admin/schemas/adminSchemas`
- `AdminNavbar` from `@/features/admin/components/AdminNavbar`
- `EventHeaderCard` from `@/features/admin/components/EventHeaderCard` (Task 3)
- `AdminEventDetailTabs` from `@/features/admin/components/AdminEventDetailTabs` (Task 4)
- `EventModal` from `@/features/admin/components/EventModal`
- `CategoryModal` from `@/features/admin/components/CategoryModal`
- `DeleteConfirmDialog` from `@/features/admin/components/DeleteConfirmDialog`
- `ToastNotification` from `@/features/admin/components/ToastNotification`
- `useSession` from `@/hooks/useSession`
- `mapAdminError` from `@/features/admin/service/errorMapper`

**Design tokens (per spec §3):**
- Breadcrumb: `font-label text-label-md text-light-on-surface-variant`, link `text-brand-blue hover:text-brand-deep`
- Grid: `max-w-[1280px] mx-auto px-6 lg:px-10 py-8`
- Page bg: `bg-admin-surface text-admin-on-surface font-body`
- Loading: `font-body text-body-md text-light-on-surface-variant`

**Existing AdminDashboardPage patterns to follow (from `src/features/admin/page/AdminDashboardPage.tsx`):**
- Toast auto-hide: `useEffect` with `setTimeout(3500)`
- `DeleteConfirmState` interface: `{ open: boolean; kind: "event" | "category"; id: string; label: string }`
- Modal state pattern: `{ open: boolean; mode: "create" | "edit"; event?: EventRecord }`

**Commit message:** `feat(admin): add AdminEventDetailPage with tabs`

## Report File
Write full report to: `.superpowers/sdd/2026-12-14-admin-dashboard-revision/task-2-report.md`

Return only: status, commits, one-line test summary, concerns.

## Do NOT
- Do not dispatch subagents
- Do not modify existing files (only create the new page file)
- Do not touch Navbar.tsx or any pre-existing user changes
