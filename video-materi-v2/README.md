# Video Pembelajaran Geografi Kelas 10 SMA — Edisi v2 (Multi-Beat Synced Visuals)

Folder ini berisi hasil render **v2** (1280×720 HD, 24 fps, H.264/AAC, audio `-14,0 LUFS`, subtitle per kata) untuk tiga bab utama Geografi Kelas 10 SMA (Fase E Kurikulum Merdeka), lengkap dengan skrip generator, 37 diagram ilmiah presisi, dan 7 ilustrasi buku teks 3D khusus.

> Folder ini terpisah dari source code aplikasi web (`src/`, `public/`) agar tidak mengganggu build Vite/Vercel.

## Daftar Video (`output/`)

| No | Bab & Judul | Durasi | Visual Beat | Ukuran |
| :--- | :--- | :---: | :---: | :---: |
| 1 | `1 - Bab 4 Dinamika Litosfer (Geografi Kelas 10 SMA).mp4` | 07:00 | 27 beat | ~28,0 MB |
| 2 | `2 - Bab 5 Dinamika Atmosfer (Geografi Kelas 10 SMA).mp4` | 06:45 | 23 beat | ~19,5 MB |
| 3 | `3 - Bab 6 Dinamika Hidrosfer (Geografi Kelas 10 SMA).mp4` | 06:28 | 20 beat | ~20,7 MB |

Setiap video juga dilengkapi file cover HD (`- Cover.png`).

## Struktur Folder

- `output/` — 3 video MP4 final v2 + 3 gambar Cover PNG HD.
- `assets_gen/` — 7 ilustrasi buku teks 3D khusus (subduksi Sial–Sima, lipatan & patahan, penampang intrusi gunung api, delta sungai, terasering Indonesia, hujan orografis, dan perisai ozon UV).
- `scripts/` — Kode sumber generator Python (`geo_video_engine_v2.py`, `geo_video_engine.py`, `geo_diagrams.py`, `render_litosfer.py`, `render_atmosfer.py`, `render_hidrosfer.py`).

## Fitur v2
- Pergantian visual otomatis tersinkronisasi per konsep narasi (**70 beat visual** lintas 3 bab) dengan transisi *cross-fade* 0,30 detik.
- Indikator progres beat (`VISUAL x/y`) dan ringkasan 1 baris di bawah panggung visual.
- Sorotan kotak emas otomatis pada poin materi yang sedang dibacakan.
- 37 diagram ilmiah berlabel bahasa Indonesia + 20 foto asli dari `public/assets/real/`.
