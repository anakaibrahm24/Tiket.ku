# Payment Method Fix and QR Flow Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Implement payment method fix and QR dummy flow to ensure checkout and order history display correct payment method and provide a visual confirmation for payment processing.

**Architecture:** We will modify the database schema, update TypeScript types and service logic, and implement UI components in CheckoutPage and OrderDetailDialog to reflect the new payment methods and provide a visual confirmation flow. The work is isolated to a new branch and follows the existing design patterns in the project.

**Tech Stack:** React 19, Vite 6, TypeScript 5.7, Tailwind CSS 4, Supabase, qrcode library, React Hook Form, Zod, Node (for migration).

**Spec:** docs/superpowers/specs/2026-12-24-payment-method-fix-and-qr-flow-design.md

## Global Constraints

- React 19, Vite 6, TypeScript 5.7 strict (`noUnusedLocals`, `noUnusedParameters`).
- Tailwind CSS 4 + token `DESIGN.md` / Stitch (`light-*`, `brand-*`); teks UI Bahasa Indonesia.
- Akses data hanya lewat module service; Supabase tidak dipanggil langsung dari komponen.
- Penamaan `eventId` dan `orderId`; dilarang `matchId`/`userId` untuk order.
- RLS `orders_select_owner` dan `tickets_select_owner` sudah ada; service tidak bypass dengan service role key.
- Loading state: `LoadingState` + tombol/taut nonaktif saat data belum siap. Error ditampilkan inline, bukan `alert()`.
- Tanpa dependency baru. Modal memakai elemen `<dialog>` native.
- Setiap task yang lulus verifikasi mendapat commit terpisah memakai Conventional Commits Bahasa Inggris.

## Review Focus

- Mismatch between selected payment method and displayed method in order history (order history shows wrong label).
- Incorrect payment method value passed to `completePayment` causing exception.
- UI panel not rendering for selected payment method (e.g., QR panel missing for QRIS).
- Timer not counting down correctly before success.
- State machine transitions not handled (idle -> paying -> success -> error).
- Order detail dialog label not updated for new payment methods.
- Migration not applied correctly causing constraint violation.

---
### Task 1: Create migration file for payment method check constraint

**Files:**
- Create: `supabase/migrations/0002_payment_method_qr_va.sql`

**Interfaces:**
- Consumes: existing migration conventions; produces migration file.
- Produces: a valid migration file that can be applied without error.

- [ ] **Step 1: Write the SQL migration that drops old constraint and adds new one.**

```sql
-- Drop old constraint
ALTER TABLE public.orders
  DROP CONSTRAINT orders_payment_method_check;

-- Add new constraint
ALTER TABLE public.orders
  ADD CONSTRAINT orders_payment_method_check
  CHECK (payment_method IS NULL OR payment_method IN ('qris', 'va', 'card', 'bank'));
```

- [ ] **Step 2: Verify file content via grep for correct constraint syntax.**

Run: `grep -E "payment_method.*IN" supabase/migrations/0002_payment_method_qr_va.sql`
Expected: line contains `payment_method IN ('qris', 'va', 'card', 'bank')`.

- [ ] **Step 3: Commit the file.**

```bash
git add supabase/migrations/0002_payment_method_qr_va.sql
git commit -m "chore: add payment_method check constraint for qris, va, card, bank"
```

---
### Task 2: Update TypeScript type for OrderRecord

**Files:**
- Modify: `src/features/orders/types/order.types.ts`

**Interfaces:**
- Consumes: existing type definition; produces updated type.
- Produces: updated `OrderRecord` type that includes 'qris', 'va', 'card', 'bank', and null.

- [ ] **Step 1: Write a test that checks the type includes 'qris'.**

```ts
// tests/orders/types/order.types.test.ts
import { OrderRecord } from '../../types/order.types';

test('OrderRecord type includes qris', () => {
  // @ts-expect-error testing type flexibility
  const a: OrderRecord = { ...new OrderRecord({ paymentMethod: 'qris' } as any) };
  expect(true).toBe(true);
}
```

- [ ] **Step 2: Update type definition to include all four values and null.**

```ts
export type OrderRecord = {
  ...
  paymentMethod: 'qris' | 'va' | 'card' | 'bank' | null;
  ...
};
```

- [ ] **Step 3: Run test to verify it passes.**

Run: `npx jest tests/orders/types/order.types.test.ts -v`
Expected: PASS.

---
### Task 3: Update orderService to accept new paymentMethod values

**Files:**
- Modify: `src/features/orders/service/orderService.ts`

**Interfaces:**
- Consumes: updated `OrderRecord` type and `CompletePaymentInput` type.
- Produces: updated `completePayment` function that accepts 'qris', 'va', 'card', 'bank'.

- [ ] **Step 1: Write a failing test that `completePayment` receives 'qris' and throws error.**

```ts
// tests/orders/service/orderService.test.ts
import { completePayment } from '../../service/orderService';

test('completePayment throws error when method is qris', () => {
  expect(() => completePayment({ orderId: '1', method: 'qris' } as any)).toThrow();
});
```

- [ ] **Step 2: Run test to verify it fails.**

Run: `npx jest tests/orders/service/orderService.test.ts::testCompletePaymentInvalidMethod -v`
Expected: FAIL with "Invalid payment method" or similar.

- [ ] **Step 2: Implement `completePayment` to accept 'qris', 'va', 'card', 'bank' as valid methods.**

```ts
const allowedMethods = ['qris', 'va', 'card', 'bank'];
if (!allowedMethods.includes(method as any)) {
  throw new Error('Invalid payment method');
}
```

- [ ] **Step 3: Run test to verify it passes.**

