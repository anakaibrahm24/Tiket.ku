import React, { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Alerts from "@/components/Alerts";
import Button from "@/components/Button";
import InputField from "@/components/InputField";
import { useSession } from "@/hooks/useSession";
import { adminEventService } from "@/features/admin/service/eventService";
import { AdminFormDialog } from "@/features/admin/components/AdminFormDialog";
import { AdminLayout } from "@/features/admin/components/AdminLayout";
import type { EventRecord } from "@/features/events/types/event.types";
import { AdminCategoryInput } from "@/features/admin/schemas/adminSchemas";

const eventTypeLabels: Record<string, string> = {
  football: "Sepak Bola",
  concert: "Konser",
};

const formatDate = (dateStr: string): string => {
  const date = new Date(dateStr);
  return `${date.getDate()} ${date.toLocaleString("id-ID", { month: "short" })} ${date.getFullYear()}`;
};

const formatTime = (timeStr: string): string => timeStr;

const adminEventSchema = {
  title: (s: string) => s.length > 0 ? s : "Judul wajib diisi",
  subtitle: (s: string) => s,
  event_date: (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : "Format tanggal salah",
  event_time: (s: string) => /^([01]\d|2[0-3]):[0-5]\d$/.test(s) ? s : "Format waktu salah",
  venue: (s: string) => s.length > 0 ? s : "Venue wajib diisi",
  description: (s: string) => s,
  image_url: (s: string) => s === "" ? null : s,
  type: (s: string) => s,
};

const AdminEventsPage = () => {
  const navigate = useNavigate();
  const { isLoggedIn, displayName } = useSession();
  const [events, setEvents] = useState<EventRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<{ [k: string]: unknown }>({});

  const onSubmit = async (data: { [k: string]: unknown }) => {
    try {
      if (editingId) {
        await adminEventService.updateEvent(editingId, {
          title: data.title as string,
          subtitle: data.subtitle as string,
          event_date: data.event_date as string,
          event_time: data.event_time as string,
          time_zone: data.time_zone as string || "WIB",
          venue: data.venue as string,
          description: data.description as string,
          image_url: data.image_url as string | null,
          type: data.type as "football" | "concert",
        });
      } else {
        await adminEventService.createEvent({
          title: data.title as string,
          subtitle: data.subtitle as string,
          event_date: data.event_date as string,
          event_time: data.event_time as string,
          time_zone: data.time_zone as string || "WIB",
          venue: data.venue as string,
          description: data.description as string,
          image_url: data.image_url as string | null,
          type: data.type as "football" | "concert",
        });
      }
      setDialogOpen(false);
      listEvents();
    } catch (e: any) {
      setError(mapAdminError(e));
    }
  };

  const listEvents = async () => {
    setIsLoading(true);
    try {
      const data = await adminEventService.listEvents();
      setEvents(data);
      setError(null);
    } catch (e: any) {
      setError(mapAdminError(e));
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm("Yakin menghapus acara ini?")) {
      try {
        await adminEventService.deleteEvent(id);
        listEvents();
      } catch (e: any) {
        setError(mapAdminError(e));
      }
    }
  };

  // Initialize on mount
  React.useEffect(() => {
    listEvents();
  }, []);

  if (isLoading && events.length === 0) {
    return <p>Memuat daftar acara…</p>;
  }

  return (
    <AdminLayout title="Kelola Acara">
      {error && <Alerts variant="destructive">{error}</Alerts>}
      <Button onClick={() => setDialogOpen(true)}>Tambah Acara</Button>
      <br />
      <br />
      {events.map((event) => (
        <div key={event.id} className="border rounded p-4 mb-4">
          <h3 className="font-semibold">{event.title}</h3>
          <p>{event.subtitle}</p>
          <p>{formatDate(event.eventDate)} {formatTime(event.eventTime)}</p>
          <p>{event.venue}</p>
          <Button size="sm" onClick={() => setEditingId(event.id)}>Ubah</Button>
          <Button
            size="sm"
            variant="destructive"
            onClick={() => handleDelete(event.id)}
          >
            Hapus
          </Button>
        </div>
      ))}
      <AdminFormDialog
        open={dialogOpen}
        title={editingId ? "Ubah Acara" : "Tambah Acara"}
        onClose={() => setDialogOpen(false)}
        footer={
          <button
            onClick={onSubmit}
            className="mr-2"
          >
            Simpan
          </button>
          <button onClick={() => setDialogOpen(false)}>Batal</button>
        }
      >
        <form>
          <InputField
            name="title"
            label="Judul*
            type="text"
            defaultValue={""}
            rule={adminEventSchema.title}
          />
          <InputField
            name="subtitle"
            label="Subtitle
            type="text"
            defaultValue={""}
            rule={adminEventSchema.subtitle}
          />
          <InputField
            name="event_date"
            label="Tanggal*
            type="date"
            defaultValue={""}
            rule={adminEventSchema.event_date}
          />
          <InputField
            name="event_time"
            label="Waktu*
            type="time"
            defaultValue={""}
            rule={adminEventSchema.event_time}
          />
          <InputField
            name="venue"
            label="Venue*
            type="text"
            defaultValue={""}
            rule={adminEventSchema.venue}
          />
          <InputField
            name="description"
            label="Deskripsi
            type="textarea"
            defaultValue={""}
            rule={adminEventSchema.description}
          />
          <InputField
            name="image_url"
            label="URL Gambar
            type="text"
            defaultValue={""}
            rule={adminEventSchema.image_url}
          />
          <InputField
            name="type"
            label="Tipe*
            type="select"
            defaultValue={"football"}
            options={[
              { value: "football", label: "Sepak Bola" },
              { value: "concert", label: "Konser" },
            ]}
            rule={adminEventSchema.type}
          />
        </form>
      </AdminFormDialog>
    </AdminLayout>
  );
};

export default AdminEventsPage;
