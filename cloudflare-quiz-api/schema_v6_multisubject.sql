-- AntroGeoPKN10 — Schema v6: Multi-Subject (Geografi, Antropologi Bab 2-3, PKN Bab 3-4)
-- Student Accounts (NISN + PBKDF2 PIN), Teacher-Controlled Learning Progress, 2-Layer Calendar

PRAGMA foreign_keys = OFF;

-- 1. Upgrade assignments table to support multi-subject and new chapter spheres
CREATE TABLE IF NOT EXISTS assignments_v6 (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  subject_id TEXT NOT NULL DEFAULT 'geografi' CHECK (subject_id IN ('geografi', 'antropologi', 'pkn')),
  sphere TEXT NOT NULL CHECK (sphere IN ('litosfer', 'atmosfer', 'hidrosfer', 'evaluasi', 'ant-bab2', 'ant-bab3', 'pkn-bab3', 'pkn-bab4')),
  title TEXT NOT NULL,
  subtitle TEXT NOT NULL DEFAULT '',
  estimated_minutes INTEGER NOT NULL DEFAULT 30,
  total_points INTEGER NOT NULL DEFAULT 100,
  is_open INTEGER NOT NULL DEFAULT 0 CHECK (is_open IN (0, 1)),
  teacher_note TEXT,
  opened_at TEXT,
  due_at TEXT,
  order_num INTEGER NOT NULL DEFAULT 1,
  updated_at TEXT NOT NULL,
  requires_token INTEGER NOT NULL DEFAULT 1,
  access_token TEXT
);

INSERT OR IGNORE INTO assignments_v6 (
  id, slug, subject_id, sphere, title, subtitle, estimated_minutes, total_points,
  is_open, teacher_note, opened_at, due_at, order_num, updated_at, requires_token, access_token
)
SELECT
  id, slug, 'geografi', sphere, title, subtitle, estimated_minutes, total_points,
  is_open, teacher_note, opened_at, due_at, order_num, updated_at, requires_token, access_token
FROM assignments;

DROP TABLE assignments;
ALTER TABLE assignments_v6 RENAME TO assignments;

