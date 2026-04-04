-- BodyMap DB Schema
-- Run this in Supabase SQL Editor

-- A session is one body-map check-in
CREATE TABLE IF NOT EXISTS sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  sensation_map JSONB NOT NULL,
  claude_response JSONB NOT NULL,
  user_confirmations JSONB DEFAULT '{}'::jsonb NOT NULL
);

-- Derived pattern insights (generated periodically by /api/pattern)
CREATE TABLE IF NOT EXISTS patterns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  generated_at TIMESTAMPTZ DEFAULT now() NOT NULL,
  insight TEXT NOT NULL,
  sessions_referenced UUID[] NOT NULL
);

-- Row Level Security
ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE patterns ENABLE ROW LEVEL SECURITY;

-- Users can only access their own sessions
CREATE POLICY "Users see own sessions" ON sessions
  FOR ALL USING (auth.uid() = user_id);

-- Users can only access their own patterns
CREATE POLICY "Users see own patterns" ON patterns
  FOR ALL USING (auth.uid() = user_id);

-- Index for efficient user-based queries
CREATE INDEX IF NOT EXISTS sessions_user_id_created_at_idx
  ON sessions(user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS patterns_user_id_generated_at_idx
  ON patterns(user_id, generated_at DESC);
