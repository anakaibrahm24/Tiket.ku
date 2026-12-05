import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import Alerts from "@/components/Alerts";
import Button from "@/components/Button";
import InputField from "@/components/InputField";
import { useSession } from "@/hooks/useSession";
import { adminEventService } from "@/features/admin/service/eventService";
import type { EventRecord } from "@/features/events/types/event.types";
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogBody, DialogFooter } from "@/components/ui/dialog";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

const eventTypeLabels: Record<string, string> = {
  football: "Sepak Bola",
  concert: "Konser",
};

const formatDate = (dateStr: string): string => {
  const date = new Date(dateStr);
  return `${date.getDate()} ${date.toLocaleString("id-ID", { month: "short" })} ${date.getFullYear()}`;
};

const formatTime = (timeStr: string): string => timeStr;

const EventsPage = () => {
  const navigate = useNavigate();
  const { isLoggedIn, displayName } = useSession();
  const [events, setEvents] = useState<EventRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);

  // Create form state
  const {
    register,
    handleSubmit,
    formState: { errors: formErrors },
  } = useForm<{
    title: string;
    subtitle: string;
    eventDate: string;
    eventTime: string;
    timeZone: string;
    venue: string;
    description: string;
    imageUrl: string | null;
    type: "football" | "concert";
  }>({
    resolver: zodResolver({
      title: (value: string) => (value?.trim() ? null : "Nama acara wajib diisi"),
      subtitle: (value: string) => (value?.trim ? null : "Opsional"),
      eventDate: (value: string) => (value ? null : "Tanggal wajib diisi"),
      eventTime: (value: string) => (value ? /^([01]\d|2[0-3]):([0-5]\d)$/.test(value) ? null : "Format HH:MM wajib") : "Waktu wajib diisi",
      timeZone: (value: string) => (value ? null : "Waktu zona wajib diisi"),
      venue: (value: string) => (value?.trim() ? null : "Venue wajib diisi"),
      description: (value: string) => (value?.trim ? null : "Opsional"),
      imageUrl: (value: string) => (value && value.startsWith("http") ? null : "URL harus dimulai dengan http"),
      type: (value: string) => (value && (value === "football" || value === "concert") ? null : "Pilih tipe acara"),
    }),
  });

  const onSubmit = async (values: {
    title: string;
    subtitle: string;
    eventDate: string;
    eventTime: string;
    timeZone: string;
    venue: string;
    description: string;
    imageUrl: string | null;
    type: "football" | "concert";
  }) => {
    setIsLoading(true);
    setError(null);
    try {
      await adminEventService.createEvent(values);
      setOpen(false);
      await loadEvents();
      setError("Acara berhasil ditambahkan");
    } catch (err: any) {
      setError(err instanceof Error ? err.message : "Gagal membuat acara");
    } finally {
      setIsLoading(false);
    }
  };

  const loadEvents = async () => {
    setIsLoading(true);
    try {
      const data = await adminEventService.listEvents();
      setEvents(data);
      setError(null);
    } catch (err: any) {
      setError(err instanceof Error ? err.message : "Gagal memuat acara");
    } finally {
      setIsLoading(false);
    }
  };

  // Edit state
  const [editId, setEditId] = useState<string | null>(null);

  useEffect(() => {
    void loadEvents();
  }, []);

  return (
    <main className="min-h-screen bg-light-surface text-light-on-surface">
      <Navbar user={isLoggedIn} userName={displayName} />

      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-6 py-10 lg:px-16">
        {/* Sidebar Navigation */}
        <nav className="border-r border-light-outline-variant bg-light-surface p-4 shadow-sm lg:fixed lg:h-screen lg:top-0 lg:left-0 lg:bottom-0">
          <div className="flex items-center gap-3 mb-6">
            <span className="material-symbols-outlined text-2xl text-brand-blue">
              grid_view
            </span>
            <span className="font-display text-xl font-bold text-light-on-surface">Admin</span>
          </div>

          <div className="space-y-2">
            <button
              type="button"
              onClick={() => navigate("/admin/events")}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors hover:bg-light-surface-container-low cursor-pointer bg-brand-tint text-brand-deep`}
              aria-label="Halaman Acara"
            >
              <span className="material-symbols-outlined text-lg">event</span>
              <span>Acara</span>
            </button>
            <button
              type="button"
              onClick={() => navigate("/admin/categories")}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors hover:bg-light-surface-container-low cursor-pointer text-light-on-surface-variant`}
              aria-label="Kategori Tribun"
            >
              <span className="material-symbols-outlined text-lg">ticket</span>
              <span>Kategori Tribun</span>
            </button>
          </div>
        </nav>

        {/* Main Content */}
        <div className="lg:ml-64 lg:p-8">
          {/* Page Header */}
          <div className="flex flex-col gap-2 border-b border-light-outline-variant pb-4">
            <h1 className="font-display text-display-lg-mobile text-balance text-light-inverse-on-surface lg:text-display-lg">
              Manage Events
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Tambah, edit, atau hapus acara di Stadion GBK.
            </p>
          </div>

          {/* Create Modal */}
          <Dialog>
            <DialogTrigger asChild open={false} onOpenChange={setOpen}>
              <Button variant="outline" size="sm">
                <span className="material-symbols-outlined text-lg">add</span>
                <span className="ml-1">Create Event</span>
              </Button>
            </DialogTrigger>

            <DialogContent className="max-w-lg">
              <DialogHeader>
                <DialogTitle>Tambah Acara Baru</DialogTitle>
                <DialogDescription>
                  Isi form di bawah ini untuk menambah acara baru di Tiket.ku
                </DialogDescription>
              </DialogHeader>

              <DialogBody className="space-y-4">
                <form
                  onSubmit={handleSubmit(onSubmit)}
                  className="space-y-4"
                  noValidate
                >
                  <InputField
                    labelName="Nama Acara"
                    placeholder="Misal: Indonesia vs Bahrain"
                    {...register("title", { required: true })}
                    error={formErrors.title?.message}
                  />

                  <InputField
                    labelName="Subtitle/Artis"
                    placeholder="Misal: Liga 1 2024"
                    {...register("subtitle")}
                    error={formErrors.subtitle?.message}
                  />

                  <div className="grid grid-cols-2 gap-4">
                    <InputField
                      labelName="Tanggal"
                      type="date"
                      {...register("eventDate", { required: true })}
                      error={formErrors.eventDate?.message}
                    />
                    <InputField
                      labelName="Waktu"
                      placeholder="20:00"
                      {...register("eventTime", {
                        required: true,
                        pattern: /^([01]\d|2[0-3]):([0-5]\d)$/,
                      })}
                      error={formErrors.eventTime?.message}
                    />
                  </div>

                  <InputField
                    labelName="Waktu Zona"
                    defaultValue="WIB"
                    disabled
                  />

                  <InputField
                    labelName="Venue"
                    defaultValue="Stadion Gelora Bung Karno"
                    disabled
                  />

                  <InputField
                    labelName="Deskripsi"
                    asChild
                    placeholder="Deskripsi acara..."
                    {...register("description")}
                    error={formErrors.description?.message}
                  />

                  <InputField
                    labelName="Gambar URL"
                    placeholder="https://example.com/image.jpg"
                    {...register("imageUrl")}
                    error={formErrors.imageUrl?.message}
                  />

                  <select
                    {...register("type", { required: true })}
                    className="w-full rounded-lg border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-sm focus:border-brand-blue focus:ring-1 focus:ring-brand-blue"
                  >
                    <option value="football">Sepak Bola</option>
                    <option value="concert">Konser</option>
                  </select>
                </form>
              </DialogBody>

              <DialogFooter>
                <Button type="button" onClick={() => setOpen(false)} variant="outline" size="sm">
                  Batal
                </Button>
                <Button type="submit">Simpan Acara</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          {/* Events Table */}
          {isLoading ? (
            <div className="h-96 animate-pulse rounded-xl bg-light-surface-container">
              <span className="self-center text-light-outline" />
            </div>
          ) : error ? (
            <Alerts variant="success" desc={error} duration={5000} />
          ) : (
            <div className="overflow-x-auto rounded-lg bg-light-surface-container-lowest shadow-sm">
              <table className="w-full text-sm text-light-on-surface-variant">
                <thead>
                  <tr className="border-b border-light-outline-variant">
                    <th className="p-3 font-label text-label-md text-light-on-surface">Nama</th>
                    <th className="p-3 font-label text-label-md text-light-on-surface">Tipe</th>
                    <th className="p-3 font-label text-label-md text-light-on-surface">Tanggal</th>
                    <th className="p-3 font-label text-label-md text-light-on-surface">Venue</th>
                    <th className="p-3 font-label text-label-md text-light-on-surface">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {events.map((event) => (
                    <tr key={event.id} className="border-b border-light-outline-variant hover:bg-light-surface-container">
                      <td className="p-3">
                        <p className="font-label text-label-md text-light-on-surface">{event.title}</p>
                        {event.subtitle && (
                          <p className="font-body text-body-sm text-light-on-surface-variant">
                            {event.subtitle}
                          </p>
                        )}
                      </td>
                      <td className="p-3">
                        <span
                          className={`px-2 py-0.5 rounded text-xs font-label ${
                            event.type === "football"
                              ? "bg-brand-tint text-brand-deep"
                              : "bg-light-surface-container text-light-on-surface-variant"
                          }`}
                        >
                          {eventTypeLabels[event.type]}
                        </span>
                      </td>
                      <td className="p-3">
                        <span className="font-body text-body-sm text-light-on-surface-variant">
                          {formatDate(event.eventDate)} · {formatTime(event.eventTime)} {event.timeZone}
                        </span>
                      </td>
                      <td className="p-3">{event.venue}</td>
                      <td className="p-3 gap-1 flex">
                        <Button
                          type="button"
                          label="Edit"
                          variant="secondary"
                          size="sm"
                          className="flex items-center gap-1"
                        >
                          <span className="material-symbols-outlined text-xs">edit</span>
                        </Button>
                        <Button
                          type="button"
                          label="Hapus"
                          variant="danger"
                          size="sm"
                          className="flex items-center gap-1"
                          onClick={() => {
                            if (
                              window.confirm(
                                `Apakah yakin menghapus acara "${event.title}"?`
                              )
                            ) {
                              adminEventService.deleteEvent(event.id).then(() => {
                                loadEvents();
                                setError("Acara berhasil dihapus");
                              }).catch((err: any) => {
                                setError(err instanceof Error ? err.message : "Gagal menghapus");
                              });
                            }
                          }}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Empty state */}
          {events.length === 0 && !isLoading && !error && (
            <div className="flex flex-col items-center gap-4 py-12">
              <span className="material-symbols-outlined text-3xl text-light-outline">
                event_busy
              </span>
              <h2 className="font-title text-title-lg text-light-on-surface">
                Tidak ada acara
              </h2>
              <p className="max-w-md font-body text-body-md text-light-on-surface-variant">
                Belum ada acara yang terdaftar. Klik "Create Event" untuk menambah acara pertama.
              </p>
            </div>
          )}
        </div>
      </div>
    </main>
  );
};

export default EventsPage;