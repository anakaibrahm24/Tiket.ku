import type { OrderTicket } from "@/features/events/types/event.types";
import { supabase } from "@/lib/supabase";

interface TicketRow {
  id: string;
  order_id: string;
  qr_code: string;
  qr_token: string;
  issued_at: string;
}

const mapTicket = (row: TicketRow): OrderTicket => ({
  id: row.id,
  orderId: row.order_id,
  qrCode: row.qr_code,
  qrToken: row.qr_token,
  issuedAt: row.issued_at,
});

export const getTicketByOrderId = async (orderId: string): Promise<OrderTicket | null> => {
  const { data, error } = await supabase
    .from("tickets")
    .select("id, order_id, qr_code, issued_at")
    .eq("order_id", orderId)
    .single();

  if (error?.code === "PGRST116") return null;
  if (error) throw error;

  return mapTicket(data as TicketRow);
};

export const getTicketsByOrderIds = async (orderIds: string[]): Promise<OrderTicket[]> => {
  if (orderIds.length === 0) return [];

  const { data, error } = await supabase
    .from("tickets")
    .select("id, order_id, qr_code, issued_at")
    .in("order_id", orderIds);

  if (error) throw error;

  return (data as TicketRow[]).map(mapTicket);
};
