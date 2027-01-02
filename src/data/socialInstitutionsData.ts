export type SocialSubjectId = 'antropologi' | 'pkn';

export type SocialDomainId =
  // Antropologi domains
  | 'budaya'
  | 'bahasa'
  | 'sosial'
  | 'hak'
  // PKN domains
  | 'konstitusi'
  | 'pertahanan'
  | 'warga'
  | 'ideologi';

export type SocialInstitutionGroup =
  | 'lembaga-tinggi'
  | 'kementerian'
  | 'eselon-1'
  | 'pertahanan-keamanan'
  | 'lpnk'
  | 'lembaga-independen';

export interface SocialDomainMeta {
  id: SocialDomainId;
  label: string;
  shortLabel: string;
  color: string;
  bg: string;
  border: string;
}

export interface SocialOrgNode {
  id: string;
  acronym: string;
  shortName: string;
  roleTitle: string;
  group: SocialInstitutionGroup;
  agencyName: string;
  parentBody: string;
  /** Real person's full name & title only. Use null when no individual head is listed. */
  leaderName: string | null;
  /** Official office/position title. */
  leaderTitle: string;
  /** Concise mandate/task description, strictly separated from leaderName. */
  unitDescription: string;
  keyOutputs: string[];
  domain: SocialDomainId;
  domains: SocialDomainId[];
  url: string;
  portalLabel: string;
  children?: SocialOrgNode[];
}

export interface SocialRegulationItem {
  id: string;
  code: string;
  year: number;
  title: string;
  domains: SocialDomainId[];
  leadAgency: string;
  summary: string;
  studentRelevance: string;
  url: string;
}

export interface SocialSubjectInstitutionDataset {
  subjectId: SocialSubjectId;
  accentColor: string;
  accentHoverColor: string;
  accentSoftBg: string;
  accentInk: string;
  pageTitle: string;
  svgTitle: string;
  svgSubtitle: string;
  exportFilename: string;
  domains: SocialDomainMeta[];
  /** Parallel high state institutions (used by PKN Trias Politika band) */
  stateBodies?: SocialOrgNode[];
  /** Ministerial / executive columns with Eselon I / technical unit children */
  ministerialTree: SocialOrgNode[];
  /** Non-ministerial (LPNK) & Independent / Oversight agencies */
  independentAgencies: SocialOrgNode[];
  regulations: SocialRegulationItem[];
  footnote: string;
}

/** Flattens a hierarchical SocialOrgNode tree into a linear list for card/directory views. */
export function flattenSocialOrgNodes(nodes: SocialOrgNode[]): SocialOrgNode[] {
  const result: SocialOrgNode[] = [];
  for (const node of nodes) {
    result.push(node);
    if (node.children && node.children.length > 0) {
      result.push(...flattenSocialOrgNodes(node.children));
    }
  }
  return result;
}

// ─────────────────────────────────────────────────────────────────────────────
// 1. ANTROPOLOGI — Lembaga Kebudayaan, Bahasa, Kerukunan, Sosial & HAM RI
// ─────────────────────────────────────────────────────────────────────────────

const ANTROPOLOGI_DOMAINS: SocialDomainMeta[] = [
  {
    id: 'budaya',
    label: 'Kebudayaan & Tradisi',
    shortLabel: 'Budaya',
    color: '#B45309',
    bg: '#FEF3C7',
    border: '#E5B567',
  },
  {
    id: 'bahasa',
    label: 'Bahasa & Kerukunan',
    shortLabel: 'Bahasa',
    color: '#0B6FA4',
    bg: '#EAF5FC',
    border: '#A6D4EE',
  },
  {
    id: 'sosial',
    label: 'Sosial & Gender',
    shortLabel: 'Sosial',
    color: '#0D7A6F',
    bg: '#E9F7F5',
    border: '#A3DBD4',
  },
  {
    id: 'hak',
    label: 'HAM, Data & Hukum',
    shortLabel: 'HAM/Data',
    color: '#7C3AED',
    bg: '#F3EEFE',
    border: '#C4B5FD',
  },
];

