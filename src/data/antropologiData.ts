export interface SocialFactItem {
  id: string;
  chapter: 'bab2' | 'bab3' | 'bab4';
  title: string;
  category: string;
  detail: string;
  sourceLabel: string;
  sourceUrl: string;
}

export interface SocialTimelineItem {
  id: string;
  period: string;
  title: string;
  chapter: 'bab2' | 'bab3' | 'bab4';
  summary: string;
  keyInsight: string;
}

export interface SocialInstitutionItem {
  id: string;
  name: string;
  shortName: string;
  role: string;
  category: 'diferensiasi' | 'stratifikasi' | 'lintas';
  regulation: string;
  url: string;
}

export interface SocialReferenceItem {
  id: string;
  category: 'bab2' | 'bab3' | 'bab4' | 'lintas';
  title: string;
  publisher: string;
  description: string;
  url: string;
}

export interface DifferentiationForm {
  id: string;
  title: string;
  basis: string;
  summary: string;
  indonesiaExample: string;
  localSorongContext: string;
  accent: string;
}

export interface StratificationLayer {
  id: string;
  level: number;
  label: string;
  examples: string;
  characteristics: string;
  accessLevel: string;
  color: string;
}

export const ANTROPOLOGI_DIFF_FORMS: DifferentiationForm[] = [
  {
    id: 'ras',
    title: 'Ras (Ciri Fisik / Fenotipe)',
    basis: 'Ciri Fisik',
    summary:
      'Pengelompokan manusia berdasarkan ciri fisik bawaan seperti warna kulit, tekstur rambut, bentuk mata, dan postur tubuh. Antropologi biologis modern (AAA & AABA) membuktikan 99,9% DNA manusia identik sehingga ras bukan dasar hierarki.',
    indonesiaExample:
      'Malayan Mongoloid (Proto & Deutro Melayu), Papua Melanesoid, Asiatic Mongoloid, Weddoid (Sakai/Kubu/Mentawai), dan keturunan Kaukasoid.',
    localSorongContext:
      'Kota Sorong menjadi ruang perjumpaan harmonis ras Papua Melanesoid, Malayan Mongoloid, dan pendatang Nusantara lainnya.',
    accent: '#9A6B16',
  },
  {
    id: 'etnis',
    title: 'Etnis / Suku Bangsa',
    basis: 'Ciri Budaya',
    summary:
      'Golongan manusia yang terikat kesadaran dan identitas kesatuan kebudayaan serta bahasa daerah. Sensus Penduduk 2010 BPS mencatat sekitar 1.340 suku bangsa dan Kemendikdasmen mencatat 718 bahasa daerah.',
    indonesiaExample:
      'Jawa (40,22%), Sunda (15,50%), Batak (3,58%), Bugis-Makassar-Toraja (3,22%), Madura (3,03%), dan ratusan suku Nusantara lainnya.',
    localSorongContext:
      'Papua menyimpan 428 bahasa daerah (~60% kekayaan bahasa Indonesia), termasuk bahasa asli Suku Moi di Kota & Kabupaten Sorong.',
    accent: '#5C7A4A',
  },
  {
    id: 'klan',
    title: 'Klan & Sistem Kekerabatan',
    basis: 'Ciri Budaya & Genealogis',
    summary:
      'Kesatuan kerabat luas dari satu nenek moyang bersama. Di Indonesia terdapat tiga sistem setara: Patrilineal (ayah), Matrilineal (ibu), dan Parental/Bilateral (ayah & ibu seimbang).',
    indonesiaExample:
      'Patrilineal: Batak (marga), Bali, Maluku (fam), Papua. Matrilineal: Minangkabau (mamak & Bundo Kanduang). Parental: Jawa & Sunda.',
    localSorongContext:
      'Suku Moi di Sorong & Raja Ampat mengenal sistem klan gelet patrilineal, sementara Suku Biak mengenal sistem keret.',
    accent: '#B45309',
  },
  {
    id: 'agama',
    title: 'Agama & Penghayat Kepercayaan',
    basis: 'Ciri Budaya & Nilai Sakral',
    summary:
      'Sistem keyakinan dan norma moral yang menyatukan umat. Berdasarkan data Dukcapil Kemendagri 2025, Indonesia menaungi 6 agama resmi dan Penghayat Kepercayaan (diakui setara lewat Putusan MK No. 97/PUU-XIV/2016).',
    indonesiaExample:
      'Islam, Kristen Protestan, Katolik, Hindu, Buddha, Konghucu, serta Penghayat Kepercayaan terhadap Tuhan YME.',
    localSorongContext:
      'IKUB 2025 mencapai 77,89 (Toleransi 88,82, Kesetaraan 79,35, namun Kebersamaan 65,49) — mengajak kita melangkah dari toleransi pasif ke kolaborasi aktif.',
    accent: '#0D7A6F',
  },
  {
    id: 'profesi',
    title: 'Profesi & Pembagian Kerja',
    basis: 'Ciri Sosial',
    summary:
      'Diferensiasi fungsional berdasarkan keahlian dan peran kerja. Data Sakernas BPS Agustus 2026 mencatat 147,99 juta penduduk bekerja: pertanian (28,20%), perdagangan (17,86%), dan industri pengolahan (13,75%), ditambah ±24,6 juta pekerja gig (Kemenaker 2025).',
    indonesiaExample:
      'Pekerja sektor informal mencapai 57,93% (85,73 juta) dibanding formal 42,07% (62,25 juta) — semua profesi sah setara secara fungsional, namun pekerja informal rentan tanpa jaminan sosial layak.',
    localSorongContext:
      'Di Sorong, nelayan pesisir, pekerja pelabuhan/migas, guru, tenaga kesehatan, dan pedagang mama-mama Papua saling bergantung.',
    accent: '#0B6FA4',
  },
  {
    id: 'gender',
    title: 'Gender & Peran Sosial',
    basis: 'Ciri Sosial & Budaya',
    summary:
      'Ann Oakley (1972), Mansour Fakih (2005), dan Anthony Giddens memisahkan seks (kodrat biologis) dari gender (peran sosial-budaya yang dinamis dan dapat berubah).',
    indonesiaExample:
      'Bundo Kanduang (Minangkabau) mengelola harta pusaka tinggi dan musyawarah nagari; Rohana Kudus (Kerajinan Amai Setia, 1912) mempelopori kemandirian ekonomi dan jurnalisme perempuan.',
    localSorongContext:
      'Mama-mama Papua di Pasar Remu Kota Sorong (termasuk perempuan Suku Kokoda) menjadi pilar ekonomi keluarga sekaligus kepemimpinan komunitas.',
    accent: '#7C3AED',
  },
];