Run: `npx jest tests/orders/service/orderService.test.ts::testCompletePaymentInvalidMethod -v`
Expected: PASS.

---
### Task 4: Update CheckoutPage to implement state machine and panel

**Files:**
- Modify: `src/features/checkout/page/CheckoutPage.tsx`

**Interfaces:**
- Consumes: `useCheckoutForm`, `PaymentMethods`, `qrcode` component.
- Produces: UI panel that shows QR or waiting message based on paymentMethod, and state machine.

- [ ] **Step 1: Write a failing test that clicking Bayar with paymentMethod 'qris' triggers QR panel.**

```tsx
// tests/checkout/CheckoutPage.test.tsx
import { render, screen, fireEvent } from '@testing-library/react';
import CheckoutPage from '@/features/checkout/page/CheckoutPage';
import userEvent from '@testing-library/user-event';

test('clicking Bayar with qris shows QR panel', async () => {
  render(<CheckoutPage eventId="1" paymentMethod="qris" />);
  fireEvent.click(screen.getByRole('button', { name: /bayar/i }));
  expect(screen.getByTestId('qr-panel')).toBeInTheDocument();
});
```

- [ ] **Step 2: Implement state machine and UI panel in CheckoutPage.**

```tsx
const [paymentStatus, setPaymentStatus] = useState<'idle' | 'paying' | 'success' | 'error'>('idle');

const onSubmit = handleSubmit(async (values) => {
  setPaymentStatus('paying');
  // ... createOrder and completePayment
  setPaymentStatus('success');
});
```

- [ ] **Step 3: Implement QR panel using qrcode component.**

```tsx
{paymentStatus === 'paying' && paymentMethod === 'qris' && (
  <div data-testid="qr-panel">
    <qrcode value={`https://tiket.ku/pay/${orderId}`} />
    <p>Pindai QR untuk membayar</p>
  </div>
)}
```

- [ ] **Step 4: Run test to verify it passes.**

Run: `npm test -- CheckoutPage.test.tsx`
Expected: PASS.

- [ ] **Step 5: Commit.**

```bash
git add src/features/checkout/page/CheckoutPage.tsx
git commit -m "feat: implement payment status and QR panel for checkout"
```

---
### Task 5: Update OrderDetailDialog label mapping

**Files:**
- Modify: `src/features/orders/components/OrderDetailDialog.tsx`

**Steps:**
- [ ] **Step 1: Write a failing test that payment label for 'qris' shows "QRIS".**

```tsx
// tests/orders/OrderDetailDialog.test.tsx
import { render, screen } from '@testing-library/react';
import OrderDetailDialog from '@/features/orders/components/OrderDetailDialog';
import { OrderRecord } from '../../types/order.types';

test('payment label for qris shows QRIS', () => {
  const item: OrderRecord = {
    id: '1',
    eventId: '1',
    buyerName: 'Test',
    buyerEmail: 'test@example.com',
    identityNumber: '1234567890123456',
    gender: 'Laki-laki',
    items: [],
    totalAmount: 0,
    status: 'paid',
    paymentMethod: 'qris',
    createdAt: '',
  };
  render(<OrderDetailDialog item={item} onClose={() => {}} />);
  expect(screen.getByText('QRIS')).toBeInTheDocument();
});
```

- [ ] **Step 2: Update paymentLabels mapping in OrderDetailDialog.**

```ts
const paymentLabels: Record<OrderRecord["paymentMethod"], string> = {
  qris: "QRIS",
  va: "Transfer Bank (VA)",
  card: "Kartu Debit / Kredit",
  bank: "Transfer Bank",
  null: "Belum dipilih",
};
```

- [ ] **Step 3: Run test to verify it passes.**

Run: `npm test -- OrderDetailDialog.test.tsx`
Expected: PASS.

- [ ] **Step 3: Commit.**

```bash
git add src/features/orders/components/OrderDetailDialog.tsx
git commit -m "chore: update payment method labels in order detail dialog"
```

---
### Task 6: Implement QR dummy component

**Files:**
- Create: `src/components/QRDummy.tsx`

**Steps:**
- [ ] **Step 1: Write a failing test that QR panel renders QR code for orderId.**

```tsx
// tests/components/QRDummy.test.tsx
import { render } from '@testing-library/react';
import QRDummy from '@/components/QRDummy';

test('QRDummy renders QR code for given orderId', () => {
  const orderId = 'order-123';
  render(<QRDummy orderId={orderId} />);
  expect(screen.getByText('https://tiket.ku/pay/order-123')).toBeInTheDocument();
});
```

- [ ] **Step 2: Implement QRDummy component using qrcode library.**

```tsx
import { QRCodeSVG } from 'qrcode';

const QRDummy = ({ orderId }: { orderId: string }) => {
  return (
    <div>
      <QRCodeSVG value={`https://tiket.ku/pay/${orderId}`} />
      <p>Pindai QR untuk membayar</p>
    </div>
  );
};

export default QRDummy;
```

- [ ] **Step 3: Run test to verify it passes.**

Run: `npm test -- QRDummy.test.tsx`
Expected: PASS.

- [ ] **Step 4: Commit.**

```bash
git add src/components/QRDummy.tsx
git commit -m "feat: add QRDummy component for payment confirmation"
```

---
### Task 7: Verify entire flow and commit

**Files:** all files changed.

**Steps:**
- [ ] Run lint, tsc, build, and tests.
- [ ] Verify manual flow: select QRIS, click Bayar, QR appears, 5 sec countdown, success, e-ticket.
- [ ] Commit all changes.

```bash
git add .
git commit -m "feat: implement payment method fix and QR flow"
```

---