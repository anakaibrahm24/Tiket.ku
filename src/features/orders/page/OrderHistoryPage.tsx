import { useState } from "react";
import { Link } from "react-router-dom";

import Button from "@/components/Button";
import LoadingState from "@/components/LoadingState";
import Navbar from "@/components/Navbar";
import { useOrderHistory } from "@/features/orders/hooks/useOrderHistory";
import OrderDetailDialog from "@/features/orders/components/OrderDetailDialog";
import OrderHistoryCard from "@/features/orders/components/OrderHistoryCard";
import type { OrderHistoryItem, OrderHistoryStatusFilter } from "@/features/orders/types/orderHistory.types";
import type { OrderRecord } from "@/features/orders/types/order.types";
import { useSession } from "@/hooks/useSession";

const filterToStatus: Record<OrderHistoryStatusFilter, OrderRecord["status"] | null> = {
  semua: null,
  menunggu: "pending",
  selesai: "paid",
  dibatalkan: "cancelled",
};

const OrderHistoryPage = () => {
  const { session, isLoggedIn, isLoading: isSessionLoading } = useSession();
  const { items, isLoading: isHistoryLoading, error } = useOrderHistory(isLoggedIn);
  const [activeFilter, setActiveFilter] = useState<OrderHistoryStatusFilter>("semua");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedItem, setSelectedItem] = useState<OrderHistoryItem | null>(null);

  const rawName = session?.user.user_metadata?.full_name;
  const displayName =
    typeof rawName === "string" && rawName.trim() ? rawName : (session?.user.email ?? "Pengguna");

  if (isSessionLoading || (isLoggedIn && isHistoryLoading)) {
    return (
      <main className="min-h-screen bg-light-surface text-light-on-surface">
        <Navbar />
        <LoadingState overlay message="Memuat riwayat pesanan..." />
      </main>
    );
  }

  if (!isLoggedIn) {
    return (
      <main className="min-h-screen bg-light-surface text-light-on-surface">
        <Navbar />
        <section className="mx-auto max-w-3xl px-6 py-16">
          <div className="flex flex-col items-start gap-4 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-8">
            <h1 className="font-headline text-headline-md text-light-on-surface">Riwayat Pemesanan & Tiket</h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Silakan masuk untuk melihat riwayat pesanan.
            </p>
            <Link
              to="/login"
              className="inline-flex cursor-pointer items-center justify-center rounded-lg bg-brand-blue px-6 py-3 font-label text-label-lg text-light-on-primary transition-colors duration-150 ease-out hover:bg-brand-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
            >
              Masuk ke Akun
            </Link>
          </div>
        </section>
      </main>
    );
  }

  if (error) {
    return (
      <main className="min-h-screen bg-light-surface text-light-on-surface">
        <Navbar user userName={displayName} userEmail={session?.user.email} />
        <section className="mx-auto max-w-3xl px-6 py-16">
          <div className="flex flex-col items-start gap-4 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-8">
            <p className="font-body text-body-md text-danger">{error}</p>
            <Link
              to="/events"
              className="cursor-pointer font-label text-label-lg text-brand-deep transition-colors hover:text-brand-blue"
            >
              Kembali ke Katalog
            </Link>
          </div>
        </section>
      </main>
    );
  }

  const selesaiCount = items.filter((item) => item.order.status === "paid").length;
  const menungguCount = items.filter((item) => item.order.status === "pending").length;
  const dibatalkanCount = items.filter((item) => item.order.status === "cancelled").length;

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredItems = items.filter((item) => {
    const status = filterToStatus[activeFilter];
    if (status && item.order.status !== status) return false;
    if (!normalizedQuery) return true;

    const haystack = [
      item.order.id,
      item.event?.title ?? "",
      item.event?.venue ?? "",
      ...item.order.items.map((entry) => entry.categoryName),
    ]
      .join(" ")
      .toLowerCase();

    return haystack.includes(normalizedQuery);
  });

  const statusFilters: { id: OrderHistoryStatusFilter; label: string }[] = [
    { id: "semua", label: `Semua (${items.length})` },
    { id: "menunggu", label: "Menunggu" },
    { id: "selesai", label: "Selesai" },
    { id: "dibatalkan", label: "Dibatalkan" },
  ];

  return (
    <main className="min-h-screen bg-light-surface text-light-on-surface">
      <Navbar user userName={displayName} userEmail={session?.user.email} />

      <section className="border-b border-dark-outline-variant bg-light-inverse-surface">
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-6 py-12 lg:px-16">
          <div className="flex flex-col gap-2">
            <p className="break-words font-label text-label-md text-brand-sky">Halo, {displayName}</p>
            <h1 className="font-display text-display-lg-mobile text-balance text-light-inverse-on-surface lg:text-display-lg">
              Riwayat Pemesanan & Tiket
            </h1>
          </div>

          <div className="grid max-w-2xl grid-cols-3 gap-2 sm:gap-4">
            <div className="flex flex-col gap-1 rounded-xl border border-dark-outline-variant bg-dark-surface p-3 sm:p-4">
              <span className="font-mono text-headline-md tabular-nums text-light-inverse-on-surface">
                {selesaiCount}
              </span>
              <span className="font-label text-label-md text-brand-sky">Selesai</span>
            </div>
            <div className="flex flex-col gap-1 rounded-xl border border-dark-outline-variant bg-dark-surface p-3 sm:p-4">
              <span className="font-mono text-headline-md tabular-nums text-light-inverse-on-surface">
                {menungguCount}
              </span>
              <span className="font-label text-label-md text-brand-sky">Menunggu</span>
            </div>
            <div className="flex flex-col gap-1 rounded-xl border border-dark-outline-variant bg-dark-surface p-3 sm:p-4">
              <span className="font-mono text-headline-md tabular-nums text-light-inverse-on-surface">
                {dibatalkanCount}
              </span>
              <span className="font-label text-label-md text-brand-sky">Dibatalkan</span>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto flex max-w-7xl flex-col gap-6 px-6 py-10 lg:px-16">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div role="tablist" aria-label="Filter status pesanan" className="flex flex-wrap items-center gap-x-6">
            {statusFilters.map((filter) => {
              const active = activeFilter === filter.id;
              return (
                <button
                  key={filter.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  tabIndex={active ? 0 : -1}
                  onClick={() => setActiveFilter(filter.id)}
                  className={`inline-flex items-center gap-2 border-b-2 pb-3.5 transition-colors duration-150 ease-out cursor-pointer ${
                    active
                      ? "border-brand-blue text-light-on-surface"
                      : "border-transparent text-light-outline hover:text-light-on-surface"
                  }`}
                >
                  <span className="font-label text-label-lg">{filter.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex w-full items-center gap-2 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-1.5 focus-within:border-brand-blue lg:w-80">
            <span className="material-symbols-outlined pl-2 text-title-lg text-light-outline" aria-hidden="true">
              search
            </span>
            <input
              type="search"
              aria-label="Cari riwayat pesanan"
              placeholder="Cari kode pesanan, acara, venue…"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              className="w-full min-w-0 border-0 bg-transparent px-2 py-2 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:ring-0"
            />
          </div>
        </div>

        {filteredItems.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-12 text-center">
            <span className="material-symbols-outlined text-headline-lg text-light-outline" aria-hidden="true">
              receipt_long
            </span>
            <h2 className="font-title text-title-lg text-light-on-surface">Tidak ada pesanan ditemukan.</h2>
            <p className="max-w-md font-body text-body-md text-light-on-surface-variant">
              Coba ubah filter status atau kata kunci pencarian Anda.
            </p>
            <Button
              type="button"
              label="Reset Filter"
              variant="secondary"
              size="sm"
              onClick={() => {
                setActiveFilter("semua");
                setSearchQuery("");
              }}
            />
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {filteredItems.map((item) => (
              <OrderHistoryCard key={item.order.id} item={item} onDetail={setSelectedItem} />
            ))}
          </div>
        )}
      </section>

      <OrderDetailDialog item={selectedItem} onClose={() => setSelectedItem(null)} />
    </main>
  );
};

export default OrderHistoryPage;