export const ANTROPOLOGI_KINSHIP_TABLE = [
  {
    system: 'Patrilineal',
    lineage: 'Garis keturunan ayah (laki-laki)',
    rules: 'Marga/klan diwariskan dari ayah; kepemimpinan adat & pewarisan tanah ulayat sering dikelola laki-laki.',
    examples: 'Suku Moi (gelet), Biak (keret), Dani, Asmat, Batak (marga), Bali, Maluku (fam)',
  },
  {
    system: 'Matrilineal',
    lineage: 'Garis keturunan ibu (perempuan)',
    rules: 'Anak masuk klan ibu; harta pusaka tinggi diwariskan lewat perempuan dengan pendampingan mamak & Bundo Kanduang.',
    examples: 'Suku Minangkabau (Sumatra Barat — terbesar di dunia)',
  },
  {
    system: 'Parental / Bilateral',
    lineage: 'Garis ayah & ibu seimbang',
    rules: 'Tidak terikat marga unilateral; anak laki-laki & perempuan setara dalam hubungan kerabat dan warisan.',
    examples: 'Suku Jawa, Sunda, Bugis-Makassar modern, masyarakat perkotaan',
  },
];

export const ANTROPOLOGI_IKUB_2025 = [
  { label: 'Toleransi', score: 88.82, color: '#16A34A', note: 'Saling menghargai & tidak mengganggu ibadah.' },
  { label: 'Kesetaraan', score: 79.35, color: '#0B6FA4', note: 'Akses hak & layanan warga relatif merata.' },
  { label: 'Kebersamaan', score: 65.49, color: '#D97706', note: 'Kolaborasi aktif lintas iman masih perlu ditingkatkan.' },
  { label: 'Skor IKUB Total', score: 77.89, color: '#9A6B16', note: 'Rekor tertinggi sejak pengukuran 2015.' },
];

export const ANTROPOLOGI_STRATIFICATION_SYSTEMS: Record<
  'tertutup' | 'terbuka' | 'campuran',
  {
    title: string;
    mobilityLabel: string;
    summary: string;
    example: string;
    layers: StratificationLayer[];
  }
> = {
  tertutup: {
    title: 'Stratifikasi Tertutup (Closed System)',
    mobilityLabel: 'Mobilitas vertikal sangat terbatas',
    summary:
      'Kedudukan sosial diwariskan sejak lahir (ascribed status) dan hampir tidak dapat berpindah seumur hidup. Contoh klasik adalah sistem kasta kaku.',
    example: 'Sistem kasta klasik di India; tatanan wangsa tradisional di Bali (sebagai pembanding emik).',
    layers: [
      { id: 'c1', level: 1, label: 'Lapisan Puncak (Keturunan Tertinggi)', examples: 'Golongan bangsawan / pemuka ritual warisan', characteristics: 'Akses khusus ditentukan garis kelahiran.', accessLevel: 'Eksklusif', color: '#78350F' },
      { id: 'c2', level: 2, label: 'Lapisan Menengah (Ksatria / Administrator)', examples: 'Pemimpin wilayah & penjaga keamanan tradisional', characteristics: 'Batas perkawinan & peran adat ketat.', accessLevel: 'Terbatas', color: '#B45309' },
      { id: 'c3', level: 3, label: 'Lapisan Bawah (Pekerja & Rakyat Biasa)', examples: 'Petani, perajin, dan pelayan tradisional', characteristics: 'Sulit naik lapisan meski berprestasi.', accessLevel: 'Terikat lahir', color: '#D97706' },
    ],
  },
  terbuka: {
    title: 'Stratifikasi Terbuka (Open System)',
    mobilityLabel: 'Mobilitas vertikal tinggi (achieved status)',
    summary:
      'Kedudukan dapat diraih melalui usaha, pendidikan, keterampilan, dan prestasi. Namun ketimpangan akses pendidikan & ekonomi tetap dapat menjadi hambatan nyata.',
    example: 'Masyarakat kelas modern perkotaan di Indonesia.',
    layers: [
      { id: 'o1', level: 1, label: 'Kelas Atas', examples: 'Pemilik usaha besar, eksekutif puncak, ilmuwan ternama', characteristics: 'Penguasaan aset, modal, & jaringan luas.', accessLevel: 'Sangat tinggi', color: '#14532D' },
      { id: 'o2', level: 2, label: 'Kelas Menengah', examples: 'Guru, dokter, ASN, insinyur, wirausaha UMKM mapan', characteristics: 'Mobilitas lewat pendidikan tinggi & sertifikasi.', accessLevel: 'Sedang–tinggi', color: '#15803D' },
      { id: 'o3', level: 3, label: 'Kelas Bawah', examples: 'Buruh harian, pekerja informal, nelayan/petani kecil', characteristics: 'Rentan hambatan biaya pendidikan & akses digital.', accessLevel: 'Terbatas (perlu dukungan)', color: '#65A30D' },
    ],
  },
  campuran: {
    title: 'Stratifikasi Campuran (Mixed System)',
    mobilityLabel: 'Kombinasi keturunan & usaha pribadi',
    summary:
      'Sebagian aspek kedudukan ditentukan oleh garis keturunan/adat (tertutup), tetapi ruang mobilitas tetap terbuka lewat pendidikan, pekerjaan, atau jabatan modern.',
    example: 'Masyarakat yang menghormati gelar adat/bangsawan sekaligus membuka akses pendidikan & jabatan publik.',
    layers: [
      { id: 'm1', level: 1, label: 'Elite Adat & Profesional', examples: 'Tokoh adat bergelar + sarjana/pejabat modern', characteristics: 'Memadukan kehormatan tradisional & prestasi.', accessLevel: 'Tinggi', color: '#1E3A8A' },
      { id: 'm2', level: 2, label: 'Lapisan Menengah Dinamis', examples: 'Warga berpendidikan tinggi yang naik lewat profesi', characteristics: 'Bebas naik dalam karier ekonomi/birokrasi.', accessLevel: 'Sedang', color: '#0B6FA4' },
      { id: 'm3', level: 3, label: 'Lapisan Dasar', examples: 'Warga umum non-bangsawan dengan akses terbatas', characteristics: 'Masih perlu beasiswa & kesetaraan kesempatan.', accessLevel: 'Menengah–rendah', color: '#38BDF8' },
    ],
  },
};

