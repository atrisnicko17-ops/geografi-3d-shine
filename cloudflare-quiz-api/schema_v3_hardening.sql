-- Atlas Geosfer 3D — Keep ONLY 3 Block Tests + Add Anti-Spam Rate Limiting Table (2-strike lockout)

DELETE FROM assignment_answer_keys WHERE question_id IN (
  SELECT id FROM assignment_questions WHERE assignment_id = '11111111-1111-4111-8111-111111111104'
);
DELETE FROM assignment_questions WHERE assignment_id = '11111111-1111-4111-8111-111111111104';
DELETE FROM student_submissions WHERE assignment_id = '11111111-1111-4111-8111-111111111104';
DELETE FROM assignments WHERE id = '11111111-1111-4111-8111-111111111104' OR slug = 'block-test-geosfer-fase-e';

CREATE TABLE IF NOT EXISTS rate_limits (
  bucket_key TEXT PRIMARY KEY,
  fail_count INTEGER NOT NULL DEFAULT 0,
  locked_until INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL
);
