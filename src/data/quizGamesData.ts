export type SphereQuizCategory =
  | 'litosfer'
  | 'atmosfer'
  | 'hidrosfer'
  | 'ant-bab2'
  | 'ant-bab3'
  | 'pkn-bab3'
  | 'pkn-bab4';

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
  | 'pipe_puzzle'
  | 'drag_match'
  | 'crossword'
  | 'gameshow_visual'
  | 'diagram_drag_pin'
  | 'lives_visual_quiz'
  | 'scenario_decision';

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

export interface DragMatchPair {
  id: string;
  keyword: string;
  definition: string;
  explanation: string;
}

export interface CrosswordEntry {
  id: string;
  number: number;
  answer: string;
  direction: 'across' | 'down';
  row: number;
  col: number;
  clue: string;
  explanation: string;
}

export interface CrosswordConfig {
  rows: number;
  cols: number;
  timeLimitSec: number;
  entries: CrosswordEntry[];
}

export type VisualDiagramKind =
  | 'atmosfer_hujan_orografis'
  | 'atmosfer_barometer'
  | 'atmosfer_enso'
  | 'atmosfer_koppen'
  | 'hidro_pola_dendritik'
  | 'hidro_pola_radial'
  | 'hidro_pola_trellis'
  | 'hidro_profil_sungai'
  | 'hidro_siklus_jenis'
  | 'hidro_morfologi_laut';

export interface VisualQuizQuestion extends ChoiceQuestion {
  imageUrl?: string;
  imageAlt?: string;
  imageCaption?: string;
  visualDiagram?: VisualDiagramKind;
}

export interface DiagramDragPinItem {
  id: string;
  color: string;
  clue: string;
  label: string;
  xPercent: number;
  yPercent: number;
  explanation: string;
}

export interface DiagramDragPinRound {
  id: string;
  title: string;
  subtitle: string;
  diagramKind: 'hydro_cycle_surface' | 'hydro_aquifer_ocean';
  items: DiagramDragPinItem[];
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
  livesCount?: number;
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
  dragMatchPairs?: DragMatchPair[];
  crossword?: CrosswordConfig;
  visualQuestions?: VisualQuizQuestion[];
  diagramDragRounds?: DiagramDragPinRound[];
}

export const SPHERE_QUIZ_META: Record<
  SphereQuizCategory,
  { label: string; babLabel: string; accent: string; softBg: string; border: string; tagline: string }
