CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL UNIQUE,
  password_hash text NOT NULL,
  full_name text NOT NULL,
  target_band text NOT NULL DEFAULT '7.5',
  writing_level text NOT NULL DEFAULT 'beginner',
  preferred_locale text NOT NULL DEFAULT 'uz',
  streak_days integer NOT NULL DEFAULT 0,
  last_practice_date timestamp,
  created_at timestamp NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS lesson_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  module_slug text NOT NULL,
  lesson_slug text NOT NULL,
  current_step text NOT NULL DEFAULT 'understand',
  unlocked_step_index integer NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'in_progress',
  drafts jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamp NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS lesson_progress_user_module_lesson_idx
  ON lesson_progress (user_id, module_slug, lesson_slug);

CREATE TABLE IF NOT EXISTS writing_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  module_slug text NOT NULL,
  lesson_slug text NOT NULL,
  step text NOT NULL,
  content text NOT NULL,
  word_count integer NOT NULL DEFAULT 0,
  passed boolean NOT NULL DEFAULT false,
  scores jsonb,
  feedback jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamp NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS grammar_mistakes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  topic_key text NOT NULL,
  topic_label jsonb NOT NULL,
  occurrences integer NOT NULL DEFAULT 1,
  last_seen_at timestamp NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS grammar_mistakes_user_topic_idx
  ON grammar_mistakes (user_id, topic_key);

CREATE TABLE IF NOT EXISTS knowledge_chunks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  source_name text NOT NULL,
  module_slug text NOT NULL,
  step text NOT NULL,
  chunk_type text NOT NULL,
  content text NOT NULL,
  metadata jsonb NOT NULL DEFAULT '{}'::jsonb,
  embedding jsonb,
  created_at timestamp NOT NULL DEFAULT now()
);