export const ANTROPOLOGI_HISTORY_TIMELINE: SocialTimelineItem[] = [
  {
    id: 'ant-tl-1',
    period: 'Masa Kerajaan Nusantara',
    title: 'Pelapisan Feodal & Tatanan Adat',
    chapter: 'bab3',
    summary: 'Kerajaan Hindu-Buddha dan Islam membentuk stratifikasi feodal: raja dan bangsawan di puncak, pejabat kerajaan di tengah, rakyat dan petani di lapisan bawah.',
    keyInsight: 'Tanah, gelar keturunan, dan kesetiaan menjadi penentu utama kedudukan sosial.',
  },
  {
    id: 'ant-tl-2',
    period: 'Era Kolonial Hindia Belanda',
    title: 'Pelapisan Berbasis Ras (Segregasi)',
    chapter: 'bab3',
    summary: 'Pemerintah kolonial membagi penduduk secara hierarkis: golongan Eropa, Timur Asing, dan Pribumi — menciptakan ketimpangan akses pendidikan dan hukum.',
    keyInsight: 'Membuktikan bagaimana kekuasaan politik dapat mengubah perbedaan fisik menjadi ketidaksetaraan struktural.',
  },
  {
    id: 'ant-tl-3',
    period: 'Pasca Kemerdekaan 1945',
    title: 'Tumbuhnya Kelas Menengah Baru',
    chapter: 'bab3',
    summary: 'Kemerdekaan menghapus segregasi rasial kolonial secara hukum. Pendidikan, birokrasi, dan pembangunan membuka saluran mobilitas vertikal yang lebih luas.',
    keyInsight: 'Pendidikan menjadi tangga utama mobilitas sosial antargenerasi.',
  },
  {
    id: 'ant-tl-4',
    period: 'Putusan MK No. 97/PUU-XIV/2016',
    title: 'Pengakuan Kesetaraan Penghayat',
    chapter: 'bab2',
    summary: 'Mahkamah Konstitusi membatalkan pengosongan kolom agama pada KTP-el bagi Penghayat Kepercayaan terhadap Tuhan YME.',
    keyInsight: 'Tonggak penting diferensiasi sosial yang setara dalam hak sipil dan layanan publik.',
  },
  {
    id: 'ant-tl-5',
    period: 'SP2020 & Data 2024–2025',
    title: 'Pemetaan 1.340 Suku, 718 Bahasa & IKUB 77,89',
    chapter: 'bab2',
    summary: 'Long Form SP2020 BPS dan laporan Kemenag 2025 memetakan profil keragaman budaya serta capaian rekor Indeks Kerukunan Umat Beragama 77,89.',
    keyInsight: 'Tantangan masa kini adalah mengubah toleransi pasif menjadi kolaborasi aktif lintas kelompok.',
  },
];

export const ANTROPOLOGI_FACTS: SocialFactItem[] = [
  { id: 'af-1', chapter: 'bab2', category: 'Biologi & Ras', title: '99,9% DNA Manusia Identik', detail: 'American Anthropological Association (AAA) dan AABA menegaskan seluruh manusia modern (Homo sapiens) berbagi sekitar 99,9% DNA sama. Perbedaan warna kulit hanyalah adaptasi iklim gradual (clinal).', sourceLabel: 'AAA Statement on Race', sourceUrl: 'https://americananthro.org/about/policies/statement-on-race/' },
  { id: 'af-2', chapter: 'bab2', category: 'Bahasa Daerah', title: '428 dari 718 Bahasa Daerah Ada di Papua', detail: 'Badan Pengembangan dan Pembinaan Bahasa mencatat Indonesia memiliki 718 bahasa daerah, dengan sekitar 90% berada di kawasan timur termasuk 428 bahasa di Tanah Papua.', sourceLabel: 'Badan Bahasa Kemendikdasmen', sourceUrl: 'https://petabahasa.kemdikbud.go.id/' },
  { id: 'af-3', chapter: 'bab2', category: 'Suku Bangsa', title: 'Sekitar 1.340 Suku Bangsa di Nusantara', detail: 'Berdasarkan Sensus Penduduk BPS, Indonesia menaungi ±1.340 suku bangsa. Suku Jawa mencakup sekitar 40,22% penduduk disusul Sunda (15,50%) dan Batak (3,58%).', sourceLabel: 'BPS Indonesia', sourceUrl: 'https://www.bps.go.id/' },
  { id: 'af-4', chapter: 'bab2', category: 'Kekerabatan', title: 'Minangkabau: Matrilineal Terbesar Dunia', detail: 'Masyarakat Minangkabau di Sumatra Barat merupakan komunitas penganut sistem kekerabatan matrilineal terbesar di dunia, di mana harta pusaka tinggi diwariskan lewat garis ibu.', sourceLabel: 'Kemendikdasmen Budaya', sourceUrl: 'https://kebudayaan.kemdikbud.go.id/' },
  { id: 'af-5', chapter: 'bab2', category: 'Kearifan Sorong', title: 'Sistem Klan Gelet pada Suku Moi', detail: 'Di Kota dan Kabupaten Sorong serta Raja Ampat, masyarakat adat Moi mewariskan marga patrilineal (gelet) yang mengatur hak pakai dan tanggung jawab menjaga tanah adat.', sourceLabel: 'Aman / Antropologi Papua', sourceUrl: 'https://aman.or.id/' },
  { id: 'af-6', chapter: 'bab2', category: 'Kerukunan', title: 'Skor Toleransi 88,82 vs Kebersamaan 65,49', detail: 'Laporan IKUB Kemenag 2025 mencatat rekor 77,89. Namun skor Kebersamaan terpaut >23 poin di bawah Toleransi — tanda perlunya lebih banyak kerja sama aktif lintas iman.', sourceLabel: 'Kementerian Agama RI', sourceUrl: 'https://kemenag.go.id/' },
  { id: 'af-7', chapter: 'bab2', category: 'Hukum Kesetaraan', title: 'Putusan MK 97/2016 Hak Penghayat', detail: 'Putusan MK No. 97/PUU-XIV/2016 memastikan warga Penghayat Kepercayaan memperoleh pengakuan setara pada kolom administrasi kependudukan KTP-el.', sourceLabel: 'Mahkamah Konstitusi RI', sourceUrl: 'https://www.mkri.id/' },
  { id: 'af-8', chapter: 'bab2', category: 'Teori', title: 'Diferensiasi Fungsional, Adat & Tingkatan', detail: 'Diferensiasi fungsional muncul dari pembagian kerja, adat dari aturan komunitas, dan tingkatan dari distribusi barang/jasa terbatas tanpa hierarki martabat manusia.', sourceLabel: 'Rumah Belajar Kemendikdasmen', sourceUrl: 'https://belajar.kemdikbud.go.id/' },
  { id: 'af-9', chapter: 'bab3', category: 'Dasar Pelapisan', title: 'Empat Ukuran Utama Stratifikasi', detail: 'Kekayaan, kekuasaan, kehormatan, dan ilmu pengetahuan adalah empat dasar utama stratifikasi yang kerap saling memperkuat satu sama lain.', sourceLabel: 'BPS Statistik Sosial', sourceUrl: 'https://www.bps.go.id/' },
  { id: 'af-10', chapter: 'bab3', category: 'Proses', title: 'Alamiah vs Sengaja Disusun', detail: 'Stratifikasi alamiah tumbuh dari penghormatan usia/kebijaksanaan, sedangkan yang disengaja dirancang lewat hukum, organisasi, dan pangkat (misal TNI/Polri dan birokrasi).', sourceLabel: 'Perpusnas RI', sourceUrl: 'https://www.perpusnas.go.id/' },
  { id: 'af-11', chapter: 'bab3', category: 'Perspektif Emik', title: 'Wangsa Bali ≠ Kasta Kaku India', detail: 'Antropologi menekankan perspektif emik: memahami tatanan wangsa tradisional di Bali sesuai makna lokalnya, bukan menyamaratakannya secara kaku dengan sistem kasta India.', sourceLabel: 'Britannica Anthropology', sourceUrl: 'https://www.britannica.com/science/social-stratification' },
  { id: 'af-12', chapter: 'bab3', category: 'Mobilitas Sosial', title: 'Pendidikan: Saluran Mobilitas Utama', detail: 'Pendidikan formal dan beasiswa merupakan saluran mobilitas vertikal naik (social climbing) paling efektif di masyarakat kelas modern terbuka.', sourceLabel: 'Kemendikdasmen Beasiswa', sourceUrl: 'https://pip.kemdikbud.go.id/' },
  { id: 'af-13', chapter: 'bab3', category: 'Politik', title: 'Demokrasi Dapat Dibayangi Oligarki', detail: 'Stratifikasi politik terbagi menjadi tipe kasta, oligarkis, dan demokratis. Dalam praktik, demokrasi perlu diawasi agar keputusan publik tidak dikuasai segelintir elite ekonomi.', sourceLabel: 'Kompaspedia / MKRI', sourceUrl: 'https://www.mkri.id/' },
  { id: 'af-14', chapter: 'bab3', category: 'Sejarah RI', title: 'Dampak Stratifikasi Kolonial 3 Golongan', detail: 'Pembagian hukum kolonial (Eropa, Timur Asing, Pribumi) meninggalkan warisan ketimpangan akses pendidikan yang baru perlahan dipulihkan pasca kemerdekaan.', sourceLabel: 'ANRI Arsip Nasional', sourceUrl: 'https://www.anri.go.id/' },
  { id: 'af-15', chapter: 'bab3', category: 'Keadilan Sosial', title: 'Kesetaraan Kesempatan vs Hasil Sama', detail: 'Keadilan sosial tidak berarti hasil semua orang sama persis, melainkan menghapus hambatan tidak adil agar setiap warga punya peluang layak berkembang.', sourceLabel: 'UNDP Human Development', sourceUrl: 'https://hdr.undp.org/' },
  { id: 'af-16', chapter: 'bab3', category: 'Etika Riset', title: 'Anonimitas dalam Etnografi Mini', detail: 'Dalam projek kajian struktur sosial, siswa wajib menghormati privasi narasumber, meminta persetujuan sukarela, dan tidak menyudutkan kelompok mana pun.', sourceLabel: 'AAA Ethics Statement', sourceUrl: 'https://americananthro.org/about/policies/' },
];

