import type { SphereCurriculumModule } from '../types/geosfer';

export const HIDROSFER_MODULE: SphereCurriculumModule = {
  id: 'hidrosfer',
  babLabel: 'Bab 6 · Geografi Fase E',
  title: 'Dinamika Hidrosfer, Perairan Darat & Maritim',
  heroTagline:
    'Menelusuri perjalanan abadi siklus air dari pegunungan, DAS, dan akuifer bawah tanah hingga zona neritik, ventilasi hidrotermal, palung abisal, serta kedaulatan maritim Indonesia.',
  accentHex: '#14B8A6',
  learningObjectives: [
    'E.6.1 Menjelaskan tahapan siklus hidrologi (evaporasi, transpirasi, kondensasi, adveksi, presipitasi, runoff, infiltrasi, perkolasi) serta perbedaan siklus pendek, sedang, dan panjang.',
    'E.6.2 Menguraikan jenis dan karakteristik perairan darat (sungai/DAS, danau, rawa, air tanah freatik & artesis) serta klasifikasi, dinamika, dan morfologi perairan laut.',
    'E.6.3 Menelaah perubahan kualitas dan kuantitas hidrosfer (banjir DAS, intrusi air laut, pencemaran mikroplastik, eutrofikasi) serta merancang upaya konservasi hulu–hilir.',
    'E.6.4 Menelaah potensi ekonomi biru (blue economy), konservasi tiga benteng ekosistem pesisir (mangrove, lamun, terumbu karang), dan peran lembaga data hidrologi (PUPR, BIG, KKP, PUSHIDROSAL).',
    'E.6.5 Menjelaskan pembagian batas perairan wilayah Indonesia sesuai UNCLOS 1982 (Laut Teritorial 12 mil, Zona Tambahan 24 mil, ZEE 200 mil, Landas Kontinen, dan jalur ALKI).',
  ],
  layers: [
    {
      id: 'siklus-evaporasi-kondensasi',
      sphere: 'hidrosfer',
      name: 'Evaporasi, Transpirasi & Kondensasi Awan Hujan',
      subtitle: 'Mesin Penggerak Siklus Hidrologi Antara Lautan & Pegunungan',
      rangeLabel: '0–12 km (Atmosfer–Permukaan)',
      accentColor: '#38BDF8',
      anchor3D: [-1.9, 1.85, 0.6],
      cameraFocus3D: [-3.2, 2.8, 4.0],
      cameraTarget3D: [-1.5, 1.6, 0.2],
      summary:
        'Tahap awal siklus air yang digerakkan panas Matahari: air laut menguap (evaporasi), tumbuhan melepaskan uap air (transpirasi), mengembun menjadi awan (kondensasi), terbawa angin ke daratan (adveksi), lalu jatuh sebagai presipitasi.',
      theoryDetail: [
        'Sekitar 97,5% air Bumi berada di lautan (asin) dan hanya 2,5% berupa air tawar (sebagian besar terkunci di es kutub dan air tanah dalam, menyisakan <1% air tawar permukaan yang mudah diakses). Siklus hidrologi mendaur ulang air laut menjadi air tawar daratan secara abadi.',
        'Berdasarkan lintasannya, siklus air terdiri dari Siklus Pendek (penguapan laut → kondensasi → hujan langsung di laut), Siklus Sedang (awan teradveksi ke darat → hujan daratan → kembali via sungai/air tanah), dan Siklus Panjang (uap air terbawa ke pegunungan tinggi/kutub → salju/gletser → mencair mengalir ke laut).',
        'Di wilayah pegunungan pesisir tropis, massa udara lembap yang dipaksa naik lereng gunung mengalami pendinginan cepat dan membentuk hujan orografis yang mengisi hulu sungai-sungai besar.',
      ],
      realWorldAppearance:
        'Secara kasat mata di alam nyata, proses ini terlihat jelas sebagai kabut uap tipis yang naik dari hutan tropis dan laut hangat pagi hari, lalu menggumpal menjadi awan hujan kelabu yang menempel dan menumpahkan tirai hujan di lereng pegunungan pesisir.',
      indonesiaContext:
        'Sebagai negara maritim tropis, tingginya penguapan dari Samudra Pasifik, Laut Banda, dan Selat Sele memasok curah hujan melimpah bagi hutan hujan Papua Barat Daya serta mengisi mata air pegunungan dan DAS Remu Sorong.',
      metrics: [
        { label: 'Porsi Air Laut', value: '±97,5%', note: 'Sumber utama penguapan global' },
        { label: 'Porsi Air Tawar', value: '±2,5%', note: '<1% tersedia mudah di sungai/danau' },
        { label: 'Sumber Energi', value: 'Panas Surya & Gravitasi', note: 'Menjaga volume total air konstan' },
        { label: 'Tiga Lintasan', value: 'Pendek · Sedang · Panjang', note: 'Menentukan pasokan air daratan' },
      ],
      keyProcesses: [
        'Evaporasi permukaan air & transpirasi stomata tumbuhan (evapotranspirasi).',
        'Kondensasi uap air menjadi titik air/kristal es dan adveksi awan oleh angin.',
        'Presipitasi berupa hujan air, hujan es (hail), atau salju di puncak gunung tinggi.',
      ],
      realVisual: {
        imageUrl: '/assets/real/hidrosfer-siklus-air.webp',
        fallbackGradient: 'linear-gradient(180deg, #0f172a 0%, #0284c7 48%, #065f46 100%)',
        caption: 'Penampakan nyata kondensasi kabut, awan hujan orografis, dan presipitasi di pegunungan pesisir tropis.',
        credit: 'Observatorium Geosfer · Dokumentasi Hidrometeorologi Tropis (Public Domain / CC)',
        observationGuide:
          'Amati bagaimana kabut evapotranspirasi naik dari tajuk hutan dan permukaan laut, mengumpul di lereng pegunungan menjadi awan hujan, lalu menurunkan air ke lembah hulu.',
        callouts: [
          {
            id: 'sa-c1',
            xPercent: 48,
            yPercent: 24,
            label: 'Awan Kondensasi & Adveksi',
            detail: 'Uap air laut yang terdorong angin ke daratan mendingin di lereng gunung dan berkondensasi menjadi awan hujan.',
          },
          {
            id: 'sa-c2',
            xPercent: 26,
            yPercent: 56,
            label: 'Evapotranspirasi Hutan Pegunungan',
            detail: 'Kabut tipis di atas pepohonan menunjukkan pelepasan uap air dari daun (transpirasi) dan permukaan lembap.',
          },
          {
            id: 'sa-c3',
            xPercent: 72,
            yPercent: 68,
            label: 'Presipitasi & Tangkapan Hulu',
            detail: 'Air hujan yang jatuh di lereng berhutan sebagian terintersepsi tajuk lalu meresap mengisi hulu sungai.',
          },
        ],
      },
    },
    {
      id: 'das-sungai',
      sphere: 'hidrosfer',
      name: 'Perairan Darat: Hulu–Tengah–Hilir Sungai & DAS',
      subtitle: 'Kesatuan Ekosistem Daerah Aliran Sungai dari Lembah V hingga Meander',
      rangeLabel: '0–3.000 mdpl (Daratan)',
      accentColor: '#14B8A6',
      anchor3D: [-1.5, 0.85, 1.0],
      cameraFocus3D: [-2.8, 2.0, 3.8],
      cameraTarget3D: [-1.3, 0.7, 0.5],
      summary:
        'Aliran air tawar alami dalam satu wilayah tangkapan Daerah Aliran Sungai (DAS) dari hulu berarus deras (lembah V, erosi vertikal) menuju hilir berlereng landai yang membentuk kelokan meander dan delta.',
      theoryDetail: [
        'Daerah Aliran Sungai (DAS) adalah satu kesatuan wilayah daratan yang dibatasi pemisah topografi (punggung bukit/gunung) yang berfungsi menampung, menyimpan, dan mengalirkan air hujan ke sungai utama hingga muara.',
        'Profil sungai berubah jelas dari hulu ke hilir: Bagian Hulu (lereng curam, arus deras, lembah V, dominan erosi vertikal/dasar); Bagian Tengah (lereng sedang, erosi lateral mulai melebarkan lembah); dan Bagian Hilir (lereng landai, arus lambat, terbentuk kelokan meander, danau tapal kuda/oxbow lake, dataran banjir, serta delta di muara).',
        'Kesehatan DAS bergantung pada tutupan hutan hulu dan kelancaran badan sungai hilir. Pembukaan hutan hulu menaikkan surface runoff serta lumpur erosi, sementara sampah dan penyempitan sempadan di hilir memicu banjir.',
      ],
      realWorldAppearance:
        'Dilihat secara kasat mata dari udara (foto drone/satelit), alur sungai di bagian tengah–hilir tampak seperti pita air berkelok-kelok menyerupai huruf S (meander) yang membelah dataran aluvial hijau dengan endapan gosong pasir pada sisi tikungan dalam.',
      indonesiaContext:
        'DAS Remu di Kota Sorong (Papua Barat Daya) merupakan contoh nyata keterkaitan hulu–hilir: alih fungsi lahan perbukitan hulu dan tumpukan sampah di saluran hilir memicu banjir genangan saat hujan lebat, sehingga menuntut reboisasi hulu dan saringan sampah.',
      metrics: [
        { label: 'Zona Hulu', value: 'Lembah V · Arus Deras', note: 'Dominan erosi vertikal' },
        { label: 'Zona Hilir', value: 'Meander · Delta', note: 'Dominan sedimentasi fluvial' },
        { label: 'Fungsi Rawa DAS', value: 'Natural Sponge', note: 'Kolam retensi pencegah banjir' },
        { label: 'Pengelola Data', value: 'Kementerian PUPR', note: 'Ditjen Sumber Daya Air (debit & banjir)' },
      ],
      keyProcesses: [
        'Surface runoff mengumpulkan air hujan dari punggung bukit menuju anak-anak sungai.',
        'Erosi lateral di sisi luar tikungan dan pengendapan di sisi dalam membentuk meander.',
        'Sedimentasi muara membentuk dataran delta yang subur.',
      ],
      realVisual: {
        imageUrl: '/assets/real/hidrosfer-das-sungai.webp',
        fallbackGradient: 'linear-gradient(135deg, #064e3b 0%, #0f766e 50%, #1e293b 100%)',
        caption: 'Penampakan nyata aliran sungai berkelok (meander) dan hamparan Daerah Aliran Sungai (DAS) dilihat dari udara.',
        credit: 'Observatorium Geosfer · Dokumentasi Citra Udara Sungai & DAS (Public Domain / CC)',
        observationGuide:
          'Amati kelokan berbentuk S (meander) pada aliran sungai: sisi luar tikungan tergerus oleh arus lebih cepat, sedangkan sisi dalam tikungan tampak lebih terang karena endapan pasir dan lumpur.',
        callouts: [
          {
            id: 'ds-c1',
            xPercent: 48,
            yPercent: 44,
            label: 'Kelokan Sungai (Meander)',
            detail: 'Bentuk khas sungai bagian tengah–hilir di dataran landai akibat keseimbangan erosi lateral dan pengendapan.',
          },
          {
            id: 'ds-c2',
            xPercent: 26,
            yPercent: 32,
            label: 'Vegetasi Sempadan & Tangkapan DAS',
            detail: 'Sabuk pepohonan di tepi sungai menahan erosi tebing sekaligus menjaga stabilitas debit air.',
          },
          {
            id: 'ds-c3',
            xPercent: 72,
            yPercent: 68,
            label: 'Dataran Banjir & Endapan Aluvial',
            detail: 'Lahan datar subur di sekitar sungai hasil tumpukan lumpur sedimen (tanah aluvial) yang juga berfungsi sebagai parkir air alami.',
          },
        ],
      },
    },
    {
      id: 'akuifer-air-tanah',
      sphere: 'hidrosfer',
      name: 'Infiltrasi, Air Tanah Freatik & Akuifer Artesis',
      subtitle: 'Cadangan Air Tawar Bawah Permukaan di Lapisan Batuan Permeabel',
      rangeLabel: '2–300 m Bawah Permukaan',
      accentColor: '#0D9488',
      anchor3D: [-1.7, -0.15, 1.35],
      cameraFocus3D: [-2.8, 0.8, 3.9],
      cameraTarget3D: [-1.4, -0.2, 0.8],
      summary:
        'Air hujan yang meresap ke pori tanah (infiltrasi) dan batuan bawah tanah (perkolasi) tersimpan dalam lapisan batuan berpori (akuifer) sebagai air tanah freatik (dangkal) maupun air tanah artesis (dalam tertekan).',
      theoryDetail: [
        'Air tanah freatik terletak dangkal di atas lapisan batuan kedap air (impermeable) pertama dan menjadi sumber sumur gali rumah tangga. Air freatik cepat terisi kembali oleh hujan, namun sangat rentan tercemar rembesan limbah domestik dan tangki septik (septic tank).',
        'Air tanah artesis terperangkap di antara dua lapisan batuan kedap air pada kedalaman puluhan hingga ratusan meter sehingga bertekanan hidrostatis tinggi (tinggi tekanannya ditunjukkan oleh muka piezometrik). Airnya lebih jernih dan terlindung dari pencemaran permukaan, tetapi pengisian ulangnya butuh waktu sangat lama.',
        'Di kawasan pesisir padat penduduk, betonisasi lahan resapan dan penyedotan air tanah berlebihan menurunkan tekanan air tawar sehingga air laut menyusup masuk ke sumur warga (intrusi air laut)—dipantau secara ilmiah melalui kenaikan konduktivitas listrik dan kadar klorida. Solusinya meliputi lubang resapan biopori, sumur resapan, dan pemanenan air hujan (rainwater harvesting).',
      ],
      realWorldAppearance:
        'Secara kasat mata, keberadaan akuifer dan aliran air bawah tanah tampak langsung pada mata air pegunungan yang jernih serta sungai bawah tanah di dalam gua batu kapur (karst) yang memancarkan air biru-kehijauan bening tersaring oleh pori batuan.',
      indonesiaContext:
        'Kawasan karst Gunung Sewu (Jawa), Maros (Sulawesi Selatan), dan gugusan kapur Papua Barat Daya menyimpan sungai bawah tanah jernih; sementara pesisir Kota Sorong wajib menggalakkan lubang biopori dan sumur resapan guna mencegah intrusi air laut ke sumur warga.',
      metrics: [
        { label: 'Air Tanah Freatik', value: 'Dangkal (2 – 20 m)', note: 'Di atas lapisan kedap air pertama' },
        { label: 'Air Tanah Artesis', value: 'Dalam (30 – 300+ m)', note: 'Tertekan di antara 2 lapisan kedap air' },
        { label: 'Ancaman Pesisir', value: 'Intrusi Air Laut', note: 'Akibat penyedotan berlebih & betonisasi' },
        { label: 'Solusi Praktis', value: 'Biopori & Sumur Resapan', note: 'Mempercepat infiltrasi hujan ke akuifer' },
      ],
      keyProcesses: [
        'Infiltrasi menembus pori tanah permukaan dan perkolasi mengisi lapisan akuifer.',
        'Penyaringan alami polutan oleh lapisan pasir, kerikil, dan batu kapur.',
        'Keseimbangan tekanan hidrostatis antara akuifer air tawar dan air laut di pesisir.',
      ],
      realVisual: {
        imageUrl: '/assets/real/hidrosfer-akuifer-karst.webp',
        fallbackGradient: 'linear-gradient(135deg, #0f172a 0%, #115e59 52%, #042f2e 100%)',
        caption: 'Penampakan kasat mata sungai bawah tanah / mata air gua karst jernih sebagai bukti nyata cadangan akuifer air tanah.',
        credit: 'Observatorium Geosfer · Dokumentasi Hidrogeologi Karst & Akuifer (Public Domain / CC)',
        observationGuide:
          'Amati kejernihan air berwarna biru-toska yang muncul dari celah batuan gamping/berpori: air hujan telah tersaring secara alami saat meresap menembus rongga litosfer.',
        callouts: [
          {
            id: 'ak-c1',
            xPercent: 46,
            yPercent: 68,
            label: 'Aliran Akuifer Bawah Tanah',
            detail: 'Air tawar jernih yang tersimpan dan mengalir di dalam celah serta rongga batuan permeabel.',
          },
          {
            id: 'ak-c2',
            xPercent: 28,
            yPercent: 30,
            label: 'Batuan Induk Berpori & Karst',
            detail: 'Lapisan batuan di atas akuifer tempat air hujan meresap (infiltrasi–perkolasi) dan melarutkan celah kapur.',
          },
          {
            id: 'ak-c3',
            xPercent: 74,
            yPercent: 48,
            label: 'Dinding Kedap Air (Akuitard / Akuiklud)',
            detail: 'Lapisan batuan rapat yang menahan air agar tidak lolos lebih dalam sehingga membentuk muka air tanah stabil.',
          },
        ],
      },
    },
    {
      id: 'zona-litoral-neritik',
      sphere: 'hidrosfer',
      name: 'Paparan Benua — Zona Litoral & Neritik Fotik',
      subtitle: 'Laut Dangkal Kaya Cahaya Matahari, Terumbu Karang & Sumber Ikan',
      rangeLabel: '0–200 m',
      accentColor: '#06B6D4',
      anchor3D: [-0.15, 0.45, 1.1],
      cameraFocus3D: [0.2, 1.6, 3.9],
      cameraTarget3D: [-0.1, 0.3, 0.4],
      summary:
        'Zona pesisir pasang surut (litoral) dan laut dangkal di atas paparan benua (neritik, 0–200 m) yang masih ditembus sinar matahari hingga dasar laut sehingga menjadi pusat terumbu karang, padang lamun, dan perikanan dunia.',
      theoryDetail: [
        'Zona Litoral adalah jalur pantai yang terletak di antara garis pasang tertinggi dan garis surut terendah (tempat tumbuhnya hutan mangrove penyaring sedimen dan penyerap blue carbon).',
        'Zona Neritik membentang di atas Paparan Benua (Continental Shelf) hingga kedalaman ±200 meter. Karena cahaya matahari masih menembus kolom air (zona fotik / zona eufotik), fitoplankton, padang lamun, dan alga simbiotik terumbu karang (zooxanthellae) berfotosintesis secara maksimal sebagai fondasi rantai makanan laut.',
        'Laut dangkal di atas paparan benua seperti Laut Jawa dan Laut Arafuru (Paparan Sahul) terbentuk sebagai Laut Transgresi akibat naiknya permukaan laut menggenangi dataran benua pada akhir Zaman Es.',
      ],
      realWorldAppearance:
        'Secara kasat mata saat menyelam atau dilihat dari permukaan perairan jernih, zona neritik tampak berkilau warna toska–biru terang dengan berkas sinar matahari menembus air menyinari taman terumbu karang warna-warni, padang lamun, dan ribuan ikan karang.',
      indonesiaContext:
        'Kepulauan Raja Ampat di Papua Barat Daya terletak di pusat Segitiga Terumbu Karang Dunia (Coral Triangle) dengan keanekaragaman spesies karang dan ikan tertinggi di Bumi, menjadi motor utama ekowisata bahari dan ekonomi biru Indonesia.',
      metrics: [
        { label: 'Kedalaman Zona', value: '0 – 200 m', note: 'Di atas Paparan Benua (Continental Shelf)' },
        { label: 'Penetrasi Cahaya', value: 'Zona Fotik Penuh', note: 'Fotosintesis fitoplankton & karang optimal' },
        { label: 'Suhu Tropis RI', value: '28 °C – 30 °C', note: 'Salinitas rata-rata ±35‰ (permil)' },
        { label: 'Tiga Benteng Pesisir', value: 'Mangrove · Lamun · Karang', note: 'Saling terhubung secara ekologis' },
      ],
      keyProcesses: [
        'Fotosintesis fitoplankton, padang lamun, dan simbion karang (zooxanthellae).',
        'Interaksi ekologis penyaringan lumpur oleh mangrove menjaga kejernihan karang.',
        'Dinamika pasang surut, gelombang, dan abrasi/sedimentasi marin di garis pantai.',
      ],
      realVisual: {
        imageUrl: '/assets/real/hidrosfer-neritik-terumbu.webp',
        fallbackGradient: 'linear-gradient(180deg, #06b6d4 0%, #0e7490 52%, #083344 100%)',
        caption: 'Penampakan kasat mata zona Neritik fotik (0–200 m) dengan berkas sinar matahari menembus perairan jernih menuju terumbu karang.',
        credit: 'Observatorium Geosfer · Dokumentasi Terumbu Karang Zona Neritik (Public Domain / CC)',
        observationGuide:
          'Amati kuatnya penetrasi sinar matahari menembus air biru-toska yang jernih sehingga mendukung koloni karang beraneka bentuk serta gerombolan ikan pelagis dan karang.',
        callouts: [
          {
            id: 'zn-c1',
            xPercent: 48,
            yPercent: 22,
            label: 'Penetrasi Cahaya Zona Fotik',
            detail: 'Sinar matahari menembus hingga kedalaman ~200 m memungkinkan fotosintesis produsen primer laut.',
          },
          {
            id: 'zn-c2',
            xPercent: 32,
            yPercent: 68,
            label: 'Koloni Terumbu Karang',
            detail: 'Rumah bagi ~25% spesies laut dan pemecah gelombang alami yang melindungi garis pantai.',
          },
          {
            id: 'zn-c3',
            xPercent: 72,
            yPercent: 52,
            label: 'Biota Ikan & Rantai Makanan',
            detail: 'Kaya nutrien dari daratan dan upwelling sehingga menjadi daerah pemijahan dan perikanan lestari.',
          },
        ],
      },
    },
    {
      id: 'lereng-batial',
      sphere: 'hidrosfer',
      name: 'Lereng Benua — Zona Batial & Termoklin',
      subtitle: 'Zona Senja Remang-Remang Tempat Suhu Laut Turun Drastis',
      rangeLabel: '200–2.000 m',
      accentColor: '#0284C7',
      anchor3D: [0.85, -0.25, 1.0],
      cameraFocus3D: [2.1, 1.0, 3.9],
      cameraTarget3D: [0.8, -0.3, 0.3],
      summary:
        'Bidang miring curam peralihan dari paparan benua menuju dasar samudra (kedalaman 200–2.000 m) yang hanya menerima sedikit cahaya remang (twilight zone) dan menjadi lokasi lapisan termoklin tempat suhu merosot tajam.',
      theoryDetail: [
        'Pada kedalaman 200 hingga ±1.000 meter cahaya matahari hampir habis diserap air sehingga fotosintesis tumbuhan tidak dapat lagi berlangsung. Wilayah ini dikenal sebagai zona senja (twilight/mesopelagik) hingga bagian bawahnya yang gelap gulita.',
        'Di zona batial terdapat lapisan Termoklin (thermocline), yakni lapisan transisi kedalaman di mana suhu air laut anjlok sangat cepat dari permukaan tropis yang hangat (~28 °C) menuju air laut dalam yang dingin (~4–5 °C).',
        'Pergerakan massa air dingin kaya nutrien dari zona batial naik menuju permukaan akibat dorongan angin/arus (fenomena upwelling) menyuburkan plankton dan menjadikan perairan di atasnya kaya ikan tuna dan cakalang.',
      ],
      realWorldAppearance:
        'Secara kasat mata dari kamera kapal selam riset, zona batial tampak sebagai dinding tebing lereng bawah laut berair biru tua pekat hingga hampir hitam, tempat partikel organik halus ("salju laut" / marine snow) melayang turun perlahan dari zona neritik di atasnya.',
      indonesiaContext:
        'Laut dalam tektonik Indonesia bagian tengah dan timur—seperti Laut Banda, Laut Sulawesi, Laut Seram, dan Laut Maluku (jenis Laut Ingresi)—memiliki lereng batial curam yang dilewati Arus Lintas Indonesia (Arlindo) pembawa massa air Pasifik menuju Samudra Hindia.',
      metrics: [
        { label: 'Kedalaman', value: '200 – 2.000 m', note: 'Umumnya 200–1.800/2.000 m (Lereng Benua)' },
        { label: 'Cahaya Matahari', value: 'Remang → Gelap', note: 'Tidak ada fotosintesis tumbuhan' },
        { label: 'Lapisan Termoklin', value: '28 °C → ~4 °C', note: 'Penurunan suhu paling drastis' },
        { label: 'Tekanan Air', value: '20 – 200 atm', note: 'Meningkat +1 atm tiap 10 m kedalaman' },
      ],
      keyProcesses: [
        'Penurunan suhu drastis melintasi lapisan termoklin memisahkan air hangat dan dingin.',
        'Fenomena upwelling mengangkat air dingin kaya nutrien ke zona fotik.',
        'Hujan partikel organik (marine snow) menjadi sumber pangan biota laut dalam.',
      ],
      realVisual: {
        imageUrl: '/assets/real/hidrosfer-batial.webp',
        fallbackGradient: 'linear-gradient(180deg, #075985 0%, #0c4a6e 48%, #020617 100%)',
        caption: 'Penampakan nyata perairan biru gelap zona Batial (twilight zone) di sepanjang lereng benua bawah laut.',
        credit: 'Observatorium Geosfer · Dokumentasi Oseanografi NOAA / Public Domain',
        observationGuide:
          'Perhatikan perubahan drastis kecerahan air dari biru redup di bagian atas menjadi kegelapan pekat di bagian bawah saat sinar matahari tidak lagi sanggup menembus kedalaman.',
        callouts: [
          {
            id: 'lb-c1',
            xPercent: 46,
            yPercent: 22,
            label: 'Batas Akhir Cahaya (Twilight)',
            detail: 'Cahaya merah telah terserap habis; hanya sedikit spektrum biru redup tersisa di atas zona batial.',
          },
          {
            id: 'lb-c2',
            xPercent: 30,
            yPercent: 56,
            label: 'Lapisan Termoklin & Lereng Curam',
            detail: 'Transisi suhu air merosot tajam di sepanjang dinding miring lereng benua (continental slope).',
          },
          {
            id: 'lb-c3',
            xPercent: 68,
            yPercent: 74,
            label: 'Zona Gelap & Biota Laut Dalam',
            detail: 'Biota beradaptasi dengan tekanan tinggi dan kegelapan, banyak memanfaatkan bioluminesensi.',
          },
        ],
      },
    },
    {
      id: 'punggung-samudra',
      sphere: 'hidrosfer',
      name: 'Punggung Tengah Samudra & Ventilasi Hidrotermal',
      subtitle: 'Pegunungan Bawah Laut & Cerobong Black Smoker Penghasil Mineral',
      rangeLabel: '2.000–3.500 m',
      accentColor: '#F59E0B',
      anchor3D: [1.55, -0.55, 0.7],
      cameraFocus3D: [2.8, 0.8, 3.8],
      cameraTarget3D: [1.5, -0.6, 0.2],
      summary:
        'Rangkaian pegunungan vulkanik bawah laut (Mid-Oceanic Ridge) tempat lempeng samudra saling menjauh dan membentuk cerobong ventilasi hidrotermal (black smoker) penyembur air panas kaya mineral bersuhu >350 °C.',
      theoryDetail: [
        'Punggung Tengah Samudra adalah sabuk pegunungan bawah laut terpanjang di Bumi (>65.000 km) tempat magma mantel naik di zona divergen, membeku menjadi kerak samudra basalt baru sekaligus melepaskan mineral terlarut ke lautan.',
        'Air laut dingin yang meresap ke rekahan kerak samudra memanas ekstrem saat mendekati dapur magma, melarutkan sulfida logam (besi, tembaga, seng, mangan), lalu menyembur kembali ke dasar laut membentuk cerobong mineral yang disebut ventilasi hidrotermal (black smoker).',
        'Di sekitar ventilasi hidrotermal yang gelap gulita berkembang ekosistem unik berbasis kemosintesis (bakteri pengolah hidrogen sulfida tanpa sinar matahari), membuktikan kehidupan mampu bertahan di kondisi ekstrem.',
      ],
      realWorldAppearance:
        'Di bawah sorotan lampu kendaraan selam nirawak (ROV), ventilasi hidrotermal tampak kasat mata seperti cerobong batu mineral gelap yang menyemburkan kepulan cairan hitam pekat menyerupai asap tebal ke dalam air laut dalam yang dingin.',
      indonesiaContext:
        'Kawasan laut dalam timur Indonesia (seperti Laut Banda, Laut Sulawesi, dan busur Sangihe–Halmahera) memiliki aktivitas gunung api bawah laut dan sistem hidrotermal aktif (seperti Kawio Barat) yang dipetakan oleh BRIN, KKP, dan PUSHIDROSAL.',
      metrics: [
        { label: 'Kedalaman Umum', value: '2.000 – 3.500 m', note: 'Puncak pegunungan dasar samudra' },
        { label: 'Suhu Semburan', value: '300 °C – 400 °C', note: 'Tetap cair karena tekanan sangat tinggi' },
        { label: 'Sumber Energi Biota', value: 'Kemosintesis', note: 'Hidup tanpa cahaya matahari' },
        { label: 'Peran Geokimia', value: 'Pasokan Mineral Laut', note: 'Ikut memengaruhi komposisi garam laut' },
      ],
      keyProcesses: [
        'Pemekaran lantai samudra (seafloor spreading) membentuk kerak basalt baru.',
        'Sirkulasi hidrotermal mengendapkan cerobong sulfida logam (black smoker).',
        'Kemosintesis mikroba menopang ekosistem laut dalam di kegelapan total.',
      ],
      realVisual: {
        imageUrl: '/assets/real/hidrosfer-hidrotermal.webp',
        fallbackGradient: 'linear-gradient(135deg, #090d16 0%, #374151 48%, #7c2d12 100%)',
        caption: 'Penampakan nyata cerobong ventilasi hidrotermal (black smoker) menyemburkan fluida mineral panas di dasar samudra.',
        credit: 'Observatorium Geosfer · Dokumentasi ROV NOAA Ocean Exploration (Public Domain)',
        observationGuide:
          'Amati kepulan gelap menyerupai asap yang keluar dari puncak menara mineral: warna hitam berasal dari partikel halus sulfida logam yang langsung mengendap saat air panas bertemu air dingin dasar samudra.',
        callouts: [
          {
            id: 'ht-c1',
            xPercent: 50,
            yPercent: 28,
            label: 'Semburan Fluida Black Smoker',
            detail: 'Air laut superpanas (>350 °C) bermuatan sulfida besi dan mineral logam menyembur kuat dari kerak samudra.',
          },
          {
            id: 'ht-c2',
            xPercent: 48,
            yPercent: 62,
            label: 'Cerobong Endapan Mineral',
            detail: 'Struktur menara yang tumbuh dari presipitasi mineral saat cairan hidrotermal mendingin mendadak.',
          },
          {
            id: 'ht-c3',
            xPercent: 72,
            yPercent: 78,
            label: 'Dasar Basalt & Biota Kemosintesis',
            detail: 'Zona tempat bakteri kemosintetik, udang, dan cacing tabung memanfaatkan energi kimia hidrogen sulfida.',
          },
        ],
      },
    },
    {
      id: 'palung-abisal',
      sphere: 'hidrosfer',
      name: 'Palung Laut Dalam — Zona Abisal & Hadal',
      subtitle: 'Jurang Subduksi Terdalam, Gelap Gulita & Bertekanan Ekstrem',
      rangeLabel: '>2.000–10.000 m',
      accentColor: '#3B82F6',
      anchor3D: [2.15, -1.35, 0.9],
      cameraFocus3D: [3.4, 0.2, 4.0],
      cameraTarget3D: [2.0, -1.2, 0.3],
      summary:
        'Zona dasar samudra terdalam (>2.000 m hingga >10.000 m pada palung subduksi) dengan kegelapan total, suhu dingin mendekati 0–4 °C, dan tekanan hidrostatis amat dahsyat hingga >1.000 atmosfer.',
      theoryDetail: [
        'Zona Abisal (kedalaman >1.800–2.000 m hingga 6.000 m) mencakup dataran abisal luas yang menutupi lebih dari separuh permukaan Bumi, tertutup endapan sedimen halus lumpur pelagis.',
        'Palung Laut (Oceanic Trench / Zona Hadal >6.000–11.000 m) merupakan lembah sempit sangat curam dan dalam yang terbentuk tepat di garis penunjaman (subduksi) lempeng samudra ke bawah lempeng lain.',
        'Di wilayah ini tidak ada seberkas pun sinar matahari (zona afotik), suhu stabil dingin (0–4 °C), dan tekanan hidrostatis sangat tinggi—sehingga eksplorasinya hanya mungkin dilakukan menggunakan sonar batimetri kapal riset (seperti PUSHIDROSAL) dan robot bawah laut ROV.',
      ],
      realWorldAppearance:
        'Secara kasat mata melalui sorotan lampu LED kapal selam riset ROV, dasar abisal dan palung laut tampak sunyi, gelap gulita di sekelilingnya, dengan lantai sedimen lumpur halus kelabu-pucat, tebing batu curam zona subduksi, dan organisme laut dalam bertubuh transparan.',
      indonesiaContext:
        'Perairan Indonesia memiliki beberapa palung laut terdalam di dunia, antara lain Palung Jawa (~7.450 m di selatan Jawa–Sumatera) dan Palung Weber (~7.440 m di Laut Banda), yang dipetakan batimetrinya oleh PUSHIDROSAL TNI AL untuk keselamatan navigasi dan riset geodinamika.',
      metrics: [
        { label: 'Kedalaman', value: '>2.000 – 10.900+ m', note: 'Palung Jawa & Weber RI ±7.440 m' },
        { label: 'Suhu Dasar Laut', value: '0 °C – 4 °C', note: 'Dingin stabil sepanjang tahun' },
        { label: 'Tekanan Hidrostatis', value: '200 – >1.000 atm', note: 'Setara ribuan ton per meter persegi' },
        { label: 'Lembaga Pemeta', value: 'PUSHIDROSAL', note: 'Survei batimetri & Peta Laut Indonesia' },
      ],
      keyProcesses: [
        'Subduksi lempeng samudra menekuk dasar laut membentuk jurang palung curam.',
        'Akumulasi lambat sedimen lumpur laut dalam di atas dataran abisal.',
        'Pemetaan kedalaman (batimetri) menggunakan gelombang suara multibeam sonar.',
      ],
      realVisual: {
        imageUrl: '/assets/real/hidrosfer-palung-abisal.webp',
        fallbackGradient: 'linear-gradient(180deg, #020617 0%, #0f172a 55%, #172554 100%)',
        caption: 'Penampakan nyata dasar laut dalam zona Abisal–Hadal yang tersorot lampu kendaraan bawah laut (ROV) dalam kegelapan total.',
        credit: 'Observatorium Geosfer · Dokumentasi Eksplorasi Laut Dalam NOAA (Public Domain)',
        observationGuide:
          'Amati gelap pekatnya kolom air di latar belakang (zona afotik tanpa sinar matahari), sementara sorotan lampu ROV menyingkap endapan sedimen halus dan tebing dasar samudra yang dingin.',
        callouts: [
          {
            id: 'pa-c1',
            xPercent: 50,
            yPercent: 24,
            label: 'Kegelapan Total (Zona Afotik)',
            detail: 'Nol penetrasi sinar matahari di kedalaman >2.000 m; seluruh pengamatan visual bergantung pada lampu ROV dan sonar.',
          },
          {
            id: 'pa-c2',
            xPercent: 34,
            yPercent: 66,
            label: 'Endapan Sedimen Pelagis Halus',
            detail: 'Lumpur halus dari sisa organisme dan debu atmosfer yang mengendap perlahan selama ribuan tahun.',
          },
          {
            id: 'pa-c3',
            xPercent: 70,
            yPercent: 56,
            label: 'Dinding Jurang Subduksi',
            detail: 'Morfologi lereng curam palung laut bertekanan ratusan atmosfer tempat lempeng samudra menunjam.',
          },
        ],
      },
    },
  ],
  deepTopics: [
    {
      id: 'siklus-hidrologi',
      title: 'Siklus Hidrologi Pendek, Sedang & Panjang',
      badge: 'E.6.1 · Hidrologi',
      summary:
        'Air di Bumi terus bersirkulasi dalam volume yang relatif tetap melalui sembilan tahapan proses yang digerakkan energi panas Matahari dan gravitasi.',
      bullets: [
        'Tahapan Penguapan & Awan: Evaporasi (penguapan air permukaan), Transpirasi (penguapan dari tumbuhan), Evapotranspirasi (gabungan keduanya), Sublimasi (es langsung menjadi uap), Kondensasi (pembentukan awan), dan Adveksi (pergerakan awan horizontal oleh angin).',
        'Tahapan Jatuh & Aliran: Presipitasi (hujan air, hujan es/hail, salju), Intersepsi (tertahan tajuk daun), Surface Runoff (limpasan permukaan), Infiltrasi (peresapan ke pori tanah), dan Perkolasi (peresapan ke akuifer dalam).',
        'Siklus Pendek: Air laut menguap → berkondensasi → langsung jatuh sebagai hujan di atas lautan tanpa mencapai daratan.',
        'Siklus Sedang & Panjang: Siklus sedang membawa awan ke daratan hingga hujan dan kembali via sungai/air tanah; siklus panjang membawa uap air ke pegunungan tinggi/kutub hingga membentuk salju dan gletser sebelum mencair ke laut.',
      ],
      indonesiaExample:
        'Siklus sedang mendominasi curah hujan di seluruh kepulauan Indonesia (termasuk Sorong), sementara siklus panjang berpresipitasi salju dapat dijumpai pada puncak tertinggi Pegunungan Jayawijaya (Puncak Jaya) di Papua.',
    },
    {
      id: 'morfologi-pola-sungai',
      title: 'Morfologi Sungai & Lima Pola Aliran Sungai',
      badge: 'E.6.2 · Fluvial',
      summary:
        'Bentuk lembah dan jaringan pola aliran sungai mencerminkan kemiringan lereng, jenis batuan, serta struktur geologi (lipatan, patahan, gunung api) wilayah yang dilaluinya.',
      bullets: [
        'Morfologi Hulu–Tengah–Hilir: Hulu (lereng curam, lembah V, air terjun, erosi vertikal); Tengah (lereng sedang, lembah mulai melebar); Hilir (lereng landai, kelokan meander, oxbow lake, dataran banjir, delta).',
        'Pola Dendritik: Menyerupai percabangan ranting pohon tidak teratur; berkembang di dataran rendah berbatuan sedimen homogen yang relatif datar (contoh: Sungai Kapuas di Kalimantan dan sungai-sungai besar dataran rendah Papua).',
        'Pola Radial (Sentrifugal & Sentripetal): Radial sentrifugal menyebar menjauhi puncak kerucut gunung api/kubah; radial sentripetal memusat menuju cekungan danau atau kaldera.',
        'Pola Trellis, Rektangular & Anular: Trellis berbentuk tulang daun sejajar pada pegunungan lipatan (antiklinal–sinklinal); Rektangular berbelok siku-siku 90° mengikuti jalur patahan/rekahan; Anular melingkar di sekitar kubah batuan tererosi.',
      ],
      indonesiaExample:
        'Gunung api kerucut di Jawa–Sumatera membentuk pola aliran radial sentrifugal, sedangkan kawasan pegunungan lipatan Bukit Barisan dan sebagian Papua memperlihatkan pola trellis dan rektangular mengikuti sesar.',
    },
    {
      id: 'danau-rawa-air-tanah',
      title: 'Danau, Rawa & Konservasi Air Tanah serta DAS',
      badge: 'E.6.2–E.6.3 · Konservasi Darat',
      summary:
        'Selain sungai, perairan darat mencakup danau, rawa penyangga banjir, serta akuifer air tanah freatik dan artesis yang kini terancam alih fungsi lahan dan betonisasi kota.',
      bullets: [
        'Jenis Danau: Danau tektonik (Sentani Papua, Poso, Singkarak), vulkanik/kawah (Kelimutu), tekto-vulkanik (Toba), karst/dolina (kawasan kapur), glasial (pegunungan tinggi Papua), serta danau buatan/waduk (PLTA & irigasi).',
        'Peran Vital Rawa: Lahan tergenang permanen/musiman yang berfungsi sebagai spons alami (natural sponge) penampung debit puncak hujan agar permukiman tidak banjir, sekaligus penyaring limbah.',
        'Air Tanah Freatik vs Artesis: Freatik dangkal di atas lapisan kedap air pertama (sumur gali, mudah tercemar); Artesis tertekan di antara dua lapisan kedap air (dalam, lebih bersih, lambat terisi ulang).',
        'Taktik Konservasi DAS & Air Tanah: Reboisasi hulu, lindungi sempadan sungai & rawa, buat lubang resapan biopori (diameter 10 cm, dalam 80–100 cm berisi sampah organik), sumur resapan atap, dan rainwater harvesting untuk mencegah banjir serta intrusi air laut.',
      ],
      indonesiaExample:
        'Penyelamatan DAS Remu Kota Sorong memadukan reboisasi perbukitan hulu, pemasangan saringan sampah di saluran hilir, pelestarian rawa retensi, dan lubang biopori guna mencegah banjir dan intrusi air laut di pesisir.',
    },
    {
      id: 'morfologi-laut-unclos',
      title: 'Morfologi Dasar Laut & Batas Maritim Indonesia (UNCLOS 1982)',
      badge: 'E.6.5 · Kedaulatan Maritim',
      summary:
        'Diakui sebagai negara kepulauan melalui UNCLOS 1982 (berawal dari Deklarasi Djuanda 1957), perairan Indonesia terbagi atas zona hukum maritim tegas di atas relief dasar laut yang beragam.',
      bullets: [
        'Morfologi Dasar Laut & Jenis Laut: Paparan benua (<200 m, laut transgresi seperti Laut Jawa & Arafuru), lereng benua, dataran abisal, punggung tengah samudra, gunung laut (seamount/guyot), dan palung laut (laut ingresi seperti Laut Banda & Palung Jawa).',
        'Perairan Kepulauan & Laut Teritorial (12 Mil Laut) / Zona Tambahan (24 Mil Laut): Perairan Kepulauan adalah seluruh perairan di dalam garis pangkal lurus kepulauan NKRI di mana Indonesia memegang kedaulatan penuh. Pada Laut Teritorial (12 mil laut) berlaku kedaulatan penuh atas air, dasar laut, tanah di bawahnya, dan ruang udara (kapal asing punya hak lintas damai), sedangkan pada Zona Tambahan (24 mil) berlaku pengawasan bea cukai, fiskal, imigrasi, dan sanitasi.',
        'Zona Ekonomi Eksklusif / ZEE (200 Mil Laut): Indonesia memiliki hak berdaulat (sovereign rights) untuk mengeksplorasi, mengeksploitasi, mengonservasi, dan mengelola seluruh SDA hayati & nonhayati, sedangkan kebebasan pelayaran/penerbangan internasional tetap dihormati.',
        'Landas Kontinen (≤200 m / maks. 350 mil laut) & ALKI: Hak eksklusif atas migas, mineral, dan biota dasar laut; serta tiga Alur Laut Kepulauan Indonesia (ALKI I, II, dan ALKI III yang melintas dekat perairan Papua Barat Daya).',
      ],
      indonesiaExample:
        'Perairan Papua Barat Daya dilalui jalur strategis internasional ALKI III dan berbatasan langsung dengan Samudra Pasifik, menjadikan Pelabuhan Sorong gerbang logistik maritim sekaligus garda pengawasan illegal fishing.',
    },
    {
      id: 'dinamika-air-laut',
      title: 'Dinamika Air Laut: Salinitas, Arlindo, Gelombang & Pasang Surut',
      badge: 'E.6.2 · Oseanografi',
      summary:
        'Massa air samudra bersifat sangat dinamis—dipengaruhi kadar garam (salinitas), perbedaan suhu termoklin, sirkulasi arus global, gelombang angin, serta gaya tarik gravitasi Bulan dan Matahari.',
      bullets: [
        'Salinitas (Rata-rata 35‰): Garam laut (terutama NaCl) berasal dari pelarutan mineral batuan daratan yang dibawa sungai dan aktivitas vulkanik dasar laut. Salinitas naik jika penguapan tinggi dan turun di dekat muara sungai besar atau daerah bercurah hujan tinggi.',
        'Arus Lintas Indonesia (Arlindo) & Upwelling: Arlindo mengalirkan massa air dari Samudra Pasifik melintasi jalur utama seperti Selat Makassar dan perairan timur Indonesia menuju Samudra Hindia. Upwelling mengangkat air dingin laut dalam kaya nutrien ke permukaan sehingga memicu kelimpahan plankton dan ikan—misalnya ikan lemuru pada zona upwelling Selat Bali.',
        'Gelombang Laut: Umumnya dibangkitkan gesekan angin di permukaan laut (dipengaruhi kecepatan angin, lama bertiup, dan jarak seret/fetch), sementara tsunami dipicu gangguan tektonik/vulkanik dasar laut.',
        'Pasang Surut (Tides): Naik-turunnya muka laut periodik akibat gravitasi Bulan dan Matahari—Pasang Purnama (Spring Tide, sangat tinggi saat Bulan Baru/Purnama segaris) dan Pasang Perbani (Neap Tide, minimum saat sudut 90°).',
      ],
      indonesiaExample:
        'Pertemuan Arlindo dan fenomena upwelling kaya nutrien di perairan Papua Barat Daya menjadikan Kepulauan Raja Ampat dan utara Papua sebagai salah satu fishing ground tuna dan pusat biodiversitas karang terkaya di dunia.',
    },
    {
      id: 'potensi-konservasi-maritim',
      title: 'Pencemaran Laut, Ekonomi Biru & Lembaga Data Hidrologi',
      badge: 'E.6.3–E.6.4 · Ekonomi Biru',
      summary:
        'Lebih dari 80% polutan laut berasal dari daratan. Perlindungan laut menuntut sinergi prinsip Ekonomi Biru, tiga benteng ekosistem pesisir, aksi 3R rumah tangga, dan data resmi lembaga negara.',
      bullets: [
        'Empat Pencemar Utama: Sampah plastik & mikroplastik (<5 mm, mengalami bioakumulasi di rantai makanan), limbah detergen/pupuk kaya fosfat-nitrat pemicu Eutrofikasi (algal bloom & hipoksia), tumpahan minyak (oil spill)/B3, dan sedimentasi lumpur hulu.',
        'Efek Domino Tiga Benteng Pesisir (Nature-Based Solution): Sabuk Hutan Mangrove merupakan Nature-Based Solution (solusi berbasis alam) peredam abrasi, penyaring lumpur, dan penyerap blue carbon. Jika ditebang → lumpur lolos menimbun Padang Lamun (stabilisator dasar laut & pakan dugong/penyu) → air keruh mematikan fotosintesis Terumbu Karang.',
        'Paradigma Ekonomi Biru (Blue Economy): Memanfaatkan perikanan tangkap lestari, marikultur, energi laut, dan ekowisata bahari terkelola (seperti Kawasan Konservasi Perairan Raja Ampat) tanpa bom/potasium.',
        'Lembaga Data Hidrologi & Kelautan: Kementerian PUPR (debit DAS, banjir, waduk), BIG (peta garis pantai, LPI, peta DAS), KKP (stok ikan, konservasi Raja Ampat, pengawasan illegal fishing), dan PUSHIDROSAL TNI AL (survei batimetri & Peta Laut Indonesia).',
      ],
      indonesiaExample:
        'Kampanye "Dari Rumah untuk Laut" di Kota Sorong mengajak pelajar menerapkan 3R (Reduce, Reuse, Recycle) agar sampah rumah tangga tidak bermuara ke Sungai Remu lalu mencemari perairan Sorong dan Raja Ampat.',
    },
  ],
  glossary: [
    { term: 'Akuifer', definition: 'Lapisan batuan atau sedimen bawah tanah yang berpori/permeabel dan mampu menyimpan serta mengalirkan air tanah.' },
    { term: 'ALKI', definition: 'Alur Laut Kepulauan Indonesia (ALKI I, II, III) yang ditetapkan bagi pelayaran dan penerbangan lintas kepulauan internasional secara damai.' },
    { term: 'Arlindo', definition: 'Arus Lintas Indonesia, arus oseanografi besar yang mengalirkan massa air dari Samudra Pasifik melintasi perairan Nusantara menuju Samudra Hindia.' },
    { term: 'Bioakumulasi', definition: 'Penumpukan bertahap zat beracun atau partikel mikroplastik di dalam jaringan tubuh organisme melalui rantai makanan.' },
    { term: 'Blue Carbon (Karbon Biru)', definition: 'Karbon atmosfer yang diserap dan disimpan jangka panjang oleh ekosistem pesisir seperti hutan mangrove dan padang lamun.' },
    { term: 'Daerah Aliran Sungai (DAS)', definition: 'Wilayah daratan dibatasi punggung topografi yang menampung, menyimpan, dan mengalirkan air hujan menuju satu sistem sungai utama.' },
    { term: 'Eutrofikasi', definition: 'Pengayaan nutrien berlebih (fosfat & nitrat) di perairan yang memicu ledakan alga (algal bloom) dan menghabiskan oksigen terlarut.' },
    { term: 'Infiltrasi & Perkolasi', definition: 'Infiltrasi adalah meresapnya air hujan ke pori tanah permukaan; perkolasi adalah gerakan air lebih dalam menembus batuan menuju akuifer.' },
    { term: 'Intrusi Air Laut', definition: 'Penyusupan air laut asin ke akuifer air tanah tawar pesisir akibat penyedotan air tanah berlebih dan minimnya resapan; dipantau melalui kenaikan konduktivitas listrik dan kadar klorida.' },
    { term: 'Muka Piezometrik', definition: 'Tinggi permukaan potensial air tanah tertekan (artesis) akibat tekanan hidrostatis di dalam akuifer.' },
    { term: 'Laut Transgresi & Ingresi', definition: 'Laut transgresi adalah laut dangkal (<200 m) akibat naiknya muka laut menggenangi benua; laut ingresi adalah laut dalam akibat patahan tektonik.' },
    { term: 'PUSHIDROSAL', definition: 'Pusat Hidro-Oseanografi TNI AL yang melaksanakan survei batimetri dasar laut dan menerbitkan Peta Laut Indonesia.' },
    { term: 'Salinitas', definition: 'Kadar garam terlarut dalam air laut, dengan nilai rata-rata global sekitar 35‰ (35 gram garam per kg air laut).' },
    { term: 'UNCLOS 1982', definition: 'Konvensi Hukum Laut PBB yang mengakui status negara kepulauan Indonesia serta menetapkan batas Laut Teritorial 12 mil dan ZEE 200 mil laut.' },
    { term: 'Upwelling', definition: 'Proses naiknya massa air dingin dari laut dalam yang kaya unsur hara menuju permukaan laut sehingga menyuburkan plankton dan ikan.' },
  ],
  quickChecks: [
    {
      id: 'qc-hid-1',
      question:
        'Air tanah yang terperangkap di antara dua lapisan batuan kedap air (impermeable) pada kedalaman puluhan hingga ratusan meter sehingga bertekanan hidrostatis tinggi disebut ....',
      options: [
        'Air tanah artesis',
        'Air tanah freatik',
        'Surface runoff',
        'Air payau litoral',
      ],
      correctIndex: 0,
      explanation:
        'Air tanah artesis (tertekan) berada di antara dua lapisan kedap air (akuifer tertekan) sehingga terlindung dari rembesan limbah langsung dan dapat memancar naik saat dibor.',
    },
    {
      id: 'qc-hid-2',
      question:
        'Mengapa Laut Jawa dan Laut Arafuru di selatan Papua tergolong dangkal (<200 m) dan diklasifikasikan sebagai Laut Transgresi?',
      options: [
        'Karena terbentuk dari penunjaman lempeng samudra yang membentuk palung curam',
        'Karena terbentuk akibat naiknya permukaan air laut pada akhir Zaman Es yang menggenangi dataran rendah benua (Paparan Sunda & Sahul)',
        'Karena terletak di puncak punggung tengah samudra aktif',
        'Karena seluruh airnya berasal dari pencairan salju Puncak Jaya',
      ],
      correctIndex: 1,
      explanation:
        'Laut transgresi (laut meluas) terbentuk saat mencairnya es Pleistosen menaikkan muka air laut sehingga menggenangi daratan rendah Paparan Sunda (Laut Jawa) dan Paparan Sahul (Laut Arafuru).',
    },
    {
      id: 'qc-hid-3',
      question:
        'Jika hutan mangrove di sebuah teluk pesisir ditebang habis, beberapa bulan kemudian padang lamun dan terumbu karang di depannya ikut mati. Mekanisme efek domino yang tepat menjelaskan fenomena ini adalah ....',
      options: [
        'Penebangan mangrove langsung menghentikan pasang surut gravitasi Bulan',
        'Hilangnya mangrove membuat salinitas laut turun menjadi 0‰ secara mendadak',
        'Tanpa akar mangrove penyaring sedimen, lumpur sungai menimbun lamun dan kekeruhan air menghalangi cahaya matahari bagi fotosintesis karang',
        'Akar mangrove menghasilkan arus dingin abisal yang membekukan karang',
      ],
      correctIndex: 2,
      explanation:
        'Mangrove, padang lamun, dan terumbu karang membentuk tiga benteng pesisir yang saling terhubung: akar mangrove menyaring lumpur darat agar air tetap jernih bagi fotosintesis padang lamun dan alga simbiotik karang.',
    },
    {
      id: 'qc-hid-4',
      question:
        'Berdasarkan UNCLOS 1982, perbedaan kewenangan utama Indonesia di Laut Teritorial (12 mil laut) dibandingkan Zona Ekonomi Eksklusif / ZEE (200 mil laut) adalah ....',
      options: [
        'Di Laut Teritorial tidak boleh ada kapal Indonesia, sedangkan di ZEE berlaku kedaulatan penuh udara',
        'Di Laut Teritorial berlaku kedaulatan penuh atas air, dasar laut, dan ruang udara (dengan hak lintas damai), sedangkan di ZEE berlaku hak berdaulat pengelolaan SDA namun navigasi/penerbangan internasional bebas',
        'ZEE hanya berlaku di danau dan sungai besar di daratan',
        'Keduanya memiliki jarak yang sama yaitu 24 mil laut dari pantai',
      ],
      correctIndex: 1,
      explanation:
        'Laut Teritorial (12 mil) berada di bawah kedaulatan penuh NKRI, sedangkan ZEE (200 mil) memberikan hak berdaulat (sovereign rights) untuk mengeksplorasi, mengeksploitasi, dan mengonservasi seluruh SDA hayati maupun nonhayati.',
    },
    {
      id: 'qc-hid-5',
      question:
        'Lembaga resmi negara yang melaksanakan survei batimetri dasar laut, pengamatan pasang surut, dan menerbitkan Peta Laut Indonesia untuk menjamin keselamatan pelayaran adalah ....',
      options: ['PVMBG (Badan Geologi)', 'BPS', 'KLHK', 'PUSHIDROSAL (TNI AL)'],
      correctIndex: 3,
      explanation:
        'PUSHIDROSAL (Pusat Hidro-Oseanografi TNI Angkatan Laut) adalah lembaga hidrografi nasional penyedia data batimetri, pasang surut, arus laut, dan Peta Laut Indonesia.',
    },
  ],
};
