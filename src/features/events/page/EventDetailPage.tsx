import { useEffect, useState } from "react";

import { useNavigate, useParams } from "react-router-dom";

import Alerts from "@/components/Alerts";
import Button from "@/components/Button";
import { getEventById } from "@/features/events/service/eventService";
import type { EventRecord } from "@/features/events/types/event.types";

const SERVICE_FEE = 15000;

const categoryLabel = (type: EventRecord["type"]): "Sepak Bola" | "Konser" =>
  type === "football" ? "Sepak Bola" : "Konser";

const formatDate = (event: EventRecord): string => {
  const date = new Date(`${event.eventDate}T${event.eventTime}:00`);
  const part = new Intl.DateTimeFormat("id-ID", {
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(date);
  return `${part} · ${event.eventTime} ${event.timeZone}`;
};

const formatRupiah = (amount: number): string =>
  `Rp ${amount.toLocaleString("id-ID")}`;

const statusFor = (event: EventRecord): string => {
  const quota = event.categories.reduce((s, c) => s + c.quota, 0);
  const remaining = event.categories.reduce((s, c) => s + c.remaining, 0);
  if (quota === 0 || remaining === 0) return "Habis";
  if (remaining / quota <= 0.2) return "Hampir Habis";
  return "Tersedia";
};

const zones = [
  { key: "utara", label: "Utara", keyword: "utara", placement: "col-start-2 row-start-1" },
  { key: "vip", label: "VIP", keyword: "vip", placement: "col-start-1 row-start-2" },
  { key: "timur", label: "Timur", keyword: "timur", placement: "col-start-3 row-start-2" },
  { key: "selatan", label: "Selatan", keyword: "selatan", placement: "col-start-2 row-start-3" },
];

const EventDetailPage = () => {
  const { eventId } = useParams<{ eventId: string }>();
  const navigate = useNavigate();

  const [event, setEvent] = useState<EventRecord | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const [qty, setQty] = useState(1);
  const [isConfirmed, setIsConfirmed] = useState(false);

  const reload = async () => {
    if (!eventId) {
      setEvent(null);
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const data = await getEventById(eventId);
      setEvent(data);
      setQty(1);
      setIsConfirmed(false);
      if (data) {
        const sorted = [...data.categories].sort((a, b) => a.price - b.price);
        const firstAvailable = sorted.find((c) => c.remaining > 0);
        setSelectedCategoryId(firstAvailable ? firstAvailable.id : null);
      } else {
        setSelectedCategoryId(null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat acara.");
      setEvent(null);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void reload();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [eventId]);

  const sortedCategories = event
    ? [...event.categories].sort((a, b) => a.price - b.price)
    : [];

  const selectedCategory = sortedCategories.find((c) => c.id === selectedCategoryId) ?? null;

  const subtotal = selectedCategory ? selectedCategory.price * qty : 0;
  const total = selectedCategory ? subtotal + SERVICE_FEE : 0;

  const changeQty = (delta: number) => {
    setQty((prev) => {
      const next = prev + delta;
      if (next < 1 || next > 4) return prev;
      return next;
    });
    setIsConfirmed(false);
  };

  const selectCategory = (categoryId: string) => {
    setSelectedCategoryId(categoryId);
    setIsConfirmed(false);
  };

  if (isLoading) {
    return (
      <main className="min-h-screen bg-light-surface text-light-on-surface">
        <section className="mx-auto flex max-w-7xl flex-col gap-6 px-6 py-14 lg:px-16">
          <div className="h-8 w-48 animate-pulse rounded bg-light-surface-container" />
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7 flex flex-col gap-6">
              <div className="aspect-[16/9] animate-pulse rounded-xl bg-light-surface-container" />
              <div className="h-40 animate-pulse rounded-xl bg-light-surface-container" />
            </div>
            <div className="lg:col-span-5">
              <div className="h-64 animate-pulse rounded-xl bg-light-surface-container" />
            </div>
          </div>
        </section>
      </main>
    );
  }

  if (error) {
    return (
      <main className="min-h-screen bg-light-surface text-light-on-surface">
        <section className="mx-auto flex max-w-7xl flex-col items-center gap-4 px-6 py-14 lg:px-16">
          <Alerts variant="danger" desc={error} duration={10000} />
          <Button type="button" label="Coba Lagi" variant="secondary" onClick={() => void reload()} />
          <Button type="button" label="Kembali ke Katalog" variant="secondary" onClick={() => navigate("/events")} />
        </section>
      </main>
    );
  }

  if (!event) {
    return (
      <main className="min-h-screen bg-light-surface text-light-on-surface">
        <section className="mx-auto flex max-w-7xl flex-col items-center gap-4 px-6 py-14 text-center lg:px-16">
          <span className="material-symbols-outlined text-headline-lg text-light-outline" aria-hidden="true">
            event_busy
          </span>
          <h1 className="font-headline text-title-lg text-light-on-surface">Acara tidak ditemukan</h1>
          <p className="max-w-md font-body text-body-md text-light-on-surface-variant">
            Acara yang Anda cari tidak tersedia atau sudah berakhir.
          </p>
          <Button type="button" label="Kembali ke Katalog GBK" variant="primary" onClick={() => navigate("/events")} />
        </section>
      </main>
    );
  }

  const status = statusFor(event);

  return (
    <main className="min-h-screen bg-light-surface text-light-on-surface">
      <section className="mx-auto flex max-w-7xl flex-col gap-6 px-6 py-10 lg:px-16">
        {/* Back + breadcrumb */}
        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={() => navigate("/events")}
            className="inline-flex w-fit items-center gap-1.5 font-label text-label-lg text-brand-blue hover:text-brand-deep"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              arrow_back
            </span>
            Kembali ke Katalog GBK
          </button>
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 font-body text-body-md text-light-on-surface-variant">
            <button type="button" onClick={() => navigate("/events")} className="hover:text-light-on-surface">
              Katalog GBK
            </button>
            <span aria-hidden="true">/</span>
            <span>{categoryLabel(event.type)}</span>
            <span aria-hidden="true">/</span>
            <span className="text-light-on-surface">{event.title}</span>
          </nav>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left column */}
          <div className="flex flex-col gap-6 lg:col-span-7">
            {/* Overview card */}
            <article className="overflow-hidden rounded-xl border border-light-outline-variant bg-light-surface-container-lowest shadow-sm">
              <div className="relative aspect-[16/9] overflow-hidden bg-light-surface-container">
                {event.imageUrl ? (
                  <img
                    src={event.imageUrl}
                    alt={event.title}
                    width={1280}
                    height={720}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-light-surface-container">
                    <span className="material-symbols-outlined text-4xl text-light-outline">image</span>
                  </div>
                )}
                <span className="absolute left-3 top-3 rounded-full bg-light-inverse-surface px-3 py-1 font-label text-label-md text-light-inverse-on-surface">
                  {categoryLabel(event.type)}
                </span>
                <span
                  className={`absolute right-3 top-3 rounded-full px-3 py-1 font-label text-label-md ${
                    status === "Hampir Habis"
                      ? "bg-danger text-light-on-primary"
                      : status === "Habis"
                        ? "bg-light-surface-container text-light-on-surface-variant"
                        : "bg-brand-tint text-brand-deep"
                  }`}
                >
                  {status}
                </span>
              </div>
              <div className="flex flex-col gap-2 p-5">
                <p className="font-label text-label-md tabular-nums text-brand-blue">{formatDate(event)}</p>
                <h1 className="font-title text-headline-md text-balance text-light-on-surface">{event.title}</h1>
                {event.description ? (
                  <p className="pt-1 font-body text-body-md text-light-on-surface-variant">{event.description}</p>
                ) : null}
                <p className="flex items-center gap-1.5 font-body text-body-md text-light-on-surface-variant">
                  <span className="material-symbols-outlined text-body-lg text-light-outline shrink-0" aria-hidden="true">
                    location_on
                  </span>
                  <span>{event.venue}</span>
                </p>
              </div>
            </article>

            {/* Zone schematic */}
            <section className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-5 shadow-sm">
              <h2 className="font-title text-title-md text-light-on-surface">Pilih Zona Stadion</h2>
              <p className="mt-1 font-body text-body-md text-light-on-surface-variant">
                Klik zona untuk memilih kategori kursi yang tersedia.
              </p>
              <div className="mt-4 grid grid-cols-3 grid-rows-3 gap-2">
                {zones.map((zone) => {
                  const matches = sortedCategories.filter((c) =>
                    c.name.toLowerCase().includes(zone.keyword),
                  );
                  const available = matches.filter((c) => c.remaining > 0);
                  const active = matches.length > 0;
                  const disabled = available.length === 0;
                  return (
                    <button
                      key={zone.key}
                      type="button"
                      aria-label={`Zona ${zone.label}`}
                      disabled={disabled}
                      onClick={() => {
                        const target = available[0] ?? matches[0];
                        if (target) selectCategory(target.id);
                      }}
                      className={`${zone.placement} flex items-center justify-center rounded-lg border px-2 py-6 text-center font-label text-label-lg transition-colors duration-state-change ease-state-change ${
                        active
                          ? "border-brand-blue bg-brand-tint text-brand-deep"
                          : "border-light-outline-variant bg-light-surface-container text-light-on-surface-variant"
                      } ${disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer hover:border-brand-deep"}`}
                    >
                      {zone.label}
                    </button>
                  );
                })}
                <div className="col-start-2 row-start-2 flex items-center justify-center rounded-lg border border-dashed border-light-outline-variant bg-light-surface-container-low text-center font-label text-label-md text-light-outline">
                  Lapangan
                </div>
              </div>
            </section>

            {/* Category list */}
            <section className="rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <h2 className="font-title text-title-md text-light-on-surface">Pilih Kategori Kursi</h2>
                <span className="font-label text-label-md text-light-outline">Maks. 4 tiket/transaksi</span>
              </div>
              <div className="mt-3 flex flex-col gap-2.5">
                {sortedCategories.map((cat) => {
                  const active = cat.id === selectedCategoryId;
                  const disabled = cat.remaining === 0;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      disabled={disabled}
                      onClick={() => {
                        if (disabled) return;
                        selectCategory(cat.id);
                      }}
                      className={`flex w-full items-center justify-between gap-4 rounded-lg border p-4 text-left transition-colors duration-state-change ease-state-change ${
                        active
                          ? "border-brand-blue bg-brand-tint/40"
                          : "border-light-outline-variant bg-light-surface-container-lowest hover:border-light-on-surface"
                      } ${disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer"}`}
                    >
                      <div className="flex flex-col gap-0.5">
                        <span className="font-label text-label-lg text-light-on-surface">{cat.name}</span>
                        <span className="font-body text-body-md text-light-on-surface-variant">
                          Sisa {cat.remaining} kursi
                        </span>
                      </div>
                      <div className="flex shrink-0 flex-col items-end">
                        <span className="font-mono text-mono-md tabular-nums text-brand-blue">
                          {formatRupiah(cat.price)}
                        </span>
                        <span className="font-mono text-mono-sm tabular-nums text-light-outline">
                          Sisa {cat.remaining}
                        </span>
                      </div>
                    </button>
                  );
                })}
                {sortedCategories.length === 0 ? (
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    Kategori tiket belum tersedia.
                  </p>
                ) : null}
              </div>
            </section>
          </div>

          {/* Right column: sticky summary */}
          <aside className="lg:col-span-5">
            <div className="sticky top-6 flex flex-col gap-4 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-5 shadow-sm">
              <div className="flex flex-col gap-1">
                <h2 className="font-title text-title-md text-light-on-surface">{event.title}</h2>
                <p className="font-label text-label-md tabular-nums text-brand-blue">{formatDate(event)}</p>
              </div>

              <div className="flex flex-col gap-1 border-t border-light-outline-variant pt-3">
                <span className="font-label text-label-md text-light-outline">Kategori Terpilih</span>
                {selectedCategory ? (
                  <>
                    <span className="font-label text-label-lg text-light-on-surface">{selectedCategory.name}</span>
                    <span className="font-mono text-mono-md tabular-nums text-brand-blue">
                      {formatRupiah(selectedCategory.price)}
                    </span>
                  </>
                ) : (
                  <span className="font-body text-body-md text-light-on-surface-variant">
                    Belum memilih kategori
                  </span>
                )}
              </div>

              <div className="flex flex-col gap-2 border-t border-light-outline-variant pt-3">
                <span className="font-label text-label-md text-light-outline">Jumlah Tiket</span>
                <div className="flex items-center gap-3">
                  <div className="flex overflow-hidden rounded-lg border border-light-outline-variant bg-light-surface-container-lowest">
                    <button
                      type="button"
                      aria-label="Kurangi jumlah tiket"
                      disabled={qty <= 1}
                      onClick={() => changeQty(-1)}
                      className="flex h-9 w-9 items-center justify-center text-light-on-surface hover:bg-light-surface-container-high disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        remove
                      </span>
                    </button>
                    <span className="flex w-10 items-center justify-center font-mono text-mono-md tabular-nums">
                      {qty}
                    </span>
                    <button
                      type="button"
                      aria-label="Tambah jumlah tiket"
                      disabled={qty >= 4}
                      onClick={() => changeQty(1)}
                      className="flex h-9 w-9 items-center justify-center text-light-on-surface hover:bg-light-surface-container-high disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                        add
                      </span>
                    </button>
                  </div>
                  <span className="font-label text-label-md text-light-outline">Maks. 4</span>
                </div>
              </div>

              <div className="flex flex-col gap-2 border-t border-light-outline-variant pt-3">
                <div className="flex items-center justify-between font-body text-body-md text-light-on-surface-variant">
                  <span>Subtotal</span>
                  <span className="font-mono tabular-nums text-light-on-surface">{formatRupiah(subtotal)}</span>
                </div>
                <div className="flex items-center justify-between font-body text-body-md text-light-on-surface-variant">
                  <span>Biaya Layanan</span>
                  <span className="font-mono tabular-nums text-light-on-surface">{formatRupiah(SERVICE_FEE)}</span>
                </div>
                <div className="flex items-center justify-between font-title text-title-md text-light-on-surface">
                  <span>Total</span>
                  <span className="font-mono tabular-nums text-brand-blue">{formatRupiah(total)}</span>
                </div>
              </div>

              <Button
                type="button"
                label="Lanjut ke Pembayaran"
                variant="primary"
                disabled={!selectedCategory || selectedCategory.remaining === 0}
                onClick={() => {
                  if (selectedCategory && selectedCategory.remaining > 0) setIsConfirmed(true);
                }}
              />

              {isConfirmed && selectedCategory ? (
                <div className="flex items-start gap-3 rounded-lg border border-brand-sky bg-brand-tint p-4 text-brand-deep">
                  <span className="material-symbols-outlined text-title-lg shrink-0" aria-hidden="true">
                    check_circle
                  </span>
                  <div className="flex flex-col gap-1">
                    <p className="font-label text-label-lg">Tiket berhasil dikunci!</p>
                    <p className="font-body text-body-md">
                      {qty}x tiket {selectedCategory.name} untuk {event.title} ({formatRupiah(total)}) siap
                      dilanjutkan ke pembayaran.
                    </p>
                  </div>
                </div>
              ) : null}
            </div>
          </aside>
        </div>
      </section>
    </main>
  );
};

export default EventDetailPage;