-- 2. Upgrade quiz_attempts table to support multi-subject + student_nisn linking
CREATE TABLE IF NOT EXISTS quiz_attempts_v6 (
  id TEXT PRIMARY KEY,
  game_id TEXT NOT NULL CHECK (length(game_id) BETWEEN 2 AND 64),
  game_title TEXT NOT NULL CHECK (length(game_title) BETWEEN 2 AND 160),
  subject_id TEXT NOT NULL DEFAULT 'geografi' CHECK (subject_id IN ('geografi', 'antropologi', 'pkn')),
  sphere TEXT NOT NULL CHECK (sphere IN ('litosfer', 'atmosfer', 'hidrosfer', 'ant-bab2', 'ant-bab3', 'pkn-bab3', 'pkn-bab4')),
  student_nisn TEXT,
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

INSERT OR IGNORE INTO quiz_attempts_v6 (
  id, game_id, game_title, subject_id, sphere, student_nisn, student_name, student_class,
  avatar_id, correct_count, wrong_count, total_questions, score_percent, elapsed_ms,
  answers_review_json, created_at
)
SELECT
  id, game_id, game_title, 'geografi', sphere, NULL, student_name, student_class,
  avatar_id, correct_count, wrong_count, total_questions, score_percent, elapsed_ms,
  answers_review_json, created_at
FROM quiz_attempts;

DROP TABLE quiz_attempts;
ALTER TABLE quiz_attempts_v6 RENAME TO quiz_attempts;

CREATE INDEX IF NOT EXISTS idx_quiz_attempts_leaderboard
  ON quiz_attempts (game_id, correct_count DESC, elapsed_ms ASC, created_at ASC);

CREATE INDEX IF NOT EXISTS idx_quiz_attempts_sphere_created
  ON quiz_attempts (sphere, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_quiz_attempts_nisn
  ON quiz_attempts (student_nisn, created_at DESC);

PRAGMA foreign_keys = ON;

-- 3. Student accounts (NISN + PBKDF2-hashed PIN)
CREATE TABLE IF NOT EXISTS student_accounts (
  nisn TEXT PRIMARY KEY,
  full_name TEXT NOT NULL,
  class_name TEXT NOT NULL,
  pin_hash TEXT NOT NULL,
  avatar_id TEXT NOT NULL DEFAULT 'vulkan',
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- 4. Teacher-controlled chapter learning progress (displayed on Portal Home)
CREATE TABLE IF NOT EXISTS learning_progress (
  id TEXT PRIMARY KEY,
  subject_id TEXT NOT NULL CHECK (subject_id IN ('geografi', 'antropologi', 'pkn')),
  chapter_code TEXT NOT NULL,
  chapter_title TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'NOT_STARTED' CHECK (status IN ('NOT_STARTED', 'IN_PROGRESS', 'COMPLETED')),
  progress_pct INTEGER NOT NULL DEFAULT 0 CHECK (progress_pct BETWEEN 0 AND 100),
  current_note TEXT NOT NULL DEFAULT '',
  sort_order INTEGER NOT NULL DEFAULT 1,
  updated_at TEXT NOT NULL
);

INSERT OR IGNORE INTO learning_progress (id, subject_id, chapter_code, chapter_title, status, progress_pct, current_note, sort_order, updated_at) VALUES
('geo-bab4', 'geografi', 'Bab 4', 'Dinamika Litosfer', 'COMPLETED', 100, 'Materi, video, dan kuis latihan telah selesai dibahas di kelas.', 1, datetime('now')),
('geo-bab5', 'geografi', 'Bab 5', 'Dinamika Atmosfer', 'IN_PROGRESS', 70, 'Fokus pekan ini: klasifikasi iklim Köppen, Oldeman, dan ENSO.', 2, datetime('now')),
('geo-bab6', 'geografi', 'Bab 6', 'Dinamika Hidrosfer', 'NOT_STARTED', 0, 'Dijadwalkan setelah Blok Tes Atmosfer.', 3, datetime('now')),
('ant-bab2', 'antropologi', 'Bab 2', 'Diferensiasi Sosial', 'IN_PROGRESS', 55, 'Fokus pekan ini: 6 bentuk diferensiasi dan kearifan lokal Sorong.', 4, datetime('now')),
('ant-bab3', 'antropologi', 'Bab 3', 'Stratifikasi Sosial', 'NOT_STARTED', 0, 'Dijadwalkan setelah evaluasi Bab 2 selesai.', 5, datetime('now')),
('pkn-bab3', 'pkn', 'Bab 3', 'Bhinneka Tunggal Ika', 'IN_PROGRESS', 60, 'Fokus pekan ini: praktik gotong royong dan pencegahan isu SARA.', 6, datetime('now')),
('pkn-bab4', 'pkn', 'Bab 4', 'NKRI & Bela Negara', 'NOT_STARTED', 0, 'Dijadwalkan setelah Blok Tes Bab 3.', 7, datetime('now'));

-- 5. Two-layer academic calendar (owner_nisn NULL = official teacher event for all students; non-NULL = private student event)
CREATE TABLE IF NOT EXISTS calendar_events (
  id TEXT PRIMARY KEY,
  subject_id TEXT NOT NULL DEFAULT 'all' CHECK (subject_id IN ('all', 'geografi', 'antropologi', 'pkn')),
  title TEXT NOT NULL,
  category TEXT NOT NULL CHECK (category IN ('blok_tes', 'tugas', 'ujian', 'agenda')),
  event_date TEXT NOT NULL,
  event_time TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  owner_nisn TEXT,
  created_by TEXT NOT NULL DEFAULT 'admin',
  created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_calendar_events_date
  ON calendar_events (event_date ASC);

CREATE INDEX IF NOT EXISTS idx_calendar_events_owner
  ON calendar_events (owner_nisn, event_date ASC);

INSERT OR IGNORE INTO calendar_events (id, subject_id, title, category, event_date, event_time, description, owner_nisn, created_by, created_at) VALUES
('cal-seed-1', 'geografi', 'Blok Tes Atmosfer (Bab 5)', 'blok_tes', '2027-01-15', '08:00', 'Bawa HP dengan mode Jangan Ganggu (DND). Token diberikan di kelas.', NULL, 'admin', datetime('now')),
('cal-seed-2', 'antropologi', 'Kumpul LKPD Diferensiasi Sosial', 'tugas', '2027-01-20', '14:00', 'Peta keberagaman marga/klan dan profesi di lingkungan Kota Sorong.', NULL, 'admin', datetime('now')),
('cal-seed-3', 'pkn', 'Persiapan Ujian Bhinneka & NKRI', 'ujian', '2027-01-27', '09:00', 'Review latihan kuis Bab 3 dan Bab 4 sebelum jadwal Blok Tes.', NULL, 'admin', datetime('now'));

-- 6. Seed 4 new Block Tests (Antropologi Bab 2 & 3, PKN Bab 3 & 4) — locked by default (is_open = 0)
INSERT OR IGNORE INTO assignments (id, slug, subject_id, sphere, title, subtitle, estimated_minutes, total_points, is_open, teacher_note, order_num, updated_at, requires_token, access_token) VALUES
('22222222-2222-4222-8222-222222222201', 'blok-tes-antropologi-bab2', 'antropologi', 'ant-bab2', 'Blok Tes Antropologi Bab 2: Diferensiasi Sosial', 'Hakikat penggolongan horizontal, ras, suku, klan (Moi/Biak/Minang), agama, profesi, dan gender.', 45, 100, 0, 'Belum dibuka oleh Guru. Token diberikan saat jadwal ujian.', 5, datetime('now'), 1, 'ANT2X9'),
('22222222-2222-4222-8222-222222222202', 'blok-tes-antropologi-bab3', 'antropologi', 'ant-bab3', 'Blok Tes Antropologi Bab 3: Stratifikasi Sosial', '4 dasar pelapisan, sifat tertutup/terbuka/campuran, mobilitas sosial, dan klasifikasi ekonomi-politik.', 45, 100, 0, 'Belum dibuka oleh Guru. Token diberikan saat jadwal ujian.', 6, datetime('now'), 1, 'ANT3K4'),
('33333333-3333-4333-8333-333333333301', 'blok-tes-pkn-bab3', 'pkn', 'pkn-bab3', 'Blok Tes PKN Bab 3: Bhinneka Tunggal Ika', 'Makna semboyan, harmonisasi keberagaman, gotong royong, dan ekonomi asas kekeluargaan.', 45, 100, 0, 'Belum dibuka oleh Guru. Token diberikan saat jadwal ujian.', 7, datetime('now'), 1, 'PKN3M7'),
('33333333-3333-4333-8333-333333333302', 'blok-tes-pkn-bab4', 'pkn', 'pkn-bab4', 'Blok Tes PKN Bab 4: NKRI & Bela Negara', 'Hak dan kewajiban warga negara, asas kewarganegaraan, Pasal 27–30 UUD 1945, dan bela negara.', 45, 100, 0, 'Belum dibuka oleh Guru. Token diberikan saat jadwal ujian.', 8, datetime('now'), 1, 'PKN4P2');

-- Seed 5-option MC, True/False, Matching, Short Analysis, and Essay questions for the 4 new Block Tests
INSERT OR IGNORE INTO assignment_questions (id, assignment_id, order_num, question_type, prompt, context_data, options_json, points) VALUES
-- Antropologi Bab 2
('42222222-0001-4000-8000-000000000001', '22222222-2222-4222-8222-222222222201', 1, 'multiple_choice', 'Penggolongan anggota masyarakat secara horizontal atau sejajar tanpa membedakan derajat lebih tinggi atau rendah disebut...', NULL, '["Stratifikasi sosial","Diferensiasi sosial","Mobilitas vertikal","Asimilasi budaya","Eksklusi sosial"]', 20),
('42222222-0001-4000-8000-000000000002', '22222222-2222-4222-8222-222222222201', 2, 'multiple_choice', 'Masyarakat Suku Moi di Sorong dan Suku Biak di Papua menarik garis keturunan dari pihak ayah. Sistem kekerabatan ini disebut...', NULL, '["Matrilineal","Parental","Bilateral","Patrilineal","Ambilineal"]', 20),
('42222222-0001-4000-8000-000000000003', '22222222-2222-4222-8222-222222222201', 3, 'true_false', 'Seluruh manusia modern (Homo sapiens) berbagi sekitar 99,9% DNA identik sehingga ras tidak memiliki dasar biologis untuk menyusun hierarki keunggulan.', 'Pernyataan AAA & AABA.', '["Benar","Salah"]', 15),
('42222222-0001-4000-8000-000000000004', '22222222-2222-4222-8222-222222222201', 4, 'matching', 'Pasangkan kelompok masyarakat adat berikut dengan sistem kekerabatannya:', NULL, '["Minangkabau=Matrilineal","Batak & Moi=Patrilineal","Jawa & Sunda=Parental/Bilateral"]', 20),
('42222222-0001-4000-8000-000000000005', '22222222-2222-4222-8222-222222222201', 5, 'short_analysis', 'Berdasarkan data IKUB 2025, skor Toleransi (88,82) tinggi tetapi Kebersamaan (65,49) lebih rendah. Jelaskan satu langkah nyata di sekolah untuk meningkatkan kebersamaan lintas suku dan agama!', NULL, NULL, 25),

-- Antropologi Bab 3
('42222222-0002-4000-8000-000000000001', '22222222-2222-4222-8222-222222222202', 1, 'multiple_choice', 'Berikut yang TIDAK termasuk empat dasar utama pembentukan stratifikasi sosial adalah...', NULL, '["Kekayaan","Kekuasaan","Kehormatan","Ilmu pengetahuan","Warna kulit"]', 20),
('42222222-0002-4000-8000-000000000002', '22222222-2222-4222-8222-222222222202', 2, 'multiple_choice', 'Seorang anak nelayan berhasil meraih beasiswa kedokteran lalu menjadi dokter spesialis. Contoh ini merupakan mobilitas sosial...', NULL, '["Horizontal","Vertikal turun (social sinking)","Vertikal naik (social climbing)","Antargenerasi turun","Geografis"]', 20),
('42222222-0002-4000-8000-000000000003', '22222222-2222-4222-8222-222222222202', 3, 'true_false', 'Stratifikasi sosial yang sengaja disusun terlihat pada struktur jabatan birokrasi dan kepangkatan TNI/Polri.', NULL, '["Benar","Salah"]', 15),
('42222222-0002-4000-8000-000000000004', '22222222-2222-4222-8222-222222222202', 4, 'matching', 'Pasangkan sifat stratifikasi sosial dengan ciri utamanya:', NULL, '["Tertutup=Kedudukan diwariskan sejak lahir & sulit berubah","Terbuka=Berpindah lewat prestasi & pendidikan","Campuran=Kombinasi unsur keturunan & usaha"]', 20),
('42222222-0002-4000-8000-000000000005', '22222222-2222-4222-8222-222222222202', 5, 'essay', 'Uraikan dua hambatan mobilitas sosial yang sering dialami keluarga prasejahtera di daerah dan usulkan satu solusi inklusif untuk mengatasinya!', NULL, NULL, 25),

-- PKN Bab 3
('43333333-0001-4000-8000-000000000001', '33333333-3333-4333-8333-333333333301', 1, 'multiple_choice', 'Semboyan Bhinneka Tunggal Ika diambil dari kitab karangan Mpu Tantular pada masa Kerajaan Majapahit, yaitu Kitab...', NULL, '["Negarakertagama","Pararaton","Sutasoma","Arjunawiwaha","Bharatayuddha"]', 20),
('43333333-0001-4000-8000-000000000002', '33333333-3333-4333-8333-333333333301', 2, 'multiple_choice', 'Ketentuan yang menyatakan bahwa semboyan Bhinneka Tunggal Ika menggambarkan persatuan dan kesatuan bangsa tercantum dalam...', NULL, '["UU No. 24 Tahun 2009","UU No. 31 Tahun 2009","UU No. 3 Tahun 2002","UU No. 12 Tahun 2006","UU No. 40 Tahun 2008"]', 20),
('43333333-0001-4000-8000-000000000003', '33333333-3333-4333-8333-333333333301', 3, 'true_false', 'Koperasi menurut Mohammad Hatta adalah usaha bersama berdasarkan asas kekeluargaan dan tolong-menolong.', NULL, '["Benar","Salah"]', 15),
('43333333-0001-4000-8000-000000000004', '33333333-3333-4333-8333-333333333301', 4, 'matching', 'Pasangkan tradisi gotong royong khas daerah dengan wilayah asalnya:', NULL, '["Subak=Bali","Mapalus=Minahasa (Sulawesi Utara)","Sambatan=Jawa"]', 20),
('43333333-0001-4000-8000-000000000005', '33333333-3333-4333-8333-333333333301', 5, 'short_analysis', 'Jelaskan perbedaan mendasar antara kerja sama biasa dengan gotong royong, serta berikan satu contoh penerapan gotong royong di lingkungan sekolah!', NULL, NULL, 25),

-- PKN Bab 4
('43333333-0002-4000-8000-000000000001', '33333333-3333-4333-8333-333333333302', 1, 'multiple_choice', 'Pasal UUD NRI Tahun 1945 yang menegaskan persamaan kedudukan warga negara di dalam hukum dan pemerintahan adalah...', NULL, '["Pasal 27 Ayat (1)","Pasal 28A","Pasal 29 Ayat (2)","Pasal 31 Ayat (1)","Pasal 33 Ayat (1)"]', 20),
('43333333-0002-4000-8000-000000000002', '33333333-3333-4333-8333-333333333302', 2, 'multiple_choice', 'Seorang anak lahir di negara berasas ius sanguinis dari orang tua berkewarganegaraan ius soli sehingga tidak diakui negara mana pun. Status ini disebut...', NULL, '["Bipatride","Apatride","Naturalisasi","Multipatride","Domisili tetap"]', 20),
('43333333-0002-4000-8000-000000000003', '33333333-3333-4333-8333-333333333302', 3, 'true_false', 'Mengikuti pembelajaran Pendidikan Pancasila, Pramuka, dan LDKS termasuk wujud pengabdian bela negara bagi peserta didik.', NULL, '["Benar","Salah"]', 15),
('43333333-0002-4000-8000-000000000004', '33333333-3333-4333-8333-333333333302', 4, 'matching', 'Pasangkan pasal UUD 1945 dengan pokok pengaturannya:', NULL, '["Pasal 27 Ayat (3)=Hak dan kewajiban bela negara","Pasal 28=Kebebasan berserikat, berkumpul, berpendapat","Pasal 30=Pertahanan dan keamanan negara"]', 20),
('43333333-0002-4000-8000-000000000005', '33333333-3333-4333-8333-333333333302', 5, 'essay', 'Mengapa keseimbangan antara hak dan kewajiban sebagai warga sekolah, masyarakat, dan negara sangat penting untuk menjaga keutuhan NKRI? Jelaskan disertai contoh nyata!', NULL, NULL, 25);

INSERT OR IGNORE INTO assignment_answer_keys (question_id, correct_index, model_answer) VALUES
('42222222-0001-4000-8000-000000000001', 1, NULL),
('42222222-0001-4000-8000-000000000002', 3, NULL),
('42222222-0001-4000-8000-000000000003', 0, NULL),
('42222222-0001-4000-8000-000000000004', NULL, 'Minangkabau=Matrilineal; Batak & Moi=Patrilineal; Jawa & Sunda=Parental/Bilateral'),
('42222222-0001-4000-8000-000000000005', NULL, 'Kegiatan kolaboratif lintas suku/agama seperti kerja bakti bersama, pentas budaya Nusantara, dan diskusi kelompok heterogen.'),

('42222222-0002-4000-8000-000000000001', 4, NULL),
('42222222-0002-4000-8000-000000000002', 2, NULL),
('42222222-0002-4000-8000-000000000003', 0, NULL),
('42222222-0002-4000-8000-000000000004', NULL, 'Tertutup=Kedudukan diwariskan sejak lahir & sulit berubah; Terbuka=Berpindah lewat prestasi & pendidikan; Campuran=Kombinasi unsur keturunan & usaha'),
('42222222-0002-4000-8000-000000000005', NULL, 'Hambatan: biaya pendidikan, diskriminasi, keterbatasan jaringan. Solusi: beasiswa berbasis kebutuhan, pendampingan belajar, akses layanan setara.'),

('43333333-0001-4000-8000-000000000001', 2, NULL),
('43333333-0001-4000-8000-000000000002', 0, NULL),
('43333333-0001-4000-8000-000000000003', 0, NULL),
('43333333-0001-4000-8000-000000000004', NULL, 'Subak=Bali; Mapalus=Minahasa (Sulawesi Utara); Sambatan=Jawa'),
('43333333-0001-4000-8000-000000000005', NULL, 'Gotong royong menekankan kerelaan, keikhlasan, dan tanpa pamrih; contoh di sekolah: piket kelas dan bakti sosial.'),

('43333333-0002-4000-8000-000000000001', 0, NULL),
('43333333-0002-4000-8000-000000000002', 1, NULL),
('43333333-0002-4000-8000-000000000003', 0, NULL),
('43333333-0002-4000-8000-000000000004', NULL, 'Pasal 27 Ayat (3)=Hak dan kewajiban bela negara; Pasal 28=Kebebasan berserikat, berkumpul, berpendapat; Pasal 30=Pertahanan dan keamanan negara'),
('43333333-0002-4000-8000-000000000005', NULL, 'Hak pribadi dijalankan tanpa merugikan orang lain; kewajiban dijalankan demi memenuhi hak bersama sehingga tercipta ketertiban dan persatuan NKRI.');
