-- Atlas Geosfer 3D — Full Cloudflare D1 Schema (100% Free-Tier, Zero Supabase Dependency)

CREATE TABLE IF NOT EXISTS admin_users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  full_name TEXT NOT NULL DEFAULT 'Guru Geografi',
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS portal_settings (
  key TEXT PRIMARY KEY,
  bool_value INTEGER NOT NULL DEFAULT 0 CHECK (bool_value IN (0, 1)),
  note TEXT,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS assignments (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  sphere TEXT NOT NULL CHECK (sphere IN ('litosfer', 'atmosfer', 'hidrosfer', 'evaluasi')),
  title TEXT NOT NULL,
  subtitle TEXT NOT NULL DEFAULT '',
  estimated_minutes INTEGER NOT NULL DEFAULT 30,
  total_points INTEGER NOT NULL DEFAULT 100,
  is_open INTEGER NOT NULL DEFAULT 0 CHECK (is_open IN (0, 1)),
  teacher_note TEXT,
  opened_at TEXT,
  due_at TEXT,
  order_num INTEGER NOT NULL DEFAULT 1,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS assignment_questions (
  id TEXT PRIMARY KEY,
  assignment_id TEXT NOT NULL,
  order_num INTEGER NOT NULL DEFAULT 1,
  question_type TEXT NOT NULL CHECK (question_type IN ('multiple_choice', 'short_analysis')),
  prompt TEXT NOT NULL,
  context_data TEXT,
  options_json TEXT,
  points INTEGER NOT NULL DEFAULT 10,
  FOREIGN KEY (assignment_id) REFERENCES assignments(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS assignment_answer_keys (
  question_id TEXT PRIMARY KEY,
  correct_index INTEGER,
  model_answer TEXT,
  FOREIGN KEY (question_id) REFERENCES assignment_questions(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS student_submissions (
  id TEXT PRIMARY KEY,
  assignment_id TEXT NOT NULL,
  student_name TEXT NOT NULL,
  student_class TEXT NOT NULL,
  student_nisn TEXT NOT NULL,
  answers_json TEXT NOT NULL DEFAULT '{}',
  auto_score INTEGER NOT NULL DEFAULT 0,
  max_objective_score INTEGER NOT NULL DEFAULT 0,
  teacher_score INTEGER,
  teacher_feedback TEXT,
  status TEXT NOT NULL DEFAULT 'terkirim' CHECK (status IN ('terkirim', 'dinilai')),
  submitted_at TEXT NOT NULL,
  FOREIGN KEY (assignment_id) REFERENCES assignments(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_submissions_assignment_submitted
  ON student_submissions (assignment_id, submitted_at DESC);

CREATE TABLE IF NOT EXISTS audit_logs (
  id TEXT PRIMARY KEY,
  actor_id TEXT,
  action TEXT NOT NULL,
  target_id TEXT,
  metadata_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_created
  ON audit_logs (created_at DESC);

-- Default portal settings: LOCKED (global_portal_open = 0) until teacher opens
INSERT OR IGNORE INTO portal_settings (key, bool_value, note, updated_at)
VALUES (
  'global_portal_open',
  0,
  'Portal tugas masih ditutup oleh Guru. Silakan pelajari materi 3D, video, dan kuis latihan terlebih dahulu.',
  datetime('now')
);

-- Seed 4 standard Grade 10 assignments (all locked by default: is_open = 0)
INSERT OR IGNORE INTO assignments (id, slug, sphere, title, subtitle, estimated_minutes, total_points, is_open, teacher_note, order_num, updated_at) VALUES
('11111111-1111-4111-8111-111111111101', 'misi-ekspedisi-litosfer', 'litosfer', 'Misi Ekspedisi Litosfer', 'Struktur Bumi, siklus batuan, tektonisme, vulkanisme, gempa bumi, dan konservasi tanah.', 35, 100, 0, 'Belum dibuka oleh Guru Geografi.', 1, datetime('now')),
('11111111-1111-4111-8111-111111111102', 'lkpd-investigasi-atmosfer', 'atmosfer', 'LKPD Investigasi Atmosfer', '5 lapisan atmosfer, cuaca & iklim, klasifikasi Koppen/Oldeman/Junghuhn, ENSO, dan mitigasi BMKG.', 35, 100, 0, 'Belum dibuka oleh Guru Geografi.', 2, datetime('now')),
('11111111-1111-4111-8111-111111111103', 'jurnal-lapangan-hidrosfer', 'hidrosfer', 'Jurnal Lapangan Hidrosfer', 'Siklus hidrologi, DAS, akuifer, morfologi & dinamika laut, serta batas maritim UNCLOS 1982.', 35, 100, 0, 'Belum dibuka oleh Guru Geografi.', 3, datetime('now')),
('11111111-1111-4111-8111-111111111104', 'block-test-geosfer-fase-e', 'evaluasi', 'Block Test Geosfer Fase E', 'Evaluasi akhir terpadu Bab 4 Litosfer, Bab 5 Atmosfer, dan Bab 6 Hidrosfer.', 60, 100, 0, 'Dibuka saat jadwal ujian bersama Guru.', 4, datetime('now'));

-- Seed concise objective + short analysis questions for all 4 assignments
INSERT OR IGNORE INTO assignment_questions (id, assignment_id, order_num, question_type, prompt, context_data, options_json, points) VALUES
('21111111-1111-4111-8111-000000000001', '11111111-1111-4111-8111-111111111101', 1, 'multiple_choice', 'Lapisan kerak benua yang tersusun dominan dari silika dan aluminium disebut...', NULL, '["Sima","Sial","Astenosfer","Barisfer"]', 20),
('21111111-1111-4111-8111-000000000002', '11111111-1111-4111-8111-111111111101', 2, 'multiple_choice', 'Batas antara kerak bumi dan mantel bagian atas disebut diskontinuitas...', NULL, '["Gutenberg","Lehmann","Mohorovicic (Moho)","Conrad"]', 20),
('21111111-1111-4111-8111-000000000003', '11111111-1111-4111-8111-111111111101', 3, 'multiple_choice', 'Sesar Sorong di Papua Barat merupakan contoh batas lempeng jenis...', NULL, '["Divergen","Konvergen","Transform (geser)","Hotspot"]', 20),
('21111111-1111-4111-8111-000000000004', '11111111-1111-4111-8111-111111111101', 4, 'short_analysis', 'Jelaskan dua upaya konservasi tanah yang tepat diterapkan pada lahan miring agar tidak terjadi erosi hebat!', 'Pertimbangkan metode mekanik dan vegetatif.', NULL, 40),

('21111111-1111-4111-8111-000000000005', '11111111-1111-4111-8111-111111111102', 1, 'multiple_choice', 'Lapisan atmosfer tempat terjadinya hampir seluruh fenomena cuaca adalah...', NULL, '["Stratosfer","Troposfer","Mesosfer","Termosfer"]', 20),
('21111111-1111-4111-8111-000000000006', '11111111-1111-4111-8111-111111111102', 2, 'multiple_choice', 'Setiap naik 100 meter di troposfer, suhu udara rata-rata turun sebesar...', NULL, '["0,2 °C","0,6 °C","1,2 °C","2,0 °C"]', 20),
('21111111-1111-4111-8111-000000000007', '11111111-1111-4111-8111-111111111102', 3, 'multiple_choice', 'Alat untuk mengukur curah hujan harian adalah...', NULL, '["Barometer","Anemometer","Ombrometer","Higrometer"]', 20),
('21111111-1111-4111-8111-000000000008', '11111111-1111-4111-8111-111111111102', 4, 'short_analysis', 'Jelaskan perbedaan dampak El Niño dan La Niña terhadap curah hujan di wilayah Indonesia!', 'Sertakan dampaknya pada sektor pertanian atau perikanan.', NULL, 40),

('21111111-1111-4111-8111-000000000009', '11111111-1111-4111-8111-111111111103', 1, 'multiple_choice', 'Proses meresapnya air hujan ke dalam pori-pori permukaan tanah disebut...', NULL, '["Evaporasi","Adveksi","Infiltrasi","Sublimasi"]', 20),
('21111111-1111-4111-8111-000000000010', '11111111-1111-4111-8111-111111111103', 2, 'multiple_choice', 'Batas Zona Ekonomi Eksklusif (ZEE) Indonesia menurut UNCLOS 1982 adalah...', NULL, '["12 mil laut","24 mil laut","200 mil laut","350 mil laut"]', 20),
('21111111-1111-4111-8111-000000000011', '11111111-1111-4111-8111-111111111103', 3, 'multiple_choice', 'Arus Lintas Indonesia (Arlindo) mengalir dari Samudra Pasifik menuju...', NULL, '["Samudra Atlantik","Samudra Hindia","Laut Merah","Samudra Arktik"]', 20),
('21111111-1111-4111-8111-000000000012', '11111111-1111-4111-8111-111111111103', 4, 'short_analysis', 'Mengapa kerusakan hutan mangrove di pesisir dapat memengaruhi padang lamun dan terumbu karang?', 'Jelaskan konsep efek domino ekosistem pesisir.', NULL, 40),

('21111111-1111-4111-8111-000000000013', '11111111-1111-4111-8111-111111111104', 1, 'multiple_choice', 'Lembaga resmi pemerintah Indonesia yang memantau aktivitas gunung api dan mengeluarkan status Level I–IV adalah...', NULL, '["BMKG","PVMBG","BIG","PUSHIDROSAL"]', 20),
('21111111-1111-4111-8111-000000000014', '11111111-1111-4111-8111-111111111104', 2, 'multiple_choice', 'Batas konvensional antara atmosfer Bumi dan luar angkasa pada ketinggian sekitar 100 km disebut...', NULL, '["Tropopause","Garis Kármán","Isobar","Garis Wallace"]', 20),
('21111111-1111-4111-8111-000000000015', '11111111-1111-4111-8111-111111111104', 3, 'multiple_choice', 'Lapisan batuan kedap air yang membatasi akuifer artesis disebut...', NULL, '["Topsoil","Zona freatik","Akuiklud","Zone fotik"]', 20),
('21111111-1111-4111-8111-000000000016', '11111111-1111-4111-8111-111111111104', 4, 'short_analysis', 'Berikan satu contoh nyata keterkaitan antara dinamika litosfer, atmosfer, dan hidrosfer di wilayah Indonesia!', 'Contoh: gunung api, hujan orografis, dan aliran sungai/lahar.', NULL, 40);

INSERT OR IGNORE INTO assignment_answer_keys (question_id, correct_index, model_answer) VALUES
('21111111-1111-4111-8111-000000000001', 1, NULL),
('21111111-1111-4111-8111-000000000002', 2, NULL),
('21111111-1111-4111-8111-000000000003', 2, NULL),
('21111111-1111-4111-8111-000000000004', NULL, 'Terasering (mekanik) dan penanaman vegetasi/reboisasi atau contour farming (vegetatif).'),
('21111111-1111-4111-8111-000000000005', 1, NULL),
('21111111-1111-4111-8111-000000000006', 1, NULL),
('21111111-1111-4111-8111-000000000007', 2, NULL),
('21111111-1111-4111-8111-000000000008', NULL, 'El Niño memicu kemarau panjang/hujan turun; La Niña memicu hujan tinggi/banjir.'),
('21111111-1111-4111-8111-000000000009', 2, NULL),
('21111111-1111-4111-8111-000000000010', 2, NULL),
('21111111-1111-4111-8111-000000000011', 1, NULL),
('21111111-1111-4111-8111-000000000012', NULL, 'Tanpa mangrove, sedimen dan limbah langsung mengalir ke padang lamun & terumbu karang sehingga menutupi cahaya matahari dan merusak ekosistem.'),
('21111111-1111-4111-8111-000000000013', 1, NULL),
('21111111-1111-4111-8111-000000000014', 1, NULL),
('21111111-1111-4111-8111-000000000015', 2, NULL),
('21111111-1111-4111-8111-000000000016', NULL, 'Letusan gunung api (litosfer) memicu hujan abu/orografis (atmosfer) yang lalu turun menjadi lahar dingin di sungai (hidrosfer).');
