import type { EventRecord } from "@/features/events/types/event.types";
import { supabase } from "@/lib/supabase";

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

    if (error) throw error;
    return (data as EventRow[]).map(mapEvent);
  },

  async createEvent(data: EventFormData): Promise<EventRecord> {
    const { data, error } = await supabase
      .from("events")
      .insert([
        {
          type: data.type,
          title: data.title,
          subtitle: data.subtitle,
          event_date: data.event_date,
          event_time: data.event_time,
          time_zone: data.time_zone,
          venue: data.venue,
          description: data.description,
          image_url: data.image_url,
        },
      ])
      .select()
      .single();

    if (error) throw error;
    return mapEvent(data as EventRow);
  },

  async updateEvent(id: string, data: EventFormData): Promise<EventRecord> {
    const { data, error } = await supabase
      .from("events")
      .update({
        type: data.type,
        title: data.title,
        subtitle: data.subtitle,
        event_date: data.event_date,
        event_time: data.event_time,
        time_zone: data.time_zone,
        venue: data.venue,
        description: data.description,
        image_url: data.image_url,
      })
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;
    return mapEvent(data as EventRow);
  },

  async deleteEvent(id: string): Promise<void> {
    const { error } = await supabase.from("events").delete().eq("id", id);

    if (error) throw error;
  },
};