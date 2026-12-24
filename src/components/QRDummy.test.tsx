import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";

import QRDummy from "@/components/QRDummy";

describe("QRDummy", () => {
  it("renders QR code panel with payment URL for given orderId", () => {
    render(<QRDummy orderId="order-123" />);

    expect(screen.getByTestId("qr-code")).toBeInTheDocument();
    expect(screen.getByText("https://tiket.ku/pay/order-123")).toBeInTheDocument();
    expect(screen.getByText("Pindai QR untuk membayar")).toBeInTheDocument();
  });
});
