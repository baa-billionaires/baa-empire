-- BAA Central Media Registry & Streaming Infrastructure Schema (PostgreSQL / Cloud SQL compatible)
-- Supports uploaded MP4/WebM/Ogg videos, external hosted/embed verification, chunked upload pipeline,
-- multi-quality renditions, subtitles, playlists, watch history, watchlist, and deduplicated analytics.

CREATE TABLE IF NOT EXISTS media_items (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  subtitle TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  module_origin TEXT NOT NULL, -- 'explainer' | 'tv' | 'academy' | 'uadc' | 'solution_factory' | 'deal_room' | 'library' | 'creator'
  category TEXT NOT NULL DEFAULT 'featured',
  tags JSONB NOT NULL DEFAULT '[]'::jsonb,
  source_type TEXT NOT NULL, -- 'uploaded_file' | 'external_url' | 'youtube_embed' | 'vimeo_embed' | 'live_stream' | 'ai_generated'
  storage_path TEXT, -- relative confined path under /public/assets/...
  external_url TEXT,
  stream_url TEXT, -- canonical /api/media/stream/:id or verified external embed/stream URL
  thumbnail_url TEXT NOT NULL,
  mime_type TEXT NOT NULL DEFAULT 'video/mp4',
  file_size_bytes BIGINT NOT NULL DEFAULT 0,
  duration_seconds INTEGER NOT NULL DEFAULT 0,
  width INTEGER NOT NULL DEFAULT 1280,
  height INTEGER NOT NULL DEFAULT 720,
  qualities JSONB NOT NULL DEFAULT '[]'::jsonb, -- [{label, url, width, height, bitrateKbps}]
  chapters JSONB NOT NULL DEFAULT '[]'::jsonb, -- [{id, title, timestampSec, summary}]
  processing_status TEXT NOT NULL DEFAULT 'queued', -- 'queued' | 'uploading' | 'processing' | 'ready' | 'failed'
  processing_error TEXT,
  approval_status TEXT NOT NULL DEFAULT 'draft', -- 'draft' | 'pending_approval' | 'published' | 'rejected' | 'archived'
  access_tier TEXT NOT NULL DEFAULT 'free_public', -- 'free_public' | 'member_only' | 'paid_film' | 'deal_room_restricted'
  is_paid BOOLEAN NOT NULL DEFAULT FALSE,
  price_usd NUMERIC(10, 2) NOT NULL DEFAULT 0,
  preview_duration_seconds INTEGER NOT NULL DEFAULT 20,
  is_featured BOOLEAN NOT NULL DEFAULT FALSE,
  is_live BOOLEAN NOT NULL DEFAULT FALSE,
  channel_id TEXT,
  course_id TEXT,
  deal_id TEXT,
  uploader_id TEXT NOT NULL,
  uploader_name TEXT NOT NULL,
  ai_generated BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  published_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_media_items_module ON media_items(module_origin);
CREATE INDEX IF NOT EXISTS idx_media_items_status ON media_items(processing_status, approval_status);

CREATE TABLE IF NOT EXISTS media_upload_sessions (
  upload_id TEXT PRIMARY KEY,
  media_id TEXT REFERENCES media_items(id) ON DELETE CASCADE,
  file_name TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  expected_size_bytes BIGINT NOT NULL,
  received_bytes BIGINT NOT NULL DEFAULT 0,
  total_chunks INTEGER NOT NULL DEFAULT 1,
  received_chunks INTEGER NOT NULL DEFAULT 0,
  temp_file_path TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'uploading', -- 'queued' | 'uploading' | 'processing' | 'ready' | 'failed'
  error_message TEXT,
  uploader_id TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS media_subtitles (
  id TEXT PRIMARY KEY,
  media_id TEXT NOT NULL REFERENCES media_items(id) ON DELETE CASCADE,
  language_code TEXT NOT NULL,
  language_label TEXT NOT NULL,
  vtt_content TEXT NOT NULL,
  cues JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (media_id, language_code)
);

CREATE TABLE IF NOT EXISTS media_playlists (
  id TEXT PRIMARY KEY,
  owner_id TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  is_system BOOLEAN NOT NULL DEFAULT FALSE,
  media_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS media_watch_progress (
  id TEXT PRIMARY KEY,
  viewer_id TEXT NOT NULL,
  media_id TEXT NOT NULL REFERENCES media_items(id) ON DELETE CASCADE,
  last_position_seconds NUMERIC(10, 2) NOT NULL DEFAULT 0,
  total_watched_seconds NUMERIC(10, 2) NOT NULL DEFAULT 0,
  completion_percent NUMERIC(5, 2) NOT NULL DEFAULT 0,
  completed BOOLEAN NOT NULL DEFAULT FALSE, -- TRUE strictly when completion_percent >= 90
  last_watched_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (viewer_id, media_id)
);

CREATE TABLE IF NOT EXISTS media_watchlist (
  viewer_id TEXT NOT NULL,
  media_id TEXT NOT NULL REFERENCES media_items(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (viewer_id, media_id)
);

CREATE TABLE IF NOT EXISTS media_analytics_events (
  id TEXT PRIMARY KEY,
  media_id TEXT NOT NULL REFERENCES media_items(id) ON DELETE CASCADE,
  viewer_id TEXT NOT NULL,
  session_id TEXT NOT NULL,
  event_type TEXT NOT NULL, -- 'play' | 'progress' | 'complete' | 'failure' | 'seek'
  position_seconds NUMERIC(10, 2) NOT NULL DEFAULT 0,
  watched_delta_seconds NUMERIC(10, 2) NOT NULL DEFAULT 0,
  error_code TEXT,
  error_detail TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_media_analytics_dedup ON media_analytics_events(media_id, viewer_id, session_id, event_type);
