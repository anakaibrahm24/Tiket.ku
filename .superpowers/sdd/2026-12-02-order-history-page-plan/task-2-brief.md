### Task 2: Hook penggabung data riwayat

**Files:**
- Create: `src/features/orders/hooks/useOrderHistory.ts`

**Interfaces:**
- Consumes: `getOrders`, `getEventsByIds`, `getTicketsByOrderIds`, `OrderHistoryItem`.
- Produces: `useOrderHistory(enabled: boolean): { items: OrderHistoryItem[]; isLoading: boolean; error: string | null }`.

- [ ] **Step 1: Buat hook dengan guard `enabled`**
  Buat `src/features/orders/hooks/useOrderHistory.ts`. Jika `enabled` false, jangan menjalankan query dan kembalikan `items: []`, `isLoading: false`, `error: null`. Gunakan pola `let active = true` seperti `TicketPage.tsx` agar setState setelah unmount tidak terjadi.

- [ ] **Step 2: Gabungkan order, event, dan tiket**
  Dari hasil `getOrders()`, kumpulkan `eventId` unik dan `orderId` unik. Panggil `getEventsByIds` dan `getTicketsByOrderIds` secara paralel. Bangun `Map` event berdasarkan `id` dan `Set` ticket berdasarkan `orderId`. Petakan tiap order ke `OrderHistoryItem`: `event` boleh `null`; `hasTicket` bernilai true jika `orderId` ada di `Set`.

- [ ] **Step 3: Tangani error dan loading**
  Tetap `isLoading: true` sampai ketiga query selesai. Tangkap error dan simpan pesan `caught instanceof Error ? caught.message : "Gagal memuat riwayat pesanan."`. Kembalikan `items: []` saat error.

- [ ] **Step 4: Verifikasi Task 2**
  Jalankan `npm run lint`, `$env:NODE_OPTIONS='--max-old-space-size=4096'; npx tsc -b`, dan `npm run build`. Expected: tsc dan build exit 0; lint hanya error pre-existing di `.agents/skills/**`.

- [ ] **Step 5: Commit Task 2**
  `git commit -m "feat(orders): add order history hook"`.

---
