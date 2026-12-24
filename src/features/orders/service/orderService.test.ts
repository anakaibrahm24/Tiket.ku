import { beforeEach, describe, expect, it, vi } from "vitest";
vi.mock("@/lib/supabase", () => ({
  supabase: {
    rpc: vi.fn().mockResolvedValue({ data: "ticket-123", error: null }),
  },
}));
import { supabase } from "@/lib/supabase";
import { completePayment } from "./orderService";
const mockedRpc = vi.mocked(supabase.rpc);

describe("completePayment", () => {
  beforeEach(() => {
    mockedRpc.mockClear();
  });

  it("accepts qris without throwing", async () => {
    await expect(completePayment({ orderId: "order-1", method: "qris" })).resolves.toEqual({
      ticketId: "ticket-123",
    });
    expect(mockedRpc).toHaveBeenCalledWith("complete_payment", {
      p_order_id: "order-1",
      p_payment_method: "qris",
    });
  });

  it("accepts va, card, and bank without throwing", async () => {
    for (const method of ["va", "card", "bank"] as const) {
      await expect(completePayment({ orderId: "order-1", method })).resolves.toEqual({
        ticketId: "ticket-123",
      });
      expect(mockedRpc).toHaveBeenCalledWith("complete_payment", {
        p_order_id: "order-1",
        p_payment_method: method,
      });
    }
  });

  it("rejects invalid payment method", async () => {
    // "cash" is not in allowedPaymentMethods, should throw
    await expect(
      completePayment({ orderId: "order-1", method: "cash" as never }),
    ).rejects.toThrow("Metode pembayaran tidak valid.");
    expect(mockedRpc).not.toHaveBeenCalled();
  });
});