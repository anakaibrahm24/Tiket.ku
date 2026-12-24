### Task 1: Tipe dan service pembaca riwayat

**Files:**
- Modify: `src/features/orders/service/orderService.ts`
- Modify: `src/features/events/service/eventService.ts`
- Modify: `src/features/tickets/service/ticketService.ts`
- Create: `src/features/orders/types/orderHistory.types.ts`

**Interfaces:**
- Consumes: `supabase` dari `@/lib/supabase`; `OrderRecord`, `OrderItemRecord` dari `order.types.ts`; `EventRecord` dari `event.types.ts`; `OrderTicket` dari `event.types.ts`; `requireUserId` dari `authService.ts`.
- Produces:
  - `OrderHistoryStatusFilter = "semua" | "menunggu" | "selesai" | "dibatalkan"`
  - `OrderHistoryItem = { order: OrderRecord; event: EventRecord | null; hasTicket: boolean }`
  - `getOrders(): Promise<OrderRecord[]>`
  - `getEventsByIds(eventIds: string[]): Promise<EventRecord[]>`
  - `getTicketsByOrderIds(orderIds: string[]): Promise<OrderTicket[]>`

- [ ] **Step 1: Buat branch kerja**
  Buat branch `feat/order-history-page` dari branch kerja saat ini. Pastikan tidak ada perubahan user yang ikut ter-commit.

- [ ] **Step 2: Buat tipe riwayat**
  Buat `src/features/orders/types/orderHistory.types.ts` berisi `OrderHistoryStatusFilter` dan `OrderHistoryItem` persis seperti pada Interfaces. Tidak boleh mengubah `OrderRecord` yang sudah dipakai checkout dan tiket.

- [ ] **Step 3: Tambah `getOrders` ke `orderService.ts`**
  Panggil `requireUserId()`, lalu query `.from("orders").select("id, event_id, buyer_name, buyer_email, identity_number, gender, items, total_amount, status, payment_method, created_at").order("created_at", { ascending: false })`. Petakan `OrderRow` yang sudah ada ke `OrderRecord`. Lempar error Supabase apa adanya; jangan menambah `.eq("user_id", ...)`.

- [ ] **Step 4: Tambah `getEventsByIds` ke `eventService.ts`**
  Kembalikan `[]` untuk `eventIds` kosong. Untuk sisanya, query `.from("events").select("*, ticket_categories(*)").in("id", eventIds)` tanpa filter tanggal, lalu petakan dengan `mapEvent` yang sudah ada. Lempar error Supabase apa adanya.

- [ ] **Step 5: Tambah `getTicketsByOrderIds` ke `ticketService.ts`**
  Kembalikan `[]` untuk `orderIds` kosong. Untuk sisanya, query `.from("tickets").select("id, order_id, qr_code, issued_at").in("order_id", orderIds)` dan petakan setiap baris ke `OrderTicket`. Jangan pakai `.single()`.

- [ ] **Step 6: Verifikasi Task 1**
  Jalankan `npm run lint`, `$env:NODE_OPTIONS='--max-old-space-size=4096'; npx tsc -b`, dan `npm run build`. Expected: tsc dan build exit 0; lint hanya error pre-existing di `.agents/skills/**`.

- [ ] **Step 7: Commit Task 1**
  `git commit -m "feat(orders): add order history read services"`.

---
