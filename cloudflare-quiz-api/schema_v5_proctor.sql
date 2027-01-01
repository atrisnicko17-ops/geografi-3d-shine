-- Atlas Geosfer 3D — Step 1: Real-Time Exam Security & Proctor Dashboard Schema
-- 100% Free-Tier Cloudflare D1 (SQLite) using Smart Polling (8-10s)

CREATE TABLE IF NOT EXISTS exam_sessions (
  id TEXT PRIMARY KEY,
  assignment_id TEXT NOT NULL,
  student_name TEXT NOT NULL,
  student_class TEXT NOT NULL,
  student_nisn TEXT NOT NULL,
  exam_date TEXT NOT NULL,
  session_token TEXT NOT NULL UNIQUE,
  device_info_json TEXT NOT NULL DEFAULT '{}',
  status TEXT NOT NULL DEFAULT 'IN_PROGRESS' CHECK (status IN ('IN_PROGRESS', 'LOCKED', 'SUBMITTED', 'FORCE_SUBMITTED')),
  current_section TEXT NOT NULL DEFAULT 'Bagian 1',
  current_question_no INTEGER NOT NULL DEFAULT 1,
  answered_count INTEGER NOT NULL DEFAULT 0,
  total_questions INTEGER NOT NULL DEFAULT 0,
  violation_count INTEGER NOT NULL DEFAULT 0,
  locked_reason TEXT,
  question_seed TEXT NOT NULL,
  allow_rebind INTEGER NOT NULL DEFAULT 0 CHECK (allow_rebind IN (0, 1)),
  started_at TEXT NOT NULL,
  expires_at TEXT NOT NULL,
  last_heartbeat_at TEXT NOT NULL,
  submission_id TEXT,
  FOREIGN KEY (assignment_id) REFERENCES assignments(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_exam_sessions_asg_nisn
  ON exam_sessions (assignment_id, student_nisn);

CREATE INDEX IF NOT EXISTS idx_exam_sessions_asg_status
  ON exam_sessions (assignment_id, status);

CREATE TABLE IF NOT EXISTS exam_security_logs (
  id TEXT PRIMARY KEY,
  session_id TEXT NOT NULL,
  event_type TEXT NOT NULL,
  severity TEXT NOT NULL CHECK (severity IN ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL')),
  duration_ms INTEGER,
  metadata_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL,
  FOREIGN KEY (session_id) REFERENCES exam_sessions(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_exam_sec_logs_session
  ON exam_security_logs (session_id, created_at DESC);

CREATE TABLE IF NOT EXISTS exam_notifications (
  id TEXT PRIMARY KEY,
  assignment_id TEXT NOT NULL,
  sender_id TEXT,
  target_session_id TEXT,
  type TEXT NOT NULL CHECK (type IN ('INFO', 'WARNING', 'URGENT')),
  message TEXT NOT NULL,
  require_ack INTEGER NOT NULL DEFAULT 0 CHECK (require_ack IN (0, 1)),
  created_at TEXT NOT NULL,
  FOREIGN KEY (assignment_id) REFERENCES assignments(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_exam_notif_asg
  ON exam_notifications (assignment_id, created_at DESC);

CREATE TABLE IF NOT EXISTS exam_notification_reads (
  notification_id TEXT NOT NULL,
  session_id TEXT NOT NULL,
  read_at TEXT NOT NULL,
  PRIMARY KEY (notification_id, session_id),
  FOREIGN KEY (notification_id) REFERENCES exam_notifications(id) ON DELETE CASCADE,
  FOREIGN KEY (session_id) REFERENCES exam_sessions(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS exam_answers (
  session_id TEXT NOT NULL,
  question_id TEXT NOT NULL,
  answer_value TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  PRIMARY KEY (session_id, question_id),
  FOREIGN KEY (session_id) REFERENCES exam_sessions(id) ON DELETE CASCADE
);
