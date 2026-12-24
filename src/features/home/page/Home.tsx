import { EventCardSkeleton } from "@/features/events/components/EventCardSkeleton";
import { getEvents } from "@/features/events/service/eventService";
import type { EventRecord } from "@/features/events/types/event.types";
import { Button } from "@/components/Button";
import { CardAction } from "@/components/CardAction";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { Skeleton } from "@/components/Skeleton";
import { StatusBadge } from "@/components/StatusBadge";
import { useSession } from "@/hooks/useSession";
import { useNavigate } from "react-router-dom";
import { useCallback, useEffect, useState } from "react";

type StatusVariant = "available" | "low" | "sold-out";

const categoryLabel = (event: EventRecord): string =>
  event.type === "football" ? "Sepak Bola" : "Konser";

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

const statusVariant = (event: EventRecord): StatusVariant => {
  const quota = event.categories.reduce((s, c) => s + c.quota, 0);
  const remaining = event.categories.reduce((s, c) => s + c.remaining, 0);
  if (quota === 0 || remaining === 0) return "sold-out";
  if (remaining / quota <= 0.2) return "low";
  return "available";
};

const venues = [
  {
    capacity: "Kapasitas 77.000",
    name: "Stadion Utama GBK",
    desc: "Laga timnas, Liga 1, dan konser stadion akbar.",
  },
  {
    capacity: "Kapasitas 7.166",
    name: "Istora Senayan",
    desc: "Turnamen bulu tangkis, basket, dan konser indoor.",
  },
  {
    capacity: "Kapasitas 3.700",
    name: "Tennis Indoor GBK",
    desc: "Konser intim, pertunjukan komedi, dan esports.",
  },
  {
    capacity: "Area Terbuka",
    name: "Plaza Timur GBK",
    desc: "Festival musik akhir pekan dan acara komunitas.",
  },
];

