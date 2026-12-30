-- Atlas Geosfer 3D — Upgrade Block Tests: 5 Options (A-E), 5 Question Types, Exam Date & Anti-Cheat Logs

PRAGMA foreign_keys = OFF;

-- Rebuild assignment_questions to allow all 5 question types
CREATE TABLE IF NOT EXISTS assignment_questions_v2 (
  id TEXT PRIMARY KEY,
  assignment_id TEXT NOT NULL,
  order_num INTEGER NOT NULL DEFAULT 1,
  question_type TEXT NOT NULL CHECK (question_type IN ('multiple_choice', 'true_false', 'matching', 'short_analysis', 'essay')),
  prompt TEXT NOT NULL,
  context_data TEXT,
  options_json TEXT,
  points INTEGER NOT NULL DEFAULT 10,
  FOREIGN KEY (assignment_id) REFERENCES assignments(id) ON DELETE CASCADE
);

INSERT OR IGNORE INTO assignment_questions_v2 (id, assignment_id, order_num, question_type, prompt, context_data, options_json, points)
SELECT id, assignment_id, order_num, question_type, prompt, context_data, options_json, points
FROM assignment_questions;

DROP TABLE assignment_questions;
ALTER TABLE assignment_questions_v2 RENAME TO assignment_questions;

-- Add exam_date and anti-cheat tracking columns to student_submissions
ALTER TABLE student_submissions ADD COLUMN exam_date TEXT;
ALTER TABLE student_submissions ADD COLUMN cheat_violations INTEGER NOT NULL DEFAULT 0;
ALTER TABLE student_submissions ADD COLUMN violation_log_json TEXT NOT NULL DEFAULT '[]';

-- Upgrade existing 9 Multiple Choice questions to 5 options (A-E)
UPDATE assignment_questions SET options_json = '["Sima","Sial","Astenosfer","Barisfer","Mesosfer"]' WHERE id = '21111111-1111-4111-8111-000000000001';
UPDATE assignment_questions SET options_json = '["Gutenberg","Lehmann","Mohorovicic (Moho)","Conrad","Repetti"]' WHERE id = '21111111-1111-4111-8111-000000000002';
UPDATE assignment_questions SET options_json = '["Divergen","Konvergen","Transform (geser)","Hotspot","Subduksi"]' WHERE id = '21111111-1111-4111-8111-000000000003';

UPDATE assignment_questions SET options_json = '["Stratosfer","Troposfer","Mesosfer","Termosfer","Eksosfer"]' WHERE id = '21111111-1111-4111-8111-000000000005';
UPDATE assignment_questions SET options_json = '["0,2 °C","0,6 °C","1,2 °C","2,0 °C","2,5 °C"]' WHERE id = '21111111-1111-4111-8111-000000000006';
UPDATE assignment_questions SET options_json = '["Barometer","Anemometer","Ombrometer","Higrometer","Termometer"]' WHERE id = '21111111-1111-4111-8111-000000000007';

UPDATE assignment_questions SET options_json = '["Evaporasi","Adveksi","Infiltrasi","Sublimasi","Transpirasi"]' WHERE id = '21111111-1111-4111-8111-000000000009';
UPDATE assignment_questions SET options_json = '["12 mil laut","24 mil laut","200 mil laut","350 mil laut","500 mil laut"]' WHERE id = '21111111-1111-4111-8111-000000000010';
UPDATE assignment_questions SET options_json = '["Samudra Atlantik","Samudra Hindia","Laut Merah","Samudra Arktik","Laut Mediterania"]' WHERE id = '21111111-1111-4111-8111-000000000011';

PRAGMA foreign_keys = ON;
