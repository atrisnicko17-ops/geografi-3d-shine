export type AgencySphere = 'litosfer' | 'atmosfer' | 'hidrosfer' | 'terpadu';

export interface GovernmentAgencyItem {
  id: string;
  acronym: string;
  name: string;
  parentBody: string;
  level: 'kementerian' | 'lembaga-nasional' | 'unit-teknis';
  spheres: AgencySphere[];
  role: string;
  keyOutputs: string[];
  url: string;
  portalLabel: string;
}

export interface GovernmentRegulationItem {
  id: string;
  code: string;
  year: number;
  title: string;
  spheres: AgencySphere[];
  leadAgency: string;
  summary: string;
  studentRelevance: string;
  url: string;
}

export const INDONESIAN_AGENCIES: GovernmentAgencyItem[] = [
  {
    id: 'bmkg',
    acronym: 'BMKG',
    name: 'Badan Meteorologi, Klimatologi, dan Geofisika',
    parentBody: 'Lembaga Pemerintah Nonkementerian (LPNK)',
    level: 'lembaga-nasional',
    spheres: ['atmosfer', 'litosfer', 'hidrosfer'],
    role: 'Otoritas utama pengamatan cuaca harian, dinamika iklim (ENSO/musim), peringatan dini hidrometeorologi, serta deteksi gempa bumi dan tsunami di seluruh wilayah RI.',
    keyOutputs: ['Prakiraan cuaca & InfoBMKG', 'Peringatan dini tsunami & gempa', 'Buletin iklim & hujan bulanan'],
    url: 'https://www.bmkg.go.id/',
    portalLabel: 'bmkg.go.id',
  },
  {
    id: 'pvmbg',
    acronym: 'PVMBG',
    name: 'Pusat Vulkanologi dan Mitigasi Bencana Geologi',
    parentBody: 'Badan Geologi — Kementerian ESDM',
    level: 'unit-teknis',
    spheres: ['litosfer'],
    role: 'Memantau seluruh gunung api aktif Indonesia, memetakan zona kerentanan gerakan tanah (longsor), serta menyusun rekomendasi mitigasi bencana geologi.',
    keyOutputs: ['MAGMA Indonesia', 'Peta Kawasan Rawan Bencana (KRB)', 'Peta Kerentanan Gerakan Tanah'],
    url: 'https://magma.esdm.go.id/',
    portalLabel: 'magma.esdm.go.id',
  },
  {
    id: 'badan-geologi',
    acronym: 'Badan Geologi',
    name: 'Badan Geologi Kementerian ESDM',
    parentBody: 'Kementerian Energi dan Sumber Daya Mineral',
    level: 'kementerian',
    spheres: ['litosfer', 'hidrosfer'],
    role: 'Melaksanakan penelitian geologi, pemetaan batuan, sumber daya mineral, panas bumi, serta konservasi cekungan air tanah (akuifer) nasional.',
    keyOutputs: ['Peta Geologi Indonesia', 'Atlas Cekungan Air Tanah', 'Data panas bumi & sesar aktif'],
    url: 'https://geologi.esdm.go.id/',
    portalLabel: 'geologi.esdm.go.id',
  },
  {
    id: 'bnpb',
    acronym: 'BNPB',
    name: 'Badan Nasional Penanggulangan Bencana',
    parentBody: 'Lembaga Pemerintah Nonkementerian (LPNK)',
    level: 'lembaga-nasional',
    spheres: ['terpadu', 'litosfer', 'atmosfer', 'hidrosfer'],
    role: 'Mengoordinasikan pencegahan, kesiapsiagaan, tanggap darurat, dan rehabilitasi bencana alam (gempa, erupsi, banjir, longsor, kekeringan) bersama BPBD daerah.',
    keyOutputs: ['Peta Risiko Bencana (inaRISK)', 'Data Bencana Indonesia (DIBI)', 'Jalur evakuasi & edukasi tangguh'],
    url: 'https://bnpb.go.id/',
    portalLabel: 'bnpb.go.id',
  },
  {
    id: 'big',
    acronym: 'BIG',
    name: 'Badan Informasi Geospasial',
    parentBody: 'Lembaga Pemerintah Nonkementerian (LPNK)',
    level: 'lembaga-nasional',
    spheres: ['terpadu', 'litosfer', 'hidrosfer'],
    role: 'Penyelenggara tunggal peta dasar Indonesia: peta rupabumi, garis pantai, batas wilayah darat/laut, dan data elevasi digital (DEMNAS).',
    keyOutputs: ['Inageoportal / Tanah Air RI', 'Peta Rupabumi Indonesia (RBI)', 'DEMNAS (ketinggian terrain)'],
    url: 'https://tanahair.indonesia.go.id/',
    portalLabel: 'tanahair.indonesia.go.id',
  },
  {
    id: 'pupr-sda',
    acronym: 'PUPR (SDA)',
    name: 'Direktorat Jenderal Sumber Daya Air',
    parentBody: 'Kementerian Pekerjaan Umum dan Perumahan Rakyat',
    level: 'kementerian',
    spheres: ['hidrosfer'],
    role: 'Mengelola Daerah Aliran Sungai (DAS), bendungan, irigasi pertanian, pengendali banjir perkotaan, dan konservasi air permukaan di seluruh Indonesia.',
    keyOutputs: ['Data debit & pos duga air sungai', 'Pengelolaan bendungan & embung', 'Masterplan pengendalian banjir'],
    url: 'https://sda.pu.go.id/',
    portalLabel: 'sda.pu.go.id',
  },
  {
    id: 'kkp',
    acronym: 'KKP',
    name: 'Kementerian Kelautan dan Perikanan',
    parentBody: 'Kementerian Teknis RI',
    level: 'kementerian',
    spheres: ['hidrosfer'],
    role: 'Mengelola tata ruang laut, kawasan konservasi terumbu karang dan mangrove, perikanan berkelanjutan, serta strategi Ekonomi Biru (Blue Economy).',
    keyOutputs: ['Kawasan Konservasi Perairan', 'Kebijakan Ekonomi Biru', 'Data stok ikan & pesisir'],
    url: 'https://kkp.go.id/',
    portalLabel: 'kkp.go.id',
  },
  {
    id: 'pushidrosal',
    acronym: 'PUSHIDROSAL',
    name: 'Pusat Hidro-Oseanografi TNI Angkatan Laut',
    parentBody: 'TNI AL — Kementerian Pertahanan',
    level: 'unit-teknis',
    spheres: ['hidrosfer'],
    role: 'Melaksanakan survei kedalaman laut (batimetri), pasang surut, arus laut, dan menerbitkan Peta Laut Indonesia resmi untuk keselamatan navigasi.',
    keyOutputs: ['Peta Laut Indonesia (ENC)', 'Tabel pasang surut & arus', 'Survei batimetri palung & selat'],
    url: 'https://www.pushidrosal.id/',
    portalLabel: 'pushidrosal.id',
  },
  {
    id: 'klhk',
    acronym: 'KLHK / LH',
    name: 'Kementerian Lingkungan Hidup dan Kehutanan',
    parentBody: 'Kementerian Teknis RI',
    level: 'kementerian',
    spheres: ['atmosfer', 'hidrosfer', 'litosfer', 'terpadu'],
    role: 'Menjaga mutu udara (ISPU), mutu air sungai/laut, pengendalian emisi gas rumah kaca, perlindungan hutan hulu DAS, serta instrumen AMDAL.',
    keyOutputs: ['Indeks Standar Pencemar Udara (ISPU)', 'Pengendalian perubahan iklim & GRK', 'Rehabilitasi hutan & DAS'],
    url: 'https://www.menlhk.go.id/',
    portalLabel: 'menlhk.go.id',
  },
  {
    id: 'brin',
    acronym: 'BRIN',
    name: 'Badan Riset dan Inovasi Nasional',
    parentBody: 'Lembaga Pemerintah Nonkementerian (LPNK)',
    level: 'lembaga-nasional',
    spheres: ['terpadu', 'atmosfer', 'hidrosfer', 'litosfer'],
    role: 'Melaksanakan riset ilmiah nasional kebumian, kelautan (Arlindo), penginderaan jauh satelit, sains atmosfer, serta pemodelan perubahan iklim.',
    keyOutputs: ['Riset Arlindo & oseanografi', 'Data satelit penginderaan jauh', 'Publikasi kebencanaan & iklim'],
    url: 'https://www.brin.go.id/',
    portalLabel: 'brin.go.id',
  },
];

