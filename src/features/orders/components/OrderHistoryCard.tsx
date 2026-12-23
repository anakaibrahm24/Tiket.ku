import { Link } from "react-router-dom";

import Button from "@/components/Button";
import StatusBadge from "@/components/StatusBadge";
import type { OrderHistoryItem } from "@/features/orders/types/orderHistory.types";
import type { OrderRecord } from "@/features/orders/types/order.types";

interface OrderHistoryCardProps {
  item: OrderHistoryItem;
  onDetail: (item: OrderHistoryItem) => void;
}

const formatRupiah = (amount: number): string =>
  new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(amount);

const formatCreatedAt = (value: string): string =>
  `${new Intl.DateTimeFormat("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Jakarta",
  }).format(new Date(value))} WIB`;

const statusMeta: Record<OrderRecord["status"], { label: string; variant: "pending" | "success" | "error" }> = {
  pending: { label: "Menunggu Bayar", variant: "pending" },
  paid: { label: "Selesai", variant: "success" },
  cancelled: { label: "Dibatalkan", variant: "error" },
};

const primaryLinkClass =
  "inline-flex cursor-pointer items-center justify-center rounded-lg bg-brand-blue px-4 py-2.5 font-label text-label-lg text-light-on-primary transition-colors duration-150 ease-out motion-reduce:transition-none hover:bg-brand-deep focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-2 focus-visible:ring-offset-light-surface-container-lowest";

export const OrderHistoryCard = ({ item, onDetail }: OrderHistoryCardProps) => {
  const { order, event } = item;
  const status = statusMeta[order.status];
  const categorySummary = order.items.map((entry) => `${entry.qty}× ${entry.categoryName}`).join(", ");

  return (
    <article className="flex flex-col gap-5 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-5 sm:flex-row">
      {event?.imageUrl ? (
        <img
          src={event.imageUrl}
          alt={event.title}
          width={160}
          height={96}
          className="h-24 w-full shrink-0 rounded-lg border border-light-outline-variant object-cover sm:w-40"
        />
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col gap-3">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex min-w-0 flex-col gap-1">
            <span className="break-all font-mono text-mono-sm tabular-nums text-light-on-surface">{order.id}</span>
            <span className="font-body text-body-md text-light-outline">{formatCreatedAt(order.createdAt)}</span>
          </div>
          <StatusBadge variant={status.variant}>{status.label}</StatusBadge>
        </div>

        <div className="flex flex-col gap-1">
          <h3 className="font-title text-title-md text-balance text-light-on-surface">
            {event?.title ?? "Acara tidak tersedia"}
          </h3>
          {event ? (
            <>
              <p className="font-label text-label-md tabular-nums text-brand-deep">
                {event.eventDate} · {event.eventTime} {event.timeZone}
              </p>
              <p className="flex items-center gap-1.5 font-body text-body-md text-light-on-surface-variant">
                <span className="material-symbols-outlined shrink-0 text-body-lg text-light-outline" aria-hidden="true">
                  location_on
                </span>
                <span>{event.venue}</span>
              </p>
            </>
          ) : null}
        </div>

        <p className="font-body text-body-md text-light-on-surface-variant">{categorySummary}</p>

        <div className="flex flex-wrap items-end justify-between gap-3 border-t border-light-outline-variant pt-3">
          <div className="flex flex-col">
            <span className="font-label text-label-md text-light-outline">Total</span>
            <span className="font-mono text-mono-md tabular-nums text-brand-deep">{formatRupiah(order.totalAmount)}</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button type="button" label="Detail" variant="secondary" size="sm" onClick={() => onDetail(item)} />
            {order.status === "paid" && item.hasTicket ? (
              <Link to={`/orders/${order.id}/ticket`} className={primaryLinkClass}>
                Lihat E-Tiket
              </Link>
            ) : null}
            {order.status === "cancelled" ? (
              <Link to="/events" className={primaryLinkClass}>
                Cari Acara Lain
              </Link>
            ) : null}
          </div>
        </div>
      </div>
    </article>
  );
};

export default OrderHistoryCard;
