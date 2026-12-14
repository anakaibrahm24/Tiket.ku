import type { EventRecord } from "@/features/events/types/event.types";
import type { AdminEventInput } from "@/features/admin/schemas/adminSchemas";

const toDbImageUrl = (v: string) => (v === "" ? null : v);
import { supabase } from "@/lib/supabase";
import { mapAdminError } from "./errorMapper";

interface EventRow {
  id: string;
  type: string;
  title: string;
  subtitle: string;
  event_date: string;
  event_time: string;
  time_zone: string;
  venue: string;
  description: string;
  image_url: string | null;
  created_at: string;
}

const mapEvent = (row: EventRow): EventRecord => ({
  id: row.id,
  type: row.type as EventRecord["type"],
  title: row.title,
  subtitle: row.subtitle,
  eventDate: row.event_date,
  eventTime: row.event_time,
  timeZone: row.time_zone,
  venue: row.venue,
  description: row.description,
  imageUrl: row.image_url,
  createdAt: row.created_at,
  categories: [],
});

export const adminEventService = {
  async listEvents(): Promise<EventRecord[]> {
    const { data, error } = await supabase
      .from("events")
      .select("*")
      .order("event_date", { ascending: true })
      .order("event_time", { ascending: true });
    if (error) throw new Error(mapAdminError(error));
    return (data as EventRow[]).map(mapEvent);
  },

  async createEvent(input: AdminEventInput): Promise<EventRecord> {
    const { data, error } = await supabase
      .from("events")
      .insert({
        title: input.title,
        subtitle: input.subtitle,
        event_date: input.eventDate,
        event_time: input.eventTime,
        time_zone: input.timeZone,
        venue: input.venue,
        description: input.description,
        image_url: toDbImageUrl(input.imageUrl),
        type: input.type,
      })
      .select()
      .single();
    if (error) throw new Error(mapAdminError(error));
    return mapEvent(data as EventRow);
  },

  async updateEvent(id: string, input: AdminEventInput): Promise<EventRecord> {
    const { data, error } = await supabase
      .from("events")
      .update({
        title: input.title,
        subtitle: input.subtitle,
        event_date: input.eventDate,
        event_time: input.eventTime,
        time_zone: input.timeZone,
        venue: input.venue,
        description: input.description,
        image_url: toDbImageUrl(input.imageUrl),
        type: input.type,
      })
      .eq("id", id)
      .select()
      .single();
    if (error) throw new Error(mapAdminError(error));
    return mapEvent(data as EventRow);
  },

  async deleteEvent(id: string): Promise<void> {
    const { error } = await supabase.from("events").delete().eq("id", id);
    if (error) throw new Error(mapAdminError(error));
  },
};