const ANTROPOLOGI_MINISTERIAL_TREE: SocialOrgNode[] = [
  {
    id: 'kemenbud',
    acronym: 'Kemenbud',
    shortName: 'Kementerian Kebudayaan',
    roleTitle: 'Kementerian Teknis',
    group: 'kementerian',
    agencyName: 'Kementerian Kebudayaan Republik Indonesia',
    parentBody: 'Presiden RI · Kabinet Merah Putih',
    leaderName: 'Fadli Zon',
    leaderTitle: 'Menteri Kebudayaan',
    unitDescription:
      'Merumuskan kebijakan nasional pemajuan kebudayaan, pelestarian cagar budaya, warisan budaya takbenda, serta diplomasi budaya Nusantara.',
    keyOutputs: ['Pemajuan Kebudayaan', 'Cagar Budaya Nasional', 'Warisan Budaya Takbenda'],
    domain: 'budaya',
    domains: ['budaya', 'bahasa'],
    url: 'https://kemenbud.go.id/',
    portalLabel: 'kemenbud.go.id',
    children: [
      {
        id: 'ditjen-pkt',
        acronym: 'Ditjen PKT',
        shortName: 'Ditjen Pelindungan Kebudayaan',
        roleTitle: 'Eselon I',
        group: 'eselon-1',
        agencyName: 'Direktorat Jenderal Pelindungan Kebudayaan dan Tradisi',
        parentBody: 'Kementerian Kebudayaan RI',
        leaderName: null,
        leaderTitle: 'Direktur Jenderal Pelindungan Kebudayaan & Tradisi',
        unitDescription:
          'Melindungi tradisi lisan, adat istiadat, pengetahuan tradisional, ritus, dan komunitas penghayat kepercayaan terhadap Tuhan YME.',
        keyOutputs: ['Inventarisasi adat & tradisi', 'Pelindungan cagar budaya', 'Pembinaan masyarakat adat'],
        domain: 'budaya',
        domains: ['budaya', 'hak'],
        url: 'https://kemenbud.go.id/',
        portalLabel: 'kemenbud.go.id',
      },
    ],
  },
  {
    id: 'kemendikdasmen',
    acronym: 'Kemendikdasmen',
    shortName: 'Kemendikdasmen',
    roleTitle: 'Kementerian Teknis',
    group: 'kementerian',
    agencyName: 'Kementerian Pendidikan Dasar dan Menengah',
    parentBody: 'Presiden RI · Kabinet Merah Putih',
    leaderName: "Prof. Dr. Abdul Mu'ti, M.Ed.",
    leaderTitle: 'Menteri Pendidikan Dasar & Menengah',
    unitDescription:
      'Menyelenggarakan pendidikan dasar-menengah berkarakter kebhinekaan serta membina kebijakan bahasa dan literasi nasional.',
    keyOutputs: ['Kurikulum Pendidikan Dasar-Menengah', 'Kebijakan Literasi Nasional', 'Pembinaan Kebahasaan'],
    domain: 'bahasa',
    domains: ['bahasa', 'budaya'],
    url: 'https://kemendikdasmen.go.id/',
    portalLabel: 'kemendikdasmen.go.id',
    children: [
      {
        id: 'badan-bahasa',
        acronym: 'Badan Bahasa',
        shortName: 'Badan Pengembangan Bahasa',
        roleTitle: 'Eselon I',
        group: 'eselon-1',
        agencyName: 'Badan Pengembangan dan Pembinaan Bahasa',
        parentBody: 'Kementerian Pendidikan Dasar dan Menengah',
        leaderName: null,
        leaderTitle: 'Kepala Badan Pengembangan & Pembinaan Bahasa',
        unitDescription:
          'Memetakan, mendokumentasikan, dan merevitalisasi 718 bahasa daerah di Indonesia serta membina bahasa Indonesia sebagai bahasa persatuan.',
        keyOutputs: ['Peta 718 Bahasa Daerah', 'KBBI Daring', 'Revitalisasi Bahasa Terancam Punah'],
        domain: 'bahasa',
        domains: ['bahasa', 'budaya'],
        url: 'https://badanbahasa.kemdikbud.go.id/',
        portalLabel: 'badanbahasa.kemdikbud.go.id',
      },
    ],
  },
  {
    id: 'kemenag',
    acronym: 'Kemenag',
    shortName: 'Kementerian Agama',
    roleTitle: 'Kementerian Teknis',
    group: 'kementerian',
    agencyName: 'Kementerian Agama Republik Indonesia',
    parentBody: 'Presiden RI · Kabinet Merah Putih',
    leaderName: 'Prof. Dr. K.H. Nasaruddin Umar, M.A.',
    leaderTitle: 'Menteri Agama',
    unitDescription:
      'Menyelenggarakan urusan pemerintahan di bidang agama, moderasi beragama, dan penguatan harmoni kehidupan antarumat beragama.',
    keyOutputs: ['Moderasi Beragama', 'Layanan Keagamaan', 'Pendidikan Keagamaan'],
    domain: 'bahasa',
    domains: ['bahasa', 'sosial'],
    url: 'https://kemenag.go.id/',
    portalLabel: 'kemenag.go.id',
    children: [
      {
        id: 'pkub-kemenag',
        acronym: 'PKUB',
        shortName: 'Pusat Kerukunan Umat (PKUB)',
        roleTitle: 'Eselon II / Pusat',
        group: 'eselon-1',
        agencyName: 'Pusat Kerukunan Umat Beragama (PKUB) · Survei IKUB',
        parentBody: 'Sekretariat Jenderal — Kementerian Agama RI',
        leaderName: null,
        leaderTitle: 'Kepala Pusat Kerukunan Umat Beragama',
        unitDescription:
          'Mengukur Indeks Kerukunan Umat Beragama (IKUB), membina Forum Kerukunan Umat Beragama (FKUB), dan memfasilitasi dialog lintas iman.',
        keyOutputs: ['Indeks Kerukunan (IKUB)', 'Pembinaan FKUB Daerah', 'Dialog Lintas Iman'],
        domain: 'bahasa',
        domains: ['bahasa', 'hak'],
        url: 'https://pkub.kemenag.go.id/',
        portalLabel: 'pkub.kemenag.go.id',
      },
    ],
  },
  {
    id: 'kemensos',
    acronym: 'Kemensos',
    shortName: 'Kementerian Sosial',
    roleTitle: 'Kementerian Teknis',
    group: 'kementerian',
    agencyName: 'Kementerian Sosial Republik Indonesia',
    parentBody: 'Presiden RI · Kabinet Merah Putih',
    leaderName: 'Drs. H. Saifullah Yusuf',
    leaderTitle: 'Menteri Sosial',
    unitDescription:
      'Menangani ketimpangan sosial, perlindungan kelompok rentan, rehabilitasi sosial, dan pemberdayaan komunitas adat terpencil (KAT).',
    keyOutputs: ['Perlindungan Sosial', 'Pemberdayaan KAT', 'Data Terpadu Kesejahteraan Sosial'],
    domain: 'sosial',
    domains: ['sosial'],
    url: 'https://kemensos.go.id/',
    portalLabel: 'kemensos.go.id',
    children: [
      {
        id: 'ditjen-dayasos',
        acronym: 'Ditjen Dayasos',
        shortName: 'Ditjen Pemberdayaan Sosial',
        roleTitle: 'Eselon I',
        group: 'eselon-1',
        agencyName: 'Direktorat Jenderal Pemberdayaan Sosial',
        parentBody: 'Kementerian Sosial RI',
        leaderName: null,
        leaderTitle: 'Direktur Jenderal Pemberdayaan Sosial',
        unitDescription:
          'Melaksanakan pemberdayaan Komunitas Adat Terpencil (KAT), penguatan kesetiakawanan sosial, dan pencegahan eksklusi sosial.',
        keyOutputs: ['Program Pemberdayaan KAT', 'Kearifan Lokal & Solidaritas', 'Penguatan Potensi Sosial'],
        domain: 'sosial',
        domains: ['sosial', 'budaya'],
        url: 'https://kemensos.go.id/',
        portalLabel: 'kemensos.go.id',
      },
    ],
  },
  {
    id: 'kemenpppa',
    acronym: 'KemenPPPA',
    shortName: 'Kementerian PPPA',
    roleTitle: 'Kementerian Teknis',
    group: 'kementerian',
    agencyName: 'Kementerian Pemberdayaan Perempuan dan Perlindungan Anak',
    parentBody: 'Presiden RI · Kabinet Merah Putih',
    leaderName: 'Arifatul Choiri Fauzi',
    leaderTitle: 'Menteri PPPA',
    unitDescription:
      'Mengawal kesetaraan gender, pemberdayaan perempuan dalam ruang sosial-ekonomi, serta perlindungan hak anak dari kekerasan dan diskriminasi.',
    keyOutputs: ['Indeks Pembangunan Gender (IPG)', 'Pengarusutamaan Gender (PUG)', 'Perlindungan Anak'],
    domain: 'sosial',
    domains: ['sosial', 'hak'],
    url: 'https://www.kemenpppa.go.id/',
    portalLabel: 'kemenpppa.go.id',
    children: [
      {
        id: 'deputi-gender',
        acronym: 'Deputi KG',
        shortName: 'Deputi Kesetaraan Gender',
        roleTitle: 'Eselon I / Deputi',
        group: 'eselon-1',
        agencyName: 'Deputi Bidang Kesetaraan Gender',
        parentBody: 'Kementerian PPPA RI',
        leaderName: null,
        leaderTitle: 'Deputi Bidang Kesetaraan Gender',
        unitDescription:
          'Mengoordinasikan pelaksanaan Inpres No. 9/2000 tentang Pengarusutamaan Gender (PUG) di kementerian, lembaga, dan pemerintah daerah.',
        keyOutputs: ['Kebijakan PUG Nasional', 'Analisis Ketimpangan Gender', 'Advokasi Kesetaraan'],
        domain: 'sosial',
        domains: ['sosial', 'hak'],
        url: 'https://www.kemenpppa.go.id/',
        portalLabel: 'kemenpppa.go.id',
      },
    ],
  },
];

