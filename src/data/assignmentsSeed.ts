import type { SphereId } from '../types/geosfer';

export interface AssignmentQuestionSeed {
  orderNum: number;
  questionType: 'multiple_choice' | 'short_analysis';
  prompt: string;
  contextData?: string;
  options?: [string, string, string, string];
  /** Indeks jawaban benar (0..3) khusus multiple_choice */
  correctIndex?: number;
  /** Kata kunci rubrik penilaian guru khusus short_analysis */
  rubricKeywords?: string[];
  /** Penjelasan ilmiah / pedoman kunci jawaban */
  explanation: string;
  points: number;
}

export interface AssignmentSeedItem {
  slug: string;
  sphere: Exclude<SphereId, 'overview'> | 'evaluasi';
  title: string;
  subtitle: string;
  sourceReference: string;
  estimatedMinutes: number;
  totalPoints: number;
  orderNum: number;
  teacherNoteDefault: string;
  questions: AssignmentQuestionSeed[];
}

export const ASSIGNMENTS_SEED: AssignmentSeedItem[] = [
  {
    slug: 'misi-ekspedisi-litosfer',
    sphere: 'litosfer',
    title: 'Misi Ekspedisi Litosfer — Jurnal Lapangan Geospasial',
    subtitle:
      'Evaluasi terpadu Bab 4: Arsitek Penampang Bumi, Tim Tanggap Geodinamika Sesar Sorong, Detektif Tanah & Eksogen, serta Duta Konservasi Lereng (KKTP 75).',
    sourceReference: 'Jurnal_Ekspedisi_Litosfer.pdf & Full_Bab_4_Litosfer_IPS_Geografi_FaseE.docx',
    estimatedMinutes: 35,
    totalPoints: 100,
    orderNum: 1,
    teacherNoteDefault:
      'Pastikan kalian telah mengeksplorasi seluruh 7 lapisan model 3D Bab 4 Litosfer beserta foto nyata kasat matanya sebelum mengerjakan misi ini.',
    questions: [
      {
        orderNum: 1,
        questionType: 'multiple_choice',
        prompt:
          'Pengeboran ilmiah terdalam manusia (Kola Superdeep Borehole) hanya mencapai 12,26 km dari jari-jari Bumi ±6.371 km. Berdasarkan sifat perambatan gelombang seismik, fenomena yang membuktikan bahwa lapisan Inti Luar Bumi berwujud cair adalah ....',
        contextData: 'Misi 01 — Arsitek Penampang Bumi (TP E.4.1)',
        options: [
          'Gelombang S (transversal) mendadak berhenti merambat pada kedalaman ±2.900 km (Diskontinuitas Gutenberg)',
          'Gelombang P dan S sama-sama berakselerasi cepat di atas Diskontinuitas Moho',
          'Gelombang P tidak dapat menembus batuan granit di kerak benua',
          'Suhu di kedalaman 2.900 km turun menjadi di bawah 0 °C sehingga membeku',
        ],
        correctIndex: 0,
        explanation:
          'Gelombang S hanya dapat merambat melalui medium padat. Berhentinya Gelombang S secara tiba-tiba pada kedalaman ±2.900 km (Diskontinuitas Gutenberg) membuktikan transisi dari mantel padat ke inti luar cair.',
        points: 10,
      },
      {
        orderNum: 2,
        questionType: 'multiple_choice',
        prompt:
          'Meskipun suhu Inti Dalam Bumi mencapai 5.000–6.000 °C (lebih panas daripada Inti Luar), lapisan ini tetap berwujud padat pejal karena ....',
        contextData: 'Misi 01 — Kotak Analisis Geologi Inti Bumi (TP E.4.1)',
        options: [
          'Tidak mengandung unsur logam besi dan nikel sama sekali',
          'Mengalami tekanan gravitasi ekstrem (>3,6 juta atm) dari seluruh lapisan di atasnya yang menaikkan titik leleh logam',
          'Tersusun atas endapan batu gamping karst yang tahan panas',
          'Terkena pendinginan langsung dari arus laut dalam samudra',
        ],
        correctIndex: 1,
        explanation:
          'Tekanan hidrostatis yang sangat dahsyat (>3,6 juta atmosfer) di pusat Bumi memaksa atom besi (Fe) dan nikel (Ni) tetap terkunci dalam kisi kristal padat meskipun suhunya paling tinggi.',
        points: 10,
      },
      {
        orderNum: 3,
        questionType: 'multiple_choice',
        prompt:
          'Pulau-pulau karst Wayag dan Piaynemo di Kepulauan Raja Ampat tersusun atas batu gamping organik. Apabila batu gamping tersebut terdorong masuk ke kerak bumi dan terkena suhu serta tekanan sangat tinggi dalam waktu lama tanpa meleleh total, batuan tersebut akan berubah menjadi ....',
        contextData: 'Misi 01 — Eksplorasi Siklus Batuan Papua Barat Daya (TP E.4.1)',
        options: [
          'Batu granit (batuan beku dalam)',
          'Batu konglomerat (batuan sedimen klastik)',
          'Batu marmer (batuan metamorf kontak)',
          'Batu obsidian (batuan beku luar)',
        ],
        correctIndex: 2,
        explanation:
          'Batu gamping (sedimen organik) yang mengalami metamorfosis kontak/termal akibat suhu dan tekanan tinggi akan berubah menjadi batu marmer (batuan metamorf).',
        points: 10,
      },
      {
        orderNum: 4,
        questionType: 'multiple_choice',
        prompt:
          'Saat sedang belajar di kelas lantai dua, terjadi guncangan gempa bumi dangkal cukup kuat dari aktivitas Sesar Sorong. Tindakan penyelamatan diri paling aman yang harus segera dilakukan dalam 30 detik pertama adalah ....',
        contextData: 'Misi 02 — Kanvas Kesiapsiagaan Sesar Sorong (TP E.4.2)',
        options: [
          'Segera berlari berdesakan menuruni tangga darurat secepat mungkin saat gedung masih berguncang',
          'Berdiri tepat di dekat jendela kaca untuk memantau kondisi jalan raya',
          'Mengambil tas berat di lemari tinggi terlebih dahulu sebelum berlindung',
          'Menerapkan Drop, Cover, and Hold On di bawah meja kokoh melindungi kepala-leher hingga guncangan berhenti, lalu evakuasi tertib',
        ],
        correctIndex: 3,
        explanation:
          'Berlari di tangga saat guncangan berisiko terjatuh, terinjak, dan tertimpa reruntuhan. Prosedur standar adalah Drop (merunduk), Cover (berlindung di bawah meja kokoh), dan Hold On (berpegangan) hingga guncangan reda.',
        points: 10,
      },
      {
        orderNum: 5,
        questionType: 'multiple_choice',
        prompt:
          'Seorang siswa "Detektif Tanah" di Kota Sorong mengamati sampel tanah lereng perbukitan yang berwarna merah kekuningan, bertekstur agak liat, dan bersifat masam akibat pencucian unsur hara (leaching) oleh curah hujan tropis tinggi. Klasifikasi jenis tanah tersebut adalah ....',
        contextData: 'Misi 03 — Laboratorium Diagnostik Sampel Tanah Sorong (TP E.4.4)',
        options: [
          'Tanah Podsolik Merah Kuning',
          'Tanah Andosol (vulkanik subur)',
          'Tanah Organosol (gambut rawa)',
          'Tanah Regosol berpasir pantai',
        ],
        correctIndex: 0,
        explanation:
          'Sebagian besar perbukitan beriklim tropis basah di Papua, Kalimantan, dan Sumatera mengalami pencucian hara (leaching) dan didominasi tanah Podsolik Merah Kuning yang agak masam.',
        points: 10,
      },
      {
        orderNum: 6,
        questionType: 'multiple_choice',
        prompt:
          'Pemerintah daerah merencanakan pembangunan permukiman baru di lereng perbukitan Kota Sorong. Lembaga di bawah Badan Geologi ESDM yang paling tepat dijadikan rujukan utama untuk memeriksa Peta Zona Kerentanan Gerakan Tanah (longsor) adalah ....',
        contextData: 'Misi 04 — Matriks Solusi Spasial Lembaga Geologi (TP E.4.5)',
        options: [
          'PUSHIDROSAL TNI AL',
          'Badan Pusat Statistik (BPS)',
          'Kementerian Kelautan dan Perikanan (KKP)',
          'PVMBG (Pusat Vulkanologi dan Mitigasi Bencana Geologi)',
        ],
        correctIndex: 3,
        explanation:
          'PVMBG (di bawah Badan Geologi Kementerian ESDM) menerbitkan Peta Zona Kerentanan Gerakan Tanah, Peta KRB Gunung Api, serta mengelola aplikasi pemantauan MAGMA Indonesia.',
        points: 10,
      },
      {
        orderNum: 7,
        questionType: 'short_analysis',
        prompt:
          'Analisislah secara runtut keterkaitan sebab-akibat antara penggundulan vegetasi di lereng perbukitan hulu Kota Sorong saat musim hujan dengan kejadian mass wasting (tanah longsor) di lereng serta banjir di wilayah hilir sungai!',
        contextData: 'Studi Kasus HOTS C4 — Misi 03 Detektif Tanah & Eksogen (TP E.4.3)',
        rubricKeywords: [
          'akar vegetasi',
          'infiltrasi',
          'erosi',
          'topsoil',
          'jenuh air',
          'mass wasting',
          'longsor',
          'sedimentasi',
          'pendangkalan sungai',
          'banjir',
        ],
        explanation:
          'Hilangnya akar pohon melemahkan ikatan agregat tanah lereng sehingga air hujan menjenuhkan tanah dan memicu erosi topsoil serta mass wasting (longsor). Material lumpur erosi terbawa aliran sungai ke hilir dan mengendap (sedimentasi), mendangkalkan dasar sungai sehingga air mudah meluap menjadi banjir.',
        points: 20,
      },
      {
        orderNum: 8,
        questionType: 'short_analysis',
        prompt:
          'Rancanglah 3 langkah terpadu konservasi tanah dan mitigasi bencana untuk permukiman lereng perbukitan rawan longsor di Kota Sorong yang memadukan: (1) metode vegetatif, (2) metode mekanik, dan (3) pemanfaatan data lembaga geologi resmi!',
        contextData: 'Studi Kasus HOTS C6 — Misi 04 Duta Konservasi Lahan (TP E.4.5)',
        rubricKeywords: [
          'vegetatif',
          'vetiver',
          'reboisasi',
          'cover crop',
          'mekanik',
          'terasering',
          'drainase',
          'retaining wall',
          'PVMBG',
          'BIG',
          'BPBD',
          'evakuasi',
        ],
        explanation:
          '(1) Vegetatif: menanam tanaman berakar kuat/dalam seperti rumput vetiver, bambu, atau cover crop di lereng; (2) Mekanik: membuat terasering, dinding penahan tanah, dan saluran drainase kedap air agar air tidak masuk ke bidang gelincir; (3) Data Geologi: memantau Peta Kerentanan Gerakan Tanah PVMBG/MAGMA Indonesia dan menata jalur evakuasi bersama BPBD.',
        points: 20,
      },
    ],
  },
  {
    slug: 'lkpd-investigasi-atmosfer',
    sphere: 'atmosfer',
    title: 'LKPD Investigasi Atmosfer & Konferensi Iklim Muda',
    subtitle:
      'Evaluasi terpadu Bab 5: Prakirawan Cuaca Muda DEO Sorong, Komparasi Klasifikasi Iklim, Dinamika ENSO/Pemanasan Global, serta Verifikasi Anti-Hoaks (KKTP 75).',
    sourceReference: 'LKPD_Interaktif_Atmosfer.pdf & Full_Bab_5_Atmosfer_IPS_Geografi_FaseE.docx',
    estimatedMinutes: 35,
    totalPoints: 100,
    orderNum: 2,
    teacherNoteDefault:
      'Gunakan hasil eksplorasi kolom atmosfer 3D (Troposfer hingga Eksosfer) dan data unsur cuaca BMKG untuk menjawab seluruh studi kasus secara analitis.',
    questions: [
      {
        orderNum: 1,
        questionType: 'multiple_choice',
        prompt:
          'Pesawat jet komersial jarak jauh memilih terbang jelajah di bagian bawah lapisan Stratosfer (sekitar 12–15 km) daripada di tengah Troposfer, sekaligus lapisan ini vital bagi kesehatan kulit manusia karena ....',
        contextData: 'Misi 01 — Matriks Profil 5 Lapisan Atmosfer (TP E.5.1)',
        options: [
          'Udaranya stabil bebas awan badai serta mengandung lapisan Ozon (O₃) penyerap radiasi sinar UV berbahaya',
          'Stratosfer memiliki suhu terdingin −90 °C dan membakar meteor',
          'Stratosfer memantulkan gelombang radio HF dan menghasilkan cahaya Aurora',
          'Stratosfer menampung 80% uap air untuk pembentukan hujan harian',
        ],
        correctIndex: 0,
        explanation:
          'Inversi suhu akibat penyerapan sinar UV oleh lapisan Ozon (O₃) di stratosfer membuat lapisan udara stabil tanpa awan badai konvektif, ideal untuk jalur jelajah jet sekaligus melindungi makhluk hidup dari UV.',
        points: 10,
      },
      {
        orderNum: 2,
        questionType: 'multiple_choice',
        prompt:
          'Data Stasiun Meteorologi DEO Sorong mencatat suhu udara di permukaan pantai (0 mdpl) sebesar 30 °C. Jika berlaku gradien termis vertikal (lapse rate) −0,6 °C setiap kenaikan 100 meter, perkiraan suhu di puncak pegunungan berketinggian 1.000 mdpl adalah ....',
        contextData: 'Misi 01 — Prakirawan Cuaca Muda Sorong (TP E.5.2)',
        options: ['20 °C', '24 °C', '26 °C', '36 °C'],
        correctIndex: 1,
        explanation:
          'Penurunan suhu = (1.000 ÷ 100) × 0,6 °C = 6 °C. Perkiraan suhu pada ketinggian 1.000 mdpl = 30 °C − 6 °C = 24 °C.',
        points: 10,
      },
      {
        orderNum: 3,
        questionType: 'multiple_choice',
        prompt:
          'Sebuah daerah pertanian pangan di Indonesia ingin menentukan apakah lahannya cocok untuk ditanami padi sawah dua kali setahun atau diselingi palawija berdasarkan jumlah bulan basah berturut-turut (>200 mm/bulan). Sistem klasifikasi iklim yang dirancang khusus untuk tujuan tersebut adalah ....',
        contextData: 'Misi 02 — Komparasi 4 Sistem Klasifikasi Iklim (TP E.5.3)',
        options: [
          'Klasifikasi Iklim Matahari',
          'Klasifikasi Iklim Koppen',
          'Klasifikasi Iklim Oldeman',
          'Klasifikasi Iklim Junghuhn',
        ],
        correctIndex: 2,
        explanation:
          'Klasifikasi agroklimat Oldeman membagi zona A–E berdasarkan jumlah bulan basah berturut-turut (>200 mm/bulan) sebagai acuan langsung penjadwalan tanam padi dan palawija.',
        points: 10,
      },
      {
        orderNum: 4,
        questionType: 'multiple_choice',
        prompt:
          'Ketika suhu permukaan laut di Samudra Pasifik bagian tengah dan timur menghangat di atas normal akibat melemahnya angin pasat timuran, pusat pembentukan awan hujan bergeser menjauhi Indonesia sehingga memicu kemarau panjang dan kekeringan. Fenomena iklim global ini adalah ....',
        contextData: 'Misi 02 — Audit Dinamika ENSO & Iklim Global (TP E.5.3–E.5.4)',
        options: ['La Niña', 'Angin Muson Barat', 'Rayleigh Scattering', 'El Niño'],
        correctIndex: 3,
        explanation:
          'El Niño adalah fase hangat ENSO di Pasifik tengah–timur yang menggeser konveksi awan hujan ke arah timur menjauhi Indonesia sehingga memicu penurunan curah hujan dan kekeringan.',
        points: 10,
      },
      {
        orderNum: 5,
        questionType: 'multiple_choice',
        prompt:
          'Bagi otoritas Bandara Domine Eduard Osok (DEO) Sorong dan maskapai penerbangan, tiga parameter meteorologi dari BMKG yang paling menentukan keselamatan pesawat saat lepas landas (take-off) dan mendarat (landing) adalah ....',
        contextData: 'Misi 03 — Alur Data Penyedia ke End-User (TP E.5.4)',
        options: [
          'Wind shear (perubahan angin mendadak), jarak pandang (visibility), dan awan Cumulonimbus',
          'Kadar salinitas air laut, jenis terumbu karang, dan tebal kerak benua',
          'Jenis tanah podsolik, kedalaman akuifer artesis, dan rasio batuan metamorf',
          'Tinggi pasang purnama, jenis hutan mangrove, dan indeks karbon biru',
        ],
        correctIndex: 0,
        explanation:
          'Keselamatan lepas landas dan mendarat sangat dipengaruhi perubahan angin mendadak (wind shear), jarak pandang horizontal (visibility), serta keberadaan awan badai Cumulonimbus.',
        points: 10,
      },
      {
        orderNum: 6,
        questionType: 'multiple_choice',
        prompt:
          'Sebuah pesan WhatsApp bertanda "Diteruskan berkali-kali" beredar di grup warga Sorong bertuliskan: "AWAS! BESOK SIANG BADAI SALJU DAHSYAT MENGHANTAM SORONG!! SEBARKAN!". Berdasarkan Checklist 4 Langkah Anti-Hoaks Atmosfer, respons yang tepat adalah ....',
        contextData: 'Misi 03 — Simulasi Hoaks Hidrometeorologi (TP E.5.5)',
        options: [
          'Langsung meneruskan ke seluruh kontak agar keluarga segera mengungsi',
          'Mengganti nama kota agar tidak menakuti warga Sorong lalu mengunggah ulang',
          'Menghapus aplikasi prakiraan cuaca resmi karena dianggap terlambat memberi kabar',
          'Menahan diri, memverifikasi di bmkg.go.id / InfoBMKG, mengecek logika iklim tropis, dan hanya membagikan info resmi',
        ],
        correctIndex: 3,
        explanation:
          'Pesan sensasional tanpa sumber resmi dengan klaim tak logis di iklim tropis (badai salju di dataran rendah ekuator) adalah ciri hoaks; langkah tepat adalah menahan diri dan verifikasi di kanal resmi BMKG.',
        points: 10,
      },
      {
        orderNum: 7,
        questionType: 'short_analysis',
        prompt:
          'Data cuaca siang hari di Kota Sorong mencatat suhu udara 32 °C dengan kelembapan relatif 85% dan angin lemah. Analisislah secara ilmiah mengapa kondisi tersebut terasa jauh lebih gerah dan berisiko dehidrasi dibandingkan suhu 32 °C dengan kelembapan 40%!',
        contextData: 'Misi 04 — Gladi Bersih Uraian HOTS Kasus 1 C4 (TP E.5.2)',
        rubricKeywords: [
          'jenuh',
          'uap air',
          'keringat',
          'menguap',
          'penguapan',
          'pelepasan panas',
          'indeks panas',
          'dehidrasi',
        ],
        explanation:
          'Pada kelembapan relatif 85%, udara sudah hampir jenuh oleh uap air sehingga keringat dari kulit sangat sulit menguap. Karena penguapan keringat merupakan mekanisme utama tubuh melepas panas, panas tubuh terperangkap sehingga terasa jauh lebih gerah, cepat lelah, dan meningkatkan risiko dehidrasi.',
        points: 20,
      },
      {
        orderNum: 8,
        questionType: 'short_analysis',
        prompt:
          'Rancanglah 4 Langkah Aksi Sekolah Rendah Karbon yang konkret, operasional, dan terukur bagi warga sekolah untuk menekan emisi gas rumah kaca (CO₂ & CH₄) sekaligus melindungi pesisir Papua Barat Daya dari kenaikan muka air laut dan coral bleaching!',
        contextData: 'Misi 04 — Gladi Bersih Uraian HOTS Kasus 2 C6 (TP E.5.5)',
        rubricKeywords: [
          'listrik',
          'lampu',
          'AC',
          'tumbler',
          'plastik',
          'jalan kaki',
          'bersepeda',
          'carpooling',
          'pohon',
          'penghijauan',
          'sampah organik',
        ],
        explanation:
          'Contoh 4 langkah terukur: (1) Mematikan lampu, kipas, dan AC kelas saat istirahat/pulang; (2) Mewajibkan penggunaan tumbler dan wadah makan ulang untuk memangkas sampah plastik sekali pakai; (3) Mendorong jalan kaki, bersepeda, atau carpooling ke sekolah; (4) Menanam dan merawat pohon peneduh serta mengolah kompos sampah organik di sekolah.',
        points: 20,
      },
    ],
  },
  {
    slug: 'jurnal-lapangan-hidrosfer',
    sphere: 'hidrosfer',
    title: 'Jurnal Lapangan Hidrosfer — Penyelamat DAS & Navigator Maritim',
    subtitle:
      'Evaluasi terpadu Bab 6: Siklus Air & Krisis DAS Remu Sorong, Kedaulatan UNCLOS 1982 & Ekonomi Biru Raja Ampat, serta Efek Domino Pesisir (KKTP 75).',
    sourceReference: 'Jurnal_Lapangan_Hidrosfer.pdf & Full_Bab_6_Hidrosfer_IPS_Geografi_FaseE.docx',
    estimatedMinutes: 35,
    totalPoints: 100,
    orderNum: 3,
    teacherNoteDefault:
      'Telusuri model 3D Hidrosfer (dari puncak pegunungan & akuifer hingga palung laut dalam) dan atur slider transparansi air laut untuk memahami morfologi dasar samudra.',
    questions: [
      {
        orderNum: 1,
        questionType: 'multiple_choice',
        prompt:
          'Perbedaan lintasan utama antara Siklus Hidrologi Sedang dan Siklus Hidrologi Pendek terletak pada ....',
        contextData: 'LKPD-10 — Matriks Analisis Siklus Hidrologi (TP E.6.1)',
        options: [
          'Pada siklus pendek hujan langsung turun di atas lautan, sedangkan pada siklus sedang awan teradveksi ke daratan hingga turun hujan dan kembali via sungai/air tanah',
          'Siklus pendek hanya terjadi di pegunungan bersalju, sedangkan siklus sedang di dasar palung laut',
          'Siklus sedang tidak melibatkan proses evaporasi dan kondensasi',
          'Siklus pendek menghasilkan gletser, sedangkan siklus sedang hanya terjadi di gurun',
        ],
        correctIndex: 0,
        explanation:
          'Pada siklus pendek, uap air laut mengembun dan langsung jatuh sebagai hujan di lautan; pada siklus sedang, angin mendorong awan (adveksi) ke daratan, turun hujan di darat, lalu kembali ke laut lewat runoff dan infiltrasi.',
        points: 10,
      },
      {
        orderNum: 2,
        questionType: 'multiple_choice',
        prompt:
          'Di kawasan pesisir Kota Sorong yang padat penduduk, betonisasi halaman dan penyedotan air sumur bor secara berlebihan tanpa lubang resapan menyebabkan air sumur warga terasa payau/asin. Fenomena kerusakan air tanah ini disebut ....',
        contextData: 'LKPD-10 — Studi Kasus Krisis DAS Remu & Air Tanah (TP E.6.3)',
        options: ['Eutrofikasi', 'Intrusi air laut', 'Upwelling', 'Sublimasi'],
        correctIndex: 1,
        explanation:
          'Penyedotan air tanah berlebihan menurunkan tekanan hidrostatis akuifer tawar di pesisir sehingga air laut yang lebih rapat menyusup masuk ke sumur warga (intrusi air laut).',
        points: 10,
      },
      {
        orderNum: 3,
        questionType: 'multiple_choice',
        prompt:
          'Berdasarkan Konvensi Hukum Laut PBB (UNCLOS 1982), jarak dan kewenangan hukum Indonesia pada wilayah Zona Ekonomi Eksklusif (ZEE) adalah ....',
        contextData: 'LKPD-11 — Matriks Kedaulatan UNCLOS 1982 (TP E.6.5)',
        options: [
          '12 mil laut dengan hak melarang semua kapal dagang asing melintas',
          '24 mil laut khusus untuk pengawasan bea cukai dan sanitasi saja',
          '200 mil laut dengan hak berdaulat mengeksplorasi, mengeksploitasi, mengonservasi, dan mengelola seluruh SDA hayati & nonhayati',
          '350 mil laut dengan penutupan total ruang udara internasional',
        ],
        correctIndex: 2,
        explanation:
          'ZEE membentang hingga 200 mil laut dari garis pangkal kepulauan: Indonesia memiliki hak berdaulat (sovereign rights) penuh atas seluruh SDA hayati & nonhayati, sambil tetap menghormati kebebasan navigasi dan penerbangan internasional.',
        points: 10,
      },
      {
        orderNum: 4,
        questionType: 'multiple_choice',
        prompt:
          'Limbah detergen rumah tangga dan pupuk pertanian yang kaya fosfat serta nitrat mengalir ke teluk pesisir dan memicu ledakan pertumbuhan alga (algal bloom) sehingga kadar oksigen air anjlok dan ikan mati massal. Peristiwa pencemaran ini disebut ....',
        contextData: 'LKPD-12 — Ancaman Pencemaran Pesisir & Samudra (TP E.6.3)',
        options: ['Abrasi marin', 'Sedimentasi aeolis', 'Desalinasi alami', 'Eutrofikasi'],
        correctIndex: 3,
        explanation:
          'Eutrofikasi adalah pengayaan nutrien (fosfat/nitrat) secara berlebihan di perairan yang merangsang algal bloom, menghalangi sinar matahari, dan menghabiskan oksigen terlarut (hipoksia).',
        points: 10,
      },
      {
        orderNum: 5,
        questionType: 'multiple_choice',
        prompt:
          'Dalam pemetaan institusi pengelola data hidrologi dan kelautan Indonesia, pasangan lembaga dan spesialisasi data yang paling tepat adalah ....',
        contextData: 'LKPD-12 — Pemetaan Institusi Hidrologi & Kelautan (TP E.6.4)',
        options: [
          'PUPR → debit sungai & pengendali banjir DAS; KKP → zona konservasi laut & stok ikan; PUSHIDROSAL → peta batimetri & Peta Laut Indonesia',
          'PUSHIDROSAL → debit sungai & tanggul; PUPR → peta batimetri pelayaran laut',
          'BIG → prakiraan gempa tektonik; PVMBG → zona tangkap tuna di ZEE',
          'KKP → peta elevasi pegunungan darat; PUSHIDROSAL → izin sumur gali rumah tangga',
        ],
        correctIndex: 0,
        explanation:
          'Kementerian PUPR (Ditjen SDA) mengelola data hidrologi sungai/DAS & tanggul; BIG menyediakan peta garis pantai & LPI; KKP mengelola stok ikan & zona konservasi laut; PUSHIDROSAL TNI AL menerbitkan survei batimetri dan Peta Laut Indonesia.',
        points: 10,
      },
      {
        orderNum: 6,
        questionType: 'multiple_choice',
        prompt:
          'Mengapa perairan Zona Neritik (0–200 m) seperti di Kepulauan Raja Ampat menjadi wilayah laut paling kaya biodiversitas dan cocok dikembangkan berbasis Ekonomi Biru (Blue Economy)?',
        contextData: 'LKPD-11 — Navigator Maritim Papua Barat Daya (TP E.6.4)',
        options: [
          'Karena tekanan airnya melebihi 500 atm sehingga tidak ada predator ikan',
          'Karena tidak memiliki arus laut sama sekali dan bersuhu di bawah 4 °C',
          'Karena seluruh dasarnya terdiri atas palung subduksi terdalam',
          'Karena cahaya matahari menembus hingga dasar laut (zona fotik) dan didukung pasokan nutrien Arlindo/upwelling bagi terumbu karang serta ikan',
        ],
        correctIndex: 3,
        explanation:
          'Zona neritik (0–200 m) menerima penetrasi cahaya matahari penuh untuk fotosintesis fitoplankton, lamun, dan simbion karang, diperkuat aliran nutrien Arlindo dan upwelling di perairan Raja Ampat.',
        points: 10,
      },
      {
        orderNum: 7,
        questionType: 'short_analysis',
        prompt:
          'Di sebuah teluk pesisir, hutan mangrove ditebang habis untuk reklamasi. Beberapa bulan kemudian, padang lamun dan terumbu karang di perairan depannya mengalami kerusakan parah. Analisislah mekanisme efek domino (domino effect) antar-ketiga benteng ekosistem pesisir tersebut!',
        contextData: 'LKPD-12 — Analisis Efek Domino Ekosistem Pesisir HOTS C4 (TP E.6.3)',
        rubricKeywords: [
          'akar mangrove',
          'sedimen',
          'lumpur',
          'menimbun',
          'padang lamun',
          'keruh',
          'cahaya matahari',
          'fotosintesis',
          'terumbu karang',
          'zooxanthellae',
        ],
        explanation:
          'Tanpa akar mangrove yang menahan dan menyaring sedimen/polutan sungai, lumpur dari daratan langsung lolos menimbun padang lamun hingga mati. Hilangnya penyaringan mangrove dan penstabil sedimen lamun membuat air laut keruh sehingga cahaya matahari terhalang dan alga simbiotik (zooxanthellae) pada terumbu karang gagal berfotosintesis hingga karang memutih dan mati.',
        points: 20,
      },
      {
        orderNum: 8,
        questionType: 'short_analysis',
        prompt:
          'Susunlah Rencana Aksi Konservasi Terpadu untuk mengatasi krisis DAS Remu Sorong dan pencemaran laut yang mencakup 3 taktik: (1) Taktik Hulu, (2) Taktik Hilir & Aksi 3R Rumah Tangga, dan (3) Taktik Air Tanah untuk memperbesar infiltrasi!',
        contextData: 'LKPD-10 & LKPD-12 — Formulir Rencana Aksi Konservasi HOTS C6 (TP E.6.3–E.6.4)',
        rubricKeywords: [
          'reboisasi',
          'vegetasi',
          'hulu',
          'rawa',
          'saringan sampah',
          '3R',
          'plastik',
          'biopori',
          'sumur resapan',
          'infiltrasi',
          'rainwater',
        ],
        explanation:
          '(1) Taktik Hulu: reboisasi dan perlindungan sabuk hijau perbukitan hulu DAS Remu untuk menekan erosi & runoff; (2) Taktik Hilir & 3R: mempertahankan rawa retensi banjir, memasang saringan sampah saluran air, serta pilah sampah 3R (Reduce, Reuse, Recycle) dari rumah agar mikroplastik tidak bermuara ke laut; (3) Taktik Air Tanah: membuat lubang resapan biopori, sumur resapan, dan pemanenan air hujan untuk memperbesar infiltrasi dan menahan intrusi air laut.',
        points: 20,
      },
    ],
  },
  {
    slug: 'block-test-geosfer-fase-e',
    sphere: 'evaluasi',
    title: 'Block Test Terpadu Geosfer — Semester Genap Fase E',
    subtitle:
      'Evaluasi Sumatif Komprehensif lintas Bab 4 (Litosfer), Bab 5 (Atmosfer), dan Bab 6 (Hidrosfer) berbasis Paket Block Test IPS Geografi Kelas X (KKTP 75).',
    sourceReference: 'Paket_Block_Test_IPS_Geografi_FaseE_Semester_Genap.docx',
    estimatedMinutes: 45,
    totalPoints: 100,
    orderNum: 4,
    teacherNoteDefault:
      'Evaluasi sumatif resmi lintas tiga geosfer. Baca setiap stimulus dengan cermat; kerjakan 8 soal pilihan ganda HOTS dan 2 studi kasus analisis secara runtut.',
    questions: [
      {
        orderNum: 1,
        questionType: 'multiple_choice',
        prompt:
          'Lapisan kerak benua yang membentuk daratan utama didominasi batuan granit dengan unsur mineral utama Silisium dan Aluminium sehingga disebut lapisan ....',
        contextData: 'Block Test Bab 4 — Litosfer (TP E.4.1)',
        options: ['Sima', 'Sial', 'Astenosfer', 'Barisfer'],
        correctIndex: 1,
        explanation:
          'Kerak benua disebut lapisan Sial (Silisium–Aluminium) yang didominasi granit dengan massa jenis ±2,7 g/cm³, berbeda dari kerak samudra Sima (Silisium–Magnesium, basalt ±3,0 g/cm³).',
        points: 8,
      },
      {
        orderNum: 2,
        questionType: 'multiple_choice',
        prompt:
          'Gerak tektonik relatif cepat pada wilayah sempit yang menghasilkan pegunungan lipatan (antiklinal–sinklinal) serta patahan (horst, graben, dan sesar geser) disebut gerak ....',
        contextData: 'Block Test Bab 4 — Litosfer (TP E.4.2)',
        options: ['Epirogenesa positif', 'Epirogenesa negatif', 'Orogenesa', 'Ablasi fluvial'],
        correctIndex: 2,
        explanation:
          'Gerak orogenesa berlangsung relatif cepat pada area sempit dan membentuk rangkaian pegunungan lipatan (folding) serta zona patahan (faulting).',
        points: 8,
      },
      {
        orderNum: 3,
        questionType: 'multiple_choice',
        prompt:
          'Pengikisan tebing pantai oleh hempasan gelombang laut secara terus-menerus serta pengendapan material lumpur sungai yang membentuk daratan baru subur di muara berturut-turut disebut ....',
        contextData: 'Block Test Bab 4 — Litosfer (TP E.4.3)',
        options: [
          'Ablasi dan Morena',
          'Deflasi dan Stalaktit',
          'Eksarasi dan Gumuk Pasir',
          'Abrasi dan Delta',
        ],
        correctIndex: 3,
        explanation:
          'Abrasi adalah pengikisan pantai oleh gelombang/arus laut, sedangkan Delta adalah endapan lumpur dan pasir fluvial yang terakumulasi di muara sungai.',
        points: 8,
      },
      {
        orderNum: 4,
        questionType: 'multiple_choice',
        prompt:
          'Lapisan atmosfer pada ketinggian ±80–700 km bagian bawah (Ionosfer) memiliki nilai strategis bagi komunikasi manusia karena mengandung partikel bermuatan listrik yang berfungsi ....',
        contextData: 'Block Test Bab 5 — Atmosfer (TP E.5.1)',
        options: [
          'Memantulkan gelombang radio jarak jauh dan memunculkan fenomena Aurora',
          'Membentuk awan Cumulonimbus penyebab hujan lebat',
          'Menurunkan suhu hingga −90 °C untuk membakar meteor',
          'Menyimpan cadangan oksigen terpadat bagi pernapasan',
        ],
        correctIndex: 0,
        explanation:
          'Ionosfer pada lapisan termosfer berisi ion bermuatan listrik yang memantulkan gelombang radio komunikasi jarak jauh dan menjadi tempat terbentuknya cahaya Aurora.',
        points: 8,
      },
      {
        orderNum: 5,
        questionType: 'multiple_choice',
        prompt:
          'Dalam klasifikasi iklim Koppen, wilayah Papua Barat Daya dan Kalimantan yang beriklim tropis basah dengan curah hujan tinggi merata sepanjang tahun diberi kode simbol ....',
        contextData: 'Block Test Bab 5 — Atmosfer (TP E.5.3)',
        options: ['Af', 'Aw', 'BWh', 'ET'],
        correctIndex: 0,
        explanation:
          'Kode Af pada klasifikasi Koppen menunjukkan iklim Hutan Hujan Tropis dengan suhu hangat dan curah hujan melimpah sepanjang tahun tanpa musim kering tegas.',
        points: 8,
      },
      {
        orderNum: 6,
        questionType: 'multiple_choice',
        prompt:
          'Peningkatan konsentrasi gas rumah kaca (CO₂ dan CH₄) memicu pemanasan global yang berdampak langsung pada ekosistem pesisir Sorong dan Kepulauan Raja Ampat berupa ....',
        contextData: 'Block Test Bab 5 — Atmosfer (TP E.5.5)',
        options: [
          'Pembekuan permukaan air laut di sekitar Selat Sele',
          'Berhentinya seluruh proses evaporasi di samudra tropis',
          'Kenaikan muka air laut (sea level rise) dan pemutihan terumbu karang (coral bleaching)',
          'Turunnya suhu harian rata-rata menjadi di bawah 5 °C',
        ],
        correctIndex: 2,
        explanation:
          'Pemanasan global mencairkan es kutub dan memuaikan air laut (kenaikan muka air laut) serta menaikkan suhu perairan tropis yang memicu pemutihan karang (coral bleaching).',
        points: 8,
      },
      {
        orderNum: 7,
        questionType: 'multiple_choice',
        prompt:
          'Tahapan siklus hidrologi berupa meresapnya air hujan melalui pori-pori permukaan tanah menuju lapisan bawah permukaan disebut ..., sedangkan laut dangkal (<200 m) seperti Laut Jawa dan Laut Arafuru yang terbentuk akibat naiknya muka laut menggenangi dataran benua tergolong ....',
        contextData: 'Block Test Bab 6 — Hidrosfer (TP E.6.1 & E.6.2)',
        options: [
          'Adveksi dan Laut Ingresi',
          'Infiltrasi dan Laut Transgresi',
          'Transpirasi dan Palung Laut',
          'Kondensasi dan Laut Regresi',
        ],
        correctIndex: 1,
        explanation:
          'Infiltrasi adalah peresapan air hujan ke pori tanah permukaan, dan Laut Transgresi adalah laut dangkal hasil penggenangan paparan benua oleh naiknya permukaan laut.',
        points: 8,
      },
      {
        orderNum: 8,
        questionType: 'multiple_choice',
        prompt:
          'Berdasarkan UNCLOS 1982, lebar jalur Laut Teritorial Indonesia tempat berlakunya kedaulatan penuh NKRI atas kolom air, dasar laut, tanah di bawahnya, dan ruang udara di atasnya adalah sejauh ....',
        contextData: 'Block Test Bab 6 — Hidrosfer (TP E.6.5)',
        options: ['3 mil laut', '24 mil laut', '200 mil laut', '12 mil laut'],
        correctIndex: 3,
        explanation:
          'Laut Teritorial Indonesia membentang selebar 12 mil laut diukur dari garis pangkal kepulauan dengan kedaulatan penuh NKRI (menghormati hak lintas damai kapal asing).',
        points: 8,
      },
      {
        orderNum: 9,
        questionType: 'short_analysis',
        prompt:
          'Jelaskan perbedaan mekanisme dan dampak antara fenomena El Niño dan La Niña terhadap curah hujan, pertanian, dan risiko bencana hidrometeorologi di Indonesia, lalu rumuskan bagaimana petani sebaiknya memadukan kalender tanam lokal dengan data prakiraan musim BMKG!',
        contextData: 'Block Test HOTS C4–C5 — Integrasi Atmosfer & Ruang Hidup (TP E.5.3–E.5.5)',
        rubricKeywords: [
          'El Nino',
          'Pasifik',
          'kekeringan',
          'kemarau',
          'La Nina',
          'curah hujan',
          'banjir',
          'BMKG',
          'Oldeman',
          'palawija',
          'adaptasi',
        ],
        explanation:
          'El Niño (pemanasan Pasifik tengah–timur) menggeser awan hujan menjauhi Indonesia sehingga memicu kekeringan dan karhutla; La Niña (pendinginan Pasifik tengah–timur) menumpuk uap air di Indonesia sehingga curah hujan meningkat dan memicu banjir/longsor. Petani perlu memadukan kearifan lokal dengan buletin prakiraan musim BMKG dan klasifikasi Oldeman—misalnya memilih palawija tahan kering serta embung air saat prediksi El Niño.',
        points: 18,
      },
      {
        orderNum: 10,
        questionType: 'short_analysis',
        prompt:
          'Perairan Kepulauan Raja Ampat di Papua Barat Daya memiliki keanekaragaman hayati laut kelas dunia. Analisislah dua faktor geografis/oseanografis pendukungnya, jelaskan perbedaan kewenangan Indonesia di Laut Teritorial (12 mil) vs ZEE (200 mil), serta evaluasi mengapa pendekatan Ekonomi Biru (Blue Economy) jauh lebih unggul daripada penangkapan ikan destruktif!',
        contextData: 'Block Test HOTS C4–C5 — Integrasi Hidrosfer & Kewargaan Maritim (TP E.6.4–E.6.5)',
        rubricKeywords: [
          'Arlindo',
          'upwelling',
          'nutrien',
          'neritik',
          'teritorial',
          'kedaulatan penuh',
          'ZEE',
          'hak berdaulat',
          'ekonomi biru',
          'blue economy',
          'terumbu karang',
          'berkelanjutan',
        ],
        explanation:
          'Faktor oseanografis Raja Ampat: pertemuan Arlindo & upwelling kaya nutrien serta perairan tropis neritik jernih. Laut Teritorial 12 mil = kedaulatan penuh atas air, dasar laut, dan udara; ZEE 200 mil = hak berdaulat atas seluruh SDA hayati & nonhayati dengan kebebasan navigasi internasional. Penangkapan ikan destruktif (bom/potasium) menghancurkan karang pemijahan ikan dan memutus nafkah jangka panjang, sedangkan Blue Economy (ekowisata terkelola & perikanan lestari) melestarikan ekosistem sekaligus menumbuhkan kesejahteraan berkelanjutan.',
        points: 18,
      },
    ],
  },
];
