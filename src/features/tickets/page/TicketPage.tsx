import QRCode from "qrcode";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import Button from "@/components/Button";

import { getEventById } from "@/features/events/service/eventService";
import type { EventRecord } from "@/features/events/types/event.types";
import { getOrderById } from "@/features/orders/service/orderService";
import type { OrderRecord } from "@/features/orders/types/order.types";
import { getTicketByOrderId } from "@/features/tickets/service/ticketService";
import { TicketSkeleton } from "@/features/tickets/components/TicketSkeleton";
import type { OrderTicket } from "@/features/events/types/event.types";
import Navbar from "@/components/Navbar";

interface TicketView {
  order: OrderRecord;
  event: EventRecord;
  ticket: OrderTicket;
  qrDataUrl: string;
}

const formatRupiah = (amount: number) =>
  new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(amount);

const paymentLabels: Record<Exclude<OrderRecord["paymentMethod"], null>, string> = {
  qris: "QRIS",
  va: "Transfer Virtual Account",
  card: "Kartu Debit / Kredit",
  bank: "Transfer Bank",
};

const paymentLabel = (method: OrderRecord["paymentMethod"]) =>
  method ? paymentLabels[method] : "Belum dipilih";

const TicketPage = () => {
  const { orderId = "" } = useParams();

  const [view, setView] = useState<TicketView | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        const order = await getOrderById(orderId);
        if (!active) return;
        if (!order) {
          setError("Pesanan tidak ditemukan.");
          return;
        }

        const [event, ticket] = await Promise.all([
          getEventById(order.eventId),
          getTicketByOrderId(orderId),
        ]);
        if (!active) return;

        if (!ticket) {
          setError("E-ticket belum tersedia.");
          return;
        }

        if (!event) {
          setError("Acara tidak ditemukan.");
          return;
        }

        const qrDataUrl = await QRCode.toDataURL(ticket.qrCode, { width: 256, margin: 1 });
        if (active) setView({ order, event, ticket, qrDataUrl });
      } catch (caught) {
        if (active) setError(caught instanceof Error ? caught.message : "Gagal memuat e-ticket.");
      } finally {
        if (active) setIsLoading(false);
      }
    };

    void load();
    return () => {
      active = false;
    };
  }, [orderId]);

  if (isLoading) {
    return (
      <main className="min-h-screen bg-light-surface text-light-on-surface print:bg-white print:px-0 print:py-0">
        <Navbar />
        <div
          role="status"
          className="mx-auto flex max-w-3xl flex-col gap-6 px-6 py-10 print:max-w-none"
        >
          <span className="sr-only">Memuat e-ticket...</span>
          <TicketSkeleton />
        </div>
      </main>
    );
  }

  if (error || !view) {
    return (
      <main className="min-h-screen bg-light-surface text-light-on-surface">
        <Navbar />
        <div className="mx-auto flex max-w-3xl flex-col gap-4 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-8">
          <p className="font-body text-body-md text-danger">{error ?? "E-ticket tidak tersedia."}</p>
          <Link to="/events" className="cursor-pointer font-label text-label-lg text-brand-deep hover:text-brand-blue print:hidden">
            Kembali ke Katalog
          </Link>
        </div>
      </main>
    );
  }

  const { order, event, ticket, qrDataUrl } = view;

  return (
    <main className="min-h-screen bg-light-surface text-light-on-surface print:bg-white print:px-0 print:py-0">
      <Navbar />
      <div className="mx-auto flex max-w-3xl flex-col gap-6 px-6 py-10 print:max-w-none">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <span className="font-label text-label-md text-brand-deep">E-Tiket QR</span>
            <h1 className="font-headline text-headline-md">{event.title}</h1>
          </div>
          <Link to="/events" className="cursor-pointer font-label text-label-lg text-brand-deep hover:text-brand-blue print:hidden">
            Kembali ke Katalog
          </Link>
        </div>

        <section className="flex flex-col gap-6 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-6 shadow-sm lg:p-8 print:max-w-none print:rounded-none print:border-0 print:p-0 print:shadow-none">
          <div className="flex flex-wrap items-start gap-4 border-b border-light-outline-variant pb-5">
            {event.imageUrl ? (
              <img
                src={event.imageUrl}
                alt={event.title}
                width={96}
                height={64}
                className="h-16 w-24 rounded-md border border-light-outline-variant object-cover"
              />
            ) : null}
            <div className="flex flex-col gap-1">
              <p className="font-label text-label-lg text-brand-deep">
                {event.eventDate} · {event.eventTime} {event.timeZone}
              </p>
              <p className="font-body text-body-md text-light-on-surface-variant">{event.venue}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1">
              <span className="font-label text-label-md text-light-outline">Pemegang Tiket</span>
              <span className="font-body text-body-lg">{order.buyerName}</span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="font-label text-label-md text-light-outline">Nomor Order</span>
              <span className="font-mono text-mono-sm tabular-nums">{order.id}</span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="font-label text-label-md text-light-outline">Kategori</span>
              <span className="font-body text-body-lg">
                {order.items.map((item) => `${item.qty}× ${item.categoryName}`).join(", ")}
              </span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="font-label text-label-md text-light-outline">Total Dibayar</span>
              <span className="font-mono text-mono-sm tabular-nums text-brand-deep">
                {formatRupiah(order.totalAmount)}
              </span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="font-label text-label-md text-light-outline">Metode Pembayaran</span>
              <span className="font-body text-body-lg">{paymentLabel(order.paymentMethod)}</span>
            </div>
          </div>

          <div className="flex flex-col items-center gap-3 border-t border-light-outline-variant pt-6">
            <img
              src={qrDataUrl}
              alt="QR code e-ticket"
              width={256}
              height={256}
              className="h-64 w-64 rounded-lg border border-light-outline-variant bg-white p-2"
            />
            <p className="text-center font-label text-label-md text-light-on-surface-variant">
              Tunjukkan QR ini di gerbang masuk GBK. Kode tiket: {ticket.qrCode}
            </p>
          </div>

          <Button
            type="button"
            variant="primary"
            className="w-full bg-brand-blue text-light-on-primary hover:bg-brand-deep print:hidden"
            onClick={() => window.print()}
          >
            Cetak E-Ticket
          </Button>
        </section>
      </div>
    </main>
  );
};

export default TicketPage;
