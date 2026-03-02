
-- Infinitum Database Schema

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Table: content_pieces
CREATE TABLE content_pieces (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  content_type TEXT CHECK (content_type IN ('video', 'post', 'article', 'thread', 'podcast', 'newsletter', 'carousel', 'reel', 'short', 'story')),
  stage TEXT NOT NULL DEFAULT 'idea' CHECK (stage IN ('idea', 'outline', 'writing', 'design', 'film', 'edit', 'publish')),
  stage_entered_at TIMESTAMPTZ DEFAULT now(),
  position INTEGER NOT NULL DEFAULT 0,
  platforms TEXT[] DEFAULT '{}',
  priority TEXT CHECK (priority IN ('high', 'medium', 'low')) DEFAULT 'medium',
  due_date DATE,
  scheduled_date DATE,
  published_date DATE,
  estimated_hours NUMERIC(5,2),
  actual_hours NUMERIC(5,2),
  tags TEXT[] DEFAULT '{}',
  category TEXT,
  notes TEXT,
  script TEXT,
  thumbnail_url TEXT,
  ai_suggestions JSONB DEFAULT '[]',
  ai_generated_content JSONB DEFAULT '{}',
  seo_title TEXT,
  seo_description TEXT,
  keywords TEXT[],
  collaborators UUID[],
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'archived', 'deleted', 'paused')),
  views INTEGER DEFAULT 0,
  engagement_rate NUMERIC(5,2),
  revenue NUMERIC(10,2),
  source_url TEXT,
  published_url TEXT,
  drive_folder_url TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Table: content_stage_history
CREATE TABLE content_stage_history (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  content_id UUID REFERENCES content_pieces(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  from_stage TEXT,
  to_stage TEXT NOT NULL,
  duration_hours NUMERIC(8,2),
  notes TEXT,
  moved_by UUID REFERENCES auth.users(id),
  moved_at TIMESTAMPTZ DEFAULT now()
);

-- RLS Policies
ALTER TABLE content_pieces ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can manage own content" ON content_pieces FOR ALL USING (auth.uid() = user_id);

ALTER TABLE content_stage_history ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own stage history" ON content_stage_history FOR SELECT USING (auth.uid() = user_id);

-- Indexes
CREATE INDEX idx_content_pieces_user_stage ON content_pieces(user_id, stage);
CREATE INDEX idx_content_pieces_scheduled_date ON content_pieces(user_id, scheduled_date);