export const ANTROPOLOGI_INSTITUTIONS: SocialInstitutionItem[] = [
  { id: 'ai-1', name: 'Badan Pusat Statistik (BPS)', shortName: 'BPS', role: 'Menyajikan data resmi suku bangsa, bahasa daerah, ketimpangan ekonomi (Rasio Gini), dan kemiskinan.', category: 'lintas', regulation: 'UU No. 16 Tahun 1997 tentang Statistik', url: 'https://www.bps.go.id/' },
  { id: 'ai-2', name: 'Komisi Nasional Hak Asasi Manusia', shortName: 'Komnas HAM', role: 'Mengawasi dan mencegah diskriminasi ras, etnis, agama, serta pelanggaran hak kesetaraan warga.', category: 'diferensiasi', regulation: 'UU No. 40 Tahun 2008 tentang Penghapusan Diskriminasi Ras dan Etnis', url: 'https://www.komnasham.go.id/' },
  { id: 'ai-3', name: 'Kementerian Pemberdayaan Perempuan & PA', shortName: 'KemenPPPA', role: 'Mendorong kesetaraan gender dan perlindungan hak perempuan serta anak dalam kehidupan sosial.', category: 'diferensiasi', regulation: 'Inpres No. 9 Tahun 2000 (Pengarusutamaan Gender)', url: 'https://www.kemenpppa.go.id/' },
  { id: 'ai-4', name: 'Kementerian Sosial RI', shortName: 'Kemensos', role: 'Menangani kesejahteraan sosial, perlindungan kelompok rentan, dan pemberdayaan komunitas.', category: 'stratifikasi', regulation: 'UU No. 11 Tahun 2009 tentang Kesejahteraan Sosial', url: 'https://kemensos.go.id/' },
  { id: 'ai-5', name: 'Badan Pengembangan & Pembinaan Bahasa', shortName: 'Badan Bahasa', role: 'Memetakan dan merevitalisasi 718 bahasa daerah termasuk 428 bahasa di Tanah Papua.', category: 'diferensiasi', regulation: 'UU No. 24 Tahun 2009', url: 'https://petabahasa.kemdikbud.go.id/' },
  { id: 'ai-6', name: 'Mahkamah Konstitusi RI', shortName: 'MKRI', role: 'Menjaga konstitusionalitas hak setara warga negara (termasuk Putusan MK 97/2016 tentang Penghayat).', category: 'lintas', regulation: 'UUD NRI 1945 Pasal 28D & 28I', url: 'https://www.mkri.id/' },
];

