import { useEffect, useState } from "react";

import { getEventsByIds } from "@/features/events/service/eventService";
import { getOrders } from "@/features/orders/service/orderService";
import type { OrderHistoryItem } from "@/features/orders/types/orderHistory.types";
import { getTicketsByOrderIds } from "@/features/tickets/service/ticketService";

interface OrderHistoryResult {
  items: OrderHistoryItem[];
  isLoading: boolean;
  error: string | null;
}

export const useOrderHistory = (enabled: boolean): OrderHistoryResult => {
  const [items, setItems] = useState<OrderHistoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(enabled);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!enabled) {
      setItems([]);
      setError(null);
      setIsLoading(false);
      return;
    }

    let active = true;
    setIsLoading(true);
    setError(null);

    const load = async () => {
      try {
        const orders = await getOrders();
        if (!active) return;

        const eventIds = [...new Set(orders.map((order) => order.eventId))];
        const orderIds = [...new Set(orders.map((order) => order.id))];

        const [events, tickets] = await Promise.all([
          getEventsByIds(eventIds),
          getTicketsByOrderIds(orderIds),
        ]);
        if (!active) return;

        const eventsById = new Map(events.map((event) => [event.id, event]));
        const orderIdsWithTicket = new Set(tickets.map((ticket) => ticket.orderId));

        setItems(
          orders.map((order) => ({
            order,
            event: eventsById.get(order.eventId) ?? null,
            hasTicket: orderIdsWithTicket.has(order.id),
          })),
        );
      } catch (caught) {
        if (active) {
          setError(caught instanceof Error ? caught.message : "Gagal memuat riwayat pesanan.");
          setItems([]);
        }
      } finally {
        if (active) setIsLoading(false);
      }
    };

    void load();
    return () => {
      active = false;
    };
  }, [enabled]);

  if (!enabled) return { items: [], isLoading: false, error: null };

  return { items, isLoading, error };
};
