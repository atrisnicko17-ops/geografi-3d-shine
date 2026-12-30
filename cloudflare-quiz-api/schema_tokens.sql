-- Atlas Geosfer 3D — Upgrade assignments table for Per-Sphere Block Tests & Student Access Tokens

ALTER TABLE assignments ADD COLUMN requires_token INTEGER NOT NULL DEFAULT 1;
ALTER TABLE assignments ADD COLUMN access_token TEXT;

-- Rename the 4 assignments cleanly into per-sphere Block Tests and assign initial 6-char tokens
UPDATE assignments SET
  title = 'Blok Tes Litosfer (Bab 4)',
  subtitle = 'Evaluasi struktur Bumi, siklus batuan, tektonisme, vulkanisme, gempa bumi, dan konservasi tanah.',
  requires_token = 1,
  access_token = 'LIT10A'
WHERE slug = 'misi-ekspedisi-litosfer';

UPDATE assignments SET
  title = 'Blok Tes Atmosfer (Bab 5)',
  subtitle = 'Evaluasi 5 lapisan atmosfer, cuaca & iklim, klasifikasi Koppen/Oldeman/Junghuhn, ENSO, dan BMKG.',
  requires_token = 1,
  access_token = 'ATM10B'
WHERE slug = 'lkpd-investigasi-atmosfer';

UPDATE assignments SET
  title = 'Blok Tes Hidrosfer (Bab 6)',
  subtitle = 'Evaluasi siklus hidrologi, DAS, akuifer, morfologi & dinamika laut, serta batas UNCLOS 1982.',
  requires_token = 1,
  access_token = 'HID10C'
WHERE slug = 'jurnal-lapangan-hidrosfer';

UPDATE assignments SET
  title = 'Blok Tes Terpadu (Fase E)',
  subtitle = 'Evaluasi akhir terpadu lintas Bab 4 Litosfer, Bab 5 Atmosfer, dan Bab 6 Hidrosfer.',
  requires_token = 1,
  access_token = 'GEO10E'
WHERE slug = 'block-test-geosfer-fase-e';