export const ANTROPOLOGI_REFERENCES: SocialReferenceItem[] = [
  // Bab 2 (9)
  { id: 'ar-2-1', category: 'bab2', title: 'Peta Bahasa Daerah Indonesia', publisher: 'Badan Bahasa', description: 'Pemetaan 718 bahasa daerah Nusantara termasuk Papua Barat Daya.', url: 'https://petabahasa.kemdikbud.go.id/' },
  { id: 'ar-2-2', category: 'bab2', title: 'AAA Statement on Race', publisher: 'American Anthropological Assoc.', description: 'Kajian ilmiah bahwa ras adalah konstruksi sosial, bukan hierarki biologis.', url: 'https://americananthro.org/about/policies/statement-on-race/' },
  { id: 'ar-2-3', category: 'bab2', title: 'AABA Statement on Race & Racism', publisher: 'AABA', description: 'Penjelasan genetika modern tentang 99,9% kesamaan DNA manusia.', url: 'https://bioanth.org/about/position-statements/aapa-statement-race-and-racism-2019/' },
  { id: 'ar-2-4', category: 'bab2', title: 'Direktorat Jenderal Kebudayaan', publisher: 'Kemendikdasmen', description: 'Katalog warisan budaya takbenda, suku, dan adat Nusantara.', url: 'https://kebudayaan.kemdikbud.go.id/' },
  { id: 'ar-2-5', category: 'bab2', title: 'Kementerian Agama — Kerukunan Umat', publisher: 'Kemenag RI', description: 'Publikasi Indeks Kerukunan Umat Beragama (IKUB) dan moderasi beragama.', url: 'https://kemenag.go.id/' },
  { id: 'ar-2-6', category: 'bab2', title: 'Putusan MK No. 97/PUU-XIV/2016', publisher: 'Mahkamah Konstitusi RI', description: 'Arsip putusan kesetaraan administrasi bagi Penghayat Kepercayaan.', url: 'https://www.mkri.id/' },
  { id: 'ar-2-7', category: 'bab2', title: 'Komnas HAM — Anti-Diskriminasi', publisher: 'Komnas HAM', description: 'Edukasi pencegahan stereotip, rasisme, dan diskriminasi etnis.', url: 'https://www.komnasham.go.id/' },
  { id: 'ar-2-8', category: 'bab2', title: 'KemenPPPA — Kesetaraan Gender', publisher: 'KemenPPPA', description: 'Materi dan statistik kesetaraan gender di Indonesia.', url: 'https://www.kemenpppa.go.id/' },
  { id: 'ar-2-9', category: 'bab2', title: 'Aliansi Masyarakat Adat Nusantara', publisher: 'AMAN', description: 'Profil komunitas adat Nusantara termasuk hak ulayat Papua.', url: 'https://aman.or.id/' },
  // Bab 3 (9)
  { id: 'ar-3-1', category: 'bab3', title: 'Statistik Ketimpangan & Rasio Gini', publisher: 'BPS', description: 'Data ekonomi-sosial pelapisan kesejahteraan penduduk Indonesia.', url: 'https://www.bps.go.id/' },
  { id: 'ar-3-2', category: 'bab3', title: 'Social Stratification Overview', publisher: 'Britannica', description: 'Konsep kelas, kasta, status, dan mobilitas sosial secara global.', url: 'https://www.britannica.com/science/social-stratification' },
  { id: 'ar-3-3', category: 'bab3', title: 'Social Mobility Research', publisher: 'Britannica', description: 'Mobilitas vertikal naik/turun dan horizontal dalam masyarakat modern.', url: 'https://www.britannica.com/topic/social-mobility' },
  { id: 'ar-3-4', category: 'bab3', title: 'OpenStax Introduction to Sociology', publisher: 'OpenStax (Rice Univ.)', description: 'Bab terbuka gratis tentang stratifikasi sosial dan ketimpangan global.', url: 'https://openstax.org/books/introduction-sociology-3e/pages/9-1-what-is-social-stratification' },
  { id: 'ar-3-5', category: 'bab3', title: 'Human Development Reports', publisher: 'UNDP', description: 'Indeks Pembangunan Manusia (IPM) & ketimpangan peluang hidup.', url: 'https://hdr.undp.org/' },
  { id: 'ar-3-6', category: 'bab3', title: 'Program Indonesia Pintar (Beasiswa)', publisher: 'Kemendikdasmen', description: 'Saluran mobilitas sosial lewat akses pendidikan.', url: 'https://pip.kemdikbud.go.id/' },
  { id: 'ar-3-7', category: 'bab3', title: 'Kementerian Sosial RI', publisher: 'Kemensos', description: 'Program perlindungan dan pemberdayaan sosial inklusif.', url: 'https://kemensos.go.id/' },
  { id: 'ar-3-8', category: 'bab3', title: 'Arsip Nasional RI (Sejarah Kolonial)', publisher: 'ANRI', description: 'Sumber sejarah pelapisan sosial masa kolonial hingga kemerdekaan.', url: 'https://www.anri.go.id/' },
  { id: 'ar-3-9', category: 'bab3', title: 'World Bank — Poverty & Equity', publisher: 'World Bank', description: 'Analisis mobilitas ekonomi dan pengurangan ketimpangan.', url: 'https://www.worldbank.org/en/topic/poverty' },
  // Lintas (9)
  { id: 'ar-l-1', category: 'lintas', title: 'Sistem Informasi Buku Kemendikdasmen', publisher: 'SIBI', description: 'Buku teks resmi Antropologi & Sosiologi Kurikulum Merdeka.', url: 'https://buku.kemdikbud.go.id/' },
  { id: 'ar-l-2', category: 'lintas', title: 'Perpustakaan Nasional RI', publisher: 'Perpusnas', description: 'Koleksi digital kebudayaan dan ilmu sosial Indonesia.', url: 'https://www.perpusnas.go.id/' },
  { id: 'ar-l-3', category: 'lintas', title: 'Smithsonian Center for Folklife', publisher: 'Smithsonian', description: 'Dokumentasi keragaman budaya dan tradisi dunia.', url: 'https://folklife.si.edu/' },
  { id: 'ar-l-4', category: 'lintas', title: 'UNESCO Cultural Diversity', publisher: 'UNESCO', description: 'Standar pelestarian keberagaman budaya dan bahasa dunia.', url: 'https://www.unesco.org/en/culture' },
  { id: 'ar-l-5', category: 'lintas', title: 'Portal Satu Data Indonesia', publisher: 'Bappenas', description: 'Akses terbuka dataset demografi dan kesejahteraan daerah.', url: 'https://data.go.id/' },
  { id: 'ar-l-6', category: 'lintas', title: 'BPS Provinsi Papua Barat Daya', publisher: 'BPS PBD', description: 'Data lokal kependudukan & pendidikan Kota Sorong.', url: 'https://papuabarat.bps.go.id/' },
  { id: 'ar-l-7', category: 'lintas', title: 'JDIH Nasional (UU Kesetaraan)', publisher: 'BPHN', description: 'Basis data resmi Undang-Undang RI terkait HAM & sosial.', url: 'https://jdihn.go.id/' },
  { id: 'ar-l-8', category: 'lintas', title: 'Royal Anthropological Institute', publisher: 'RAI', description: 'Panduan pengenalan metode penelitian etnografi.', url: 'https://therai.org.uk/' },
  { id: 'ar-l-9', category: 'lintas', title: 'BPIP — Nilai Kebangsaan', publisher: 'BPIP', description: 'Rujukan penerapan nilai kemanusiaan dan keadilan sosial.', url: 'https://bpip.go.id/' },
];

export interface AntropologiGlossaryItem {
  term: string;
  chapter: 'Bab 2' | 'Bab 3';
  definition: string;
  example: string;
}

export interface AntropologiEthicsStep {
  step: number;
  title: string;
  principle: string;
  doAction: string;
  avoidAction: string;
}

