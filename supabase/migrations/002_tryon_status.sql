-- ═══════════════════════════════════════════════════════════════
-- WearIt — Migration 002: AI Try-On Session Columns
-- Run this in: Supabase Dashboard → SQL Editor → New Query
-- ═══════════════════════════════════════════════════════════════

-- Add AI try-on tracking columns to try_on_sessions
ALTER TABLE try_on_sessions
  ADD COLUMN IF NOT EXISTS person_photo_url TEXT,
  ADD COLUMN IF NOT EXISTS result_url        TEXT,
  ADD COLUMN IF NOT EXISTS status            TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'processing', 'done', 'failed'));

-- Index for efficient status queries
CREATE INDEX IF NOT EXISTS idx_sessions_status
  ON try_on_sessions(status);

-- Optional: create a storage bucket for try-on results
-- Run in Supabase Dashboard → Storage (or CLI):
--   supabase storage create results --public