export const INDONESIAN_REGULATIONS: GovernmentRegulationItem[] = [
  {
    id: 'uu-31-2009',
    code: 'UU No. 31 Tahun 2009',
    year: 2009,
    title: 'Meteorologi, Klimatologi, dan Geofisika (MKG)',
    spheres: ['atmosfer', 'litosfer', 'hidrosfer'],
    leadAgency: 'BMKG',
    summary:
      'Dasar hukum resmi penyelenggaraan pengamatan cuaca, iklim, kualitas udara, gempa bumi, tsunami, dan tanda waktu di Indonesia.',
    studentRelevance: 'Melindungi masyarakat dari informasi cuaca/gempa palsu (hoaks) dengan menetapkan BMKG sebagai sumber resmi tunggal.',
    url: 'https://peraturan.bpk.go.id/Details/38768/uu-no-31-tahun-2009',
  },
  {
    id: 'uu-24-2007',
    code: 'UU No. 24 Tahun 2007',
    year: 2007,
    title: 'Penanggulangan Bencana',
    spheres: ['terpadu', 'litosfer', 'atmosfer', 'hidrosfer'],
    leadAgency: 'BNPB & BPBD',
    summary:
      'Mengatur seluruh tahapan mitigasi bencana geologi (gempa, erupsi, longsor) dan hidrometeorologi (banjir, kekeringan, badai).',
    studentRelevance: 'Menekankan bahwa setiap warga negara berhak mendapat edukasi mitigasi dan informasi risiko bencana.',
    url: 'https://peraturan.bpk.go.id/Details/39901/uu-no-24-tahun-2007',
  },
  {
    id: 'uu-17-2019',
    code: 'UU No. 17 Tahun 2019',
    year: 2019,
    title: 'Sumber Daya Air',
    spheres: ['hidrosfer'],
    leadAgency: 'Kementerian PUPR',
    summary:
      'Menjamin hak rakyat atas air, mengatur konservasi sungai/akuifer, pendayagunaan adil, dan pengendalian daya rusak air (banjir/erosi).',
    studentRelevance: 'Mendasari kewajiban menjaga daerah tangkapan air hulu DAS dan sumur resapan di permukiman.',
    url: 'https://peraturan.bpk.go.id/Details/122742/uu-no-17-tahun-2019',
  },
  {
    id: 'uu-32-2014',
    code: 'UU No. 32 Tahun 2014',
    year: 2014,
    title: 'Kelautan',
    spheres: ['hidrosfer'],
    leadAgency: 'KKP & PUSHIDROSAL',
    summary:
      'Payung hukum tata kelola ruang laut, perlindungan ekosistem pesisir (mangrove, lamun, terumbu karang), serta ekonomi kelautan Indonesia.',
    studentRelevance: 'Menghubungkan konsep Zona Neritik–Abisal dan kedaulatan maritim dengan prinsip Ekonomi Biru berkelanjutan.',
    url: 'https://peraturan.bpk.go.id/Details/38672/uu-no-32-tahun-2014',
  },
  {
    id: 'uu-17-1985',
    code: 'UU No. 17 Tahun 1985',
    year: 1985,
    title: 'Ratifikasi UNCLOS 1982 (Hukum Laut Internasional)',
    spheres: ['hidrosfer'],
    leadAgency: 'Kemenlu, KKP & PUSHIDROSAL',
    summary:
      'Mengesahkan status Indonesia sebagai Negara Kepulauan dengan Laut Teritorial 12 mil, Zona Tambahan 24 mil, ZEE 200 mil, dan Landas Kontinen.',
    studentRelevance: 'Materi inti Geografi Kelas 10 Bab 6: batas kedaulatan penuh vs hak berdaulat atas kekayaan laut Nusantara.',
    url: 'https://peraturan.bpk.go.id/Details/46979/uu-no-17-tahun-1985',
  },
  {
    id: 'uu-32-2009',
    code: 'UU No. 32 Tahun 2009',
    year: 2009,
    title: 'Perlindungan dan Pengelolaan Lingkungan Hidup (PPLH)',
    spheres: ['terpadu', 'litosfer', 'atmosfer', 'hidrosfer'],
    leadAgency: 'KLHK',
    summary:
      'Payung hukum perlindungan terpadu tanah (litosfer), udara (atmosfer), dan air (hidrosfer) melalui AMDAL dan baku mutu lingkungan.',
    studentRelevance: 'Mewajibkan pencegahan pencemaran limbah industri/rumah tangga sebelum merusak sungai, laut, dan udara.',
    url: 'https://peraturan.bpk.go.id/Details/38771/uu-no-32-tahun-2009',
  },
  {
    id: 'pp-22-2021',
    code: 'PP No. 22 Tahun 2021',
    year: 2021,
    title: 'Penyelenggaraan PPLH (Baku Mutu Air, Udara & Laut)',
    spheres: ['atmosfer', 'hidrosfer', 'litosfer'],
    leadAgency: 'KLHK',
    summary:
      'Mengatur standar teknis baku mutu air sungai/danau/laut, baku mutu udara ambien, serta pengelolaan limbah bahan berbahaya.',
    studentRelevance: 'Menjelaskan standar ilmiah apakah suatu sungai, teluk pesisir, atau udara kota masih tergolong sehat atau tercemar.',
    url: 'https://peraturan.bpk.go.id/Details/161852/pp-nomor-22-tahun-2021',
  },
  {
    id: 'perpres-98-2021',
    code: 'Perpres No. 98 Tahun 2021',
    year: 2021,
    title: 'Nilai Ekonomi Karbon & Mitigasi Perubahan Iklim',
    spheres: ['atmosfer'],
    leadAgency: 'KLHK & Kementerian Terkait',
    summary:
      'Mendorong penurunan emisi gas rumah kaca (CO₂ & CH₄) demi target kontribusi nasional (NDC) dalam menghadapi pemanasan global.',
    studentRelevance: 'Menunjukkan langkah nyata pemerintah Indonesia menjaga atmosfer global dan menekan dampak kenaikan muka laut.',
    url: 'https://peraturan.bpk.go.id/Details/187122/perpres-no-98-tahun-2021',
  },
];
