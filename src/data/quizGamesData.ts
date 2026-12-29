export type SphereQuizCategory = 'litosfer' | 'atmosfer' | 'hidrosfer';

export type GameMechanic =
  | 'explorer_room'
  | 'race_sprint'
  | 'pinpoint'
  | 'sequence'
  | 'group_sort'
  | 'match_up'
  | 'speed_quiz'
  | 'swipe_verify'
  | 'case_sprint'
  | 'balloon_ascent'
  | 'rescue_mission'
  | 'pipe_puzzle';

export type AvatarSvgKey =
  | 'vulkan'
  | 'seismik'
  | 'stratosfer'
  | 'cuaca'
  | 'palung'
  | 'das';

export type PinpointDiagramKind = 'earth_cross_section' | 'aquifer_ocean_zones';

export type ExplorerRoomTheme =
  | 'vulkan_seismik'
  | 'observatorium_cuaca'
  | 'lab_pesisir_das';

export interface ExplorerAvatar {
  id: string;
  name: string;
  role: string;
  color: string;
  accent: string;
  emoji: string;
  svgKey: AvatarSvgKey;
  bio: string;
}

export interface AnswerReviewItem {
  questionId: string;
  prompt: string;
  userAnswer: string;
  correctAnswer: string;
  isCorrect: boolean;
  explanation: string;
}

export interface QuizCompletionPayload {
  correctCount: number;
  wrongCount: number;
  elapsedMs: number;
  answersReview: AnswerReviewItem[];
}

export interface PinpointHotspot {
  id: string;
  label: string;
  shortLabel: string;
  /** Posisi horizontal (%) relatif terhadap wadah diagram SVG */
  xPercent: number;
  /** Posisi vertikal (%) relatif terhadap wadah diagram SVG */
  yPercent: number;
  prompt: string;
  clue: string;
  explanation: string;
}

export interface SequenceItem {
  id: string;
  label: string;
  detail: string;
  /** Urutan benar 1-indexed */
  correctOrder: number;
  explanation: string;
}

export interface GroupSortBucket {
  id: string;
  label: string;
  color: string;
  hint: string;
}

export interface GroupSortItem {
  id: string;
  label: string;
  correctBucketId: string;
  explanation: string;
}

export interface MatchPair {
  id: string;
  left: string;
  right: string;
  hint?: string;
  explanation: string;
}

export interface SwipeStatement {
  id: string;
  statement: string;
  sourceBadge: string;
  isFact: boolean;
  explanation: string;
}

export interface ChoiceQuestion {
  id: string;
  prompt: string;
  contextBox?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  timeLimitSec?: number;
}

