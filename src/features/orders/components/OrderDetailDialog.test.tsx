import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";

import OrderDetailDialog from "@/features/orders/components/OrderDetailDialog";
import type { OrderHistoryItem } from "@/features/orders/types/orderHistory.types";
import type { OrderRecord } from "@/features/orders/types/order.types";

const order: OrderRecord = {
  id: "1",
  eventId: "1",
  buyerName: "Test",
  buyerEmail: "test@example.com",
  identityNumber: "1234567890123456",
  gender: "Laki-laki",
  items: [],
  totalAmount: 0,
  status: "paid",
  paymentMethod: "qris",
  createdAt: "",
};

const item: OrderHistoryItem = {
  order,
  event: null,
  hasTicket: false,
};

describe("OrderDetailDialog", () => {
  it("shows QRIS label for qris payment method", () => {
    render(<OrderDetailDialog item={item} onClose={() => {}} />);

    expect(screen.getByText("QRIS")).toBeInTheDocument();
  });

  it("shows Belum dipilih when payment method is null", () => {
    render(
      <OrderDetailDialog item={{ ...item, order: { ...order, paymentMethod: null } }} onClose={() => {}} />,
    );

    expect(screen.getByText("Belum dipilih")).toBeInTheDocument();
  });
});
