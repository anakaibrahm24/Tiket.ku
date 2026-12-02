import type { EventRecord } from "@/features/events/types/event.types";
import type { OrderRecord } from "@/features/orders/types/order.types";

export type OrderHistoryStatusFilter = "semua" | "menunggu" | "selesai" | "dibatalkan";

export interface OrderHistoryItem {
  order: OrderRecord;
  event: EventRecord | null;
  hasTicket: boolean;
}