const ANTROPOLOGI_INDEPENDENT_AGENCIES: SocialOrgNode[] = [
  {
    id: 'bps-ant',
    acronym: 'BPS',
    shortName: 'Badan Pusat Statistik (BPS)',
    roleTitle: 'LPNK · Presiden RI',
    group: 'lpnk',
    agencyName: 'Badan Pusat Statistik Republik Indonesia',
    parentBody: 'LPNK langsung di bawah Presiden RI (UU 16/1997)',
    leaderName: 'Dr. Amalia Adininggar Widyasanti, S.T., M.Si., M.Eng.',
    leaderTitle: 'Kepala BPS',
    unitDescription:
      'Menyelenggarakan Sensus Penduduk nasional termasuk pendataan 1.340 suku bangsa, angka Rasio Gini (ketimpangan ekonomi), dan indeks demografi.',
    keyOutputs: ['Sensus 1.340 Suku Bangsa', 'Data Rasio Gini Nasional', 'Statistik Kesejahteraan Rakyat'],
    domain: 'hak',
    domains: ['hak', 'sosial', 'budaya'],
    url: 'https://www.bps.go.id/',
    portalLabel: 'bps.go.id',
  },
  {
    id: 'komnasham-ant',
    acronym: 'Komnas HAM',
    shortName: 'Komnas HAM RI',
    roleTitle: 'Lembaga Independen',
    group: 'lembaga-independen',
    agencyName: 'Komisi Nasional Hak Asasi Manusia Republik Indonesia',
    parentBody: 'Lembaga Negara Independen (UU 39/1999 & UU 40/2008)',
    leaderName: 'Anis Hidayah',
    leaderTitle: 'Ketua Komnas HAM',
    unitDescription:
      'Mengawasi segala bentuk diskriminasi ras, etnis, agama, dan gender serta memediasi konflik sosial berbasis hak asasi manusia.',
    keyOutputs: ['Pengawasan UU 40/2008', 'Pemantauan Konflik Sosial', 'Edukasi Anti-Diskriminasi'],
    domain: 'hak',
    domains: ['hak', 'sosial'],
    url: 'https://www.komnasham.go.id/',
    portalLabel: 'komnasham.go.id',
  },
  {
    id: 'mkri-ant',
    acronym: 'MKRI',
    shortName: 'Mahkamah Konstitusi RI',
    roleTitle: 'Yudikatif Independen',
    group: 'lembaga-independen',
    agencyName: 'Mahkamah Konstitusi Republik Indonesia',
    parentBody: 'Lembaga Tinggi Negara Yudikatif (UUD NRI 1945)',
    leaderName: 'Dr. Suhartoyo, S.H., M.H.',
    leaderTitle: 'Ketua Mahkamah Konstitusi RI',
    unitDescription:
      'Menguji konstitusionalitas undang-undang terhadap UUD 1945, termasuk Putusan MK 97/2016 yang menjamin hak sipil penghayat kepercayaan.',
    keyOutputs: ['Putusan MK 97/PUU-XIV/2016', 'Uji Materiil Konstitusi', 'Pelindungan Hak Konstitusional'],
    domain: 'hak',
    domains: ['hak', 'budaya'],
    url: 'https://www.mkri.id/',
    portalLabel: 'mkri.id',
  },
];

