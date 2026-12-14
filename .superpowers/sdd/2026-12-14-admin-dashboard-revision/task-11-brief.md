# Task 11: Fix AdminEventDetailPage Layout (Mobile + Desktop Polish)

## Context
- User reports layout is "berantakan" (messy) on event detail page
- Spec §2.2 shows 2-col desktop (≥1024px): sidebar (3/12) + main (9/12)
- Spec §2.2 Mobile (<1024px): sidebar as drawer/off-canvas OR stacked above tabs
- Current: sidebar `hidden lg:block` — completely hidden on mobile

## Requirements

### Fix `AdminEventDetailPage.tsx`:
1. **Add back button** in breadcrumb area (per spec sidebar has `[← Kembali]`)
2. **Mobile sidebar**: add drawer/off-canvas for EventHeaderCard on < lg
   - Toggle button in breadcrumb/header area
   - Drawer overlay with EventHeaderCard content
3. **Clean up tab bar**: move tab bar out of card wrapper in AdminEventDetailTabs (per spec, tab bar is at top of main content, not inside card)
4. **Spacing**: ensure consistent gutters per DESIGN.md tokens

### Fix `AdminEventDetailTabs.tsx`:
1. **Remove outer card wrapper** — tab bar should be standalone at top of content area
2. **Tab panels**: each panel in its own card `bg-light-surface-container-lowest border border-light-outline-variant rounded-xl p-6`
3. **Tab bar**: per spec §4.4 — `flex border-b border-light-outline-variant mb-6` with underline indicator

### Fix `EventHeaderCard.tsx`:
1. **Add back button** at top (only shown in mobile drawer context)

### Verify:
- `npx tsc -b` PASS
- `npm run lint` PASS
- `npm run build` PASS
- Desktop: 2-col grid works
- Mobile: sidebar accessible via drawer toggle

## Report File
`.superpowers/sdd/2026-12-14-admin-dashboard-revision/task-11-report.md`