export const ANTROPOLOGI_GLOSSARY: AntropologiGlossaryItem[] = [
  { term: 'Diferensiasi Sosial', chapter: 'Bab 2', definition: 'Penggolongan masyarakat secara horizontal/setara berdasarkan ciri fisik, budaya, atau sosial tanpa jenjang tinggi–rendah.', example: 'Perbedaan suku Moi, Biak, Jawa, dan Batak di Kota Sorong.' },
  { term: 'Ras (Fenotipe)', chapter: 'Bab 2', definition: 'Klasifikasi fisik bawaan manusia (warna kulit, rambut, bentuk mata). Secara genetika 99,9% DNA manusia identik.', example: 'Papua Melanesoid dan Malayan Mongoloid memiliki derajat setara.' },
  { term: 'Etnis / Suku Bangsa', chapter: 'Bab 2', definition: 'Kelompok manusia dengan kesatuan asal-usul, adat, dan bahasa daerah yang sama.', example: 'BPS mencatat ±1.340 suku bangsa dan 718 bahasa daerah di Indonesia.' },
  { term: 'Klan Patrilineal', chapter: 'Bab 2', definition: 'Sistem kekerabatan yang menarik garis keturunan dari pihak ayah.', example: 'Marga Batak, fam Maluku, gelet Suku Moi, dan keret Suku Biak.' },
  { term: 'Klan Matrilineal', chapter: 'Bab 2', definition: 'Sistem kekerabatan yang menarik garis keturunan dari pihak ibu.', example: 'Suku Minangkabau dengan peran mamak dan Bundo Kanduang.' },
  { term: 'Parental / Bilateral', chapter: 'Bab 2', definition: 'Sistem kekerabatan yang menarik garis keturunan seimbang dari ayah dan ibu.', example: 'Masyarakat Jawa dan Sunda.' },
  { term: 'IKUB', chapter: 'Bab 2', definition: 'Indeks Kerukunan Umat Beragama yang mengukur dimensi toleransi, kesetaraan, dan kebersamaan.', example: 'Skor IKUB 2025: 77,89 (Toleransi tinggi, Kebersamaan masih perlu diperkuat).' },
  { term: 'Stereotip', chapter: 'Bab 2', definition: 'Generalisasi atau label berlebihan terhadap suatu kelompok tanpa dasar bukti ilmiah.', example: 'Menganggap sifat seseorang pasti sama hanya karena asal sukunya.' },
  { term: 'Stratifikasi Sosial', chapter: 'Bab 3', definition: 'Pelapisan masyarakat secara vertikal berdasarkan akses terhadap hal yang dihargai (kekayaan, kekuasaan, kehormatan, ilmu).', example: 'Perbedaan lapisan manajerial, staf teknis, dan buruh dalam organisasi.' },
  { term: 'Stratifikasi Tertutup', chapter: 'Bab 3', definition: 'Sistem pelapisan di mana perpindahan posisi hampir tidak mungkin karena status ditentukan sejak lahir (ascribed status).', example: 'Sistem kasta tradisional atau feodalisme bangsawan.' },
  { term: 'Stratifikasi Terbuka', chapter: 'Bab 3', definition: 'Sistem pelapisan yang memungkinkan mobilitas sosial lewat usaha, prestasi, dan pendidikan (achieved status).', example: 'Pelajar dari keluarga sederhana yang lulus beasiswa menjadi dokter.' },
  { term: 'Stratifikasi Campuran', chapter: 'Bab 3', definition: 'Gabungan unsur tertutup di ranah tertentu dan terbuka di ranah lain.', example: 'Gelar adat tertentu diwariskan, tetapi jabatan profesi terbuka untuk semua.' },
  { term: 'Mobilitas Sosial Vertikal', chapter: 'Bab 3', definition: 'Perpindahan status sosial ke lapisan lebih tinggi (social climbing) atau lebih rendah (social sinking).', example: 'Karyawan yang dipromosikan menjadi kepala divisi.' },
  { term: 'Mobilitas Horizontal', chapter: 'Bab 3', definition: 'Perpindahan posisi atau pekerjaan pada lapisan sosial yang masih sederajat.', example: 'Guru SMA yang pindah mengajar dari satu kota ke kota lain.' },
  { term: 'Ascribed Status', chapter: 'Bab 3', definition: 'Kedudukan sosial yang diperoleh otomatis sejak lahir tanpa usaha pribadi.', example: 'Anak bangsawan pada masyarakat feodal.' },
  { term: 'Achieved Status', chapter: 'Bab 3', definition: 'Kedudukan sosial yang diraih melalui pendidikan, kerja keras, dan prestasi.', example: 'Sarjana, atlet nasional, atau insinyur.' },
  { term: 'Emik', chapter: 'Bab 2', definition: 'Pendekatan antropologis memahami budaya dari sudut pandang pelaku masyarakat setempat (Kenneth Lee Pike & Marvin Harris).', example: 'Menanyakan langsung makna tradisi adat kepada tetua Suku Moi.' },
  { term: 'Etik', chapter: 'Bab 2', definition: 'Pendekatan analisis ilmiah dari sudut pandang pengamat luar secara lintas budaya.', example: 'Membandingkan data statistik kekerabatan antarprovinsi.' },
  { term: 'Relativisme Budaya', chapter: 'Bab 2', definition: 'Sikap menilai suatu tradisi berdasarkan konteks budayanya sendiri (Franz Boas), namun tetap dibatasi HAM universal.', example: 'Menghormati tata krama lokal tanpa membenarkan kekerasan.' },
  { term: 'Etnosentrisme', chapter: 'Bab 2', definition: 'Menjadikan budaya kelompok sendiri (in-group) sebagai tolok ukur mutlak menilai kelompok lain (William Graham Sumner, 1906).', example: 'Menganggap kebiasaan makan daerah sendiri paling unggul.' },
  { term: 'Prasangka (Prejudice)', chapter: 'Bab 2', definition: 'Sikap antipati/perasaan negatif terhadap seseorang semata-mata karena identitas kelompoknya (Gordon Allport).', example: 'Langsung mencurigai teman baru sebelum mengenalnya.' },
  { term: 'Diskriminasi', chapter: 'Bab 2', definition: 'Tindakan tidak adil nyata yang membatasi hak atau akses seseorang berbasis identitas kelompok.', example: 'Menolak pelamar kerja yang kompeten karena asal suku.' },
  { term: 'Interseksi', chapter: 'Bab 2', definition: 'Silang keanggotaan sosial (Peter M. Blau) yang mempertemukan individu berbeda identitas dalam wadah bersama dan meredam konflik.', example: 'Tim basket sekolah yang anggotanya lintas suku dan agama.' },
  { term: 'Konsolidasi', chapter: 'Bab 2', definition: 'Tumpang tindih identitas yang tajam antar kelompok (Peter M. Blau) sehingga memicu pengkotakan dan potensi konflik.', example: 'Satu kelompok terpisah total baik dari sisi tempat tinggal, agama, maupun ekonomi.' },
];

export const ANTROPOLOGI_IDENTITY_PATHOLOGY = [
  { step: 1, title: 'Primordialisme', level: 'Akar Emosional', desc: 'Loyalitas kuat pada asal-usul; positif untuk solidaritas, namun berbahaya bila mengeras menjadi eksklusivisme & sektarianisme.' },
  { step: 2, title: 'Etnosentrisme', level: 'Sumner (1906)', desc: 'Menjadikan budaya kelompok sendiri (in-group) sebagai ukuran mutlak menilai kelompok luar (out-group).' },
  { step: 3, title: 'Stereotip', level: 'Kognitif (Pikiran)', desc: 'Generalisasi kaku terhadap seluruh anggota suatu kelompok tanpa melihat keunikan tiap individu.' },
  { step: 4, title: 'Prasangka', level: 'Allport (Perasaan)', desc: 'Sikap antipati atau emosi negatif terhadap seseorang semata karena keanggotaan kelompoknya.' },
  { step: 5, title: 'Diskriminasi', level: 'Perilaku (Tindakan)', desc: 'Pembatasan hak atau perlakuan tidak adil secara nyata di bidang pendidikan, kerja, atau layanan publik.' },
  { step: 6, title: 'Konflik Komunal', level: 'Eskalasi Sosial', desc: 'Terjadi saat perbedaan identitas berpadu ketimpangan akses, politisasi elit, dan hoaks digital.' },
];