const ANTROPOLOGI_REGULATIONS: SocialRegulationItem[] = [
  {
    id: 'uud-28d-28i',
    code: 'UUD NRI 1945 Pasal 28D & 28I',
    year: 1945,
    title: 'Kesetaraan di Hadapan Hukum, Hak Budaya & Bebas Diskriminasi',
    domains: ['hak', 'budaya'],
    leadAgency: 'MKRI & Komnas HAM',
    summary:
      'Menjamin pengakuan, perlindungan, dan kepastian hukum yang adil serta penghormatan terhadap identitas budaya dan hak masyarakat tradisional.',
    studentRelevance:
      'Fondasi konstitusional Antropologi Kelas 10 bahwa setiap warga dari suku, agama, ras, dan gender mana pun memiliki kedudukan setara.',
    url: 'https://www.mkri.id/public/content/infoumum/regulation/pdf/UUD45%20ASLI.pdf',
  },
  {
    id: 'uu-40-2008',
    code: 'UU No. 40 Tahun 2008',
    year: 2008,
    title: 'Penghapusan Diskriminasi Ras dan Etnis',
    domains: ['hak', 'sosial'],
    leadAgency: 'Komnas HAM & Pemerintah RI',
    summary:
      'Melarang segala bentuk pembedaan, pengecualian, atau pembatasan berdasarkan ras dan etnis dalam bidang sipil, politik, ekonomi, dan budaya.',
    studentRelevance:
      'Menjadi instrumen hukum nyata untuk melawan etnosentrisme ekstrem, stereotip, dan prasangka antarkelompok di masyarakat multikultural.',
    url: 'https://peraturan.bpk.go.id/Details/39081/uu-no-40-tahun-2008',
  },
  {
    id: 'uu-16-1997',
    code: 'UU No. 16 Tahun 1997',
    year: 1997,
    title: 'Statistik (Sensus Penduduk & Kemajemukan Suku)',
    domains: ['hak', 'sosial'],
    leadAgency: 'Badan Pusat Statistik (BPS)',
    summary:
      'Dasar hukum penyelenggaraan sensus nasional oleh BPS yang memetakan 1.340 suku bangsa, komposisi agama, serta tingkat ketimpangan (Rasio Gini).',
    studentRelevance:
      'Menunjukkan bagaimana data etnografi dan statistik resmi dipakai negara untuk merancang kebijakan sosial yang adil.',
    url: 'https://peraturan.bpk.go.id/Details/45922/uu-no-16-tahun-1997',
  },
  {
    id: 'uu-11-2009',
    code: 'UU No. 11 Tahun 2009',
    year: 2009,
    title: 'Kesejahteraan Sosial',
    domains: ['sosial'],
    leadAgency: 'Kementerian Sosial RI',
    summary:
      'Mengatur penyelenggaraan rehabilitasi sosial, jaminan sosial, pemberdayaan sosial, dan perlindungan bagi kelompok rentan serta komunitas adat terpencil.',
    studentRelevance:
      'Menghubungkan materi stratifikasi & ketimpangan sosial dengan tanggung jawab negara dalam pemberdayaan masyarakat.',
    url: 'https://peraturan.bpk.go.id/Details/38577/uu-no-11-tahun-2009',
  },
  {
    id: 'uu-24-2009-ant',
    code: 'UU No. 24 Tahun 2009',
    year: 2009,
    title: 'Bendera, Bahasa, dan Lambang Negara serta Lagu Kebangsaan',
    domains: ['bahasa', 'budaya'],
    leadAgency: 'Kemendikdasmen (Badan Bahasa)',
    summary:
      'Mengatur kedudukan bahasa Indonesia sebagai bahasa persatuan sekaligus kewajiban negara mengembangkan dan melindungi 718 bahasa daerah.',
    studentRelevance:
      'Menjelaskan peran bahasa sebagai unsur utama kebudayaan sekaligus jembatan integrasi bangsa di tengah keberagaman.',
    url: 'https://peraturan.bpk.go.id/Details/38661/uu-no-24-tahun-2009',
  },
  {
    id: 'inpres-9-2000',
    code: 'Inpres No. 9 Tahun 2000',
    year: 2000,
    title: 'Pengarusutamaan Gender dalam Pembangunan Nasional',
    domains: ['sosial', 'hak'],
    leadAgency: 'Kementerian PPPA RI',
    summary:
      'Menginstruksikan seluruh kementerian dan pemerintah daerah mengintegrasikan perspektif kesetaraan gender dalam perencanaan dan evaluasi kebijakan.',
    studentRelevance:
      'Membantu siswa membedakan konsep jenis kelamin biologis dan konstruksi sosial gender dalam kajian Antropologi.',
    url: 'https://peraturan.bpk.go.id/Details/77220/inpres-no-9-tahun-2000',
  },
  {
    id: 'putusan-mk-97-2016',
    code: 'Putusan MK 97/PUU-XIV/2016',
    year: 2017,
    title: 'Pengakuan Hak Administratif Penghayat Kepercayaan di KTP-el',
    domains: ['hak', 'budaya'],
    leadAgency: 'Mahkamah Konstitusi RI & Kemendagri',
    summary:
      'Memutuskan bahwa penganut aliran kepercayaan terhadap Tuhan YME berhak dicantumkan statusnya secara setara pada kolom agama di KTP-el dan KK.',
    studentRelevance:
      'Contoh nyata dinamika pluralisme dan perlindungan hukum bagi kelompok minoritas budaya/kepercayaan di Indonesia.',
    url: 'https://www.mkri.id/index.php?page=web.Putusan&id=1&kat=1&cari=97%2FPUU-XIV%2F2016',
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// 2. PENDIDIKAN PANCASILA (PKN) — Trias Politika, Pertahanan & Ideologi NKRI
// ─────────────────────────────────────────────────────────────────────────────

const PKN_DOMAINS: SocialDomainMeta[] = [
  {
    id: 'konstitusi',
    label: 'Konstitusi & Lembaga',
    shortLabel: 'Konstitusi',
    color: '#BE123C',
    bg: '#FFF1F2',
    border: '#FDA4AF',
  },
  {
    id: 'pertahanan',
    label: 'Pertahanan & Bela Negara',
    shortLabel: 'Pertahanan',
    color: '#1E3A8A',
    bg: '#EFF6FF',
    border: '#93C5FD',
  },
  {
    id: 'warga',
    label: 'Warga Negara & Ekonomi',
    shortLabel: 'Warga/Ekon',
    color: '#0D7A6F',
    bg: '#E9F7F5',
    border: '#A3DBD4',
  },
  {
    id: 'ideologi',
    label: 'Ideologi & Pengawasan',
    shortLabel: 'Ideologi',
    color: '#B45309',
    bg: '#FEF3C7',
    border: '#E5B567',
  },
];

const PKN_STATE_BODIES: SocialOrgNode[] = [
  {
    id: 'mpr-ri',
    acronym: 'MPR RI',
    shortName: 'MPR RI',
    roleTitle: 'Lembaga Negara Sejajar',
    group: 'lembaga-tinggi',
    agencyName: 'Majelis Permusyawaratan Rakyat Republik Indonesia',
    parentBody: 'Lembaga Negara Sejajar · UUD NRI 1945 (Pasal 2–3)',
    leaderName: 'H. Ahmad Muzani',
    leaderTitle: 'Ketua MPR RI',
    unitDescription:
      'Berwenang mengubah dan menetapkan UUD NRI 1945 serta melantik Presiden dan Wakil Presiden hasil pemilu.',
    keyOutputs: ['Ketetapan Perubahan UUD', 'Pelantikan Presiden & Wapres', 'Sosialisasi Empat Pilar MPR'],
    domain: 'konstitusi',
    domains: ['konstitusi', 'ideologi'],
    url: 'https://www.mpr.go.id/',
    portalLabel: 'mpr.go.id',
  },
  {
    id: 'dpr-ri',
    acronym: 'DPR RI',
    shortName: 'DPR RI',
    roleTitle: 'Legislatif Sejajar',
    group: 'lembaga-tinggi',
    agencyName: 'Dewan Perwakilan Rakyat Republik Indonesia',
    parentBody: 'Lembaga Negara Sejajar · UUD NRI 1945 (Pasal 20)',
    leaderName: 'Dr. (H.C.) Puan Maharani',
    leaderTitle: 'Ketua DPR RI',
    unitDescription:
      'Memegang kekuasaan membentuk undang-undang (legislasi), menetapkan APBN (anggaran), serta mengawasi jalannya pemerintahan.',
    keyOutputs: ['Pembentukan Undang-Undang', 'Penetapan APBN', 'Pengawasan Eksekutif'],
    domain: 'konstitusi',
    domains: ['konstitusi', 'warga'],
    url: 'https://www.dpr.go.id/',
    portalLabel: 'dpr.go.id',
  },
  {
    id: 'presiden-ri',
    acronym: 'Presiden RI',
    shortName: 'Presiden RI',
    roleTitle: 'Eksekutif · Kepala Negara',
    group: 'lembaga-tinggi',
    agencyName: 'Presiden Republik Indonesia · Kabinet Merah Putih',
    parentBody: 'Lembaga Negara Sejajar · UUD NRI 1945 (Pasal 4–15)',
    leaderName: 'Prabowo Subianto',
    leaderTitle: 'Presiden Republik Indonesia',
    unitDescription:
      'Memegang kekuasaan pemerintahan (eksekutif), memimpin kementerian negara, dan memegang kekuasaan tertinggi atas TNI (AD, AL, AU).',
    keyOutputs: ['Penyelenggaraan Pemerintahan', 'Pengajuan RUU & Perppu', 'Komando Tertinggi Pertahanan'],
    domain: 'konstitusi',
    domains: ['konstitusi', 'pertahanan', 'warga'],
    url: 'https://www.presidenri.go.id/',
    portalLabel: 'presidenri.go.id',
  },
  {
    id: 'mkri-pkn',
    acronym: 'MKRI',
    shortName: 'Mahkamah Konstitusi RI',
    roleTitle: 'Yudikatif Sejajar',
    group: 'lembaga-tinggi',
    agencyName: 'Mahkamah Konstitusi Republik Indonesia',
    parentBody: 'Lembaga Negara Sejajar · UUD NRI 1945 (Pasal 24C)',
    leaderName: 'Dr. Suhartoyo, S.H., M.H.',
    leaderTitle: 'Ketua Mahkamah Konstitusi RI',
    unitDescription:
      'Mengawal konstitusi melalui uji materiil undang-undang terhadap UUD 1945, memutus sengketa kewenangan lembaga negara, dan perselisihan pemilu.',
    keyOutputs: ['Pengujian UU terhadap UUD', 'Sengketa Kewenangan Lembaga', 'Sengketa Hasil Pemilu'],
    domain: 'konstitusi',
    domains: ['konstitusi', 'ideologi'],
    url: 'https://www.mkri.id/',
    portalLabel: 'mkri.id',
  },
];

const PKN_MINISTERIAL_TREE: SocialOrgNode[] = [
  {
    id: 'kemhan',
    acronym: 'Kemhan RI',
    shortName: 'Kementerian Pertahanan',
    roleTitle: 'Kementerian · Presiden',
    group: 'kementerian',
    agencyName: 'Kementerian Pertahanan Republik Indonesia',
    parentBody: 'Presiden RI · Kabinet Merah Putih',
    leaderName: 'Sjafrie Sjamsoeddin',
    leaderTitle: 'Menteri Pertahanan RI',
    unitDescription:
      'Merumuskan kebijakan umum pertahanan negara, strategi pertahanan semesta, dan pembinaan potensi pertahanan nasional.',
    keyOutputs: ['Buku Putih Pertahanan', 'Kebijakan Bela Negara', 'Komponen Cadangan (Komcad)'],
    domain: 'pertahanan',
    domains: ['pertahanan'],
    url: 'https://www.kemhan.go.id/',
    portalLabel: 'kemhan.go.id',
    children: [
      {
        id: 'ditjen-pothan',
        acronym: 'Ditjen Pothan',
        shortName: 'Ditjen Potensi Pertahanan',
        roleTitle: 'Eselon I · Bela Negara',
        group: 'eselon-1',
        agencyName: 'Direktorat Jenderal Potensi Pertahanan (Bela Negara)',
        parentBody: 'Kementerian Pertahanan RI',
        leaderName: null,
        leaderTitle: 'Direktur Jenderal Potensi Pertahanan',
        unitDescription:
          'Membina kesadaran Bela Negara bagi pelajar dan masyarakat serta mengelola Komponen Cadangan & Pendukung (Pasal 27 Ayat 3 UUD 1945).',
        keyOutputs: ['Program Kesadaran Bela Negara', 'Pembinaan Komcad', 'Industri Pertahanan'],
        domain: 'pertahanan',
        domains: ['pertahanan', 'warga'],
        url: 'https://www.kemhan.go.id/pothan/',
        portalLabel: 'kemhan.go.id/pothan',
      },
    ],
  },
  {
    id: 'kemenkum',
    acronym: 'Kemenkum RI',
    shortName: 'Kementerian Hukum RI',
    roleTitle: 'Kementerian · Presiden',
    group: 'kementerian',
    agencyName: 'Kementerian Hukum Republik Indonesia',
    parentBody: 'Presiden RI · Kabinet Merah Putih',
    leaderName: 'Dr. Supratman Andi Agtas, S.H., M.H.',
    leaderTitle: 'Menteri Hukum RI',
    unitDescription:
      'Menyelenggarakan perumusan peraturan perundang-undangan nasional, administrasi hukum umum, dan layanan pewarganegaraan (UU 12/2006).',
    keyOutputs: ['Harmonisasi Peraturan UU', 'Layanan Kewarganegaraan', 'Pembinaan Hukum Nasional'],
    domain: 'warga',
    domains: ['warga', 'konstitusi'],
    url: 'https://www.kemenkum.go.id/',
    portalLabel: 'kemenkum.go.id',
    children: [
      {
        id: 'ditjen-ahu',
        acronym: 'Ditjen AHU',
        shortName: 'Ditjen AHU (Kewarganegaraan)',
        roleTitle: 'Eselon I · UU 12/2006',
        group: 'eselon-1',
        agencyName: 'Direktorat Jenderal Administrasi Hukum Umum (Kewarganegaraan)',
        parentBody: 'Kementerian Hukum RI',
        leaderName: null,
        leaderTitle: 'Direktur Jenderal Administrasi Hukum Umum',
        unitDescription:
          'Mengelola status kewarganegaraan RI, naturalisasi, kewarganegaraan ganda terbatas anak, serta administrasi badan hukum.',
        keyOutputs: ['Naturalisasi WNA → WNI', 'Status Kewarganegaraan Ganda Terbatas', 'Database Hukum Umum'],
        domain: 'warga',
        domains: ['warga'],
        url: 'https://ahu.go.id/',
        portalLabel: 'ahu.go.id',
      },
    ],
  },
  {
    id: 'kemenkop',
    acronym: 'Kemenkop RI',
    shortName: 'Kementerian Koperasi RI',
    roleTitle: 'Kementerian · Presiden',
    group: 'kementerian',
    agencyName: 'Kementerian Koperasi Republik Indonesia',
    parentBody: 'Presiden RI · Kabinet Merah Putih',
    leaderName: 'Dr. Ferry Juliantono, S.E., Ak., M.Si.',
    leaderTitle: 'Menteri Koperasi RI',
    unitDescription:
      'Menguatkan koperasi sebagai soko guru perekonomian nasional berbasis asas kekeluargaan dan demokrasi ekonomi sesuai Pasal 33 UUD NRI 1945.',
    keyOutputs: ['Penguatan Koperasi Nasional', 'Ekonomi Kerakyatan Pasal 33', 'Modernisasi Koperasi'],
    domain: 'warga',
    domains: ['warga', 'ideologi'],
    url: 'https://kop.go.id/',
    portalLabel: 'kop.go.id',
    children: [
      {
        id: 'deputi-koperasi',
        acronym: 'Deputi Kop',
        shortName: 'Deputi Kelembagaan Koperasi',
        roleTitle: 'Eselon I · Pasal 33',
        group: 'eselon-1',
        agencyName: 'Deputi Bidang Kelembagaan & Pengembangan Koperasi',
        parentBody: 'Kementerian Koperasi RI',
        leaderName: null,
        leaderTitle: 'Deputi Bidang Kelembagaan Koperasi',
        unitDescription:
          'Membina tata kelola koperasi desa, koperasi pelajar/sekolah, dan ekosistem usaha bersama yang berkeadilan sosial.',
        keyOutputs: ['Tata Kelola Koperasi', 'Koperasi Desa & Sekolah', 'Pendampingan Usaha Bersama'],
        domain: 'warga',
        domains: ['warga'],
        url: 'https://kop.go.id/',
        portalLabel: 'kop.go.id',
      },
    ],
  },
  {
    id: 'tni-ri',
    acronym: 'TNI',
    shortName: 'Tentara Nasional Indonesia',
    roleTitle: 'Pertahanan · Pasal 30',
    group: 'pertahanan-keamanan',
    agencyName: 'Tentara Nasional Indonesia (TNI AD, TNI AL, TNI AU)',
    parentBody: 'Langsung di bawah Presiden RI · Sishankamrata (Pasal 30 Ayat 2)',
    leaderName: 'Jenderal TNI Agus Subiyanto',
    leaderTitle: 'Panglima TNI',
    unitDescription:
      'Alat negara di bidang pertahanan yang bertugas mempertahankan, melindungi, dan memelihara keutuhan serta kedaulatan NKRI.',
    keyOutputs: ['Pertahanan Kedaulatan NKRI', 'Operasi Militer Selain Perang', 'Komponen Utama Sishankamrata'],
    domain: 'pertahanan',
    domains: ['pertahanan'],
    url: 'https://tni.mil.id/',
    portalLabel: 'tni.mil.id',
    children: [
      {
        id: 'polri-ri',
        acronym: 'Polri',
        shortName: 'Kepolisian Negara RI (Polri)',
        roleTitle: 'Keamanan · Pasal 30',
        group: 'pertahanan-keamanan',
        agencyName: 'Kepolisian Negara Republik Indonesia (Polri)',
        parentBody: 'Langsung di bawah Presiden RI · Sishankamrata (Pasal 30 Ayat 4)',
        leaderName: 'Jenderal Pol. Suyudi Ario Seto',
        leaderTitle: 'Kepala Kepolisian Negara RI (Kapolri)',
        unitDescription:
          'Alat negara penjaga keamanan dan ketertiban masyarakat (Kamtibmas), pelindung, pengayom, pelayan masyarakat, serta penegak hukum.',
        keyOutputs: ['Pemeliharaan Kamtibmas', 'Penegakan Hukum', 'Pelayanan & Perlindungan Warga'],
        domain: 'pertahanan',
        domains: ['pertahanan', 'warga'],
        url: 'https://polri.go.id/',
        portalLabel: 'polri.go.id',
      },
    ],
  },
];

const PKN_INDEPENDENT_AGENCIES: SocialOrgNode[] = [
  {
    id: 'bpip-ri',
    acronym: 'BPIP',
    shortName: 'BPIP (Ideologi Pancasila)',
    roleTitle: 'Lembaga · Perpres 7/2018',
    group: 'lpnk',
    agencyName: 'Badan Pembinaan Ideologi Pancasila (BPIP)',
    parentBody: 'Bertanggung jawab langsung kepada Presiden RI (Perpres 7/2018)',
    leaderName: 'Prof. Drs. K.H. Yudian Wahyudi, M.A., Ph.D.',
    leaderTitle: 'Kepala BPIP',
    unitDescription:
      'Merumuskan arah kebijakan, standardisasi materi, dan koordinasi pembinaan ideologi Pancasila bagi penyelenggara negara dan masyarakat.',
    keyOutputs: ['Pembinaan Ideologi Pancasila', 'Buku Teks Utama Pendidikan Pancasila', 'Pembinaan Paskibraka'],
    domain: 'ideologi',
    domains: ['ideologi', 'konstitusi'],
    url: 'https://bpip.go.id/',
    portalLabel: 'bpip.go.id',
  },
  {
    id: 'komnasham-pkn',
    acronym: 'Komnas HAM',
    shortName: 'Komnas HAM RI',
    roleTitle: 'Pengawas Independen',
    group: 'lembaga-independen',
    agencyName: 'Komisi Nasional Hak Asasi Manusia Republik Indonesia',
    parentBody: 'Lembaga Negara Independen · UU No. 39 Tahun 1999',
    leaderName: 'Anis Hidayah',
    leaderTitle: 'Ketua Komnas HAM',
    unitDescription:
      'Melaksanakan pengkajian, penelitian, penyuluhan, pemantauan, dan mediasi hak asasi manusia agar hak konstitusional warga negara terlindungi.',
    keyOutputs: ['Pemantauan & Mediasi HAM', 'Rekomendasi Kebijakan HAM', 'Pendidikan HAM Warga'],
    domain: 'ideologi',
    domains: ['ideologi', 'warga'],
    url: 'https://www.komnasham.go.id/',
    portalLabel: 'komnasham.go.id',
  },
  {
    id: 'ombudsman-ri',
    acronym: 'Ombudsman RI',
    shortName: 'Ombudsman RI',
    roleTitle: 'Pengawas Independen',
    group: 'lembaga-independen',
    agencyName: 'Ombudsman Republik Indonesia',
    parentBody: 'Lembaga Negara Independen · UU No. 37 Tahun 2008',
    leaderName: 'Nuzran Joher',
    leaderTitle: 'Ketua Ombudsman RI',
    unitDescription:
      'Mengawasi penyelenggaraan pelayanan publik oleh instansi pemerintah dan BUMN agar bebas maladministrasi serta menjamin hak warga negara.',
    keyOutputs: ['Pengawasan Pelayanan Publik', 'Penanganan Laporan Maladministrasi', 'Opini Kepatuhan Instansi'],
    domain: 'ideologi',
    domains: ['ideologi', 'warga'],
    url: 'https://ombudsman.go.id/',
    portalLabel: 'ombudsman.go.id',
  },
];

const PKN_REGULATIONS: SocialRegulationItem[] = [
  {
    id: 'uud-1945-pkn',
    code: 'UUD NRI 1945 (Pasal 26, 27–30, 33, 36A)',
    year: 1945,
    title: 'Kewarganegaraan, Bela Negara, Demokrasi Ekonomi & Lambang Negara',
    domains: ['konstitusi', 'pertahanan', 'warga'],
    leadAgency: 'MPR RI, DPR RI, Presiden RI & MKRI',
    summary:
      'Konstitusi tertinggi NKRI yang menetapkan status warga negara (Pasal 26), hak & kewajiban bela negara (Pasal 27–30), ekonomi Pancasila (Pasal 33), serta Garuda Pancasila & Bhinneka Tunggal Ika (Pasal 36A).',
    studentRelevance:
      'Rujukan utama PKN Kelas 10 Bab 3 & Bab 4 tentang hak-kewajiban warga negara, integrasi nasional, dan sistem pertahanan semesta.',
    url: 'https://www.mkri.id/public/content/infoumum/regulation/pdf/UUD45%20ASLI.pdf',
  },
  {
    id: 'uu-12-2006',
    code: 'UU No. 12 Tahun 2006',
    year: 2006,
    title: 'Kewarganegaraan Republik Indonesia',
    domains: ['warga', 'konstitusi'],
    leadAgency: 'Kementerian Hukum RI (Ditjen AHU)',
    summary:
      'Mengatur syarat memperoleh dan kehilangan kewarganegaraan RI berdasarkan asas ius sanguinis, ius soli terbatas, kewarganegaraan tunggal, dan kewarganegaraan ganda terbatas bagi anak.',
    studentRelevance:
      'Menjelaskan secara konkret bagaimana status WNI diperoleh sejak lahir maupun melalui naturalisasi biasa dan istimewa.',
    url: 'https://peraturan.bpk.go.id/Details/40176/uu-no-12-tahun-2006',
  },
  {
    id: 'uu-24-2009-pkn',
    code: 'UU No. 24 Tahun 2009',
    year: 2009,
    title: 'Bendera, Bahasa, dan Lambang Negara serta Lagu Kebangsaan',
    domains: ['konstitusi', 'ideologi'],
    leadAgency: 'Pemerintah RI & BPIP',
    summary:
      'Mengatur tata cara penghormatan dan penggunaan Sang Merah Putih, Bahasa Indonesia, Garuda Pancasila bersemboyan Bhinneka Tunggal Ika, dan Indonesia Raya.',
    studentRelevance:
      'Menanamkan kesadaran identitas nasional dan etika penggunaan simbol kedaulatan NKRI di sekolah dan ruang publik.',
    url: 'https://peraturan.bpk.go.id/Details/38661/uu-no-24-tahun-2009',
  },
  {
    id: 'uu-3-2002',
    code: 'UU No. 3 Tahun 2002',
    year: 2002,
    title: 'Pertahanan Negara (Sishankamrata)',
    domains: ['pertahanan'],
    leadAgency: 'Kementerian Pertahanan RI & TNI',
    summary:
      'Menetapkan Sistem Pertahanan dan Keamanan Rakyat Semesta dengan TNI sebagai komponen utama serta warga negara, sumber daya alam, dan sarana prasarana sebagai komponen cadangan dan pendukung.',
    studentRelevance:
      'Menunjukkan bahwa Bela Negara bukan hanya tugas militer, melainkan juga kontribusi pelajar melalui prestasi, disiplin, dan ketahanan ideologi.',
    url: 'https://peraturan.bpk.go.id/Details/44421/uu-no-3-tahun-2002',
  },
  {
    id: 'perpres-7-2018',
    code: 'Perpres No. 7 Tahun 2018',
    year: 2018,
    title: 'Badan Pembinaan Ideologi Pancasila (BPIP)',
    domains: ['ideologi'],
    leadAgency: 'BPIP',
    summary:
      'Membentuk BPIP di bawah Presiden RI untuk mengoordinasikan pembinaan ideologi Pancasila secara terencana, menyeluruh, dan berkelanjutan di seluruh sektor.',
    studentRelevance:
      'Dasar kelembagaan penguatan nilai-nilai Pancasila dalam kurikulum sekolah, Paskibraka, dan kehidupan berbangsa.',
    url: 'https://peraturan.bpk.go.id/Details/73578/perpres-no-7-tahun-2018',
  },
  {
    id: 'uu-37-2008',
    code: 'UU No. 37 Tahun 2008',
    year: 2008,
    title: 'Ombudsman Republik Indonesia',
    domains: ['ideologi', 'warga'],
    leadAgency: 'Ombudsman RI',
    summary:
      'Memberikan mandat independen kepada Ombudsman RI untuk mengawasi kualitas pelayanan publik dan melindungi warga negara dari tindakan maladministrasi.',
    studentRelevance:
      'Contoh nyata mekanisme checks and balances dan perlindungan hak warga negara dalam layanan publik sehari-hari.',
    url: 'https://peraturan.bpk.go.id/Details/39073/uu-no-37-tahun-2008',
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// EXPORTED DATASETS BY SUBJECT
// ─────────────────────────────────────────────────────────────────────────────

export const SOCIAL_INSTITUTION_DATASETS: Record<
  SocialSubjectId,
  SocialSubjectInstitutionDataset
> = {
  antropologi: {
    subjectId: 'antropologi',
    accentColor: '#B45309',
    accentHoverColor: '#92400E',
    accentSoftBg: '#FEF3C7',
    accentInk: '#92400E',
    pageTitle: 'Regulasi & Struktur Lembaga Antropologi RI',
    svgTitle: 'Bagan Struktur Lembaga Kebudayaan, Sosial & HAM Republik Indonesia',
    svgSubtitle:
      'Kabinet Merah Putih (2025–2026) · Kementerian Teknis (5), LPNK Statistik (1) & Lembaga Independen (2)',
    exportFilename: 'struktur-lembaga-antropologi-ri.png',
    domains: ANTROPOLOGI_DOMAINS,
    ministerialTree: ANTROPOLOGI_MINISTERIAL_TREE,
    independentAgencies: ANTROPOLOGI_INDEPENDENT_AGENCIES,
    regulations: ANTROPOLOGI_REGULATIONS,
    footnote:
      'Catatan: Nama pejabat mencerminkan susunan Kabinet Merah Putih dan pimpinan lembaga negara hasil pembaruan resmi tahun 2025–2026. Untuk unit Eselon I/II yang tidak menampilkan nama individu, jabatan struktural ditampilkan terpisah dari uraian tugas.',
  },
  pkn: {
    subjectId: 'pkn',
    accentColor: '#BE123C',
    accentHoverColor: '#9F1239',
    accentSoftBg: '#FFF1F2',
    accentInk: '#9F1239',
    pageTitle: 'Regulasi & Struktur Lembaga Negara NKRI (PKN)',
    svgTitle: 'Bagan Struktur Trias Politika, Pertahanan & Pembinaan Ideologi NKRI',
    svgSubtitle:
      'UUD NRI 1945 & Kabinet Merah Putih (2025–2026) · Lembaga Sejajar (4), Eksekutif & Sishankamrata (4) & Pembinaan/Pengawasan (3)',
    exportFilename: 'struktur-lembaga-negara-pkn-ri.png',
    domains: PKN_DOMAINS,
    stateBodies: PKN_STATE_BODIES,
    ministerialTree: PKN_MINISTERIAL_TREE,
    independentAgencies: PKN_INDEPENDENT_AGENCIES,
    regulations: PKN_REGULATIONS,
    footnote:
      'Catatan: Struktur mengikuti UUD NRI Tahun 1945 (hubungan sejajar checks and balances antar-lembaga negara) dan susunan Kabinet Merah Putih 2025–2026. TNI dan Polri berada langsung di bawah Presiden RI sesuai Pasal 30 UUD NRI 1945.',
  },
};
