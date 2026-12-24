# Task 7: Add `/admin/events/:eventId` Route to App.tsx

## Plan Context
- **Plan:** docs/superpowers/plans/2026-12-14-admin-dashboard-revision-plan.md
- **Spec:** docs/superpowers/specs/2026-12-14-admin-event-detail-design.md (Sections 7, 6.1, 6.3)
- **Goal:** Register the new event detail route inside `RequireAdmin` + `RequireAuth` guards.

## Requirements

### Modify file: `src/App.tsx`

**Current state (lines 51-65):**
```tsx
<Route
  path="/admin"
  element={
    <RequireAdmin>
      <RequireAuth>
        <AdminDashboardPage />
      </RequireAuth>
    </RequireAdmin>
  }
/>
<Route path="/admin/events" element={<Navigate to="/admin" replace />} />
<Route
  path="/admin/events/:eventId/categories"
  element={<Navigate to="/admin" replace />}
/>
```

**Changes:**
1. Import `AdminEventDetailPage` from `./features/admin/page/AdminEventDetailPage`
2. Replace the existing `/admin/events/:eventId/categories` route with `/admin/events/:eventId` → `AdminEventDetailPage`
3. Wrap in same `RequireAdmin` + `RequireAuth` as the `/admin` route

**New route definition:**
```tsx
<Route
  path="/admin/events/:eventId"
  element={
    <RequireAdmin>
      <RequireAuth>
        <AdminEventDetailPage />
      </RequireAuth>
    </RequireAdmin>
  }
/>
```

4. Keep `/admin/events` → `Navigate to="/admin"` (redirect)
5. Remove `/admin/events/:eventId/categories` redirect (no longer needed)

**Verification:**
- `npx tsc -b` → PASS
- `npm run build` → PASS

**Commit message:** `feat(admin): add /admin/events/:eventId route`

## Report File
Write full report to: `.superpowers/sdd/2026-12-14-admin-dashboard-revision/task-7-report.md`

Return only: status, commits, one-line test summary, concerns.