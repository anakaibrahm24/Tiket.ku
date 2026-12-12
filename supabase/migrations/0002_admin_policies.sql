-- Migration 0002 — kebijakan RLS admin untuk Tiket.ku
-- Jalankan seluruh isi bagian DDL di Supabase SQL Editor.
-- =============================================================================
-- Fungsi: is_admin()
-- =============================================================================
create or replace function public.is_admin()
returns boolean
language sql stable
as $$
  select coalesce((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false);
$$;

grant execute on function public.is_admin to authenticated;

-- =============================================================================
-- Policy: events (CRUD admin)
-- =============================================================================
create policy events_admin_all on public.events
  for all using (public.is_admin())
  with check (public.is_admin());

create policy ticket_categories_admin_all on public.ticket_categories
  for all using (public.is_admin())
  with check (public.is_admin());

-- Grant write privileges to authenticated (RLS policy sebagai penegak)
grant insert, update, delete on public.events to authenticated;
grant insert, update, delete on public.ticket_categories to authenticated;
