-- Migration 0004 — Tambah kolom qr_token ke tabel tickets untuk QR code yang tidak terduga.
-- Kolom ini menyimpan token yang acak/unguessable untuk digunakan di klien.
-- qr_code tetap ada untuk referensi internal/DB, namun tampilan akan menggunakan qr_token.

-- Tambah kolom qr_token dengan UUID yang generasi baru di server
ALTER TABLE public.tickets
  ADD COLUMN qr_token uuid NULL DEFAULT gen_random_uuid();

-- Buat indeks untuk performa lookup
CREATE INDEX IF NOT EXISTS tickets_qr_token_idx ON public.tickets (qr_token);

-- Update row: set qr_token untuk baris yang belum memiliki (sekali jalan)
UPDATE public.tickets SET qr_token = gen_random_uuid() WHERE qr_token IS NULL;

-- Catat kolom ini dalam catatan migrasi
COMMENT ON COLUMN public.tickets.qr_token IS 'Token QR code unguessable untuk display di e-ticket (UUID v4).';