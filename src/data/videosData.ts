import type { SubjectId } from '../types/portal';

export type VideoId =
  | 'litosfer'
  | 'atmosfer'
  | 'hidrosfer'
  | 'ant-bab2'
  | 'ant-bab3'
  | 'pkn-bab3'
  | 'pkn-bab4';

export interface VideoSummarySection {
  heading: string;
  points: string[];
}

export interface LearningVideoItem {
  id: VideoId;
  subjectId: SubjectId;
  babLabel: string;
  title: string;
  duration: string;
  beats: number;
  sizeLabel: string;
  accentColor: string;
  accentBg: string;
  coverUrl: string;
  videoUrl: string;
  summary: string;
  keyTopics: string[];
  textSummarySections: VideoSummarySection[];
}

const RAW_BASE =
  'https://raw.githubusercontent.com/atrisnicko17-ops/geografi-3d-shine/main/video-materi-v2/output';

export const LEARNING_VIDEOS: LearningVideoItem[] = [
  {
    id: 'litosfer',
    subjectId: 'geografi',
    babLabel: 'Bab 4',
    title: 'Dinamika Litosfer',
    duration: '07:00',
    beats: 27,
    sizeLabel: '28,0 MB',
    accentColor: '#0F766E',
    accentBg: '#F0FDFA',
    coverUrl: '/assets/videos/cover-litosfer.webp',
    videoUrl: `${RAW_BASE}/1%20-%20Bab%204%20Dinamika%20Litosfer%20(Geografi%20Kelas%2010%20SMA).mp4`,
    summary:
      'Ringkasan visual tersinkronisasi per konsep mengenai struktur dalam Bumi, siklus batuan, subduksi Sial–Sima, lipatan & patahan, vulkanisme, gempa bumi, tenaga eksogen, dan konservasi tanah di Indonesia.',
    keyTopics: [
      'Struktur dalam Bumi & gelombang seismik',
      'Subduksi Sial–Sima & zona Cincin Api',
      'Intrusi–ekstrusi magma & gunung api',
      'Lipatan, patahan & mitigasi Sesar Sorong',
      'Pelapukan, erosi, delta & terasering',
    ],
    textSummarySections: [
      {
        heading: '1. Struktur Dalam Bumi & Siklus Batuan',
        points: [
          'Bumi tersusun atas Kerak Benua (Sial: granit, tebal 30–70 km), Kerak Samudra (Sima: basalt, tebal 5–10 km), Mantel/Astenosfer (plastis penggerak lempeng), Inti Luar (cair), dan Inti Dalam (padat).',
          'Siklus batuan menghubungkan magma → batuan beku → pelapukan & litifikasi → batuan sedimen → tekanan & panas → batuan metamorf → meleleh kembali menjadi magma.',
        ],
      },
      {
        heading: '2. Tenaga Endogen (Tektonisme, Vulkanisme & Seisme)',
        points: [
          'Orogenesa membentuk lipatan (antiklinal–sinklinal) serta patahan (horst, graben, dan sesar geser seperti Sesar Sorong sepanjang >1.000 km di Papua Barat Daya).',
          'Vulkanisme mencakup intrusi (batolit, lakolit, sill, dike) dan ekstrusi (stratovolcano, perisai, maar). Gempa dangkal (<60 km) memiliki daya rusak terbesar dan berpotensi tsunami bila di laut dengan magnitudo besar dan patahan vertikal.',
          'Prosedur keselamatan gempa di ruang kelas: Drop, Cover, and Hold On, lalu evakuasi tertib menuju titik kumpul.',
        ],
      },
      {
        heading: '3. Tenaga Eksogen & Konservasi Tanah',
        points: [
          'Pelapukan (fisik, kimia, biologis), erosi (air, angin, gelombang, gletser), mass wasting (longsor), dan sedimentasi membentuk bentang alam seperti delta dan karst Wayag/Piaynemo.',
          'Profil tanah tersusun atas horizon O, A (topsoil subur), B, C, dan R (batuan induk). Pencegahan erosi lereng menggunakan terasering, vegetasi penutup, dan drainase terkendali.',
        ],
      },
    ],
  },
  {
    id: 'atmosfer',
    subjectId: 'geografi',
    babLabel: 'Bab 5',
    title: 'Dinamika Atmosfer',
    duration: '06:45',
    beats: 23,
    sizeLabel: '19,5 MB',
    accentColor: '#0F766E',
    accentBg: '#F0FDFA',
    coverUrl: '/assets/videos/cover-atmosfer.webp',
    videoUrl: `${RAW_BASE}/2%20-%20Bab%205%20Dinamika%20Atmosfer%20(Geografi%20Kelas%2010%20SMA).mp4`,
    summary:
      'Penjelasan visual lengkap lapisan atmosfer vertikal, perisai ozon (O₃), unsur cuaca & iklim, hujan orografis, klasifikasi iklim, El Niño/La Niña, serta peran BMKG dalam peringatan dini.',
    keyTopics: [
      '5 lapisan atmosfer & Garis Kármán',
      'Perisai ozon (O₃) penyerap radiasi UV',
      'Hujan orografis, zenital & frontal',
      'Klasifikasi Koppen, Oldeman & Junghuhn',
      'ENSO (El Niño/La Niña) & mitigasi iklim',
    ],
    textSummarySections: [
      {
        heading: '1. Lapisan Vertikal Atmosfer',
        points: [
          'Troposfer (0–12 km): tempat cuaca, awan, hujan, dan gradien suhu turun ~0,6 °C tiap naik 100 m.',
          'Stratosfer (12–50 km): menyimpan lapisan ozon (O₃) penyerap radiasi UV berbahaya. Mesosfer (50–85 km): membakar meteor. Termosfer (85–600 km): tempat aurora dan pantulan gelombang radio. Eksosfer (>600 km): batas menuju luar angkasa (Garis Kármán pada ±100 km).',
        ],
      },
      {
        heading: '2. Unsur Cuaca, Hujan & Klasifikasi Iklim',
        points: [
          'Tiga jenis hujan utama: hujan orografis (udara naik pegunungan), hujan zenital/konveksi (ekuator), dan hujan frontal (pertemuan massa udara panas–dingin).',
          'Klasifikasi iklim yang umum dipakai: Köppen (suhu & curah hujan; Sorong termasuk tipe Af tropis basah), Oldeman (bulan basah/kering untuk pertanian), dan Junghuhn (ketinggian & vegetasi).',
        ],
      },
      {
        heading: '3. ENSO & Literasi Cuaca BMKG',
        points: [
          'El Niño memicu kemarau lebih panjang dan risiko kekeringan/karhutla di Indonesia; La Niña meningkatkan curah hujan dan risiko banjir/longsor.',
          'Selalu verifikasi informasi cuaca ekstrem dan tinggi gelombang pelayaran (mis. jalur Sorong–Waisai) melalui kanal resmi BMKG Stasiun Meteorologi DEO Sorong.',
        ],
      },
    ],
  },
  {
    id: 'hidrosfer',
    subjectId: 'geografi',
    babLabel: 'Bab 6',
    title: 'Dinamika Hidrosfer',
    duration: '06:28',
    beats: 20,
    sizeLabel: '20,7 MB',
    accentColor: '#0F766E',
    accentBg: '#F0FDFA',
    coverUrl: '/assets/videos/cover-hidrosfer.webp',
    videoUrl: `${RAW_BASE}/3%20-%20Bab%206%20Dinamika%20Hidrosfer%20(Geografi%20Kelas%2010%20SMA).mp4`,
    summary:
      'Eksplorasi terstruktur siklus hidrologi pendek–sedang–panjang, daerah aliran sungai (DAS), air tanah & akuifer, morfologi dasar samudra, Arlindo, serta batas laut UNCLOS 1982.',
    keyTopics: [
      'Siklus hidrologi pendek, sedang & panjang',
      'Hulu–tengah–hilir sungai & pola DAS',
      'Infiltrasi, air tanah freatik & artesis',
      'Zona litoral, neritik, batial & abisal',
      'Arlindo, UNCLOS 1982 & Ekonomi Biru',
    ],
    textSummarySections: [
      {
        heading: '1. Siklus Hidrologi & Air Tanah',
        points: [
          'Siklus pendek: penguapan laut → kondensasi → hujan di laut. Siklus sedang: awan terbawa ke darat → hujan → sungai/infiltrasi kembali ke laut. Siklus panjang: membentuk salju/es (contoh: puncak Jayawijaya).',
          'Air meresap lewat infiltrasi menjadi air tanah freatik (dangkal, di atas lapisan kedap pertama) dan air tanah artesis (tertekan di antara dua lapisan kedap air).',
        ],
      },
      {
        heading: '2. Daerah Aliran Sungai (DAS) & Studi Kasus Remu',
        points: [
          'Hulu berlembah V dengan arus deras dan erosi vertikal; tengah membentuk meander; hilir mendatar membentuk delta/muara.',
          'DAS Remu di Kota Sorong menunjukkan bahwa alih fungsi lahan hulu dan sampah drainase hilir memicu genangan banjir; solusinya meliputi reboisasi, biopori, dan pengelolaan sampah 3R.',
        ],
      },
      {
        heading: '3. Morfologi Dasar Laut, Arlindo & UNCLOS 1982',
        points: [
          'Zona kedalaman laut: Litoral (pasang surut), Neritik (<200 m, kaya ikan & terumbu karang seperti Selat Sele–Raja Ampat), Batial (200–2.000 m), dan Abisal (>2.000 m, lokasi palung seperti Palung Mariana).',
          'Batas laut Indonesia (UNCLOS 1982): Laut Teritorial (12 mil laut), Zona Tambahan (24 mil laut), ZEE (200 mil laut), dan Landas Kontinen.',
        ],
      },
    ],
  },
  {
    id: 'ant-bab2',
    subjectId: 'antropologi',
    babLabel: 'Bab 2',
    title: 'Diferensiasi Sosial',
    duration: '07:24',
    beats: 36,
    sizeLabel: '8,8 MB',
    accentColor: '#B45309',
    accentBg: '#FFFBEB',
    coverUrl: '/assets/videos/cover-ant2.webp',
    videoUrl: `${RAW_BASE}/4%20-%20Bab%202%20Diferensiasi%20Sosial%20(Antropologi%20Kelas%2010%20SMA).mp4`,
    summary:
      'Pembahasan sinkron VO dan diagram visual tentang hakikat diferensiasi horizontal vs stratifikasi vertikal, 99,9% DNA identik, 1.340 suku & 718 bahasa, kekerabatan Moi/Biak/Minang/Jawa, serta IKUB 2025.',
    keyTopics: [
      'Horizontal vs vertikal (3 ciri & 3 jenis)',
      '99,9% DNA identik (AAA & AABA)',
      '1.340 suku bangsa & 428 bahasa Papua',
      'Patrilineal (Moi/Biak), matrilineal & parental',
      'Putusan MK 97/2016 & grafik IKUB 2025',
    ],
    textSummarySections: [
      {
        heading: '1. Hakikat Diferensiasi Sosial (Horizontal)',
        points: [
          'Diferensiasi mengelompokkan masyarakat secara setara tanpa tingkatan atas–bawah, mencakup ciri fisik (ras), budaya (suku, klan, agama), dan sosial (profesi, gender).',
          'Antropologi biologis modern (AAA & AABA) menegaskan 99,9% DNA manusia identik; ras merupakan konstruksi sosial dan bukan dasar hierarki.',
        ],
      },
      {
        heading: '2. Keberagaman Suku, Bahasa & Sistem Kekerabatan',
        points: [
          'BPS mencatat ±1.340 suku bangsa dan Kemendikdasmen memetakan 718 bahasa daerah di Indonesia (termasuk 428 bahasa di Tanah Papua, seperti bahasa Suku Moi di Sorong).',
          'Tiga sistem kekerabatan setara: Patrilineal (garis ayah: Batak, Maluku, gelet Suku Moi, keret Suku Biak), Matrilineal (garis ibu: Minangkabau), dan Parental/Bilateral (seimbang: Jawa & Sunda).',
        ],
      },
      {
        heading: '3. Kerukunan Beragama & IKUB 2025',
        points: [
          'Indonesia mengakui 6 agama resmi dan Penghayat Kepercayaan yang hak administrasinya dijamin setara lewat Putusan MK No. 97/PUU-XIV/2016.',
          'Skor IKUB 2025 mencapai 77,89 (Toleransi 88,82; Kesetaraan 79,35; Kebersamaan 65,49), mengingatkan pentingnya kolaborasi lintas iman di kehidupan nyata.',
        ],
      },
    ],
  },
  {
    id: 'ant-bab3',
    subjectId: 'antropologi',
    babLabel: 'Bab 3',
    title: 'Stratifikasi Sosial',
    duration: '07:10',
    beats: 36,
    sizeLabel: '8,4 MB',
    accentColor: '#B45309',
    accentBg: '#FFFBEB',
    coverUrl: '/assets/videos/cover-ant3.webp',
    videoUrl: `${RAW_BASE}/5%20-%20Bab%203%20Stratifikasi%20Sosial%20(Antropologi%20Kelas%2010%20SMA).mp4`,
    summary:
      'Penjelasan terstruktur 4 dasar pelapisan (kekayaan, kekuasaan, kehormatan, ilmu), sifat tertutup/terbuka/campuran, mobilitas sosial, klasifikasi ekonomi–sosial–politik, serta keadilan & empati sosial.',
    keyTopics: [
      'Piramida 4 dasar stratifikasi sosial',
      'Proses alamiah vs sengaja disusun',
      'Tertutup, terbuka, campuran & 3 arah mobilitas',
      'Feodal, kasta, kelas, oligarkis & demokratis',
      'Keadilan kesempatan & etika kajian sosial',
    ],
    textSummarySections: [
      {
        heading: '1. Pengertian & 4 Dasar Stratifikasi',
        points: [
          'Stratifikasi sosial adalah pelapisan masyarakat secara vertikal akibat perbedaan akses terhadap sesuatu yang dihargai.',
          'Empat dasar utama: kekayaan (ekonomi), kekuasaan/wewenang (politik), kehormatan (status adat/keturunan), dan ilmu pengetahuan (pendidikan/keahlian).',
        ],
      },
      {
        heading: '2. Sifat Pelapisan & Mobilitas Sosial',
        points: [
          'Tertutup (kasta/feodal, status ascribed sejak lahir), Terbuka (kelas modern, mobilitas lewat prestasi/achieved status), dan Campuran (gabungan keduanya).',
          'Mobilitas terbagi menjadi vertikal naik (social climbing), vertikal turun (social sinking), dan horizontal (setara). Pendidikan menjadi saluran utama mobilitas positif.',
        ],
      },
      {
        heading: '3. Keadilan Kesempatan & Etika Sosial',
        points: [
          'Klasifikasi meliputi sistem ekonomi (kelas atas–menengah–bawah), sosial (kasta/feodal), dan politik (oligarkis, otokratis, demokratis).',
          'Memahami stratifikasi bertujuan menumbuhkan empati sosial, menolak sikap merendahkan, serta mendorong keadilan akses pendidikan dan kesejahteraan.',
        ],
      },
    ],
  },
  {
    id: 'pkn-bab3',
    subjectId: 'pkn',
    babLabel: 'Bab 3',
    title: 'Bhinneka Tunggal Ika',
    duration: '06:33',
    beats: 36,
    sizeLabel: '7,7 MB',
    accentColor: '#BE123C',
    accentBg: '#FFF1F2',
    coverUrl: '/assets/videos/cover-pkn3.webp',
    videoUrl: `${RAW_BASE}/6%20-%20Bab%203%20Bhinneka%20Tunggal%20Ika%20(Pendidikan%20Pancasila%20Kelas%2010%20SMA).mp4`,
    summary:
      'Ulasan sejarah semboyan dari Kitab Sutasoma ke Garuda Pancasila (UU 24/2009), peta 5 tradisi gotong royong Nusantara, 4 jenis gotong royong Koentjaraningrat, serta ekonomi asas kekeluargaan & koperasi.',
    keyTopics: [
      'Kitab Sutasoma, M. Yamin & Sultan Hamid II',
      'Makna bulu Garuda 17–8–1945 (UU 24/2009)',
      'Marsiadapari, Sambatan, Subak, Mapalus, Bakar Batu',
      '4 jenis gotong royong Koentjaraningrat',
      'Koperasi Mohammad Hatta & asas kekeluargaan',
    ],
    textSummarySections: [
      {
        heading: '1. Sejarah Semboyan & Lambang Garuda Pancasila',
        points: [
          'Bhinneka Tunggal Ika berasal dari Kitab Sutasoma karya Mpu Tantular ("berbeda-beda tetapi tetap satu"). Diusulkan Mohammad Yamin dan dirancang Sultan Hamid II pada Garuda Pancasila.',
          'UU No. 24 Tahun 2009 mengatur lambang negara: bulu sayap 17, ekor 8, pangkal ekor 19, dan leher 45 melambangkan tanggal kemerdekaan 17 Agustus 1945.',
        ],
      },
      {
        heading: '2. Tradisi Gotong Royong Nusantara',
        points: [
          'Contoh nyata di berbagai daerah: Marsiadapari (Batak), Sambatan (Jawa), Subak (Bali, diakui UNESCO), Mapalus (Minahasa), dan Bakar Batu (Papua).',
          'Menurut Koentjaraningrat, 4 jenis gotong royong mencakup: pertanian, sekitar rumah tangga, persiapan upacara/pesta, serta saat kecelakaan/bencana/kematian.',
        ],
      },
      {
        heading: '3. Ekonomi Asas Kekeluargaan & Ruang Digital Sehat',
        points: [
          'Mohammad Hatta mengembangkan koperasi berdasarkan Pasal 33 UUD 1945 dengan asas kekeluargaan demi kesejahteraan bersama.',
          'Wujud kebhinekaan pelajar mencakup menolak perundungan dan menahan diri dari penyebaran hoaks atau ujaran kebencian bernuansa SARA.',
        ],
      },
    ],
  },
  {
    id: 'pkn-bab4',
    subjectId: 'pkn',
    babLabel: 'Bab 4',
    title: 'NKRI & Bela Negara',
    duration: '06:35',
    beats: 36,
    sizeLabel: '7,8 MB',
    accentColor: '#BE123C',
    accentBg: '#FFF1F2',
    coverUrl: '/assets/videos/cover-pkn4.webp',
    videoUrl: `${RAW_BASE}/7%20-%20Bab%204%20NKRI%20dan%20Bela%20Negara%20(Pendidikan%20Pancasila%20Kelas%2010%20SMA).mp4`,
    summary:
      'Penjelasan keseimbangan hak dan kewajiban di sekolah–masyarakat–negara, asas kewarganegaraan (ius sanguinis, ius soli, apatride, bipatride), Pasal 27–30 UUD 1945, serta wujud bela negara pelajar dan profesi.',
    keyTopics: [
      'Hak & kewajiban di 3 lingkungan warga',
      'Pasal 27 Ayat (1) persamaan hukum',
      'Ius sanguinis, ius soli, apatride, bipatride',
      'Peran positif, negatif & Pasal 28 (OSIS)',
      'Bela negara TNI/Polri, profesi & pelajar',
    ],
    textSummarySections: [
      {
        heading: '1. Keseimbangan Hak & Kewajiban Warga Negara',
        points: [
          'Hak dan kewajiban berjalan seimbang di lingkungan sekolah (hak belajar & OSIS, kewajiban tata tertib), masyarakat (hak aman, kewajiban kerja bakti), dan negara (hak perlindungan hukum, kewajiban taat hukum & pajak).',
          'Pasal 27 Ayat (1) UUD NRI 1945 menegaskan persamaan kedudukan seluruh warga negara di hadapan hukum tanpa terkecuali.',
        ],
      },
      {
        heading: '2. Asas Kewarganegaraan (UU No. 12 Tahun 2006)',
        points: [
          'Ius sanguinis (berdasarkan keturunan/darah), ius soli (berdasarkan tempat kelahiran), apatride (tidak memiliki kewarganegaraan), dan bipatride (kewarganegaraan ganda).',
          'Indonesia menganut asas ius sanguinis dan ius soli terbatas untuk melindungi status hukum anak dan mencegah apatride.',
        ],
      },
      {
        heading: '3. Pasal 27–30 UUD 1945 & Wujud Bela Negara',
        points: [
          'Pasal 27 Ayat (3) mengatur hak dan kewajiban bela negara; Pasal 28 & 28E menjamin kebebasan berserikat dan berpendapat secara santun; Pasal 30 mengatur Sishankamrata (TNI/Polri kekuatan utama, rakyat kekuatan pendukung).',
          'Bagi pelajar kelas X, bela negara diwujudkan melalui disiplin belajar, upacara bendera, Pramuka, Pendidikan Pancasila, dan sikap kritis anti-hoaks.',
        ],
      },
    ],
  },
];
