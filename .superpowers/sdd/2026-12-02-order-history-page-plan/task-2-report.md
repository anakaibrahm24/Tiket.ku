# Task 2 Report: Hook penggabung data riwayat

- **Status:** DONE
- **Branch:** feat/order-history-page
- **Base commit:** 6bd62d0
- **Commit:** cb0e021 `feat(orders): add order history hook`

## Files

- Created: `src/features/orders/hooks/useOrderHistory.ts` (74 lines)

## Implementation

- Hook signature: `useOrderHistory(enabled: boolean): { items: OrderHistoryItem[]; isLoading: boolean; error: string | null }`.
- When `enabled` is false: no queries run; the hook returns `items: []`, `isLoading: false`, `error: null` (guarded return, so no stale state leaks).
- When enabled: `getOrders()` first, then unique `eventId` and unique `orderId` arrays, then `getEventsByIds` and `getTicketsByOrderIds` in parallel via `Promise.all`.
- Builds `Map` of events by id and `Set` of ticket order ids. Each order maps to `{ order, event: EventRecord | null, hasTicket }`.
- `isLoading` stays true until all three queries settle. Errors are caught and surfaced as `caught instanceof Error ? caught.message : "Gagal memuat riwayat pesanan."`, with `items` reset to `[]`.
- Unmount safety with `let active = true` and cleanup, following the `TicketPage.tsx` pattern.
- No direct Supabase calls; only the service functions from Task 1. No new dependencies, no schema/RLS changes.

## Verification

| Command | Result |
| --- | --- |
| `npm run lint` | Exit 1, only pre-existing errors under `.agents/skills/**` (49 errors, 2 warnings); no findings in the new hook |
| `npx eslint src/features/orders/hooks/useOrderHistory.ts` | Exit 0, clean |
| `$env:NODE_OPTIONS='--max-old-space-size=4096'; npx tsc -b` | Exit 0 |
| `npm run build` | Exit 0 (Vite build succeeded; pre-existing >500 kB chunk warning only) |

## Self-review

- Diff contains only the new hook file; no docs files staged or committed.
- No `any`, no `@ts-ignore`; all imports use the `@/` alias.
- Services consume the Task 1 contracts as specified.
- `git status` after commit still shows only the untracked `docs/superpowers/` files, left untouched per instruction.

## Notes

- No automated tests configured in the repo, so the hook was validated by type-check, lint, and production build only. Runtime behavior (auth-gated history load, empty history, error path) remains to be covered by the Task 3 UI integration/manual check.
