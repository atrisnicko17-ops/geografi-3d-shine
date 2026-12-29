import type { SphereCurriculumModule } from '../types/geosfer';

export const ATMOSFER_MODULE: SphereCurriculumModule = {
  id: 'atmosfer',
  babLabel: 'Bab 5 · Geografi Fase E',
  title: 'Dinamika Atmosfer, Cuaca & Iklim Global',
  heroTagline:
    'Menjelajahi lima lapisan pelindung udara dari troposfer hingga eksosfer, dinamika awan, klasifikasi iklim Indonesia, ENSO, hingga mitigasi perubahan iklim bersama BMKG.',
  accentHex: '#38BDF8',
  learningObjectives: [
    'E.5.1 Menjelaskan komposisi gas serta karakteristik suhu, ketinggian, dan fungsi lima lapisan atmosfer (troposfer, stratosfer, mesosfer, termosfer/ionosfer, eksosfer).',
    'E.5.2 Menguraikan pengukuran enam unsur cuaca (suhu, tekanan, kelembapan, angin, awan, curah hujan), menerapkan gradien termis (lapse rate), serta menginterpretasi data cuaca harian.',
    'E.5.3 Menjelaskan lima sistem klasifikasi iklim (Matahari, Koppen, Schmidt–Ferguson, Oldeman, Junghuhn) serta dinamika iklim global (El Niño, La Niña, Indian Ocean Dipole).',
    'E.5.4 Mengaitkan karakteristik iklim tropis–muson–laut Indonesia dengan sektor pertanian, kelautan, penerbangan, dan kesehatan masyarakat.',
    'E.5.5 Menguraikan dampak perubahan iklim global, strategi aksi rendah karbon, serta peran lembaga data atmosfer (BMKG, BRIN, KLHK) dan literasi anti-hoaks cuaca.',
  ],
  layers: [
    {
      id: 'troposfer',
      sphere: 'atmosfer',
      name: 'Troposfer — Pusat Cuaca & Awan',
      subtitle: 'Lapisan Terpadat Penopang Pernapasan & Gejala Cuaca Harian',
      rangeLabel: '0–12 km',
      accentColor: '#38BDF8',
      anchor3D: [0.0, -2.0, 1.1],
      cameraFocus3D: [0.0, -1.6, 4.4],
      cameraTarget3D: [0.0, -2.0, 0.0],
      summary:
        'Lapisan atmosfer paling bawah (0–12 km; mencapai ±16–18 km di ekuator) yang menampung 75–80% massa udara dan hampir seluruh uap air Bumi tempat terjadinya awan, hujan, angin, dan petir.',
      theoryDetail: [
        'Udara kering di troposfer didominasi Nitrogen (N₂ ±78,08%), Oksigen (O₂ ±20,95%), Argon (±0,93%), dan Karbon Dioksida (CO₂ ±0,04%), ditambah uap air (0–4%) yang menjadi bahan bakar utama siklus cuaca.',
        'Pada troposfer berlaku gradien termis vertikal (lapse rate): setiap naik ketinggian 100 meter, suhu udara rata-rata turun sekitar 0,6 °C (atau 6 °C per 1 km) hingga mencapai batas atas tropopause bersuhu sekitar −55 °C hingga −80 °C.',
        'Hamburan cahaya matahari oleh molekul gas di troposfer (Rayleigh scattering) menghamburkan spektrum biru lebih kuat pada siang hari sehingga langit tampak biru, dan menyisakan spektrum merah-jingga saat fajar/senja.',
      ],
      realWorldAppearance:
        'Secara kasat mata dari jendela pesawat atau puncak gunung tinggi, troposfer tampak sebagai hamparan langit biru cerah yang berisi gumpalan awan putih berlapis tepat di atas permukaan daratan dan laut, dengan batas kabut tipis tropopause di bagian atasnya.',
      indonesiaContext:
        'Karena Indonesia berada tepat di garis khatulistiwa, pemanasan matahari yang intens membuat ketebalan troposfer di atas wilayah Indonesia (termasuk Kota Sorong) lebih tinggi (~16–18 km) dibanding kutub (~8 km), sehingga pertumbuhan awan hujan konvektif sangat aktif.',
      metrics: [
        { label: 'Ketinggian', value: '0 – 12 km', note: 'Di ekuator mencapai ±16–18 km' },
        { label: 'Lapse Rate', value: '−0,6 °C / 100 m', note: 'Suhu menurun seiring ketinggian' },
        { label: 'Massa Udara', value: '±75% – 80%', note: 'Menampung hampir seluruh uap air' },
        { label: 'Komposisi Utama', value: 'N₂ 78% · O₂ 21%', note: 'Gas penopang respirasi & cuaca' },
      ],
      keyProcesses: [
        'Konveksi udara hangat naik dan mendingin membentuk awan serta hujan harian.',
        'Rayleigh scattering menghasilkan langit siang biru dan senja kemerahan.',
        'Sirkulasi angin muson, angin darat–laut, dan angin gunung–lembah.',
      ],
      realVisual: {
        imageUrl: '/assets/real/atmosfer-troposfer.webp',
        fallbackGradient: 'linear-gradient(180deg, #0c4a6e 0%, #38bdf8 55%, #e0f2fe 100%)',
        caption: 'Penampakan nyata lapisan Troposfer dari ketinggian jelajah dengan lapisan awan dan permukaan Bumi di bawahnya.',
        credit: 'Observatorium Geosfer · Dokumentasi Meteorologi Troposfer (Public Domain / CC)',
        observationGuide:
          'Amati gradasi warna biru langit yang makin pekat ke arah atas (kerapatan udara berkurang) serta hamparan awan putih yang terkonsentrasi di lapisan bawah dekat permukaan Bumi.',
        callouts: [
          {
            id: 'tr-c1',
            xPercent: 52,
            yPercent: 24,
            label: 'Gradasi Biru (Rayleigh Scattering)',
            detail: 'Molekul gas N₂ dan O₂ menghamburkan cahaya matahari bergelombang pendek (biru) ke segala arah.',
          },
          {
            id: 'tr-c2',
            xPercent: 32,
            yPercent: 58,
            label: 'Zona Kondensasi Awan Harian',
            detail: 'Hampir seluruh uap air atmosfer terkonsentrasi di bawah ketinggian 12 km membentuk berbagai tipe awan.',
          },
          {
            id: 'tr-c3',
            xPercent: 72,
            yPercent: 78,
            label: 'Permukaan Bumi & Lapisan Batas',
            detail: 'Sumber utama pemanasan udara troposfer melalui radiasi balik panas permukaan darat dan laut.',
          },
        ],
      },
    },
    {
      id: 'awan-cumulonimbus',
      sphere: 'atmosfer',
      name: 'Sistem Awan Vertikal & Cuaca Harian',
      subtitle: 'Awan Cumulonimbus Menjulang Pemicu Badai Petir & Hujan Lebat',
      rangeLabel: '1–12 km',
      accentColor: '#60A5FA',
      anchor3D: [1.35, -1.55, 0.9],
      cameraFocus3D: [2.8, -1.2, 3.8],
      cameraTarget3D: [0.8, -1.6, 0.2],
      summary:
        'Menara awan konvektif raksasa (Cumulonimbus / Cb) yang tumbuh vertikal dari ketinggian ±1 km hingga puncak tropopause (±12–16 km) berbentuk landasan (anvil), pemicu hujan deras, petir, hujan es, dan wind shear.',
      theoryDetail: [
        'Awan terbentuk saat udara lembap terangkat ke atas, mendingin secara adiabatik hingga mencapai titik embun, lalu uap air berkondensasi di sekeliling inti kondensasi (debu, garam laut, aerosol).',
        'Awan Cumulonimbus adalah satu-satunya jenis awan yang mampu membentang melintasi seluruh ketebalan troposfer dengan arus udara naik (updraft) dan turun (downdraft) yang sangat kuat. Bagian puncaknya mendatar melebar seperti landasan besi (anvil) saat membentur batas tropopause.',
        'Arus updraft kuat di dalam Cumulonimbus dapat mengangkat tetes air berulang kali hingga zona beku (di bawah 0 °C) dan menjatuhkannya sebagai hujan es (hail), sekaligus menimbulkan gesekan muatan listrik penyebab kilat/petir.',
      ],
      realWorldAppearance:
        'Secara kasat mata dari daratan atau pantai, awan Cumulonimbus tampak sangat megah dan dramatis: dasarnya lebar berwarna abu-abu gelap pekat pertanda hujan deras, badannya menggumpal tebal seperti bunga kol menjulang tinggi, dan puncaknya melebar rata seperti payung/landasan putih terang.',
      indonesiaContext:
        'Di Bandara Domine Eduard Osok (DEO) Sorong dan jalur pelayaran Raja Ampat, deteksi awan Cumulonimbus pada radar cuaca BMKG menjadi indikator kritis keselamatan karena berpotensi memicu turbulensi parah, wind shear, hujan lebat, dan gelombang tinggi mendadak.',
      metrics: [
        { label: 'Rentang Vertikal', value: '1 – 12+ km', note: 'Tumbuh menembus seluruh troposfer' },
        { label: 'Bentuk Puncak', value: 'Anvil (Landasan)', note: 'Terhenti mendatar di tropopause' },
        { label: 'Potensi Bahaya', value: 'Petir, Hail, Wind Shear', note: 'Wajib dihindari pesawat & kapal' },
        { label: 'Instrumen Pantau', value: 'Radar Cuaca & Satelit', note: 'Dipantau real-time oleh BMKG' },
      ],
      keyProcesses: [
        'Konveksi kuat (updraft) mengangkat uap air hangat tropis dengan cepat.',
        'Pemisahan muatan positif–negatif kristal es menghasilkan kilat dan guntur.',
        'Downdraft dingin memicu hujan lebat, hembusan angin kencang, dan wind shear.',
      ],
      realVisual: {
        imageUrl: '/assets/real/atmosfer-awan.webp',
        fallbackGradient: 'linear-gradient(180deg, #1e3a5f 0%, #64748b 52%, #1e293b 100%)',
        caption: 'Penampakan nyata menara awan Cumulonimbus berbentuk landasan (anvil) yang menjulang hingga puncak troposfer.',
        credit: 'Observatorium Geosfer · Dokumentasi Awan Konvektif Tropis (Public Domain / CC)',
        observationGuide:
          'Kenali tiga ciri utama awan badai Cumulonimbus: puncak rata melebar di atas (anvil), tubuh menara menggumpal padat di tengah, dan dasar gelap pembawa hujan di bagian bawah.',
        callouts: [
          {
            id: 'cb-c1',
            xPercent: 52,
            yPercent: 22,
            label: 'Puncak Landasan (Anvil)',
            detail: 'Bagian atas berisi kristal es yang menyebar mendatar saat menyentuh lapisan inversi tropopause.',
          },
          {
            id: 'cb-c2',
            xPercent: 48,
            yPercent: 52,
            label: 'Menara Konveksi (Updraft)',
            detail: 'Zona arus udara naik yang kuat mengangkut uap air, membentuk gumpalan padat seperti bunga kol.',
          },
          {
            id: 'cb-c3',
            xPercent: 44,
            yPercent: 80,
            label: 'Dasar Gelap & Tirai Hujan',
            detail: 'Tebalnya lapisan butiran air menghalangi sinar matahari sehingga dasar awan tampak kelabu gelap pembawa presipitasi.',
          },
        ],
      },
    },
    {
      id: 'stratosfer',
      sphere: 'atmosfer',
      name: 'Stratosfer & Perisai Lapisan Ozon (O₃)',
      subtitle: 'Zona Udara Stabil Jalur Jet & Penyerap Radiasi Ultraviolet',
      rangeLabel: '12–50 km',
      accentColor: '#0EA5E9',
      anchor3D: [-1.2, -0.55, 1.0],
      cameraFocus3D: [-2.6, -0.3, 4.2],
      cameraTarget3D: [0.0, -0.55, 0.0],
      summary:
        'Lapisan atmosfer pada ketinggian 12–50 km tempat konsentrasi gas Ozon (O₃) menyerap radiasi ultraviolet berbahaya dari Matahari, menyebabkan suhu udara justru meningkat seiring ketinggian.',
      theoryDetail: [
        'Berbeda dari troposfer, suhu di stratosfer mengalami inversi termal (naik dari sekitar −55 °C di dasar menjadi sekitar 0 °C di batas atas stratopause) karena reaksi fotokimia gas Ozon (O₃) pada ketinggian 20–35 km menyerap radiasi UV-B dan UV-C berenergi tinggi.',
        'Karena lapisan udara yang lebih hangat berada di atas udara lebih dingin, tidak terjadi konveksi vertikal atau awan badai. Kondisi udara yang sangat stabil dan kering ini menjadikan stratosfer bawah jalur penerbangan jelajah ideal bagi pesawat jet komersial.',
        'Penipisan lapisan ozon akibat emisi senyawa klorofluorokarbon (CFC) pernah memicu "lubang ozon" di Antartika, yang berhasil ditekan melalui kerja sama global Protokol Montreal 1987.',
      ],
      realWorldAppearance:
        'Secara kasat mata dari balon stratosfer atau Stasiun Luar Angkasa Internasional (ISS), stratosfer tampak sebagai pita lengkung cahaya biru-sian tipis yang memisahkan langit gelap ruang angkasa di atas dengan hamparan awan putih troposfer di bawahnya.',
      indonesiaContext:
        'Berada di wilayah khatulistiwa dengan sudut datang matahari tegak lurus membuat paparan Indeks UV di Indonesia (termasuk pesisir Sorong) sering mencapai kategori ekstrem; keutuhan lapisan ozon stratosfer dan pantauan Indeks UV BMKG/BRIN vital mencegah kanker kulit dan katarak.',
      metrics: [
        { label: 'Rentang Ketinggian', value: '12 – 50 km', note: 'Batas atas disebut stratopause' },
        { label: 'Zona Ozon (O₃)', value: '20 – 35 km', note: 'Menyerap ±97–99% radiasi UV berbahaya' },
        { label: 'Profil Suhu', value: '−55 °C → 0 °C', note: 'Meningkat seiring bertambahnya tinggi' },
        { label: 'Pemanfaatan', value: 'Jalur Pesawat Jet', note: 'Udara stabil, kering, bebas badai' },
      ],
      keyProcesses: [
        'Penyerapan foton UV oleh molekul O₃ dan O₂ menghasilkan pemanasan stratosfer.',
        'Stratifikasi termal stabil mencegah pertumbuhan awan hujan.',
        'Pengamatan balon cuaca (radiosonde) hingga ketinggian ~30 km.',
      ],
      realVisual: {
        imageUrl: '/assets/real/atmosfer-stratosfer.webp',
        fallbackGradient: 'linear-gradient(180deg, #020617 0%, #0369a1 52%, #bae6fd 100%)',
        caption: 'Penampakan nyata lengkung pita biru Stratosfer dari ketinggian balon stratosfer / orbit rendah Bumi.',
        credit: 'Observatorium Geosfer · Dokumentasi NASA Earth Observatory (Public Domain)',
        observationGuide:
          'Perhatikan kontras tajam antara hitam pekat ruang di atas, pita tipis biru terang stratosfer di tengah, dan batas awan putih tipis di bawahnya.',
        callouts: [
          {
            id: 'st-c1',
            xPercent: 48,
            yPercent: 42,
            label: 'Pita Lengkung Stratosfer & Ozon',
            detail: 'Lapisan udara tipis bercahaya biru yang menyimpan konsentrasi gas ozon (O₃) penyerap sinar UV.',
          },
          {
            id: 'st-c2',
            xPercent: 28,
            yPercent: 22,
            label: 'Langit Gelap Atas (Udara Sangat Tipis)',
            detail: 'Semakin tinggi, molekul gas makin jarang sehingga hamburan cahaya berkurang dan langit tampak gelap.',
          },
          {
            id: 'st-c3',
            xPercent: 68,
            yPercent: 72,
            label: 'Batas Tropopause & Puncak Awan',
            detail: 'Batas teratas awan cuaca berada tepat di bawah stratosfer; pesawat jet melaju tenang di atas zona ini.',
          },
        ],
      },
    },
    {
      id: 'mesosfer',
      sphere: 'atmosfer',
      name: 'Mesosfer — Perisai Ablasi Meteor',
      subtitle: 'Lapisan Terdingin di Atmosfer Pembakar Benda Angkasa Luar',
      rangeLabel: '50–85 km',
      accentColor: '#6366F1',
      anchor3D: [1.2, 0.55, 1.0],
      cameraFocus3D: [2.6, 0.8, 4.2],
      cameraTarget3D: [0.0, 0.55, 0.0],
      summary:
        'Lapisan pada ketinggian 50–85 km tempat suhu turun drastis hingga −85 °C sampai −90 °C (terdingin di atmosfer) yang berfungsi membakar dan menghancurkan sebagian besar meteor sebelum jatuh ke Bumi.',
      theoryDetail: [
        'Di atas stratopause (50 km), kadar ozon menurun drastis sehingga tidak ada lagi penyerapan sinar UV yang signifikan. Akibatnya, suhu kembali merosot tajam hingga titik terdingin atmosfer Bumi (±−90 °C) di batas atas mesopause (~80–85 km).',
        'Meskipun udara di mesosfer jauh lebih tipis daripada troposfer, kerapatan gasnya sudah cukup tinggi untuk memampatkan dan memanaskan batuan meteoroid yang melesat dengan kecepatan puluhan kilometer per detik melalui proses ablasi termal.',
        'Jutaan meteor kecil terbakar habis setiap hari di lapisan mesosfer sehingga tampak dari permukaan Bumi sebagai pijaran cahaya garis "bintang jatuh" dan melindungi peradaban manusia dari hujan batu angkasa.',
      ],
      realWorldAppearance:
        'Secara kasat mata dari permukaan Bumi pada malam cerah tanpa polusi cahaya, aktivitas di mesosfer terlihat langsung sebagai lintasan garis cahaya meteor yang melesat cepat berwarna putih-kehijauan lalu padam dalam hitungan detik (dan kadang awan noctilucent biru-perak di lintang tinggi).',
      indonesiaContext:
        'Wilayah langit tropis Indonesia yang minim polusi cahaya—seperti perairan Kepulauan Raja Ampat atau pegunungan Papua—menawarkan pengamatan hujan meteor (Perseid, Geminid) yang sangat jelas saat meteoroid mengalami ablasi di lapisan mesosfer.',
      metrics: [
        { label: 'Rentang Ketinggian', value: '50 – 85 km', note: 'Batas atas disebut mesopause' },
        { label: 'Suhu Minimum', value: '−85 °C s.d. −90 °C', note: 'Lapisan terdingin di atmosfer Bumi' },
        { label: 'Fungsi Proteksi', value: 'Ablasi Meteoroid', note: 'Membakar jutaan meteor tiap hari' },
        { label: 'Fenomena Khas', value: 'Bintang Jatuh', note: 'Serta awan es noctilucent di kutub' },
      ],
      keyProcesses: [
        'Kompresi aerodinamis dan gesekan gas memanaskan meteoroid hingga menguap.',
        'Penurunan suhu ekstrem karena minimnya penyerapan radiasi surya.',
        'Zona transisi antara atmosfer penerbangan balon dan orbit satelit.',
      ],
      realVisual: {
        imageUrl: '/assets/real/atmosfer-mesosfer.webp',
        fallbackGradient: 'linear-gradient(180deg, #020617 0%, #1e1b4b 55%, #0f172a 100%)',
        caption: 'Penampakan kasat mata jejak cahaya meteor yang terbakar (ablasi) saat menembus lapisan Mesosfer pada malam hari.',
        credit: 'Observatorium Geosfer · Dokumentasi Astronomi Meteor Mesosfer (Public Domain / CC)',
        observationGuide:
          'Amati lintasan garis cahaya tajam menyilang langit berbintang: ekor bercahaya tersebut adalah gas terionisasi dan debu pijar dari meteor yang hancur di ketinggian 60–80 km.',
        callouts: [
          {
            id: 'ms-c1',
            xPercent: 56,
            yPercent: 34,
            label: 'Jejak Ablasi Meteor',
            detail: 'Kompresi udara mesosfer memanaskan meteoroid hingga berpijar terang dan terbakar habis sebelum menyentuh tanah.',
          },
          {
            id: 'ms-c2',
            xPercent: 32,
            yPercent: 58,
            label: 'Lapisan Mesopause Sangat Dingin',
            detail: 'Ketinggian ~80–85 km dengan suhu hingga −90 °C menjadi batas atas mesosfer yang jernih dan gelap.',
          },
          {
            id: 'ms-c3',
            xPercent: 74,
            yPercent: 72,
            label: 'Pijar Gas Terionisasi',
            detail: 'Warna kehijauan atau putih pada ekor meteor berasal dari oksigen atmosfer dan unsur logam meteoroid yang menguap.',
          },
        ],
      },
    },
    {
      id: 'termosfer',
      sphere: 'atmosfer',
      name: 'Termosfer / Ionosfer — Aurora & Radio',
      subtitle: 'Lapisan Bermuatan Ion Pemantul Gelombang Radio & Tirai Aurora',
      rangeLabel: '85–500 km',
      accentColor: '#2DD4BF',
      anchor3D: [-1.15, 1.75, 1.0],
      cameraFocus3D: [-2.6, 2.0, 4.3],
      cameraTarget3D: [0.0, 1.75, 0.0],
      summary:
        'Lapisan pada ketinggian 85–500 km (hingga ±700 km) yang menyerap radiasi sinar-X dan UV ekstrem Matahari sehingga suhunya melonjak >1.000 °C, membentuk lapisan Ionosfer pemantul gelombang radio serta tirai cahaya Aurora.',
      theoryDetail: [
        'Radiasi matahari berenergi tinggi mengionisasi atom oksigen dan nitrogen di bagian bawah–tengah termosfer, membentuk lapisan partikel bermuatan listrik (ion dan elektron bebas) yang disebut Ionosfer. Pada ketinggian sekitar 100 km di bagian bawah termosfer terdapat Garis Kármán (~100 km), batas konvensional antara atmosfer dan ruang angkasa.',
        'Ionosfer berperan strategis dalam komunikasi manusia karena mampu memantulkan gelombang radio frekuensi tinggi (HF/shortwave) kembali ke Bumi sehingga sinyal radio dapat menjangkau jarak ribuan kilometer melampaui lengkungan planet.',
        'Ketika partikel bermuatan dari badai angin matahari diarahkan oleh medan magnet Bumi (hasil geodinamo inti luar!) menuju wilayah kutub dan bertumbukan dengan atom oksigen & nitrogen di termosfer, terciptalah tirai cahaya Aurora Borealis (utara) dan Aurora Australis (selatan).',
      ],
      realWorldAppearance:
        'Secara kasat mata di langit malam lintang tinggi maupun dari jendela ISS (orbit ±400 km di dalam termosfer), fenomena termosfer tampak sebagai tirai pita cahaya berkilau hijau zamrud dan ungu kemerahan (Aurora) yang bergelombang lembut di antara bintang-bintang.',
      indonesiaContext:
        'Di Indonesia, Organisasi Riset Penerbangan dan Antariksa BRIN (eks-LAPAN) memantau dinamika ionosfer ekuator secara terus-menerus karena gangguan badai matahari di ionosfer dapat memengaruhi akurasi sinyal GPS, komunikasi radio maritim, dan navigasi penerbangan.',
      metrics: [
        { label: 'Rentang Ketinggian', value: '85 – 500+ km', note: 'Hingga ±700 km di termopause' },
        { label: 'Suhu Kinetik', value: '500 – >1.500 °C', note: 'Udara sangat renggang (tidak terasa panas)' },
        { label: 'Orbit ISS', value: '±408 km', note: 'Stasiun Luar Angkasa mengorbit di sini' },
        { label: 'Fungsi Utama', value: 'Pantul Radio & Aurora', note: 'Ionosfer bermuatan listrik' },
      ],
      keyProcesses: [
        'Fotoionisasi atom O dan N oleh sinar-X serta UV ekstrem Matahari.',
        'Pemantulan gelombang radio komunikasi jarak jauh oleh lapisan ionosfer (D, E, F).',
        'Eksitasi atom oksigen (hijau/merah) dan nitrogen (ungu/biru) menghasilkan cahaya Aurora.',
      ],
      realVisual: {
        imageUrl: '/assets/real/atmosfer-termosfer-aurora.webp',
        fallbackGradient: 'linear-gradient(180deg, #042f2e 0%, #0d9488 45%, #312e81 100%)',
        caption: 'Penampakan nyata tirai cahaya Aurora hijau-ungu yang berpendar di lapisan Termosfer/Ionosfer.',
        credit: 'Observatorium Geosfer · Dokumentasi Aurora Termosfer (Public Domain / CC)',
        observationGuide:
          'Amati pita vertikal bercahaya hijau zamrud di bagian bawah (atom oksigen pada ~100–200 km) yang bergradasi menjadi ungu-merah di bagian atas (ketinggian >250 km).',
        callouts: [
          {
            id: 'tm-c1',
            xPercent: 48,
            yPercent: 42,
            label: 'Pijar Hijau Atom Oksigen',
            detail: 'Tumbukan elektron badai matahari dengan atom oksigen pada ketinggian ~100–200 km memancarkan cahaya hijau khas.',
          },
          {
            id: 'tm-c2',
            xPercent: 68,
            yPercent: 24,
            label: 'Gradasi Ungu–Merah Ketinggian Atas',
            detail: 'Eksitasi atom oksigen berkerapatan rendah dan nitrogen terionisasi di bagian atas termosfer (>250 km).',
          },
          {
            id: 'tm-c3',
            xPercent: 26,
            yPercent: 68,
            label: 'Zona Ionosfer Pemantul Radio',
            detail: 'Lapisan partikel bermuatan listrik yang memantulkan gelombang radio komunikasi lintas benua dan samudra.',
          },
        ],
      },
    },
    {
      id: 'eksosfer',
      sphere: 'atmosfer',
      name: 'Eksosfer — Ambang Ruang Angkasa & Satelit',
      subtitle: 'Selubung Gas Terluar Tempat Satelit Pengamat Bumi Mengorbit',
      rangeLabel: '>500 km',
      accentColor: '#818CF8',
      anchor3D: [0.9, 2.85, 0.9],
      cameraFocus3D: [2.4, 3.1, 4.3],
      cameraTarget3D: [0.0, 2.8, 0.0],
      summary:
        'Lapisan atmosfer paling luar (>500–700 km hingga ribuan km) dengan udara sangat tipis dan gravitasi lemah yang menyatu dengan ruang angkasa serta menjadi jalur orbit satelit cuaca, komunikasi, dan penginderaan jauh.',
      theoryDetail: [
        'Pada eksosfer, molekul gas yang sangat ringan (terutama Hidrogen dan Helium) berjarak sangat jauh satu sama lain sehingga jarang bertumbukan dan sebagian dapat lepas menuju ruang antarplanet.',
        'Karena hambatan udara (atmospheric drag) hampir nol, eksosfer menjadi lokasi ideal bagi ribuan satelit buatan manusia—baik satelit orbit rendah/polar (LEO untuk penginderaan jauh pemetaan BIG & BRIN) maupun satelit geostasioner (seperti Himawari-9 di 35.786 km yang memantau awan Indonesia setiap 10 menit).',
        'Eksosfer adalah gerbang terluar pelindung planet yang berinteraksi langsung dengan ruang angkasa hampa dan medan magnetosfer.',
      ],
      realWorldAppearance:
        'Secara kasat mata dari kamera wahana antariksa, eksosfer tampak sebagai ruang hitam pekat bertabur bintang dengan wahana satelit berpanel surya mengorbit tepat di atas lengkungan planet Bumi yang dibalut selubung biru tipis atmosfer bawah.',
      indonesiaContext:
        'Citra satelit cuaca (Himawari) yang dimanfaatkan BMKG Stasiun Meteorologi DEO Sorong, satelit komunikasi nasional (SATRIA-1), serta satelit pemantau kebencanaan BRIN beroperasi di ruang orbit di atas lapisan eksosfer.',
      metrics: [
        { label: 'Ketinggian Awal', value: '> 500 – 700 km', note: 'Meluas bertahap hingga ±10.000 km' },
        { label: 'Gas Tersisa', value: 'Hidrogen (H₂) & Helium', note: 'Kerapatan mendekati hampa ruang angkasa' },
        { label: 'Gaya Gravitasi', value: 'Sangat Lemah', note: 'Molekul gas dapat lepas ke angkasa' },
        { label: 'Peran Strategis', value: 'Orbit Satelit Bumi', note: 'Cuaca, GPS, komunikasi, & SIG/PJ' },
      ],
      keyProcesses: [
        'Transisi mulus antara atmosfer planet dan ruang hampa antarplanet.',
        'Orbit satelit penginderaan jauh (LEO) dan satelit cuaca/komunikasi.',
        'Pelepasan bertahap molekul gas sangat ringan (atmospheric escape).',
      ],
      realVisual: {
        imageUrl: '/assets/real/atmosfer-eksosfer.webp',
        fallbackGradient: 'linear-gradient(180deg, #020617 0%, #0f172a 60%, #1d4ed8 100%)',
        caption: 'Penampakan nyata satelit mengorbit di ambang ruang angkasa Eksosfer dengan latar lengkung atmosfer biru Bumi.',
        credit: 'Observatorium Geosfer · Dokumentasi NASA Satellite Earth Observation (Public Domain)',
        observationGuide:
          'Amati kontras ruang angkasa gelap tanpa hamburan cahaya di sekitar satelit dibandingkan pita tipis biru atmosfer yang memeluk lengkungan permukaan Bumi di bawahnya.',
        callouts: [
          {
            id: 'ek-c1',
            xPercent: 54,
            yPercent: 34,
            label: 'Wahana Satelit & Panel Surya',
            detail: 'Satelit penginderaan jauh dan meteorologi mengorbit tanpa hambatan udara berarti di atas eksosfer bawah.',
          },
          {
            id: 'ek-c2',
            xPercent: 24,
            yPercent: 24,
            label: 'Ruang Hampa Antarplanet',
            detail: 'Partikel gas sangat jarang sehingga langit tetap hitam pekat meskipun diterpa sinar matahari penuh.',
          },
          {
            id: 'ek-c3',
            xPercent: 48,
            yPercent: 78,
            label: 'Lengkung Selubung Atmosfer Bawah',
            detail: 'Seluruh lapisan udara padat penyokong kehidupan tampak bagai selaput biru amat tipis di tepi planet.',
          },
        ],
      },
    },
  ],
  deepTopics: [
    {
      id: 'unsur-cuaca-iklim',
      title: 'Unsur-Unsur Cuaca & Iklim (Alat Ukur, Angin & Jenis Hujan)',
      badge: 'E.5.2 · Meteorologi',
      summary:
        'Cuaca adalah keadaan atmosfer jangka pendek (jam/hari) di wilayah sempit, sedangkan iklim adalah rata-rata cuaca jangka panjang (≥30 tahun) pada wilayah luas, disusun oleh enam unsur utama.',
      bullets: [
        'Suhu & Penyinaran (Termometer, °C) + Tekanan Udara (Barometer, hPa/mb): Penyinaran matahari bergantung sudut datang, tutupan awan, serta posisi orbit Bumi (termasuk aphelion, titik terjauh dari Matahari yang berdampak kecil pada variasi suhu harian). Perbedaan tekanan yang dipetakan melalui garis isobar (penghubung wilayah bertekanan udara sama) menggerakkan angin yang dibelokkan rotasi Bumi (gaya Coriolis).',
        'Angin (Anemometer & Wind Vane): Meliputi angin tetap (pasat), angin periodik (Angin Muson Barat pembawa hujan Okt–Apr & Muson Timur pembawa kemarau Apr–Okt), serta angin lokal seperti angin darat–laut dan Angin Fohn di daerah bayangan hujan (angin jatuh panas-kering menuruni lereng belakang gunung seperti Bahorok di Deli, Kumbang di Cirebon, Gending/Gendhing di Probolinggo, Brubu di Makassar, dan Wambrau di Biak Papua).',
        'Kelembapan Udara (Higrometer, %): Dibedakan menjadi kelembapan mutlak (jumlah uap air aktual dalam gram per m³ udara) dan kelembapan relatif (perbandingan uap air terhadap batas jenuhnya dalam %). Kelembapan relatif tinggi (mis. 85% pada suhu 32 °C) menghambat penguapan keringat sehingga tubuh terasa gerah dan rawan dehidrasi.',
        'Curah Hujan (Ombrometer, mm) & Tiga Jenis Hujan: Hujan Zenital/Konvektif (pemanasan vertikal kuat di ekuator), Hujan Orografis (udara lembap naik lereng gunung lalu mengembun), dan Hujan Frontal (pertemuan massa udara panas dan dingin di lintang sedang).',
      ],
      indonesiaExample:
        'Di pesisir Kota Sorong, suhu harian berkisar 25–33 °C dengan kelembapan relatif tinggi akibat pengaruh laut tropis; sementara di Pulau Biak Papua dikenal angin lokal panas-kering Angin Wambrau (tipe Fohn).',
    },
    {
      id: 'klasifikasi-awan',
      title: 'Klasifikasi Awan: Tinggi, Menengah, Rendah & Vertikal',
      badge: 'E.5.2 · Nefologi',
      summary:
        'Awan dikelompokkan berdasarkan ketinggian dasar dan bentuknya ke dalam empat keluarga besar yang menjadi penanda alami perubahan cuaca.',
      bullets: [
        'Awan Tinggi (> 6 km, tersusun kristal es): Sirrus (Cirrus — serat tipis putih seperti bulu ayam), Sirokumulus (Cirrocumulus — sisik halus), dan Sirostratus (Cirrostratus — tirai tipis pemicu lingkaran halo matahari/bulan).',
        'Awan Menengah (2 – 6 km): Altokumulus (Altocumulus — gumpalan putih-kelabu bergelombang) dan Altostratus (Altostratus — lembaran kelabu luas penanda potensi hujan merata).',
        'Awan Rendah (< 2 km): Stratus (lapisan rendah datar seperti kabut melayang), Stratokumulus (gulungan rendah berderet), dan Nimbostratus (awan gelap tebal pembawa hujan gerimis hingga sedang berkepanjangan).',
        'Awan Perkembangan Vertikal (1 – 12+ km): Kumulus (Cumulus — gumpalan putih cerah seperti kapas) yang bila konveksi terus menguat berkembang menjadi Kumulonimbus (Cumulonimbus — menara badai pemicu hujan lebat, petir, hujan es, dan wind shear).',
      ],
      indonesiaExample:
        'Pertumbuhan cepat awan Kumulus menjadi Kumulonimbus pada siang hingga sore hari di perairan Sorong–Raja Ampat sering membawa hujan deras disertai kilat berdurasi singkat.',
    },
    {
      id: 'klasifikasi-iklim',
      title: 'Klasifikasi Iklim: Koppen, Schmidt–Ferguson, Oldeman & Junghuhn',
      badge: 'E.5.3 · Klimatologi',
      summary:
        'Para ahli merumuskan berbagai sistem klasifikasi iklim sesuai tujuan analisis—mulai dari pemetaan bioma global hingga penentuan jadwal tanam padi dan komoditas pegunungan di Indonesia.',
      bullets: [
        'Iklim Matahari (Lintang): Tropis (0°–23,5°), Subtropis (23,5°–40°), Sedang (40°–66,5°), dan Dingin/Kutub (66,5°–90°).',
        'Iklim Koppen (Suhu & Hujan): A Tropis (Af hutan hujan tropis seperti Papua & Kalimantan; Am muson seperti Jawa Barat; Aw sabana seperti NTT & Merauke), B Kering (termasuk BWh gurun panas), C Sedang, D Salju, E Kutub (EF salju abadi Puncak Jaya Papua).',
        'Schmidt–Ferguson (Kehutanan/Perkebunan): Menghitung rasio Q = (Bulan Kering <60 mm ÷ Bulan Basah >100 mm) × 100%, menghasilkan Tipe A (Sangat Basah, Q < 14,3%) hingga Tipe H (Luar Biasa Kering).',
        'Oldeman (Agroklimat Pangan) & Junghuhn (Ketinggian): Oldeman mengelompokkan Zona A–E berdasarkan jumlah bulan basah berturut-turut (>200 mm/bulan)—misalnya Tipe A (>9 bulan basah) dan Tipe B (7–9 bulan basah)—untuk jadwal tanam padi–palawija; Junghuhn membagi zona Panas (0–600 m: padi, kelapa, sagu), Sedang (600–1.500 m: kopi, teh, kakao), Sejuk (1.500–2.500 m: sayuran, pinus), dan Dingin (>2.500 m: lumut).',
      ],
      indonesiaExample:
        'Sebagian besar Papua Barat Daya dan Kalimantan bertipe Koppen Af (hutan hujan tropis basah sepanjang tahun), sedangkan bagian selatan Papua (Merauke) dan Nusa Tenggara bertipe Aw (sabana tropis).',
    },
    {
      id: 'dinamika-iklim-global',
      title: 'Dinamika Iklim Global di Indonesia: El Niño, La Niña & Dipole Mode',
      badge: 'E.5.3–E.5.4 · ENSO & IOD',
      summary:
        'Curah hujan Indonesia tidak hanya ditentukan Angin Muson, melainkan sangat dipengaruhi interaksi laut–atmosfer di Samudra Pasifik (ENSO) dan Samudra Hindia (Indian Ocean Dipole).',
      bullets: [
        'El Niño (Fase Hangat ENSO): Angin pasat timuran melemah sehingga suhu permukaan laut Pasifik tengah–timur menghangat dan pusat awan hujan bergeser menjauhi Indonesia → kemarau panjang, kekeringan, gagal panen, dan kebakaran hutan/gambut.',
        'La Niña (Fase Dingin ENSO): Angin pasat timuran menguat mendorong air hangat dan uap air menumpuk di perairan Pasifik barat/Indonesia Timur → curah hujan melonjak di atas normal, memicu banjir, longsor, dan gelombang tinggi.',
        'Indian Ocean Dipole (IOD / Dipole Mode): Perbedaan suhu muka laut antara Samudra Hindia bagian barat (pantai Afrika) dan timur (barat Sumatera–Jawa). IOD Positif (timur lebih dingin) memperkuat kekeringan di Indonesia barat; IOD Negatif (timur lebih hangat) menambah pasokan hujan.',
        'Karakteristik Iklim Indonesia: Perpaduan Iklim Tropis (hangat 26–28 °C), Iklim Muson (2 musim utama), dan Iklim Laut (kelembapan tinggi karena 2/3 wilayah berupa perairan).',
      ],
      indonesiaExample:
        'Ketika La Niña menguat di Pasifik Barat, perairan Papua Barat Daya mengalami peningkatan curah hujan dan tinggi gelombang sehingga petani harus memadukan kalender tanam dengan prakiraan musim BMKG.',
    },
    {
      id: 'perubahan-iklim-grk',
      title: 'Perubahan Iklim Global, Efek Rumah Kaca & Aksi Rendah Karbon',
      badge: 'E.5.5 · Krisis Iklim',
      summary:
        'Akumulasi gas rumah kaca antropogenik (CO₂, CH₄, N₂O) dari bahan bakar fosil, industri, dan deforestasi memperkuat efek rumah kaca sehingga memicu pemanasan global (global warming).',
      bullets: [
        'Mekanisme Efek Rumah Kaca: Radiasi matahari gelombang pendek menembus atmosfer dan menghangatkan permukaan Bumi; panas inframerah gelombang panjang yang dipantulkan kembali terperangkap berlebihan oleh CO₂, CH₄, dan N₂O sehingga suhu global naik.',
        'Kenaikan Muka Air Laut (Sea Level Rise): Mencairnya es kutub/gletser dan pemuaian termal air laut mengancam pulau kecil dan pesisir dengan banjir rob, abrasi, serta intrusi air laut ke sumur warga.',
        'Pemutihan Terumbu Karang (Coral Bleaching): Kenaikan suhu air laut membuat karang stres dan melepaskan alga simbiotik (zooxanthellae), mengancam ekosistem ikan karang dan ekowisata.',
        'Mitigasi & Aksi Sekolah Rendah Karbon: Hemat listrik/AC kelas, bawa tumbler & wadah makan (kurangi sampah plastik), jalan kaki/bersepeda/carpooling, serta penanaman pohon peneduh penyerap karbon.',
      ],
      indonesiaExample:
        'Pesisir Kota Sorong dan gugusan pulau kecil Raja Ampat menghadapi ancaman nyata kenaikan muka air laut dan coral bleaching, sementara gletser tropis di Puncak Jaya Papua terus menyusut drastis akibat pemanasan global.',
    },
    {
      id: 'bmkg-mitigasi-hoaks',
      title: 'Peran BMKG, BRIN, KLHK & Mitigasi Hidrometeorologi Anti-Hoaks',
      badge: 'E.5.2–E.5.5 · Literasi Data',
      summary:
        'Keselamatan penerbangan, pelayaran maritim, pertanian, dan kesehatan publik bergantung pada data atmosfer resmi serta kebiasaan verifikasi informasi sebelum menyebarkannya.',
      bullets: [
        'BMKG (Stasiun Meteorologi Kelas I DEO Sorong): Beroperasi berdasarkan UU No. 31 Tahun 2009 tentang Meteorologi, Klimatologi, dan Geofisika; menyediakan prakiraan cuaca harian, nowcasting peringatan dini via Radar Doppler (reflektivitas >55 dBZ menandakan hujan sangat lebat/badai petir), meteorologi penerbangan (wind shear, visibility, Cb), meteorologi maritim (tinggi gelombang), Indeks UV, dan kualitas udara via bmkg.go.id & InfoBMKG.',
        'BRIN (eks-LAPAN) & KLHK: BRIN melakukan riset atmosfer atas (ozon/ionosfer), satelit penginderaan jauh, dan sistem Sadewa; KLHK memantau mutu udara melalui ISPU dan titik panas (hotspot) karhutla.',
        'Pemanfaat Data Lintas Sektor & Keselamatan Petir: AirNav & Bandara DEO (keselamatan take-off/landing), KSOP/Syahbandar & nelayan (syarat Surat Persetujuan Berlayar Sorong–Raja Ampat), petani (jadwal tanam), kesehatan (antisipasi ISPA/DBD), dan BPBD. Saat badai petir, hindari berlindung di bawah pohon tinggi tunggal di lapangan terbuka karena sangat rentan tersambar petir.',
        'Panduan 4 Langkah "Cek Sebelum Sebar" (Termasuk Klarifikasi Hoaks): (1) Tahan diri tidak langsung meneruskan pesan sensasional—misalnya klaim "awan gempa" yang tidak terbukti secara ilmiah dapat memprediksi gempa, (2) Verifikasi di bmkg.go.id / InfoBMKG, (3) Cek tanggal, jam WIT, dan kesesuaian lokasi, (4) Bagikan hanya info resmi yang edukatif.',
      ],
      indonesiaExample:
        'Sebelum pelayaran feri atau speed boat dari Pelabuhan Sorong menuju Waisai Raja Ampat, KSOP dan nakhoda memantau prakiraan tinggi gelombang dan angin laut dari BMKG Stasiun Meteorologi DEO Sorong.',
    },
  ],
  glossary: [
    { term: 'Anemometer', definition: 'Instrumen meteorologi untuk mengukur kecepatan angin dalam satuan km/jam, m/s, atau knot.' },
    { term: 'Angin Fohn', definition: 'Angin lokal yang turun menuruni lereng pegunungan daerah bayangan hujan dengan sifat panas dan kering (contoh: Angin Wambrau di Biak, Bahorok di Sumatera, Gending di Probolinggo).' },
    { term: 'Garis Kármán', definition: 'Batas konvensional pada ketinggian ±100 km (bagian bawah termosfer) yang memisahkan atmosfer Bumi dari ruang angkasa.' },
    { term: 'Isobar', definition: 'Garis pada peta cuaca yang menghubungkan titik-titik dengan tekanan udara permukaan sama.' },
    { term: 'Barometer', definition: 'Alat pengukur tekanan udara atmosfer dalam satuan hektopaskal (hPa) atau milibar (mb).' },
    { term: 'Coral Bleaching', definition: 'Pemutihan terumbu karang akibat kenaikan suhu air laut yang memaksa karang melepaskan alga simbiotik zooxanthellae.' },
    { term: 'El Niño & La Niña', definition: 'El Niño adalah pemanasan Pasifik tengah–timur yang memicu kekeringan di Indonesia; La Niña adalah pendinginan yang meningkatkan curah hujan dan risiko banjir.' },
    { term: 'Higrometer', definition: 'Alat ukur kelembapan udara (kandungan uap air di udara) dalam satuan persen (%).' },
    { term: 'ISPU', definition: 'Indeks Standar Pencemar Udara yang dikelola KLHK untuk menggambarkan tingkat kebersihan udara ambien.' },
    { term: 'Lapse Rate', definition: 'Gradien termis vertikal di troposfer berupa penurunan suhu udara rata-rata 0,6 °C setiap kenaikan ketinggian 100 meter.' },
    { term: 'Nowcasting', definition: 'Prakiraan cuaca jangka sangat pendek (0 hingga beberapa jam ke depan) untuk peringatan dini cuaca ekstrem lokal.' },
    { term: 'Ombrometer', definition: 'Alat penakar hujan untuk mengukur volume curah hujan dalam satuan milimeter (mm).' },
    { term: 'Ozon (O₃)', definition: 'Lapisan gas di stratosfer (20–35 km) yang menyerap sebagian besar radiasi ultraviolet berbahaya dari Matahari.' },
    { term: 'Rayleigh Scattering', definition: 'Penghamburan cahaya matahari gelombang pendek (biru) oleh molekul gas atmosfer sehingga langit siang tampak biru.' },
    { term: 'Visibility', definition: 'Jarak pandang horizontal terjauh suatu objek dapat terlihat jelas, parameter penting keselamatan bandara dan pelayaran.' },
    { term: 'Wind Shear', definition: 'Perubahan kecepatan atau arah angin secara mendadak dalam jarak pendek yang berbahaya bagi pesawat saat lepas landas dan mendarat.' },
  ],
  quickChecks: [
    {
      id: 'qc-atm-1',
      question:
        'Jika suhu udara rata-rata di pesisir Kota Sorong (0 mdpl) adalah 30 °C dan berlaku gradien termis (lapse rate) −0,6 °C per 100 meter, maka perkiraan suhu di puncak bukit setinggi 1.500 mdpl adalah ....',
      options: ['18 °C', '21 °C', '24 °C', '27 °C'],
      correctIndex: 1,
      explanation:
        'Penurunan suhu = (1.500 ÷ 100) × 0,6 °C = 9 °C. Maka suhu di ketinggian 1.500 mdpl adalah 30 °C − 9 °C = 21 °C.',
    },
    {
      id: 'qc-atm-2',
      question:
        'Mengapa suhu udara pada lapisan Stratosfer (12–50 km) justru meningkat seiring bertambahnya ketinggian?',
      options: [
        'Karena molekul gas Ozon (O₃) menyerap radiasi sinar ultraviolet berenergi tinggi dari Matahari',
        'Karena gesekan meteoroid yang jatuh dari ruang angkasa memanaskan seluruh stratosfer',
        'Karena awan Cumulonimbus melepaskan uap panas di seluruh lapisan stratosfer',
        'Karena stratosfer berada paling dekat dengan permukaan laut tropis',
      ],
      correctIndex: 0,
      explanation:
        'Lapisan Ozon (O₃) pada ketinggian 20–35 km di stratosfer menyerap radiasi UV-B dan UV-C dari Matahari sehingga menghasilkan energi panas dan menciptakan inversi suhu yang stabil.',
    },
    {
      id: 'qc-atm-3',
      question:
        'Suatu wilayah pertanian ingin menentukan jumlah panen padi sawah dalam setahun berdasarkan banyaknya bulan basah berturut-turut (>200 mm/bulan). Sistem klasifikasi iklim yang paling tepat dipakai adalah ....',
      options: [
        'Iklim Matahari',
        'Klasifikasi Koppen',
        'Klasifikasi Oldeman',
        'Klasifikasi Junghuhn',
      ],
      correctIndex: 2,
      explanation:
        'Klasifikasi agroklimat Oldeman dirancang khusus untuk tanaman pangan Indonesia berdasarkan jumlah bulan basah berturut-turut (>200 mm/bulan) guna mengatur jadwal tanam padi dan palawija.',
    },
    {
      id: 'qc-atm-4',
      question:
        'Data cuaca Kota Sorong menunjukkan suhu 32 °C dengan kelembapan relatif 85% dan angin lemah. Mengapa tubuh kita terasa jauh lebih gerah dan cepat lelah dibandingkan suhu 32 °C pada kelembapan 40%?',
      options: [
        'Karena tekanan udara meningkat hingga dua kali lipat di pesisir',
        'Karena kadar oksigen menghilang saat kelembapan di atas 80%',
        'Karena angin muson timur membawa salju ke garis khatulistiwa',
        'Karena udara hampir jenuh uap air sehingga keringat sulit menguap dan pelepasan panas tubuh terhambat',
      ],
      correctIndex: 3,
      explanation:
        'Tubuh mendinginkan diri lewat penguapan keringat. Saat kelembapan relatif mencapai 85%, udara hampir jenuh uap air sehingga keringat sulit menguap, menaikkan indeks panas tubuh dan risiko dehidrasi.',
    },
    {
      id: 'qc-atm-5',
      question:
        'Saat menerima pesan berantai di grup chat yang mengabarkan badai salju dahsyat akan menghantam Kota Sorong besok siang tanpa sumber lembaga resmi, langkah literasi digital pertama yang paling tepat adalah ....',
      options: [
        'Segera meneruskan ke grup keluarga agar semua orang mengungsi',
        'Menahan diri tidak menyebarkan dan memverifikasi melalui situs resmi bmkg.go.id atau aplikasi InfoBMKG',
        'Menambahkan narasi agar lebih meyakinkan lalu mengunggah ke media sosial',
        'Mempercayainya langsung karena dikirim oleh kenalan dekat',
      ],
      correctIndex: 1,
      explanation:
        'Prinsip Cek Sebelum Sebar: tahan diri (pause before you share), verifikasi langsung melalui kanal resmi BMKG (bmkg.go.id / InfoBMKG), periksa konteks waktu-lokasi, dan hanya bagikan info terverifikasi.',
    },
  ],
};
