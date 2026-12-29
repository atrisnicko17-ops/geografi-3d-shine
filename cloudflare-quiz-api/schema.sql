-- Atlas Geosfer 3D — Cloudflare D1 Schema (Free-Tier SQLite)
-- Zero-Leakage: Full attempt details & admin mutations are gated behind verified teacher JWT.

CREATE TABLE IF NOT EXISTS quiz_attempts (
  id TEXT PRIMARY KEY,
  game_id TEXT NOT NULL CHECK (length(game_id) BETWEEN 2 AND 64),
  game_title TEXT NOT NULL CHECK (length(game_title) BETWEEN 2 AND 160),
  sphere TEXT NOT NULL CHECK (sphere IN ('litosfer', 'atmosfer', 'hidrosfer')),
  student_name TEXT NOT NULL CHECK (length(trim(student_name)) BETWEEN 2 AND 80),
  student_class TEXT,
  avatar_id TEXT NOT NULL CHECK (length(avatar_id) BETWEEN 2 AND 32),
  correct_count INTEGER NOT NULL CHECK (correct_count >= 0),
  wrong_count INTEGER NOT NULL CHECK (wrong_count >= 0),
  total_questions INTEGER NOT NULL CHECK (total_questions > 0),
  score_percent INTEGER NOT NULL CHECK (score_percent BETWEEN 0 AND 100),
  elapsed_ms INTEGER NOT NULL CHECK (elapsed_ms >= 0 AND elapsed_ms <= 7200000),
  answers_review_json TEXT NOT NULL DEFAULT '[]',
  created_at TEXT NOT NULL,
  CHECK (correct_count + wrong_count <= total_questions)
);

CREATE INDEX IF NOT EXISTS idx_quiz_attempts_leaderboard
  ON quiz_attempts (game_id, correct_count DESC, elapsed_ms ASC, created_at ASC);

CREATE INDEX IF NOT EXISTS idx_quiz_attempts_sphere_created
  ON quiz_attempts (sphere, created_at DESC);

CREATE TABLE IF NOT EXISTS quiz_locks (
  game_id TEXT PRIMARY KEY,
  locked INTEGER NOT NULL CHECK (locked IN (0, 1)),
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS quiz_overrides (
  game_id TEXT PRIMARY KEY,
  overrides_json TEXT NOT NULL DEFAULT '{}',
  updated_at TEXT NOT NULL
);
