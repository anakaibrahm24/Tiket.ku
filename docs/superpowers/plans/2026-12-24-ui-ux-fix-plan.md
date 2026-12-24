# UI/UX Fix Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Branch:** `fix/ui-ux-tokens-a11y`

**Goal:** Menstandarisasi token desain, memperbaiki aksesibilitas (a11y), dan merapikan pola UI sesuai spesifikasi `docs/superpowers/specs/2026-12-23-ui-ux-fix-design.md`.

**Architecture:** Pendekatan inkremental per-komponen (P0→P3), memastikan setiap perubahan terisolasi dan dapat diverifikasi.

**Tech Stack:** React 19, TypeScript 5.7, Tailwind CSS 4, shadcn/ui.

**Spec:** `docs/superpowers/specs/2026-12-23-ui-ux-fix-design.md`

## Global Constraints

- Design tokens: DESIGN.md canonical names only.
- Typography: `font-display` (headings), `font-body` (body), `font-label` (labels), `font-mono` (currency).
- Motion: 150ms ease-out; `motion-reduce:transition-none` wajib.
- Language: UI text Bahasa Indonesia.
- TypeScript: Strict mode, no `any`.
- Data access: Via service modules.

## Review Focus

1. `prefers-reduced-motion: reduce` → Semua animasi berhenti.
2. Navigasi Keyboard (Tab/Shift+Tab/Enter/Arrows) → Semua elemen interaktif dapat diakses.
3. Screen Reader → Label form & landmarks terbaca.
4. High Contrast → Focus outlines terlihat.
5. Responsivitas (<375px) → Tidak ada horizontal scroll.

---

## Task 1: Scaffolding & Shared Primitives

**Files:**
- Create: `src/components/StatusBadge.tsx`
- Create: `src/components/SkipLink.tsx`

**Interfaces:**
- Produces: `StatusBadge` component, `SkipLink` component.

- [ ] **Step 1: Implement `StatusBadge.tsx`**
- [ ] **Step 2: Implement `SkipLink.tsx`**
- [ ] **Step 3: Commit**

## Task 2: Core Components Fixes (Token & A11y)

**Files:**
- Modify: `src/components/Button.tsx`, `src/components/InputField.tsx`, `src/components/Alerts.tsx`, `src/components/Badge.tsx`

- [ ] **Step 1: Migrasi `Button` (variant consolidation & tokens)**
- [ ] **Step 2: Migrasi `InputField` (a11y labels)**
- [ ] **Step 3: Migrasi `Alerts` & `Badge` (token mapping)**
- [ ] **Step 4: Commit**

## Task 3: Complex Components Migration

**Files:**
- Modify: `src/components/RadioSelector.tsx` (Rewrite to native), `src/components/Tabs.tsx` (ARIA fix), `src/components/Navbar.tsx`

- [ ] **Step 1: Rewrite `RadioSelector`**
- [ ] **Step 2: Update `Tabs` (A11y ARIA)**
- [ ] **Step 3: Update `Navbar` (Dropdown & skip link)**
- [ ] **Step 4: Commit**

## Task 4: Feature-Specific Component Fixes

**Files:**
- Modify: `src/features/payment/components/PaymentMethods.tsx`, `src/features/orders/components/OrderHistoryCard.tsx`, `src/features/orders/components/OrderDetailDialog.tsx`

- [ ] **Step 1: Update `PaymentMethods`**
- [ ] **Step 2: Update `OrderHistoryCard` & `OrderDetailDialog` (StatusBadge integration)**
- [ ] **Step 3: Commit**

## Task 5: Pages Layout & Accessibility Hierarchy

**Files:**
- Modify: `src/features/home/page/Home.tsx`, `src/features/auth/page/LoginPage.tsx`, `src/features/checkout/page/CheckoutPage.tsx` ... (semua page)

- [ ] **Step 1: Audit & Fix Heading Hierarchy per page**
- [ ] **Step 2: Connect `SkipLink` to `#main`**
- [ ] **Step 3: Commit**
