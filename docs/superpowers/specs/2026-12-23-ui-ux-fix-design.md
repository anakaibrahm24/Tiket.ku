# UI/UX Fix Design — Tiket.ku

## Intent & Why

Static audit of all 18 shared components + 7 main pages + 4 feature components revealed systemic **token drift** (legacy `ink-*`, `surface-*`, `line-*` tokens used instead of DESIGN.md canonical tokens), **accessibility gaps** (missing aria-labels, focus styles, semantic HTML), and **inconsistent patterns** (Button variant explosion, non-native radio, missing ARIA on Tabs).

These are P0/P1 blockers for production. Fixing them now prevents compounding technical debt and ensures the MVP meets accessibility standards.

---

## Goals

1. **Token compliance** — 100% components use DESIGN.md canonical tokens (light/dark theme, typography, spacing, radius, elevation, motion)
2. **Accessibility baseline** — All interactive elements have visible focus, aria-labels, semantic HTML, proper form labeling
3. **Pattern consolidation** — Reduce Button variants from 7→5, extract StatusBadge, use native radio inputs
4. **Motion safety** — All transitions respect `prefers-reduced-motion`
5. **Keyboard navigation** — Navbar dropdown, Tabs, RadioSelector fully keyboard accessible

---

## Non-Goals

- Visual redesign (colors, layout, spacing scale unchanged)
- New components (only fixing existing)
- Dark theme implementation (tokens exist in DESIGN.md but not wired; defer to v1.1)
- Test suite setup (Vitest planned separately)

---

## Anti-Goals

- Introducing new dependencies
- Breaking existing user flows
- Creating new token names (use DESIGN.md exactly)
- Over-engineering Button/StatusBadge APIs

---

## Constraints (from AGENTS.md + DESIGN.md)

| Constraint | Value |
|------------|-------|
| **Design tokens** | DESIGN.md canonical names only (e.g., `bg-light-surface`, `text-light-on-surface`, `border-light-outline-variant`, `rounded-lg` (14px), `rounded-xl` (24px)) |
| **Typography** | `font-display` (Plus Jakarta Sans) for headings, `font-body` (Inter) for body, `font-label` for UI labels, `font-mono` for currency |
| **Spacing scale** | 4, 6, 8, 12, 16, 24, 32, 48 |
| **Motion** | 150ms ease-out standard; `motion-reduce:transition-none` on all transitions |
| **Language** | UI text in Bahasa Indonesia |
| **TypeScript** | Strict mode; no `any`/`@ts-ignore` |
| **Components** | Shared in `src/components/`, feature-specific in `src/features/<feature>/components/` |
| **Data access** | Via service modules, not direct Supabase calls |
| **RLS** | Owner-based for orders/tickets |

---

## Approaches Considered

### Approach A: Incremental per-component fixes (Chosen)
- Fix tokens + a11y per component in priority order (P0→P3)
- Each component change is independently verifiable
- Low risk, easy to review, git history stays clean

### Approach B: Global token migration script + component fixes
- Codemod to replace legacy tokens, then manual a11y fixes
- Risk: codemod misses context-specific usage (e.g., `text-ink-900` vs `text-light-on-surface`)
- Rejected: too error-prone for semantic token mapping

### Approach C: Rewrite components from scratch with shadcn/ui
- Replace custom components with shadcn/ui equivalents
- Risk: loses custom variants (CardAction, QrPassCard, SummaryCard), high effort
- Rejected: YAGNI — existing components functional, just need token/a11y alignment

---

## Design Decisions

### Token Migration Map (Legacy → Canonical)

| Legacy Token | Canonical (Light) | Notes |
|--------------|-------------------|-------|
| `bg-surface-white` | `bg-light-surface` | Primary surface |
| `bg-surface-muted` | `bg-light-surface-container-high` | Muted surface |
| `bg-surface-subtle` | `bg-light-surface-container-highest` | Subtle hover |
| `text-ink-900` | `text-light-on-surface` | Primary text |
| `text-ink-700` | `text-light-on-surface-variant` | Secondary text |
| `text-ink-600` | `text-light-on-surface-variant` | Tertiary text |
| `text-ink-500` | `text-light-outline` | Placeholder/disabled |
| `text-surface-white` | `text-light-on-primary` | On primary bg |
| `border-line-soft` | `border-light-outline-variant` | Default border |
| `border-border` | `border-light-outline` | Stronger border |
| `bg-brand-tint` | `bg-brand-tint` | ✅ Already canonical |
| `text-brand-deep` | `text-brand-deep` | ✅ Already canonical |
| `bg-night-950/40` | `bg-light-inverse-surface/60` | Overlay backdrop |
| `bg-light-surface/60` | `bg-light-surface/60` | ✅ LoadingState overlay OK |
| `text-primary` | `text-brand-blue` | Alerts info variant |
| `bg-primary/10` | `bg-brand-tint` | Alerts info variant |
| `border-primary` | `border-brand-blue` | Alerts info variant |

### Button Variant Consolidation

