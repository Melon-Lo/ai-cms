-- Phase 4: AI CMS sites table schema (PostgreSQL / Supabase / Neon)
CREATE TABLE IF NOT EXISTS sites (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  owner_id TEXT NOT NULL DEFAULT 'demo-owner',
  draft_json JSONB NOT NULL,
  published_json JSONB,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_sites_slug ON sites (slug);

