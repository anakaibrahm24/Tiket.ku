# Task 1 Report: Tipe dan service pembaca riwayat

- **Status:** DONE
- **Branch:** `feat/order-history-page`
- **Base commit:** 550bb796826cae977af13f560db98eedebbaad04
- **Task commit:** 6bd62d0 `feat(orders): add order history read services`

## Perubahan

### 1. `src/features/orders/types/orderHistory.types.ts` (baru)

```ts
export type OrderHistoryStatusFilter = "semua" | "menunggu" | "selesai" | "dibatalkan";

export interface OrderHistoryItem {
  order: OrderRecord;
  event: EventRecord | null;
  hasTicket: boolean;
}
```

`OrderRecord` tidak diubah. Tipe mengimpor `OrderRecord` dari `order.types.ts` dan `EventRecord` dari `event.types.ts`.

### 2. `src/features/orders/service/orderService.ts`

- Mengekstrak mapper `mapOrder(row: OrderRow): OrderRecord` agar `getOrderById` dan `getOrders` memakai pemetaan yang sama (perilaku `getOrderById` tidak berubah).
- Menambah `getOrders(): Promise<OrderRecord[]>`:
  - memanggil `requireUserId()`;
  - select kolom persis sesuai brief;
  - `.order("created_at", { ascending: false })`;
  - tanpa `.eq("user_id", ...)` — filter owner diserahkan ke RLS;
  - error Supabase dilempar apa adanya.

### 3. `src/features/events/service/eventService.ts`

- Menambah `getEventsByIds(eventIds: string[]): Promise<EventRecord[]>`:
  - `return []` bila `eventIds` kosong;
  - select `*, ticket_categories(*)`, filter `.in("id", eventIds)`, tanpa filter tanggal;
  - memetakan dengan `mapEvent` yang sudah ada;
  - error Supabase dilempar apa adanya.

### 4. `src/features/tickets/service/ticketService.ts`

- Mengekstrak mapper `mapTicket(row: TicketRow): OrderTicket` agar `getTicketByOrderId` dan `getTicketsByOrderIds` konsisten.
- Menambah `getTicketsByOrderIds(orderIds: string[]): Promise<OrderTicket[]>`:
  - `return []` bila `orderIds` kosong;
  - select `id, order_id, qr_code, issued_at`, filter `.in("order_id", orderIds)`;
  - tanpa `.single()`;
  - error Supabase dilempar apa adanya.

## Verifikasi

| Perintah | Hasil |
| --- | --- |
| `npm run lint` | Exit 1, hanya 49 error + 2 warning pre-existing di `.agents/skills/**`. Tidak ada temuan di `src/`. Sesuai ekspektasi brief. |
| `$env:NODE_OPTIONS='--max-old-space-size=4096'; npx tsc -b` | Exit 0, tanpa output. |
| `npm run build` | Exit 0, `built in 8.50s`. Hanya warning pre-existing chunk >500 kB. |

## Self-review

- Empat file sumber yang di-commit persis sesuai daftar brief.
- `docs/superpowers/**` tetap untracked dan tidak ikut ter-stage/commit.
- Tidak ada `any`, `@ts-ignore`, dependency baru, migration, RPC, atau perubahan RLS.
- Tidak ada panggilan Supabase baru di komponen; seluruh query berada di service.
- `getOrders` sengaja tidak memfilter `user_id` sesuai brief, mengandalkan RLS.
- Penamaan service dan mapper mengikuti pola file yang sudah ada.

## Concerns

Tidak ada. Commit 6bd62d0 sudah berisi hanya empat file sumber Task 1; working tree bersih selain dua dokumen `docs/superpowers/` yang memang tidak boleh di-stage.
