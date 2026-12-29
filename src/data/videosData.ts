export interface LearningVideoItem {
  id: 'litosfer' | 'atmosfer' | 'hidrosfer';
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
];
