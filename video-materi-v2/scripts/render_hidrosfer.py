"""Render Video 3 v2 — Bab 6: Dinamika Hidrosfer, Perairan Darat & Maritim (Multi-Beat Synced Visuals)."""
from __future__ import annotations

from pathlib import Path
from geo_video_engine_v2 import render_chapter_video_v2

BASE = Path(__file__).resolve().parent.parent
OUT = BASE / "output"

CFG = {
    "id": "bab6_hidrosfer",
    "bab_label": "BAB 6",
    "short_name": "DINAMIKA HIDROSFER",
    "accent": (20, 184, 166),  # Ocean Teal
    "cover_image": "hidrosfer-neritik-terumbu.webp",
    "cover_title": "DINAMIKA HIDROSFER, PERAIRAN DARAT & MARITIM",
    "cover_subtitle": "Materi Lengkap Geografi Kelas 10 SMA (Fase E Kurikulum Merdeka)",
    "cover_footer": "Siklus Hidrologi · DAS, Sungai & Akuifer · Morfologi & Dinamika Laut · 3 Benteng Pesisir · UNCLOS 1982 & Ekonomi Biru",
    "scenes": [
        {
            "id": "s01_intro",
            "type": "hero_intro",
            "image": "hidrosfer-siklus-air.webp",
            "title": "Dinamika Hidrosfer, Perairan Darat & Maritim",
            "subtitle": "Dari siklus hidrologi dan Daerah Aliran Sungai hingga palung laut dalam serta kedaulatan maritim Indonesia.",
            "bullets": [
                "Distribusi air Bumi (97,5% laut vs 2,5% tawar) & Siklus Hidrologi Pendek, Sedang, Panjang",
                "Perairan darat: DAS, profil & 5 pola sungai, danau, rawa, serta air tanah freatik vs artesis",
                "Perairan laut: zona kedalaman, dinamika air laut, 3 benteng pesisir, UNCLOS 1982 & lembaga maritim",
            ],
            "tts": "Selamat datang di materi lengkap Geografi Kelas sepuluh SMA Fase E: Bab enam, Dinamika Hidrosfer, Perairan Darat, dan Maritim. Di video ini kita akan menelusuri perjalanan abadi air di planet Bumi: mulai dari siklus hidrologi, sistem sungai, danau, rawa, dan air tanah, hingga morfologi dasar laut dari terumbu karang sampai palung terdalam, dinamika arus laut, konservasi pesisir, serta hukum batas maritim Indonesia menurut UNCLOS seribu sembilan ratus delapan puluh dua.",
            "display": "Bab 6 Geografi Kelas 10 SMA: Dinamika Hidrosfer — Siklus Air, Perairan Darat (DAS & Akuifer), Morfologi Laut, UNCLOS 1982 & Ekonomi Biru.",
            "pauseAfter": 0.45,
        },
        {
            "id": "s02_siklus_air",
            "type": "synced_beats",
            "badge": "E.6.1 · SIKLUS HIDROLOGI",
            "title": "Distribusi Air & 3 Lintasan Siklus Hidrologi",
            "subtitle": "Volume air Bumi konstan — didaur ulang energi Matahari & gravitasi",
            "bullets": [
                "97,5% air laut asin; hanya 2,5% tawar (<1% permukaan siap pakai).",
                "Tahapan: Evaporasi, Transpirasi, Kondensasi, Adveksi, Presipitasi, Runoff & Infiltrasi.",
                "Siklus Pendek: Menguap di laut → kondensasi → hujan langsung di laut.",
                "Sedang (lewat sungai) & Panjang (salju/gletser Puncak Jaya Papua).",
            ],
            "formula": "Evaporasi + Transpirasi → Kondensasi → Adveksi → Presipitasi → Runoff / Infiltrasi",
            "beats": [
                {"w": 1.1, "kind": "diagram", "src": "water_dist", "tag": "Distribusi Air Dunia", "bullet_idx": 0, "note": "Hampir seluruh air Bumi (97,5%) asin; kurang dari 1% mudah diakses manusia."},
                {"w": 1.0, "kind": "photo", "src": "hidrosfer-siklus-air.webp", "tag": "Proses Penguapan & Awan", "bullet_idx": 1, "cue": ["Untungnya energi Matahari", "Siklus Hidrologi"], "note": "Energi Matahari menguapkan air laut menjadi awan hujan yang bergerak ke daratan.", "callouts": [(48, 34, "Kondensasi Awan")]},
                {"w": 1.5, "kind": "diagram", "src": "hydrologic_3_cycles", "tag": "3 Lintasan Siklus Air", "bullet_idx": 2, "cue": ["Ada tiga lintasannya", "Siklus Pendek"], "note": "Beda tegas Siklus Pendek (laut→laut), Sedang (darat→sungai), dan Panjang (gletser)."},
            ],
            "tts": "Tahukah kamu bahwa sembilan puluh tujuh koma lima persen air di Bumi adalah air laut yang asin? Hanya dua koma lima persen berupa air tawar, dan kurang dari satu persen yang mudah diakses manusia di sungai dan danau. Untungnya, energi Matahari dan gravitasi menggerakkan Siklus Hidrologi secara abadi melalui tahapan evaporasi, transpirasi tumbuhan, kondensasi membentuk awan, adveksi oleh angin, presipitasi atau hujan, limpasan permukaan atau runoff, serta infiltrasi dan perkolasi ke dalam tanah. Ada tiga lintasannya: Siklus Pendek saat hujan langsung jatuh kembali ke laut, Siklus Sedang saat awan terbawa ke daratan menurunkan hujan lalu mengalir lewat sungai, dan Siklus Panjang yang membentuk salju atau gletser di pegunungan tinggi seperti Puncak Jaya Papua sebelum mencair kembali ke laut.",
            "display": "97,5% Air Laut vs 2,5% Tawar (<1% siap pakai). Siklus Hidrologi: Pendek (laut→laut), Sedang (laut→darat→sungai), Panjang (salju/gletser).",
            "pauseAfter": 0.40,
        },
        {
            "id": "s03_das_sungai",
            "type": "synced_beats",
            "badge": "E.6.2 · PERAIRAN DARAT 1",
            "title": "DAS, Profil Sungai & 5 Pola Aliran Sungai",
            "subtitle": "Satu kesatuan ekosistem dari hulu pegunungan hingga muara laut",
            "bullets": [
                "Profil Hulu: Lereng curam, arus deras, lembah V & erosi vertikal.",
                "Hilir: Arus lambat, Meander, Oxbow Lake (tapal kuda) & Delta muara.",
                "5 Pola Aliran: Dendritik, Radial, Trellis, Rektangular & Anular.",
            ],
            "indonesia": "Kesehatan DAS (seperti DAS Remu Sorong & Ciliwung) sangat bergantung pada kelestarian hutan hulu.",
            "beats": [
                {"w": 1.1, "kind": "diagram", "src": "river_profile", "tag": "Profil Hulu – Tengah – Hilir", "bullet_idx": 0, "note": "Perubahan bentuk lembah dari huruf V curam di hulu hingga Meander & Delta di hilir."},
                {"w": 1.0, "kind": "photo", "src": "hidrosfer-das-sungai.webp", "tag": "Sungai Meander & DAS", "bullet_idx": 1, "cue": ["dan di hilir", "Meander"], "note": "Kelokan berbentuk huruf S (Meander) terbentuk di dataran banjir hilir berarus lambat.", "callouts": [(50, 44, "Kelokan Meander")]},
                {"w": 0.9, "kind": "photo", "src": "gen:lit_river_delta_dunes.jpg", "tag": "Delta Muara Sungai", "bullet_idx": 1, "cue": ["serta endapan Delta", "Delta di muara"], "note": "Endapan sedimen sungai saat bertemu air laut membentuk dataran Delta bercabang.", "callouts": [(50, 50, "Delta Fluvial")]},
                {"w": 1.5, "kind": "diagram", "src": "river_5_patterns", "tag": "5 Pola Aliran Sungai", "bullet_idx": 2, "cue": ["Bentuk jaringan sungai", "lima pola aliran"], "note": "Skema visual Dendritik, Radial, Trellis, Rektangular & Anular sesuai geologi."},
            ],
            "tts": "Di daratan, air hujan ditampung oleh Daerah Aliran Sungai atau DAS. Profil sungai berubah tegas dari hulu ke hilir: di hulu lerengnya curam, arus deras, lembah berbentuk huruf V dengan erosi vertikal; di tengah lembah melebar oleh erosi lateral; dan di hilir arusnya lambat membentuk kelokan S bernama Meander, danau tapal kuda atau oxbow lake, serta endapan Delta di muara. Bentuk jaringan sungai juga mengikuti struktur geologinya melalui lima pola aliran: Dendritik seperti ranting pohon di dataran rendah, Radial sentrifugal menjauhi puncak gunung api atau sentripetal menuju danau, Trellis seperti tulang daun di pegunungan lipatan, Rektangular berbelok siku-siku mengikuti jalur patahan, serta Anular melingkar di sekitar kubah batuan.",
            "display": "DAS & Profil Sungai (Hulu Lembah V → Hilir Meander, Oxbow Lake, Delta) + 5 Pola Aliran (Dendritik, Radial, Trellis, Rektangular, Anular).",
            "pauseAfter": 0.40,
        },
        {
            "id": "s04_danau_akuifer",
            "type": "synced_beats",
            "badge": "E.6.2–E.6.3 · PERAIRAN DARAT 2",
            "title": "Danau, Rawa & Air Tanah (Freatik vs Artesis)",
            "subtitle": "Cadangan air tawar bawah tanah & pencegahan intrusi air laut",
            "bullets": [
                "Jenis Danau: Tektonik (Sentani, Poso), Vulkanik (Kelimutu), Toba & Karst.",
                "Rawa: Lahan basah 'spons alami' penampung banjir & penyaring limbah.",
                "Air Tanah Freatik (dangkal) vs Artesis (tertekan 2 lapisan kedap air).",
                "Atasi Intrusi Air Laut dengan biopori, sumur resapan & panen air hujan.",
            ],
            "indonesia": "Karst Gunung Sewu, Maros, dan Papua Barat Daya menyimpan sungai bawah tanah jernih.",
            "beats": [
                {"w": 1.3, "kind": "photo", "src": "hidrosfer-akuifer-karst.webp", "tag": "Karst, Danau & Akuifer", "bullet_idx": 0, "note": "Batuan kapur berpori membentuk gua karst serta menampung cadangan air bawah tanah.", "callouts": [(48, 62, "Sungai Bawah Tanah")]},
                {"w": 1.8, "kind": "diagram", "src": "aquifer_freatik_artesis", "tag": "Freatik vs Artesis & Biopori", "bullet_idx": 2, "cue": ["Bedakan dua jenisnya", "Air tanah Freatik"], "note": "Perbedaan kedalaman & tekanan akuifer serta solusi mencegah intrusi air laut."},
            ],
            "tts": "Selain sungai, perairan darat mencakup Danau, Rawa, dan Air Tanah. Berdasarkan terbentuknya, ada danau tektonik seperti Sentani dan Poso, vulkanik seperti Kelimutu, tekto-vulkanik seperti Danau Toba, danau karst, glasial, serta waduk buatan. Sementara Rawa berperan vital sebagai spons alami penampung banjir. Di bawah permukaan, air hujan yang meresap tersimpan dalam lapisan batuan berpori bernama Akuifer. Bedakan dua jenisnya: Air tanah Freatik terletak dangkal di atas lapisan kedap air pertama, cepat terisi hujan namun mudah tercemar; sedangkan Air tanah Artesis terperangkap di antara dua lapisan kedap air sehingga bertekanan tinggi dan lebih bersih, meski pengisiannya lama. Di daerah pesisir, penyedotan air tanah berlebihan memicu Intrusi Air Laut yang membuat sumur menjadi asin — solusinya adalah lubang resapan biopori, sumur resapan, dan memanen air hujan.",
            "display": "Danau (Tektonik, Vulkanik, Toba, Karst) · Rawa (Natural Sponge) · Air Tanah Freatik (dangkal) vs Artesis (tertekan) · Biopori cegah Intrusi Air Laut.",
            "pauseAfter": 0.40,
        },
        {
            "id": "s05_morfologi_laut",
            "type": "synced_beats",
            "badge": "E.6.2 · OSEANOGRAFI",
            "title": "Klasifikasi & Morfologi Dasar Laut",
            "subtitle": "Dari paparan benua dangkal (0 m) hingga palung hadal (>10.000 m)",
            "bullets": [
                "Transgresi (dangkal: Laut Jawa, Arafuru) vs Ingresi (dalam: Banda, Sulawesi).",
                "Litoral (pasang-surut) & Neritik (0–200 m, fotik terkaya terumbu & ikan).",
                "Batial (200–2.000 m): Lokasi Lapisan Termoklin (suhu anjlok drastis).",
                "Abisal & Hadal (>2.000 m): Gelap, dingin, tekanan >200–1.000 atm.",
            ],
            "formula": "Tekanan Air Laut naik +1 atm tiap 10 m  |  Palung Jawa & Weber RI ~ 7.440 m",
            "beats": [
                {"w": 1.2, "kind": "diagram", "src": "ocean_transgresi_ingresi", "tag": "Transgresi vs Ingresi", "bullet_idx": 0, "note": "Laut dangkal bekas paparan benua vs laut dalam akibat patahan tektonik."},
                {"w": 1.1, "kind": "diagram", "src": "ocean_bathymetry", "tag": "4 Zona Kedalaman Laut", "bullet_idx": 1, "cue": ["Berdasarkan kedalamannya", "empat zona utama"], "note": "Profil Litoral, Neritik (200 m), Batial/Termoklin, Punggung Samudra & Palung."},
                {"w": 0.9, "kind": "photo", "src": "hidrosfer-batial.webp", "tag": "Zona Batial (Termoklin)", "bullet_idx": 2, "cue": ["Zona Batial", "Batial"], "note": "Zona senja remang-remang (200–2.000 m) tempat suhu turun cepat menuju 4 °C.", "callouts": [(50, 46, "Lapisan Termoklin")]},
                {"w": 1.1, "kind": "photo", "src": "hidrosfer-palung-abisal.webp", "tag": "Zona Abisal & Palung Hadal", "bullet_idx": 3, "cue": ["serta Zona Abisal", "Zona Abisal"], "note": "Gelap total & tekanan ekstrem — contoh Palung Jawa dan Palung Weber ~7.440 m.", "callouts": [(50, 60, "Palung >7.400 m")]},
            ],
            "tts": "Sekarang kita menyelam ke perairan laut! Berdasarkan terjadinya, laut dangkal di Indonesia seperti Laut Jawa dan Laut Arafuru disebut Laut Transgresi karena terbentuk saat es zaman purba mencair menggenangi paparan benua. Sedangkan laut dalam seperti Laut Banda dan Sulawesi disebut Laut Ingresi akibat patahan tektonik. Berdasarkan kedalamannya, ada empat zona utama: Zona Litoral di batas pasang-surut; Zona Neritik dari nol hingga dua ratus meter di atas paparan benua yang masih ditembus sinar matahari sehingga kaya terumbu karang dan ikan; Zona Batial dari dua ratus hingga dua ribu meter di lereng benua, lokasi Lapisan Termoklin tempat suhu anjlok drastis; serta Zona Abisal dan Palung Hadal di atas dua ribu meter yang gelap gulita, dingin mendekati nol derajat, dan bertekanan hingga seribu atmosfer seperti Palung Jawa dan Palung Weber sedalam tujuh ribu empat ratus meter.",
            "display": "Laut Transgresi (Jawa/Arafuru) vs Ingresi (Banda/Sulawesi). 4 Zona Kedalaman: Litoral → Neritik (0–200 m) → Batial/Termoklin → Abisal/Palung (>2.000 m).",
            "pauseAfter": 0.40,
        },
        {
            "id": "s06_neritik_pesisir",
            "type": "synced_beats",
            "badge": "E.6.3–E.6.4 · EKOSISTEM PESISIR",
            "title": "Zona Neritik & 3 Benteng Ekosistem Pesisir",
            "subtitle": "Efek domino Mangrove, Padang Lamun & Terumbu Karang",
            "bullets": [
                "3 Benteng Pesisir (Blue Carbon): Mangrove, Padang Lamun & Terumbu Karang.",
                "Efek Domino: Mangrove hilang → lumpur lolos → Lamun tertimbun → Karang mati.",
                ">80% polutan laut dari darat: Mikroplastik (<5 mm) & Eutrofikasi alga.",
            ],
            "indonesia": "Raja Ampat (Papua Barat Daya) berada di jantung Segitiga Terumbu Karang Dunia sebagai model Ekonomi Biru.",
            "beats": [
                {"w": 1.1, "kind": "photo", "src": "hidrosfer-neritik-terumbu.webp", "tag": "Terumbu Karang (Zona Fotik)", "bullet_idx": 0, "note": "Rumah bagi ~25% seluruh keanekaragaman hayati laut di perairan jernih Raja Ampat.", "callouts": [(48, 52, "Zona Neritik Terang")]},
                {"w": 1.3, "kind": "diagram", "src": "coastal_domino", "tag": "Efek Domino 3 Benteng", "bullet_idx": 1, "cue": ["Ketiganya punya efek domino", "efek domino"], "note": "Satu ekosistem rusak di darat langsung menjatuhkan ekosistem lain hingga terumbu karang."},
                {"w": 1.2, "kind": "diagram", "src": "marine_pollution", "tag": "Polusi Laut & Solusi 3R", "bullet_idx": 2, "cue": ["Ingat juga lebih dari", "polutan laut"], "note": "Waspadai mikroplastik, eutrofikasi limbah pupuk/detergen & tumpahan minyak."},
            ],
            "tts": "Di Zona Neritik yang terang sinar matahari, berdiri Tiga Benteng Pesisir yang saling bergantung: Hutan Mangrove di garis pantai, Padang Lamun di perairan dangkal, dan Terumbu Karang di depannya. Ketiganya punya efek domino yang sangat sensitif: jika hutan mangrove ditebang, lumpur dari daratan lolos tak tersaring, menimbun padang lamun, lalu mengeruhkan air laut sehingga terumbu karang gagal berfotosintesis dan mati. Ingat juga, lebih dari delapan puluh persen polutan laut berasal dari daratan — terutama mikroplastik yang masuk ke rantai makanan serta limbah detergen dan pupuk pemicu Eutrofikasi atau ledakan alga yang menghabiskan oksigen laut. Karena itu kita menerapkan Ekonomi Biru dan kebiasaan tiga R dari rumah untuk menjaga laut seperti Raja Ampat.",
            "display": "Efek Domino 3 Benteng Pesisir: Mangrove → Padang Lamun → Terumbu Karang (Blue Carbon). Waspadai Mikroplastik & Eutrofikasi (>80% polutan dari darat).",
            "pauseAfter": 0.40,
        },
        {
            "id": "s07_dinamika_laut",
            "type": "synced_beats",
            "badge": "E.6.2 · DINAMIKA LAUT",
            "title": "Salinitas, Arlindo, Upwelling, Pasut & Black Smoker",
            "subtitle": "Sirkulasi massa air laut dalam hingga kehidupan tanpa matahari",
            "bullets": [
                "Salinitas rata-rata 35‰ (tinggi saat penguapan kuat; rendah di muara sungai).",
                "Arlindo mengalir dari Pasifik ke Hindia; Upwelling angkat nutrien ikan tuna.",
                "Pasang Purnama (Spring, segaris) vs Pasang Perbani (Neap, sudut 90°).",
                "Black Smoker (>350 °C) menopang ekosistem Kemosintesis tanpa cahaya matahari.",
            ],
            "indonesia": "Pertemuan Arlindo & upwelling menjadikan laut Maluku–Papua salah satu fishing ground tuna terkaya di dunia.",
            "beats": [
                {"w": 1.4, "kind": "diagram", "src": "salinity_arlindo_upwelling", "tag": "Salinitas, Arlindo & Upwelling", "bullet_idx": 0, "note": "Salinitas 35‰, Arus Lintas Indonesia (Pasifik→Hindia) & Upwelling kaya ikan tuna."},
                {"w": 1.2, "kind": "diagram", "src": "tides_spring_neap", "tag": "Pasang Purnama vs Perbani", "bullet_idx": 2, "cue": ["Gravitasi Bulan", "Pasang Purnama"], "note": "Konfigurasi Bumi–Bulan–Matahari menentukan tinggi pasang surut air laut."},
                {"w": 1.2, "kind": "photo", "src": "hidrosfer-hidrotermal.webp", "tag": "Black Smoker (Kemosintesis)", "bullet_idx": 3, "cue": ["Bahkan di kedalaman", "Ventilasi Hidrotermal", "Black Smoker"], "note": "Cerobong mineral dasar laut (>350 °C) yang menghidupi biota tanpa sinar matahari!", "callouts": [(50, 32, "Semburan >350 °C"), (48, 66, "Kemosintesis")]},
            ],
            "tts": "Air laut tidak pernah diam. Kadar garam atau Salinitas rata-rata laut dunia adalah tiga puluh lima permil — lebih tinggi di wilayah berpenguapan kuat dan lebih rendah di dekat muara sungai besar. Di Indonesia mengalir Arus Lintas Indonesia atau Arlindo dari Samudra Pasifik menuju Samudra Hindia, disertai fenomena Upwelling yang mengangkat air dingin kaya nutrien ke permukaan sehingga ikan tuna dan cakalang melimpah. Gravitasi Bulan dan Matahari juga memicu Pasang Purnama atau Spring Tide saat posisi segaris, serta Pasang Perbani atau Neap Tide saat membentuk sudut sembilan puluh derajat. Bahkan di kedalaman tiga ribu meter di Punggung Tengah Samudra, terdapat cerobong Ventilasi Hidrotermal atau Black Smoker bersuhu lebih dari tiga ratus lima puluh derajat yang menopang kehidupan lewat kemosintesis tanpa cahaya matahari.",
            "display": "Dinamika Laut: Salinitas 35‰ · Arlindo & Upwelling (kaya ikan) · Pasang Purnama vs Perbani · Ventilasi Hidrotermal Black Smoker (Kemosintesis).",
            "pauseAfter": 0.40,
        },
        {
            "id": "s08_unclos_lembaga",
            "type": "synced_beats",
            "badge": "E.6.4–E.6.5 · HUKUM LAUT",
            "title": "Batas Maritim UNCLOS 1982 & Lembaga Hidrologi",
            "subtitle": "Kedaulatan negara kepulauan sejak Deklarasi Djuanda 1957",
            "bullets": [
                "Laut Teritorial (12 mil): Kedaulatan penuh NKRI (air, dasar, ruang udara).",
                "Zona Tambahan (24 mil): Pengawasan bea cukai, fiskal, imigrasi, sanitasi.",
                "ZEE (200 mil): Hak berdaulat SDA hayati/nonhayati; pelayaran asing bebas.",
                "Landas Kontinen (≤350 mil), ALKI I–III & PUPR, BIG, KKP, PUSHIDROSAL.",
            ],
            "formula": "Deklarasi Djuanda (1957) → UNCLOS (1982): 12 Mil Teritorial | 24 Mil Tambahan | 200 Mil ZEE",
            "beats": [
                {"w": 1.6, "kind": "diagram", "src": "unclos_zones", "tag": "4 Zona Hukum Laut UNCLOS", "bullet_idx": 0, "note": "Perbandingan tegas kedaulatan penuh (12 mil) vs hak berdaulat SDA di ZEE (200 mil)."},
                {"w": 1.4, "kind": "diagram", "src": "alki_agencies", "tag": "ALKI I–III & Lembaga Maritim", "bullet_idx": 3, "cue": ["Alur Laut Kepulauan", "ALKI satu"], "note": "3 alur pelayaran internasional & tugas PUPR, BIG, KKP, PUSHIDROSAL TNI AL."},
            ],
            "tts": "Sebagai negara kepulauan yang diakui dunia melalui UNCLOS seribu sembilan ratus delapan puluh dua — berawal dari Deklarasi Djuanda seribu sembilan ratus lima puluh tujuh — Indonesia memiliki batas hukum maritim yang tegas. Pertama, Laut Teritorial selebar dua belas mil laut: berlaku kedaulatan penuh NKRI atas perairan, dasar laut, hingga ruang udaranya. Kedua, Zona Tambahan hingga dua puluh empat mil laut untuk pengawasan bea cukai, fiskal, imigrasi, dan sanitasi. Ketiga, Zona Ekonomi Eksklusif atau ZEE hingga dua ratus mil laut: Indonesia memiliki hak berdaulat penuh mengelola seluruh sumber daya alam hayati maupun nonhayati, sementara pelayaran dan penerbangan internasional tetap bebas melintas. Keempat, Landas Kontinen hingga maksimal tiga ratus lima puluh mil laut, plus tiga Alur Laut Kepulauan Indonesia atau ALKI satu, dua, dan tiga. Pengelolaan data air dan laut Indonesia dijalankan oleh Kementerian PUPR, BIG, KKP, serta PUSHIDROSAL TNI AL sebagai penyedia Peta Laut Indonesia.",
            "display": "UNCLOS 1982: Laut Teritorial (12 mil, kedaulatan penuh), Zona Tambahan (24 mil), ZEE (200 mil, hak berdaulat SDA), Landas Kontinen & ALKI I–III · PUPR, BIG, KKP, PUSHIDROSAL.",
            "pauseAfter": 0.45,
        },
        {
            "id": "s09_quiz",
            "type": "quiz_recap",
            "badge": "LATIHAN CEPAT BAB 6",
            "kicker": "UJI PEMAHAMAN GEOGRAFI KELAS 10 SMA",
            "question": "Berdasarkan UNCLOS 1982, perbedaan utama kewenangan Indonesia di Laut Teritorial (12 mil) dibanding ZEE (200 mil) adalah ....",
            "options": [
                "Di Laut Teritorial berlaku kedaulatan penuh (air, dasar, udara); di ZEE berlaku hak berdaulat SDA namun pelayaran/penerbangan asing bebas",
                "Di Laut Teritorial tidak boleh ada kapal Indonesia, sedangkan ZEE hanya berlaku di danau",
                "Keduanya memiliki jarak yang sama yaitu 24 mil laut dari garis pantai",
                "ZEE hanya mengatur cuaca dan tidak mencakup sumber daya perikanan",
            ],
            "correct_idx": 0,
            "explanation": "Laut Teritorial (12 mil laut) adalah wilayah kedaulatan penuh NKRI dengan hak lintas damai, sedangkan ZEE (200 mil laut) memberi hak berdaulat pengelolaan seluruh SDA hayati & nonhayati.",
            "tts": "Sebagai penutup Bab enam, mari jawab satu soal penting tentang kedaulatan maritim! Berdasarkan UNCLOS seribu sembilan ratus delapan puluh dua, perbedaan utama kewenangan Indonesia di Laut Teritorial dua belas mil dibandingkan ZEE dua ratus mil adalah: A, di Laut Teritorial berlaku kedaulatan penuh atas air, dasar laut, dan udara, sedangkan di ZEE berlaku hak berdaulat atas sumber daya alam namun pelayaran dan penerbangan internasional bebas; B, ZEE hanya di danau; C, keduanya sama-sama dua puluh empat mil; atau D, ZEE tidak mencakup perikanan? Benar sekali, jawabannya A! Selamat, kamu telah menuntaskan seluruh rangkaian tiga bab utama Geografi Kelas sepuluh SMA: Litosfer, Atmosfer, dan Hidrosfer. Sampai jumpa di materi berikutnya!",
            "display": "Soal Cepat Bab 6: Laut Teritorial (12 mil) = kedaulatan penuh NKRI; ZEE (200 mil) = hak berdaulat pengelolaan SDA (Jawaban A)!",
            "pauseAfter": 0.60,
        },
    ],
}

if __name__ == "__main__":
    render_chapter_video_v2(
        CFG,
        OUT / "3 - Bab 6 Dinamika Hidrosfer (Geografi Kelas 10 SMA).mp4",
        OUT / "3 - Bab 6 Dinamika Hidrosfer - Cover.png",
        BASE / "work" / "hidrosfer",
    )
