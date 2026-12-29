export type AgencySphere = 'litosfer' | 'atmosfer' | 'hidrosfer' | 'terpadu';

export type InstitutionGroup =
  | 'kementerian'
  | 'eselon-1'
  | 'unit-teknis'
  | 'lpnk'
  | 'kotama-tni-al';

export interface OrgNode {
  id: string;
  acronym: string;
  shortName: string;
  roleTitle: string;
  group: InstitutionGroup;
  agencyName: string;
  parentBody: string;
  /** Real person's full name & title only. Use null when no individual head is listed. */
  leaderName: string | null;
  /** Official office/position title (e.g. "Menteri ESDM", "Kepala BMKG"). */
  leaderTitle: string;
  /** Concise mandate/task description, strictly separated from leaderName. */
  unitDescription: string;
  keyOutputs: string[];
  sphere: AgencySphere;
  spheres: AgencySphere[];
  url: string;
  portalLabel: string;
  children?: OrgNode[];
}

export interface GovernmentAgencyItem {
  id: string;
  acronym: string;
  name: string;
  parentBody: string;
  group: InstitutionGroup;
  leaderName: string | null;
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

/**
 * Single source of truth:
 * Jalur Kementerian Teknis (5 Kementerian) -> Eselon I -> Eselon II / Unit Teknis
 * Kabinet Merah Putih (2025–2026)
 */
export const MINISTERIAL_ORG_TREE: OrgNode[] = [
  {
    id: 'kemen-esdm',
    acronym: 'ESDM',
    shortName: 'Kementerian ESDM',
    roleTitle: 'Kementerian Teknis',
    group: 'kementerian',
    agencyName: 'Kementerian Energi dan Sumber Daya Mineral (ESDM)',
    parentBody: 'Presiden RI · Kabinet Merah Putih',
    leaderName: 'Bahlil Lahadalia',
    leaderTitle: 'Menteri ESDM',
    unitDescription:
      'Merumuskan kebijakan nasional sektor energi, mineral, batubara, panas bumi, dan mitigasi bahaya geologi.',
    keyOutputs: ['Kebijakan energi & minerba', 'Data panas bumi nasional', 'Koordinasi Badan Geologi'],
    sphere: 'litosfer',
    spheres: ['litosfer', 'hidrosfer'],
    url: 'https://www.esdm.go.id/',
    portalLabel: 'esdm.go.id',
    children: [
      {
        id: 'badan-geologi',
        acronym: 'Badan Geologi',
        shortName: 'Badan Geologi',
        roleTitle: 'Eselon I',
        group: 'eselon-1',
        agencyName: 'Badan Geologi Kementerian ESDM',
        parentBody: 'Kementerian ESDM',
        leaderName: 'Dr. Lana Saria, S.Si., M.Si.',
        leaderTitle: 'Kepala Badan Geologi',
        unitDescription:
          'Melaksanakan penelitian geologi, pemetaan batuan, mineral, panas bumi, serta konservasi cekungan air tanah (akuifer) nasional.',
        keyOutputs: ['Peta Geologi Indonesia', 'Atlas Cekungan Air Tanah', 'Data panas bumi & sesar aktif'],
        sphere: 'litosfer',
        spheres: ['litosfer', 'hidrosfer'],
        url: 'https://geologi.esdm.go.id/',
        portalLabel: 'geologi.esdm.go.id',
        children: [
          {
            id: 'pvmbg',
            acronym: 'PVMBG',
            shortName: 'PVMBG (MAGMA)',
            roleTitle: 'Eselon II / Unit Teknis',
            group: 'unit-teknis',
            agencyName: 'Pusat Vulkanologi dan Mitigasi Bencana Geologi (PVMBG)',
            parentBody: 'Badan Geologi — Kementerian ESDM',
            leaderName: 'Dr. Siti Sumilah Rita Susilawati, S.T., M.Sc.',
            leaderTitle: 'Kepala PVMBG',
            unitDescription:
              'Memantau seluruh gunung api aktif Indonesia, memetakan zona kerentanan gerakan tanah (longsor), serta memberi rekomendasi mitigasi bencana geologi.',
            keyOutputs: ['MAGMA Indonesia', 'Peta KRB Gunung Api', 'Peta Kerentanan Gerakan Tanah'],
            sphere: 'litosfer',
            spheres: ['litosfer'],
            url: 'https://magma.esdm.go.id/',
            portalLabel: 'magma.esdm.go.id',
          },
        ],
      },
    ],
  },
  {
    id: 'kemen-lh',
    acronym: 'KemenLH',
    shortName: 'KemenLH / BPLH',
    roleTitle: 'Kementerian Teknis',
    group: 'kementerian',
    agencyName: 'Kementerian Lingkungan Hidup (LH) / BPLH',
    parentBody: 'Presiden RI · Kabinet Merah Putih',
    leaderName: 'Mohammad Jumhur Hidayat',
    leaderTitle: 'Menteri LH / Kepala BPLH',
    unitDescription:
      'Menjaga baku mutu udara (ISPU), mutu air sungai/laut, pengendalian emisi gas rumah kaca, serta instrumen AMDAL nasional.',
    keyOutputs: ['Kualitas Udara (ISPU)', 'Kontrol emisi GRK', 'Baku mutu lingkungan'],
    sphere: 'atmosfer',
    spheres: ['atmosfer', 'hidrosfer', 'litosfer', 'terpadu'],
    url: 'https://kemenlh.go.id/',
    portalLabel: 'kemenlh.go.id',
    children: [
      {
        id: 'deputi-ispu',
        acronym: 'ISPU & GRK',
        shortName: 'Pengendalian Pencemaran',
        roleTitle: 'Eselon I / Deputi',
        group: 'eselon-1',
        agencyName: 'Pengendalian Pencemaran & Perubahan Iklim (ISPU & GRK)',
        parentBody: 'Kementerian LH / BPLH',
        leaderName: null,
        leaderTitle: 'Deputi Bidang Tata Lingkungan & Pengendalian Pencemaran',
        unitDescription:
          'Memantau indeks standar pencemar udara (ISPU), inventarisasi emisi gas rumah kaca, dan pengendalian pencemaran air/udara.',
        keyOutputs: ['Pemantauan ISPU', 'Inventarisasi GRK', 'Rekomendasi baku mutu'],
        sphere: 'atmosfer',
        spheres: ['atmosfer', 'terpadu'],
        url: 'https://ispu.menlhk.go.id/',
        portalLabel: 'ispu.menlhk.go.id',
      },
    ],
  },
  {
    id: 'kemen-kehutanan',
    acronym: 'Kehutanan',
    shortName: 'Kemenhut',
    roleTitle: 'Kementerian Teknis',
    group: 'kementerian',
    agencyName: 'Kementerian Kehutanan',
    parentBody: 'Presiden RI · Kabinet Merah Putih',
    leaderName: 'Raja Juli Antoni, Ph.D.',
    leaderTitle: 'Menteri Kehutanan',
    unitDescription:
      'Mengelola kawasan hutan lindung, konservasi keanekaragaman hayati, serta perlindungan fungsi ekologis hulu dan serapan karbon.',
    keyOutputs: ['Tata kelola hutan lindung', 'Konservasi kawasan hutan', 'Program reboisasi nasional'],
    sphere: 'terpadu',
    spheres: ['terpadu', 'hidrosfer', 'litosfer'],
    url: 'https://www.kehutanan.go.id/',
    portalLabel: 'kehutanan.go.id',
    children: [
      {
        id: 'ditjen-pdasrh',
        acronym: 'PDASRH',
        shortName: 'Ditjen PDASRH',
        roleTitle: 'Eselon I',
        group: 'eselon-1',
        agencyName: 'Ditjen Pengelolaan Daerah Aliran Sungai & Rehabilitasi Hutan',
        parentBody: 'Kementerian Kehutanan',
        leaderName: null,
        leaderTitle: 'Direktur Jenderal PDASRH',
        unitDescription:
          'Melindungi hutan hulu daerah aliran sungai (DAS), menstabilkan lereng rawan erosi, dan mencegah banjir serta tanah longsor.',
        keyOutputs: ['Rehabilitasi hutan & lahan', 'Peta DAS kritis', 'Pengendalian erosi hulu'],
        sphere: 'hidrosfer',
        spheres: ['hidrosfer', 'litosfer'],
        url: 'https://www.kehutanan.go.id/',
        portalLabel: 'kehutanan.go.id',
      },
    ],
  },
  {
    id: 'kemen-pu',
    acronym: 'Kemen PU',
    shortName: 'Kementerian PU',
    roleTitle: 'Kementerian Teknis',
    group: 'kementerian',
    agencyName: 'Kementerian Pekerjaan Umum (PU)',
    parentBody: 'Presiden RI · Kabinet Merah Putih',
    leaderName: 'Dody Hanggodo',
    leaderTitle: 'Menteri Pekerjaan Umum',
    unitDescription:
      'Membangun dan memelihara infrastruktur strategis nasional, termasuk bendungan, jaringan irigasi, drainase, dan pengendali banjir.',
    keyOutputs: ['Infrastruktur bendungan', 'Jaringan irigasi & sungai', 'Mitigasi banjir perkotaan'],
    sphere: 'hidrosfer',
    spheres: ['hidrosfer'],
    url: 'https://pu.go.id/',
    portalLabel: 'pu.go.id',
    children: [
      {
        id: 'pu-sda',
        acronym: 'Ditjen SDA',
        shortName: 'Ditjen SDA',
        roleTitle: 'Eselon I',
        group: 'eselon-1',
        agencyName: 'Direktorat Jenderal Sumber Daya Air (SDA)',
        parentBody: 'Kementerian PU',
        leaderName: 'Mayjen TNI (Purn) Arnold A. P. Ritiauw',
        leaderTitle: 'Dirjen Sumber Daya Air',
        unitDescription:
          'Mengelola Daerah Aliran Sungai (DAS), bendungan, irigasi pertanian, pengendali banjir, dan konservasi air permukaan.',
        keyOutputs: ['Data debit sungai', 'Bendungan & embung', 'Pengendalian banjir'],
        sphere: 'hidrosfer',
        spheres: ['hidrosfer'],
        url: 'https://sda.pu.go.id/',
        portalLabel: 'sda.pu.go.id',
      },
    ],
  },
  {
    id: 'kemen-kkp',
    acronym: 'KKP',
    shortName: 'Kementerian KKP',
    roleTitle: 'Kementerian Teknis',
    group: 'kementerian',
    agencyName: 'Kementerian Kelautan dan Perikanan (KKP)',
    parentBody: 'Presiden RI · Kabinet Merah Putih',
    leaderName: 'Sakti Wahyu Trenggono',
    leaderTitle: 'Menteri Kelautan & Perikanan',
    unitDescription:
      'Mengelola tata ruang laut, kawasan konservasi terumbu karang dan mangrove, perikanan lestari, serta strategi Ekonomi Biru.',
    keyOutputs: ['Konservasi perairan', 'Ekonomi Biru', 'Data stok ikan nasional'],
    sphere: 'hidrosfer',
    spheres: ['hidrosfer'],
    url: 'https://kkp.go.id/',
    portalLabel: 'kkp.go.id',
    children: [
      {
        id: 'ditjen-pkrl',
        acronym: 'PKRL',
        shortName: 'Ditjen PKRL',
        roleTitle: 'Eselon I',
        group: 'eselon-1',
        agencyName: 'Ditjen Pengelolaan Kelautan & Ruang Laut (Ekonomi Biru)',
        parentBody: 'Kementerian Kelautan dan Perikanan',
        leaderName: null,
        leaderTitle: 'Direktur Jenderal PKRL',
        unitDescription:
          'Mengelola konservasi ekosistem pesisir termasuk terumbu karang, padang lamun, mangrove, serta penataan ruang laut Indonesia.',
        keyOutputs: ['Zonasi ruang laut', 'Konservasi terumbu & mangrove', 'Monitoring pesisir'],
        sphere: 'hidrosfer',
        spheres: ['hidrosfer'],
        url: 'https://kkp.go.id/',
        portalLabel: 'kkp.go.id',
      },
    ],
  },
];

/**
 * 4 Lembaga Pemerintah Nonkementerian (LPNK) langsung di bawah Presiden RI
 */
export const LPNK_DIRECT_AGENCIES: OrgNode[] = [
  {
    id: 'bmkg',
    acronym: 'BMKG',
    shortName: 'BMKG',
    roleTitle: 'LPNK',
    group: 'lpnk',
    agencyName: 'Badan Meteorologi, Klimatologi, dan Geofisika',
    parentBody: 'LPNK langsung di bawah Presiden RI',
    leaderName: 'Prof. Ir. Teuku Faisal Fathani, Ph.D.',
    leaderTitle: 'Kepala BMKG',
    unitDescription:
      'Otoritas utama pengamatan cuaca harian, dinamika iklim (ENSO/musim), peringatan dini hidrometeorologi, serta deteksi gempa bumi dan tsunami.',
    keyOutputs: ['Prakiraan cuaca & InfoBMKG', 'Peringatan dini tsunami & gempa', 'Buletin iklim & hujan'],
    sphere: 'atmosfer',
    spheres: ['atmosfer', 'litosfer', 'hidrosfer'],
    url: 'https://www.bmkg.go.id/',
    portalLabel: 'bmkg.go.id',
  },
  {
    id: 'bnpb',
    acronym: 'BNPB',
    shortName: 'BNPB',
    roleTitle: 'LPNK',
    group: 'lpnk',
    agencyName: 'Badan Nasional Penanggulangan Bencana',
    parentBody: 'LPNK langsung di bawah Presiden RI',
    leaderName: 'Letjen TNI Kristomei Sianturi, S.Sos., M.Si.(Han)',
    leaderTitle: 'Kepala BNPB',
    unitDescription:
      'Mengoordinasikan pencegahan, kesiapsiagaan, tanggap darurat, dan rehabilitasi bencana alam bersama BPBD daerah.',
    keyOutputs: ['Peta Risiko (inaRISK)', 'Data Bencana (DIBI)', 'Jalur evakuasi & edukasi'],
    sphere: 'terpadu',
    spheres: ['terpadu', 'litosfer', 'atmosfer', 'hidrosfer'],
    url: 'https://bnpb.go.id/',
    portalLabel: 'bnpb.go.id',
  },
  {
    id: 'big',
    acronym: 'BIG',
    shortName: 'BIG',
    roleTitle: 'LPNK',
    group: 'lpnk',
    agencyName: 'Badan Informasi Geospasial',
    parentBody: 'LPNK langsung di bawah Presiden RI',
    leaderName: 'RA Belinda Arunarwati Margono, M.Sc., IPU',
    leaderTitle: 'Kepala BIG',
    unitDescription:
      'Penyelenggara tunggal peta dasar Indonesia: peta rupabumi, garis pantai, batas wilayah darat/laut, dan elevasi digital (DEMNAS).',
    keyOutputs: ['Inageoportal / Tanah Air RI', 'Peta Rupabumi (RBI)', 'DEMNAS'],
    sphere: 'terpadu',
    spheres: ['terpadu', 'litosfer', 'hidrosfer'],
    url: 'https://tanahair.indonesia.go.id/',
    portalLabel: 'tanahair.indonesia.go.id',
  },
  {
    id: 'brin',
    acronym: 'BRIN',
    shortName: 'BRIN',
    roleTitle: 'LPNK',
    group: 'lpnk',
    agencyName: 'Badan Riset dan Inovasi Nasional',
    parentBody: 'LPNK langsung di bawah Presiden RI',
    leaderName: 'Prof. Dr. Ir. H. Arif Satria, S.P., M.Si.',
    leaderTitle: 'Kepala BRIN',
    unitDescription:
      'Riset ilmiah nasional kebumian, oseanografi (Arlindo), penginderaan jauh satelit, sains atmosfer, dan perubahan iklim.',
    keyOutputs: ['Riset Arlindo', 'Data satelit', 'Publikasi iklim'],
    sphere: 'terpadu',
    spheres: ['terpadu', 'atmosfer', 'hidrosfer', 'litosfer'],
    url: 'https://www.brin.go.id/',
    portalLabel: 'brin.go.id',
  },
];

/**
 * Kotama TNI AL di bawah Kementerian Pertahanan (terpisah dari LPNK Presiden)
 */
export const KOTAMA_DEFENSE_AGENCIES: OrgNode[] = [
  {
    id: 'pushidrosal',
    acronym: 'PUSHIDROSAL',
    shortName: 'PUSHIDROSAL',
    roleTitle: 'Kotama TNI AL · Kemenhan',
    group: 'kotama-tni-al',
    agencyName: 'Pusat Hidro-Oseanografi TNI Angkatan Laut',
    parentBody: 'Kotama TNI AL — Kementerian Pertahanan RI',
    leaderName: 'Laksamana Madya TNI Dr. Budi Purwanto, S.T., M.M.',
    leaderTitle: 'Komandan Pushidrosal',
    unitDescription:
      'Melaksanakan survei kedalaman laut (batimetri), pengamatan pasang surut serta arus laut, dan menerbitkan Peta Laut Indonesia resmi.',
    keyOutputs: ['Peta Laut (ENC)', 'Tabel pasang surut', 'Survei batimetri'],
    sphere: 'hidrosfer',
    spheres: ['hidrosfer'],
    url: 'https://www.pushidrosal.id/',
    portalLabel: 'pushidrosal.id',
  },
];

/** Flattens a hierarchical OrgNode tree into a linear list for card/directory views. */
export function flattenOrgNodes(nodes: OrgNode[]): OrgNode[] {
  const result: OrgNode[] = [];
  for (const node of nodes) {
    result.push(node);
    if (node.children && node.children.length > 0) {
      result.push(...flattenOrgNodes(node.children));
    }
  }
  return result;
}

const ALL_CANONICAL_NODES: OrgNode[] = [
  ...LPNK_DIRECT_AGENCIES,
  ...flattenOrgNodes(MINISTERIAL_ORG_TREE),
  ...KOTAMA_DEFENSE_AGENCIES,
];

function mapGroupToLevel(group: InstitutionGroup): GovernmentAgencyItem['level'] {
  if (group === 'lpnk') return 'lembaga-nasional';
  if (group === 'unit-teknis' || group === 'kotama-tni-al') return 'unit-teknis';
  return 'kementerian';
}

/**
 * Derived directory array (single source of truth — zero duplicate leader/URL records).
 */
export const INDONESIAN_AGENCIES: GovernmentAgencyItem[] = ALL_CANONICAL_NODES.map((node) => ({
  id: node.id,
  acronym: node.acronym,
  name: node.agencyName,
  parentBody: node.parentBody,
  group: node.group,
  leaderName: node.leaderName,
  leaderTitle: node.leaderTitle,
  level: mapGroupToLevel(node.group),
  spheres: node.spheres,
  role: node.unitDescription,
  keyOutputs: node.keyOutputs,
  url: node.url,
  portalLabel: node.portalLabel,
}));

export const INDONESIAN_REGULATIONS: GovernmentRegulationItem[] = [
  {
    id: 'uu-31-2009',
    code: 'UU No. 31 Tahun 2009',
    year: 2009,
    title: 'Meteorologi, Klimatologi, dan Geofisika (MKG)',
    spheres: ['atmosfer', 'litosfer', 'hidrosfer'],
    leadAgency: 'BMKG',
    summary:
      'Dasar hukum penyelenggaraan pengamatan cuaca, iklim, kualitas udara, gempa bumi, tsunami, dan tanda waktu di Indonesia.',
    studentRelevance:
      'Menetapkan BMKG sebagai sumber informasi resmi tunggal untuk mencegah penyebaran hoaks cuaca dan gempa.',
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
      'Mengatur tahapan mitigasi bencana geologi (gempa, erupsi, longsor) dan hidrometeorologi (banjir, kekeringan, badai).',
    studentRelevance:
      'Setiap warga negara berhak mendapatkan edukasi mitigasi dan informasi risiko bencana.',
    url: 'https://peraturan.bpk.go.id/Details/39901/uu-no-24-tahun-2007',
  },
  {
    id: 'uu-17-2019',
    code: 'UU No. 17 Tahun 2019',
    year: 2019,
    title: 'Sumber Daya Air',
    spheres: ['hidrosfer'],
    leadAgency: 'Kementerian PU (Ditjen SDA)',
    summary:
      'Menjamin hak rakyat atas air, mengatur konservasi sungai/akuifer, pendayagunaan adil, dan pengendalian banjir/erosi.',
    studentRelevance:
      'Mendasari kewajiban menjaga daerah resapan hulu DAS dan sumur resapan di permukiman.',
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
      'Payung hukum tata kelola ruang laut, perlindungan terumbu karang & mangrove, serta ekonomi kelautan Indonesia.',
    studentRelevance:
      'Menghubungkan zona laut neritik–abisal dan kedaulatan maritim dengan prinsip Ekonomi Biru.',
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
      'Mengesahkan status Negara Kepulauan: Laut Teritorial 12 mil, Zona Tambahan 24 mil, ZEE 200 mil, dan Landas Kontinen.',
    studentRelevance:
      'Materi inti Kelas 10 Bab 6: batas kedaulatan penuh vs hak berdaulat atas kekayaan laut Nusantara.',
    url: 'https://peraturan.bpk.go.id/Details/46979/uu-no-17-tahun-1985',
  },
  {
    id: 'uu-32-2009',
    code: 'UU No. 32 Tahun 2009',
    year: 2009,
    title: 'Perlindungan dan Pengelolaan Lingkungan Hidup (PPLH)',
    spheres: ['terpadu', 'litosfer', 'atmosfer', 'hidrosfer'],
    leadAgency: 'KemenLH / BPLH',
    summary:
      'Payung hukum perlindungan terpadu tanah, udara, dan air melalui AMDAL dan baku mutu lingkungan.',
    studentRelevance:
      'Mewajibkan pencegahan pencemaran limbah sebelum merusak sungai, laut, dan udara.',
    url: 'https://peraturan.bpk.go.id/Details/38771/uu-no-32-tahun-2009',
  },
  {
    id: 'pp-22-2021',
    code: 'PP No. 22 Tahun 2021',
    year: 2021,
    title: 'Penyelenggaraan PPLH (Baku Mutu Air, Udara & Laut)',
    spheres: ['atmosfer', 'hidrosfer', 'litosfer'],
    leadAgency: 'KemenLH / BPLH',
    summary:
      'Standar teknis baku mutu air sungai/danau/laut, baku mutu udara ambien, serta pengelolaan limbah B3.',
    studentRelevance:
      'Menentukan secara ilmiah apakah sungai, teluk pesisir, atau udara kota masih sehat atau tercemar.',
    url: 'https://peraturan.bpk.go.id/Details/161852/pp-nomor-22-tahun-2021',
  },
  {
    id: 'perpres-98-2021',
    code: 'Perpres No. 98 Tahun 2021',
    year: 2021,
    title: 'Nilai Ekonomi Karbon & Mitigasi Perubahan Iklim',
    spheres: ['atmosfer'],
    leadAgency: 'KemenLH & Kementerian Terkait',
    summary:
      'Mendorong penurunan emisi gas rumah kaca (CO₂ & CH₄) demi target kontribusi nasional (NDC) menghadapi pemanasan global.',
    studentRelevance:
      'Langkah nyata pemerintah menjaga atmosfer dan menekan dampak kenaikan muka air laut.',
    url: 'https://peraturan.bpk.go.id/Details/187122/perpres-no-98-tahun-2021',
  },
];
