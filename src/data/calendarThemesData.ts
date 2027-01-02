export type CalendarPatternKind =
  | 'contours'
  | 'woven'
  | 'waves'
  | 'stars'
  | 'leaves'
  | 'heritage';

export interface CalendarMonthTheme {
  monthIndex: number;
  imageUrl: string;
  title: string;
  quote: string;
  accentHex: string;
  bodyTintLight: string;
  bodyTintDark: string;
  cellTintLight: string;
  cellTintDark: string;
  patternKind: CalendarPatternKind;
}

export interface IndonesiaHoliday2027 {
  date: string;
  title: string;
  kind: 'libur_nasional' | 'cuti_bersama';
}

export const CALENDAR_MONTH_THEMES: CalendarMonthTheme[] = [
  {
    monthIndex: 0,
    imageUrl: '/assets/school/sma-shine-collage.webp',
    title: 'SMA Shine High School · Semangat Baru 2027',
    quote: 'Setiap langkah belajar membuka cakrawala baru Nusantara.',
    accentHex: '#0D6E6E',
    bodyTintLight: '#EDF5F4',
    bodyTintDark: '#132122',
    cellTintLight: '#E1EFED',
    cellTintDark: '#1A2D2F',
    patternKind: 'contours',
  },
  {
    monthIndex: 1,
    imageUrl: '/assets/budaya/noken-papua.webp',
    title: 'Noken Papua · Warisan UNESCO',
    quote: 'Anyaman ketekunan merangkai pengetahuan dan kebersamaan.',
    accentHex: '#A65310',
    bodyTintLight: '#F7EFE4',
    bodyTintDark: '#231A12',
    cellTintLight: '#EFE2D1',
    cellTintDark: '#2E2318',
    patternKind: 'woven',
  },
  {
    monthIndex: 2,
    imageUrl: '/assets/pkn/subak-bali.webp',
    title: 'Subak Bali · Harmoni Air',
    quote: 'Keadilan dan musyawarah menjaga sumber kehidupan bersama.',
    accentHex: '#0D7A6F',
    bodyTintLight: '#EAF4F2',
    bodyTintDark: '#112220',
    cellTintLight: '#DCECE9',
    cellTintDark: '#182F2C',
    patternKind: 'waves',
  },
  {
    monthIndex: 3,
    imageUrl: '/assets/budaya/rumah-honai-papua.webp',
    title: 'Honai & Kearifan Pegunungan',
    quote: 'Dari tradisi lokal tumbuh rasa hormat pada sesama dan alam.',
    accentHex: '#9A6B16',
    bodyTintLight: '#F5F0E3',
    bodyTintDark: '#211C13',
    cellTintLight: '#EBE3CF',
    cellTintDark: '#2C2519',
    patternKind: 'leaves',
  },
  {
    monthIndex: 4,
    imageUrl: '/assets/pkn/bela-negara-nkri.webp',
    title: 'Hari Pendidikan & Kebangkitan',
    quote: 'Disiplin belajar adalah wujud nyata cinta tanah air.',
    accentHex: '#A81C33',
    bodyTintLight: '#F6ECEE',
    bodyTintDark: '#231519',
    cellTintLight: '#ECDFE2',
    cellTintDark: '#301C22',
    patternKind: 'stars',
  },
  {
    monthIndex: 5,
    imageUrl: '/assets/pkn/garuda-pancasila.webp',
    title: 'Bulan Lahir Pancasila',
    quote: 'Bhinneka Tunggal Ika menuntun kita bersatu dalam keberagaman.',
    accentHex: '#B07D1E',
    bodyTintLight: '#F6F1E5',
    bodyTintDark: '#221C12',
    cellTintLight: '#EDE4D1',
    cellTintDark: '#2E2618',
    patternKind: 'heritage',
  },
  {
    monthIndex: 6,
    imageUrl: '/assets/budaya/rumah-gadang-minang.webp',
    title: 'Rumah Gadang & Kekerabatan',
    quote: 'Keragaman struktur sosial memperkaya jati diri bangsa.',
    accentHex: '#A65310',
    bodyTintLight: '#F5EDE4',
    bodyTintDark: '#221913',
    cellTintLight: '#EADFD1',
    cellTintDark: '#2E221A',
    patternKind: 'woven',
  },
  {
    monthIndex: 7,
    imageUrl: '/assets/pkn/bakar-batu-papua.webp',
    title: 'Bakar Batu · Persatuan RI',
    quote: 'Merayakan kemerdekaan dengan semangat berbagi tanpa sekat.',
    accentHex: '#A81C33',
    bodyTintLight: '#F7ECEE',
    bodyTintDark: '#241518',
    cellTintLight: '#EEDED0',
    cellTintDark: '#311D21',
    patternKind: 'stars',
  },
  {
    monthIndex: 8,
    imageUrl: '/assets/pkn/marsiadapari-batak.webp',
    title: 'Marsiadapari · Gotong Royong',
    quote: 'Bekerja sama bergiliran meringankan langkah setiap warga.',
    accentHex: '#5C7A4A',
    bodyTintLight: '#EEF4EA',
    bodyTintDark: '#162015',
    cellTintLight: '#E1ECD9',
    cellTintDark: '#1F2C1D',
    patternKind: 'leaves',
  },
  {
    monthIndex: 9,
    imageUrl: '/assets/budaya/batik-nusantara.webp',
    title: 'Batik Nusantara · UNESCO',
    quote: 'Setiap goresan canting menyimpan kisah sejarah dan budaya.',
    accentHex: '#9A6B16',
    bodyTintLight: '#F5EFE3',
    bodyTintDark: '#211B12',
    cellTintLight: '#EBE1CE',
    cellTintDark: '#2C2418',
    patternKind: 'heritage',
  },
  {
    monthIndex: 10,
    imageUrl: '/assets/budaya/wayang-kulit.webp',
    title: 'Wayang Kulit · Tradisi Lisan',
    quote: 'Kisah luhur membimbing karakter dan kebijaksanaan pelajar.',
    accentHex: '#854D0E',
    bodyTintLight: '#F4EDE3',
    bodyTintDark: '#201912',
    cellTintLight: '#E9DFCF',
    cellTintDark: '#2B2218',
    patternKind: 'contours',
  },
  {
    monthIndex: 11,
    imageUrl: '/assets/budaya/tari-tradisional-papua.webp',
    title: 'Festival Budaya Tanah Papua',
    quote: 'Menutup tahun dengan syukur, harmoni, dan karya terbaik.',
    accentHex: '#0D6E6E',
    bodyTintLight: '#EBF4F3',
    bodyTintDark: '#122021',
    cellTintLight: '#DDECEB',
    cellTintDark: '#192C2E',
    patternKind: 'waves',
  },
];

