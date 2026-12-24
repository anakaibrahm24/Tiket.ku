import { useEffect, useRef } from "react";

import StatusBadge from "@/components/StatusBadge";
import type { OrderHistoryItem } from "@/features/orders/types/orderHistory.types";
import type { OrderRecord } from "@/features/orders/types/order.types";

interface OrderDetailDialogProps {
  item: OrderHistoryItem | null;
  onClose: () => void;
}

const formatRupiah = (amount: number): string =>
  new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(amount);

const statusMeta: Record<OrderRecord["status"], { label: string; variant: "pending" | "success" | "error" }> = {
  pending: { label: "Menunggu Bayar", variant: "pending" },
  paid: { label: "Selesai", variant: "success" },
  cancelled: { label: "Dibatalkan", variant: "error" },
};

const paymentLabels: Record<Exclude<OrderRecord["paymentMethod"], null>, string> = {
  qris: "QRIS",
  va: "Transfer Virtual Account",
  card: "Kartu Debit / Kredit",
  bank: "Transfer Bank",
};

export const OrderDetailDialog = ({ item, onClose }: OrderDetailDialogProps) => {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (item && !dialog.open) {
      dialog.showModal();
    } else if (!item && dialog.open) {
      dialog.close();
    }
  }, [item]);

  const status = item ? statusMeta[item.order.status] : null;
  const paymentMethod = item?.order?.paymentMethod;
  const paymentLabel = paymentMethod ? paymentLabels[paymentMethod] : "Belum dipilih";

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      aria-labelledby="order-detail-title"
      className="m-auto w-[calc(100%-2rem)] max-w-lg rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-0 text-light-on-surface backdrop:bg-light-inverse-surface/60"
    >
      {item ? (
        <div className="flex max-h-[85vh] flex-col gap-5 overflow-y-auto p-6">
          <div className="flex items-start justify-between gap-4">
            <div className="flex min-w-0 flex-col gap-1">
              <span className="font-label text-label-md text-brand-deep">Rincian Pesanan</span>
              <h2 id="order-detail-title" className="font-headline text-headline-md text-balance">
                {item.event?.title ?? "Acara tidak tersedia"}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup rincian pesanan"
              className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-light-outline-variant text-light-on-surface transition-colors duration-150 ease-out motion-reduce:transition-none hover:bg-light-surface-container-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-blue focus-visible:ring-offset-2 focus-visible:ring-offset-light-surface-container-lowest"
            >
              <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                close
              </span>
            </button>
          </div>

          {item.event ? (
            <div className="flex flex-col gap-1 border-b border-light-outline-variant pb-4">
              <p className="font-label text-label-md tabular-nums text-brand-deep">
                {item.event.eventDate} · {item.event.eventTime} {item.event.timeZone}
              </p>
              <p className="font-body text-body-md text-light-on-surface-variant">{item.event.venue}</p>
            </div>
          ) : null}

          <dl className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-4">
              <dt className="font-body text-body-md text-light-on-surface-variant">Status</dt>
              <dd>
                {status ? <StatusBadge variant={status.variant}>{status.label}</StatusBadge> : "-"}
              </dd>
            </div>
            <div className="flex items-start justify-between gap-4">
              <dt className="font-body text-body-md text-light-on-surface-variant">Kategori Tiket</dt>
              <dd className="text-right font-body text-body-md text-light-on-surface">
                {item.order.items.map((entry) => `${entry.qty}× ${entry.categoryName}`).join(", ")}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4">
              <dt className="font-body text-body-md text-light-on-surface-variant">Metode Pembayaran</dt>
              <dd className="font-body text-body-md text-light-on-surface">{paymentLabel}</dd>
            </div>
          </dl>

          <div className="flex flex-col gap-2 border-t border-light-outline-variant pt-4">
            <div className="flex items-center justify-between gap-4">
              <span className="font-body text-body-md text-light-on-surface-variant">Subtotal</span>
              <span className="font-mono text-mono-sm tabular-nums text-light-on-surface">
                {formatRupiah(item.order.totalAmount)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="font-title text-title-md text-light-on-surface">Total</span>
              <span className="font-mono text-mono-md tabular-nums text-brand-deep">
                {formatRupiah(item.order.totalAmount)}
              </span>
            </div>
          </div>
        </div>
      ) : null}
    </dialog>
  );
};

export default OrderDetailDialog;
