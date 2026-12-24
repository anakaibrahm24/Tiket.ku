import { requireUserId } from "@/features/auth/service/authService";
import type { BuyerInput, OrderItemInput } from "@/features/events/types/event.types";
import type { OrderItemRecord, OrderRecord } from "@/features/orders/types/order.types";
import { allowedPaymentMethods } from "@/features/orders/types/payment.types";
import type { PaymentMethod } from "@/features/orders/types/payment.types";
import { supabase } from "@/lib/supabase";

interface CreateOrderInput {
  eventId: string;
  items: OrderItemInput[];
  buyer: BuyerInput;
}

interface CompletePaymentInput {
  orderId: string;
  method: PaymentMethod;
}

interface CreateOrderResult {
  order_id: string;
  total_amount: number;
}

interface OrderRow {
  id: string;
  event_id: string;
  buyer_name: string;
  buyer_email: string;
  identity_number: string;
  gender: OrderRecord["gender"];
  items: OrderItemRecord[];
  total_amount: number;
  status: OrderRecord["status"];
  payment_method: OrderRecord["paymentMethod"];
  created_at: string;
}

const mapOrder = (row: OrderRow): OrderRecord => ({
  id: row.id,
  eventId: row.event_id,
  buyerName: row.buyer_name,
  buyerEmail: row.buyer_email,
  identityNumber: row.identity_number,
  gender: row.gender,
  items: row.items,
  totalAmount: row.total_amount,
  status: row.status,
  paymentMethod: row.payment_method,
  createdAt: row.created_at,
});

export const createOrder = async ({
  eventId,
  items,
  buyer,
}: CreateOrderInput): Promise<{ orderId: string; totalAmount: number }> => {
  await requireUserId();

  const { data, error } = await supabase.rpc("create_order", {
    p_event_id: eventId,
    p_items: items.map(({ categoryId, qty }) => ({ categoryId, qty })),
    p_buyer_name: buyer.fullName,
    p_buyer_email: buyer.email,
    p_identity_number: buyer.identityNumber,
    p_gender: buyer.gender,
  });

  if (error) throw error;
  const [result] = (data ?? []) as CreateOrderResult[];
  if (!result) throw new Error("Pesanan gagal dibuat.");
  return { orderId: result.order_id, totalAmount: result.total_amount };
};

export const completePayment = async ({
  orderId,
  method,
}: CompletePaymentInput): Promise<{ ticketId: string }> => {
  if (!allowedPaymentMethods.includes(method as never)) {
    throw new Error("Metode pembayaran tidak valid.");
  }

  const { data, error } = await supabase.rpc("complete_payment", {
    p_order_id: orderId,
    p_payment_method: method,
  });

  if (error) throw error;
  return { ticketId: data as string };
};

export const getOrderById = async (orderId: string): Promise<OrderRecord | null> => {
  const { data, error } = await supabase
    .from("orders")
    .select(
      "id, event_id, buyer_name, buyer_email, identity_number, gender, items, total_amount, status, payment_method, created_at",
    )
    .eq("id", orderId)
    .single();

  if (error?.code === "PGRST116") return null;
  if (error) throw error;

  return mapOrder(data as OrderRow);
};

export const getOrders = async (): Promise<OrderRecord[]> => {
  await requireUserId();

  const { data, error } = await supabase
    .from("orders")
    .select(
      "id, event_id, buyer_name, buyer_email, identity_number, gender, items, total_amount, status, payment_method, created_at",
    )
    .order("created_at", { ascending: false });

  if (error) throw error;

  return (data as OrderRow[]).map(mapOrder);
};
