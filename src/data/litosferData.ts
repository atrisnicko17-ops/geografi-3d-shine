import type { SphereCurriculumModule } from '../types/geosfer';

export const LITOSFER_MODULE: SphereCurriculumModule = {
  id: 'litosfer',
  babLabel: 'Bab 4 · Geografi Fase E',
  title: 'Dinamika Litosfer & Ruang Hidup Bumi',
  heroTagline:
    'Menyelami lapisan interior Bumi dari kerak sial–sima hingga inti kristal besi-nikel, tenaga endogen–eksogen, serta konservasi tanah dan mitigasi geologi di Indonesia.',
  accentHex: '#E06D3B',
  learningObjectives: [
    'E.4.1 Mengidentifikasi karakteristik lapisan-lapisan penyusun Bumi (kerak, mantel, inti luar, inti dalam), bidang diskontinuitas seismik, serta siklus batuan.',
    'E.4.2 Mengidentifikasi proses tektonisme, vulkanisme, dan seisme serta menganalisis pengaruh positif dan risiko bencananya bagi kehidupan (termasuk jalur Sesar Sorong).',
    'E.4.3 Mengidentifikasi tenaga eksogen (pelapukan, erosi, mass wasting, dan sedimentasi) serta menganalisis dampaknya terhadap bentang alam dan permukiman.',
    'E.4.4 Menjelaskan faktor pembentukan tanah (pedogenesis), profil horizon tanah, serta jenis-jenis dan persebaran tanah di Indonesia.',
    'E.4.5 Menjelaskan metode konservasi tanah (vegetatif, mekanik, kimia) dan peran lembaga penyedia data geologi (Badan Geologi, PVMBG, BIG) dalam penataan ruang aman bencana.',
  ],
  layers: [
    {
      id: 'kerak-benua',
      sphere: 'litosfer',
      name: 'Kerak Benua (Lapisan Sial)',
      subtitle: 'Batuan Granit Kaya Silisium & Aluminium Pembentuk Daratan',
      rangeLabel: '0–70 km',
      accentColor: '#E06D3B',
      anchor3D: [-1.8, 1.45, 0.9],
      cameraFocus3D: [-3.4, 2.6, 3.6],
      cameraTarget3D: [-1.4, 1.2, 0.5],
      summary:
        'Lapisan batuan terluar penyusun massa benua dan pulau besar dengan ketebalan 30–70 km, didominasi batuan granit berwarna terang (kaya Silisium dan Aluminium) bermassa jenis relatif ringan sekitar 2,7 g/cm³.',
      theoryDetail: [
        'Kerak benua disebut lapisan Sial karena mineral utamanya tersusun atas senyawa Silisium (Si) dan Aluminium (Al) dalam bentuk batuan beku plutonik seperti granit, serta ditutupi lapisan batuan sedimen dan metamorf di permukaan.',
        'Ketebalan kerak benua paling tebal di bawah rangkaian pegunungan lipatan tinggi (hingga ±70 km di Pegunungan Tengah Papua/Jayawijaya dan Himalaya) karena memiliki "akar pegunungan" isostatik yang menopang bobot massa daratan di atas mantel.',
        'Karena massa jenisnya (~2,7 g/cm³) lebih ringan daripada kerak samudra (~3,0 g/cm³), kerak benua cenderung mengapung lebih tinggi dan tidak mudah tenggelam ke dalam mantel saat terjadi tumbukan lempeng.',
      ],
      realWorldAppearance:
        'Secara kasat mata di alam nyata, kerak benua tampak sebagai dinding tebing pegunungan granit berwarna abu-abu terang hingga krem, perbukitan lipatan batuan sedimen berlapis, hingga menara batu gamping karst yang menjulang di atas permukaan laut dan ditutupi lapisan tanah serta vegetasi hijau.',
      indonesiaContext:
        'Di Indonesia, ketebalan kerak benua yang terangkat tampak nyata pada Pegunungan Jayawijaya di Papua, Bukit Barisan di Sumatera, perbukitan batuan sedimen–metamorf di Kota Sorong, hingga pulau-pulau karst batu gamping Wayag dan Piaynemo di Kepulauan Raja Ampat.',
      metrics: [
        { label: 'Ketebalan Rata-rata', value: '30 – 70 km', note: 'Paling tebal di bawah pegunungan tinggi' },
        { label: 'Massa Jenis', value: '±2,7 g/cm³', note: 'Lebih ringan dari kerak samudra' },
        { label: 'Batuan Dominan', value: 'Granit & Sedimen', note: 'Kaya unsur Silisium (Si) & Aluminium (Al)' },
        { label: 'Rentang Suhu', value: '0 °C – 900 °C', note: 'Meningkat seiring gradien geotermal' },
      ],
      keyProcesses: [
        'Pelapukan batuan induk kerak benua membentuk pedosfer (lapisan tanah) sebagai ruang hidup.',
        'Pengangkatan orogenesa membentuk pegunungan lipatan dan blok patahan.',
        'Daur ulang batuan beku, sedimen, dan metamorf melalui siklus batuan (rock cycle).',
      ],
      realVisual: {
        imageUrl: '/assets/real/litosfer-kerak-benua.webp',
        fallbackGradient: 'linear-gradient(135deg, #2b2420 0%, #5c493c 48%, #22303c 100%)',
        caption: 'Singkapan pegunungan granit dan dinding batuan kerak benua (Sial) yang menjulang di permukaan Bumi.',
        credit: 'Observatorium Geosfer · Dokumentasi Geologi Singkapan Granit (Public Domain / CC)',
        observationGuide:
          'Amati warna batuan yang relatif cerah (abu-abu muda hingga kecokelatan), struktur rekahan tebing yang masif, serta lapisan tanah tipis dan vegetasi yang menempel pada lereng landai.',
        callouts: [
          {
            id: 'kb-c1',
            xPercent: 28,
            yPercent: 34,
            label: 'Singkapan Batuan Granit (Sial)',
            detail: 'Batuan beku plutonik berwarna cerah kaya kuarsa dan feldspar (Si–Al) yang membentuk tulang punggung kerak benua.',
          },
          {
            id: 'kb-c2',
            xPercent: 62,
            yPercent: 48,
            label: 'Rekahan & Bidang Pelapukan',
            detail: 'Celah alami akibat tekanan tektonik dan perubahan suhu tempat air hujan memulai pelapukan fisik dan kimiawi.',
          },
          {
            id: 'kb-c3',
            xPercent: 46,
            yPercent: 76,
            label: 'Zona Pedosfer & Vegetasi',
            detail: 'Lapisan tanah hasil pelapukan batuan kerak yang menopang pertumbuhan vegetasi dan aktivitas manusia.',
          },
        ],
      },
    },
    {
      id: 'kerak-samudra',
      sphere: 'litosfer',
      name: 'Kerak Samudra (Lapisan Sima & Subduksi)',
      subtitle: 'Lempeng Basalt Gelap Pembentuk Lantai Samudra yang Menunjam',
      rangeLabel: '5–10 km',
      accentColor: '#C85A32',
      anchor3D: [1.9, 1.15, 0.9],
      cameraFocus3D: [3.6, 2.3, 3.6],
      cameraTarget3D: [1.5, 1.0, 0.5],
      summary:
        'Kerak tipis (5–10 km) namun padat (≈3,0 g/cm³) yang membentuk dasar samudra dunia, tersusun atas batuan basalt gelap kaya Silisium dan Magnesium (Sima) yang menunjam di zona subduksi.',
      theoryDetail: [
        'Lapisan Sima (Silisium–Magnesium) terus-menerus terbentuk baru dari magma mantel yang naik di punggung tengah samudra (mid-oceanic ridge) lalu mendingin cepat membentuk lava bantal dan batuan basalt gelap.',
        'Karena massa jenisnya (~3,0 g/cm³) lebih berat dibandingkan kerak benua (~2,7 g/cm³), saat lempeng samudra bertumbukan dengan lempeng benua ia akan menekuk dan menunjam ke bawah (subduksi) masuk kembali ke mantel bumi.',
        'Batas antara kerak (baik benua maupun samudra) dan mantel atas ditandai oleh Diskontinuitas Mohorovičić (Moho), di mana kecepatan gelombang seismik melonjak tajam karena perubahan kepadatan batuan.',
      ],
      realWorldAppearance:
        'Ketika tersingkap di pulau vulkanik samudra atau pantai tektonik, batuan kerak samudra tampak sebagai hamparan batu basalt berwarna abu-abu kehitaman yang sangat keras, padat, sering membentuk struktur tiang segi enam (columnar jointing) akibat pendinginan lava.',
      indonesiaContext:
        'Penunjaman Lempeng Samudra Indo-Australia ke bawah Lempeng Eurasia membentuk Palung Jawa sepanjang selatan Sumatera–Jawa–Nusa Tenggara serta memicu terbentuknya busur gunung api aktif dan gempa bumi besar di Indonesia.',
      metrics: [
        { label: 'Ketebalan Lapisan', value: '5 – 10 km', note: 'Jauh lebih tipis dari kerak benua' },
        { label: 'Massa Jenis', value: '±3,0 g/cm³', note: 'Padat sehingga menunjam saat subduksi' },
        { label: 'Batuan Dominan', value: 'Basalt & Gabro', note: 'Kaya Silisium (Si) & Magnesium (Mg)' },
        { label: 'Usia Geologis', value: '< 200 Juta Thn', note: 'Terus didaur ulang di zona subduksi' },
      ],
      keyProcesses: [
        'Pemekaran lantai samudra (seafloor spreading) menghasilkan kerak basalt baru.',
        'Subduksi lempeng samudra ke bawah lempeng benua membentuk palung laut dalam.',
        'Peleburan parsial (partial melting) kerak samudra bersuhu tinggi memasok magma ke busur gunung api.',
      ],
      realVisual: {
        imageUrl: '/assets/real/litosfer-subduksi-basalt.webp',
        fallbackGradient: 'linear-gradient(135deg, #111820 0%, #243442 50%, #0f1a24 100%)',
        caption: 'Singkapan batuan basalt gelap berstruktur kolom heksagonal, batuan khas penyusun kerak samudra (Sima).',
        credit: 'Observatorium Geosfer · Dokumentasi Batuan Basalt Samudra (Public Domain / CC)',
        observationGuide:
          'Perhatikan warna batuan yang jauh lebih gelap (abu-abu arang hingga hitam pekat) dibandingkan granit benua, dengan tekstur butiran kristal halus yang padat.',
        callouts: [
          {
            id: 'ks-c1',
            xPercent: 34,
            yPercent: 42,
            label: 'Batuan Basalt Gelap (Sima)',
            detail: 'Kaya mineral feromagnesian (besi dan magnesium) sehingga berwarna gelap dan bermassa jenis ~3,0 g/cm³.',
          },
          {
            id: 'ks-c2',
            xPercent: 66,
            yPercent: 56,
            label: 'Struktur Kekar Kolom',
            detail: 'Pola retakan prismatik yang terbentuk saat lava basaltik mendingin dan mengerut dengan cepat.',
          },
          {
            id: 'ks-c3',
            xPercent: 24,
            yPercent: 74,
            label: 'Kontak Air Laut & Erosi Marin',
            detail: 'Hantaman ombak samudra mengikis tebing basalt menjadi fragmen pasir hitam vulkanik-samudra.',
          },
        ],
      },
    },
    {
      id: 'gunung-api-vulkanisme',
      sphere: 'litosfer',
      name: 'Dapur Magma & Stratovolcano (Vulkanisme)',
      subtitle: 'Jalur Intrusi & Ekstrusi Magma Pembentuk Gunung Api Kerucut',
      rangeLabel: '0–35 km (Pipa Kepundan)',
      accentColor: '#F97316',
      anchor3D: [-0.6, 2.05, 0.6],
      cameraFocus3D: [-1.8, 3.2, 3.4],
      cameraTarget3D: [-0.5, 1.7, 0.4],
      summary:
        'Sistem geodinamika pergerakan magma pijar (700–1.300 °C) dari dapur magma melalui pipa kepundan (diatrema) menuju kawah puncak yang memicu erupsi efusif maupun eksplosif.',
      theoryDetail: [
        'Vulkanisme meliputi dua proses utama: intrusi magma (magma menyusup dan membeku di dalam kerak membentuk batolit, lakolit, sill, korok/dike, dan diatrema) serta ekstrusi magma (magma keluar ke permukaan sebagai lava, abu vulkanik, lapili, bom vulkanik, dan gas vulkanik).',
        'Gunung api tipe Strato (Stratovolcano) terbentuk dari selang-seling letusan eksplosif (piroklastik) dan efusif (lelehan lava) secara berulang, menghasilkan tubuh kerucut curam berlapis yang mendominasi Indonesia.',
        'Selain ancaman awan panas (pyroclastic flow) dan banjir lahar dingin, pelapukan abu vulkanik dalam jangka panjang menghasilkan tanah Andosol yang sangat subur sekaligus menyimpan cadangan energi panas bumi (geothermal).',
      ],
      realWorldAppearance:
        'Secara kasat mata, stratovolcano tampak sebagai kerucut pegunungan tinggi berlereng curam dengan kepulan asap belerang (solfatara) atau kolom abu kelabu pekat dari kawah puncak, serta pijar oranye-merah lava saat erupsi malam hari.',
      indonesiaContext:
        'Indonesia berada di Cincin Api Pasifik (Ring of Fire) dengan lebih dari 120 gunung api aktif tipe strato—seperti Gunung Merapi, Semeru, Bromo, Agung, Sinabung, hingga Gamalama di Maluku Utara—yang dipantau 24 jam oleh PVMBG melalui sistem MAGMA Indonesia.',
      metrics: [
        { label: 'Suhu Magma', value: '700 – 1.300 °C', note: 'Campuran batuan leleh, kristal, & gas' },
        { label: 'Tipe Dominan RI', value: 'Stratovolcano', note: 'Kerucut berlapis (efusif & eksplosif)' },
        { label: 'Kedalaman Dapur', value: '3 – 15 km', note: 'Reservoir magma di bawah kawah' },
        { label: 'Lembaga Pemantau', value: 'PVMBG (ESDM)', note: 'Peta KRB & aplikasi MAGMA Indonesia' },
      ],
      keyProcesses: [
        'Intrusi magma membentuk batolit, lakolit, sill, dike, dan diatrema di dalam kerak.',
        'Ekstrusi eksplosif dipicu magma kental bertekanan gas tinggi (H₂O, CO₂, SO₂).',
        'Pelapukan material piroklastik membentuk tanah vulkanik (Andosol) dan panas bumi.',
      ],
      realVisual: {
        imageUrl: '/assets/real/litosfer-vulkanisme.webp',
        fallbackGradient: 'linear-gradient(135deg, #1d1412 0%, #7c2d12 52%, #18181b 100%)',
        caption: 'Penampakan nyata aktivitas vulkanik stratovolcano dengan kawah aktif, kolom asap, dan pijar lava.',
        credit: 'Observatorium Geosfer · Dokumentasi Vulkanologi Indonesia (Public Domain / CC)',
        observationGuide:
          'Amati bentuk lereng kerucut yang curam berlapis, mulut kawah di puncak yang mengeluarkan uap/abu vulkanik, serta warna pijar oranye magma yang mencapai permukaan sebagai lava.',
        callouts: [
          {
            id: 'vk-c1',
            xPercent: 48,
            yPercent: 26,
            label: 'Kolom Abu & Gas Vulkanik',
            detail: 'Semburan uap air, SO₂, CO₂, dan debu vulkanik halus yang naik karena tekanan gas dapur magma.',
          },
          {
            id: 'vk-c2',
            xPercent: 52,
            yPercent: 52,
            label: 'Kawah Puncak & Pijar Lava',
            detail: 'Mulut pipa kepundan (diatrema) tempat magma pijar keluar ke permukaan sebagai lava bersuhu >800 °C.',
          },
          {
            id: 'vk-c3',
            xPercent: 28,
            yPercent: 72,
            label: 'Lereng Piroklastik Berlapis',
            detail: 'Tubuh gunung api strato yang tersusun dari endapan berulang abu letusan dan pembekuan aliran lava.',
          },
        ],
      },
    },
    {
      id: 'tektonisme-seisme',
      sphere: 'litosfer',
      name: 'Patahan, Lipatan & Hiposentrum Gempa (Seisme)',
      subtitle: 'Deformasi Orogenesa & Pelepasan Energi Gelombang Seismik',
      rangeLabel: '0–300 km (Zona Patahan)',
      accentColor: '#F59E0B',
      anchor3D: [0.6, 1.35, 1.1],
      cameraFocus3D: [2.2, 2.4, 3.8],
      cameraTarget3D: [0.5, 1.2, 0.8],
      summary:
        'Zona deformasi kulit bumi akibat tekanan tektonik yang melengkungkan batuan menjadi lipatan (antiklinal–sinklinal), mematahkan kerak menjadi sesar (horst, graben, strike-slip), dan melepaskan energi gempa dari hiposentrum.',
      theoryDetail: [
        'Gerak orogenesa berlangsung relatif cepat pada wilayah sempit: batuan sedimen yang lentur melengkung membentuk lipatan (puncak antiklinal dan lembah sinklinal), sedangkan batuan keras yang melewati batas elastisitasnya patah menjadi horst (blok naik), graben/slenk (blok turun), atau sesar geser mendatar (strike-slip fault).',
        'Pelepasan mendadak energi tegangan pada bidang patahan memicu seisme (gempa tektonik >90% kejadian gempa). Sumber getaran di bawah tanah disebut hiposentrum, sedangkan titik permukaan tepat tegak lurus di atasnya disebut episentrum.',
        'Gelombang seismik direkam oleh seismograf menjadi grafik seismogram. Magnitudo (Mw/Richter) mengukur energi di sumber gempa, sedangkan skala MMI (I–XII) mengukur tingkat kerusakan yang dirasakan manusia.',
      ],
      realWorldAppearance:
        'Di lapangan geologi nyata, bukti tektonisme tampak kasat mata berupa perlapisan batuan sedimen yang melengkung ekstrem seperti gelombang (lipatan) atau lapisan batuan yang terpotong dan bergeser tidak sejajar sepanjang bidang rekahan garis sesar.',
      indonesiaContext:
        'Kota Sorong dan Kepala Burung Papua Barat Daya dilalui patahan aktif geser mengiri sepanjang >1.000 km bernama Sesar Sorong (interaksi Lempeng Pasifik, Indo-Australia, dan Eurasia) yang rawan gempa dangkal (<60 km), sehingga warga wajib menguasai prosedur Drop, Cover, and Hold On.',
      metrics: [
        { label: 'Gempa Dangkal', value: '< 60 km', note: 'Daya rusak terkuat & potensi tsunami' },
        { label: 'Gelombang Tubuh', value: 'P (Padat-Cair) & S (Padat)', note: 'Alat pemetaan interior Bumi' },
        { label: 'Panjang Sesar Sorong', value: '> 1.000 km', note: 'Sesar geser mengiri aktif Papua–Maluku' },
        { label: 'Syarat Tsunami', value: 'Laut, <60 km, ≥M 7,0', note: 'Disertai pergeseran patahan vertikal' },
      ],
      keyProcesses: [
        'Folding (lipatan antiklinal–sinklinal) pada batuan sedimen plastis.',
        'Faulting (horst, graben, strike-slip) akibat tegangan melampaui elastisitas batuan.',
        'Rambatan gelombang P dan S dari hiposentrum menuju episentrum permukaan.',
      ],
      realVisual: {
        imageUrl: '/assets/real/litosfer-patahan.webp',
        fallbackGradient: 'linear-gradient(135deg, #27221d 0%, #6b5239 50%, #1c1917 100%)',
        caption: 'Singkapan nyata perlapisan batuan sedimen yang terlipat dan terpotong bidang patahan (sesar) geologi.',
        credit: 'Observatorium Geosfer · Dokumentasi Geologi Struktur Sesar & Lipatan (Public Domain / CC)',
        observationGuide:
          'Ikuti garis warna lapisan batuan dari kiri ke kanan: tampak jelas lapisan yang melengkung tajam (lipatan) dan terputus bergeser vertikal/miring sepanjang bidang sesar.',
        callouts: [
          {
            id: 'ts-c1',
            xPercent: 50,
            yPercent: 38,
            label: 'Bidang Patahan (Fault Plane)',
            detail: 'Garis retakan geologi tempat dua blok batuan kerak saling bergeser dan melepaskan energi gempa tektonik.',
          },
          {
            id: 'ts-c2',
            xPercent: 25,
            yPercent: 58,
            label: 'Lapisan Sedimen Terlipat',
            detail: 'Struktur antiklinal–sinklinal hasil tekanan horizontal dua arah (orogenesa) pada batuan sedimen.',
          },
          {
            id: 'ts-c3',
            xPercent: 76,
            yPercent: 64,
            label: 'Pergeseran Blok Batuan',
            detail: 'Ketidaksejajaran warna lapisan batuan di sisi kanan dan kiri membuktikan terjadinya dislokasi kerak bumi.',
          },
        ],
      },
    },
    {
      id: 'mantel-astenosfer',
      sphere: 'litosfer',
      name: 'Mantel Atas / Astenosfer & Arus Konveksi',
      subtitle: 'Lapisan Silikat Plastis Penggerak Lempeng Tektonik Bumi',
      rangeLabel: '70–660 km',
      accentColor: '#EA580C',
      anchor3D: [0.0, 0.45, 1.3],
      cameraFocus3D: [0.0, 1.8, 4.2],
      cameraTarget3D: [0.0, 0.4, 0.8],
      summary:
        'Bagian mantel atas (zona astenosfer 100–400 km) yang bersuhu 1.000–2.000 °C dan bersifat plastis/semi-cair, tempat berlangsungnya arus konveksi panas yang menggerakkan lempeng litosfer di atasnya.',
      theoryDetail: [
        'Secara keseluruhan, mantel Bumi membentang dari kedalaman ±70 km hingga 2.900 km dan menyusun ±82–84% total volume Bumi serta ±68% massa Bumi, tersusun atas batuan silikat kaya besi dan magnesium seperti peridotit dan mineral olivin.',
        'Pada kedalaman 100–400 km terdapat zona Astenosfer yang bersifat plastis dan lunak. Panas ekstrem dari inti Bumi memicu arus konveksi lambat: material mantel yang panas dan kurang rapat naik ke atas, menyebar di bawah kerak sambil mendorong lempeng tektonik, lalu mendingin dan turun kembali.',
        'Di bawah kedalaman 660 km hingga 2.900 km terdapat mantel bawah (mesosfer geologi) yang kembali padat dan kaku akibat tekanan sangat besar hingga bertemu Diskontinuitas Gutenberg.',
      ],
      realWorldAppearance:
        'Meski terletak puluhan hingga ratusan kilometer di bawah tanah, wujud material dan panas mantel dapat diamati secara kasat mata melalui batuan xenolit peridotit hijau-olivin yang terbawa erupsi serta aliran lava pijar kental bersuhu di atas 1.000 °C yang bergerak plastis.',
      indonesiaContext:
        'Arus konveksi di astenosfer menggerakkan Lempeng Indo-Australia ke utara (~7 cm/tahun) dan Lempeng Pasifik ke barat (~10 cm/tahun), menjadikan kepulauan Indonesia salah satu laboratorium tektonik paling dinamis di planet Bumi.',
      metrics: [
        { label: 'Zona Astenosfer', value: '100 – 400 km', note: 'Plastis/semi-cair penggerak lempeng' },
        { label: 'Total Mantel Bumi', value: '70 – 2.900 km', note: '±82–84% volume seluruh planet Bumi' },
        { label: 'Rentang Suhu', value: '1.000 – 3.000 °C', note: 'Meningkat mendekati batas inti luar' },
        { label: 'Mineral Utama', value: 'Peridotit & Olivin', note: 'Batuan silikat kaya Fe dan Mg' },
      ],
      keyProcesses: [
        'Arus konveksi termal lambat memindahkan panas dari batas inti menuju kerak.',
        'Gaya tarik lempeng (slab pull) dan dorongan punggung samudra (ridge push).',
        'Pemasok utama magma yang menerobos ke dapur magma gunung api.',
      ],
      realVisual: {
        imageUrl: '/assets/real/litosfer-mantel-magma.webp',
        fallbackGradient: 'linear-gradient(135deg, #3b0d06 0%, #c2410c 52%, #1c100d 100%)',
        caption: 'Visualisasi nyata pijar magma konvektif bersuhu tinggi dan kerak batuan silikat plastis yang merepresentasikan kondisi astenosfer.',
        credit: 'Observatorium Geosfer · Dokumentasi Magma & Peridotit Mantel (Public Domain / CC)',
        observationGuide:
          'Amati kontras antara retakan magma oranye-kuning menyala (zona panas naik) dengan permukaan kerak yang mendingin gelap di atasnya, persis seperti mekanisme sel konveksi mantel.',
        callouts: [
          {
            id: 'ma-c1',
            xPercent: 46,
            yPercent: 45,
            label: 'Aliran Konveksi Pijar (>1.100 °C)',
            detail: 'Material silikat panas bergerak plastis ke atas membawa energi termal dari dalam mantel.',
          },
          {
            id: 'ma-c2',
            xPercent: 26,
            yPercent: 68,
            label: 'Kerak Dingin & Kaku di Atasnya',
            detail: 'Permukaan yang lebih dingin membeku kaku dan terpecah menjadi lempeng yang terseret arus bawahnya.',
          },
          {
            id: 'ma-c3',
            xPercent: 74,
            yPercent: 34,
            label: 'Zona Regangan & Pelelehan Parsial',
            detail: 'Penurunan tekanan saat material mantel naik memicu peleburan parsial yang menghasilkan magma.',
          },
        ],
      },
    },
    {
      id: 'inti-luar',
      sphere: 'litosfer',
      name: 'Inti Luar Cair (Geodinamo Medan Magnet)',
      subtitle: 'Lautan Logam Besi–Nikel Cair Pembangkit Perisai Magnetosfer',
      rangeLabel: '2.900–5.150 km',
      accentColor: '#FBBF24',
      anchor3D: [-0.7, -0.55, 1.1],
      cameraFocus3D: [-2.2, 0.6, 3.8],
      cameraTarget3D: [-0.5, -0.5, 0.6],
      summary:
        'Lapisan logam Besi (Fe) dan Nikel (Ni) berwujud cair kental setebal ±2.200 km bersuhu 4.000–5.000 °C yang arus konveksinya membangkitkan medan magnet Bumi (geodinamo).',
      theoryDetail: [
        'Batas atas inti luar pada kedalaman ±2.900 km disebut Diskontinuitas Gutenberg. Pada kedalaman ini, gelombang seismik sekunder (Gelombang S) mendadak berhenti merambat dan Gelombang P melambat drastis—bukti geofisika tak terbantahkan bahwa inti luar berwujud cair.',
        'Suhu ekstrem 4.000–5.000 °C di kedalaman ini melampaui titik leleh logam besi-nikel pada tekanan setempat sehingga seluruh lapisan berada dalam fase fluida logam penghantar listrik.',
        'Kombinasi arus konveksi logam cair, aliran panas dari inti dalam, dan efek rotasi Bumi (gaya Coriolis) menciptakan efek geodinamo yang menghasilkan medan magnet Bumi (magnetosfer) pelindung atmosfer dari badai radiasi angin matahari.',
      ],
      realWorldAppearance:
        'Karena berada 2.900 km di bawah permukaan (jauh di luar jangkauan pengeboran terdalam manusia, Kola Superdeep Borehole 12,26 km), visualisasi ilmiah inti luar digambarkan sebagai pusaran logam besi-nikel cair pijar kuning-emas keoranyean yang berputar dinamis membentuk garis-garis medan magnet.',
      indonesiaContext:
        'Perisai medan magnet dari inti luar menjaga atmosfer tropis Indonesia tidak terkikis angin matahari, sekaligus menjadi dasar navigasi kompas pelayaran nusantara dan satelit komunikasi nasional di orbit ekuator.',
      metrics: [
        { label: 'Kedalaman', value: '2.900 – 5.150 km', note: 'Tebal lapisan ±2.250 km' },
        { label: 'Wujud Fisik', value: 'Cair Kental (Fluida)', note: 'Terbukti dari berhentinya Gelombang S' },
        { label: 'Suhu Lapisan', value: '4.000 – 5.000 °C', note: 'Melampaui titik leleh Fe–Ni setempat' },
        { label: 'Fungsi Vital', value: 'Efek Geodinamo', note: 'Pembangkit medan magnet pelindung Bumi' },
      ],
      keyProcesses: [
        'Diskontinuitas Gutenberg (2.900 km) memblokir Gelombang S dan membiaskan Gelombang P.',
        'Konveksi logam cair Fe–Ni yang dipuntir rotasi Bumi menghasilkan arus listrik raksasa.',
        'Induksi elektromagnetik membentuk magnetosfer penangkis badai matahari.',
      ],
      realVisual: {
        imageUrl: '/assets/real/litosfer-inti-luar.webp',
        fallbackGradient: 'linear-gradient(135deg, #451a03 0%, #d97706 52%, #1e130c 100%)',
        caption: 'Visualisasi ilmiah arus konveksi logam besi-nikel cair di Inti Luar pembangkit efek geodinamo medan magnet Bumi.',
        credit: 'Observatorium Geosfer · Visualisasi Ilmiah Geofisika Inti Luar',
        observationGuide:
          'Amati pola pusaran fluida logam pijar kuning-oranye yang melingkar akibat rotasi Bumi; aliran konduktor listrik inilah yang membangkitkan garis medan magnet planet kita.',
        callouts: [
          {
            id: 'il-c1',
            xPercent: 32,
            yPercent: 36,
            label: 'Pusaran Fluida Fe–Ni Cair',
            detail: 'Logam besi dan nikel cair bersuhu ~4.500 °C yang berkonveksi cepat karena beda suhu dengan inti dalam.',
          },
          {
            id: 'il-c2',
            xPercent: 64,
            yPercent: 48,
            label: 'Pembentukan Medan Geodinamo',
            detail: 'Gerakan rotasional fluida logam menghantarkan arus listrik dan membangkitkan magnetosfer pelindung Bumi.',
          },
          {
            id: 'il-c3',
            xPercent: 45,
            yPercent: 78,
            label: 'Batas Diskontinuitas Gutenberg',
            detail: 'Zona transisi pada kedalaman 2.900 km tempat Gelombang S terhenti karena tidak dapat menembus zat cair.',
          },
        ],
      },
    },
    {
      id: 'inti-dalam',
      sphere: 'litosfer',
      name: 'Inti Dalam Padat (Kristal Fe–Ni)',
      subtitle: 'Bola Logam Pejal Bertekanan >3,6 Juta Atmosfer di Pusat Bumi',
      rangeLabel: '5.150–6.371 km',
      accentColor: '#FEF08A',
      anchor3D: [0.0, -1.25, 0.7],
      cameraFocus3D: [0.0, 0.2, 3.6],
      cameraTarget3D: [0.0, -1.1, 0.3],
      summary:
        'Pusat terdalam Bumi berupa bola logam padat Besi (Fe) dan Nikel (Ni) berjari-jari ±1.220 km dengan suhu 5.000–6.000 °C yang tetap pejal akibat tekanan gravitasi ekstrem >3,6 juta atmosfer.',
      theoryDetail: [
        'Inti dalam dibatasi dari inti luar oleh Diskontinuitas Lehmann pada kedalaman ±5.150 km. Keberadaannya dibuktikan oleh pemantulan dan percepatan kembali Gelombang P yang menembus pusat Bumi (ditemukan seismolog Inge Lehmann pada 1936).',
        'Mengapa inti dalam tetap berwujud padat padahal suhunya (±5.000–6.000 °C, setara permukaan Matahari) jauh lebih panas daripada inti luar? Secara fisika, titik leleh logam naik drastis di bawah tekanan ekstrem. Beban seluruh lapisan Bumi di atasnya menghasilkan tekanan >3,6 juta atm (360 GPa) yang memaksa atom Fe–Ni terkunci dalam kisi kristal padat berkerapatan 12,8–13,1 g/cm³.',
        'Inti dalam perlahan mendingin dan mengkristal seiring umur Bumi, melepaskan panas laten yang menjadi bahan bakar utama arus konveksi inti luar (geodinamo) dan mantel bumi.',
      ],
      realWorldAppearance:
        'Sebagai zona terdalam yang tidak dapat diakses kamera optik, inti dalam direpresentasikan secara ilmiah sebagai bola kristal besi-nikel padat berpijar putih-kuning sangat terang berkerapatan ekstrem di jantung planet.',
      indonesiaContext:
        'Energi panas internal yang mengalir keluar dari inti dalam menuju mantel menjadi motor utama dinamika lempeng dan vulkanisme yang membentuk kepulauan subur Indonesia dari Sumatera hingga Papua.',
      metrics: [
        { label: 'Kedalaman & Radius', value: '5.150 – 6.371 km', note: 'Jari-jari ±1.220 km (hampir seukuran Bulan)' },
        { label: 'Suhu Pusat Bumi', value: '5.000 – 6.000 °C', note: 'Setara suhu permukaan Matahari' },
        { label: 'Tekanan Ekstrem', value: '> 3,6 Juta atm', note: 'Memaksa logam Fe–Ni tetap berwujud padat' },
        { label: 'Massa Jenis', value: '12,8 – 13,1 g/cm³', note: 'Komposisi paduan kristal Besi & Nikel' },
      ],
      keyProcesses: [
        'Diskontinuitas Lehmann (5.150 km) mempercepat kembali rambatan Gelombang P.',
        'Kristalisasi lambat besi-nikel melepaskan panas laten ke inti luar cair.',
        'Pusat massa gravitasi dan sumber energi panas internal planet Bumi.',
      ],
      realVisual: {
        imageUrl: '/assets/real/litosfer-inti-dalam.webp',
        fallbackGradient: 'linear-gradient(135deg, #713f12 0%, #facc15 50%, #422006 100%)',
        caption: 'Visualisasi ilmiah inti kristal Besi–Nikel padat bertekanan ekstrem di pusat Bumi pada kedalaman 5.150–6.371 km.',
        credit: 'Observatorium Geosfer · Visualisasi Ilmiah Geofisika Inti Dalam',
        observationGuide:
          'Perhatikan inti pusat berpijar putih-keemasan yang padat dan terkompresi oleh tekanan gravitasi dari segala arah, dikelilingi batas cair inti luar (Diskontinuitas Lehmann).',
        callouts: [
          {
            id: 'id-c1',
            xPercent: 50,
            yPercent: 48,
            label: 'Kisi Kristal Fe–Ni Padat',
            detail: 'Tekanan >3,6 juta atm menaikkan titik leleh besi-nikel sehingga tetap padat meski bersuhu ~6.000 °C.',
          },
          {
            id: 'id-c2',
            xPercent: 26,
            yPercent: 32,
            label: 'Diskontinuitas Lehmann',
            detail: 'Bidang batas 5.150 km tempat Gelombang P memantul dan kembali mengalami percepatan.',
          },
          {
            id: 'id-c3',
            xPercent: 74,
            yPercent: 68,
            label: 'Pelepasan Panas Laten',
            detail: 'Energi termal dari pendinginan inti dalam menggerakkan konveksi inti luar dan mantel bumi.',
          },
        ],
      },
    },
  ],
  deepTopics: [
    {
      id: 'siklus-batuan',
      title: 'Siklus Batuan (Beku, Sedimen, & Metamorf)',
      badge: 'E.4.1 · Petrologi',
      summary:
        'Seluruh batuan penyusun litosfer tidak statis, melainkan terus didaur ulang selama jutaan tahun antara magma, batuan beku, batuan sedimen, dan batuan metamorf melalui proses pendinginan, pelapukan, litifikasi, metamorfosis, dan peleburan.',
      bullets: [
        'Batuan Beku (Igneous Rock): Hasil pembekuan magma. Meliputi beku dalam/plutonik berkristal besar (granit, gabro), beku gang/korok berkristal porfiritik (porfir granit), dan beku luar/ekstrusif berkristal halus/amorf (basal, andesit, obsidian, pumice).',
        'Batuan Sedimen (Sedimentary Rock): Hasil pelapukan, pengangkutan, pengendapan, serta pemadatan (kompaksi) dan perekatan (sementasi/litifikasi). Dibagi menjadi sedimen klastik (konglomerat, breksi, batu pasir, batu serpih/lempung), kimiawi (stalaktit, stalagmit, halit), dan organik (batu gamping/limestone, batu bara).',
        'Batuan Metamorf / Malihan (Metamorphic Rock): Perubahan batuan asal karena suhu/tekanan tinggi tanpa meleleh total—meliputi metamorf kontak (batu gamping → marmer; batu pasir → kuarsit), dinamo berfoliasi atau berlapis halus (batu serpih/lempung → batu sabak/slate), dan regional (genes/gneiss, sekis).',
        'Jalur Siklus & Jalur Pintas: Magma → batuan beku → melapuk & terlitifikasi menjadi sedimen → tertekan & memanas menjadi metamorf → meleleh (melting) di zona subduksi menjadi magma kembali; atau metamorf langsung melapuk kembali menjadi sedimen.',
      ],
      indonesiaExample:
        'Kepulauan karst Wayag dan Piaynemo di Raja Ampat (Papua Barat Daya) tersusun atas batu gamping sedimen organik terumbu purba yang terangkat tektonik; sementara di perbukitan Kota Sorong tersingkap lapisan batu pasir, konglomerat, dan batuan metamorf tua.',
    },
    {
      id: 'tektonisme-epiro-oro',
      title: 'Tektonisme: Epirogenesa & Orogenesa (Lipatan & Patahan)',
      badge: 'E.4.2 · Tenaga Endogen',
      summary:
        'Tektonisme adalah tenaga dari dalam Bumi yang mengubah letak (dislokasi) dan bentuk (deformasi) kulit bumi akibat pergerakan lempeng tektonik, membangun relief awal pegunungan, lembah, dan daratan.',
      bullets: [
        'Epirogenesa Positif: Gerak turunnya daratan secara sangat lambat pada wilayah luas sehingga permukaan laut tampak naik (contoh: kawasan Kepulauan Maluku bagian barat daya & Laut Banda).',
        'Epirogenesa Negatif: Gerak naiknya daratan secara lambat pada wilayah luas sehingga permukaan laut tampak surut dan muncul teras pantai bertingkat (contoh: Pulau Buton, Pulau Timor, pesisir utara Papua).',
        'Orogenesa Lipatan (Folding): Tekanan horizontal cepat pada batuan sedimen plastis membentuk puncak lipatan (antiklinal) dan lembah lipatan (sinklinal) seperti Pegunungan Bukit Barisan dan Pegunungan Tengah Papua.',
        'Orogenesa Patahan (Faulting): Batuan keras yang retak dan bergeser menghasilkan blok naik (horst), blok turun (graben/slenk seperti Lembah Semangko), serta sesar geser mendatar (strike-slip fault) seperti Sesar Sorong, Sesar Sumatera, dan Sesar Palu-Koro. Secara global, interaksi antar lempeng membentuk batas konvergen (bertumbukan/subduksi), divergen (saling menjauh), transform (sesar geser), serta titik panas (hotspot) di tengah lempeng.',
      ],
      indonesiaExample:
        'Sesar Sorong adalah sesar geser mengiri aktif sepanjang >1.000 km yang melintasi Kepala Burung Papua Barat Daya hingga Maluku akibat dorongan Lempeng Pasifik terhadap Indo-Australia dan Eurasia.',
    },
    {
      id: 'vulkanisme-intrusi-ekstrusi',
      title: 'Vulkanisme: Intrusi, Ekstrusi Magma & Tipe Gunung Api',
      badge: 'E.4.2 · Vulkanologi',
      summary:
        'Aktivitas pergerakan magma dari mantel atas menembus kerak bumi, baik membeku di bawah permukaan (intrusi/plutonisme) maupun meletus keluar sebagai erupsi gunung api (ekstrusi).',
      bullets: [
        'Bentukan Intrusi Magma: Batolit (dapur magma raksasa membeku), Lakolit (kubah cembung mengangkat lapisan atas), Sill (keping sejajar perlapisan), Korok/Dike (menerobos memotong lapisan), dan Diatrema (batuan pengisi pipa kepundan).',
        'Sifat Erupsi: Erupsi efusif berupa lelehan lava tenang (magma encer, gas rendah), sedangkan erupsi eksplosif berupa ledakan dahsyat akibat viskositas tinggi dan kandungan silika tinggi (SiO₂ > 65%) yang menyemburkan awan panas piroklastik (wedhus gembel), abu, lapili, dan bom vulkanik. Letusan besar dapat membentuk cekungan kawah raksasa (kaldera), diikuti gejala pasca-vulkanik seperti fumarol (uap air panas) dan solfatara (gas belerang).',
        'Tiga Tipe Gunung Api & Status PVMBG: Perisai/Shield (lereng landai seperti Mauna Loa Hawaii), Maar (kawah corong tunggal seperti Lamongan), dan Strato/Kerucut (berlapis-lapis curam—tipe dominan di Indonesia). Tingkat aktivitas dipantau dalam Level I–IV (Normal, Waspada, Siaga, Awas) dengan zona bahaya tertinggi pada Kawasan Rawan Bencana III (KRB III).',
        'Dampak Ganda: Risiko awan panas, hujan abu, gas beracun, dan banjir lahar dingin; namun di sisi lain menyuburkan tanah (Andosol), menyediakan sumber energi panas bumi (geothermal), dan bahan bangunan.',
      ],
      indonesiaExample:
        'Gunung Merapi (DIY–Jateng), Semeru (Jatim), Kerinci (Sumatera), Agung (Bali), dan Gamalama (Maluku Utara) adalah stratovolcano aktif Indonesia pada sabuk Cincin Api Pasifik.',
    },
    {
      id: 'seisme-mitigasi',
      title: 'Seisme (Gempa Bumi), Gelombang Seismik & Mitigasi Bencana',
      badge: 'E.4.2 · Mitigasi',
      summary:
        'Getaran kulit bumi akibat pelepasan mendadak energi elastis litosfer yang merambat dari hiposentrum menuju episentrum, menuntut literasi keselamatan berbasis sains.',
      bullets: [
        'Klasifikasi Penyebab: Gempa tektonik (>90% gempa dunia, termasuk gempa megathrust di zona subduksi dan sesar darat), gempa vulkanik (aktivitas magma gunung api), dan gempa runtuhan/terban (runtuhnya gua kapur karst atau tambang).',
        'Kedalaman, Pengukuran & Bahaya Sekunder: Gempa dangkal (<60 km, paling merusak), menengah (60–300 km), dan dalam (>300 km). Dicatat seismograf menjadi seismogram; energi diukur dengan Magnitudo (Mw/Richter) dan kerusakan dengan Skala MMI (I–XII). Peta guncangan menampilkan garis isoseista (intensitas sama) dan zona kerusakan terparah pleistoseista; pada tanah aluvial jenuh air, guncangan kuat dapat memicu likuefaksi (tanah kehilangan daya dukung seperti cairan).',
        'Syarat Tsunami Tektonik: Episentrum di dasar laut, hiposentrum dangkal (<60 km), magnitudo besar (≥M 7,0), serta mekanisme patahan vertikal (sesar naik/turun) yang memindahkan kolom air laut.',
        'Prosedur Keselamatan 3 Tahap: Pra-bencana (amankan lemari & kenali jalur evakuasi), Saat Gempa (terapkan Drop, Cover, and Hold On di bawah meja kokoh—jangan berlari di tangga!), dan Pasca-gempa (evakuasi tertib ke titik kumpul terbuka & pantau info resmi BMKG).',
      ],
      indonesiaExample:
        'Di Kota Sorong yang dilalui Sesar Sorong, kesiapsiagaan gempa dangkal di ruang kelas bertingkat SMA Shine High School menekankan aturan emas Drop, Cover, and Hold On sebelum evakuasi tertib.',
    },
    {
      id: 'tenaga-eksogen',
      title: 'Tenaga Eksogen: Pelapukan, Erosi, Mass Wasting & Sedimentasi',
      badge: 'E.4.3 · Geomorfologi',
      summary:
        'Kekuatan perombak dan pemahat permukaan Bumi yang berasal dari luar kerak (air, angin, gelombang, es, suhu, gravitasi, dan organisme) untuk meratakan relief yang dibangun tenaga endogen.',
      bullets: [
        'Pelapukan (Weathering — In Situ): Pelapukan fisik/mekanis (perubahan suhu, frost wedging), kimiawi (hidrolisis, oksidasi, dan karstifikasi yaitu pelarutan batu gamping CaCO₃ oleh air hujan yang mengandung asam karbonat lemah pembentuk gua karst/stalaktit/stalagmit seperti di Gunungkidul), serta biologis (akar pohon, lumut kerak).',
        'Erosi (Pengikisan & Pemindahan): Ablasi oleh air hujan/sungai (percik → lembar → alur → parit → ngarai), Abrasi oleh gelombang laut (cliff, gua laut, sea stack), Deflasi/Korasi oleh angin (batu jamur), dan Eksarasi oleh gletser (lembah U, fjord).',
        'Mass Wasting: Gerakan massa tanah/batuan menuruni lereng langsung karena gaya gravitasi—meliputi tanah longsor (landslide, sering diawali gejala retakan melengkung menyerupai tapal kuda di lereng), aliran lumpur (mudflow), rayapan tanah (soil creep), dan jatuhan batu (rockfall).',
        'Sedimentasi (Pengendapan): Fluvial (delta, dataran banjir), Marin (pantai pasir, spit, tombolo), Aeolis (gumuk pasir/sand dunes seperti Parangtritis), dan Glasial (morena).',
      ],
      indonesiaExample:
        'Penggundulan vegetasi di lereng perbukitan Kota Sorong saat musim hujan memicu erosi alur dan mass wasting (longsor), lalu lumpurnya terbawa ke hilir mendangkalkan Sungai Remu hingga memicu banjir.',
    },
    {
      id: 'pedosfer-tanah-indonesia',
      title: 'Pedosfer: Profil Horizon Tanah (O–A–E–B–C–R) & Jenis Tanah Indonesia',
      badge: 'E.4.4 · Pedologi',
      summary:
        'Tanah (pedosfer) tersusun atas ~45% mineral, ~5% humus organik, ~25% air, dan ~25% udara, terbentuk oleh lima faktor pedogenesis Hans Jenny: Iklim, Organisme, Bahan Induk, Topografi, dan Waktu.',
      bullets: [
        'Profil Horizon Vertikal: Horizon O (serasah & humus organik), Horizon A / Topsoil (gelap kaya humus, paling subur), Horizon E (zona eluviasi/pencucian mineral oleh air hujan), Horizon B / Subsoil (penimbunan liat & oksida besi), Horizon C (regolit batuan lapuk), dan Horizon R (bedrock batuan induk pejal).',
        'Tanah Subur Utama: Andosol (abu vulkanik hitam gembur di Jawa–Sumatera–Bali–Sulut untuk sayuran/kopi/teh) dan Aluvial (endapan lumpur sungai di dataran rendah termasuk DAS Remu Sorong & Aimas untuk padi/pangan).',
        'Tanah Masam & Tropis Basah: Podsolik Merah Kuning (pencucian hara/leaching di iklim hujan tinggi, mendominasi perbukitan Papua, Kalimantan, Sumatera) serta Organosol/Gambut (sisa tumbuhan rawa hitam, sangat asam, penyimpan karbon vital di Sumatera, Kalimantan, & pesisir selatan Papua).',
        'Tanah Lainnya: Latosol (pelapukan lanjut kaya besi/aluminium), Mediteran & Rendzina (pelapukan batu kapur/karst seperti Jawa Timur, NTT, & Raja Ampat), serta Regosol/Litosol (pasir pantai Sorong & lereng berbatu muda).',
      ],
      indonesiaExample:
        'Perbukitan di Kota Sorong didominasi tanah Podsolik Merah Kuning akibat curah hujan tropis tinggi (leaching), sementara lembah Sungai Remu dan dataran Aimas menyimpan tanah Aluvial yang subur untuk hortikultura.',
    },
    {
      id: 'konservasi-tanah-lembaga',
      title: 'Konservasi Tanah (Vegetatif, Mekanik, Kimia) & Lembaga Data Geologi',
      badge: 'E.4.5 · Tata Ruang',
      summary:
        'Pembentukan 1 cm topsoil butuh puluhan hingga ratusan tahun, sehingga pemanfaatan lahan harus dipadukan dengan teknik konservasi tanah dan peta resmi lembaga geologi Indonesia.',
      bullets: [
        'Metode Vegetatif: Reboisasi/penghijauan, tanaman penutup tanah (cover crop seperti leguminosae & rumput vetiver), penanaman berjalur kontur (contour strip cropping), pergiliran tanaman (crop rotation), dan pemecah angin (windbreak).',
        'Metode Mekanik / Sipil Teknis: Terasering/sengkedan (memperpendek lereng & memperlambat runoff), pengolahan tanah mengikuti garis kontur (contour plowing), saluran pembuangan air (SPA), lubang biopori/sumur resapan, dinding penahan, dan check dam.',
        'Metode Kimia: Pemberian bahan pembenah tanah (soil conditioner) seperti kapur pertanian (dolomit) untuk menaikkan pH tanah masam Podsolik Merah Kuning dan gambut.',
        'Lembaga Data Geologi: Badan Geologi ESDM (Peta Geologi & Hidrogeologi), PVMBG (Peta Zona Kerentanan Gerakan Tanah, Peta KRB Gunung Api, aplikasi MAGMA Indonesia), dan BIG (Peta RBI & DEMNAS) — dimanfaatkan BNPB/BPBD, PUPR, dan Bappeda untuk RTRW aman bencana.',
      ],
      indonesiaExample:
        'Pencegahan longsor lereng permukiman di Kota Sorong memadukan rumput vetiver (vegetatif), terasering + drainase kedap (mekanik), serta kepatuhan terhadap Peta Zona Kerentanan Gerakan Tanah PVMBG dan arahan BPBD.',
    },
  ],
  glossary: [
    { term: 'Astenosfer', definition: 'Zona mantel atas (100–400 km) yang bersifat plastis/semi-cair tempat arus konveksi panas menggerakkan lempeng tektonik.' },
    { term: 'Diskontinuitas Gutenberg', definition: 'Bidang batas antara mantel bawah dan inti luar pada kedalaman ±2.900 km tempat gelombang seismik S terhenti.' },
    { term: 'Diskontinuitas Lehmann', definition: 'Bidang batas antara inti luar cair dan inti dalam padat pada kedalaman ±5.150 km yang mempercepat kembali gelombang P.' },
    { term: 'Diskontinuitas Mohorovičić (Moho)', definition: 'Bidang batas antara kerak bumi dan mantel atas (±5–70 km) yang ditandai lonjakan kecepatan gelombang seismik.' },
    { term: 'Epirogenesa & Orogenesa', definition: 'Epirogenesa adalah gerak naik-turun daratan lambat di wilayah luas; orogenesa adalah gerak tektonik cepat di wilayah sempit pembentuk pegunungan lipatan dan patahan.' },
    { term: 'Hiposentrum & Episentrum', definition: 'Hiposentrum adalah pusat sumber gempa di dalam bumi; episentrum adalah titik permukaan tepat tegak lurus di atas hiposentrum.' },
    { term: 'Horst & Graben (Slenk)', definition: 'Blok kerak bumi yang terangkat tinggi (horst) dan blok yang amblas membentuk lembah (graben) akibat gaya patahan vertikal.' },
    { term: 'Kerak Sial & Sima', definition: 'Sial adalah kerak benua kaya Silisium–Aluminium (granit, ~2,7 g/cm³); Sima adalah kerak samudra kaya Silisium–Magnesium (basalt, ~3,0 g/cm³).' },
    { term: 'Leaching', definition: 'Proses pencucian unsur hara dan mineral dari lapisan tanah atas ke lapisan bawah akibat peresapan air hujan tropis yang tinggi.' },
    { term: 'Litifikasi', definition: 'Proses pemadatan (kompaksi) dan perekatan (sementasi) material sedimen lepas menjadi batuan sedimen yang kompak dan keras.' },
    { term: 'Likuefaksi', definition: 'Fenomena tanah aluvial/berpasir jenuh air kehilangan daya dukung dan bersifat seperti cairan saat diguncang gempa kuat.' },
    { term: 'Karstifikasi', definition: 'Pelarutan kimiawi batu gamping (CaCO₃) oleh air hujan yang mengandung asam karbonat lemah, membentuk gua, dolina, dan sungai bawah tanah (contoh: Gunungkidul).' },
    { term: 'Mass Wasting', definition: 'Perpindahan massa tanah, batuan, atau puing menuruni lereng secara langsung karena tarikan gravitasi (seperti tanah longsor dan soil creep).' },
    { term: 'Pedogenesis', definition: 'Proses pembentukan tanah yang dikendalikan oleh lima faktor: iklim, organisme, bahan induk, topografi, dan waktu.' },
    { term: 'PVMBG & MAGMA Indonesia', definition: 'Pusat Vulkanologi dan Mitigasi Bencana Geologi (Badan Geologi ESDM) beserta portal real-time pemantau gunung api, gempa, dan gerakan tanah.' },
    { term: 'Sesar Geser (Strike-Slip Fault)', definition: 'Bidang patahan tempat dua blok kerak bergeser horizontal saling berlawanan arah, contohnya Sesar Sorong.' },
  ],
  quickChecks: [
    {
      id: 'qc-lit-1',
      question:
        'Lubang pengeboran terdalam manusia baru mencapai 12,26 km. Bukti geofisika utama yang memastikan Inti Luar Bumi berwujud cair pada kedalaman ±2.900 km adalah ....',
      options: [
        'Gelombang seismik sekunder (Gelombang S) berhenti merambat secara tiba-tiba pada Diskontinuitas Gutenberg',
        'Suhu udara di permukaan samudra meningkat drastis di atas garis khatulistiwa',
        'Batuan granit dari kerak benua langsung berubah menjadi batu kapur di kedalaman 70 km',
        'Medan gravitasi bumi hilang sepenuhnya di bawah lapisan mantel atas',
      ],
      correctIndex: 0,
      explanation:
        'Secara fisika, Gelombang S bersifat transversal sehingga hanya mampu merambat di medium padat. Terhentinya Gelombang S pada kedalaman ±2.900 km (Diskontinuitas Gutenberg) membuktikan bahwa Inti Luar berwujud cair.',
    },
    {
      id: 'qc-lit-2',
      question:
        'Ketika Lempeng Samudra Indo-Australia bertumbukan dengan Lempeng Benua Eurasia, kerak samudra (Sima) selalu menunjam ke bawah kerak benua (Sial) karena ....',
      options: [
        'Kerak samudra lebih tebal hingga 70 km sehingga mendorong dirinya ke bawah',
        'Kerak samudra tersusun atas basalt kaya Si–Mg yang bermassa jenis lebih berat (~3,0 g/cm³) daripada granit benua (~2,7 g/cm³)',
        'Kerak benua seluruhnya terdiri atas air laut yang membeku di kutub',
        'Kerak samudra tidak berada di atas lapisan astenosfer',
      ],
      correctIndex: 1,
      explanation:
        'Kerak samudra (Sima) didominasi batuan basalt bermassa jenis ±3,0 g/cm³, lebih berat dibandingkan kerak benua (Sial) berbatuan granit (±2,7 g/cm³), sehingga lempeng samudra menekuk dan tersubduksi.',
    },
    {
      id: 'qc-lit-3',
      question:
        'Meskipun suhu Inti Dalam Bumi mencapai ±5.000–6.000 °C (lebih panas dari Inti Luar), wujudnya tetap padat pejal karena ....',
      options: [
        'Komposisi utamanya adalah batuan gamping dan pasir kuarsa yang tidak bisa meleleh',
        'Inti dalam didinginkan oleh aliran air tanah artesis dari dasar samudra',
        'Rotasi bumi menghentikan seluruh pergerakan atom di pusat bumi',
        'Tekanan gravitasi ekstrem (>3,6 juta atm) dari seluruh lapisan di atasnya menaikkan titik leleh logam Fe–Ni',
      ],
      correctIndex: 3,
      explanation:
        'Titik leleh logam meningkat drastis seiring naiknya tekanan. Tekanan hidrostatis >3,6 juta atmosfer di pusat Bumi mengunci atom Besi dan Nikel tetap dalam struktur kristal padat.',
    },
    {
      id: 'qc-lit-4',
      question:
        'Batu gamping organik pembentuk gugusan pulau karst Raja Ampat apabila mengalami suhu dan tekanan sangat tinggi di dalam kerak bumi dalam waktu lama akan bermetamorfosis menjadi ....',
      options: [
        'Batu basal (batuan beku luar)',
        'Batu konglomerat (sedimen klastik)',
        'Batu marmer (batuan metamorf kontak)',
        'Batu apung / pumice (piroklastik)',
      ],
      correctIndex: 2,
      explanation:
        'Batu gamping (limestone) yang mengalami paparan suhu dan tekanan tinggi (metamorfosis kontak/termal) berubah tekstur kristalnya menjadi batu marmer yang termasuk batuan metamorf.',
    },
    {
      id: 'qc-lit-5',
      question:
        'Kombinasi metode konservasi tanah yang paling tepat untuk melindungi lereng perbukitan curam bertanah Podsolik Merah Kuning di Kota Sorong agar tahan longsor sekaligus lebih subur adalah ....',
      options: [
        'Membajak tanah lurus searah lereng dan membuang seluruh vegetasi rumput',
        'Terasering + drainase lereng (mekanik), penanaman rumput vetiver/cover crop (vegetatif), dan kapur dolomit (kimia)',
        'Penimbunan rawa pesisir dan pembakaran serasah daun di puncak bukit',
        'Pengerukan dasar sungai tanpa membangun penahan lereng di hulu',
      ],
      correctIndex: 1,
      explanation:
        'Terasering & drainase (mekanik) memperlambat runoff, rumput vetiver/cover crop (vegetatif) mengikat tanah dengan akar rapat, dan kapur dolomit (kimia) menetralkan pH tanah Podsolik Merah Kuning yang masam.',
    },
  ],
};
