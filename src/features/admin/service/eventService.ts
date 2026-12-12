import type { EventRecord } from "@/features/events/types/event.types";
import { supabase } from "@/lib/supabase";
import { mapAdminError } from "./errorMapper";

interface EventFormData {
  title: string;
  subtitle: string;
  event_date: string;
  event_time: string;
  time_zone: string;
  venue: string;
  description: string;
  image_url: string | null;
  type: "football" | "concert";
}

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
  categories: [], // admin page may not need categories initially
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

  async createEvent(input: EventFormData): Promise<EventRecord> {
    const { data, error } = await supabase
      .from("events")
      .insert({
        title: input.title,
        subtitle: input.subtitle,
        event_date: input.event_date,
        event_time: input.event_time,
        time_zone: input.time_zone,
        venue: input.venue,
        description: input.description,
        image_url: input.image_url,
        type: input.type,
      })
      .select()
      .single();
    if (error) throw new Error(mapAdminError(error));
    return mapEvent(data as EventRow);
  },

  async updateEvent(id: string, input: EventFormData): Promise<EventRecord> {
    const { data, error } = await supabase
      .from("events")
      .update({
        title: input.title,
        subtitle: input.subtitle,
        event_date: input.event_date,
        event_time: input.event_time,
        time_zone: input.time_zone,
        venue: input.venue,
        description: input.description,
        image_url: input.image_url,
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
