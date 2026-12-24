import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";

vi.mock("@/features/orders/service/orderService", () => ({
  createOrder: vi.fn(),
  completePayment: vi.fn(),
}));
vi.mock("@/features/events/service/eventService", () => ({
  getEventById: vi.fn(),
}));
vi.mock("@/features/auth/service/authService", () => ({
  getSession: vi.fn(),
}));
vi.mock("@/components/Navbar", () => ({
  default: () => null,
}));
vi.mock("@/components/QRDummy", () => ({
  default: () => <div data-testid="qr-dummy" />,
}));

import CheckoutPage from "@/features/checkout/page/CheckoutPage";
import { createOrder, completePayment } from "@/features/orders/service/orderService";
import { getEventById } from "@/features/events/service/eventService";
import { getSession } from "@/features/auth/service/authService";

const mockEvent = {
  id: "evt-1",
  title: "FinalMatch",
  eventDate: "2026-12-25",
  eventTime: "19:00",
  timeZone: "WIB",
  venue: "GBK",
  imageUrl: null,
  categories: [{ id: "cat-1", name: "Tribun Barat", price: 150000, remaining: 10 }],
} as never;

const renderPage = async () => {
  const utils = render(
    <MemoryRouter initialEntries={["/events/evt-1/checkout?categoryId=cat-1&qty=1"]}>
      <Routes>
        <Route path="/events/:eventId/checkout" element={<CheckoutPage />} />
      </Routes>
    </MemoryRouter>,
  );
  await act(async () => {});
  return utils;
};

const fillForm = () => {
  fireEvent.change(screen.getByLabelText(/Nama Lengkap/i), {
    target: { value: "Risa Setiawan" },
  });
  fireEvent.change(screen.getByLabelText(/Nomor NIK /i), {
    target: { value: "1234567890123456" },
  });
  fireEvent.change(screen.getByLabelText(/Email E-Tiket/i), {
    target: { value: "risa@example.com" },
  });
};

const tickSecond = () =>
  act(async () => {
    vi.advanceTimersByTime(1000);
  });

describe("CheckoutPage state machine", async () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();
    vi.mocked(getEventById).mockResolvedValue(mockEvent);
    vi.mocked(getSession).mockResolvedValue({ data: { session: { user: null } } } as never);
    vi.mocked(createOrder).mockResolvedValue({ orderId: "ord-1", totalAmount: 150000 } as never);
    vi.mocked(completePayment).mockResolvedValue({} as never);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("shows submit button and is not locked while idle", async () => {
    await renderPage();

    expect(screen.getByRole("button", { name: /Bayar Rp/ })).toBeInTheDocument();
    expect(screen.getByLabelText(/Nama Lengkap/i)).not.toBeDisabled();
  });

  it("transitions idle → paying on submit, locks the form, and shows the waiting panel", async () => {
    await renderPage();
    fillForm();

    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: /Bayar Rp/ }));
    });

    expect(createOrder).toHaveBeenCalledTimes(1);
    await act(async () => {
      vi.advanceTimersByTime(0);
    });

    expect(screen.getByText(/Menunggu konfirmasi pembayaran · waktu tersisa 5 detik/)).toBeInTheDocument();
    expect(screen.getByLabelText(/Nama Lengkap/i)).toBeDisabled();
    expect(screen.queryByRole("button", { name: /Bayar Rp/ })).not.toBeInTheDocument();
  });

  it("counts down to 0 then shows Pembayaran berhasil + Lihat E-Tiket", async () => {
    await renderPage();
    fillForm();

    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: /Bayar Rp/ }));
    });

    for (let i = 0; i < 4; i++) await tickSecond();
    expect(screen.getByText(/waktu tersisa 1 detik/)).toBeInTheDocument();

    await tickSecond();
    await act(async () => {});

    expect(screen.getByText(/Pembayaran berhasil!/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Lihat E-Tiket/ })).toBeInTheDocument();
    expect(screen.getByLabelText(/Nama Lengkap/i)).toBeDisabled();
  });

  it("calls completePayment when Lihat E-Tiket is clicked and does not create a new order", async () => {
    await renderPage();
    fillForm();

    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: /Bayar Rp/ }));
    });
    for (let i = 0; i < 5; i++) await tickSecond();
    await act(async () => {});

    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: /Lihat E-Tiket/ }));
    });

    expect(completePayment).toHaveBeenCalledWith({ orderId: "ord-1", method: "qris" });
    expect(createOrder).toHaveBeenCalledTimes(1);
  });

  it("shows error and Coba lagi retries completePayment on the same order", async () => {
    vi.mocked(completePayment).mockRejectedValueOnce(new Error("gateway down"));

    await renderPage();
    fillForm();

    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: /Bayar Rp/ }));
    });
    for (let i = 0; i < 5; i++) await tickSecond();
    await act(async () => {});

    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: /Lihat E-Tiket/ }));
    });

    expect(screen.getByText(/gateway down/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Coba lagi/ })).toBeInTheDocument();

    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: /Coba lagi/ }));
    });

    expect(completePayment).toHaveBeenCalledTimes(2);
    expect(createOrder).toHaveBeenCalledTimes(1);
  });
});
