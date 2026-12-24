import { useEffect, useState } from "react";

import { useNavigate } from "react-router-dom";

import Alerts from "@/components/Alerts";
import Button from "@/components/Button";
import Navbar from "@/components/Navbar";
import { useDebounce } from "@/hooks/useDebounce";

import { EventCardSkeleton } from "@/features/events/components/EventCardSkeleton";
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
  const navigate = useNavigate();

  const [events, setEvents] = useState<EventRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState("");
  const debouncedQuery = useDebounce(searchQuery, 300);
  const [activeCategory, setActiveCategory] = useState<CategoryFilter>("Semua");
  const [activeVenue, setActiveVenue] = useState("Semua");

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
    const q = debouncedQuery.trim().toLowerCase();
    const matchQuery =
      !q ||
      e.title.toLowerCase().includes(q) ||
      e.venue.toLowerCase().includes(q) ||
      label.toLowerCase().includes(q);
    return matchCategory && matchVenue && matchQuery;
  });

  const openDetail = (event: EventRecord) => {
    navigate(`/events/${event.id}`);
  };

  const resetFilters = () => {
    setSearchQuery("");
    setActiveCategory("Semua");
    setActiveVenue("Semua");
  };

  return (
    <main className="min-h-screen bg-light-surface text-light-on-surface">
      <Navbar />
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
              placeholder="Cari pertandingan, konser, atau venue GBK…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full border-0 bg-transparent px-3 py-2.5 font-body text-body-md text-light-on-surface placeholder:text-light-outline focus:ring-0"
            />
            <button
              type="submit"
              aria-label="Cari acara"
              className="shrink-0 cursor-pointer rounded-md bg-brand-blue px-6 py-2.5 font-label text-label-lg text-light-on-primary transition-colors duration-state-change ease-state-change hover:bg-brand-deep"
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

            <span
              aria-live="polite"
              className="rounded-full bg-light-surface-container px-3 py-2 font-mono text-mono-sm tabular-nums text-light-on-surface-variant"
            >
              {filteredEvents.length} acara
            </span>
          </div>
        </div>

        {isLoading ? (
          <div
            role="status"
            className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4"
          >
            <span className="sr-only">Memuat acara...</span>
            {Array.from({ length: 8 }).map((_, i) => (
              <EventCardSkeleton key={i} />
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
                onClick={() => openDetail(event)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    openDetail(event);
                  }
                }}
              >
                <div>
                  <div className="relative aspect-[16/10] overflow-hidden bg-light-surface-container">
                    {event.imageUrl ? (
                      <img
                        src={event.imageUrl}
                        alt={event.title}
                        width={640}
                        height={400}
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
                      openDetail(event);
                    }}
                  />
                </footer>
              </article>
              );
            })}
          </div>
        )}
      </section>


    </main>
  );
};

export default EventsPage;
