# Task 11 Report: Fix AdminEventDetailPage Layout (Mobile + Desktop Polish)

## Summary
Fixed layout issues on `/admin/events/:eventId` per spec §2.2, §4.4, §4.5.

## Changes Made

### 1. `src/features/admin/page/AdminEventDetailPage.tsx`
- **Added back button in breadcrumb** (mobile only, `lg:hidden`) — navigates to `/admin`
- **Added mobile sidebar drawer** for EventHeaderCard on `< lg`:
  - Toggle button (info icon) in breadcrumb header area
  - Full-height right drawer with overlay (`fixed inset-0 z-50 lg:hidden`)
  - Drawer panel: `max-w-sm`, `shadow-lg`, `duration-surface-enter ease-surface-enter`
  - Overlay click / back button closes drawer
- **Desktop breadcrumb unchanged** — still shows "Acara / Event Title" link

### 2. `src/features/admin/components/AdminEventDetailTabs.tsx`
- **Removed outer card wrapper** — tab bar now standalone at top
- **Tab bar** now uses exact spec class: `flex border-b border-light-outline-variant mb-6`
- **Each tab panel** wrapped in own card: `bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6 animate-fade-in`
- JSX fragment (`<>...</>`) wraps tab bar + two panel cards

### 3. `src/features/admin/components/EventHeaderCard.tsx`
- Added optional props: `showBackButton?: boolean`, `onBack?: () => void`
- When `showBackButton` true, renders back button at top: `flex items-center gap-1.5 font-label text-label-md text-brand-blue hover:text-brand-deep`
- Used only in mobile drawer context (AdminEventDetailPage passes `showBackButton` + `onBack={() => setSidebarOpen(false)}`)

## Verification
| Check | Result |
|-------|--------|
| `npx tsc -b` | PASS |
| `npm run lint` | PASS |
| `npm run build` | PASS (7.50s) |

## Design Token Compliance
- Colors: `brand-blue`, `light-surface-container-lowest`, `light-outline-variant`, `light-inverse-surface`, `admin-on-surface`
- Typography: `font-headline`, `font-label`, `text-title-lg`, `text-label-md`
- Spacing: `gap-6` (grid), `p-6` (card), `mb-6` (tab bar), `gutter-lg`/`gutter-xl` rhythm
- Radius: `rounded-xl` (24px) cards/drawer, `rounded-lg` (14px) buttons
- Elevation: `shadow-md` (EventHeaderCard), `shadow-lg` (drawer)
- Motion: `duration-state-change ease-state-change` (hover), `duration-surface-enter ease-surface-enter` (drawer enter)

## Mobile Behavior
- `<1024px`: Sidebar hidden in grid; accessible via info-icon toggle in breadcrumb
- Drawer slides from right, shows full EventHeaderCard with back button
- Tabs + content remain primary focus per spec priority

## Desktop Behavior
- `≥1024px`: 2-col grid (3/12 sidebar, 9/12 main) unchanged
- Breadcrumb shows "Acara / Event Title" link (no mobile toggle visible)
- Tab bar standalone above tab panel cards

## Concerns
- None. All verifications pass. Implementation matches spec exactly.