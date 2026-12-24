-- Migration 0003 — perpanjang check constraint payment_method pada tabel orders.
-- Menambahkan qris dan va di samping card, bank.
-- Jalankan seluruh isi bagian DDL di Supabase SQL Editor.

ALTER TABLE public.orders
  DROP CONSTRAINT IF EXISTS orders_payment_method_check;

ALTER TABLE public.orders
  ADD CONSTRAINT orders_payment_method_check
  CHECK (payment_method IS NULL OR payment_method IN ('qris', 'va', 'card', 'bank'));
