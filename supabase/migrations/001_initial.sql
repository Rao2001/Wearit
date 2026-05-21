-- ═══════════════════════════════════════════════════════════════
-- WearIt — Supabase Database Schema
-- Run this in: Supabase Dashboard → SQL Editor → New Query
-- ═══════════════════════════════════════════════════════════════

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ── Profiles ──────────────────────────────────────────────────
-- Extends Clerk user IDs with app-specific data
CREATE TABLE IF NOT EXISTS profiles (
  id            TEXT PRIMARY KEY,          -- Clerk user ID (e.g. user_xxxx)
  email         TEXT UNIQUE NOT NULL,
  tier          TEXT NOT NULL DEFAULT 'free'
                  CHECK (tier IN ('free', 'pro', 'business')),
  try_on_count  INTEGER NOT NULL DEFAULT 0,
  stripe_customer_id TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── Garments ──────────────────────────────────────────────────
-- Clothing items uploaded and extracted by users
CREATE TABLE IF NOT EXISTS garments (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  original_url    TEXT,                    -- original upload URL (optional)
  extracted_url   TEXT NOT NULL,           -- Supabase Storage URL (bg removed PNG)
  garment_type    TEXT NOT NULL DEFAULT 'clothing',
  dominant_color  TEXT NOT NULL DEFAULT '#888888',
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_garments_user_id ON garments(user_id);
CREATE INDEX idx_garments_created ON garments(created_at DESC);

-- ── Try-On Sessions ───────────────────────────────────────────
-- Each time a user snaps a try-on photo
CREATE TABLE IF NOT EXISTS try_on_sessions (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       TEXT NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  garment_id    UUID REFERENCES garments(id) ON DELETE SET NULL,
  snapshot_url  TEXT,                      -- Supabase Storage URL of captured JPEG
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_sessions_user_id ON try_on_sessions(user_id);
CREATE INDEX idx_sessions_created ON try_on_sessions(created_at DESC);

-- ── Auto-update updated_at ────────────────────────────────────
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();

-- ── Row Level Security ────────────────────────────────────────
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE garments ENABLE ROW LEVEL SECURITY;
ALTER TABLE try_on_sessions ENABLE ROW LEVEL SECURITY;

-- Profiles: users can only read/write their own row
CREATE POLICY "Users can view own profile"
  ON profiles FOR SELECT USING (id = current_user);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE USING (id = current_user);

-- Garments: users can CRUD their own garments
CREATE POLICY "Users can manage own garments"
  ON garments FOR ALL USING (user_id = current_user);

-- Try-on sessions: users can CRUD their own sessions
CREATE POLICY "Users can manage own sessions"
  ON try_on_sessions FOR ALL USING (user_id = current_user);

-- ── Storage Buckets (create via Dashboard or CLI) ─────────────
-- Run these in Supabase Dashboard → Storage:
--   1. Create bucket: "garments"   (public: true)
--   2. Create bucket: "snapshots"  (public: true)
--
-- Or via Supabase CLI:
--   supabase storage create garments --public
--   supabase storage create snapshots --public