> = {
  litosfer: {
    label: 'Litosfer',
    babLabel: 'Bab 4 · Geografi',
    accent: '#0F766E',
    softBg: '#F0FDFA',
    border: '#99F6E4',
    tagline: 'Lapisan bumi, tektonik lempeng, batuan, tanah, dan mitigasi vulkanik-seismik.',
  },
  atmosfer: {
    label: 'Atmosfer',
    babLabel: 'Bab 5 · Geografi',
    accent: '#0F766E',
    softBg: '#F0FDFA',
    border: '#99F6E4',
    tagline: 'Lapisan udara, awan, hujan, klasifikasi iklim, ENSO, dan literasi info BMKG.',
  },
  hidrosfer: {
    label: 'Hidrosfer',
    babLabel: 'Bab 6 · Geografi',
    accent: '#0F766E',
    softBg: '#F0FDFA',
    border: '#99F6E4',
    tagline: 'Siklus hidrologi, akuifer, zona dasar laut, UNCLOS 1982, Arlindo, dan DAS.',
  },
  'ant-bab2': {
    label: 'Diferensiasi Sosial',
    babLabel: 'Bab 2 · Antropologi',
    accent: '#B45309',
    softBg: '#FFFBEB',
    border: '#FDE68A',
    tagline: 'Penggolongan horizontal: ras (99,9% DNA), suku, klan Sorong-Nusantara, agama, profesi, dan gender.',
  },
  'ant-bab3': {
    label: 'Stratifikasi Sosial',
    babLabel: 'Bab 3 · Antropologi',
    accent: '#B45309',
    softBg: '#FFFBEB',
    border: '#FDE68A',
    tagline: 'Pelapisan vertikal: 4 dasar, sifat tertutup/terbuka/campuran, mobilitas sosial, dan keadilan.',
  },
  'pkn-bab3': {
    label: 'Bhinneka Tunggal Ika',
    babLabel: 'Bab 3 · PKN',
    accent: '#BE123C',
    softBg: '#FFF1F2',
    border: '#FECDD3',
    tagline: 'Semboyan persatuan, harmonisasi keberagaman, gotong royong Nusantara, dan ekonomi kekeluargaan.',
  },
  'pkn-bab4': {
    label: 'NKRI & Bela Negara',
    babLabel: 'Bab 4 · PKN',
    accent: '#BE123C',
    softBg: '#FFF1F2',
    border: '#FECDD3',
    tagline: 'Hak dan kewajiban warga, asas kewarganegaraan, Pasal 27–30 UUD 1945, dan peran bela negara.',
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
  drag_match: 'Drag & Drop',
  crossword: 'Teka-Teki Silang',
  gameshow_visual: 'Kuis Gameshow',
  diagram_drag_pin: 'Diagram Berlabel',
  lives_visual_quiz: 'Kuis Visual 2 Nyawa',
  scenario_decision: 'Simulasi Kasus',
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
    mechanic: 'drag_match',
    title: 'Drag & Drop: Konsep Litosfer & Siklus Batuan',
    shortTitle: 'Drag & Drop Litosfer',
    subtitle: 'Seret kata kunci litosfer ke samping definisi yang tepat (2 halaman).',
    description:
      'Adaptasi format Permainan Pencocokan: cocokkan 10 istilah kunci tektonisme, vulkanisme, gempa, dan jenis batuan langsung ke keterangannya.',
    instruction:
      'Seret kartu kata kunci (atau ketuk kartu lalu ketuk slot kosong) ke samping definisi yang tepat, lalu klik Kirim Jawaban.',
    estimatedMinutes: 5,
    difficulty: 'Dasar',
    questionCount: 10,
    accentColor: '#C84B31',
    dragMatchPairs: [
      {
        id: 'lit-dm-1',
        keyword: 'Epirogenetik Positif',
        definition: 'Gerak turunnya daratan secara lambat sehingga permukaan air laut tampak naik.',
        explanation:
          'Pada epirogenetik positif, daratan mengalami penurunan (subsiden) sehingga garis pantai bergeser ke arah darat.',
      },
      {
        id: 'lit-dm-2',
        keyword: 'Epirogenetik Negatif',
        definition: 'Gerak naiknya daratan secara lambat sehingga permukaan air laut tampak turun.',
        explanation:
          'Pada epirogenetik negatif, daratan terangkat perlahan sehingga wilayah pantai baru muncul di permukaan.',
      },
      {
        id: 'lit-dm-3',
        keyword: 'Orogenetik',
        definition: 'Gerak tektonik cepat pada wilayah relatif sempit yang membentuk pegunungan.',
        explanation:
          'Tenaga orogenetik menghasilkan lipatan (fold) dan patahan (fault) pembentuk jalur pegunungan seperti Bukit Barisan.',
      },
      {
        id: 'lit-dm-4',
        keyword: 'Lakolit',
        definition: 'Intrusi magma yang menyusup di antara lapisan batuan dan melengkung ke atas seperti kubah.',
        explanation:
          'Lakolit membentuk permukaan bawah rata dan bagian atas cembung menyerupai kubah akibat dorongan magma kental.',
      },
      {
        id: 'lit-dm-5',
        keyword: 'Seisme',
        definition: 'Getaran pada permukaan Bumi akibat pelepasan energi dari dalam kerak Bumi.',
        explanation:
          'Seisme atau gempa bumi dicatat menggunakan seismograf dan umumnya dipicu aktivitas tektonik maupun vulkanik.',
      },
      {
        id: 'lit-dm-6',
        keyword: 'Lipatan',
        definition: 'Bentuk muka bumi melengkung bergelombang akibat tekanan horizontal pada batuan lentur.',
        explanation:
          'Bagian puncak lipatan disebut antiklinal sedangkan bagian lembahnya disebut sinklinal.',
      },
      {
        id: 'lit-dm-7',
        keyword: 'Patahan',
        definition: 'Retakan disertai pergeseran lapisan batuan keras akibat tenaga tektonik kuat.',
        explanation:
          'Patahan (sesar) membentuk graben/slenk (turun) dan horst (naik), seperti patahan besar di jalur Sesar Semangko.',
      },
      {
        id: 'lit-dm-8',
        keyword: 'Batuan Beku',
        definition: 'Batuan yang terbentuk langsung dari pendinginan dan pembekuan magma atau lava.',
        explanation:
          'Contoh batuan beku antara lain granit (beku dalam), andesit (korok), dan basalt (beku luar).',
      },
      {
        id: 'lit-dm-9',
        keyword: 'Batuan Sedimen',
        definition: 'Batuan berlapis hasil pengendapan, pemadatan, dan sementasi material pelapukan.',
        explanation:
          'Batuan sedimen seperti batu pasir dan batu gamping sering menyimpan fosil organisme masa lampau.',
      },
      {
        id: 'lit-dm-10',
        keyword: 'Batuan Metamorf',
        definition: 'Batuan asal yang berubah struktur mineralnya akibat suhu dan tekanan tinggi tanpa meleleh.',
        explanation:
          'Contohnya batu kapur berubah menjadi marmer serta batu serpih berubah menjadi batu sabak.',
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
    mechanic: 'crossword',
    title: 'TTS Litosfer Kelas X',
    shortTitle: 'TTS Litosfer',
    subtitle: 'Teka-teki silang 10 istilah kunci lapisan batuan, tektonik, dan vulkanisme.',
    description:
      'Adaptasi format Teka-Teki Silang: ketuk nomor kata pada papan silang, baca petunjuknya, lalu ketik huruf memakai keyboard fisik atau virtual.',
    instruction:
      'Pilih salah satu kata bernomor pada grid untuk fokus mengetik huruf. Huruf persimpangan terisi otomatis. Selesaikan semua 10 kata lalu kirim jawaban!',
    estimatedMinutes: 6,
    difficulty: 'Tantangan',
    questionCount: 10,
    accentColor: '#C84B31',
    crossword: {
      rows: 14,
      cols: 16,
      timeLimitSec: 900,
      entries: [
        {
          id: 'lit-tts-1',
          number: 1,
          answer: 'LITOSFER',
          direction: 'across',
          row: 7,
          col: 5,
          clue: 'Lapisan batuan paling luar pembentuk kerak dan mantel atas Bumi.',
          explanation: 'Litosfer berasal dari kata lithos (batuan) dan sphaira (lapisan), menyusun bagian padat terluar Bumi.',
        },
        {
          id: 'lit-tts-2',
          number: 2,
          answer: 'TEKTONIK',
          direction: 'down',
          row: 1,
          col: 6,
          clue: 'Tenaga endogen berupa pergerakan lempeng pembentuk lipatan dan patahan.',
          explanation: 'Pergerakan lempeng tektonik (konvergen, divergen, transform) menjadi pemicu utama pegunungan dan gempa.',
        },
        {
          id: 'lit-tts-3',
          number: 3,
          answer: 'SEDIMEN',
          direction: 'down',
          row: 7,
          col: 9,
          clue: 'Jenis batuan yang terbentuk dari endapan hasil pelapukan dan litifikasi.',
          explanation: 'Batuan sedimen tersusun berlapis dari kompaksi dan sementasi pasir, lumpur, atau sisa organisme.',
        },
        {
          id: 'lit-tts-4',
          number: 4,
          answer: 'KALDERA',
          direction: 'down',
          row: 3,
          col: 11,
          clue: 'Kawah besar menyerupai kuali akibat letusan gunung api dahsyat (contoh: Toba/Bromo).',
          explanation: 'Kaldera terbentuk ketika dapur magma kosong setelah erupsi besar sehingga puncak gunung ambles ke dalam.',
        },
        {
          id: 'lit-tts-5',
          number: 5,
          answer: 'LAKOLIT',
          direction: 'across',
          row: 1,
          col: 0,
          clue: 'Intrusi magma di antara lapisan batuan yang melengkung ke atas seperti kubah.',
          explanation: 'Lakolit mendorong lapisan batuan sedimen di atasnya naik menyerupai kubah cembung.',
        },
        {
          id: 'lit-tts-6',
          number: 6,
          answer: 'VULKAN',
          direction: 'across',
          row: 3,
          col: 3,
          clue: 'Istilah gunung api atau peristiwa keluarnya magma ke permukaan Bumi.',
          explanation: 'Aktivitas vulkanik menghasilkan erupsi efusif (lava cair) maupun eksplosif (piroklastik).',
        },
        {
          id: 'lit-tts-7',
          number: 7,
          answer: 'SEISME',
          direction: 'across',
          row: 11,
          col: 5,
          clue: 'Getaran pada permukaan Bumi akibat pelepasan energi dari dalam kerak.',
          explanation: 'Gelombang seismik terbagi atas gelombang primer (P), sekunder (S), dan gelombang permukaan.',
        },
        {
          id: 'lit-tts-8',
          number: 8,
          answer: 'BASALT',
          direction: 'across',
          row: 4,
          col: 10,
          clue: 'Batuan beku ekstrusif berwarna gelap penyusun utama kerak samudra (Sima).',
          explanation: 'Basalt kaya silikat dan magnesium (mafik) sehingga bermassa jenis lebih tinggi daripada granit benua.',
        },
        {
          id: 'lit-tts-9',
          number: 9,
          answer: 'MANTEL',
          direction: 'across',
          row: 13,
          col: 7,
          clue: 'Lapisan Bumi di bawah kerak yang kaya silikat-magnesium tempat arus konveksi.',
          explanation: 'Arus konveksi panas di dalam mantel menjadi penggerak utama lempeng-lempeng litosfer di atasnya.',
        },
        {
          id: 'lit-tts-10',
          number: 10,
          answer: 'MAGMA',
          direction: 'down',
          row: 0,
          col: 1,
          clue: 'Batuan pijar cair bersuhu sangat tinggi di dalam dapur bawah permukaan Bumi.',
          explanation: 'Setelah keluar ke permukaan Bumi melalui erupsi, magma disebut lava.',
        },
      ],
    },
  },

  // ============================================================
  // ATMOSFER (6 GAME)
  // ============================================================
  {
    id: 'atm-sequence',
    sphere: 'atmosfer',
    mechanic: 'drag_match',
    title: 'Drag & Drop: Lapisan Atmosfer & Garis Kármán',
    shortTitle: 'Drag & Drop Atmosfer',
    subtitle: 'Seret nama lapisan udara ke keterangan ketinggian & fenomena yang tepat.',
    description:
      'Adaptasi format Permainan Pencocokan: pasangkan 10 konsep utama lapisan atmosfer, ozonosfer, tropopause, lapse rate, dan Garis Kármán dalam 2 halaman.',
    instruction:
      'Seret kartu kata kunci (atau ketuk kartu lalu ketuk slot kosong) ke samping definisi yang tepat, lalu klik Kirim Jawaban.',
    estimatedMinutes: 5,
    difficulty: 'Dasar',
    questionCount: 10,
    accentColor: '#0B6FA4',
    dragMatchPairs: [
      {
        id: 'atm-dm-1',
        keyword: 'Troposfer',
        definition: 'Lapisan terbawah (0–12/18 km) tempat seluruh fenomena cuaca, awan, dan hujan terjadi.',
        explanation: 'Troposfer memuat sekitar 80% massa udara atmosfer dan hampir seluruh uap air Bumi.',
      },
      {
        id: 'atm-dm-2',
        keyword: 'Stratosfer',
        definition: 'Lapisan udara stabil (18–50 km) tempat pesawat jet terbang aman dan suhu meningkat ke atas.',
        explanation: 'Udara stratosfer minim turbulensi sehingga ideal untuk jalur penerbangan jarak jauh.',
      },
      {
        id: 'atm-dm-3',
        keyword: 'Ozonosfer',
        definition: 'Zona konsentrasi ozon (O₃) di ketinggian 20–35 km penyerap radiasi ultraviolet berbahaya.',
        explanation: 'Lapisan ozon melindungi makhluk hidup di permukaan Bumi dari paparan sinar UV-B dan UV-C.',
      },
      {
        id: 'atm-dm-4',
        keyword: 'Mesosfer',
        definition: 'Lapisan terdingin atmosfer (50–85 km) yang membakar sebagian besar meteor yang jatuh.',
        explanation: 'Gesekan udara di mesosfer berfungsi sebagai perisai alami Bumi dari hantaman meteoroid.',
      },
      {
        id: 'atm-dm-5',
        keyword: 'Termosfer',
        definition: 'Lapisan bersuhu sangat tinggi (85–600 km) tempat terjadinya fenomena cahaya aurora.',
        explanation: 'Gas tipis di termosfer menyerap radiasi matahari berenergi tinggi sehingga suhunya melonjak drastis.',
      },
      {
        id: 'atm-dm-6',
        keyword: 'Ionosfer',
        definition: 'Bagian atmosfer terionisasi yang mampu memantulkan gelombang radio jarak jauh.',
        explanation: 'Ion-ion bebas hasil radiasi surya memungkinkan komunikasi radio AM menjangkau belahan Bumi lain.',
      },
      {
        id: 'atm-dm-7',
        keyword: 'Eksosfer',
        definition: 'Lapisan atmosfer terluar (>600 km) tempat molekul gas tipis berangsur lepas ke angkasa.',
        explanation: 'Eksosfer menjadi wilayah transisi antara atmosfer Bumi dan ruang antarplanet tempat satelit mengorbit.',
      },
      {
        id: 'atm-dm-8',
        keyword: 'Garis Kármán',
        definition: 'Batas konvensi internasional (~100 km) pemisah wilayah udara penerbangan dan luar angkasa.',
        explanation: 'Di atas 100 km, udara terlalu tipis sehingga sayap pesawat tidak dapat menghasilkan gaya angkat.',
      },
      {
        id: 'atm-dm-9',
        keyword: 'Tropopause',
        definition: 'Lapisan batas stabil antara troposfer dan stratosfer tempat penurunan suhu berhenti sementara.',
        explanation: 'Puncak awan badai Cumulonimbus biasanya melebar rata ketika tertahan di lapisan tropopause.',
      },
      {
        id: 'atm-dm-10',
        keyword: 'Lapse Rate',
        definition: 'Laju penurunan suhu udara rata-rata sekitar 0,6°C setiap kenaikan ketinggian 100 meter.',
        explanation: 'Rumus gradien termometrik ini digunakan untuk memperkirakan suhu udara di dataran tinggi dan puncak gunung.',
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
    mechanic: 'crossword',
    title: 'TTS Atmosfer Kelas X',
    shortTitle: 'TTS Atmosfer',
    subtitle: 'Teka-teki silang 10 istilah lapisan udara, gas utama, angin monsun, dan isobar.',
    description:
      'Adaptasi format TTS Atmosfer Kelas X: pilih kotak bernomor di grid silang, baca petunjuknya, lalu lengkapi hurufnya dengan keyboard fisik maupun virtual.',
    instruction:
      'Klik salah satu kata bernomor pada grid untuk fokus mengetik huruf. Huruf persimpangan terisi otomatis. Selesaikan semua 10 kata lalu kirim jawaban!',
    estimatedMinutes: 6,
    difficulty: 'Menengah',
    questionCount: 10,
    accentColor: '#0B6FA4',
    crossword: {
      rows: 13,
      cols: 20,
      timeLimitSec: 900,
      entries: [
        {
          id: 'atm-tts-1',
          number: 1,
          answer: 'STRATOSFER',
          direction: 'across',
          row: 5,
          col: 5,
          clue: 'Lapisan atmosfer tempat pesawat jet terbang stabil dan terdapat lapisan ozon.',
          explanation: 'Stratosfer berada di ketinggian ±18–50 km dengan suhu meningkat akibat penyerapan UV oleh ozon.',
        },
        {
          id: 'atm-tts-2',
          number: 2,
          answer: 'TROPOSFER',
          direction: 'down',
          row: 0,
          col: 5,
          clue: 'Lapisan atmosfer paling bawah tempat terjadinya hujan, angin, dan awan.',
          explanation: 'Hampir seluruh massa uap air dan peristiwa cuaca sehari-hari berlangsung di troposfer.',
        },
        {
          id: 'atm-tts-3',
          number: 3,
          answer: 'TERMOSFER',
          direction: 'down',
          row: 3,
          col: 7,
          clue: 'Lapisan bersuhu tinggi tempat aurora dan pemantulan gelombang radio ionosfer.',
          explanation: 'Termosfer menyerap radiasi matahari gelombang pendek dan menjadi tempat munculnya aurora kutub.',
        },
        {
          id: 'atm-tts-4',
          number: 4,
          answer: 'NITROGEN',
          direction: 'down',
          row: 3,
          col: 9,
          clue: 'Gas dengan kandungan terbanyak (~78%) dalam komposisi udara kering atmosfer.',
          explanation: 'Nitrogen (N₂) menyusun sekitar 78% volume atmosfer kering, jauh di atas oksigen (~21%).',
        },
        {
          id: 'atm-tts-5',
          number: 5,
          answer: 'MESOSFER',
          direction: 'down',
          row: 3,
          col: 11,
          clue: 'Lapisan pelindung Bumi tempat meteor terbakar habis sebelum jatuh ke permukaan.',
          explanation: 'Mesosfer berada di ketinggian 50–85 km dan memiliki suhu puncak sangat dingin.',
        },
        {
          id: 'atm-tts-6',
          number: 6,
          answer: 'EKSOSFER',
          direction: 'down',
          row: 5,
          col: 13,
          clue: 'Lapisan atmosfer terluar yang berbatasan langsung dengan ruang angkasa.',
          explanation: 'Di eksosfer (>600 km), molekul gas sangat jarang sehingga dapat terlepas ke ruang hampa.',
        },
        {
          id: 'atm-tts-7',
          number: 7,
          answer: 'OKSIGEN',
          direction: 'across',
          row: 8,
          col: 13,
          clue: 'Gas penyusun sekitar 21% atmosfer yang esensial bagi pernapasan makhluk hidup.',
          explanation: 'Oksigen (O₂) juga berperan dalam pembentukan ozon (O₃) di stratosfer.',
        },
        {
          id: 'atm-tts-8',
          number: 8,
          answer: 'MONSUN',
          direction: 'across',
          row: 3,
          col: 11,
          clue: 'Angin periodik berganti arah tiap 6 bulan penentu musim hujan & kemarau Indonesia.',
          explanation: 'Monsun Barat membawa musim hujan (Oktober–April), sedangkan Monsun Timur membawa musim kemarau.',
        },
        {
          id: 'atm-tts-9',
          number: 9,
          answer: 'ISOBAR',
          direction: 'across',
          row: 1,
          col: 0,
          clue: 'Garis pada peta cuaca yang menghubungkan tempat-tempat bertekanan udara sama.',
          explanation: 'Kerapatan garis isobar menunjukkan kuat lemahnya gradien tekanan dan kecepatan angin.',
        },
        {
          id: 'atm-tts-10',
          number: 10,
          answer: 'OZON',
          direction: 'down',
          row: 5,
          col: 19,
          clue: 'Molekul O₃ di stratosfer yang menyerap radiasi ultraviolet (UV-B) berbahaya.',
          explanation: 'Penipisan lapisan ozon meningkatkan risiko paparan sinar UV berlebih di permukaan Bumi.',
        },
      ],
    },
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
    mechanic: 'gameshow_visual',
    title: 'Kuis Gameshow Bergambar: Atmosfer Kelas X',
    shortTitle: 'Gameshow Atmosfer',
    subtitle: 'Identifikasi foto nyata & diagram cuaca memakai 3 lifeline: 50:50, Skor ×2, +15 Detik.',
    description:
      'Adaptasi format Kuis Gameshow: amati gambar lapisan atmosfer, awan, hujan orografis, barometer, ENSO, dan iklim Köppen lalu tentukan jawabannya sebelum waktu habis!',
    instruction:
      'Perhatikan gambar di layar, pilih opsi A–D dalam 40 detik, dan manfaatkan 3 lifeline sekali pakai untuk memaksimalkan poin.',
    estimatedMinutes: 5,
    difficulty: 'Menengah',
    questionCount: 10,
    accentColor: '#0B6FA4',
    timePerQuestionSec: 40,
    visualQuestions: [
      {
        id: 'atm-gs-1',
        prompt: 'Amati foto fenomena cuaca di permukaan Bumi ini. Pada lapisan atmosfer manakah hujan, angin, dan badai berlangsung?',
        imageUrl: '/assets/real/atmosfer-troposfer.webp',
        imageAlt: 'Foto lapisan udara bawah dengan awan dan fenomena cuaca',
        imageCaption: 'Citra atmosfer bawah tempat aktivitas cuaca',
        options: ['Troposfer', 'Stratosfer', 'Mesosfer', 'Eksosfer'],
        correctIndex: 0,
        timeLimitSec: 40,
        explanation: 'Troposfer (0–12/18 km) memuat sekitar 80% massa udara dan hampir seluruh uap air tempat fenomena cuaca terjadi.',
      },
      {
        id: 'atm-gs-2',
        prompt: 'Citra dari ketinggian tinggi ini menunjukkan udara stabil tanpa badai hujan. Lapisan apakah yang juga menyimpan ozon penyerap sinar UV?',
        imageUrl: '/assets/real/atmosfer-stratosfer.webp',
        imageAlt: 'Foto lapisan stratosfer di atas awan',
        imageCaption: 'Lapisan udara stabil di atas puncak awan hujan',
        options: ['Stratosfer', 'Troposfer', 'Termosfer', 'Eksosfer'],
        correctIndex: 0,
        timeLimitSec: 40,
        explanation: 'Stratosfer (18–50 km) memiliki udara stabil ideal bagi pesawat jet serta lapisan ozon (O₃) penyerap radiasi UV berbahaya.',
      },
      {
        id: 'atm-gs-3',
        prompt: 'Foto jejak cahaya ini terjadi ketika batuan luar angkasa bergesekan hebat dengan udara dingin. Lapisan pelindung Bumi ini adalah...',
        imageUrl: '/assets/real/atmosfer-mesosfer.webp',
        imageAlt: 'Foto jejak meteor di langit gelap lapisan mesosfer',
        imageCaption: 'Fenomena terbakarnya meteoroid sebelum jatuh ke tanah',
        options: ['Mesosfer', 'Troposfer', 'Stratosfer', 'Eksosfer'],
        correctIndex: 0,
        timeLimitSec: 40,
        explanation: 'Mesosfer (50–85 km) adalah lapisan terdingin atmosfer yang membakar habis sebagian besar meteor akibat gesekan udara.',
      },
      {
        id: 'atm-gs-4',
        prompt: 'Cahaya indah berwarna hijau-ungu pada foto ini muncul akibat interaksi partikel surya dengan gas terionisasi di lapisan...',
        imageUrl: '/assets/real/atmosfer-termosfer-aurora.webp',
        imageAlt: 'Foto aurora bercahaya di langit malam',
        imageCaption: 'Fenomena aurora di dekat lintang kutub',
        options: ['Termosfer / Ionosfer', 'Troposfer', 'Stratosfer', 'Mesosfer'],
        correctIndex: 0,
        timeLimitSec: 40,
        explanation: 'Aurora terjadi di lapisan termosfer/ionosfer (85–600 km) saat partikel angin matahari bertumbukan dengan atom gas atmosfer.',
      },
      {
        id: 'atm-gs-5',
        prompt: 'Foto lengkungan Bumi berbatasan dengan ruang angkasa tempat satelit mengorbit ini menampilkan lapisan atmosfer terluar, yaitu...',
        imageUrl: '/assets/real/atmosfer-eksosfer.webp',
        imageAlt: 'Foto batas luar atmosfer bumi dan luar angkasa',
        imageCaption: 'Transisi menuju ruang antarplanet (>600 km)',
        options: ['Eksosfer', 'Troposfer', 'Mesosfer', 'Stratosfer'],
        correctIndex: 0,
        timeLimitSec: 40,
        explanation: 'Eksosfer adalah lapisan paling luar atmosfer tempat molekul gas sangat tipis dan berangsur lepas ke ruang angkasa.',
      },
      {
        id: 'atm-gs-6',
        prompt: 'Amati foto formasi awan tinggi dan menjulang tebal ini. Jenis awan pembawa hujan lebat dan petir ini disebut...',
        imageUrl: '/assets/real/atmosfer-awan.webp',
        imageAlt: 'Foto formasi awan di langit',
        imageCaption: 'Observasi bentuk dan pertumbuhan vertikal awan',
        options: ['Cumulonimbus', 'Sirus tipis', 'Stratus datar', 'Sirostratus'],
        correctIndex: 0,
        timeLimitSec: 40,
        explanation: 'Cumulonimbus tumbuh vertikal tinggi hingga tropopause dan kerap memicu hujan deras, angin kencang, serta petir.',
      },
      {
        id: 'atm-gs-7',
        prompt: 'Perhatikan diagram gerakan udara lembap yang dipaksa naik lereng pegunungan lalu turun kering. Jenis hujan pada sisi angin datang adalah...',
        visualDiagram: 'atmosfer_hujan_orografis',
        imageAlt: 'Diagram hujan di lereng pegunungan',
        imageCaption: 'Skema naiknya udara lembap melewati pegunungan',
        options: ['Hujan orografis', 'Hujan zenital', 'Hujan frontal', 'Hujan asam'],
        correctIndex: 0,
        timeLimitSec: 40,
        explanation: 'Hujan orografis terjadi saat massa udara lembap naik lereng gunung, mendingin, lalu mengembun; di sisi balik turun sebagai angin fohn kering.',
      },
      {
        id: 'atm-gs-8',
        prompt: 'Perhatikan ilustrasi alat pengukur tekanan udara dalam satuan hPa/mbar berikut. Nama alat meteorologi ini adalah...',
        visualDiagram: 'atmosfer_barometer',
        imageAlt: 'Diagram alat pengukur tekanan udara',
        imageCaption: 'Pembacaan tekanan normal permukaan laut ±1013 hPa',
        options: ['Barometer', 'Anemometer', 'Higrometer', 'Ombrometer'],
        correctIndex: 0,
        timeLimitSec: 40,
        explanation: 'Barometer digunakan untuk mengukur tekanan udara; anemometer untuk kecepatan angin, higrometer kelembapan, dan ombrometer curah hujan.',
      },
      {
        id: 'atm-gs-9',
        prompt: 'Lihat diagram pergeseran air hangat menuju Pasifik timur yang menurunkan hujan di Indonesia. Fenomena iklim global ini adalah...',
        visualDiagram: 'atmosfer_enso',
        imageAlt: 'Diagram sirkulasi Samudra Pasifik saat El Nino',
        imageCaption: 'Skema perpindahan pusat konveksi menjauhi Indonesia',
        options: ['El Niño', 'La Niña', 'Angin Monsun Barat', 'Hujan Konvektif'],
        correctIndex: 0,
        timeLimitSec: 40,
        explanation: 'Saat El Niño kuat, suhu muka laut Pasifik timur menghangat sehingga pembentukan awan hujan bergeser menjauhi wilayah Indonesia.',
      },
      {
        id: 'atm-gs-10',
        prompt: 'Amati grafik suhu rata-rata (>18°C) dan curah hujan tinggi sepanjang tahun di bawah ini. Dalam klasifikasi Köppen, tipe iklim Indonesia ini adalah...',
        visualDiagram: 'atmosfer_koppen',
        imageAlt: 'Grafik iklim tropis basah sepanjang tahun',
        imageCaption: 'Rata-rata suhu >18°C & tidak ada bulan kering ekstrem',
        options: ['Af (Hutan hujan tropis)', 'BWh (Gurun panas)', 'Cfa (Subtropis lembap)', 'ET (Tundra kutub)'],
        correctIndex: 0,
        timeLimitSec: 40,
        explanation: 'Kode Af berarti iklim tropis basah (A) dengan curah hujan lembap merata sepanjang tahun (f), khas mayoritas wilayah Indonesia.',
      },
    ],
  },

  // ============================================================
  // HIDROSFER (6 GAME)
  // ============================================================
  {
    id: 'hid-sequence',
    sphere: 'hidrosfer',
    mechanic: 'drag_match',
    title: 'Drag & Drop: Siklus Hidrologi & Perairan',
    shortTitle: 'Drag & Drop Hidrosfer',
    subtitle: 'Seret istilah proses siklus air ke definisi yang tepat (2 halaman).',
    description:
      'Adaptasi format Permainan Pencocokan: cocokkan 10 tahapan utama perjalanan air dari laut, atmosfer, tumbuhan, tanah, hingga kembali ke samudra.',
    instruction:
      'Seret kartu kata kunci (atau ketuk kartu lalu ketuk slot kosong) ke samping definisi yang tepat, lalu klik Kirim Jawaban.',
    estimatedMinutes: 5,
    difficulty: 'Dasar',
    questionCount: 10,
    accentColor: '#0D7A6F',
    dragMatchPairs: [
      {
        id: 'hid-dm-1',
        keyword: 'Evaporasi',
        definition: 'Perubahan air cair dari laut, sungai, atau danau menjadi uap air akibat panas matahari.',
        explanation: 'Evaporasi menjadi pintu masuk utama uap air dari tubuh air terbuka menuju atmosfer.',
      },
      {
        id: 'hid-dm-2',
        keyword: 'Transpirasi',
        definition: 'Pelepasan uap air ke udara dari jaringan daun tumbuhan melalui stomata.',
        explanation: 'Hutan tropis menyumbang kelembapan udara signifikan lewat proses transpirasi.',
      },
      {
        id: 'hid-dm-3',
        keyword: 'Evapotranspirasi',
        definition: 'Gabungan total penguapan dari permukaan tanah/air sekaligus dari vegetasi.',
        explanation: 'Istilah ini dipakai ahli hidrologi untuk menghitung kehilangan air total di suatu DAS.',
      },
      {
        id: 'hid-dm-4',
        keyword: 'Kondensasi',
        definition: 'Perubahan wujud uap air menjadi titik-titik air atau kristal es pembentuk awan.',
        explanation: 'Terjadi ketika uap air naik dan suhunya turun mencapai titik embun di troposfer.',
      },
      {
        id: 'hid-dm-5',
        keyword: 'Adveksi',
        definition: 'Pergerakan awan dan uap air secara mendatar oleh tiupan angin dari laut ke daratan.',
        explanation: 'Adveksi memungkinkan hujan turun di wilayah daratan yang jauh dari garis pantai.',
      },
      {
        id: 'hid-dm-6',
        keyword: 'Presipitasi',
        definition: 'Jatuhnya air atau es dari awan ke permukaan Bumi dalam bentuk hujan atau salju.',
        explanation: 'Presipitasi mengembalikan cadangan air dari atmosfer ke daratan dan samudra.',
      },
      {
        id: 'hid-dm-7',
        keyword: 'Intersepsi',
        definition: 'Tertahannya sebagian air hujan sementara di tajuk daun dan ranting sebelum jatuh ke tanah.',
        explanation: 'Intersepsi meredam energi kinetik tetesan hujan sehingga mengurangi erosi tanah.',
      },
      {
        id: 'hid-dm-8',
        keyword: 'Infiltrasi',
        definition: 'Meresapnya air hujan dari permukaan tanah masuk melalui pori-pori lapisan topsoil.',
        explanation: 'Lahan bervegetasi dan lubang biopori mempercepat laju infiltrasi serta menekan risiko banjir.',
      },
      {
        id: 'hid-dm-9',
        keyword: 'Perkolasi',
        definition: 'Bergeraknya air meresap jauh lebih dalam menembus zona tanah hingga mengisi akuifer.',
        explanation: 'Perkolasi memasok cadangan air tanah bebas maupun air tanah dalam (artesis).',
      },
      {
        id: 'hid-dm-10',
        keyword: 'Limpasan Permukaan',
        definition: 'Aliran air di permukaan tanah melalui parit dan sungai menuju muara serta laut.',
        explanation: 'Limpasan permukaan (runoff) yang berlebihan saat tutupan hutan rusak memicu banjir bandang.',
      },
    ],
  },
  {
    id: 'hid-pinpoint',
    sphere: 'hidrosfer',
    mechanic: 'diagram_drag_pin',
    title: 'Diagram Berlabel: Siklus Hidrologi & Zona Air',
    shortTitle: 'Diagram Berlabel Air',
    subtitle: 'Seret pin warna kartu keterangan menuju soket lokasi tepat pada 2 diagram!',
    description:
      'Adaptasi format Diagram Berlabel: pasang 5 pin berwarna pada diagram Siklus Air Permukaan (Ronde 1) dan 5 pin pada penampang Akuifer & Dasar Laut (Ronde 2).',
    instruction:
      'Seret pin bundar berwarna pada kartu keterangan (atau ketuk kartu lalu ketuk soket bernomor) ke posisi yang tepat pada diagram, lalu kirim jawaban tiap ronde.',
    estimatedMinutes: 5,
    difficulty: 'Menengah',
    questionCount: 10,
    accentColor: '#0D7A6F',
    diagramDragRounds: [
      {
        id: 'hid-ddp-r1',
        title: 'Ronde 1: Siklus Air Permukaan & Atmosfer',
        subtitle: 'Tentukan titik Evaporasi, Transpirasi, Kondensasi, Adveksi, dan Presipitasi.',
        diagramKind: 'hydro_cycle_surface',
        items: [
          {
            id: 'hid-ddp-evap',
            color: '#0284C7',
            label: 'Evaporasi',
            clue: 'Perubahan air laut cair menjadi uap gas akibat penyinaran matahari.',
            xPercent: 77,
            yPercent: 64,
            explanation: 'Evaporasi terjadi di permukaan laut terbuka saat panas matahari menguapkan molekul air.',
          },
          {
            id: 'hid-ddp-trans',
            color: '#16A34A',
            label: 'Transpirasi',
            clue: 'Pelepasan uap air ke atmosfer dari daun vegetasi hutan daratan.',
            xPercent: 22,
            yPercent: 56,
            explanation: 'Vegetasi hutan melepaskan uap air melalui stomata pada permukaan daun.',
          },
          {
            id: 'hid-ddp-kond',
            color: '#7C3AED',
            label: 'Kondensasi',
            clue: 'Uap air mendingin di ketinggian lalu mengembun membentuk awan.',
            xPercent: 68,
            yPercent: 22,
            explanation: 'Di atas permukaan laut/darat, uap air mencapai titik embun dan membentuk gugusan awan.',
          },
          {
            id: 'hid-ddp-adv',
            color: '#EA580C',
            label: 'Adveksi',
            clue: 'Pergerakan awan secara horizontal ditiup angin menuju daratan.',
            xPercent: 48,
            yPercent: 21,
            explanation: 'Angin mendorong uap air dan awan secara mendatar dari atas laut menuju pegunungan.',
          },
          {
            id: 'hid-ddp-pres',
            color: '#DC2626',
            label: 'Presipitasi',
            clue: 'Jatuhnya tetes hujan atau es dari awan jenuh akibat gravitasi.',
            xPercent: 26,
            yPercent: 32,
            explanation: 'Saat butiran awan terlalu berat, air jatuh kembali ke daratan sebagai hujan (presipitasi).',
          },
        ],
      },
      {
        id: 'hid-ddp-r2',
        title: 'Ronde 2: Limpasan, Akuifer & Zona Laut',
        subtitle: 'Tentukan titik Limpasan Permukaan, Infiltrasi, Akuifer Freatik, Zona Neritik, dan Palung Abisal.',
        diagramKind: 'hydro_aquifer_ocean',
        items: [
          {
            id: 'hid-ddp-runoff',
            color: '#7C3AED',
            label: 'Limpasan Permukaan',
            clue: 'Aliran air di permukaan daratan menuju sungai & laut (rawan banjir bila hutan gundul).',
            xPercent: 29,
            yPercent: 29,
            explanation: 'Runoff mengalir menuruni lereng menuju sungai dan berpotensi memicu banjir saat resapan rendah.',
          },
          {
            id: 'hid-ddp-inf',
            color: '#16A34A',
            label: 'Infiltrasi',
            clue: 'Meresapnya air hujan melalui pori-pori lapisan tanah atas (topsoil).',
            xPercent: 16,
            yPercent: 27,
            explanation: 'Infiltrasi mengurangi banjir permukaan sekaligus mengisi cadangan air tanah.',
          },
          {
            id: 'hid-ddp-freatik',
            color: '#0284C7',
            label: 'Akuifer Freatik',
            clue: 'Lapisan air tanah bebas di atas batuan kedap sumber sumur gali warga.',
            xPercent: 18,
            yPercent: 45,
            explanation: 'Akuifer freatik terisi ulang langsung oleh air hujan dan rentan pencemaran permukaan.',
          },
          {
            id: 'hid-ddp-neritik',
            color: '#EA580C',
            label: 'Zona Neritik',
            clue: 'Zona laut dangkal (0–200 m) ditembus cahaya matahari dan kaya terumbu karang.',
            xPercent: 56,
            yPercent: 46,
            explanation: 'Paparan benua dangkal ini adalah ekosistem laut paling produktif secara hayati.',
          },
          {
            id: 'hid-ddp-palung',
            color: '#DC2626',
            label: 'Palung Abisal',
            clue: 'Dasar laut sangat dalam (>2.000–6.000 m), gelap gulita, dan bertekanan tinggi.',
            xPercent: 86,
            yPercent: 82,
            explanation: 'Zona abisal/hadal di dasar samudra terbentuk di area laut dalam hingga palung subduksi.',
          },
        ],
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
    mechanic: 'lives_visual_quiz',
    title: 'Kuis Visual 2 Nyawa: Hidrosfer & Pola Aliran',
    shortTitle: 'Kuis Visual Hidrosfer',
    subtitle: 'Tantangan 10 soal bergambar dengan 2 nyawa, timer 5 menit, dan navigasi bebas.',
    description:
      'Adaptasi format Kuis Hidrosfer: amati foto nyata & diagram pola aliran sungai, profil DAS, jenis siklus air, dan morfologi laut sebelum nyawa habis!',
    instruction:
      'Kamu memiliki 2 nyawa ❤️❤️ dan total waktu 5 menit. Gunakan tombol < > untuk berpindah soal dan selesaikan semua 10 soal.',
    estimatedMinutes: 5,
    difficulty: 'Menengah',
    questionCount: 10,
    accentColor: '#0D7A6F',
    timePerQuestionSec: 300,
    livesCount: 2,
    visualQuestions: [
      {
        id: 'hid-lv-1',
        prompt: 'Lapisan air yang terdapat di permukaan Bumi dalam wujud cair, padat, dan gas seperti pada foto siklus ini disebut...',
        imageUrl: '/assets/real/hidrosfer-siklus-air.webp',
        imageAlt: 'Foto siklus air dan perairan Bumi',
        imageCaption: 'Siklus perairan global padat, cair, dan gas',
        options: ['Hidrosfer', 'Pedosfer', 'Stratosfer', 'Litosfer'],
        correctIndex: 0,
        explanation: 'Hidrosfer mencakup seluruh air di Bumi — laut, sungai, danau, air tanah, gletser, hingga uap air.',
      },
      {
        id: 'hid-lv-2',
        prompt: 'Amati diagram pola aliran sungai menyerupai cabang pohon pada wilayah batuan seragam ini. Pola apakah ini?',
        visualDiagram: 'hidro_pola_dendritik',
        imageAlt: 'Diagram pola aliran sungai seperti ranting pohon',
        imageCaption: 'Skema percabangan sungai di batuan homogen',
        options: ['Dendritik', 'Radial sentrifugal', 'Trellis', 'Rektangular'],
        correctIndex: 0,
        explanation: 'Pola dendritik berkembang di dataran luas dengan jenis batuan seragam dan kemiringan lereng landai.',
      },
      {
        id: 'hid-lv-3',
        prompt: 'Lihat diagram aliran sungai yang menyebar menjauhi satu puncak gunung ke segala arah berikut. Nama pola ini adalah...',
        visualDiagram: 'hidro_pola_radial',
        imageAlt: 'Diagram pola aliran sungai menyebar dari puncak gunung',
        imageCaption: 'Skema aliran air menuruni kerucut gunung api',
        options: ['Radial sentrifugal', 'Dendritik', 'Trellis', 'Anular'],
        correctIndex: 0,
        explanation: 'Pola radial sentrifugal khas pada kerucut gunung api atau kubah tempat sungai mengalir keluar dari pusat.',
      },
      {
        id: 'hid-lv-4',
        prompt: 'Perhatikan pola sungai sejajar dengan anak sungai bermuara hampir tegak lurus pada lembah lipatan berikut. Pola ini adalah...',
        visualDiagram: 'hidro_pola_trellis',
        imageAlt: 'Diagram pola aliran sungai trellis pada lipatan',
        imageCaption: 'Skema sungai di zona lipatan pegunungan',
        options: ['Trellis', 'Dendritik', 'Radial sentrifugal', 'Pararel bebas'],
        correctIndex: 0,
        explanation: 'Pola trellis umum dijumpai di wilayah pegunungan lipatan dengan struktur batuan keras dan lunak berselang-seling.',
      },
      {
        id: 'hid-lv-5',
        prompt: 'Amati diagram penampang memanjang sungai dari hulu ke hilir. Ciri utama bagian hilir yang ditandai huruf C adalah...',
        visualDiagram: 'hidro_profil_sungai',
        imageAlt: 'Diagram profil sungai hulu tengah hilir',
        imageCaption: 'Bagian A (hulu), B (tengah), dan C (hilir)',
        options: [
          'Arus lambat, dasar U lebar, meander, dan banyak pengendapan',
          'Dasar berbentuk V curam dengan banyak air terjun tinggi',
          'Erosi vertikal sangat kuat tanpa pengendapan sedimen',
          'Aliran selalu membeku menjadi gletser di dataran rendah',
        ],
        correctIndex: 0,
        explanation: 'Di hilir (C), kemiringan landai membuat arus melambat, terjadi pengendapan besar, dasar sungai melebar, dan terbentuk meander.',
      },
      {
        id: 'hid-lv-6',
        prompt: 'Lihat foto berkeloknya sungai di dataran rendah ini. Bentang alam kelokan tajam di daerah aliran sungai disebut...',
        imageUrl: '/assets/real/hidrosfer-das-sungai.webp',
        imageAlt: 'Foto aliran sungai berkelok di DAS',
        imageCaption: 'Aliran sungai bagian tengah–hilir',
        options: ['Meander', 'Palung laut', 'Gletser', 'Kaldera'],
        correctIndex: 0,
        explanation: 'Meander terbentuk akibat erosi menyamping di tebing luar kelokan dan pengendapan sedimen di tebing dalam.',
      },
      {
        id: 'hid-lv-7',
        prompt: 'Perhatikan diagram perpindahan awan secara mendatar dari laut lalu turun hujan di daratan tanpa es/gletser. Siklus ini disebut...',
        visualDiagram: 'hidro_siklus_jenis',
        imageAlt: 'Diagram jenis siklus hidrologi sedang',
        imageCaption: 'Evaporasi → Kondensasi → Adveksi → Hujan di darat → Sungai',
        options: ['Siklus sedang', 'Siklus pendek', 'Siklus panjang', 'Siklus vulkanik'],
        correctIndex: 0,
        explanation: 'Siklus sedang membawa uap air dari laut ke daratan via adveksi, turun sebagai hujan, lalu mengalir kembali lewat sungai ke laut.',
      },
      {
        id: 'hid-lv-8',
        prompt: 'Foto sungai dan rongga bawah tanah di wilayah batu kapur ini menunjukkan cadangan air tanah yang tersimpan di dalam...',
        imageUrl: '/assets/real/hidrosfer-akuifer-karst.webp',
        imageAlt: 'Foto gua dan akuifer karst bawah tanah',
        imageCaption: 'Cadangan air di batuan berpori dan rekahan karst',
        options: ['Akuifer', 'Ozonosfer', 'Tropopause', 'Asthenosfer'],
        correctIndex: 0,
        explanation: 'Akuifer adalah formasi batuan berpori atau berongga yang dapat menyimpan serta meloloskan air tanah.',
      },
      {
        id: 'hid-lv-9',
        prompt: 'Amati foto ekosistem terumbu karang yang kaya cahaya matahari ini. Di zona kedalaman laut manakah ia tumbuh subur?',
        imageUrl: '/assets/real/hidrosfer-neritik-terumbu.webp',
        imageAlt: 'Foto terumbu karang laut dangkal jernih',
        imageCaption: 'Ekosistem perairan dangkal (0–200 m)',
        options: ['Zona Neritik', 'Zona Abisal', 'Zona Batial', 'Zona Hadal'],
        correctIndex: 0,
        explanation: 'Zona neritik (0–200 m) ditembus cahaya matahari sehingga ideal bagi fotosintesis zooxanthellae pada terumbu karang.',
      },
      {
        id: 'hid-lv-10',
        prompt: 'Perhatikan foto dasar laut sangat dalam serta diagram morfologi ini. Cekungan sempit dan paling dalam hasil subduksi lempeng disebut...',
        visualDiagram: 'hidro_morfologi_laut',
        imageAlt: 'Diagram morfologi dasar samudra',
        imageCaption: 'Cekungan terdalam di dasar samudra (>6.000 m)',
        options: ['Palung laut (trench)', 'Paparan benua', 'Guyot', 'Atol'],
        correctIndex: 0,
        explanation: 'Palung laut (misal Palung Jawa dan Palung Mariana) terbentuk di zona penunjaman lempeng samudra.',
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
    mechanic: 'crossword',
    title: 'TTS Hidrosfer Kelas X',
    shortTitle: 'TTS Hidrosfer',
    subtitle: 'Teka-teki silang 10 istilah siklus air, akuifer, muara, dan dasar samudra.',
    description:
      'Adaptasi format Teka-Teki Silang: lengkapi 10 kata kunci Hidrosfer saling silang dari proses penguapan, infiltrasi, zona neritik, hingga palung laut.',
    instruction:
      'Klik nomor kata pada papan silang untuk fokus mengetik huruf. Huruf persimpangan tersinkron otomatis. Selesaikan 10 kata lalu kirim jawaban!',
    estimatedMinutes: 6,
    difficulty: 'Tantangan',
    questionCount: 10,
    accentColor: '#0D7A6F',
    crossword: {
      rows: 16,
      cols: 21,
      timeLimitSec: 900,
      entries: [
        {
          id: 'hid-tts-1',
          number: 1,
          answer: 'PRESIPITASI',
          direction: 'across',
          row: 6,
          col: 6,
          clue: 'Jatuhnya titik-titik air atau es dari awan ke permukaan Bumi (hujan/salju).',
          explanation: 'Presipitasi terjadi saat tetesan awan bergabung cukup berat sehingga ditarik gravitasi ke Bumi.',
        },
        {
          id: 'hid-tts-2',
          number: 2,
          answer: 'KONDENSASI',
          direction: 'down',
          row: 2,
          col: 8,
          clue: 'Perubahan wujud uap air menjadi titik-titik air membentuk awan di atmosfer.',
          explanation: 'Kondensasi berlangsung ketika udara lembap mencapai titik embun pada ketinggian yang lebih dingin.',
        },
        {
          id: 'hid-tts-3',
          number: 3,
          answer: 'INFILTRASI',
          direction: 'down',
          row: 6,
          col: 10,
          clue: 'Proses meresapnya air hujan dari permukaan tanah masuk melalui pori-pori tanah.',
          explanation: 'Infiltrasi menjaga ketersediaan air tanah serta menekan risiko banjir limpasan permukaan.',
        },
        {
          id: 'hid-tts-4',
          number: 4,
          answer: 'HIDROSFER',
          direction: 'down',
          row: 5,
          col: 12,
          clue: 'Lapisan air yang menyelimuti permukaan Bumi dalam wujud cair, padat, dan gas.',
          explanation: 'Sekitar 71% permukaan Bumi tertutup perairan yang termasuk dalam sistem hidrosfer.',
        },
        {
          id: 'hid-tts-5',
          number: 5,
          answer: 'EVAPORASI',
          direction: 'down',
          row: 3,
          col: 6,
          clue: 'Penguapan air dari laut, sungai, atau danau akibat pemanasan sinar matahari.',
          explanation: 'Evaporasi menyuplai sebagian besar uap air atmosfer dalam siklus hidrologi global.',
        },
        {
          id: 'hid-tts-6',
          number: 6,
          answer: 'AKUIFER',
          direction: 'down',
          row: 6,
          col: 14,
          clue: 'Lapisan batuan berpori di bawah tanah yang mampu menyimpan dan mengalirkan air tanah.',
          explanation: 'Akuifer freatik maupun artesis menjadi sumber air bersih penting bagi sumur dan mata air warga.',
        },
        {
          id: 'hid-tts-7',
          number: 7,
          answer: 'ADVEKSI',
          direction: 'down',
          row: 0,
          col: 16,
          clue: 'Pergerakan awan secara horizontal oleh tiupan angin dari laut menuju daratan.',
          explanation: 'Adveksi membedakan siklus hidrologi sedang/panjang dari siklus pendek yang hanya terjadi di atas laut.',
        },
        {
          id: 'hid-tts-8',
          number: 8,
          answer: 'NERITIK',
          direction: 'across',
          row: 15,
          col: 7,
          clue: 'Zona laut dangkal (0–200 m) yang ditembus sinar matahari dan kaya terumbu karang.',
          explanation: 'Zona neritik mendukung produktivitas perikanan dan keanekaragaman hayati terumbu karang.',
        },
        {
          id: 'hid-tts-9',
          number: 9,
          answer: 'ESTUARI',
          direction: 'across',
          row: 11,
          col: 0,
          clue: 'Perairan muara sungai tempat bercampurnya air tawar sungai dengan air laut asin.',
          explanation: 'Air payau di estuari biasanya memiliki salinitas lebih rendah daripada laut lepas dan menjadi habitat mangrove.',
        },
        {
          id: 'hid-tts-10',
          number: 10,
          answer: 'PALUNG',
          direction: 'across',
          row: 0,
          col: 15,
          clue: 'Cekungan dasar laut sangat dalam dan sempit hasil subduksi lempeng samudra.',
          explanation: 'Contoh palung terdalam di sekitar Indonesia adalah Palung Jawa (Sunda Trench).',
        },
      ],
    },
  },
];

import type { SubjectId } from '../types/portal';
import { EXTRA_SUBJECT_QUIZ_GAMES } from './extraSubjectQuizzes';

export function getAllQuizGames(): QuizGameItem[] {
  return [...QUIZ_GAMES, ...EXTRA_SUBJECT_QUIZ_GAMES];
}

export function getSubjectFromSphereCategory(sphere: SphereQuizCategory): SubjectId {
  if (sphere.startsWith('ant-')) return 'antropologi';
  if (sphere.startsWith('pkn-')) return 'pkn';
  return 'geografi';
}

export function getQuizGamesBySubject(subjectId: SubjectId): QuizGameItem[] {
  return getAllQuizGames().filter((game) => getSubjectFromSphereCategory(game.sphere) === subjectId);
}

export function getQuizGamesBySphere(sphere: SphereQuizCategory): QuizGameItem[] {
  return getAllQuizGames().filter((game) => game.sphere === sphere);
}

export function getQuizGameById(id: string): QuizGameItem | undefined {
  return getAllQuizGames().find((game) => game.id === id);
}

export function getAvatarById(id: string): ExplorerAvatar {
  return EXPLORER_AVATARS.find((avatar) => avatar.id === id) ?? EXPLORER_AVATARS[0];
}

export function getSphereAccent(sphere: SphereQuizCategory): string {
  return SPHERE_QUIZ_META[sphere].accent;
}
