import type { SubjectId } from '../types/portal';

export type VideoId =
  | 'litosfer'
  | 'atmosfer'
  | 'hidrosfer'
  | 'ant-bab2'
  | 'ant-bab3'
  | 'pkn-bab3'
  | 'pkn-bab4';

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
    accentColor: '#C84B31',
    accentBg: '#FDF1EE',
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
  },
  {
    id: 'atmosfer',
    subjectId: 'geografi',
    babLabel: 'Bab 5',
    title: 'Dinamika Atmosfer',
    duration: '06:45',
    beats: 23,
    sizeLabel: '19,5 MB',
    accentColor: '#0B6FA4',
    accentBg: '#EAF5FC',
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
  },
  {
    id: 'hidrosfer',
    subjectId: 'geografi',
    babLabel: 'Bab 6',
    title: 'Dinamika Hidrosfer',
    duration: '06:28',
    beats: 20,
    sizeLabel: '20,7 MB',
    accentColor: '#0D7A6F',
    accentBg: '#E9F7F5',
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
  },
  // ── ANTROPOLOGI KELAS X ──
  {
    id: 'ant-bab2',
    subjectId: 'antropologi',
    babLabel: 'Bab 2',
    title: 'Diferensiasi Sosial',
    duration: '07:24',
    beats: 36,
    sizeLabel: '8,8 MB',
    accentColor: '#9A6B16',
    accentBg: '#FBF5E8',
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
  },
  {
    id: 'ant-bab3',
    subjectId: 'antropologi',
    babLabel: 'Bab 3',
    title: 'Stratifikasi Sosial',
    duration: '07:10',
    beats: 36,
    sizeLabel: '8,4 MB',
    accentColor: '#5C7A4A',
    accentBg: '#F0F5EC',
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
  },
  // ── PENDIDIKAN PANCASILA KELAS X ──
  {
    id: 'pkn-bab3',
    subjectId: 'pkn',
    babLabel: 'Bab 3',
    title: 'Bhinneka Tunggal Ika',
    duration: '06:33',
    beats: 36,
    sizeLabel: '7,7 MB',
    accentColor: '#B91C1C',
    accentBg: '#FCEEEE',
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
  },
  {
    id: 'pkn-bab4',
    subjectId: 'pkn',
    babLabel: 'Bab 4',
    title: 'NKRI & Bela Negara',
    duration: '06:35',
    beats: 36,
    sizeLabel: '7,8 MB',
    accentColor: '#334155',
    accentBg: '#F1F5F9',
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
  },
];