| Current (7) | New (5) | Mapping |
|-------------|---------|---------|
| `primary` | `primary` | Primary actions |
| `with-icon` | `primary` + `icon` prop | Icon + label |
| `secondary` | `secondary` | Secondary actions |
| `icon` | `ghost` + `icon` prop | Icon-only (needs aria-label) |
| `oauth` | `outline` | OAuth providers |
| `glass` | `ghost` | Transparent |
| `disabled` | **Remove** — use `disabled` prop on any variant | |

### StatusBadge Component (New)

Extract from `CardAction`, `OrderHistoryCard`, `OrderDetailDialog`:
```tsx
interface StatusBadgeProps {
  status: 'available' | 'low' | 'sold-out' | 'pending' | 'paid' | 'cancelled';
  size?: 'sm' | 'md';
}
```

### RadioSelector → Native Radio Group

Replace `<button>` cards with:
```tsx
<fieldset>
  <legend>{label}</legend>
  {options.map(opt => (
    <label key={opt.value} className="flex items-start gap-3 ...">
      <input type="radio" name={name} value={opt.value} className="sr-only peer" />
      <div className="peer-checked:border-brand-blue peer-checked:bg-brand-tint ...">
        {opt.label} {opt.description && <span>{opt.description}</span>}
      </div>
    </label>
  ))}
</fieldset>
```

### Tabs ARIA Enhancement

```tsx
<div role="tablist" aria-orientation="horizontal">
  {items.map(item => (
    <button
      role="tab"
      aria-selected={active}
      aria-controls={`panel-${item.id}`}
      id={`tab-${item.id}`}
      ...
    />
  ))}
</div>
<div role="tabpanel" id={`panel-${activeId}`} aria-labelledby={`tab-${activeId}`}>
  {children}
</div>
```

---

## Review Focus (Inputs Most Likely to Break)

| Input / Condition | Expected Behavior | Test Location |
|-------------------|-------------------|---------------|
| `prefers-reduced-motion: reduce` | All transitions/animations disabled | Task 3 (Motion) |
| Keyboard-only navigation (Tab/Shift+Tab/Enter/Escape/Arrows) | All interactive elements reachable, operable, focus visible | Task 4 (Keyboard) |
| Screen reader (NVDA/VoiceOver) | All form controls labeled, status announced, landmarks present | Task 2 (A11y) |
| High contrast mode (Windows) | Focus outlines visible, color-only states have text/icons | Task 1 (Tokens) |
| Viewport < 375px | No horizontal overflow, touch targets ≥ 44×44px | Task 5 (Responsive) |

---

## File Map (What Changes Where)

### Shared Components (`src/components/`)
| File | Changes |
|------|---------|
| `Button.tsx` | Variant consolidation, token migration, focus styles |
| `InputField.tsx` | Token migration, ensure label association |
| `CardAction.tsx` | Token migration, use StatusBadge, focus styles |
| `QrPassCard.tsx` | Token migration, aria-hidden on decorative icon |
| `SummaryCard.tsx` | Token migration |
| `Stepper.tsx` | Token migration, motion-reduce |
| `RadioSelector.tsx` | **Rewrite** as native radio group, token migration |
| `Tabs.tsx` | Token migration, full ARIA, motion-reduce |
| `RequireAuth.tsx` | Token migration (LoadingState overlay) |
| `LoadingState.tsx` | Token migration, motion-reduce on spinner |
| `Spinner.tsx` | Already has motion-reduce ✅ |
| `Searchbar.tsx` | Token migration, focus styles, aria-label on icon |
| `Alerts.tsx` | Token migration (map AlertVariant to canonical), motion-reduce |
| `Badge.tsx` | Token migration, remove `timer` variant |
| `Banner.tsx` | Token migration |
| `Drawer.tsx` | Token migration (backdrop), focus trap, aria-label |
| `Navbar.tsx` | Token migration, keyboard dropdown, skip link, aria-labels |
| `Footer.tsx` | Token migration |

### Feature Components
| File | Changes |
|------|---------|
| `src/features/payment/components/PaymentMethods.tsx` | Token migration, focus styles |
| `src/features/orders/components/OrderHistoryCard.tsx` | Token migration, use StatusBadge |
| `src/features/orders/components/OrderDetailDialog.tsx` | Token migration, use StatusBadge, dialog focus trap |

### Pages (verify heading hierarchy, skip link target)
| File | Changes |
|------|---------|
| `src/features/home/page/Home.tsx` | Heading hierarchy, skip link target `#main` |
| `src/features/events/page/EventsPage.tsx` | Heading hierarchy, empty state |
| `src/features/events/page/EventDetailPage.tsx` | Heading hierarchy |
| `src/features/auth/page/LoginPage.tsx` | Form labels, heading hierarchy |
| `src/features/checkout/page/CheckoutPage.tsx` | Heading hierarchy, form labels |
| `src/features/tickets/page/TicketPage.tsx` | Heading hierarchy |
| `src/features/orders/page/OrderHistoryPage.tsx` | Heading hierarchy, empty state |

### New Files
| File | Purpose |
|------|---------|
| `src/components/StatusBadge.tsx` | Extracted status badge component |
| `src/components/SkipLink.tsx` | Skip to main content link |

---

## Branch Strategy

- **Branch:** `fix/ui-ux-tokens-a11y`
- **Commit per task** (12 tasks → 12 commits)
- **Conventional Commits:** `fix(components): ...`, `feat(components): ...`, `refactor(components): ...`