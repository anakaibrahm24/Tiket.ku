import type { EventCategoryRecord } from "@/features/events/types/event.types";
import type { AdminCategoryInput } from "@/features/admin/schemas/adminSchemas";
import { supabase } from "@/lib/supabase";
import { mapAdminError } from "./errorMapper";

interface CategoryRow {
  id: string;
  event_id: string;
  name: string;
  gate?: string;
  price: number;
  quota: number;
  sold: number;
  created_at: string;
}

const mapCategory = (row: CategoryRow): EventCategoryRecord => ({
  id: row.id,
  eventId: row.event_id,
  name: row.name,
  gate: row.gate ?? "",
  price: row.price,
  quota: row.quota,
  sold: row.sold,
  remaining: row.quota - row.sold,
});

export const adminCategoryService = {
  async listCategories(eventId: string): Promise<EventCategoryRecord[]> {
    const { data, error } = await supabase
      .from("ticket_categories")
      .select("*")
      .eq("event_id", eventId)
      .order("price", { ascending: false });
    if (error) throw new Error(mapAdminError(error));
    return (data as CategoryRow[]).map(mapCategory);
  },

  async createCategory(eventId: string, input: AdminCategoryInput): Promise<EventCategoryRecord> {
    const { data, error } = await supabase
      .from("ticket_categories")
      .insert({
        event_id: eventId,
        name: input.name,
        price: input.price,
        quota: input.quota,
        sold: 0,
      })
      .select()
      .single();
    if (error) throw new Error(mapAdminError(error));
    return mapCategory(data as CategoryRow);
  },

  async updateCategory(id: string, input: AdminCategoryInput): Promise<EventCategoryRecord> {
    const { data, error } = await supabase
      .from("ticket_categories")
      .update({
        name: input.name,
        price: input.price,
        quota: input.quota,
      })
      .eq("id", id)
      .select()
      .single();
    if (error) throw new Error(mapAdminError(error));
    return mapCategory(data as CategoryRow);
  },

  async deleteCategory(id: string): Promise<void> {
    const { error } = await supabase.from("ticket_categories").delete().eq("id", id);
    if (error) throw new Error(mapAdminError(error));
  },
};