export const ANTROPOLOGI_PERSPECTIVES = [
  { title: 'Pendekatan Emik vs Etik', scholar: 'Kenneth Lee Pike & Marvin Harris', detail: 'Emik menggali makna dari dalam sudut pandang masyarakat pelaku; Etik menganalisis secara komparatif memakai kerangka ilmuwan luar.' },
  { title: 'Relativisme Budaya & Batas HAM', scholar: 'Franz Boas', detail: 'Gunakan relativisme metodologis untuk memahami tanpa menghakimi, tetapi hindari relativisme moral ekstrem yang melanggar HAM universal.' },
  { title: 'Interseksi vs Konsolidasi', scholar: 'Peter M. Blau', detail: 'Interseksi (persilangan hobi/sekolah/profesi lintas identitas) memperkuat kohesi; konsolidasi (identitas menumpuk eksklusif) memperbesar polarisasi.' },
];

export const ANTROPOLOGI_STRAT_CLASSIFICATIONS = [
  { criteria: 'Ekonomi', types: 'Kelas Atas, Menengah & Bawah', detail: 'Didasarkan pada kepemilikan aset, pendapatan, dan akses sumber daya ekonomi (pengusaha besar, pekerja profesional, buruh/informal).' },
  { criteria: 'Sosial', types: 'Kasta & Feodal', detail: 'Kasta berdasarkan keturunan kaku; Feodal berbasis penguasaan tanah & kesetiaan penguasa (Kerajaan Mataram, Majapahit, dan sistem priyayi).' },
  { criteria: 'Politik', types: 'Kasta Politik, Oligarkis & Demokratis', detail: 'Oligarkis dikuasai segelintir elite berkoneksi besar; Demokratis membuka partisipasi lewat pemilu dan kebebasan berpendapat yang setara.' },
];

export const ANTROPOLOGI_STRAT_ERAS = [
  { era: 'Kerajaan (Hindu-Buddha & Islam)', pattern: 'Feodal', note: 'Raja dan bangsawan di puncak, diikuti pejabat, lalu rakyat berdasarkan penguasaan tanah dan gelar.' },
  { era: 'Kolonial Hindia Belanda', pattern: 'Eropa · Timur Asing · Pribumi', note: 'Pelapisan rasial dalam aturan kolonial yang memicu ketimpangan hukum, pendidikan, dan ekonomi.' },
  { era: 'Kemerdekaan & Pembangunan', pattern: 'Kelas Menengah Baru', note: 'Tumbuh melalui pendidikan, birokrasi, dan industri; mobilitas meningkat walau kesenjangan daerah masih ada.' },
  { era: 'Masyarakat Kontemporer', pattern: 'Pendidikan · Aset · Digital', note: 'Akses pendidikan, pekerjaan formal, dan konektivitas digital menjadi penentu utama peluang mobilitas.' },
];

export const ANTROPOLOGI_PROJECT_STEPS = [
  { num: 1, title: 'Pilih Lingkungan', output: 'Deskripsi singkat sekolah, RT, desa, atau pasar.' },
  { num: 2, title: 'Observasi & Wawancara Etis', output: 'Amati & wawancarai 2–3 narasumber sukarela tanpa menyebut nama pribadi.' },
  { num: 3, title: 'Petakan Struktur', output: 'Bagan 4 dasar pelapisan dan sifatnya (tertutup/terbuka/campuran).' },
  { num: 4, title: 'Analisis Hambatan', output: 'Tabel hambatan mobilitas (alamiah atau sengaja disusun).' },
  { num: 5, title: 'Rancang Gagasan Inklusif', output: 'Proposal 1 halaman untuk mendorong keadilan & empati sosial.' },
  { num: 6, title: 'Presentasi & Refleksi', output: 'Paparan kelas serta lembar refleksi pribadi.' },
];

export const ANTROPOLOGI_ETHICS_GUIDE: AntropologiEthicsStep[] = [
  {
    step: 1,
    title: 'Persetujuan Sadar (Informed Consent)',
    principle: 'Narasumber berhak tahu tujuan pengamatan/wawancara sebelum dimulai.',
    doAction: 'Sampaikan identitas, tujuan tugas sekolah, durasi, dan izin merekam atau memotret secara lisan/tertulis.',
    avoidAction: 'Merekam suara atau mengambil foto wajah warga secara diam-diam tanpa izin.',
  },
  {
    step: 2,
    title: 'Anonimitas & Privasi',
    principle: 'Lindungi identitas dan data pribadi narasumber saat menulis laporan.',
    doAction: 'Gunakan inisial atau nama samaran (contoh: "Narasumber A, pedagang pasar") bila menyangkut informasi sensitif.',
    avoidAction: 'Mencantumkan NIK, alamat rumah lengkap, atau nomor telepon warga dalam laporan tugas.',
  },
  {
    step: 3,
    title: 'Catatan Lapangan Objektif',
    principle: 'Pisahkan fakta yang diamati langsung dari opini atau tafsiran pribadi.',
    doAction: 'Catat tanggal, lokasi, kutipan langsung, serta konteks kejadian secara akurat dan netral.',
    avoidAction: 'Menyimpulkan sifat suatu suku atau komunitas hanya dari satu kali pengamatan singkat.',
  },
  {
    step: 4,
    title: 'Empati Kultural & Tanpa Prasangka',
    principle: 'Pahami tradisi dari sudut pandang masyarakat pelaku (relativisme budaya yang kritis).',
    doAction: 'Gunakan bahasa sopan, dengarkan tanpa menyela, dan hormati tata krama adat setempat.',
    avoidAction: 'Membandingkan budaya lain sebagai "kuno" atau "kurang maju" dibanding budaya sendiri.',
  },
  {
    step: 5,
    title: 'Verifikasi & Umpan Balik',
    principle: 'Pastikan data wawancara benar dan sampaikan terima kasih kepada narasumber.',
    doAction: 'Cek ulang kutipan penting kepada narasumber atau bandingkan dengan minimal 2 sumber berbeda.',
    avoidAction: 'Mengubah isi ucapan narasumber demi mendukung hipotesis tugas pribadi.',
  },
];

export type CulturalGalleryCategory = 'Papua' | 'Nusantara' | 'Warisan UNESCO';

export interface CulturalGalleryItem {
  id: string;
  title: string;
  region: string;
  category: CulturalGalleryCategory[];
  imageUrl: string;
  imageAlt: string;
  photoCredit: string;
  summary: string;
  socialContext: string;
  sourceLabel: string;
}

