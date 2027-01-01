-- Schema v7: Activity Tracking, System Error Logs, Must-Change-PIN, Student Photo
CREATE TABLE IF NOT EXISTS student_activity_progress (
  id TEXT PRIMARY KEY,
  student_nisn TEXT NOT NULL,
  subject_id TEXT NOT NULL CHECK (subject_id IN ('geografi', 'antropologi', 'pkn')),
  activity_type TEXT NOT NULL CHECK (activity_type IN ('video', 'material')),
  item_id TEXT NOT NULL,
  item_title TEXT NOT NULL,
  progress_pct INTEGER NOT NULL DEFAULT 0,
  watched_seconds INTEGER NOT NULL DEFAULT 0,
  duration_seconds INTEGER NOT NULL DEFAULT 0,
  read_sections INTEGER NOT NULL DEFAULT 0,
  total_sections INTEGER NOT NULL DEFAULT 1,
  last_seen_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_stu_act_nisn ON student_activity_progress(student_nisn, subject_id);
CREATE INDEX IF NOT EXISTS idx_stu_act_last ON student_activity_progress(last_seen_at DESC);

CREATE TABLE IF NOT EXISTS system_error_logs (
  id TEXT PRIMARY KEY,
  source TEXT NOT NULL,
  path TEXT NOT NULL,
  status_code INTEGER NOT NULL DEFAULT 500,
  message TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_err_created ON system_error_logs(created_at DESC);
