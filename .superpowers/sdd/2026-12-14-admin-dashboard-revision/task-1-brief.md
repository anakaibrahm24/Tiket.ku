# Task 1: Add `getEventById` to Event Service

## Plan Context
- **Plan:** docs/superpowers/plans/2026-12-14-admin-dashboard-revision-plan.md
- **Spec:** docs/superpowers/specs/2026-12-14-admin-event-detail-design.md (Sections 6.1, 6.3)
- **Goal:** Add `getEventById(id: string): Promise<EventWithCategories>` to `adminEventService` for the new event detail page.

## Requirements (verbatim from plan)

### Step 1: Add `EventWithCategories` type
```typescript
// src/features/events/types/event.types.ts (or inline in service)
interface EventWithCategories extends EventRecord {
  categories: EventCategoryRecord[];
}
```

### Step 2: Implement `getEventById` in `eventService.ts`
```typescript
async getEventById(id: string): Promise<EventWithCategories> {
  const { data: eventData, error: eventError } = await supabase
    .from("events")
    .select("*")
    .eq("id", id)
    .single();
  if (eventError) throw new Error(mapAdminError(eventError));

  const { data: catData, error: catError } = await supabase
    .from("ticket_categories")
    .select("*")
    .eq("event_id", id)
    .order("price", { ascending: false });
  if (catError) throw new Error(mapAdminError(catError));

  return {
    ...mapEvent(eventData as EventRow),
    categories: (catData as CategoryRow[]).map(mapCategory),
  };
}
```

## Interfaces
- **Consumes:** `supabase` client from `@/lib/supabase`, `mapAdminError` from `./errorMapper`
- **Produces:** `adminEventService.getEventById(id: string): Promise<EventWithCategories>`

## Global Constraints
- TypeScript strict mode — no `any`, no `@ts-ignore`
- Data access via service layer only
- Path aliases: `@/*` → `src/*`
- Run `npx tsc -b` before commit — must pass

## Report File
Write full report to: `.superpowers/sdd/2026-12-14-admin-dashboard-revision/task-1-report.md`

Return only: status (DONE/DONE_WITH_CONCERNS/NEEDS_CONTEXT/BLOCKED), commits, one-line test summary, concerns.