export const ANTROPOLOGI_CULTURAL_GALLERY: CulturalGalleryItem[] = [
  {
    id: 'cg-noken',
    title: 'Noken Papua',
    region: 'Papua & Papua Barat Daya',
    category: ['Papua', 'Warisan UNESCO'],
    imageUrl: '/assets/budaya/noken-papua.webp',
    imageAlt: 'Tas anyaman tradisional Noken Papua dari serat kulit kayu alami',
    photoCredit: 'Wikimedia Commons · CC BY-SA 3.0 (Noken Papua)',
    summary:
      'Tas rajut tradisional berbahan serat kulit kayu yang disandang di kepala oleh masyarakat Papua; ditetapkan sebagai Warisan Budaya Takbenda UNESCO sejak 2012.',
    socialContext:
      'Melambangkan kesuburan, kedewasaan sosial, serta peran sentral mama-mama Papua dalam ekonomi keluarga dan solidaritas komunitas di Pasar Remu Sorong hingga pegunungan.',
    sourceLabel: 'UNESCO Intangible Cultural Heritage (2012)',
  },
  {
    id: 'cg-honai',
    title: 'Rumah Adat Honai',
    region: 'Pegunungan Tengah Papua',
    category: ['Papua'],
    imageUrl: '/assets/budaya/rumah-honai-papua.webp',
    imageAlt: 'Rumah adat Honai beratap jerami berbentuk bundar di pegunungan Papua',
    photoCredit: 'Wikimedia Commons · CC BY-SA 4.0 (Honai House Papua)',
    summary:
      'Arsitektur bundar berdinding kayu dan beratap ilalang tebal yang dirancang menjaga kehangatan suhu di dataran tinggi Papua.',
    socialContext:
      'Ruang transmisi nilai adat, musyawarah klan, dan pembagian peran sosial yang terstruktur antara rumah laki-laki (Honai) dan rumah perempuan (Ebeai).',
    sourceLabel: 'Kemendikbudristek · Warisan Budaya Takbenda RI',
  },
  {
    id: 'cg-rumah-gadang',
    title: 'Rumah Gadang Minangkabau',
    region: 'Sumatra Barat',
    category: ['Nusantara'],
    imageUrl: '/assets/budaya/rumah-gadang-minang.webp',
    imageAlt: 'Rumah Gadang Minangkabau beratap gonjong melengkung khas Sumatra Barat',
    photoCredit: 'Wikimedia Commons · CC BY-SA 3.0 (Rumah Gadang)',
    summary:
      'Rumah adat beratap gonjong yang menjadi pusat kehidupan keluarga besar matrilineal masyarakat Minangkabau.',
    socialContext:
      'Contoh nyata diferensiasi sistem kekerabatan setara di Indonesia: garis keturunan dan pewarisan harta pusaka tinggi (termasuk Rumah Gadang) diturunkan melalui pihak ibu (Bundo Kanduang).',
    sourceLabel: 'Kementerian Kebudayaan RI · Sistem Kekerabatan Matrilineal',
  },
  {
    id: 'cg-batik',
    title: 'Batik Nusantara',
    region: 'Jawa & Nusantara',
    category: ['Nusantara', 'Warisan UNESCO'],
    imageUrl: '/assets/budaya/batik-nusantara.webp',
    imageAlt: 'Perajin batik menulis motif dengan canting malam di Trusmi, Cirebon',
    photoCredit: 'Wikimedia Commons · CC BY-SA 4.0 (Batik Artisan Trusmi Cirebon)',
    summary:
      'Karya seni tekstil perintang warna menggunakan canting dan malam yang diakui UNESCO sebagai Masterpiece of Oral and Intangible Heritage of Humanity sejak 2009.',
    socialContext:
      'Motif batik merekam sejarah lokal, akulturasi budaya pesisir–pedalaman, serta peran perajin lintas generasi dalam industri kreatif dan identitas kebangsaan.',
    sourceLabel: 'UNESCO Intangible Cultural Heritage (2009)',
  },
  {
    id: 'cg-wayang',
    title: 'Wayang Kulit Nusantara',
    region: 'Jawa & Bali',
    category: ['Nusantara', 'Warisan UNESCO'],
    imageUrl: '/assets/budaya/wayang-kulit.webp',
    imageAlt: 'Pertunjukan Wayang Kulit dengan dalang dan layar kelir tradisional',
    photoCredit: 'Wikimedia Commons · CC BY-SA 4.0 (Pertunjukan Wayang Kulit)',
    summary:
      'Seni pertunjukan bayangan yang memadukan sastra lisan, filsafat moral, gamelan, dan kriya kulit; diakui UNESCO sejak 2003.',
    socialContext:
      'Berfungsi sebagai media pendidikan nilai sosial, kritik konstruktif masyarakat, dan perekat kebersamaan warga lintas lapisan sosial saat pementasan semalam suntuk.',
    sourceLabel: 'UNESCO Intangible Cultural Heritage (2003)',
  },
  {
    id: 'cg-tari-papua',
    title: 'Tari & Festival Budaya Papua',
    region: 'Lembah Baliem & Tanah Papua',
    category: ['Papua'],
    imageUrl: '/assets/budaya/tari-tradisional-papua.webp',
    imageAlt: 'Masyarakat Papua menampilkan tari dan tradisi budaya di Festival Lembah Baliem',
    photoCredit: 'Wikimedia Commons · CC BY-SA 4.0 (Festival Lembah Baliem Papua)',
    summary:
      'Ekspresi seni gerak, nyanyian, dan busana adat yang menampilkan kekayaan etnis dan solidaritas antar-suku di Tanah Papua.',
    socialContext:
      'Memperlihatkan keberagaman suku dan bahasa Papua (428 bahasa daerah) sebagai ruang diplomasi budaya, perdamaian, dan penguatan jembatan sosial (bridging social capital).',
    sourceLabel: 'Direktorat Jenderal Kebudayaan RI',
  },
];

export interface SakernasSegment {
  label: string;
  percentage: number;
  detail: string;
  color: string;
}

export const ANTROPOLOGI_SAKERNAS_2026: {
  source: string;
  totalWorkersLabel: string;
  statusKerja: SakernasSegment[];
  lapanganUsaha: SakernasSegment[];
} = {
  source: 'Sakernas BPS Agustus 2026 (147,99 juta penduduk bekerja)',
  totalWorkersLabel: '147,99 Juta Pekerja',
  statusKerja: [
    {
      label: 'Sektor Formal',
      percentage: 42.07,
      detail: '62,25 juta pekerja (buruh/karyawan/pegawai & berusaha dibantu buruh tetap)',
      color: '#0D7A6F',
    },
    {
      label: 'Sektor Informal',
      percentage: 57.93,
      detail: '85,73 juta pekerja (berusaha sendiri, pekerja bebas, & pekerja keluarga)',
      color: '#B45309',
    },
  ],
  lapanganUsaha: [
    {
      label: 'Pertanian',
      percentage: 28.2,
      detail: 'Pertanian, kehutanan, dan perikanan — penyerap tenaga kerja terbesar',
      color: '#5C7A4A',
    },
    {
      label: 'Perdagangan',
      percentage: 17.86,
      detail: 'Perdagangan besar, eceran, dan pasar rakyat',
      color: '#B45309',
    },
    {
      label: 'Industri',
      percentage: 13.75,
      detail: 'Industri pengolahan dan manufaktur',
      color: '#0B6FA4',
    },
    {
      label: 'Lainnya',
      percentage: 40.19,
      detail: 'Jasa pendidikan, kesehatan, transportasi, konstruksi, & ekonomi gig',
      color: '#64748B',
    },
  ],
};
