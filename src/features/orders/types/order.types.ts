export interface OrderItemRecord {
  categoryId: string;
  categoryName: string;
  qty: number;
  price: number;
}

export interface OrderRecord {
  id: string;
  eventId: string;
  buyerName: string;
  buyerEmail: string;
  identityNumber: string;
  gender: "Laki-laki" | "Perempuan";
  items: OrderItemRecord[];
  totalAmount: number;
  status: "pending" | "paid" | "cancelled";
  paymentMethod: "card" | "bank" | null;
  createdAt: string;
}