export interface ExplorerStation {
  id: string;
  label: string;
  badge: string;
  /** Posisi X (%) pada peta ruang eksplorasi 2D */
  xPercent: number;
  /** Posisi Y (%) pada peta ruang eksplorasi 2D */
  yPercent: number;
  prompt: string;
  contextBox?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface RescueScenario {
  id: string;
  waveNumber: number;
  threatLabel: string;
  threatType: 'gempa' | 'tsunami' | 'vulkanik' | 'likuefaksi' | 'longsor' | 'sesar';
  villageStatus: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  damageOnWrong: number;
  timeLimitSec: number;
  explanation: string;
}

export interface BalloonStage {
  id: string;
  altitudeKm: number;
  layerLabel: string;
  tempLabel: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export type PipePuzzleTileKind =
  | 'source'
  | 'sink'
  | 'straight'
  | 'corner'
  | 'tee'
  | 'hazard'
  | 'rock';

export interface PipePuzzleTileSpec {
  row: number;
  col: number;
  kind: PipePuzzleTileKind;
  initialRotation: 0 | 90 | 180 | 270;
  targetRotation?: 0 | 90 | 180 | 270;
  label?: string;
  locked?: boolean;
}

export interface PipePuzzleConfig {
  rows: number;
  cols: number;
  sourceLabel: string;
  sinkLabel: string;
  hazardLabel: string;
  hintText: string;
  tiles: PipePuzzleTileSpec[];
}

export interface QuizGameItem {
  id: string;
  sphere: SphereQuizCategory;
  mechanic: GameMechanic;
  title: string;
  shortTitle: string;
  subtitle: string;
  description: string;
  instruction: string;
  estimatedMinutes: number;
  difficulty: 'Dasar' | 'Menengah' | 'Tantangan';
  questionCount: number;
  accentColor: string;
  diagramKind?: PinpointDiagramKind;
  timePerQuestionSec?: number;
  roomTheme?: ExplorerRoomTheme;
  pinpoints?: PinpointHotspot[];
  sequenceItems?: SequenceItem[];
  groupBuckets?: GroupSortBucket[];
  groupItems?: GroupSortItem[];
  matchPairs?: MatchPair[];
  swipeStatements?: SwipeStatement[];
  questions?: ChoiceQuestion[];
  stations?: ExplorerStation[];
  rescueScenarios?: RescueScenario[];
  balloonStages?: BalloonStage[];
  pipePuzzle?: PipePuzzleConfig;
}

export const SPHERE_QUIZ_META: Record<
  SphereQuizCategory,
  { label: string; babLabel: string; accent: string; softBg: string; border: string; tagline: string }
> = {
  litosfer: {
    label: 'Litosfer',
    babLabel: 'Bab 4',
    accent: '#C84B31',
    softBg: '#FDF1EE',
    border: '#F3CFC6',
    tagline: 'Lapisan bumi, tektonik lempeng, batuan, tanah, dan mitigasi vulkanik-seismik.',
  },
  atmosfer: {
    label: 'Atmosfer',
    babLabel: 'Bab 5',
    accent: '#0B6FA4',
    softBg: '#EDF6FC',
    border: '#C3DFEF',
    tagline: 'Lapisan udara, awan, hujan, klasifikasi iklim, ENSO, dan literasi info BMKG.',
  },
  hidrosfer: {
    label: 'Hidrosfer',
    babLabel: 'Bab 6',
    accent: '#0D7A6F',
    softBg: '#ECF8F6',
    border: '#BBE2DD',
    tagline: 'Siklus hidrologi, akuifer, zona dasar laut, UNCLOS 1982, Arlindo, dan DAS.',
  },
};

export const MECHANIC_LABELS: Record<GameMechanic, string> = {
  explorer_room: 'Ruang Eksplorasi',
  race_sprint: 'Balap Geosfer',
  pinpoint: 'Diagram Pinpoint',
  sequence: 'Urutkan',
  group_sort: 'Group Sort',
  match_up: 'Match-Up',
  speed_quiz: 'Tebak Cepat',
  swipe_verify: 'Fakta vs Hoaks',
  case_sprint: 'Kasus Cepat',
  balloon_ascent: 'Roket / Balon',
  rescue_mission: 'Misi Penyelamatan',
  pipe_puzzle: 'Puzzle Pipa',
};

export const EXPLORER_AVATARS: readonly ExplorerAvatar[] = [
  {
    id: 'vulkan',
    name: 'Penjelajah Vulkan',
    role: 'Ahli Gunung Api',
    color: '#C84B31',
    accent: '#F5B841',
    emoji: '🌋',
    svgKey: 'vulkan',
    bio: 'Tangguh memetakan dapur magma dan jalur evakuasi gunung api aktif.',
  },
  {
    id: 'seismik',
    name: 'Ahli Seismik',
    role: 'Peneliti Lempeng',
    color: '#8D3B2C',
    accent: '#E07A5F',
    emoji: '📡',
    svgKey: 'seismik',
    bio: 'Cermat membaca gelombang P, S, dan sinyal patahan kerak bumi.',
  },
  {
    id: 'stratosfer',
    name: 'Pilot Stratosfer',
    role: 'Penjelajah Langit',
    color: '#0B6FA4',
    accent: '#38BDF8',
    emoji: '✈️',
    svgKey: 'stratosfer',
    bio: 'Terbang stabil di atas awan melintasi lapisan ozon menuju Garis Kármán.',
  },
  {
    id: 'cuaca',
    name: 'Pengamat Cuaca',
    role: 'Analis BMKG',
    color: '#1D4ED8',
    accent: '#93C5FD',
    emoji: '🌤️',
    svgKey: 'cuaca',
    bio: 'Jeli membedakan pola awan, curah hujan, dan fakta iklim resmi.',
  },
  {
    id: 'palung',
    name: 'Penyelam Palung',
    role: 'Oseanografer',
    color: '#0D7A6F',
    accent: '#2DD4BF',
    emoji: '🤿',
    svgKey: 'palung',
    bio: 'Siap menyelam menelusuri zona neritik hingga palung abisal terdalam.',
  },
  {
    id: 'das',
    name: 'Penjaga DAS',
    role: 'Konservasionis Air',
    color: '#047857',
    accent: '#6EE7B7',
    emoji: '🌿',
    svgKey: 'das',
    bio: 'Melindungi daerah aliran sungai, akuifer, dan ekosistem mangrove pesisir.',
  },
];

export const QUIZ_GAMES: QuizGameItem[] = [
  // ============================================================
  // LITOSFER (6 GAME)
  // ============================================================
  {
    id: 'lit-pinpoint',
    sphere: 'litosfer',
    mechanic: 'pinpoint',
    title: 'Label Diagram Penampang Bumi',
    shortTitle: 'Penampang Bumi',
    subtitle: 'Identifikasi lapisan kerak, mantel, inti, hingga dapur magma.',
    description:
      'Klik titik yang tepat pada diagram penampang bumi untuk mengenali Sial, Sima, Mantel, Inti Luar, Inti Dalam, dan Dapur Magma.',
    instruction:
      'Baca petunjuk lokasi di bagian atas, lalu klik pin yang paling tepat pada diagram penampang bumi.',
    estimatedMinutes: 4,
    difficulty: 'Dasar',
    questionCount: 10,
    accentColor: '#C84B31',
    diagramKind: 'earth_cross_section',
    pinpoints: [
      {
        id: 'lit-pin-sial',
        label: 'Kerak Benua (Sial)',
        shortLabel: 'Sial',
        xPercent: 25,
        yPercent: 22,
        prompt: 'Klik lapisan kerak bumi bagian atas yang kaya silika dan aluminium (Sial).',
        clue: 'Terletak di bawah daratan benua, tersusun terutama dari batuan granit yang relatif ringan.',
        explanation:
          'Lapisan Sial (Silika-Aluminium) membentuk kerak benua dengan massa jenis sekitar 2,7 g/cm³ dan ketebalan rata-rata 30–50 km.',
      },
      {
        id: 'lit-pin-sima',
        label: 'Kerak Samudra (Sima)',
        shortLabel: 'Sima',
        xPercent: 72,
        yPercent: 26,
        prompt: 'Klik lapisan kerak samudra yang kaya silika dan magnesium (Sima).',
        clue: 'Lebih tipis daripada kerak benua, berada di bawah lantai samudra, didominasi batuan basalt.',
        explanation:
          'Lapisan Sima (Silika-Magnesium) lebih padat (~3,0 g/cm³) dan lebih tipis (5–10 km) sehingga menunjam saat bertemu kerak benua di zona subduksi.',
      },
      {
        id: 'lit-pin-magma',
        label: 'Dapur Magma',
        shortLabel: 'Dapur Magma',
        xPercent: 48,
        yPercent: 18,
        prompt: 'Klik ruang penampungan batuan pijar di bawah tubuh gunung api (Dapur Magma).',
        clue: 'Berada tepat di bawah kawah/kerucut vulkanik dan menjadi sumber material erupsi.',
        explanation:
          'Dapur magma adalah kantong di dalam kerak bumi tempat magma terkumpul sebelum terdorong naik melalui pipa kepundan saat terjadi erupsi.',
      },
      {
        id: 'lit-pin-mantel',
        label: 'Mantel Bumi',
        shortLabel: 'Mantel',
        xPercent: 50,
        yPercent: 46,
        prompt: 'Klik lapisan terbesar penyusun volume bumi tempat terjadinya arus konveksi (Mantel).',
        clue: 'Di antara kerak bumi dan inti luar, meliputi sekitar 84% volume bumi.',
        explanation:
          'Mantel bumi memiliki ketebalan sekitar 2.900 km. Arus konveksi panas di mantel (terutama astenosfer) menggerakkan lempeng tektonik.',
      },
      {
        id: 'lit-pin-inti-luar',
        label: 'Inti Luar',
        shortLabel: 'Inti Luar',
        xPercent: 50,
        yPercent: 68,
        prompt: 'Klik lapisan inti bumi yang berwujud cair dan menghasilkan medan magnet bumi.',
        clue: 'Mengelilingi pusat terdalam bumi; gelombang seismik S tidak dapat menembusnya.',
        explanation:
          'Inti luar tersusun dari besi dan nikel cair (ketebalan ±2.200 km). Pergerakan konveksinya membangkitkan efek dinamo pembentuk medan magnet bumi.',
      },
      {
        id: 'lit-pin-inti-dalam',
        label: 'Inti Dalam',
        shortLabel: 'Inti Dalam',
        xPercent: 50,
        yPercent: 86,
        prompt: 'Klik pusat terdalam bumi yang berwujud padat akibat tekanan sangat tinggi.',
        clue: 'Suhunya dapat mencapai 5.000–6.000°C namun tetap padat karena tekanan ekstrem.',
        explanation:
          'Inti dalam tersusun dari paduan besi-nikel padat dengan jari-jari sekitar 1.220 km. Tekanan luar biasa mencegahnya mencair meski suhunya sangat tinggi.',
      },
      {
        id: 'lit-pin-kawah',
        label: 'Kawah Gunung Api',
        shortLabel: 'Kawah',
        xPercent: 48,
        yPercent: 7,
        prompt: 'Klik bukaan di puncak gunung api tempat keluarnya lava, abu, dan gas vulkanik.',
        clue: 'Terletak paling atas di permukaan, tepat di atas dapur magma.',
        explanation:
          'Kawah adalah depresi berbentuk corong di puncak gunung api yang menjadi ujung pipa kepundan saat erupsi berlangsung.',
      },
      {
        id: 'lit-pin-moho',
        label: 'Diskontinuitas Moho',
        shortLabel: 'Moho',
        xPercent: 28,
        yPercent: 33,
        prompt: 'Klik bidang batas antara kerak bumi (Sial/Sima) dan mantel bumi (Diskontinuitas Moho).',
        clue: 'Terletak tepat di bawah kerak dan di atas mantel atas.',
        explanation:
          'Diskontinuitas Mohorovičić (Moho) menandai batas perubahan kecepatan gelombang seismik dari kerak bumi yang kurang rapat ke mantel yang lebih padat.',
      },
      {
        id: 'lit-pin-astenosfer',
        label: 'Astenosfer',
        shortLabel: 'Astenosfer',
        xPercent: 74,
        yPercent: 42,
        prompt: 'Klik zona mantel atas yang bersifat plastis/lunak tempat lempeng litosfer mengapung.',
        clue: 'Berada di bagian atas mantel tempat arus konveksi penggerak lempeng terjadi.',
        explanation:
          'Astenosfer terletak pada kedalaman sekitar 100–400 km. Sifatnya yang plastis memungkinkan lempeng tektonik di atasnya bergerak perlahan.',
      },
      {
        id: 'lit-pin-gutenberg',
        label: 'Diskontinuitas Gutenberg',
        shortLabel: 'Gutenberg',
        xPercent: 31,
        yPercent: 60,
        prompt: 'Klik bidang batas antara mantel bumi yang padat dan inti luar yang cair.',
        clue: 'Terletak di kedalaman ±2.900 km tepat sebelum inti luar.',
        explanation:
          'Diskontinuitas Gutenberg memisahkan mantel bawah dengan inti luar cair sehingga gelombang seismik S terhenti dan tidak dapat melaluinya.',
      },
    ],
  },
  {
    id: 'lit-sequence',
    sphere: 'litosfer',
    mechanic: 'sequence',
    title: 'Urutkan Siklus Batuan & Lapisan',
    shortTitle: 'Siklus Batuan',
    subtitle: 'Susun tahapan transformasi magma hingga kembali meleleh menjadi magma.',
    description:
      'Latih pemahamanmu tentang urutan proses siklus batuan: pendinginan, pelapukan, transportasi, litifikasi, metamorfosis, hingga pelelehan ulang.',
    instruction:
      'Gunakan tombol naik/turun atau ketuk kartu untuk menyusun urutan siklus batuan dari tahap 1 hingga 10.',
    estimatedMinutes: 4,
    difficulty: 'Dasar',
    questionCount: 10,
    accentColor: '#C84B31',
    sequenceItems: [
      {
        id: 'lit-seq-1',
        label: 'Magma di Dapur Magma',
        detail: 'Batuan cair pijar panas yang tersimpan jauh di dalam kerak bumi.',
        correctOrder: 1,
        explanation:
          'Semua batuan pada awalnya berasal dari magma pijar yang berada di dalam mantel atas atau dapur magma.',
      },
      {
        id: 'lit-seq-2',
        label: 'Pendinginan & Kristalisasi',
        detail: 'Suhu magma turun perlahan maupun cepat hingga mineral mulai mengkristal.',
        correctOrder: 2,
        explanation:
          'Pendinginan lambat di dalam bumi menghasilkan kristal besar, sedangkan pendinginan cepat di permukaan menghasilkan kristal halus.',
      },
      {
        id: 'lit-seq-3',
        label: 'Terbentuk Batuan Beku',
        detail: 'Contohnya granit (dalam), andesit (tengah), dan basalt (luar).',
        correctOrder: 3,
        explanation:
          'Batuan beku adalah jenis batuan pertama yang terbentuk langsung dari pembekuan magma atau lava.',
      },
      {
        id: 'lit-seq-4',
        label: 'Pelapukan oleh Cuaca & Organisme',
        detail: 'Hujan, angin, perubahan suhu, dan akar memecah batuan menjadi butiran kecil.',
        correctOrder: 4,
        explanation:
          'Pelapukan fisik, kimia, dan biologis menghancurkan batuan beku yang tersingkap di permukaan bumi.',
      },
      {
        id: 'lit-seq-5',
        label: 'Erosi & Pengangkutan (Transportasi)',
        detail: 'Aliran sungai, ombak, dan angin memindahkan fragmen batuan ke tempat lain.',
        correctOrder: 5,
        explanation:
          'Tenaga eksogen mengikis lalu mengangkut hasil pelapukan dari daerah tinggi menuju cekungan yang lebih rendah.',
      },
      {
        id: 'lit-seq-6',
        label: 'Sedimentasi (Pengendapan)',
        detail: 'Material terangkut diendapkan berlapis-lapis di sungai, danau, atau dasar laut.',
        correctOrder: 6,
        explanation:
          'Ketika energi arus melemah, pasir, lumpur, dan kerikil mengendap membentuk lapisan sedimen.',
      },
      {
        id: 'lit-seq-7',
        label: 'Litifikasi (Kompaksi & Sementasi)',
        detail: 'Endapan tertekan dan direkatkan mineral hingga mengeras menjadi batu.',
        correctOrder: 7,
        explanation:
          'Beban lapisan di atasnya memadatkan (kompaksi) dan merekatkan (sementasi) butiran menjadi batuan sedimen.',
      },
      {
        id: 'lit-seq-8',
        label: 'Terbentuk Batuan Sedimen',
        detail: 'Contohnya batu pasir, batu serpih, dan batu gamping (kapur).',
        correctOrder: 8,
        explanation:
          'Batuan sedimen umumnya berlapis-lapis dan sering menyimpan fosil organisme masa lampau.',
      },
      {
        id: 'lit-seq-9',
        label: 'Panas & Tekanan → Batuan Metamorf',
        detail: 'Batuan tertimbun dalam berubah struktur tanpa meleleh (misal: marmer & sabak).',
        correctOrder: 9,
        explanation:
          'Suhu dan tekanan tinggi di dalam kerak mengubah mineral batuan asal menjadi batuan metamorf.',
      },
      {
        id: 'lit-seq-10',
        label: 'Subduksi & Pelelehan Ulang → Magma',
        detail: 'Batuan terdorong ke zona panas hingga mencair kembali menjadi magma.',
        correctOrder: 10,
        explanation:
          'Di zona subduksi, batuan mengalami pelelehan ulang (melting) sehingga siklus batuan kembali berulang.',
      },
    ],
  },
  {
    id: 'lit-speed',
    sphere: 'litosfer',
    mechanic: 'speed_quiz',
    title: 'Tebak Cepat Cincin Api & Mitigasi',
    shortTitle: 'Cincin Api Cepat',
    subtitle: 'Uji refleks dan akurasi tentang tektonik Indonesia & keselamatan gempa.',
    description:
      'Jawab 10 soal pilihan ganda berwaktu tentang pertemuan tiga lempeng di Indonesia, tipe gunung api, skala gempa, dan langkah mitigasi tepat.',
    instruction:
      'Pilih jawaban benar sebelum waktu habis untuk mempertahankan streak poinmu!',
    estimatedMinutes: 4,
    difficulty: 'Menengah',
    questionCount: 10,
    accentColor: '#C84B31',
    timePerQuestionSec: 40,
    questions: [
      {
        id: 'lit-spd-1',
        prompt: 'Tiga lempeng tektonik utama yang bertemu dan membentuk kerentanan gempa di Indonesia adalah...',
        options: [
          'Eurasia, Indo-Australia, dan Pasifik',
          'Afrika, Amerika Selatan, dan Eurasia',
          'Pasifik, Nazca, dan Antartika',
          'Indo-Australia, Arab, dan Filipina',
        ],
        correctIndex: 0,
        explanation:
          'Indonesia terletak di pertemuan tiga lempeng besar: Eurasia (utara), Indo-Australia (selatan), dan Pasifik (timur).',
      },
      {
        id: 'lit-spd-2',
        prompt: 'Saat berada di dalam ruang kelas bertingkat dan terjadi gempa kuat, tindakan pertama paling aman adalah...',
        options: [
          'Berlari menuruni tangga sambil berebut keluar',
          'Berlindung di bawah meja kokoh (Drop, Cover, Hold On)',
          'Langsung naik lift menuju lantai dasar',
          'Berdiri tepat di dekat jendela kaca besar',
        ],
        correctIndex: 1,
        explanation:
          'Prosedur Drop, Cover, and Hold On melindungi kepala dan tubuh dari reruntuhan sebelum keluar dengan tertib setelah guncangan mereda.',
      },
      {
        id: 'lit-spd-3',
        prompt: 'Gunung api berbentuk kerucut berlapis-lapis hasil erupsi eksplosif dan efusif bergantian (contoh: Merapi, Semeru) disebut...',
        options: [
          'Gunung api perisai (shield)',
          'Gunung api maar',
          'Gunung api strato (kerucut)',
          'Kaldera bawah laut',
        ],
        correctIndex: 2,
        explanation:
          'Mayoritas gunung api di Indonesia bertipe strato yang tersusun dari lapisan lava dan material piroklastik secara bergantian.',
      },
      {
        id: 'lit-spd-4',
        prompt: 'Tanda alami yang paling patut diwaspadai sebagai potensi tsunami sesaat setelah gempa besar di pesisir adalah...',
        options: [
          'Air laut surut tiba-tiba secara tidak wajar disertai suara gemuruh',
          'Suhu udara siang hari menjadi sangat panas',
          'Awan sirus terlihat tipis di langit barat',
          'Angin darat bertiup pelan pada dini hari',
        ],
        correctIndex: 0,
        explanation:
          'Surutnya air laut secara mendadak dan gemuruh dari arah laut merupakan indikasi gelombang tsunami. Segera evakuasi ke tempat tinggi!',
      },
      {
        id: 'lit-spd-5',
        prompt: 'Titik sumber gempa bumi di dalam kerak bumi tempat patahan pertama kali bergerak disebut...',
        options: ['Episentrum', 'Hiposentrum', 'Isoseista', 'Pleistoseista'],
        correctIndex: 1,
        explanation:
          'Hiposentrum adalah pusat gempa di bawah permukaan bumi, sedangkan episentrum adalah titik proyeksinya di permukaan bumi.',
      },
      {
        id: 'lit-spd-6',
        prompt: 'Bahaya paling mematikan pada erupsi Gunung Merapi berupa awan gas panas dan material vulkanik yang meluncur cepat disebut...',
        options: ['Lahar dingin', 'Solfatara', 'Awan panas guguran (wedhus gembel)', 'Fumarol'],
        correctIndex: 2,
        explanation:
          'Aliran piroklastik atau awan panas guguran bergerak sangat cepat dengan suhu ratusan derajat Celsius sehingga sangat berbahaya.',
      },
      {
        id: 'lit-spd-7',
        prompt: 'Batas lempeng tektonik tempat dua lempeng saling bertumbukan dan salah satunya menunjam ke bawah disebut...',
        options: ['Divergen', 'Konvergen (Subduksi)', 'Transform (Sesar geser)', 'Hotspot'],
        correctIndex: 1,
        explanation:
          'Zona konvergen subduksi terjadi ketika lempeng samudra yang lebih rapat menunjam ke bawah lempeng benua, memicu palung, gempa besar, dan busur gunung api.',
      },
      {
        id: 'lit-spd-8',
        prompt: 'Status aktivitas gunung api tertinggi menurut PVMBG ketika erupsi mengancam permukiman dan wajib evakuasi segera adalah...',
        options: ['Level I (Normal)', 'Level II (Waspada)', 'Level III (Siaga)', 'Level IV (Awas)'],
        correctIndex: 3,
        explanation:
          'Tingkat aktivitas gunung api di Indonesia berurutan dari Normal (I), Waspada (II), Siaga (III), hingga tertinggi Awas (IV).',
      },
      {
        id: 'lit-spd-9',
        prompt: 'Skala yang mengukur tingkat kerusakan dan guncangan gempa yang dirasakan manusia di permukaan bumi (I–XII) adalah...',
        options: ['Skala Richter', 'Skala MMI (Mercalli)', 'Skala Mohs', 'Skala Beaufort'],
        correctIndex: 1,
        explanation:
          'Skala Modified Mercalli Intensity (MMI) menilai intensitas dampak gempa berdasarkan pengamatan dan kerusakan fisik, berbeda dengan magnitudo.',
      },
      {
        id: 'lit-spd-10',
        prompt: 'Alat yang digunakan oleh BMKG untuk mencatat getaran gelombang gempa bumi adalah...',
        options: ['Barometer', 'Seismograf', 'Anemometer', 'Higrometer'],
        correctIndex: 1,
        explanation:
          'Seismograf merekam rambatan gelombang P dan S di kerak bumi menjadi grafik seismogram untuk menentukan pusat dan kekuatan gempa.',
      },
    ],
  },
  {
    id: 'lit-sort',
    sphere: 'litosfer',
    mechanic: 'group_sort',
    title: 'Group Sort Batuan & Tanah RI',
    shortTitle: 'Sortir Batuan & Tanah',
    subtitle: 'Kelompokkan contoh batuan dan tanah khas Indonesia ke kategori yang tepat.',
    description:
      'Ketuk setiap kartu lalu masukkan ke keranjang yang tepat: Batuan Beku, Batuan Sedimen, Batuan Metamorf, atau Jenis Tanah Subur Indonesia.',
    instruction:
      'Pilih satu kartu istilah di bawah, lalu ketuk kategori tempat istilah tersebut seharusnya berada.',
    estimatedMinutes: 4,
    difficulty: 'Dasar',
    questionCount: 10,
    accentColor: '#C84B31',
    groupBuckets: [
      { id: 'beku', label: 'Batuan Beku', color: '#C84B31', hint: 'Hasil pembekuan magma/lava' },
      { id: 'sedimen', label: 'Batuan Sedimen', color: '#B45309', hint: 'Endapan yang membatu' },
      { id: 'metamorf', label: 'Batuan Metamorf', color: '#6D28D9', hint: 'Berubah karena panas & tekanan' },
      { id: 'tanah', label: 'Tanah RI', color: '#15803D', hint: 'Lapisan media tumbuh' },
    ],
    groupItems: [
      {
        id: 'lit-grp-1',
        label: 'Granit',
        correctBucketId: 'beku',
        explanation: 'Granit adalah batuan beku dalam (plutonik) yang membeku perlahan di dalam kerak bumi sehingga kristalnya kasar.',
      },
      {
        id: 'lit-grp-2',
        label: 'Basalt',
        correctBucketId: 'beku',
        explanation: 'Basalt adalah batuan beku luar berwarna gelap yang banyak menyusun lantai kerak samudra.',
      },
      {
        id: 'lit-grp-3',
        label: 'Batu Gamping (Kapur)',
        correctBucketId: 'sedimen',
        explanation: 'Batu gamping terbentuk dari pengendapan sisa organisme laut dan banyak membentuk bentang alam karst seperti Gunungkidul.',
      },
      {
        id: 'lit-grp-4',
        label: 'Batu Pasir',
        correctBucketId: 'sedimen',
        explanation: 'Batu pasir adalah batuan sedimen klastik hasil pemadatan dan perekatan butiran pasir.',
      },
      {
        id: 'lit-grp-5',
        label: 'Marmer',
        correctBucketId: 'metamorf',
        explanation: 'Marmer berasal dari batu gamping yang mengalami metamorfosis akibat suhu dan tekanan tinggi.',
      },
      {
        id: 'lit-grp-6',
        label: 'Sabak (Slate)',
        correctBucketId: 'metamorf',
        explanation: 'Sabak adalah batuan metamorf berfoliasi hasil perubahan tekanan dan panas pada batu serpih/lempung.',
      },
      {
        id: 'lit-grp-7',
        label: 'Tanah Andosol (Vulkanik)',
        correctBucketId: 'tanah',
        explanation: 'Tanah andosol sangat subur, berwarna gelap, gembur, dan berasal dari pelapukan abu vulkanik di lereng gunung api.',
      },
      {
        id: 'lit-grp-8',
        label: 'Tanah Aluvial',
        correctBucketId: 'tanah',
        explanation: 'Tanah aluvial terbentuk dari endapan lumpur yang dibawa aliran sungai di dataran rendah dan sangat baik untuk pertanian padi.',
      },
      {
        id: 'lit-grp-9',
        label: 'Andesit',
        correctBucketId: 'beku',
        explanation: 'Andesit adalah batuan beku intermediet yang banyak ditemukan di pegunungan vulkanik Indonesia dan dipakai untuk bahan bangunan.',
      },
      {
        id: 'lit-grp-10',
        label: 'Tanah Gambut (Organosol)',
        correctBucketId: 'tanah',
        explanation: 'Tanah gambut tersusun dari penumpukan sisa tumbuhan di lahan rawa (banyak di Sumatra & Kalimantan) dan bersifat asam.',
      },
    ],
  },
  {
    id: 'lit-race',
    sphere: 'litosfer',
    mechanic: 'race_sprint',
    title: 'Balap Geosfer: Cincin Api & Litosfer',
    shortTitle: 'Balap Litosfer',
    subtitle: 'Pacu karaktermu melawan 3 rival AI lewat 10 soal cepat vulkanik & tektonik!',
    description:
      'Jawab 10 soal pemahaman gempa, dapur magma, sesar aktif, tanah, dan karst secepat dan seakurat mungkin untuk memicu Turbo Boost menuju garis finis.',
    instruction:
      'Setiap jawaban benar memberi dorongan Turbo Boost. Waktu tiap soal 40 detik — kejar Posisi #1!',
    estimatedMinutes: 5,
    difficulty: 'Tantangan',
    questionCount: 10,
    accentColor: '#C84B31',
    timePerQuestionSec: 40,
    questions: [
      {
        id: 'lit-race-1',
        prompt: 'Pada rekaman seismograf di Yogyakarta, gelombang P selalu tercatat lebih awal daripada gelombang S. Mengapa hal itu terjadi?',
        contextBox: 'Catatan stasiun: Selisih S–P = 30 detik. Gelombang primer merambat longitudinal.',
        options: [
          'Gelombang P berkecepatan tertinggi dan menembus medium padat maupun cair',
          'Gelombang P hanya merambat di permukaan tanah yang datar dan lunak',
          'Gelombang S baru terbentuk setelah air laut surut memicu tsunami besar',
          'Gelombang P dipantulkan ulang oleh lapisan troposfer di atas stasiun',
        ],
        correctIndex: 0,
        timeLimitSec: 40,
        explanation:
          'Gelombang Primer (P) adalah gelombang longitudinal berkecepatan tertinggi sehingga selalu tercatat lebih awal oleh seismograf dibanding gelombang Sekunder (S).',
      },
      {
        id: 'lit-race-2',
        prompt: 'Magma di suatu gunung api sangat kental (viskositas tinggi) dengan kadar SiO₂ > 65%. Tipe letusan apakah yang paling mungkin terjadi?',
        contextBox: 'Data sampel: Gas vulkanik terjebak kuat di dalam pipa kepundan.',
        options: [
          'Erupsi efusif tenang yang hanya melumerkan lava encer ke lereng bawah',
          'Erupsi eksplosif kuat dengan lontaran piroklastik dan awan panas guguran',
          'Semburan mata air panas dangkal tanpa adanya tekanan gas dari dapur magma',
          'Pengendapan dataran aluvial secara perlahan di sekitar muara sungai terdekat',
        ],
        correctIndex: 1,
        timeLimitSec: 40,
        explanation:
          'Semakin tinggi kandungan silika, semakin kental magma sehingga gas sulit keluar dan tekanan menumpuk hingga memicu letusan eksplosif.',
      },
      {
        id: 'lit-race-3',
        prompt: 'Sesar Semangko di Sumatra dan Sesar Palu-Koro di Sulawesi Tengah terutama bergerak mendatar saling bergeser. Jenis batas pergerakan ini adalah...',
        contextBox: 'Peta geologi: Pergeseran lateral blok batuan memicu gempa darat dangkal.',
        options: [
          'Zona subduksi miring di palung laut dalam',
          'Batas divergen pemekaran kerak samudra baru',
          'Batas transform berupa sesar geser mendatar',
          'Pelapukan kimia pada bentang alam karst purba',
        ],
        correctIndex: 2,
        timeLimitSec: 40,
        explanation:
          'Sesar geser mendatar (strike-slip / transform) terjadi ketika dua blok kerak bumi saling bergeser berlawanan arah secara horizontal.',
      },
      {
        id: 'lit-race-4',
        prompt: 'Lereng vulkanik Jawa Tengah memiliki tanah andosol subur dengan curah hujan tinggi. Konservasi mekanis apa yang paling tepat untuk mencegah erosi?',
        contextBox: 'Kondisi lahan: Kemiringan 20°, tanah gembur, rawan erosi permukaan.',
        options: [
          'Menanam komoditas searah lereng agar aliran air hujan cepat meluncur turun',
          'Membabat seluruh vegetasi penutup tanah sebelum memasuki puncak musim hujan',
          'Membakar sisa humus tanaman setiap selesai panen agar permukaan tanah kering',
          'Membuat terasering (sengkedan) mengikuti kontur lereng untuk memperlambat runoff',
        ],
        correctIndex: 3,
        timeLimitSec: 40,
        explanation:
          'Terasering memotong panjang lereng sehingga memperlambat kecepatan aliran permukaan dan meningkatkan peresapan air, mengurangi erosi tanah.',
      },
      {
        id: 'lit-race-5',
        prompt: 'Di kawasan karst Gunungkidul banyak ditemukan gua, dolina, dan sungai bawah tanah. Proses dominan pembentuk bentang alam tersebut adalah...',
        contextBox: 'Batuan dasar: Batu gamping (CaCO₃) bereaksi dengan air hujan agak asam.',
        options: [
          'Abrasi gelombang pasang yang mengikis tebing pantai berpasir secara kontinu',
          'Pelapukan kimia berupa pelarutan batu gamping oleh asam karbonat (karstifikasi)',
          'Erosi angin kencang yang mengikis perbukitan berbatu di wilayah gurun panas',
          'Pembekuan lava basaltik yang keluar dari rekahan kawah gunung api aktif',
        ],
        correctIndex: 1,
        timeLimitSec: 40,
        explanation:
          'Air hujan mengandung asam karbonat lemah yang melarutkan batu gamping (CaCO₃), membentuk rongga, gua, stalaktit, stalagmit, dan sungai bawah tanah.',
      },
      {
        id: 'lit-race-6',
        prompt: 'Saat erupsi menghasilkan hujan abu vulkanik tebal di permukiman, perlindungan dasar paling penting bagi warga di luar ruangan adalah...',
        contextBox: 'Laporan lapangan: Jarak pandang < 50 m, partikel silika halus mengiritasi napas.',
        options: [
          'Menyalakan pendingin udara luar tanpa menutup pintu maupun ventilasi rumah',
          'Berkendara dengan kecepatan tinggi tanpa menyalakan lampu penanda bahaya',
          'Memakai masker pernapasan, kacamata pelindung, dan pakaian berlengan panjang',
          'Menampung air hujan yang bercampur abu vulkanik untuk langsung diminum warga',
        ],
        correctIndex: 2,
        timeLimitSec: 40,
        explanation:
          'Abu vulkanik mengandung partikel silika tajam yang berbahaya bagi saluran napas dan mata. Masker, kacamata, serta penutup tubuh sangat dianjurkan.',
      },
      {
        id: 'lit-race-7',
        prompt: 'Batas lempeng tektonik tempat dua lempeng saling menjauh dan membentuk lantai samudra baru disebut batas...',
        options: [
          'Batas divergen (saling menjauh)',
          'Batas konvergen (saling menumbuk)',
          'Batas transform (saling bergeser)',
          'Zona subduksi palung laut dalam',
        ],
        correctIndex: 0,
        timeLimitSec: 40,
        explanation:
          'Pergerakan divergen membuka celah di dasar laut tempat magma naik dan membeku membentuk punggung tengah samudra.',
      },
      {
        id: 'lit-race-8',
        prompt: 'Lubang kepundan sangat luas yang terbentuk akibat runtuhnya puncak gunung api setelah letusan raksasa disebut...',
        options: ['Dolina', 'Kaldera', 'Stalaktit', 'Episentrum'],
        correctIndex: 1,
        timeLimitSec: 40,
        explanation:
          'Kaldera berukuran jauh lebih besar daripada kawah biasa; contoh terkenal di Indonesia adalah Kaldera Tengger (Bromo) dan Danau Toba.',
      },
      {
        id: 'lit-race-9',
        prompt: 'Jenis tanah subur berwarna gelap yang berasal dari pelapukan abu vulkanik di lereng gunung api Indonesia adalah...',
        options: ['Tanah Andosol', 'Tanah Kapur (Renzina)', 'Tanah Gambut', 'Tanah Litosol'],
        correctIndex: 0,
        timeLimitSec: 40,
        explanation:
          'Tanah andosol kaya mineral dan bahan organik dari abu vulkanik sehingga sangat cocok untuk tanaman sayuran dan perkebunan.',
      },
      {
        id: 'lit-race-10',
        prompt: 'Lubang bor terdalam buatan manusia yang mencapai kedalaman 12,26 km di Rusia untuk meneliti kerak bumi adalah...',
        options: [
          'Terowongan Gotthard Base',
          'Kola Superdeep Borehole',
          'Palung Mariana Trench',
          'Tambang Grasberg Papua',
        ],
        correctIndex: 1,
        timeLimitSec: 40,
        explanation:
          'Kola Superdeep Borehole hanya menembus sekitar 12,26 km dari jari-jari bumi (±6.371 km), membuktikan struktur dalam bumi terutama diketahui dari gelombang seismik.',
      },
    ],
  },
  {
    id: 'lit-rescue',
    sphere: 'litosfer',
    mechanic: 'rescue_mission',
    title: 'Rescue Mission Cincin Api',
    shortTitle: 'Rescue Cincin Api',
    subtitle: 'Lindungi desa pesisir & vulkanik dari 10 gelombang ancaman bencana geologi.',
    description:
      'Setiap gelombang membawa ancaman nyata Indonesia: gempa megathrust, tsunami, awan panas, likuefaksi, longsor, sesar aktif, hujan abu, hingga lahar dingin. Pilih mitigasi tepat untuk menjaga Ketahanan Desa!',
    instruction:
      'Pilih tindakan penyelamatan paling tepat sebelum waktu gelombang habis agar ketahanan desa tetap tinggi.',
    estimatedMinutes: 5,
    difficulty: 'Tantangan',
    questionCount: 10,
    accentColor: '#C84B31',
    timePerQuestionSec: 40,
    rescueScenarios: [
      {
        id: 'lit-res-1',
        waveNumber: 1,
        threatLabel: 'Gempa Bumi Megathrust',
        threatType: 'gempa',
        villageStatus: 'Guncangan M7,8 menggoyang sekolah dan balai desa selama 35 detik.',
        prompt: 'Gelombang ancaman pertama melanda! Apa perintah keselamatan pertama untuk warga di dalam bangunan?',
        options: [
          'Berlindung di bawah meja kokoh dan lindungi kepala (Drop, Cover, Hold On)',
          'Berlari keluar berdesakan menuruni tangga sempit saat guncangan kuat',
          'Naik ke atap lantai paling atas untuk mencari arah pusat gempa bumi',
          'Masuk ke dalam lift gedung agar lebih cepat turun menuju halaman luar',
        ],
        correctIndex: 0,
        damageOnWrong: 20,
        timeLimitSec: 40,
        explanation:
          'Saat gempa masih berlangsung, bahaya terbesar adalah runtuhan benda/kaca. Drop, Cover, Hold On melindungi organ vital sebelum evakuasi tertib setelah guncangan berhenti.',
      },
      {
        id: 'lit-res-2',
        waveNumber: 2,
        threatLabel: 'Tsunami Pesisir',
        threatType: 'tsunami',
        villageStatus: '10 menit pascagempa, air laut di teluk surut drastis dan terdengar suara gemuruh dari samudra.',
        prompt: 'Tanda alami tsunami terdeteksi! Langkah evakuasi paling tepat untuk warga pantai adalah...',
        options: [
          'Turun ke garis pantai untuk memotret ikan yang tergeletak di dasar kering',
          'Segera menuju bukit tinggi (>20 m) atau bangunan evakuasi tanpa menunggu',
          'Pulang ke rumah pesisir dahulu untuk mengemas seluruh perabot elektronik',
          'Mengemudikan perahu kecil mendekati garis gelombang yang datang di teluk',
        ],
        correctIndex: 1,
        damageOnWrong: 25,
        timeLimitSec: 40,
        explanation:
          'Surutnya air laut mendadak dan gemuruh pascagempa kuat adalah peringatan alam paling nyata. Waktu emas evakuasi bisa kurang dari 20 menit — segera menuju tempat tinggi!',
      },
      {
        id: 'lit-res-3',
        waveNumber: 3,
        threatLabel: 'Awan Panas Piroklastik',
        threatType: 'vulkanik',
        villageStatus: 'PVMBG menaikkan status gunung api menjadi Level IV (Awas); kolom abu gelap meluncur ke lembah sungai.',
        prompt: 'Awan panas guguran bergerak cepat menuruni lereng! Keputusan penyelamatan paling aman adalah...',
        options: [
          'Berlindung di tepi aliran sungai agar air sungai menghentikan awan panas',
          'Menunggu erupsi mereda sendiri sambil tetap bertahan di halaman rumah',
          'Mengungsi menjauh dari lembah sungai menuju barak di luar zona KRB III',
          'Berkumpul di jembatan sungai untuk mengamati kecepatan laju aliran lava',
        ],
        correctIndex: 2,
        damageOnWrong: 20,
        timeLimitSec: 40,
        explanation:
          'Awan panas (piroklastik) meluncur mengikuti lembah sungai dengan suhu ratusan °C dan kecepatan tinggi. Area KRB III dan bantaran sungai wajib segera dikosongkan.',
      },
      {
        id: 'lit-res-4',
        waveNumber: 4,
        threatLabel: 'Likuefaksi Tanah Aluvial',
        threatType: 'likuefaksi',
        villageStatus: 'Tanah pasir-lumpur jenuh air di permukiman mendadak berubah seperti cairan dan fondasi bangunan mulai miring.',
        prompt: 'Indikasi likuefaksi terlihat jelas! Tindakan penyelamatan mana yang menyelamatkan warga?',
        options: [
          'Masuk kembali ke ruang bawah tanah rumah agar terlindung dari debu luar',
          'Menyiram halaman dengan air tambahan guna mendinginkan permukaan tanah',
          'Berdiri di atas permukaan lumpur yang menyemburkan air pasir di jalan',
          'Tinggalkan bangunan menuju tanah padat yang stabil dan jauhi rekahan',
        ],
        correctIndex: 3,
        damageOnWrong: 20,
        timeLimitSec: 40,
        explanation:
          'Likuefaksi membuat tanah kehilangan daya dukung seperti lumpur cair. Jauhi zona rekahan, kabel listrik tumbang, dan menuju area tanah keras yang lebih tinggi.',
      },
      {
        id: 'lit-res-5',
        waveNumber: 5,
        threatLabel: 'Longsor Lereng Curam',
        threatType: 'longsor',
        villageStatus: 'Hujan deras 4 jam memicu retakan tanah berbentuk tapal kuda di tebing belakang kampung dan mata air mendadak keruh.',
        prompt: 'Tanda awal tanah longsor muncul! Apa respons paling tepat sebelum tebing runtuh?',
        options: [
          'Evakuasi warga di kaki lereng ke zona datar aman dan pasang rambu bahaya',
          'Menggali kaki tebing lebih dalam supaya air hujan terkumpul di bawah rumah',
          'Menunggu hingga pohon miring benar-benar roboh baru membangunkan warga',
          'Menyalakan mesin pompa berat tepat di atas retakan tanah yang terbuka',
        ],
        correctIndex: 0,
        damageOnWrong: 15,
        timeLimitSec: 40,
        explanation:
          'Retakan tapal kuda, pohon miring, dan mata air mendadak keruh adalah gejala klasik sebelum longsor besar. Segera evakuasi ke luar zona luncuran.',
      },
      {
        id: 'lit-res-6',
        waveNumber: 6,
        threatLabel: 'Retakan Sesar Sorong',
        threatType: 'sesar',
        villageStatus: 'Pergerakan sesar geser aktif memicu retakan memanjang di jalan raya utama dekat jembatan penghubung desa.',
        prompt: 'Bagaimana tim mitigasi desa harus menangani jalur retakan Sesar Sorong yang aktif?',
        options: [
          'Menambal retakan dengan aspal tipis lalu membiarkan truk penuh melintas',
          'Tutup akses berat, alihkan rute aman, dan laporkan segera ke BPBD/PVMBG',
          'Membangun rumah permanen tepat di atas garis retakan agar hemat lahan',
          'Mengabaikan retakan karena sesar darat tidak memicu gempa susulan lagi',
        ],
        correctIndex: 1,
        damageOnWrong: 15,
        timeLimitSec: 40,
        explanation:
          'Sesar Sorong adalah sesar geser aktif utama di kawasan timur Indonesia. Pembatasan akses darurat, pelaporan resmi, dan penataan ruang menjauhi jalur sesar sangat penting.',
      },
      {
        id: 'lit-res-7',
        waveNumber: 7,
        threatLabel: 'Hujan Abu Vulkanik',
        threatType: 'vulkanik',
        villageStatus: 'Angin membawa abu vulkanik halus ke permukiman dan menutup permukaan atap serta jalan.',
        prompt: 'Langkah kesehatan pertama agar warga terhindar dari gangguan pernapasan akibat abu vulkanik adalah...',
        options: [
          'Membuka semua jendela rumah agar abu cepat mengalir masuk ke kamar',
          'Menyiram seluruh badan dengan air hujan tercampur abu vulkanik',
          'Menggunakan masker, kacamata pelindung, dan menutup ventilasi rumah',
          'Berolahraga lari di lapangan terbuka tanpa alat pelindung diri',
        ],
        correctIndex: 2,
        damageOnWrong: 15,
        timeLimitSec: 40,
        explanation:
          'Masker dan kacamata melindungi paru-paru serta mata dari partikel silika halus yang terbawa abu vulkanik.',
      },
      {
        id: 'lit-res-8',
        waveNumber: 8,
        threatLabel: 'Banjir Lahar Dingin',
        threatType: 'vulkanik',
        villageStatus: 'Hujan deras di puncak gunung membawa campuran pasir, batu, dan lumpur vulkanik menuruni sungai.',
        prompt: 'Di wilayah mana warga wajib segera menjauh saat peringatan lahar dingin dikeluarkan?',
        options: [
          'Bukit tinggi yang jauh dari alur lembah dan tanggul sungai gunung api',
          'Lapangan sekolah yang berada di dataran tinggi bebas aliran air',
          'Balai desa yang terletak di luar radius rawan banjir material',
          'Bantaran sungai dan jembatan yang berhulu langsung di puncak gunung',
        ],
        correctIndex: 3,
        damageOnWrong: 20,
        timeLimitSec: 40,
        explanation:
          'Banjir lahar dingin meluncur cepat di sepanjang alur sungai yang berhulu di lereng gunung api sehingga bantaran sungai sangat berbahaya.',
      },
      {
        id: 'lit-res-9',
        waveNumber: 9,
        threatLabel: 'Gempa Susulan',
        threatType: 'gempa',
        villageStatus: 'Setelah gempa utama mereda, dinding rumah tampak retak dan getaran kecil masih terasa.',
        prompt: 'Tindakan paling bijak bagi warga sebelum memasuki kembali rumah yang retak adalah...',
        options: [
          'Berada di titik kumpul terbuka dan menunggu pemeriksaan struktur resmi',
          'Langsung tidur di bawah lemari tinggi tanpa memeriksa kondisi dinding',
          'Menyalakan kompor gas di dapur untuk memeriksa kemungkinan kebocoran',
          'Mengajak seluruh tetangga berkumpul di bawah kanopi beton yang miring',
        ],
        correctIndex: 0,
        damageOnWrong: 15,
        timeLimitSec: 40,
        explanation:
          'Gempa susulan dapat merobohkan bangunan yang sudah retak akibat gempa utama. Tunggu di area terbuka sampai petugas menyatakan aman.',
      },
      {
        id: 'lit-res-10',
        waveNumber: 10,
        threatLabel: 'Gas Beracun Kawah',
        threatType: 'vulkanik',
        villageStatus: 'Sensor mendeteksi embusan fumarol dan gas belerang pekat di sekitar cekungan dekat kawah.',
        prompt: 'Langkah mitigasi paling tepat untuk mencegah keracunan gas vulkanik di dekat kawah adalah...',
        options: [
          'Menuruni cekungan kawah pada dini hari untuk mencium aroma belerang',
          'Menjauhi zona cekungan arah angin dan mematuhi batas radius PVMBG',
          'Mendirikan tenda berkemah tepat di bibir kawah yang mengeluarkan uap',
          'Melepaskan masker pelindung agar bernapas terasa jauh lebih ringan',
        ],
        correctIndex: 1,
        damageOnWrong: 15,
        timeLimitSec: 40,
        explanation:
          'Gas vulkanik seperti H₂S dan SO₂ lebih berat dari udara sehingga mudah berkumpul di cekungan. Patuhi radius aman resmi dari PVMBG.',
      },
    ],
  },

  // ============================================================
  // ATMOSFER (6 GAME)
  // ============================================================
  {
    id: 'atm-sequence',
    sphere: 'atmosfer',
    mechanic: 'sequence',
    title: 'Susun Lapisan & Garis Kármán',
    shortTitle: 'Lapisan Atmosfer',
    subtitle: 'Urutkan lapisan udara bumi dari permukaan hingga batas luar angkasa.',
    description:
      'Susun 6 tingkatan atmosfer dari lapisan paling bawah tempat cuaca terjadi hingga eksosfer, termasuk posisi Garis Kármán (100 km).',
    instruction:
      'Urutkan lapisan dan batas penting atmosfer dari ketinggian terendah (1) hingga tertinggi (10).',
    estimatedMinutes: 4,
    difficulty: 'Dasar',
    questionCount: 10,
    accentColor: '#0B6FA4',
    sequenceItems: [
      {
        id: 'atm-seq-1',
        label: 'Permukaan Bumi (0 km)',
        detail: 'Titik awal tekanan udara tertinggi (±1013 hPa) dan udara paling padat.',
        correctOrder: 1,
        explanation:
          'Tekanan dan kerapatan udara tertinggi berada di permukaan laut karena beban seluruh kolom atmosfer di atasnya.',
      },
      {
        id: 'atm-seq-2',
        label: 'Troposfer (0–12 km di ekuator s/d 18 km)',
        detail: 'Tempat seluruh fenomena cuaca, awan, hujan, dan angin berlangsung.',
        correctOrder: 2,
        explanation:
          'Troposfer adalah lapisan terbawah yang mengandung sekitar 80% massa udara atmosfer dan uap air.',
      },
      {
        id: 'atm-seq-3',
        label: 'Tropopause (±12–18 km)',
        detail: 'Batas stabil atas troposfer tempat penurunan suhu berhenti sementara.',
        correctOrder: 3,
        explanation:
          'Puncak awan Cumulonimbus sering terhenti rata di tropopause membentuk bentuk seperti landasan besi.',
      },
      {
        id: 'atm-seq-4',
        label: 'Stratosfer & Lapisan Ozon (18–35 km)',
        detail: 'Memuat ozon (O₃) penyerap sinar UV berbahaya; suhu naik terhadap ketinggian.',
        correctOrder: 4,
        explanation:
          'Penyerapan radiasi ultraviolet oleh molekul ozon membuat suhu di stratosfer justru meningkat.',
      },
      {
        id: 'atm-seq-5',
        label: 'Stratopause (±50 km)',
        detail: 'Batas puncak stratosfer tempat suhu mencapai puncak lokal mendekati 0°C.',
        correctOrder: 5,
        explanation:
          'Stratopause memisahkan stratosfer dengan mesosfer sebelum suhu kembali turun tajam ke atas.',
      },
      {
        id: 'atm-seq-6',
        label: 'Mesosfer (50–85 km)',
        detail: 'Lapisan terdingin atmosfer; membakar sebagian besar meteor yang jatuh.',
        correctOrder: 6,
        explanation:
          'Gesekan udara dingin di mesosfer melindungi bumi dengan membakar habis sebagian besar batuan meteor.',
      },
      {
        id: 'atm-seq-7',
        label: 'Mesopause (±85 km)',
        detail: 'Lapisan transisi paling dingin atmosfer bumi (bisa mencapai −90°C).',
        correctOrder: 7,
        explanation:
          'Mesopause adalah batas atas mesosfer tempat suhu terendah di seluruh profil atmosfer tercatat.',
      },
      {
        id: 'atm-seq-8',
        label: 'Garis Kármán (~100 km)',
        detail: 'Batas konvensi internasional antara penerbangan udara dan luar angkasa.',
        correctOrder: 8,
        explanation:
          'Di sekitar 100 km, udara terlalu tipis bagi sayap pesawat untuk menghasilkan gaya angkat aerodinamis.',
      },
      {
        id: 'atm-seq-9',
        label: 'Termosfer / Ionosfer (85–600 km)',
        detail: 'Tempat munculnya aurora dan pemantulan gelombang radio jarak jauh.',
        correctOrder: 9,
        explanation:
          'Gas tipis terionisasi oleh radiasi matahari membentuk ionosfer yang memantulkan gelombang radio.',
      },
      {
        id: 'atm-seq-10',
        label: 'Eksosfer (>600 km)',
        detail: 'Lapisan terluar tempat molekul gas tipis perlahan terlepas ke angkasa.',
        correctOrder: 10,
        explanation:
          'Eksosfer adalah transisi menuju ruang antarplanet tempat banyak satelit mengorbit bumi.',
      },
    ],
  },
  {
    id: 'atm-match',
    sphere: 'atmosfer',
    mechanic: 'match_up',
    title: 'Match-Up Awan & Jenis Hujan',
    shortTitle: 'Awan & Hujan',
    subtitle: 'Pasangkan jenis awan atau proses hujan dengan ciri geografis yang tepat.',
    description:
      'Cocokkan pasangan konsep Cumulonimbus, Sirus, Stratus, hujan orografis, hujan konvektif, dan hujan frontal.',
    instruction:
      'Ketuk satu kartu di kolom kiri, lalu ketuk pasangan penjelasannya di kolom kanan.',
    estimatedMinutes: 4,
    difficulty: 'Dasar',
    questionCount: 10,
    accentColor: '#0B6FA4',
    matchPairs: [
      {
        id: 'atm-m-1',
        left: 'Cumulonimbus (Cb)',
        right: 'Awan vertikal menjulang pemicu petir, hujan lebat, dan angin kencang',
        explanation:
          'Cumulonimbus berkembang dari udara rendah hingga puncak troposfer dan sangat diwaspadai oleh dunia penerbangan.',
      },
      {
        id: 'atm-m-2',
        left: 'Sirus (Cirrus)',
        right: 'Awan tinggi tipis seperti bulu ayam tersusun dari kristal es',
        explanation:
          'Awan sirus berada di ketinggian >6 km dan umumnya menandakan cuaca cerah atau pendekatan perubahan cuaca.',
      },
      {
        id: 'atm-m-3',
        left: 'Stratus',
        right: 'Awan rendah berlapis rata seperti selimut kelabu pemicu gerimis',
        explanation:
          'Awan stratus menyelimuti langit secara merata pada ketinggian rendah dan sering menghasilkan hujan ringan atau kabut.',
      },
      {
        id: 'atm-m-4',
        left: 'Hujan Orografis',
        right: 'Terjadi saat udara lembap dipaksa naik melewati lereng pegunungan',
        explanation:
          'Sisi lereng yang menghadap angin menerima hujan lebat, sementara sisi baliknya membentuk daerah bayangan hujan.',
      },
      {
        id: 'atm-m-5',
        left: 'Hujan Konvektif (Zenital)',
        right: 'Hujan sore akibat pemanasan matahari intensif di wilayah ekuator',
        explanation:
          'Pemanasan siang hari membuat udara naik cepat (konveksi), mengembun menjadi awan tebal, lalu turun sebagai hujan deras di sore hari.',
      },
      {
        id: 'atm-m-6',
        left: 'Hujan Frontal',
        right: 'Terjadi di pertemuan massa udara hangat dan massa udara dingin',
        explanation:
          'Udara hangat yang lebih ringan naik di atas massa udara dingin, mendingin, dan membentuk presipitasi sepanjang bidang front.',
      },
      {
        id: 'atm-m-7',
        left: 'Anemometer',
        right: 'Alat meteorologi untuk mengukur kecepatan dan arah angin',
        explanation:
          'Anemometer berputar mengikuti hembusan angin untuk mencatat laju angin dalam knot, m/s, atau km/jam.',
      },
      {
        id: 'atm-m-8',
        left: 'Higrometer',
        right: 'Alat pengukur tingkat kelembapan udara di suatu stasiun cuaca',
        explanation:
          'Higrometer membaca jumlah uap air di udara (kelembapan relatif dalam persen).',
      },
      {
        id: 'atm-m-9',
        left: 'Ombrometer (Penakar Hujan)',
        right: 'Alat pengukur jumlah curah hujan harian dalam satuan milimeter (mm)',
        explanation:
          'Satu milimeter curah hujan setara dengan 1 liter air yang merata di atas luas permukaan 1 m².',
      },
      {
        id: 'atm-m-10',
        left: 'Angin Fohn (Gending)',
        right: 'Angin lokal panas dan kering yang turun di lereng bayangan hujan',
        explanation:
          'Udara yang turun di balik pegunungan mengalami pemanasan adiabatik sehingga menjadi panas, kering, dan kencang.',
      },
    ],
  },
  {
    id: 'atm-speed',
    sphere: 'atmosfer',
    mechanic: 'speed_quiz',
    title: 'Tantangan Kilat Cuaca & Iklim',
    shortTitle: 'Kilat Cuaca & Iklim',
    subtitle: 'Hitung lapse rate −0,6°C/100 m serta kenali Köppen, Oldeman, dan ENSO.',
    description:
      'Uji ketangkasan menghitung penurunan suhu terhadap ketinggian dan membaca karakteristik iklim tropis serta dinamika El Niño–La Niña.',
    instruction:
      'Jawab 10 soal cepat sebelum timer habis. Perhatikan perhitungan gradien suhu!',
    estimatedMinutes: 5,
    difficulty: 'Menengah',
    questionCount: 10,
    accentColor: '#0B6FA4',
    timePerQuestionSec: 40,
    questions: [
      {
        id: 'atm-spd-1',
        prompt:
          'Jika suhu udara di pantai (0 m dpl) adalah 30°C, berapakah perkiraan suhu di puncak bukit berketinggian 1.000 m dpl menggunakan lapse rate normal 0,6°C/100 m?',
        options: ['20°C', '24°C', '26°C', '28°C'],
        correctIndex: 1,
        explanation:
          'Penurunan suhu = (1.000 / 100) × 0,6°C = 6°C. Maka suhu di 1.000 m = 30°C − 6°C = 24°C.',
      },
      {
        id: 'atm-spd-2',
        prompt: 'Ketika fenomena El Niño kuat melanda Samudra Pasifik, dampak paling umum di sebagian besar wilayah Indonesia adalah...',
        options: [
          'Curah hujan menurun dan musim kemarau menjadi lebih panjang',
          'Banjir bandang merata sepanjang tahun di seluruh pulau',
          'Suhu udara di pantai turun di bawah 10°C',
          'Hilangnya angin pasat sepenuhnya secara permanen',
        ],
        correctIndex: 0,
        explanation:
          'El Niño menghangatkan Pasifik timur sehingga konveksi bergeser menjauhi Indonesia, memicu berkurangnya curah hujan dan risiko kekeringan.',
      },
      {
        id: 'atm-spd-3',
        prompt: 'Sebaliknya, fenomena La Niña biasanya membawa dampak berupa...',
        options: [
          'Kekeringan ekstrem di Pulau Jawa',
          'Peningkatan curah hujan dan potensi banjir/longsor',
          'Tidak adanya angin muson barat sama sekali',
          'Penurunan muka laut secara drastis di seluruh Nusantara',
        ],
        correctIndex: 1,
        explanation:
          'La Niña memperkuat perairan hangat di sekitar Indonesia sehingga pertumbuhan awan hujan meningkat tajam.',
      },
      {
        id: 'atm-spd-4',
        prompt: 'Dalam klasifikasi iklim Köppen, tipe iklim yang mendominasi sebagian besar wilayah Indonesia dengan suhu bulanan >18°C dan hujan sepanjang tahun adalah...',
        options: ['Af (Hutan hujan tropis)', 'BWh (Gurun panas)', 'Cfa (Subtropis lembap)', 'ET (Tundra)'],
        correctIndex: 0,
        explanation:
          'Huruf A menandakan iklim tropis basah dan huruf f berarti lembap sepanjang tahun tanpa bulan kering ekstrem.',
      },
      {
        id: 'atm-spd-5',
        prompt: 'Klasifikasi iklim Oldeman di Indonesia disusun terutama untuk mendukung sektor...',
        options: ['Navigasi penerbangan sipil', 'Pertanian pangan (padi & palawija)', 'Pertambangan mineral dalam', 'Pariwisata bahari'],
        correctIndex: 1,
        explanation:
          'Oldeman mengelompokkan iklim berdasarkan jumlah bulan basah berturut-turut (>200 mm) dan bulan kering (<100 mm) untuk perencanaan tanam padi.',
      },
      {
        id: 'atm-spd-6',
        prompt: 'Angin lokal panas dan kering yang turun menuruni lereng setelah hujan orografis (contoh: Angin Bahorok di Deli atau Gending di Probolinggo) disebut...',
        options: ['Angin laut', 'Angin fohn (angin terjun)', 'Angin muson timur', 'Angin pasat tenggara'],
        correctIndex: 1,
        explanation:
          'Saat udara turun di sisi bayangan hujan, udara mengalami pemanasan adiabatik sehingga menjadi panas, kering, dan berkecepatan tinggi.',
      },
      {
        id: 'atm-spd-7',
        prompt: 'Alat meteorologi standar yang digunakan untuk mengukur tekanan udara atmosfer disebut...',
        options: ['Anemometer', 'Barometer', 'Higrometer', 'Ombrometer'],
        correctIndex: 1,
        explanation:
          'Barometer mengukur tekanan udara (hPa/mbar). Anemometer mengukur kecepatan angin, higrometer kelembapan, dan ombrometer curah hujan.',
      },
      {
        id: 'atm-spd-8',
        prompt: 'Kota A berada di 100 m dpl bersuhu 28°C. Di ketinggian 600 m dpl di gunung dekatnya, suhu diperkirakan sekitar...',
        options: ['25°C', '26,5°C', '22°C', '29°C'],
        correctIndex: 0,
        explanation:
          'Selisih ketinggian = 600 − 100 = 500 m. Penurunan suhu = (500 / 100) × 0,6°C = 3°C. Jadi suhu = 28°C − 3°C = 25°C.',
      },
      {
        id: 'atm-spd-9',
        prompt: 'Garis pada peta cuaca yang menghubungkan tempat-tempat dengan tekanan udara yang sama disebut...',
        options: ['Isobar', 'Isoterm', 'Isohyet', 'Kontur'],
        correctIndex: 0,
        explanation:
          'Isobar memetakan sebaran tekanan udara (hPa/mbar); isoterm suhu, dan isohyet curah hujan.',
      },
      {
        id: 'atm-spd-10',
        prompt: 'Perbandingan antara jumlah uap air yang benar-benar ada di udara dan jumlah maksimum yang dapat ditampungnya (dalam %) disebut...',
        options: ['Kelembapan mutlak', 'Kelembapan relatif', 'Tekanan udara', 'Titik embun'],
        correctIndex: 1,
        explanation:
          'Kelembapan relatif dinyatakan dalam persen (%). Jika mencapai 100%, udara jenuh sehingga mudah terjadi pengembunan atau hujan.',
      },
    ],
  },
  {
    id: 'atm-swipe',
    sphere: 'atmosfer',
    mechanic: 'swipe_verify',
    title: 'Sortir Fakta vs Hoaks BMKG',
    shortTitle: 'Fakta vs Hoaks BMKG',
    subtitle: 'Uji literasi informasi cuaca, iklim, dan regulasi UU No. 31 Tahun 2009.',
    description:
      'Geser atau pilih FAKTA RESMI vs HOAKS/MITOS untuk setiap kabar viral cuaca dan gempa yang sering beredar di grup pesan.',
    instruction:
      'Baca pernyataan dengan teliti, lalu tentukan apakah pernyataan tersebut FAKTA RESMI atau HOAKS / MITOS.',
    estimatedMinutes: 4,
    difficulty: 'Dasar',
    questionCount: 10,
    accentColor: '#0B6FA4',
    swipeStatements: [
      {
        id: 'atm-sw-1',
        statement:
          'Menurut UU No. 31 Tahun 2009, BMKG adalah lembaga resmi negara yang berwenang menyelenggarakan informasi meteorologi, klimatologi, dan geofisika di Indonesia.',
        sourceBadge: 'Regulasi Resmi',
        isFact: true,
        explanation:
          'Benar. UU No. 31 Tahun 2009 menetapkan penyelenggaraan layanan MKG resmi secara nasional dilaksanakan oleh BMKG agar akurat dan tidak menyesatkan.',
      },
      {
        id: 'atm-sw-2',
        statement:
          'Awan berbentuk lurus panjang di langit selalu merupakan tanda pasti akan terjadi gempa bumi besar dalam 24 jam ke depan.',
        sourceBadge: 'Pesan Berantai',
        isFact: false,
        explanation:
          'Hoaks/Mitos. Hingga kini belum ada bukti ilmiah yang menghubungkan bentuk awan ("awan gempa") dengan prediksi pasti waktu dan lokasi gempa.',
      },
      {
        id: 'atm-sw-3',
        statement:
          'Lapisan ozon (O₃) di stratosfer berfungsi menyerap sebagian besar radiasi ultraviolet berbahaya dari matahari.',
        sourceBadge: 'Sains Atmosfer',
        isFact: true,
        explanation:
          'Benar. Lapisan ozon di ketinggian 20–35 km melindungi makhluk hidup di bumi dari paparan sinar UV-B dan UV-C.',
      },
      {
        id: 'atm-sw-4',
        statement:
          'Suhu udara malam hari saat fenomena aphelion (bumi terjauh dari matahari) selalu membuat salju turun di seluruh pantai Indonesia.',
        sourceBadge: 'Status Medsos',
        isFact: false,
        explanation:
          'Hoaks/Mitos. Aphelion terjadi setiap Juli namun bukan penyebab langsung salju di pantai tropis. Suhu dingin malam Juli di Jawa–Nusa Tenggara terutama akibat musim kemarau/angin dingin dari Australia.',
      },
      {
        id: 'atm-sw-5',
        statement:
          'Prakiraan cuaca jangka pendek memiliki tingkat akurasi lebih tinggi daripada klaim ramalan cuaca harian untuk 10 tahun ke depan.',
        sourceBadge: 'Meteorologi',
        isFact: true,
        explanation:
          'Benar. Atmosfer bersifat dinamis dan sensitif terhadap perubahan kecil. Cuaca diprakirakan hitungan jam–hari, sedangkan iklim dipelajari dalam pola rata-rata jangka panjang (±30 tahun).',
      },
      {
        id: 'atm-sw-6',
        statement:
          'Seseorang dapat memprediksi tanggal dan jam tepat terjadinya badai siklon tropis sebulan sebelumnya hanya dari warna matahari terbenam.',
        sourceBadge: 'Broadcast Grup',
        isFact: false,
        explanation:
          'Hoaks/Mitos. Warna senja kemerahan hanya dipengaruhi hamburan cahaya oleh partikel debu atau uap air (hamburan Rayleigh), bukan alat prediksi siklon tropis.',
      },
      {
        id: 'atm-sw-7',
        statement:
          'Pemanasan global memperkuat risiko cuaca ekstrem seperti gelombang panas, hujan sangat lebat berdurasi singkat, dan kenaikan muka air laut.',
        sourceBadge: 'Laporan Iklim',
        isFact: true,
        explanation:
          'Benar. Kenaikan suhu rata-rata global meningkatkan kapasitas udara menahan uap air sehingga pola hujan ekstrem dan panas berkepanjangan menjadi lebih sering.',
      },
      {
        id: 'atm-sw-8',
        statement:
          'Jika terjadi petir, tempat paling aman untuk berteduh adalah tepat di bawah pohon tunggal tinggi di tengah lapangan terbuka.',
        sourceBadge: 'Mitos Umum',
        isFact: false,
        explanation:
          'Hoaks/Berbahaya! Pohon tinggi tunggal di lapangan terbuka sangat rentan tersambar petir. Segera masuk ke bangunan tertutup atau kendaraan berbahan logam tertutup.',
      },
      {
        id: 'atm-sw-9',
        statement:
          'Angin laut bertiup dari laut ke darat pada siang hari karena daratan lebih cepat panas daripada perairan laut.',
        sourceBadge: 'Sains Atmosfer',
        isFact: true,
        explanation:
          'Benar. Saat siang hari tekanan udara di darat lebih rendah akibat pemanasan cepat, sehingga udara dingin dari laut mengalir menuju daratan.',
      },
      {
        id: 'atm-sw-10',
        statement:
          'Alat penakar hujan sederhana (ombrometer) menggunakan satuan kilogram per jam untuk mengukur curah hujan.',
        sourceBadge: 'Info Keliru',
        isFact: false,
        explanation:
          'Salah/Mitos. Curah hujan diukur dalam satuan milimeter (mm), di mana 1 mm setara dengan 1 liter air hujan yang tertampung per 1 m² luas permukaan.',
      },
    ],
  },
  {
    id: 'atm-race',
    sphere: 'atmosfer',
    mechanic: 'race_sprint',
    title: 'Balap Geosfer: Awan, Iklim & BMKG',
    shortTitle: 'Balap Atmosfer',
    subtitle: 'Balapan cepat menjawab radar awan, tekanan udara, Oldeman, dan literasi BMKG!',
    description:
      'Kalahkan 3 rival AI di lintasan langit dengan menjawab 10 kasus meteorologi dan klimatologi Indonesia secara cepat dan akurat.',
    instruction:
      'Setiap jawaban tepat menyalakan Turbo Boost. Waktu tiap soal 40 detik — rebut Posisi #1!',
    estimatedMinutes: 5,
    difficulty: 'Tantangan',
    questionCount: 10,
    accentColor: '#0B6FA4',
    timePerQuestionSec: 40,
    questions: [
      {
        id: 'atm-race-1',
        prompt: 'Layar radar menunjukkan gema awan merah pekat menjulang tinggi hingga 14 km di atas bandara. Awan apakah itu dan apa risikonya bagi pesawat?',
        contextBox: 'Radar reflektivitas > 55 dBZ, potensi downdraft kuat dan kilat.',
        options: [
          'Cumulonimbus — memicu turbulensi hebat, sambaran petir, dan wind shear',
          'Sirus tipis — selalu menjamin jarak pandang jernih bagi pendaratan visual',
          'Kabut pagi rendah — hanya menaikkan kelembapan tanpa mengganggu mesin',
          'Altostratus rata — tidak pernah membawa hujan lebat maupun arus turun',
        ],
        correctIndex: 0,
        timeLimitSec: 40,
        explanation:
          'Reflektivitas tinggi dan puncak awan menjulang merupakan ciri khas Cumulonimbus yang sangat berbahaya bagi keselamatan penerbangan.',
      },
      {
        id: 'atm-race-2',
        prompt: 'Dalam 6 jam, tekanan udara di stasiun pesisir turun tajam dari 1014 hPa menjadi 996 hPa disertai angin kencang. Indikasi cuaca apakah ini?',
        contextBox: 'Prinsip angin: Bergerak dari tekanan tinggi menuju tekanan rendah.',
        options: [
          'Cuaca cerah stabil sepanjang hari tanpa pertumbuhan awan konvektif',
          'Terbentuknya pusat tekanan rendah pemicu potensi badai dan hujan lebat',
          'Penurunan udara dingin kering yang menghambat seluruh proses penguapan',
          'Gejala awal terjadinya gerhana matahari total di kawasan khatulistiwa',
        ],
        correctIndex: 1,
        timeLimitSec: 40,
        explanation:
          'Penurunan tekanan udara yang tajam menarik massa udara lembap dari sekitarnya sehingga memicu angin kencang dan pertumbuhan awan badai.',
      },
      {
        id: 'atm-race-3',
        prompt: 'Suatu wilayah Sumatra memiliki 9 bulan basah berturut-turut (>200 mm/bulan) dan 0 bulan kering. Menurut Oldeman, wilayah ini tergolong...',
        contextBox: 'Aturan Oldeman: Tipe A (>9 bln basah), Tipe B (7–9 bln basah).',
        options: [
          'Tipe E (wilayah kering untuk tanaman palawija semusim)',
          'Tipe BWh (gurun panas dengan curah hujan sangat minim)',
          'Tipe A (zona basah ideal bagi penanaman padi kontinu)',
          'Tipe EF (iklim kutub bersalju abadi sepanjang tahun)',
        ],
        correctIndex: 2,
        timeLimitSec: 40,
        explanation:
          'Wilayah dengan >9 bulan basah berturut-turut sangat mendukung pertanian padi secara berkesinambungan sepanjang tahun (Tipe A pada Oldeman).',
      },
      {
        id: 'atm-race-4',
        prompt: 'Antara Oktober hingga April, sebagian besar wilayah Indonesia mengalami musim hujan. Angin apa yang membawa uap air melimpah tersebut?',
        contextBox: 'Tekanan tinggi berada di Asia; tekanan rendah berada di Australia.',
        options: [
          'Angin Muson Timur kering dari dataran tinggi gurun Australia tengah',
          'Angin darat lokal yang bertiup perlahan dari pesisir pada malam hari',
          'Angin lembah lokal yang bergerak naik mengikuti lereng pegunungan',
          'Angin Muson Barat lembap melewati Laut Cina Selatan dan Samudra Hindia',
        ],
        correctIndex: 3,
        timeLimitSec: 40,
        explanation:
          'Angin Muson Barat bergerak dari Benua Asia menuju Australia sambil melewati perairan luas sehingga membawa uap air melimpah ke Indonesia.',
      },
      {
        id: 'atm-race-5',
        prompt: 'Kerusakan lapisan ozon di stratosfer akibat gas CFC pada masa lalu menimbulkan ancaman langsung bagi kehidupan manusia berupa...',
        contextBox: 'Lokasi lapisan: Stratosfer pada ketinggian sekitar 20–35 km dpl.',
        options: [
          'Hilangnya gaya gravitasi bumi di seluruh lapisan troposfer bawah',
          'Meningkatnya radiasi UV-B pemicu risiko kanker kulit dan katarak',
          'Berhentinya siklus peresapan air tanah di seluruh kawasan daratan',
          'Naiknya suhu inti dalam bumi hingga mencairkan seluruh kerak benua',
        ],
        correctIndex: 1,
        timeLimitSec: 40,
        explanation:
          'Penipisan ozon mengurangi perisai alami bumi terhadap radiasi UV-B sehingga meningkatkan risiko kerusakan kulit, mata, dan ekosistem.',
      },
      {
        id: 'atm-race-6',
        prompt: 'Beredar pesan berantai meramal hujan es disertai gempa M8,5 besok siang tanpa logo resmi. Langkah literasi yang paling tepat adalah...',
        contextBox: 'Acuan regulasi: UU No. 31 Tahun 2009 tentang MKG.',
        options: [
          'Meneruskan pesan ke semua grup keluarga supaya kabar cepat tersebar',
          'Menambahkan tanggal hari ini agar isi pesan tampak lebih meyakinkan',
          'Memverifikasi lewat kanal resmi InfoBMKG dan tidak ikut menyebarkan',
          'Memakai pesan berantai tersebut sebagai rujukan tunggal tugas kelas',
        ],
        correctIndex: 2,
        timeLimitSec: 40,
        explanation:
          'Berdasarkan literasi kebencanaan dan UU 31/2009, selalu rujuk kanal resmi BMKG untuk menghindari kepanikan akibat hoaks.',
      },
      {
        id: 'atm-race-7',
        prompt: 'Suhu di pantai (0 m dpl) adalah 29°C. Dengan lapse rate 0,6°C/100 m, berapa suhu di ketinggian 500 m dpl?',
        options: ['26°C', '27°C', '24°C', '32°C'],
        correctIndex: 0,
        timeLimitSec: 40,
        explanation:
          'Penurunan suhu = (500 / 100) × 0,6°C = 3°C. Jadi suhu di 500 m dpl = 29°C − 3°C = 26°C.',
      },
      {
        id: 'atm-race-8',
        prompt: 'Hujan yang terjadi karena udara lembap dipaksa naik melewati lereng pegunungan tinggi disebut hujan...',
        options: ['Hujan frontal', 'Hujan orografis', 'Hujan konvektif', 'Hujan asam'],
        correctIndex: 1,
        timeLimitSec: 40,
        explanation:
          'Hujan orografis jatuh di sisi lereng menghadap angin, sedangkan sisi baliknya membentuk daerah bayangan hujan.',
      },
      {
        id: 'atm-race-9',
        prompt: 'Berdasarkan klasifikasi iklim Köppen, tipe iklim hutan hujan tropis yang lembap sepanjang tahun diberi kode...',
        options: ['BWh', 'Cfa', 'Af', 'ET'],
        correctIndex: 2,
        timeLimitSec: 40,
        explanation:
          'Kode A menandakan iklim tropis basah dan huruf f berarti hujan turun merata sepanjang tahun tanpa musim kering panjang.',
      },
      {
        id: 'atm-race-10',
        prompt: 'Saat fenomena El Niño kuat terjadi, dampak paling umum bagi sebagian besar wilayah Indonesia adalah...',
        options: [
          'Curah hujan naik drastis sepanjang musim kemarau',
          'Suhu pantai turun di bawah titik beku air laut',
          'Muka air laut Indonesia menghilang secara mendadak',
          'Curah hujan berkurang dan kemarau menjadi lebih panjang',
        ],
        correctIndex: 3,
        timeLimitSec: 40,
        explanation:
          'El Niño memindahkan pusat konveksi awan hujan ke Samudra Pasifik tengah/timur sehingga wilayah Indonesia cenderung lebih kering.',
      },
    ],
  },
  {
    id: 'atm-balloon',
    sphere: 'atmosfer',
    mechanic: 'balloon_ascent',
    title: 'Balon Udara ke Garis Kármán',
    shortTitle: 'Balon ke Kármán',
    subtitle: 'Nyalakan burner balon stratosfer dan mendaki dari 0 km hingga 100 km!',
    description:
      'Setiap jawaban benar mendorong balon udaramu menembus lapisan baru atmosfer: Troposfer, Tropopause, Ozonosfer, Stratopause, Mesosfer, hingga Garis Kármán.',
    instruction:
      'Jawab pertanyaan di setiap ketinggian dengan benar untuk menyalakan pendorong dan mencapai batas luar angkasa 100 km.',
    estimatedMinutes: 5,
    difficulty: 'Menengah',
    questionCount: 10,
    accentColor: '#0B6FA4',
    timePerQuestionSec: 40,
    balloonStages: [
      {
        id: 'atm-bal-1',
        altitudeKm: 0,
        layerLabel: 'Troposfer Bawah (0 km)',
        tempLabel: '+28°C',
        prompt: 'Balon bersiap lepas landas! Gas apakah yang memiliki persentase terbesar (±78%) penyusun udara kering di atmosfer bumi?',
        options: ['Nitrogen (N₂)', 'Oksigen (O₂)', 'Karbon dioksida (CO₂)', 'Argon (Ar)'],
        correctIndex: 0,
        explanation:
          'Udara kering atmosfer terdiri dari sekitar 78% nitrogen, 21% oksigen, 0,9% argon, dan sisanya gas-gas jejak seperti CO₂.',
      },
      {
        id: 'atm-bal-2',
        altitudeKm: 5,
        layerLabel: 'Troposfer Tengah (5 km)',
        tempLabel: '−2°C',
        prompt: 'Balon melintasi awan cumulus! Apa alasan utama hampir seluruh fenomena cuaca, awan, dan hujan terjadi di troposfer?',
        options: [
          'Karena memuat sekitar 80% massa udara dan hampir seluruh uap air',
          'Karena tidak terdapat pergerakan angin sama sekali di bawah 10 km',
          'Karena lapisan ozon berada tepat di permukaan pantai tropis',
          'Karena suhu udara selalu naik drastis dari pantai ke puncak gunung',
        ],
        correctIndex: 0,
        explanation:
          'Gravitasi bumi memadatkan sebagian besar massa gas dan uap air di lapisan terbawah (troposfer), tempat cuaca berlangsung.',
      },
      {
        id: 'atm-bal-3',
        altitudeKm: 12,
        layerLabel: 'Tropopause (12 km)',
        tempLabel: '−56°C',
        prompt: 'Kita melewati batas atas troposfer! Apa ciri khas utama saat balon mencapai Tropopause?',
        options: [
          'Penurunan suhu berhenti sementara dan puncak awan badai tertahan rata',
          'Suhu udara mendadak memanas melampaui 1.000°C secara tiba-tiba',
          'Gaya gravitasi bumi menghilang sepenuhnya di sekitar pesawat',
          'Seluruh gas atmosfer langsung membeku menjadi nitrogen padat',
        ],
        correctIndex: 0,
        explanation:
          'Tropopause adalah lapisan batas stabil tempat suhu berhenti turun sehingga awan Cumulonimbus melebar rata di atasnya.',
      },
      {
        id: 'atm-bal-4',
        altitudeKm: 20,
        layerLabel: 'Stratosfer Bawah (20 km)',
        tempLabel: '−54°C',
        prompt: 'Di stratosfer bawah udara sangat stabil dan minim awan hujan. Mengapa pesawat jet komersial senang terbang di batas atas troposfer/bawah stratosfer?',
        options: [
          'Agar terhindar dari turbulensi cuaca, petir, dan awan hujan lebat',
          'Karena tidak memerlukan bahan bakar sama sekali di ketinggian ini',
          'Agar sayap pesawat mendapat siraman hujan orografis sepanjang rute',
          'Karena kerapatan oksigen lebih tinggi dibandingkan di landasan pacu',
        ],
        correctIndex: 0,
        explanation:
          'Kondisi udara tenang di dekat stratosfer bawah membuat penerbangan lebih nyaman, aman dari badai, dan hemat bahan bakar.',
      },
      {
        id: 'atm-bal-5',
        altitudeKm: 25,
        layerLabel: 'Ozonosfer / Stratosfer (25 km)',
        tempLabel: '−45°C → Naik',
        prompt: 'Mengapa suhu udara di stratosfer justru semakin hangat seiring balon terus naik?',
        options: [
          'Molekul ozon (O₃) menyerap radiasi ultraviolet matahari dan melepas panas',
          'Karena pantulan panas langsung dari permukaan awan hujan di bawah',
          'Akibat gesekan ribuan satelit telekomunikasi yang mengorbit di 25 km',
          'Karena uap air laut berkumpul sangat padat di ketinggian 25 km',
        ],
        correctIndex: 0,
        explanation:
          'Lapisan ozon (20–35 km) menyerap sinar UV-B dan UV-C yang berbahaya bagi makhluk hidup sekaligus menghangatkan stratosfer.',
      },
      {
        id: 'atm-bal-6',
        altitudeKm: 40,
        layerLabel: 'Stratosfer Atas (40 km)',
        tempLabel: '−18°C',
        prompt: 'Balon penelitian cuaca terus melaju di atas lapisan ozon utama. Alat apa yang biasa dibawa balon cuaca untuk mengukur tekanan udara?',
        options: ['Barometer', 'Seismograf', 'Anemometer', 'Ombrometer'],
        correctIndex: 0,
        explanation:
          'Barometer adalah alat pengukur tekanan udara atmosfer dalam satuan hPa atau milibar.',
      },
      {
        id: 'atm-bal-7',
        altitudeKm: 50,
        layerLabel: 'Stratopause (50 km)',
        tempLabel: '−2°C',
        prompt: 'Pada ketinggian 50 km, suhu mencapai puncak lokal. Mengapa pesawat komersial tidak dapat terbang setinggi ini?',
        options: [
          'Udara sudah terlalu tipis untuk menghasilkan gaya angkat bagi sayap',
          'Karena hujan deras selalu berlangsung sepanjang hari di stratopause',
          'Karena suhu 50 km selalu berada di bawah −150°C sepanjang tahun',
          'Karena lapisan ini penuh batuan meteor besar yang saling bertabrakan',
        ],
        correctIndex: 0,
        explanation:
          'Tekanan udara di stratopause sangat rendah (<0,1% tekanan permukaan laut) sehingga sayap pesawat tidak bisa mengangkat badan pesawat.',
      },
      {
        id: 'atm-bal-8',
        altitudeKm: 70,
        layerLabel: 'Mesosfer (70 km)',
        tempLabel: '−65°C',
        prompt: 'Bintang jatuh terlihat melintas dekat kapsul! Peran penting apa yang dijalankan Mesosfer bagi bumi?',
        options: [
          'Membakar sebagian besar batuan meteor akibat gesekan udara kencang',
          'Memantulkan semua cahaya matahari agar permukaan bumi selalu gelap',
          'Menyimpan cadangan oksigen utama untuk pernapasan seluruh manusia',
          'Menghasilkan hujan orografis untuk daerah lereng pegunungan tinggi',
        ],
        correctIndex: 0,
        explanation:
          'Mesosfer (50–85 km) adalah perisai alami bumi yang membakar sebagian besar meteor sebelum mencapai permukaan tanah.',
      },
      {
        id: 'atm-bal-9',
        altitudeKm: 85,
        layerLabel: 'Mesopause (85 km)',
        tempLabel: '−85°C',
        prompt: 'Kapsul mencapai suhu terdingin sepanjang perjalanan di Mesopause! Berapa ketinggian kira-kira batas terdingin ini?',
        options: ['Sekitar 12 km', 'Sekitar 35 km', 'Sekitar 85 km', 'Sekitar 600 km'],
        correctIndex: 2,
        explanation:
          'Mesopause berada di sekitar ketinggian 85 km, menjadi perbatasan antara mesosfer yang sangat dingin dan termosfer yang panas.',
      },
      {
        id: 'atm-bal-10',
        altitudeKm: 100,
        layerLabel: 'Garis Kármán / Termosfer (100 km)',
        tempLabel: 'Ekstrem & Tipis',
        prompt: 'Selamat tiba di Garis Kármán (100 km)! Apa makna penting ketinggian ini dalam ilmu atmosfer?',
        options: [
          'Batas konvensi internasional antara wilayah atmosfer dan luar angkasa',
          'Batas ketinggian maksimum pertumbuhan awan stratus dan gerimis',
          'Lokasi ditemukannya inti dalam bumi yang berwujud besi nikel padat',
          'Titik awal terjadinya pergerakan angin muson barat di Indonesia',
        ],
        correctIndex: 0,
        explanation:
          'Garis Kármán (~100 km) menandai peralihan menuju luar angkasa dan lapisan termosfer/ionosfer tempat aurora serta pemantulan gelombang radio terjadi.',
      },
    ],
  },

  // ============================================================
  // HIDROSFER (6 GAME)
  // ============================================================
  {
    id: 'hid-sequence',
    sphere: 'hidrosfer',
    mechanic: 'sequence',
    title: 'Susun Siklus Hidrologi',
    shortTitle: 'Siklus Hidrologi',
    subtitle: 'Urutkan perjalanan air dari penguapan di laut hingga kembali ke samudra.',
    description:
      'Susun 6 tahap utama siklus air (evaporasi, transpirasi, kondensasi, presipitasi, infiltrasi, dan limpasan permukaan) secara berurutan.',
    instruction:
      'Susun tahapan siklus hidrologi panjang dari langkah 1 hingga 10.',
    estimatedMinutes: 4,
    difficulty: 'Dasar',
    questionCount: 10,
    accentColor: '#0D7A6F',
    sequenceItems: [
      {
        id: 'hid-seq-1',
        label: 'Evaporasi (Penguapan Air)',
        detail: 'Air laut, sungai, dan danau menguap karena penyinaran panas matahari.',
        correctOrder: 1,
        explanation:
          'Energi matahari mengubah air cair di permukaan bumi menjadi uap air yang naik ke atmosfer.',
      },
      {
        id: 'hid-seq-2',
        label: 'Transpirasi (Penguapan Tumbuhan)',
        detail: 'Pelepasan uap air dari jaringan daun tumbuhan melalui stomata.',
        correctOrder: 2,
        explanation:
          'Hutan dan vegetasi darat menyumbang uap air signifikan ke atmosfer melalui proses transpirasi.',
      },
      {
        id: 'hid-seq-3',
        label: 'Uap Air Naik ke Troposfer',
        detail: 'Massa udara lembap yang hangat bergerak naik (konveksi) menuju ketinggian dingin.',
        correctOrder: 3,
        explanation:
          'Semakin tinggi di troposfer, suhu udara menurun sehingga uap air bersiap mengalami pengembunan.',
      },
      {
        id: 'hid-seq-4',
        label: 'Adveksi (Pergerakan Horizontal)',
        detail: 'Angin membawa awan dan massa uap air dari atas laut menuju daratan.',
        correctOrder: 4,
        explanation:
          'Adveksi memindahkan uap air secara mendatar sehingga hujan dapat turun jauh di atas daratan pulau.',
      },
      {
        id: 'hid-seq-5',
        label: 'Kondensasi → Pembentukan Awan',
        detail: 'Uap air mendingin di titik embun lalu berubah menjadi titik air atau kristal es.',
        correctOrder: 5,
        explanation:
          'Titik-titik air mikroskopis berkumpul di sekitar inti kondensasi membentuk awan.',
      },
      {
        id: 'hid-seq-6',
        label: 'Presipitasi (Hujan / Salju)',
        detail: 'Tetesan air awan menyatu menjadi berat dan jatuh ke permukaan bumi.',
        correctOrder: 6,
        explanation:
          'Presipitasi mengembalikan air dari atmosfer ke daratan maupun lautan dalam bentuk hujan atau salju.',
      },
      {
        id: 'hid-seq-7',
        label: 'Intersepsi oleh Vegetasi',
        detail: 'Sebagian air hujan tertahan sementara di tajuk daun dan dahan sebelum menetes.',
        correctOrder: 7,
        explanation:
          'Intersepsi mengurangi energi tumbukan tetesan hujan ke tanah sehingga mencegah erosi permukaan.',
      },
      {
        id: 'hid-seq-8',
        label: 'Infiltrasi ke Lapisan Tanah Atas',
        detail: 'Air hujan meresap masuk ke dalam pori-pori lapisan topsoil yang gembur.',
        correctOrder: 8,
        explanation:
          'Vegetasi dan lubang biopori memperbesar laju infiltrasi dan menekan risiko banjir.',
      },
      {
        id: 'hid-seq-9',
        label: 'Perkolasi → Mengisi Akuifer',
        detail: 'Air terus bergerak turun ke kedalaman menyimpan cadangan air tanah.',
        correctOrder: 9,
        explanation:
          'Perkolasi mengisi ulang akuifer freatik maupun artesis yang menjadi sumber mata air dan sumur.',
      },
      {
        id: 'hid-seq-10',
        label: 'Limpasan Permukaan (Runoff) → Laut',
        detail: 'Air mengalir melalui sungai di dalam DAS kembali menuju muara dan samudra.',
        correctOrder: 10,
        explanation:
          'Runoff menutup siklus hidrologi panjang dengan mengembalikan air dari darat ke lautan.',
      },
    ],
  },
  {
    id: 'hid-pinpoint',
    sphere: 'hidrosfer',
    mechanic: 'pinpoint',
    title: 'Klik Zona Dasar Laut & Akuifer',
    shortTitle: 'Akuifer & Dasar Laut',
    subtitle: 'Temukan posisi topsoil, freatik, lempung kedap, artesis, neritik, batial, dan abisal.',
    description:
      'Latih ketepatan mengenali lapisan air tanah di daratan sekaligus pembagian zona kedalaman dasar laut pada satu penampang pesisir.',
    instruction:
      'Baca deskripsi zona yang diminta, lalu klik pin lokasi yang sesuai pada diagram penampang.',
    estimatedMinutes: 5,
    difficulty: 'Menengah',
    questionCount: 10,
    accentColor: '#0D7A6F',
    diagramKind: 'aquifer_ocean_zones',
    pinpoints: [
      {
        id: 'hid-pin-topsoil',
        label: 'Topsoil (Tanah Atas)',
        shortLabel: 'Topsoil',
        xPercent: 18,
        yPercent: 25,
        prompt: 'Klik lapisan tanah atas (Topsoil) tempat akar tanaman menyerap air dan hujan mulai meresap.',
        clue: 'Berada paling dekat dengan permukaan daratan, kaya humus dan pori.',
        explanation:
          'Topsoil adalah zona peresapan awal (infiltrasi) yang menentukan seberapa banyak air hujan masuk ke dalam tanah.',
      },
      {
        id: 'hid-pin-freatik',
        label: 'Air Tanah Freatik (Bebas)',
        shortLabel: 'Freatik',
        xPercent: 22,
        yPercent: 42,
        prompt: 'Klik zona air tanah dangkal/freatik yang umum dimanfaatkan oleh sumur gali warga.',
        clue: 'Terletak di bawah permukaan tanah di atas lapisan lempung kedap pertama.',
        explanation:
          'Air tanah freatik berada di akuifer bebas dan mudah terisi ulang oleh air hujan, namun juga paling rentan terhadap pencemaran.',
      },
      {
        id: 'hid-pin-kedap',
        label: 'Lapisan Lempung Kedap (Impermeabel)',
        shortLabel: 'Lempung Kedap',
        xPercent: 26,
        yPercent: 57,
        prompt: 'Klik lapisan batuan/lempung kedap air (akuitard/akuiklud) yang membatasi akuifer atas dan bawah.',
        clue: 'Pori-porinya sangat halus sehingga air sulit menembusnya dan berperan sebagai penahan tekanan.',
        explanation:
          'Lapisan kedap air (lempung padat) mengurung air di bawahnya sehingga membentuk sistem akuifer tertekan.',
      },
      {
        id: 'hid-pin-artesis',
        label: 'Akuifer Artesis (Tertekan)',
        shortLabel: 'Artesis',
        xPercent: 28,
        yPercent: 74,
        prompt: 'Klik zona akuifer air tanah dalam (Artesis) yang diapit oleh dua lapisan kedap air.',
        clue: 'Air di lapisan ini bertekanan tinggi sehingga bisa memancar ke atas saat dibor.',
        explanation:
          'Akuifer artesis menyimpan air tanah dalam dengan tekanan hidrostatik tinggi; pengambilannya harus dikendalikan agar muka tanah tidak turun.',
      },
      {
        id: 'hid-pin-neritik',
        label: 'Zona Neritik (0–200 m)',
        shortLabel: 'Neritik',
        xPercent: 56,
        yPercent: 46,
        prompt: 'Klik Zona Neritik (paparan benua dangkal) yang kaya terumbu karang dan ikan.',
        clue: 'Sinar matahari masih menembus hingga dasar laut (kedalaman 0–200 m).',
        explanation:
          'Zona neritik adalah kawasan laut paling produktif secara biologis karena mendukung fotosintesis fitoplankton dan ekosistem terumbu karang.',
      },
      {
        id: 'hid-pin-batial',
        label: 'Zona Batial (200–2.000 m)',
        shortLabel: 'Batial',
        xPercent: 72,
        yPercent: 64,
        prompt: 'Klik Zona Batial (lereng benua) tempat cahaya matahari sudah sangat redup hingga gelap.',
        clue: 'Berada di lereng curam antara paparan benua dangkal dan dataran dasar samudra.',
        explanation:
          'Zona batial memiliki kedalaman 200–2.000 m dengan penurunan suhu cepat (termoklin) dan biodiversitas ikan laut dalam.',
      },
      {
        id: 'hid-pin-abisal',
        label: 'Zona Abisal (>2.000 m)',
        shortLabel: 'Abisal',
        xPercent: 86,
        yPercent: 82,
        prompt: 'Klik Zona Abisal di dasar laut terdalam yang gelap gulita, dingin, dan bertekanan sangat tinggi.',
        clue: 'Terletak paling dalam di sisi kanan penampang samudra.',
        explanation:
          'Zona abisal meliputi dataran dasar samudra dan palung. Tidak ada cahaya matahari di sini sehingga organisme beradaptasi khusus dengan tekanan ekstrem.',
      },
      {
        id: 'hid-pin-litoral',
        label: 'Zona Litoral (Pasang Surut)',
        shortLabel: 'Litoral',
        xPercent: 43,
        yPercent: 30,
        prompt: 'Klik Zona Litoral di tepi pantai yang bergantian terendam saat pasang dan kering saat surut.',
        clue: 'Terletak tepat di garis pertemuan daratan pantai dengan air laut.',
        explanation:
          'Zona litoral adalah habitat organisme pantai yang tahan perubahan salinitas, suhu, dan empasan ombak seperti mangrove dan kepiting.',
      },
      {
        id: 'hid-pin-lereng',
        label: 'Lereng Benua',
        shortLabel: 'Lereng',
        xPercent: 65,
        yPercent: 55,
        prompt: 'Klik Lereng Benua yang menukik curam menghubungkan paparan benua dangkal ke laut dalam.',
        clue: 'Berada tepat di antara zona neritik dangkal dan zona batial dalam.',
        explanation:
          'Lereng benua (continental slope) menandai penurunan kedalaman laut secara cepat dari ±200 m menuju ribuan meter.',
      },
      {
        id: 'hid-pin-hadal',
        label: 'Palung Laut / Zona Hadal',
        shortLabel: 'Hadal',
        xPercent: 90,
        yPercent: 92,
        prompt: 'Klik bagian terdalam samudra berupa palung laut (Zona Hadal, >6.000 m).',
        clue: 'Cekungan sangat sempit dan paling dalam di pojok kanan bawah penampang laut.',
        explanation:
          'Palung laut (seperti Palung Jawa dan Palung Mariana) terbentuk di zona subduksi lempeng dengan tekanan hidrostatik paling ekstrem di bumi.',
      },
    ],
  },
  {
    id: 'hid-match',
    sphere: 'hidrosfer',
    mechanic: 'match_up',
    title: 'Cocokkan Batas Laut UNCLOS 1982',
    shortTitle: 'Batas Laut UNCLOS',
    subtitle: 'Pasangkan zona maritim Indonesia dengan lebar jarak dan hak kedaulatannya.',
    description:
      'Pahami aturan hukum laut internasional UNCLOS 1982 yang menjadi dasar kedaulatan Indonesia sebagai negara kepulauan.',
    instruction:
      'Ketuk istilah batas laut di kolom kiri, lalu pasangkan dengan penjelasan yang tepat di kolom kanan.',
    estimatedMinutes: 4,
    difficulty: 'Menengah',
    questionCount: 10,
    accentColor: '#0D7A6F',
    matchPairs: [
      {
        id: 'hid-m-1',
        left: 'Laut Teritorial',
        right: '12 mil laut dari garis pangkal kepulauan dengan kedaulatan penuh',
        explanation:
          'Di laut teritorial, negara pantai memiliki kedaulatan penuh termasuk ruang udara di atasnya dan dasar laut di bawahnya (dengan hak lintas damai).',
      },
      {
        id: 'hid-m-2',
        left: 'Zona Tambahan',
        right: 'Hingga 24 mil laut untuk pengawasan bea cukai, fiskal, dan imigrasi',
        explanation:
          'Zona tambahan (12 mil setelah laut teritorial) memungkinkan negara mencegah dan menindak pelanggaran hukum nasional.',
      },
      {
        id: 'hid-m-3',
        left: 'Zona Ekonomi Eksklusif (ZEE)',
        right: 'Hingga 200 mil laut untuk hak berdaulat pemanfaatan ikan dan energi laut',
        explanation:
          'Di ZEE, Indonesia berhak penuh memanfaatkan sumber daya alam hayati maupun non-hayati sambil tetap menghormati kebebasan pelayaran internasional.',
      },
      {
        id: 'hid-m-4',
        left: 'Landas Kontinen',
        right: 'Dasar laut kelanjutan daratan untuk eksplorasi migas dan mineral dasar laut',
        explanation:
          'Batas landas kontinen mencakup dasar laut dan tanah di bawahnya di luar laut teritorial, umumnya hingga 200 mil laut atau lebih sesuai kriteria geologi.',
      },
      {
        id: 'hid-m-5',
        left: 'Perairan Kepulauan',
        right: 'Perairan di sisi dalam garis pangkal yang menyatukan pulau-pulau Indonesia',
        explanation:
          'Sejak Deklarasi Djuanda 1957 yang diakui UNCLOS 1982, laut antar pulau di Indonesia bukan lagi laut bebas pemisah, melainkan pemersatu.',
      },
      {
        id: 'hid-m-6',
        left: 'ALKI (Alur Laut Kepulauan Indonesia)',
        right: 'Jalur resmi pelayaran dan penerbangan lintas damai kapal asing',
        explanation:
          'ALKI ditetapkan Indonesia (tiga alur utama utara–selatan) agar pelayaran internasional berjalan tertib tanpa mengganggu kedaulatan nasional.',
      },
      {
        id: 'hid-m-7',
        left: 'Pola Aliran Dendritik',
        right: 'Pola sungai seperti cabang pohon pada wilayah batuan seragam',
        explanation:
          'Dendritik merupakan pola aliran sungai paling umum dijumpai pada dataran berbatuan homogen.',
      },
      {
        id: 'hid-m-8',
        left: 'Pola Radial Sentrifugal',
        right: 'Aliran sungai menyebar menjauhi puncak gunung api ke segala arah',
        explanation:
          'Bentuk kerucut gunung api membuat air hujan mengalir radial keluar dari satu titik pusat tinggi.',
      },
      {
        id: 'hid-m-9',
        left: 'Hutan Mangrove',
        right: 'Sabuk pesisir penahan abrasi, penyaring polutan, dan pemijahan ikan',
        explanation:
          'Akar tunjang mangrove meredam energi gelombang laut serta melindungi pantai dari rob dan erosi.',
      },
      {
        id: 'hid-m-10',
        left: 'Terumbu Karang',
        right: 'Ekosistem laut dangkal jernih tempat hidup ribuan spesies biota laut',
        explanation:
          'Karang bersimbiosis dengan zooxanthellae yang membutuhkan cahaya matahari di zona neritik (eufotik).',
      },
    ],
  },
  {
    id: 'hid-speed',
    sphere: 'hidrosfer',
    mechanic: 'speed_quiz',
    title: 'Tebak Cepat Dinamika Laut & DAS',
    shortTitle: 'Laut & DAS Cepat',
    subtitle: 'Uji wawasan tentang Arlindo, salinitas, intrusi air laut, dan eutrofikasi.',
    description:
      'Jawab 10 soal berwaktu seputar arus lintas Indonesia, faktor kadar garam laut, pencemaran nutrisi perairan, dan pengelolaan DAS berkelanjutan.',
    instruction:
      'Pilih jawaban paling tepat sebelum waktu habis untuk meraih skor tertinggi!',
    estimatedMinutes: 4,
    difficulty: 'Menengah',
    questionCount: 10,
    accentColor: '#0D7A6F',
    timePerQuestionSec: 40,
    questions: [
      {
        id: 'hid-spd-1',
        prompt: 'Arus Lintas Indonesia (Arlindo) mengalir membawa massa air hangat terutama dari...',
        options: [
          'Samudra Pasifik menuju Samudra Hindia melalui selat-selat Indonesia',
          'Samudra Hindia menuju Laut Arktik',
          'Laut Jawa naik ke Gunung Semeru',
          'Samudra Atlantik menuju Laut Banda',
        ],
        correctIndex: 0,
        explanation:
          'Arlindo adalah bagian penting sirkulasi laut global yang mengalirkan air hangat Pasifik ke Samudra Hindia (misalnya melalui Selat Makassar).',
      },
      {
        id: 'hid-spd-2',
        prompt: 'Masuknya air laut yang asin ke dalam lapisan air tanah tawar di pesisir akibat penyedotan air tanah berlebihan disebut...',
        options: ['Eutrofikasi', 'Intrusi air laut', 'Infiltrasi murni', 'Subduksi pesisir'],
        correctIndex: 1,
        explanation:
          'Pemompaan air tanah berlebih menurunkan tekanan air tawar di akuifer pesisir sehingga air laut yang lebih padat menerobos masuk.',
      },
      {
        id: 'hid-spd-3',
        prompt: 'Ledakan pertumbuhan alga (algal bloom) di danau atau waduk akibat limpasan pupuk fosfat dan nitrat berlebih disebut...',
        options: ['Eutrofikasi', 'Salinitas', 'Abrasi', 'Sedimentasi karst'],
        correctIndex: 0,
        explanation:
          'Eutrofikasi memperkaya nutrisi perairan secara berlebih; saat alga mati dan membusuk, oksigen terlarut anjlok sehingga ikan mati massal.',
      },
      {
        id: 'hid-spd-4',
        prompt: 'Mengapa kadar garam (salinitas) air laut di sekitar muara sungai besar seperti Sungai Kapuas cenderung lebih rendah?',
        options: [
          'Karena mendapat pasokan air tawar dalam jumlah besar dari aliran sungai',
          'Karena tidak ada sinar matahari di sekitar khatulistiwa',
          'Karena air laut berubah menjadi batu gamping',
          'Karena suhu air muara selalu membeku',
        ],
        correctIndex: 0,
        explanation:
          'Salinitas laut dipengaruhi penguapan, curah hujan, dan suplai air tawar dari sungai. Campuran air tawar dan laut di muara disebut air payau.',
      },
      {
        id: 'hid-spd-5',
        prompt: 'Hutan mangrove di zona pesisir sangat penting karena mampu...',
        options: [
          'Menahan abrasi gelombang laut, menyaring polutan, dan menjadi tempat pemijahan ikan',
          'Meningkatkan kecepatan intrusi air laut ke sumur warga',
          'Mempercepat erosi tanah menuju laut dalam',
          'Menghambat fotosintesis seluruh organisme laut',
        ],
        correctIndex: 0,
        explanation:
          'Akar mangrove meredam energi gelombang, memerangkap sedimen, dan melindungi keanekaragaman hayati pesisir.',
      },
      {
        id: 'hid-spd-6',
        prompt: 'Bagian hulu sebuah Daerah Aliran Sungai (DAS) memiliki fungsi ekologis utama sebagai...',
        options: [
          'Kawasan resapan air dan penyangga keseimbangan aliran ke hilir',
          'Area reklamasi industri berat tanpa ruang hijau',
          'Tempat pembuangan utama limbah domestik',
          'Muara pertemuan air payau dan gelombang pasang',
        ],
        correctIndex: 0,
        explanation:
          'Tutupan hutan di hulu DAS menjaga infiltrasi air tanah, mencegah banjir bandang di hilir, serta menahan sedimentasi berlebih.',
      },
      {
        id: 'hid-spd-7',
        prompt: 'Pola aliran sungai yang bentuknya menyerupai cabang-cabang pohon pada daerah batuan seragam disebut pola...',
        options: ['Dendritik', 'Radial sentrifugal', 'Trellis', 'Rektangular'],
        correctIndex: 0,
        explanation:
          'Pola dendritik paling umum dijumpai di wilayah dengan struktur batuan homogen dan kemiringan lereng relatif seragam.',
      },
      {
        id: 'hid-spd-8',
        prompt: 'Upwelling (naiknya massa air dingin kaya nutrisi dari laut dalam ke permukaan) di perairan Indonesia umumnya menguntungkan sektor...',
        options: ['Perikanan tangkap karena plankton melimpah', 'Pelelehan salju di puncak gunung', 'Penambangan batu gamping di darat', 'Kekeringan di seluruh sungai hulu'],
        correctIndex: 0,
        explanation:
          'Upwelling mengangkat nutrien dasar laut ke zona eufotik sehingga memicu ledakan plankton dan menarik ikan pelagis seperti tuna dan lemuru.',
      },
      {
        id: 'hid-spd-9',
        prompt: 'Perubahan wujud uap air di atmosfer menjadi titik-titik air pembentuk awan disebut proses...',
        options: ['Evaporasi', 'Kondensasi', 'Infiltrasi', 'Perkolasi'],
        correctIndex: 1,
        explanation:
          'Kondensasi terjadi saat uap air naik dan mendingin mencapai titik embun hingga mengembun menjadi awan.',
      },
      {
        id: 'hid-spd-10',
        prompt: 'Lapisan batuan bawah tanah yang kedap air dan sulit ditembus oleh air tanah disebut...',
        options: ['Topsoil', 'Akuifer bebas', 'Lempung kedap (akuiklud)', 'Delta sungai'],
        correctIndex: 2,
        explanation:
          'Lapisan kedap air (akuiklud/akuitard) seperti lempung padat menahan pergerakan air dan dapat mengurung akuifer artesis di bawahnya.',
      },
    ],
  },
  {
    id: 'hid-race',
    sphere: 'hidrosfer',
    mechanic: 'race_sprint',
    title: 'Balap Geosfer: Sungai, Laut & UNCLOS',
    shortTitle: 'Balap Hidrosfer',
    subtitle: 'Pacu perahu risetmu melawan 3 rival AI lewat 10 kasus DAS, akuifer, & laut!',
    description:
      'Taklukkan 10 tantangan nyata tentang degradasi hulu DAS, intrusi air laut, eutrofikasi, terumbu karang, ZEE UNCLOS 1982, Arlindo, dan rehabilitasi mangrove.',
    instruction:
      'Jawaban benar memicu Turbo Boost melaju di lintasan arus. Waktu tiap soal 40 detik!',
    estimatedMinutes: 5,
    difficulty: 'Tantangan',
    questionCount: 10,
    accentColor: '#0D7A6F',
    timePerQuestionSec: 40,
    questions: [
      {
        id: 'hid-race-1',
        prompt: 'Citra satelit menunjukkan 40% hutan hulu DAS berubah menjadi lahan terbuka. Risiko terbesar di bagian hilir adalah...',
        contextBox: 'Observasi: Limpasan permukaan (runoff) melonjak tajam saat hujan lebat.',
        options: [
          'Banjir bandang saat hujan lebat dan debit sungai turun saat kemarau',
          'Air sumur warga di hilir otomatis berubah menjadi jernih dan melimpah',
          'Gunung api di sekitar hulu langsung berubah status menjadi lebih aktif',
          'Terumbu karang pesisir mulai tumbuh cepat di daerah lereng pegunungan',
        ],
        correctIndex: 0,
        timeLimitSec: 40,
        explanation:
          'Hilangnya vegetasi hulu mengurangi infiltrasi sehingga air hujan langsung meluncur ke hilir (banjir) dan cadangan air tanah berkurang (kering saat kemarau).',
      },
      {
        id: 'hid-race-2',
        prompt: 'Air sumur warga dekat pantai mulai terasa payau sejak banyak sumur bor beroperasi. Uji laboratorium menunjukkan kadar klorida tinggi. Fenomena apakah ini?',
        contextBox: 'Petunjuk: Penurunan muka piezometrik akibat penyedotan berlebih.',
        options: [
          'Proses evaporasi permukaan normal selama puncak musim kemarau',
          'Intrusi air laut yang merembes masuk mengisi rongga akuifer pesisir',
          'Eutrofikasi danau akibat penumpukan pupuk nitrat dan fosfat organik',
          'Hujan orografis yang mengembun di sisi lereng pegunungan tinggi',
        ],
        correctIndex: 1,
        timeLimitSec: 40,
        explanation:
          'Over-eksploitasi air tanah menurunkan muka piezometrik air tawar sehingga air laut merembes masuk mengisi rongga akuifer pesisir.',
      },
      {
        id: 'hid-race-3',
        prompt: 'Permukaan waduk dipenuhi alga hijau tebal disertai kematian ikan pada pagi hari. Penyebab utama turunnya oksigen terlarut adalah...',
        contextBox: 'Sampel air: Kadar nitrat & fosfat tinggi dari limbah pertanian.',
        options: [
          'Berkurangnya kadar garam laut di dalam air waduk dataran tinggi',
          'Masuknya arus hangat Arlindo melalui sungai menuju dasar waduk',
          'Eutrofikasi yang memicu pembusukan alga dan menguras oksigen air',
          'Curah hujan deras yang mengendapkan pasir granit halus di dasar',
        ],
        correctIndex: 2,
        timeLimitSec: 40,
        explanation:
          'Nutrien berlebih memicu ledakan alga. Saat alga mati, bakteri pengurai mengonsumsi oksigen terlarut dalam jumlah besar sehingga ikan mati lemas.',
      },
      {
        id: 'hid-race-4',
        prompt: 'Mengapa ekosistem terumbu karang Indonesia tumbuh subur di perairan jernih dan dangkal (0–50 m) zona neritik?',
        contextBox: 'Simbiosis: Polip karang hidup bersama alga mikroskopis zooxanthellae.',
        options: [
          'Hanya mampu hidup di kegelapan total zona abisal laut dalam',
          'Membutuhkan suhu air beku di bawah 0°C sepanjang pergantian musim',
          'Hanya berkembang baik di air muara sungai yang sangat berlumpur',
          'Memerlukan cahaya matahari cukup untuk fotosintesis zooxanthellae',
        ],
        correctIndex: 3,
        timeLimitSec: 40,
        explanation:
          'Zooxanthellae memasok sebagian besar energi bagi karang melalui fotosintesis, sehingga karang membutuhkan perairan tropis hangat, jernih, dan dangkal.',
      },
      {
        id: 'hid-race-5',
        prompt: 'Kapal penangkap ikan asing tanpa izin beroperasi pada jarak 140 mil laut dari garis pangkal Indonesia. Zona maritim apa yang dilanggar?',
        contextBox: 'Acuan hukum laut internasional: UNCLOS 1982.',
        options: [
          'Zona sungai bawah tanah karst di daratan pantai selatan Jawa',
          'Zona Ekonomi Eksklusif (ZEE) Indonesia yang membentang hingga 200 mil',
          'Tidak melanggar karena lokasinya sudah di luar jarak 12 mil laut',
          'Lapisan udara troposfer tempat terjadinya sirkulasi angin muson',
        ],
        correctIndex: 1,
        timeLimitSec: 40,
        explanation:
          'ZEE Indonesia terbentang hingga 200 mil laut dari garis pangkal. Indonesia memiliki hak berdaulat penuh untuk mengelola perikanan di wilayah tersebut.',
      },
      {
        id: 'hid-race-6',
        prompt: 'Pantai landai di utara Jawa mengalami abrasi parah setelah vegetasi pesisir ditebang. Solusi ekologis paling berkelanjutan adalah...',
        contextBox: 'Pendekatan Nature-Based Solution untuk perlindungan pantai.',
        options: [
          'Menggali pasir pantai lebih dalam tepat di depan garis ombak',
          'Menumpuk limbah plastik padat untuk menahan laju gelombang pasang',
          'Rehabilitasi hutan mangrove dan penataan batas sempadan pantai',
          'Menambah pompa air tanah berkapasitas besar di bibir daratan',
        ],
        correctIndex: 2,
        timeLimitSec: 40,
        explanation:
          'Mangrove memulihkan keseimbangan sedimen alami, meredam gelombang, dan mengurangi risiko banjir rob maupun abrasi secara berkelanjutan.',
      },
      {
        id: 'hid-race-7',
        prompt: 'Selat utama di Indonesia yang menjadi jalur aliran terbesar Arus Lintas Indonesia (Arlindo) dari Pasifik ke Hindia adalah...',
        options: ['Selat Makassar', 'Selat Sunda', 'Selat Malaka', 'Selat Karimata'],
        correctIndex: 0,
        timeLimitSec: 40,
        explanation:
          'Selat Makassar mengalirkan sebagian besar massa air hangat Arlindo dari Samudra Pasifik menuju Laut Flores dan Samudra Hindia.',
      },
      {
        id: 'hid-race-8',
        prompt: 'Mengapa air laut di sekitar muara sungai besar seperti Sungai Kapuas cenderung bersalinitas lebih rendah?',
        options: [
          'Suhu air di sekitar garis khatulistiwa selalu membeku',
          'Mendapat suplai air tawar dalam jumlah besar dari sungai',
          'Tidak terdapat mineral garam di dasar laut Nusantara',
          'Sinar matahari tidak mampu menembus permukaan muara',
        ],
        correctIndex: 1,
        timeLimitSec: 40,
        explanation:
          'Pasokan air tawar sungai mengencerkan kadar garam laut di wilayah muara sehingga membentuk perairan payau.',
      },
      {
        id: 'hid-race-9',
        prompt: 'Sungai berkelok-kelok yang banyak terbentuk di daerah dataran rendah dengan kemiringan landai disebut...',
        options: ['Delta', 'Jeram', 'Meander', 'Katarak'],
        correctIndex: 2,
        timeLimitSec: 40,
        explanation:
          'Meander terbentuk akibat arus lambat yang mengikis tebing luar dan mengendapkan sedimen di sisi dalam kelokan sungai.',
      },
      {
        id: 'hid-race-10',
        prompt: 'Berdasarkan UNCLOS 1982, lebar batas Laut Teritorial Indonesia yang dihitung dari garis pangkal kepulauan adalah...',
        options: ['3 mil laut', '24 mil laut', '200 mil laut', '12 mil laut'],
        correctIndex: 3,
        timeLimitSec: 40,
        explanation:
          'Laut teritorial memiliki lebar 12 mil laut dengan kedaulatan penuh negara pantai, sedangkan zona tambahan 24 mil dan ZEE hingga 200 mil.',
      },
    ],
  },
  {
    id: 'hid-pipe',
    sphere: 'hidrosfer',
    mechanic: 'pipe_puzzle',
    title: 'Pipa Akuifer & DAS',
    shortTitle: 'Puzzle Pipa Akuifer',
    subtitle: 'Putar pipa lapisan tanah agar air hujan mengalir bersih ke Mata Air Desa.',
    description:
      'Susun jalur pipa infiltrasi dari Hujan → Topsoil → Perkolasi → Freatik/Artesis → Mata Air Desa tanpa menyentuh titik Polusi Limbah, lalu tuntaskan 9 cek pemahaman DAS!',
    instruction:
      'Ketuk setiap potongan pipa untuk memutarnya 90° hingga aliran biru menyambung penuh ke Mata Air Desa, lalu jawab 9 pertanyaan verifikasi.',
    estimatedMinutes: 5,
    difficulty: 'Tantangan',
    questionCount: 10,
    accentColor: '#0D7A6F',
    timePerQuestionSec: 40,
    pipePuzzle: {
      rows: 4,
      cols: 4,
      sourceLabel: 'Hujan / Infiltrasi',
      sinkLabel: 'Mata Air Desa',
      hazardLabel: 'Polusi Limbah',
      hintText:
        'Arahkan aliran ke kanan menuju Topsoil → Perkolasi, turun melewati Pasir Kasar → Artesis, belok melewati Freatik → Filter Alami → Mata Air!',
      tiles: [
        { row: 0, col: 0, kind: 'source', initialRotation: 0, targetRotation: 0, label: 'Hujan', locked: true },
        { row: 0, col: 1, kind: 'straight', initialRotation: 90, targetRotation: 0, label: 'Topsoil' },
        { row: 0, col: 2, kind: 'corner', initialRotation: 0, targetRotation: 90, label: 'Perkolasi' },
        { row: 0, col: 3, kind: 'hazard', initialRotation: 0, label: 'Limbah Pabrik', locked: true },

        { row: 1, col: 0, kind: 'rock', initialRotation: 0, label: 'Batu Padat', locked: true },
        { row: 1, col: 1, kind: 'hazard', initialRotation: 0, label: 'Septic Tank', locked: true },
        { row: 1, col: 2, kind: 'straight', initialRotation: 0, targetRotation: 90, label: 'Pasir Kasar' },
        { row: 1, col: 3, kind: 'rock', initialRotation: 0, label: 'Lempung Kedap', locked: true },

        { row: 2, col: 0, kind: 'rock', initialRotation: 0, label: 'Lempung Kedap', locked: true },
        { row: 2, col: 1, kind: 'corner', initialRotation: 180, targetRotation: 0, label: 'Freatik' },
        { row: 2, col: 2, kind: 'corner', initialRotation: 270, targetRotation: 180, label: 'Artesis' },
        { row: 2, col: 3, kind: 'rock', initialRotation: 0, label: 'Batu Granit', locked: true },

        { row: 3, col: 0, kind: 'hazard', initialRotation: 0, label: 'Limbah Pestisida', locked: true },
        { row: 3, col: 1, kind: 'corner', initialRotation: 90, targetRotation: 270, label: 'Filter Alami' },
        { row: 3, col: 2, kind: 'straight', initialRotation: 90, targetRotation: 0, label: 'Mata Air' },
        { row: 3, col: 3, kind: 'sink', initialRotation: 0, targetRotation: 0, label: 'Desa', locked: true },
      ],
    },
    questions: [
      {
        id: 'hid-pipe-q1',
        prompt: 'Mengapa lapisan Topsoil yang berhumus dan bervegetasi sangat krusial sebelum air hujan mengisi akuifer?',
        options: [
          'Membuka pori tanah untuk memperlambat runoff dan meningkatkan laju infiltrasi alami',
          'Menutup seluruh pori tanah seperti aspal agar air cepat menuju laut',
          'Mengubah air hujan langsung menjadi air asin',
          'Menahan air hujan agar langsung menguap kembali dalam 5 menit',
        ],
        correctIndex: 0,
        explanation:
          'Akar tumbuhan dan humus pada topsoil memperbesar daya serap tanah (infiltrasi) sekaligus menyaring partikel lumpur sebelum air turun ke akuifer.',
      },
      {
        id: 'hid-pipe-q2',
        prompt: 'Apa perbedaan utama antara air tanah freatik (bebas) dan akuifer artesis (tertekan)?',
        options: [
          'Freatik berada di atas lapisan kedap pertama dan lebih rentan tercemar, sedangkan artesis terjepit di antara dua lapisan kedap bertekanan tinggi',
          'Freatik hanya ditemukan di dasar palung samudra, sedangkan artesis di awan',
          'Artesis tidak dapat diambil menggunakan sumur bor sama sekali',
          'Freatik selalu bersuhu di atas 100°C',
        ],
        correctIndex: 0,
        explanation:
          'Akuifer freatik terisi langsung dari hujan lokal sehingga lebih rentan polusi permukaan (seperti septic tank), sementara artesis terlindungi lapisan kedap di atasnya.',
      },
      {
        id: 'hid-pipe-q3',
        prompt: 'Jika pipa aliran air tanah melewati zona limbah pabrik atau pestisida tanpa filtrasi alami, dampak yang muncul di mata air desa adalah...',
        options: [
          'Pencemaran air tanah yang membahayakan kesehatan dan menurunkan kualitas air bersih DAS',
          'Meningkatnya kejernihan air secara alami tanpa pengolahan',
          'Berubahnya arah aliran sungai dari laut naik ke gunung',
          'Bertambahnya populasi terumbu karang di dalam sumur gali',
        ],
        correctIndex: 0,
        explanation:
          'Polutan kimia terlarut seperti nitrat, logam berat, dan bakteri dapat bermigrasi mengikuti aliran air tanah menuju sumur dan mata air warga.',
      },
      {
        id: 'hid-pipe-q4',
        prompt: 'Langkah paling efektif menjaga keberlanjutan debit mata air desa di dalam satu Daerah Aliran Sungai (DAS) adalah...',
        options: [
          'Membuat lubang biopori, sumur resapan, menjaga hutan hulu, dan mengelola limbah domestik sebelum dibuang',
          'Menutup seluruh halaman desa dengan beton tanpa jalur resapan',
          'Memompa air artesis secara maksimal siang dan malam tanpa izin',
          'Membuang sisa pupuk langsung ke saluran peresapan air tanah',
        ],
        correctIndex: 0,
        explanation:
          'Konservasi hulu hingga hilir (biopori, sumur resapan, vegetasi penutup, dan sanitasi limbah) menjaga keseimbangan pengisian ulang akuifer dan mutu air bersih.',
      },
      {
        id: 'hid-pipe-q5',
        prompt: 'Fungsi utama lubang resapan biopori di halaman rumah atau sekolah adalah...',
        options: [
          'Membantu air hujan cepat meresap ke tanah dan mengurangi genangan',
          'Menutup pori-pori tanah agar air mengalir deras ke jalan raya',
          'Menghasilkan air laut asin di tengah daratan',
          'Meningkatkan jumlah limbah padat di dasar sumur warga',
        ],
        correctIndex: 0,
        timeLimitSec: 40,
        explanation:
          'Lubang biopori yang diisi sampah organik memicu aktivitas organisme tanah sehingga pori tanah terbuka dan infiltrasi air meningkat.',
      },
      {
        id: 'hid-pipe-q6',
        prompt: 'Masuknya air laut asin menggantikan air tanah tawar di wilayah pesisir akibat pemompaan berlebihan disebut...',
        options: ['Eutrofikasi', 'Intrusi air laut', 'Presipitasi', 'Adveksi'],
        correctIndex: 1,
        timeLimitSec: 40,
        explanation:
          'Intrusi air laut terjadi ketika tekanan air tawar di akuifer pesisir turun lebih rendah dari tekanan air laut di sekitarnya.',
      },
      {
        id: 'hid-pipe-q7',
        prompt: 'Indikator kimia utama di laboratorium yang meningkat tajam saat sumur pesisir mengalami intrusi air laut adalah...',
        options: ['Kadar oksigen murni', 'Kadar klorida & konduktivitas listrik', 'Kadar humus daun', 'Kadar ozon terlarut'],
        correctIndex: 1,
        timeLimitSec: 40,
        explanation:
          'Air laut kaya ion garam (terutama klorida dan natrium) sehingga meningkatkan nilai konduktivitas listrik pada uji kualitas air sumur.',
      },
      {
        id: 'hid-pipe-q8',
        prompt: 'Zona penampungan air yang terhubung dalam satu sistem aliran dari hulu gunung hingga muara sungai disebut...',
        options: ['Zona Abisal', 'Daerah Aliran Sungai (DAS)', 'Garis Kármán', 'Sesar Transform'],
        correctIndex: 1,
        timeLimitSec: 40,
        explanation:
          'DAS adalah satu kesatuan wilayah tangkapan air yang dibatasi punggung bukit dan mengalirkan air menuju satu sungai utama.',
      },
      {
        id: 'hid-pipe-q9',
        prompt: 'Jarak aman antara sumur air bersih warga dengan tangki septik (septic tank) minimal dianjurkan sekitar...',
        options: ['0,5 meter', '1 meter', '10 meter', '100 kilometer'],
        correctIndex: 2,
        timeLimitSec: 40,
        explanation:
          'Jarak minimal sekitar 10 meter membantu tanah menyaring bakteri dan polutan agar tidak langsung mencemari air tanah sumur warga.',
      },
    ],
  },
];

export function getQuizGamesBySphere(sphere: SphereQuizCategory): QuizGameItem[] {
  return QUIZ_GAMES.filter((game) => game.sphere === sphere);
}

export function getQuizGameById(id: string): QuizGameItem | undefined {
  return QUIZ_GAMES.find((game) => game.id === id);
}

export function getAvatarById(id: string): ExplorerAvatar {
  return EXPLORER_AVATARS.find((avatar) => avatar.id === id) ?? EXPLORER_AVATARS[0];
}

export function getSphereAccent(sphere: SphereQuizCategory): string {
  return SPHERE_QUIZ_META[sphere].accent;
}
