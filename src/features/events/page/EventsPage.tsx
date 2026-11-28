import { useEffect, useState } from "react";

import Alerts from "@/components/Alerts";
import Button from "@/components/Button";
import Drawer from "@/components/Drawer";
import Stepper from "@/components/Stepper";
import { getEvents } from "@/features/events/service/eventService";
import type { EventRecord } from "@/features/events/types/event.types";

type CategoryFilter = "Semua" | "Sepak Bola" | "Konser";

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

const minPrice = (event: EventRecord): number =>
  event.categories.length > 0
    ? Math.min(...event.categories.map((c) => c.price))
    : 0;

const statusFor = (event: EventRecord): string => {
  const quota = event.categories.reduce((s, c) => s + c.quota, 0);
  const remaining = event.categories.reduce((s, c) => s + c.remaining, 0);
  if (quota === 0 || remaining === 0) return "Habis";
  if (remaining / quota <= 0.2) return "Hampir Habis";
  return "Tersedia";
};

const EventsPage = () => {
  const [events, setEvents] = useState<EventRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>("Semua");
  const [activeVenue, setActiveVenue] = useState("Semua");

  const [selectedEvent, setSelectedEvent] = useState<EventRecord | null>(null);
  const [selectedTierIndex, setSelectedTierIndex] = useState(0);
  const [ticketQty, setTicketQty] = useState(1);
  const [isConfirmed, setIsConfirmed] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  const reload = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getEvents();
      setEvents(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memuat acara.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    void reload();
  }, []);

  const venues = [...new Set(events.map((e) => e.venue))];

  const filteredEvents = events.filter((e) => {
    const label = categoryLabel(e.type);
    const matchCategory = activeCategory === "Semua" || label === activeCategory;
    const matchVenue = activeVenue === "Semua" || e.venue === activeVenue;
    const q = searchQuery.trim().toLowerCase();
    const matchQuery =
      !q ||
      e.title.toLowerCase().includes(q) ||
      e.venue.toLowerCase().includes(q) ||
      label.toLowerCase().includes(q);
    return matchCategory && matchVenue && matchQuery;
  });

  const openDrawer = (event: EventRecord) => {
    setSelectedEvent(event);
    setSelectedTierIndex(0);
    setTicketQty(1);
    setIsConfirmed(false);
    setIsDrawerOpen(true);
  };

  const closeDrawer = () => {
    setIsDrawerOpen(false);
  };

  const sortedTiers = selectedEvent
    ? [...selectedEvent.categories].sort((a, b) => a.price - b.price)
    : [];

  const selectedTier = sortedTiers[selectedTierIndex];
  const total = selectedTier ? selectedTier.price * ticketQty : 0;

  const changeQty = (delta: number) => {
    const next = ticketQty + delta;
    if (next < 1 || next > 4) return;
    setTicketQty(next);
    setIsConfirmed(false);
  };

  const confirmBooking = () => {
    if (!selectedEvent || !selectedTier) return;
    setIsConfirmed(true);
  };

  const resetFilters = () => {
    setSearchQuery("");
    setActiveCategory("Semua");
    setActiveVenue("Semua");
  };

  return (
    <main className="min-h-screen bg-light-surface text-light-on-surface">
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-dark-outline-variant bg-light-inverse-surface">
        <div className="relative z-10 mx-auto flex max-w-7xl flex-col gap-6 px-6 py-14 lg:px-16">
          <div className="inline-flex w-fit items-center gap-2 rounded-full bg-brand-blue px-3.5 py-1.5 text-light-on-primary">
            <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
              bolt
            </span>
            <span className="font-label text-label-md">
              Tiket Resmi Kawasan GBK · E-Tiket Instan
            </span>
          </div>

          <h1 className="font-display text-display-lg-mobile text-balance text-light-inverse-on-surface lg:text-display-lg">
            Tiket resmi acara Stadion Gelora Bung Karno.
          </h1>

          <p className="max-w-prose font-body text-body-lg text-brand-sky text-pretty">
            Pesan kursi terbaik untuk laga Liga 1, pertandingan timnas, konser
            akbar, dan turnamen internasional di seluruh venue kawasan GBK,
            Senayan.
          </p>

          <form
            role="search"
            onSubmit={(e) => {
              e.preventDefault();
              const form = e.currentTarget;
              const value =
                new FormData(form).get("q")?.toString() ?? "";
              setSearchQuery(value);
            }}
            className="flex w-full items-center gap-2 rounded-lg border border-light-outline-variant bg-light-surface-container-lowest p-1.5 shadow-sm focus-within:border-brand-blue"
          >
            <span className="material-symbols-outlined pl-3 text-title-lg text-light-outline" aria-hidden="true">
              search
            </span>
            <input
              name="q"
              type="search"
              aria-label="Cari acara atau venue GBK"
              placeholder="Cari pertandingan, konser, atau venue GBK..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full border-0 bg-transparent px-3 py-2.5 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:ring-0"
            />
            <button
              type="submit"
              aria-label="Cari acara"
              className="shrink-0 rounded-md bg-brand-blue px-6 py-2.5 font-label text-label-lg text-light-on-primary transition-colors duration-state-change ease-state-change hover:bg-brand-deep"
            >
              Cari Acara
            </button>
          </form>
        </div>
      </section>

      {/* Filter + catalog */}
      <section className="mx-auto flex max-w-7xl flex-col gap-6 px-6 py-14 lg:px-16">
        <div className="flex flex-col gap-4 border-b border-light-outline-variant pb-0 lg:flex-row lg:items-center lg:justify-between">
          <div role="tablist" aria-label="Filter kategori acara" className="flex flex-wrap items-center gap-6">
            {(["Semua", "Sepak Bola", "Konser"] as CategoryFilter[]).map((cat) => {
              const active = activeCategory === cat;
              const icon =
                cat === "Semua"
                  ? "grid_view"
                  : cat === "Sepak Bola"
                    ? "sports_soccer"
                    : "music_note";
              return (
                <button
                  key={cat}
                  role="tab"
                  aria-selected={active}
                  tabIndex={active ? 0 : -1}
                  onClick={() => setActiveCategory(cat)}
                  className={`inline-flex items-center gap-2 border-b-2 pb-3.5 transition-colors duration-state-change ease-state-change cursor-pointer ${
                    active
                      ? "border-brand-blue text-light-on-surface"
                      : "border-transparent text-light-outline hover:text-light-on-surface"
                  }`}
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    {icon}
                  </span>
                  <span className="font-label text-label-lg">{cat}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between gap-3 pb-3 lg:justify-end">
            <label htmlFor="venue-filter" className="sr-only">
              Filter venue GBK
            </label>
            <select
              id="venue-filter"
              value={activeVenue}
              onChange={(e) => setActiveVenue(e.target.value)}
              className="cursor-pointer rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2 font-label text-label-lg text-light-on-surface focus:border-brand-blue focus:ring-0"
            >
              <option value="Semua">Semua Venue</option>
              {venues.map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>

            <span className="rounded-full bg-light-surface-container px-3 py-2 font-mono text-mono-sm tabular-nums text-light-on-surface-variant">
              {filteredEvents.length} acara
            </span>
          </div>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="h-72 animate-pulse rounded-xl border border-light-outline-variant bg-light-surface-container"
              />
            ))}
          </div>
        ) : error ? (
          <div className="flex flex-col items-center gap-4 py-12">
            <Alerts variant="danger" desc={error} duration={10000} />
            <Button
              type="button"
              label="Coba Lagi"
              variant="secondary"
              onClick={() => void reload()}
            />
          </div>
        ) : filteredEvents.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-12 text-center shadow-sm">
            <span className="material-symbols-outlined text-headline-lg text-light-outline" aria-hidden="true">
              event_busy
            </span>
            <h2 className="font-headline text-title-lg text-light-on-surface">
              Acara tidak ditemukan
            </h2>
            <p className="max-w-md font-body text-body-md text-light-on-surface-variant">
              Coba ubah kata kunci pencarian atau pilih kategori dan venue lain
              untuk melihat jadwal tiket yang tersedia.
            </p>
            <Button
              type="button"
              label="Reset Filter"
              variant="primary"
              onClick={resetFilters}
            />
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {filteredEvents.map((event) => {
              const status = statusFor(event);
              return (
              <article
                key={event.id}
                role="button"
                tabIndex={0}
                className="flex h-full cursor-pointer flex-col justify-between overflow-hidden rounded-xl border border-light-outline-variant bg-light-surface-container-lowest shadow-sm transition-colors duration-state-change ease-state-change hover:border-brand-blue"
                onClick={() => openDrawer(event)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    openDrawer(event);
                  }
                }}
              >
                <div>
                  <div className="relative aspect-[16/10] overflow-hidden bg-light-surface-container">
                    {event.imageUrl ? (
                      <img
                        src={event.imageUrl}
                        alt={event.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-light-surface-container">
                        <span className="material-symbols-outlined text-4xl text-light-outline">
                          image
                        </span>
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

                  <header className="flex flex-col gap-2 p-5">
                    <p className="font-label text-label-md tabular-nums text-brand-blue">
                      {formatDate(event)}
                    </p>
                    <h3 className="font-title text-title-md text-balance text-light-on-surface">
                      {event.title}
                    </h3>
                    <p className="flex items-center gap-1.5 font-body text-body-md text-light-on-surface-variant">
                      <span className="material-symbols-outlined text-body-lg text-light-outline shrink-0" aria-hidden="true">
                        location_on
                      </span>
                      <span>{event.venue}</span>
                    </p>
                  </header>
                </div>

                <footer className="flex items-center justify-between gap-3 border-t border-light-outline-variant bg-light-surface-container-lowest px-5 py-4">
                  <div className="flex flex-col">
                    <span className="font-label text-label-md text-light-outline">
                      Mulai dari
                    </span>
                    <span className="font-mono text-mono-md tabular-nums text-light-on-surface">
                      {formatRupiah(minPrice(event))}
                    </span>
                  </div>
                  <Button
                    type="button"
                    label="Pilih Tiket"
                    variant="primary"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      openDrawer(event);
                    }}
                  />
                </footer>
              </article>
              );
            })}
          </div>
        )}
      </section>

      <Drawer
        open={isDrawerOpen}
        title={selectedEvent?.title ?? "Detail Acara"}
        onClose={closeDrawer}
        className="max-w-lg"
        footer={
          <div className="flex items-center justify-between gap-4 border-t border-light-outline-variant bg-light-surface px-5 py-4">
            <div className="flex items-center gap-3">
              <div className="flex overflow-hidden rounded-lg border border-light-outline-variant bg-light-surface-container-lowest">
                <button
                  type="button"
                  aria-label="Kurangi jumlah tiket"
                  onClick={() => changeQty(-1)}
                  className="flex h-9 w-9 items-center justify-center text-light-on-surface hover:bg-light-surface-container-high"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    remove
                  </span>
                </button>
                <span className="flex w-8 items-center justify-center font-mono text-mono-md tabular-nums">
                  {ticketQty}
                </span>
                <button
                  type="button"
                  aria-label="Tambah jumlah tiket"
                  onClick={() => changeQty(1)}
                  className="flex h-9 w-9 items-center justify-center text-light-on-surface hover:bg-light-surface-container-high"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    add
                  </span>
                </button>
              </div>
              <div className="flex flex-col">
                <span className="font-label text-label-md text-light-outline">
                  Total Bayar
                </span>
                <span className="font-mono text-mono-md tabular-nums text-light-on-surface">
                  {formatRupiah(total)}
                </span>
              </div>
            </div>

            <Button
              type="button"
              label="Pesan Sekarang"
              variant="primary"
              onClick={confirmBooking}
            />
          </div>
        }
      >
        {selectedEvent ? (
          <div className="flex flex-col gap-6">
            <div className="aspect-[16/9] overflow-hidden rounded-md border border-light-outline-variant bg-light-surface-container">
              {selectedEvent.imageUrl ? (
                <img
                  src={selectedEvent.imageUrl}
                  alt={selectedEvent.title}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-light-surface-container">
                  <span className="material-symbols-outlined text-4xl text-light-outline">
                    image
                  </span>
                </div>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <p className="font-label text-label-md tabular-nums text-brand-blue">
                {formatDate(selectedEvent)}
              </p>
              <h2 className="font-title text-headline-md text-balance text-light-on-surface">
                {selectedEvent.title}
              </h2>
              <p className="flex items-center gap-1.5 font-body text-body-md text-light-on-surface-variant">
                <span className="material-symbols-outlined text-body-lg text-light-outline" aria-hidden="true">
                  location_on
                </span>
                <span>{selectedEvent.venue}</span>
              </p>
              {selectedEvent.description ? (
                <p className="pt-1 font-body text-body-md text-light-on-surface-variant">
                  {selectedEvent.description}
                </p>
              ) : null}
            </div>

            <Stepper
              steps={["Kategori", "Jumlah", "Konfirmasi", "Selesai"]}
              activeIndex={isConfirmed ? 2 : 1}
            />

            <div className="flex flex-col gap-3 border-t border-light-outline-variant pt-5">
              <div className="flex items-center justify-between">
                <h3 className="font-title text-title-md text-light-on-surface">
                  Pilih Kategori Kursi
                </h3>
                <span className="font-label text-label-md text-light-outline">
                  Maks. 4 tiket/transaksi
                </span>
              </div>

              <div className="flex flex-col gap-2.5">
                {sortedTiers.map((tier, idx) => {
                  const active = idx === selectedTierIndex;
                  return (
                    <button
                      key={tier.id}
                      type="button"
                      onClick={() => {
                        setSelectedTierIndex(idx);
                        setIsConfirmed(false);
                      }}
                      className={`flex w-full items-center justify-between gap-4 rounded-lg border p-4 text-left transition-colors duration-state-change ease-state-change cursor-pointer ${
                        active
                          ? "border-brand-blue bg-brand-tint/40"
                          : "border-light-outline-variant bg-light-surface-container-lowest hover:border-light-on-surface"
                      }`}
                    >
                      <div className="flex flex-col gap-0.5">
                        <span className="font-label text-label-lg text-light-on-surface">
                          {tier.name}
                        </span>
                        <span className="font-body text-body-md text-light-on-surface-variant">
                          Sisa {tier.remaining} kursi
                        </span>
                      </div>
                      <div className="flex shrink-0 flex-col items-end">
                        <span className="font-mono text-mono-md tabular-nums text-brand-blue">
                          {formatRupiah(tier.price)}
                        </span>
                        <span className="font-mono text-mono-sm tabular-nums text-light-outline">
                          Sisa {tier.remaining}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {isConfirmed ? (
              <div className="flex items-start gap-3 rounded-lg border border-brand-sky bg-brand-tint p-4 text-brand-deep">
                <span className="material-symbols-outlined text-title-lg shrink-0" aria-hidden="true">
                  check_circle
                </span>
                <div className="flex flex-col gap-1">
                  <p className="font-label text-label-lg">Tiket berhasil dikunci!</p>
                  <p className="font-body text-body-md">
                    {ticketQty}x tiket {selectedTier?.name} untuk{" "}
                    {selectedEvent.title} ({formatRupiah(total)}) siap
                    dilanjutkan ke pembayaran.
                  </p>
                </div>
              </div>
            ) : null}
          </div>
        ) : null}
      </Drawer>
    </main>
  );
};

export default EventsPage;
