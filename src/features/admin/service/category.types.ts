export interface CategoryRecord {
  id: string;
  eventId: string;
  name: string;
  price: number;
  quota: number;
  sold: number;
  remaining: number;
}

interface CategoryRow {
  id: string;
  event_id: string;
  name: string;
  price: number;
  quota: number;
  sold: number;
}