export type AgencySphere = 'litosfer' | 'atmosfer' | 'hidrosfer' | 'terpadu';

export interface OrgNode {
  id: string;
  roleTitle: string;
  agencyName: string;
  leaderName: string;
  leaderTitle: string;
  sphere: AgencySphere;
  url: string;
  children?: OrgNode[];
}

export interface GovernmentAgencyItem {
  id: string;
  acronym: string;
  name: string;
  parentBody: string;
  leaderName: string;
  leaderTitle: string;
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

/** Complete top-down Indonesian Governance Org Chart for Litosfer, Atmosfer & Hidrosfer (Kabinet Merah Putih) */
export const MINISTERIAL_ORG_TREE: OrgNode[] = [
  {
    id: 'kemen-esdm',
    roleTitle: 'Kementerian Teknis',
    agencyName: 'Kementerian Energi dan Sumber Daya Mineral (ESDM)',
    leaderName: 'Bahlil Lahadalia',
    leaderTitle: 'Menteri ESDM',
    sphere: 'litosfer',
    url: 'https://www.esdm.go.id/',
    children: [
      {
        id: 'node-badan-geologi',
        roleTitle: 'Eselon I',
        agencyName: 'Badan Geologi',
        leaderName: 'Dr. Lana Saria, S.Si., M.Si.',
        leaderTitle: 'Kepala Badan Geologi',
        sphere: 'litosfer',
        url: 'https://geologi.esdm.go.id/',
        children: [
          {
            id: 'node-pvmbg',
            roleTitle: 'Eselon II / Unit Teknis',
            agencyName: 'PVMBG (MAGMA Indonesia)',
            leaderName: 'Dr. Siti Sumilah Rita Susilawati, S.T., M.Sc.',
            leaderTitle: 'Kepala PVMBG',
            sphere: 'litosfer',
            url: 'https://magma.esdm.go.id/',
          },
        ],
      },
    ],
  },
  {
    id: 'kemen-lh',
    roleTitle: 'Kementerian Teknis',
    agencyName: 'Kementerian Lingkungan Hidup (LH) / BPLH',
    leaderName: 'Mohammad Jumhur Hidayat',
    leaderTitle: 'Menteri LH / Kepala BPLH',
    sphere: 'atmosfer',
    url: 'https://kemenlh.go.id/',
    children: [
      {
        id: 'node-ispu',
        roleTitle: 'Deputi Teknis',
        agencyName: 'Pengendalian Pencemaran & Perubahan Iklim (ISPU & GRK)',
        leaderName: 'Deputi Bidang Tata Lingkungan & Pengendalian Pencemaran',
        leaderTitle: 'Eselon I',
        sphere: 'atmosfer',
        url: 'https://ispu.menlhk.go.id/',
      },
    ],
  },
  {
    id: 'kemen-kehutanan',
    roleTitle: 'Kementerian Teknis',
    agencyName: 'Kementerian Kehutanan',
    leaderName: 'Raja Juli Antoni, Ph.D.',
    leaderTitle: 'Menteri Kehutanan',
    sphere: 'terpadu',
    url: 'https://www.kehutanan.go.id/',
    children: [
      {
        id: 'node-das-hutan',
        roleTitle: 'Eselon I',
        agencyName: 'Ditjen Pengelolaan Daerah Aliran Sungai & Rehabilitasi Hutan',
        leaderName: 'Melindungi hutan hulu DAS, lereng & cegah longsor/banjir',
        leaderTitle: 'Unit Kerja',
        sphere: 'hidrosfer',
        url: 'https://www.kehutanan.go.id/',
      },
    ],
  },
  {
    id: 'kemen-pu',
    roleTitle: 'Kementerian Teknis',
    agencyName: 'Kementerian Pekerjaan Umum (PU)',
    leaderName: 'Dody Hanggodo',
    leaderTitle: 'Menteri Pekerjaan Umum',
    sphere: 'hidrosfer',
    url: 'https://pu.go.id/',
    children: [
      {
        id: 'node-ditjen-sda',
        roleTitle: 'Eselon I',
        agencyName: 'Direktorat Jenderal Sumber Daya Air (SDA)',
        leaderName: 'Mayjen TNI (Purn) Arnold A. P. Ritiauw',
        leaderTitle: 'Dirjen Sumber Daya Air',
        sphere: 'hidrosfer',
        url: 'https://sda.pu.go.id/',
      },
    ],
  },
  {
    id: 'kemen-kkp',
    roleTitle: 'Kementerian Teknis',
    agencyName: 'Kementerian Kelautan dan Perikanan (KKP)',
    leaderName: 'Sakti Wahyu Trenggono',
    leaderTitle: 'Menteri Kelautan & Perikanan',
    sphere: 'hidrosfer',
    url: 'https://kkp.go.id/',
    children: [
      {
        id: 'node-konservasi-laut',
        roleTitle: 'Eselon I',
        agencyName: 'Ditjen Pengelolaan Kelautan & Ruang Laut (Ekonomi Biru)',
        leaderName: 'Pengelola konservasi terumbu karang, lamun & mangrove RI',
        leaderTitle: 'Unit Kerja',
        sphere: 'hidrosfer',
        url: 'https://kkp.go.id/',
      },
    ],
  },
];

export const LPNK_DIRECT_AGENCIES: OrgNode[] = [
  {
    id: 'lpnk-bmkg',
    roleTitle: 'LPNK (Langsung di bawah Presiden)',
    agencyName: 'BMKG — Meteorologi, Klimatologi & Geofisika',
    leaderName: 'Prof. Ir. Teuku Faisal Fathani, Ph.D.',
    leaderTitle: 'Kepala BMKG',
    sphere: 'atmosfer',
    url: 'https://www.bmkg.go.id/',
  },
  {
    id: 'lpnk-bnpb',
    roleTitle: 'LPNK (Langsung di bawah Presiden)',
    agencyName: 'BNPB — Penanggulangan Bencana Nasional',
    leaderName: 'Letjen TNI Kristomei Sianturi, S.Sos., M.Si.(Han)',
    leaderTitle: 'Kepala BNPB',
    sphere: 'terpadu',
    url: 'https://bnpb.go.id/',
  },
  {
    id: 'lpnk-big',
    roleTitle: 'LPNK (Langsung di bawah Presiden)',
    agencyName: 'BIG — Badan Informasi Geospasial',
    leaderName: 'RA Belinda Arunarwati Margono, M.Sc., IPU',
    leaderTitle: 'Kepala BIG',
    sphere: 'terpadu',
    url: 'https://tanahair.indonesia.go.id/',
  },
  {
    id: 'lpnk-brin',
    roleTitle: 'LPNK (Langsung di bawah Presiden)',
    agencyName: 'BRIN — Riset & Inovasi Nasional',
    leaderName: 'Prof. Dr. Ir. H. Arif Satria, S.P., M.Si.',
    leaderTitle: 'Kepala BRIN',
    sphere: 'terpadu',
    url: 'https://www.brin.go.id/',
  },
  {
    id: 'lpnk-pushidrosal',
    roleTitle: 'Kotama TNI AL — Kemenhan',
    agencyName: 'PUSHIDROSAL — Hidro-Oseanografi TNI AL',
    leaderName: 'Laksamana Madya TNI Dr. Budi Purwanto, S.T., M.M.',
    leaderTitle: 'Komandan Pushidrosal',
    sphere: 'hidrosfer',
    url: 'https://www.pushidrosal.id/',
  },
];

export const INDONESIAN_AGENCIES: GovernmentAgencyItem[] = [
  {
    id: 'bmkg',
    acronym: 'BMKG',
    name: 'Badan Meteorologi, Klimatologi, dan Geofisika',
    parentBody: 'LPNK di bawah Presiden RI',
    leaderName: 'Prof. Ir. Teuku Faisal Fathani, Ph.D.',
    leaderTitle: 'Kepala BMKG',
    level: 'lembaga-nasional',
    spheres: ['atmosfer', 'litosfer', 'hidrosfer'],
    role: 'Otoritas utama pengamatan cuaca harian, dinamika iklim (ENSO/musim), peringatan dini hidrometeorologi, serta deteksi gempa bumi dan tsunami.',
    keyOutputs: ['Prakiraan cuaca & InfoBMKG', 'Peringatan dini tsunami & gempa', 'Buletin iklim & hujan'],
    url: 'https://www.bmkg.go.id/',
    portalLabel: 'bmkg.go.id',
  },
  {
    id: 'pvmbg',
    acronym: 'PVMBG',
    name: 'Pusat Vulkanologi dan Mitigasi Bencana Geologi',
    parentBody: 'Badan Geologi — Kementerian ESDM',
    leaderName: 'Dr. Siti Sumilah Rita Susilawati, S.T., M.Sc.',
    leaderTitle: 'Kepala PVMBG',
    level: 'unit-teknis',
    spheres: ['litosfer'],
    role: 'Memantau seluruh gunung api aktif Indonesia, memetakan zona kerentanan gerakan tanah (longsor), serta rekomendasi mitigasi bencana geologi.',
    keyOutputs: ['MAGMA Indonesia', 'Peta KRB Gunung Api', 'Peta Kerentanan Gerakan Tanah'],
    url: 'https://magma.esdm.go.id/',
    portalLabel: 'magma.esdm.go.id',
  },
  {
    id: 'badan-geologi',
    acronym: 'Badan Geologi',
    name: 'Badan Geologi Kementerian ESDM',
    parentBody: 'Kementerian ESDM (Menteri: Bahlil Lahadalia)',
    leaderName: 'Dr. Lana Saria, S.Si., M.Si.',
    leaderTitle: 'Kepala Badan Geologi',
    level: 'kementerian',
    spheres: ['litosfer', 'hidrosfer'],
    role: 'Melaksanakan penelitian geologi, pemetaan batuan, mineral, panas bumi, serta konservasi cekungan air tanah (akuifer) nasional.',
    keyOutputs: ['Peta Geologi Indonesia', 'Atlas Cekungan Air Tanah', 'Data panas bumi & sesar aktif'],
    url: 'https://geologi.esdm.go.id/',
    portalLabel: 'geologi.esdm.go.id',
  },
  {
    id: 'bnpb',
    acronym: 'BNPB',
    name: 'Badan Nasional Penanggulangan Bencana',
    parentBody: 'LPNK di bawah Presiden RI',
    leaderName: 'Letjen TNI Kristomei Sianturi, S.Sos., M.Si.(Han)',
    leaderTitle: 'Kepala BNPB',
    level: 'lembaga-nasional',
    spheres: ['terpadu', 'litosfer', 'atmosfer', 'hidrosfer'],
    role: 'Mengoordinasikan pencegahan, kesiapsiagaan, tanggap darurat, dan rehabilitasi bencana alam bersama BPBD daerah.',
    keyOutputs: ['Peta Risiko (inaRISK)', 'Data Bencana (DIBI)', 'Jalur evakuasi & edukasi'],
    url: 'https://bnpb.go.id/',
    portalLabel: 'bnpb.go.id',
  },
  {
    id: 'big',
    acronym: 'BIG',
    name: 'Badan Informasi Geospasial',
    parentBody: 'LPNK di bawah Presiden RI',
    leaderName: 'RA Belinda Arunarwati Margono, M.Sc., IPU',
    leaderTitle: 'Kepala BIG',
    level: 'lembaga-nasional',
    spheres: ['terpadu', 'litosfer', 'hidrosfer'],
    role: 'Penyelenggara tunggal peta dasar Indonesia: peta rupabumi, garis pantai, batas wilayah darat/laut, dan elevasi digital (DEMNAS).',
    keyOutputs: ['Inageoportal / Tanah Air RI', 'Peta Rupabumi (RBI)', 'DEMNAS'],
    url: 'https://tanahair.indonesia.go.id/',
    portalLabel: 'tanahair.indonesia.go.id',
  },
  {
    id: 'pupr-sda',
    acronym: 'PU (SDA)',
    name: 'Direktorat Jenderal Sumber Daya Air',
    parentBody: 'Kementerian PU (Menteri: Dody Hanggodo)',
    leaderName: 'Mayjen TNI (Purn) Arnold A. P. Ritiauw',
    leaderTitle: 'Dirjen Sumber Daya Air',
    level: 'kementerian',
    spheres: ['hidrosfer'],
    role: 'Mengelola Daerah Aliran Sungai (DAS), bendungan, irigasi pertanian, pengendali banjir, dan konservasi air permukaan.',
    keyOutputs: ['Data debit sungai', 'Bendungan & embung', 'Pengendalian banjir'],
    url: 'https://sda.pu.go.id/',
    portalLabel: 'sda.pu.go.id',
  },
  {
    id: 'kkp',
    acronym: 'KKP',
    name: 'Kementerian Kelautan dan Perikanan',
    parentBody: 'Kementerian Teknis RI',
    leaderName: 'Sakti Wahyu Trenggono',
    leaderTitle: 'Menteri Kelautan & Perikanan',
    level: 'kementerian',
    spheres: ['hidrosfer'],
    role: 'Mengelola tata ruang laut, kawasan konservasi terumbu karang dan mangrove, perikanan lestari, serta Ekonomi Biru.',
    keyOutputs: ['Konservasi Perairan', 'Ekonomi Biru', 'Data stok ikan'],
    url: 'https://kkp.go.id/',
    portalLabel: 'kkp.go.id',
  },
  {
    id: 'pushidrosal',
    acronym: 'PUSHIDROSAL',
    name: 'Pusat Hidro-Oseanografi TNI Angkatan Laut',
    parentBody: 'TNI AL — Kementerian Pertahanan',
    leaderName: 'Laksamana Madya TNI Dr. Budi Purwanto, S.T., M.M.',
    leaderTitle: 'Komandan Pushidrosal',
    level: 'unit-teknis',
    spheres: ['hidrosfer'],
    role: 'Survei kedalaman laut (batimetri), pasang surut, arus laut, dan penerbitan Peta Laut Indonesia resmi.',
    keyOutputs: ['Peta Laut (ENC)', 'Tabel pasang surut', 'Survei batimetri'],
    url: 'https://www.pushidrosal.id/',
    portalLabel: 'pushidrosal.id',
  },
  {
    id: 'klh',
    acronym: 'KemenLH / BPLH',
    name: 'Kementerian Lingkungan Hidup / BPLH',
    parentBody: 'Kementerian Teknis RI',
    leaderName: 'Mohammad Jumhur Hidayat',
    leaderTitle: 'Menteri LH / Kepala BPLH',
    level: 'kementerian',
    spheres: ['atmosfer', 'hidrosfer', 'litosfer', 'terpadu'],
    role: 'Menjaga baku mutu udara (ISPU), mutu air sungai/laut, pengendalian emisi gas rumah kaca, serta instrumen AMDAL.',
    keyOutputs: ['Kualitas Udara (ISPU)', 'Kontrol emisi GRK', 'Baku mutu lingkungan'],
    url: 'https://kemenlh.go.id/',
    portalLabel: 'kemenlh.go.id',
  },
  {
    id: 'brin',
    acronym: 'BRIN',
    name: 'Badan Riset dan Inovasi Nasional',
    parentBody: 'LPNK di bawah Presiden RI',
    leaderName: 'Prof. Dr. Ir. H. Arif Satria, S.P., M.Si.',
    leaderTitle: 'Kepala BRIN',
    level: 'lembaga-nasional',
    spheres: ['terpadu', 'atmosfer', 'hidrosfer', 'litosfer'],
    role: 'Riset ilmiah nasional kebumian, oseanografi (Arlindo), penginderaan jauh satelit, sains atmosfer, dan iklim.',
    keyOutputs: ['Riset Arlindo', 'Data satelit', 'Publikasi iklim'],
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
    summary: 'Dasar hukum penyelenggaraan pengamatan cuaca, iklim, kualitas udara, gempa bumi, tsunami, dan tanda waktu di Indonesia.',
    studentRelevance: 'Menetapkan BMKG sebagai sumber informasi resmi tunggal untuk mencegah penyebaran hoaks cuaca dan gempa.',
    url: 'https://peraturan.bpk.go.id/Details/38768/uu-no-31-tahun-2009',
  },
  {
    id: 'uu-24-2007',
    code: 'UU No. 24 Tahun 2007',
    year: 2007,
    title: 'Penanggulangan Bencana',
    spheres: ['terpadu', 'litosfer', 'atmosfer', 'hidrosfer'],
    leadAgency: 'BNPB & BPBD',
    summary: 'Mengatur tahapan mitigasi bencana geologi (gempa, erupsi, longsor) dan hidrometeorologi (banjir, kekeringan, badai).',
    studentRelevance: 'Setiap warga negara berhak mendapatkan edukasi mitigasi dan informasi risiko bencana.',
    url: 'https://peraturan.bpk.go.id/Details/39901/uu-no-24-tahun-2007',
  },
  {
    id: 'uu-17-2019',
    code: 'UU No. 17 Tahun 2019',
    year: 2019,
    title: 'Sumber Daya Air',
    spheres: ['hidrosfer'],
    leadAgency: 'Kementerian PU (Ditjen SDA)',
    summary: 'Menjamin hak rakyat atas air, mengatur konservasi sungai/akuifer, pendayagunaan adil, dan pengendalian banjir/erosi.',
    studentRelevance: 'Mendasari kewajiban menjaga daerah resapan hulu DAS dan sumur resapan di permukiman.',
    url: 'https://peraturan.bpk.go.id/Details/122742/uu-no-17-tahun-2019',
  },
  {
    id: 'uu-32-2014',
    code: 'UU No. 32 Tahun 2014',
    year: 2014,
    title: 'Kelautan',
    spheres: ['hidrosfer'],
    leadAgency: 'KKP & PUSHIDROSAL',
    summary: 'Payung hukum tata kelola ruang laut, perlindungan terumbu karang & mangrove, serta ekonomi kelautan Indonesia.',
    studentRelevance: 'Menghubungkan zona laut neritik–abisal dan kedaulatan maritim dengan prinsip Ekonomi Biru.',
    url: 'https://peraturan.bpk.go.id/Details/38672/uu-no-32-tahun-2014',
  },
  {
    id: 'uu-17-1985',
    code: 'UU No. 17 Tahun 1985',
    year: 1985,
    title: 'Ratifikasi UNCLOS 1982 (Hukum Laut Internasional)',
    spheres: ['hidrosfer'],
    leadAgency: 'Kemenlu, KKP & PUSHIDROSAL',
    summary: 'Mengesahkan status Negara Kepulauan: Laut Teritorial 12 mil, Zona Tambahan 24 mil, ZEE 200 mil, dan Landas Kontinen.',
    studentRelevance: 'Materi inti Kelas 10 Bab 6: batas kedaulatan penuh vs hak berdaulat atas kekayaan laut Nusantara.',
    url: 'https://peraturan.bpk.go.id/Details/46979/uu-no-17-tahun-1985',
  },
  {
    id: 'uu-32-2009',
    code: 'UU No. 32 Tahun 2009',
    year: 2009,
    title: 'Perlindungan dan Pengelolaan Lingkungan Hidup (PPLH)',
    spheres: ['terpadu', 'litosfer', 'atmosfer', 'hidrosfer'],
    leadAgency: 'KemenLH / BPLH',
    summary: 'Payung hukum perlindungan terpadu tanah, udara, dan air melalui AMDAL dan baku mutu lingkungan.',
    studentRelevance: 'Mewajibkan pencegahan pencemaran limbah sebelum merusak sungai, laut, dan udara.',
    url: 'https://peraturan.bpk.go.id/Details/38771/uu-no-32-tahun-2009',
  },
  {
    id: 'pp-22-2021',
    code: 'PP No. 22 Tahun 2021',
    year: 2021,
    title: 'Penyelenggaraan PPLH (Baku Mutu Air, Udara & Laut)',
    spheres: ['atmosfer', 'hidrosfer', 'litosfer'],
    leadAgency: 'KemenLH / BPLH',
    summary: 'Standar teknis baku mutu air sungai/danau/laut, baku mutu udara ambien, serta pengelolaan limbah B3.',
    studentRelevance: 'Menentukan secara ilmiah apakah sungai, teluk pesisir, atau udara kota masih sehat atau tercemar.',
    url: 'https://peraturan.bpk.go.id/Details/161852/pp-nomor-22-tahun-2021',
  },
  {
    id: 'perpres-98-2021',
    code: 'Perpres No. 98 Tahun 2021',
    year: 2021,
    title: 'Nilai Ekonomi Karbon & Mitigasi Perubahan Iklim',
    spheres: ['atmosfer'],
    leadAgency: 'KemenLH & Kementerian Terkait',
    summary: 'Mendorong penurunan emisi gas rumah kaca (CO₂ & CH₄) demi target kontribusi nasional (NDC) menghadapi pemanasan global.',
    studentRelevance: 'Langkah nyata pemerintah menjaga atmosfer dan menekan dampak kenaikan muka air laut.',
    url: 'https://peraturan.bpk.go.id/Details/187122/perpres-no-98-tahun-2021',
  },
];
