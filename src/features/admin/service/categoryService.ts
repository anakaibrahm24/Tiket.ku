import type { EventRecord } from "@/features/events/types/event.types";
import type { CategoryRecord } from "./category.types";
import { supabase } from "@/lib/supabase";

interface CategoryFormData {
  name: string;
  price: number;
  quota: number;
  eventId: string;
}

interface CategoryRow {
  id: string;
  event_id: string;
  name: string;
  price: number;
  quota: number;
  sold: number;
}

const mapCategory = (row: CategoryRow): CategoryRecord => ({
  id: row.id,
  eventId: row.event_id,
  name: row.name,
  price: row.price,
  quota: row.quota,
  sold: row.sold,
  remaining: row.quota - row.sold,
});

export const adminCategoryService = {
  async listCategories(): Promise<CategoryRecord[]> {
    const { data, error } = await supabase
      .from("ticket_categories")
      .select("*")
      .order("name", { ascending: true });

    if (error) throw error;
    return (data as CategoryRow[]).map(mapCategory);
  },

  async listCategoriesByEvent(eventId: string): Promise<CategoryRecord[]> {
    const { data, error } = await supabase
      .from("ticket_categories")
      .select("*")
      .eq("event_id", eventId)
      .order("name", { ascending: true });

    if (error) throw error;
    return (data as CategoryRow[]).map(mapCategory);
  },

  async createCategory(data: CategoryFormData): Promise<CategoryRecord> {
    const { data: _, error } = await supabase
      .from("ticket_categories")
      .insert([
        {
          event_id: data.eventId,
          name: data.name,
          price: data.price,
          quota: data.quota,
          sold: 0,
        },
      ])
      .select()
      .single();

    if (error) throw error;
    return mapCategory(data as CategoryRow);
  },

  async updateCategory(id: string, data: CategoryFormData): Promise<CategoryRecord> {
    const { data, error } = await supabase
      .from("ticket_categories")
      .update({
        name: data.name,
        price: data.price,
        quota: data.quota,
      })
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;
    return mapCategory(data as CategoryRow);
  },

  async deleteCategory(id: string): Promise<void> {
    const { error } = await supabase.from("ticket_categories").delete().eq("id", id);

    if (error) throw error;
  },
};