// 26 Official SKB 3 Menteri 2027 Dates (18 Libur Nasional + 8 Cuti Bersama)
export const INDONESIA_HOLIDAYS_2027: IndonesiaHoliday2027[] = [
  // Libur Nasional (18)
  { date: '2027-01-01', title: 'Tahun Baru 2027 Masehi', kind: 'libur_nasional' },
  { date: '2027-01-05', title: 'Isra Mikraj Nabi Muhammad SAW 1448 H', kind: 'libur_nasional' },
  { date: '2027-02-06', title: 'Tahun Baru Imlek 2578 Kongzili', kind: 'libur_nasional' },
  { date: '2027-03-08', title: 'Hari Suci Nyepi (Tahun Baru Saka 1949)', kind: 'libur_nasional' },
  { date: '2027-03-10', title: 'Hari Raya Idulfitri 1448 H (Hari 1)', kind: 'libur_nasional' },
  { date: '2027-03-11', title: 'Hari Raya Idulfitri 1448 H (Hari 2)', kind: 'libur_nasional' },
  { date: '2027-03-26', title: 'Wafat Yesus Kristus', kind: 'libur_nasional' },
  { date: '2027-03-28', title: 'Kebangkitan Yesus Kristus (Paskah)', kind: 'libur_nasional' },
  { date: '2027-05-01', title: 'Hari Buruh Internasional', kind: 'libur_nasional' },
  { date: '2027-05-06', title: 'Kenaikan Yesus Kristus', kind: 'libur_nasional' },
  { date: '2027-05-17', title: 'Hari Raya Iduladha 1448 H', kind: 'libur_nasional' },
  { date: '2027-05-20', title: 'Hari Raya Waisak 2571 BE', kind: 'libur_nasional' },
  { date: '2027-06-01', title: 'Hari Lahir Pancasila', kind: 'libur_nasional' },
  { date: '2027-06-06', title: '1 Muharam Tahun Baru Islam 1449 H', kind: 'libur_nasional' },
  { date: '2027-08-15', title: 'Maulid Nabi Muhammad SAW 1449 H', kind: 'libur_nasional' },
  { date: '2027-08-17', title: 'Proklamasi Kemerdekaan RI', kind: 'libur_nasional' },
  { date: '2027-12-25', title: 'Kelahiran Yesus Kristus (Natal)', kind: 'libur_nasional' },
  { date: '2027-12-26', title: 'Isra Mikraj Nabi Muhammad SAW 1449 H', kind: 'libur_nasional' },

  // Cuti Bersama (8)
  { date: '2027-02-05', title: 'Cuti Bersama Tahun Baru Imlek 2578', kind: 'cuti_bersama' },
  { date: '2027-03-09', title: 'Cuti Bersama Idulfitri 1448 H', kind: 'cuti_bersama' },
  { date: '2027-03-12', title: 'Cuti Bersama Idulfitri 1448 H', kind: 'cuti_bersama' },
  { date: '2027-03-15', title: 'Cuti Bersama Idulfitri 1448 H', kind: 'cuti_bersama' },
  { date: '2027-03-25', title: 'Cuti Bersama Wafat Yesus Kristus', kind: 'cuti_bersama' },
  { date: '2027-05-18', title: 'Cuti Bersama Iduladha 1448 H', kind: 'cuti_bersama' },
  { date: '2027-05-19', title: 'Cuti Bersama Hari Raya Waisak 2571 BE', kind: 'cuti_bersama' },
  { date: '2027-12-24', title: 'Cuti Bersama Kelahiran Yesus Kristus (Natal)', kind: 'cuti_bersama' },
];
