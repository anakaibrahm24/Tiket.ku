import { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import Alerts from "@/components/Alerts";
import Button from "@/components/Button";
import InputField from "@/components/InputField";
import { adminEventService } from "@/features/admin/service/eventService";
import { mapAdminError } from "@/features/admin/service/errorMapper";
import { AdminFormDialog } from "@/features/admin/components/AdminFormDialog";
import { AdminLayout } from "@/features/admin/components/AdminLayout";
import type { EventRecord } from "@/features/events/types/event.types";
import { z } from "zod";
import {
  adminEventSchema,
  type AdminEventInput,
} from "@/features/admin/schemas/adminSchemas";

const eventTypeLabels: Record<string, string> = {
  football: "Sepak Bola",
  concert: "Konser",
};

const formatDateTime = (date: string, time: string): string => {
  const d = new Date(`${date}T${time}`);
  return d.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

type EventFormValues = z.input<typeof adminEventSchema>;

const emptyEventForm: EventFormValues = {
  type: "football",
  title: "",
  subtitle: "",
  eventDate: "",
  eventTime: "",
  timeZone: "WIB",
  venue: "",
  description: "",
  imageUrl: "",
};

const AdminEventsPage = () => {
  const [events, setEvents] = useState<EventRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<EventFormValues>({
    resolver: zodResolver(adminEventSchema),
    defaultValues: emptyEventForm,
  });

  const listEvents = async () => {
    setIsLoading(true);
    try {
      const data = await adminEventService.listEvents();
      setEvents(data);
      setError(null);
    } catch (e) {
      setError(mapAdminError(e));
    } finally {
      setIsLoading(false);
    }
  };

  const openCreate = () => {
    setDeleting(null);
    reset(emptyEventForm);
    setDialogOpen(true);
  };

  const openEdit = (event: EventRecord) => {
    setDeleting(null);
    reset({
      type: event.type,
      title: event.title,
      subtitle: event.subtitle,
      eventDate: event.eventDate,
      eventTime: event.eventTime,
      timeZone: event.timeZone,
      venue: event.venue,
      description: event.description,
      imageUrl: event.imageUrl ?? "",
    });
    setDialogOpen(true);
  };

  const onSubmit = handleSubmit(async (data: EventFormValues) => {
    setSubmitting(true);
    try {
      const payload: AdminEventInput = {
        type: data.type,
        title: data.title,
        subtitle: data.subtitle ?? "",
        eventDate: data.eventDate,
        eventTime: data.eventTime,
        timeZone: data.timeZone ?? "WIB",
        venue: data.venue,
        description: data.description ?? "",
        imageUrl: data.imageUrl,
      };
      if (deleting) {
        await adminEventService.updateEvent(deleting, payload);
      } else {
        await adminEventService.createEvent(payload);
      }
      setDialogOpen(false);
      await listEvents();
    } catch (e) {
      setError(mapAdminError(e));
    } finally {
      setSubmitting(false);
    }
  });

  const confirmDelete = async () => {
    if (!deleting) return;
    setSubmitting(true);
    try {
      await adminEventService.deleteEvent(deleting);
      setDeleteConfirmOpen(false);
      setDeleting(null);
      await listEvents();
    } catch (e) {
      setError(mapAdminError(e));
      setDeleteConfirmOpen(false);
    } finally {
      setSubmitting(false);
    }
  };

  const openDeleteConfirm = (id: string) => {
    setDeleting(id);
    setDeleteConfirmOpen(true);
  };

  return (
    <AdminLayout
      title="Kelola Acara"
      description="Tambah, ubah, dan hapus acara di platform."
      actions={
        <Button onClick={openCreate}>Tambah Acara</Button>
      }
    >
      {error && <Alerts variant="danger" desc={error} />}

      {isLoading ? (
        <p className="font-body text-body-md text-ink-500">Memuat daftar acara…</p>
      ) : events.length === 0 ? (
        <p className="font-body text-body-md text-ink-500">Belum ada acara.</p>
      ) : (
        <ul className="flex flex-col gap-4">
          {events.map((event) => (
            <li
              key={event.id}
              className="rounded-lg border border-line-soft bg-surface-white p-4"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex flex-col gap-1">
                  <h3 className="font-label text-label-lg font-semibold text-ink-900">
                    {event.title}
                  </h3>
                  {event.subtitle && (
                    <p className="font-body text-body-md text-ink-500">{event.subtitle}</p>
                  )}
                  <p className="font-body text-body-md text-ink-700">
                    {formatDateTime(event.eventDate, event.eventTime)} · {event.eventTime}{" "}
                    {event.timeZone} · {event.venue}
                  </p>
                  <p className="font-body text-body-sm text-ink-500">
                    {eventTypeLabels[event.type] ?? event.type}
                  </p>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <div className="flex gap-2">
                    <Button size="sm" variant="secondary" onClick={() => openEdit(event)}>
                      Ubah
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => openDeleteConfirm(event.id)}
                    >
                      Hapus
                    </Button>
                  </div>
                  <Link
                    to={`/admin/events/${event.id}/categories`}
                    className="font-label text-label-md text-brand-blue hover:text-brand-deep"
                  >
                    Kelola Tribun →
                  </Link>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <AdminFormDialog
        open={dialogOpen}
        title={deleting ? "Ubah Acara" : "Tambah Acara"}
        onClose={() => setDialogOpen(false)}
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setDialogOpen(false)}>
              Batal
            </Button>
            <Button onClick={onSubmit} disabled={submitting}>
              {submitting ? "Menyimpan…" : "Simpan"}
            </Button>
          </div>
        }
      >
        <form className="flex flex-col gap-4" onSubmit={onSubmit}>
          <div className="flex flex-col gap-1.5">
            <label className="font-label text-label-md text-ink-700">Tipe*</label>
            <select
              {...register("type")}
              className="h-11 rounded-lg border border-line-soft bg-surface-white px-3 font-body text-body-md text-ink-900"
            >
              <option value="football">Sepak Bola</option>
              <option value="concert">Konser</option>
            </select>
            {errors.type && (
              <p className="font-label text-label-md text-danger">{errors.type.message}</p>
            )}
          </div>
          <InputField labelName="Judul*" required {...register("title")} />
          {errors.title && (
            <p className="font-label text-label-md text-danger">{errors.title.message}</p>
          )}
          <InputField labelName="Subtitle" {...register("subtitle")} />
          <InputField
            labelName="Tanggal*"
            type="date"
            required
            {...register("eventDate")}
          />
          {errors.eventDate && (
            <p className="font-label text-label-md text-danger">{errors.eventDate.message}</p>
          )}
          <InputField
            labelName="Waktu*"
            type="time"
            required
            {...register("eventTime")}
          />
          {errors.eventTime && (
            <p className="font-label text-label-md text-danger">{errors.eventTime.message}</p>
          )}
          <InputField
            labelName="Time zone*"
            defaultValue="WIB"
            {...register("timeZone")}
          />
          <InputField labelName="Venue*" required {...register("venue")} />
          {errors.venue && (
            <p className="font-label text-label-md text-danger">{errors.venue.message}</p>
          )}
          <InputField
            labelName="Deskripsi"
            type="textarea"
            {...register("description")}
          />
          <InputField
            labelName="URL Gambar"
            placeholder="https://…"
            {...register("imageUrl")}
          />
        </form>
      </AdminFormDialog>

      <AdminFormDialog
        open={deleteConfirmOpen}
        title="Hapus Acara"
        onClose={() => setDeleteConfirmOpen(false)}
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setDeleteConfirmOpen(false)}>
              Batal
            </Button>
            <Button
              onClick={confirmDelete}
              disabled={submitting}
              className="bg-danger text-surface-white hover:bg-danger/90"
            >
              {submitting ? "Menghapus…" : "Hapus"}
            </Button>
          </div>
        }
      >
        <p className="font-body text-body-md text-ink-700">
          Yakin menghapus acara ini? Tindakan ini tidak dapat dibatalkan.
        </p>
      </AdminFormDialog>
    </AdminLayout>
  );
};

export default AdminEventsPage;