const HomePage = () => {
  const navigate = useNavigate();
  const { isLoggedIn, isLoading } = useSession();

  const [events, setEvents] = useState<EventRecord[]>([]);
  const [isLoadingEvents, setIsLoadingEvents] = useState(true);
  const [eventsError, setEventsError] = useState<string | null>(null);

  const loadEvents = useCallback(async () => {
    setIsLoadingEvents(true);
    setEventsError(null);
    try {
      const data = await getEvents();
      setEvents(data);
    } catch (err) {
      setEventsError(err instanceof Error ? err.message : "Gagal memuat acara.");
    } finally {
      setIsLoadingEvents(false);
    }
  }, []);

  const handlePesanTiket = () => {
    if (!isLoggedIn) {
      navigate("/login");
      return;
    }
    navigate("/events");
  };

  const handleLihatJadwal = () => {
    navigate("/events");
  };

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (!isLoading && isLoggedIn) {
      navigate("/events", { replace: true });
    }
  }, [isLoading, isLoggedIn, navigate]);

  useEffect(() => {
    void loadEvents();
  }, [loadEvents]);

  if (isLoading || isLoggedIn) {
    return null;
  }

  const featured = events.length > 0 ? events[0] : undefined;
  const gridEvents = events.slice(0, 3);

  return (
    <main className="min-h-screen bg-light-surface">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-brand-blue focus:px-4 focus:py-2 focus:text-light-inverse-on-surface">
        Lewati ke konten utama
      </a>
      <Navbar />
      <div id="main-content">
        <section className="relative overflow-hidden border-b border-dark-outline-variant bg-light-inverse-surface">
          <div
            aria-hidden="true"
            className="absolute inset-0 flex items-center justify-center bg-light-surface-container opacity-40">
            <span className="material-symbols-outlined text-6xl text-light-outline">
              image
            </span>
          </div>
          <div className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-6 py-16 lg:grid-cols-12 lg:px-16 lg:py-20">
            <div className="flex flex-col gap-6 lg:col-span-7">
              <div className="inline-flex w-fit items-center gap-2 rounded-full bg-brand-blue px-3.5 py-1.5 text-light-inverse-on-surface">
                <span
                  className="material-symbols-outlined text-label-lg"
                  aria-hidden="true">
                  verified
                </span>
                <span className="font-label text-label-md">
                  Mitra Resmi Tiket Kawasan GBK
                </span>
              </div>

              <h1 className="font-display text-display-lg-mobile text-balance text-light-inverse-on-surface lg:text-display-lg">
                Pesan tiket resmi acara Stadion GBK tanpa antre.
              </h1>

              <p className="max-w-prose font-body text-body-lg text-brand-sky text-pretty">
                Satu pintu untuk laga timnas, pertandingan Liga 1, konser musik
                akbar, dan turnamen internasional di Gelora Bung Karno dengan
                e-tiket QR instan.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <Button
                  type="button"
                  label="Jelajahi Jadwal GBK"
                  variant="primary"
                  icon={
                    <span
                      className="material-symbols-outlined text-title-md"
                      aria-hidden="true">
                      arrow_forward
                    </span>
                  }
                  onClick={() => scrollTo("jadwal-gbk")}
                />
                <Button
                  type="button"
                  label="Lihat Venue GBK"
                  variant="ghost"
                  onClick={() => scrollTo("venue-gbk")}
                />
              </div>
            </div>

            <div className="lg:col-span-5">
              {isLoadingEvents ? (
                <article className="overflow-hidden rounded-xl border border-dark-outline-variant bg-light-inverse-surface shadow-lg">
                  <div className="relative aspect-[16/10]">
                    <Skeleton className="h-full w-full rounded-none" />
                  </div>
                  <div className="flex flex-col gap-3 p-6">
                    <Skeleton className="h-3 w-28" />
                    <Skeleton className="h-6 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                    <div className="mt-1 flex items-center justify-between gap-4 border-t border-light-outline-variant pt-3">
                      <div className="flex flex-col gap-2">
                        <Skeleton className="h-3 w-20" />
                        <Skeleton className="h-4 w-28" />
                      </div>
                      <Skeleton className="h-9 w-28" />
                    </div>
                  </div>
                </article>
              ) : eventsError ? (
                <article
                  role="alert"
                  className="flex flex-col gap-4 rounded-xl border border-dark-outline-variant bg-light-inverse-surface p-6 shadow-lg">
                  <span className="font-label text-label-md text-danger">
                    Gagal memuat sorotan acara
                  </span>
                  <p className="font-body text-body-md text-brand-sky">
                    {eventsError}
                  </p>
                  <Button
                    type="button"
                    label="Coba Lagi"
                    variant="secondary"
                    size="sm"
                    onClick={() => void loadEvents()}
                  />
                </article>
              ) : featured ? (
                <article className="overflow-hidden rounded-xl border border-dark-outline-variant bg-light-inverse-surface shadow-lg">
                  <div className="relative aspect-[16/10] overflow-hidden">
                    {featured.imageUrl ? (
                      <img
                        src={featured.imageUrl}
                        alt={featured.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div
                        aria-hidden="true"
                        className="flex h-full w-full items-center justify-center bg-light-surface-container">
                        <span className="material-symbols-outlined text-5xl text-light-outline">
                          image
                        </span>
                      </div>
                    )}
                    <span className="absolute left-3 top-3 rounded-full bg-brand-blue px-3 py-1 font-label text-label-md text-light-inverse-on-surface">
                      Sorotan Utama
                    </span>
                    <StatusBadge
                      variant={statusVariant(featured)}
                      className="absolute right-3 top-3"
                    />
                  </div>
                  <div className="flex flex-col gap-3 p-6">
                    <p className="font-label text-label-md tabular-nums text-brand-sky">
                      {formatDate(featured)}
                    </p>
                    <h2 className="font-title text-headline-md text-light-inverse-on-surface">
                      {featured.title}
                    </h2>
                    <p className="flex items-center gap-1.5 font-body text-body-md text-brand-sky">
                      <span
                        className="material-symbols-outlined text-body-lg"
                        aria-hidden="true">
                        location_on
                      </span>
                      <span>{featured.venue}</span>
                    </p>
                    <div className="mt-1 flex items-center justify-between gap-4 border-t border-light-outline-variant pt-3">
                      <div className="flex flex-col">
                        <span className="font-label text-label-md text-brand-sky">
                          Mulai dari
                        </span>
                        <span className="font-mono text-mono-md tabular-nums text-light-inverse-on-surface">
                          {formatRupiah(minPrice(featured))}
                        </span>
                      </div>
                      <Button
                        type="button"
                        label="Pilih Kursi"
                        variant="primary"
                        size="sm"
                        onClick={handleLihatJadwal}
                      />
                    </div>
                  </div>
                </article>
              ) : (
                <article className="flex flex-col gap-3 rounded-xl border border-dark-outline-variant bg-light-inverse-surface p-6 shadow-lg">
                  <span className="font-label text-label-md text-brand-sky">
                    Sorotan Utama
                  </span>
                  <p className="font-body text-body-md text-brand-sky">
                    Belum ada acara di agenda GBK. Cek kembali sebentar lagi.
                  </p>
                </article>
              )}
            </div>
          </div>
        </section>

        <section
          id="jadwal-gbk"
          className="mx-auto flex max-w-7xl flex-col gap-8 px-6 py-14 lg:px-16">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex flex-col gap-2">
              <span className="font-label text-label-md text-brand-deep">
                Agenda Terdekat
              </span>
              <h2 className="font-headline text-headline-lg-mobile text-balance text-light-on-surface lg:text-headline-lg">
                Acara pilihan di Kawasan GBK
              </h2>
            </div>
            <button
              type="button"
              onClick={() => scrollTo("venue-gbk")}
              className="inline-flex cursor-pointer items-center gap-1.5 font-label text-label-lg text-brand-deep transition-colors hover:text-brand-blue focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-blue"
              aria-label="Lihat semua venue">
              Lihat Semua Venue
              <span
                className="material-symbols-outlined text-title-md"
                aria-hidden="true">
                arrow_forward
              </span>
            </button>
          </div>

          {isLoadingEvents ? (
            <div
              role="status"
              className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-3">
              <span className="sr-only">Memuat acara...</span>
              {Array.from({ length: 3 }).map((_, i) => (
                <EventCardSkeleton key={i} />
              ))}
            </div>
          ) : eventsError ? (
            <div
              role="alert"
              className="flex flex-col gap-4 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-10 text-center shadow-sm">
              <span className="font-label text-label-md text-danger">
                Gagal memuat acara
              </span>
              <p className="font-body text-body-md text-light-on-surface-variant">
                {eventsError}
              </p>
              <div className="flex justify-center">
                <Button
                  type="button"
                  label="Coba Lagi"
                  variant="secondary"
                  onClick={() => void loadEvents()}
                />
              </div>
            </div>
          ) : gridEvents.length === 0 ? (
            <div className="flex flex-col items-center gap-3 rounded-xl border border-light-outline-variant bg-light-surface-container-lowest p-12 text-center shadow-sm">
              <span
                className="material-symbols-outlined text-headline-lg text-light-outline"
                aria-hidden="true">
                event_busy
              </span>
              <h2 className="font-headline text-title-lg text-light-on-surface">
                Belum ada acara
              </h2>
              <p className="max-w-md font-body text-body-md text-light-on-surface-variant">
                Agenda GBK masih kosong. Cek kembali sebentar lagi untuk jadwal
                terbaru.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-3">
              {gridEvents.map((event) => (
                <CardAction
                  key={event.id}
                  media={
                    event.imageUrl ? (
                      <img
                        src={event.imageUrl}
                        alt={event.title}
                        className="h-full w-full object-cover"
                      />
                    ) : undefined
                  }
                  category={categoryLabel(event)}
                  status={statusVariant(event)}
                  date={formatDate(event)}
                  title={event.title}
                  location={event.venue}
                  price={formatRupiah(minPrice(event))}
                  actionLabel="Pilih Tiket"
                  onAction={handleLihatJadwal}
                  disabled={statusVariant(event) === "sold-out"}
                />
              ))}
            </div>
          )}
        </section>

        <section
          id="keunggulan"
          className="border-y border-light-outline-variant bg-light-surface">
          <div className="mx-auto flex max-w-7xl flex-col gap-8 px-6 py-14 lg:px-16">
            <div className="max-w-2xl flex flex-col gap-2">
              <span className="font-label text-label-md text-brand-deep">
                Kenapa Tiket.ku
              </span>
              <h2 className="font-headline text-headline-lg-mobile text-balance text-light-on-surface lg:text-headline-lg">
                Pengalaman masuk stadion yang rapi dan pasti.
              </h2>
            </div>

            <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-3">
              {[
                {
                  icon: "qr_code_scanner",
                  title: "E-Tiket QR Pintu Resmi",
                  desc: "Pindai langsung di gerbang elektronik GBK tanpa perlu menukar tiket fisik di loket stadion.",
                },
                {
                  icon: "event_seat",
                  title: "Pilihan Zona Tribun Jelas",
                  desc: "Bandingkan ketersediaan kursi dari Tribun Utara, Timur, hingga VIP Barat secara real-time.",
                },
                {
                  icon: "verified_user",
                  title: "Transaksi Aman & Instan",
                  desc: "Bayar lewat QRIS, transfer bank, atau kartu debit dengan konfirmasi e-tiket instan.",
                },
              ].map((feature) => (
                <div
                  key={feature.title}
                  className="flex flex-col gap-3 rounded-xl border border-light-outline-variant bg-light-surface p-6">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-lg bg-brand-tint text-brand-deep">
                    <span
                      className="material-symbols-outlined text-headline-md"
                      aria-hidden="true">
                      {feature.icon}
                    </span>
                  </span>
                  <h3 className="font-title text-title-lg text-light-on-surface">
                    {feature.title}
                  </h3>
                  <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                    {feature.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section
          id="venue-gbk"
          className="mx-auto flex max-w-7xl flex-col gap-8 px-6 py-14 lg:px-16">
          <div className="flex flex-col gap-2">
            <span className="font-label text-label-md text-brand-deep">
              Kawasan Senayan
            </span>
            <h2 className="font-headline text-headline-lg-mobile text-balance text-light-on-surface lg:text-headline-lg">
              Empat venue utama yang kami layani
            </h2>
          </div>

          <div className="grid grid-cols-1 items-stretch gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {venues.map((venue) => (
              <div
                key={venue.name}
                className="flex flex-col justify-between gap-4 rounded-xl border border-light-outline-variant bg-light-surface p-6 shadow-sm">
                <div className="flex flex-col gap-1.5">
                  <span className="font-label text-label-md tabular-nums text-brand-deep">
                    {venue.capacity}
                  </span>
                  <h3 className="font-title text-title-md text-light-on-surface">
                    {venue.name}
                  </h3>
                  <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                    {venue.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section id="cta-gbk" className="mx-auto max-w-7xl px-6 pb-14 lg:px-16">
          <div className="flex items-start justify-between gap-6 rounded-xl border border-dark-outline-variant bg-light-inverse-surface p-8 lg:flex-row lg:items-center lg:p-12">
            <div className="flex flex-col gap-2">
              <h2 className="font-headline text-headline-lg-mobile text-balance text-light-inverse-on-surface lg:text-headline-lg">
                Siap mengamankan
                <br />
                kursi Anda di GBK?
              </h2>
              <p className="font-body text-body-lg text-brand-sky text-pretty">
                Buka katalog jadwal lengkap dan pilih kategori tribun yang
                sesuai sebelum <br /> kuota habis.
              </p>
            </div>
            <Button
              type="button"
              label="Beli Tiket Sekarang"
              variant="primary"
              icon={
                <span
                  className="material-symbols-outlined text-title-md"
                  aria-hidden="true">
                  confirmation_number
                </span>
              }
              onClick={handlePesanTiket}
            />
          </div>
        </section>
      </div>
      <Footer />
    </main>
  );
};

export default HomePage;
