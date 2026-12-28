export interface EarthEraMilestone {
  id: string;
  ageLabel: string;
  shortAge: string;
  eonOrPeriod: string;
  title: string;
  continentState: string;
  environmentMetric: string;
  summary: string;
  keyEvents: string[];
  sphereHighlights: {
    litosfer: string;
    atmosfer: string;
    hidrosfer: string;
  };
  continentConfig:
    | 'magma'
    | 'rodinia'
    | 'pangaea'
    | 'split-laurasia-gondwana'
    | 'cretaceous'
    | 'ice-age'
    | 'modern';
  imageUrl: string;
  imageCaption: string;
  imageCredit: string;
  sourceUrl: string;
  accentColor: string;
}

export interface ScientificFactItem {
  id: string;
  sphere: 'litosfer' | 'atmosfer' | 'hidrosfer';
  metric: string;
  title: string;
  fact: string;
  source: string;
  sourceUrl: string;
}

export const EARTH_HISTORY_TIMELINE: EarthEraMilestone[] = [
  {
    id: 'hadean-formation',
    ageLabel: '4,54 – 4,0 Miliar Tahun Lalu',
    shortAge: '4,54 Ga',
    eonOrPeriod: 'Eon Hadean',
    title: 'Kelahiran Bumi & Samudra Magma',
    continentState: 'Belum ada benua stabil; permukaan berupa kerak basalt panas dan lava cair.',
    environmentMetric: 'Suhu permukaan >1.200 °C · O₂ ≈ 0%',
    summary:
      'Bumi terbentuk dari akresi debu, batuan, dan planetesimal yang mengelilingi Matahari muda. Panas benturan dan peluruhan radioaktif membuat logam berat (besi & nikel) tenggelam membentuk inti, sementara silikat ringan mengapung membentuk mantel dan kerak awal.',
    keyEvents: [
      'Tabrakan planetesimal Theia membentuk Bulan dan memiringkan sumbu rotasi Bumi (~23,4°).',
      'Diferensiasi planet memisahkan inti besi-nikel padat/cair, mantel silikat, dan kerak tipis.',
      'Letusan vulkanik masif melepaskan gas pembentuk atmosfer dan uap air purba.',
    ],
    sphereHighlights: {
      litosfer: 'Diferensiasi inti besi-nikel dan mantel silikat; benturan raksasa (Theia) membentuk Bulan.',
      atmosfer: 'Atmosfer purba kaya CO₂, uap air, metana, dan sulfur dari letusan gunung api tanpa oksigen bebas.',
      hidrosfer: 'Uap air mulai mengembun menjelang akhir Hadean saat suhu kerak turun di bawah 100 °C.',
    },
    continentConfig: 'magma',
    imageUrl: '/assets/history/era-1-hadean.webp',
    imageCaption: 'Ilustrasi ilmiah Bumi muda era Hadean saat permukaan masih berupa samudra magma pijar dan kerap dihantam planetesimal.',
    imageCredit: 'NASA / Wikimedia Commons',
    sourceUrl: 'https://science.nasa.gov/earth/',
    accentColor: '#C84B31',
  },
  {
    id: 'archean-oceans-gox',
    ageLabel: '4,0 – 2,0 Miliar Tahun Lalu',
    shortAge: '4,0 Ga',
    eonOrPeriod: 'Arkean & Paleoproterozoikum',
    title: 'Lahirnya Samudra Purba & Oksigen Pertama',
    continentState: 'Muncul kraton/inti benua kecil pertama yang kelak bergabung menjadi superbenua awal.',
    environmentMetric: 'Oksigen (O₂) mulai naik drastis ~2,4 Ga',
    summary:
      'Hujan deras selama jutaan tahun mengisi cekungan kerak menjadi samudra pertama. Mikroorganisme fotosintetik (sianobakteri) mulai melepaskan oksigen ke laut dan udara, memicu Peristiwa Oksidasi Besar (Great Oxidation Event) sekitar 2,4 miliar tahun lalu.',
    keyEvents: [
      'Terbentuknya batuan tertua Bumi dan koloni stromatolit di perairan dangkal.',
      'Great Oxidation Event mengubah kimia atmosfer dan mengendapkan besi berpita (BIF).',
      'Perisai awal ozon (O₃) mulai melindungi kehidupan laut dari sinar UV.',
    ],
    sphereHighlights: {
      litosfer: 'Terbentuknya batuan granit tertua di kraton benua serta endapan besi berpita (BIF).',
      atmosfer: 'Kadar oksigen (O₂) mulai naik drastis, merintis terbentuknya lapisan ozon (O₃) pelindung UV.',
      hidrosfer: 'Samudra global stabil menutupi hampir seluruh planet; sirkulasi hidrologi awal aktif.',
    },
    continentConfig: 'rodinia',
    imageUrl: '/assets/history/era-2-archean.webp',
    imageCaption: 'Stromatolit nyata di Shark Bay, Australia Barat — bukti hidup koloni sianobakteri yang melepaskan oksigen pertama Bumi.',
    imageCredit: 'Wikimedia Commons (CC BY-SA)',
    sourceUrl: 'https://naturalhistory.si.edu/education/teaching-resources/paleontology/geologic-time',
    accentColor: '#0D7A6F',
  },
  {
    id: 'rodinia-snowball',
    ageLabel: '1.100 – 540 Juta Tahun Lalu',
    shortAge: '900 Ma',
    eonOrPeriod: 'Neoproterozoikum',
    title: 'Superbenua Rodinia & Bumi Bola Salju',
    continentState: 'Hampir seluruh daratan menyatu dalam superbenua Rodinia sebelum terpecah.',
    environmentMetric: 'Suhu global anjlok · Glasiasi ekstrem',
    summary:
      'Pergerakan lempeng menyatukan benua menjadi Rodinia lalu memecahnya. Pelapukan batuan silikat secara masif menyerap CO₂ atmosfer sehingga suhu Bumi anjlok dan memicu beberapa episode glasiasi ekstrem yang dikenal sebagai Snowball Earth.',
    keyEvents: [
      'Penyatuan kraton kuno membentuk superbenua Rodinia sebelum era Pangea.',
      'Penyerapan CO₂ secara cepat memicu pembekuan es hingga dekat khatulistiwa.',
      'Pencairan es membuka jalan bagi Ledakan Kambrium (keanekaragaman hayati laut).',
    ],
    sphereHighlights: {
      litosfer: 'Siklus superbenua awal: tabrakan dan pemekaran lempeng membentuk pegunungan raksasa kuno.',
      atmosfer: 'Penurunan CO₂ drastis melemahkan efek rumah kaca dan mendinginkan suhu global secara ekstrem.',
      hidrosfer: 'Lembaran es laut meluas hingga dekat khatulistiwa sebelum mencair oleh letusan vulkanik.',
    },
    continentConfig: 'rodinia',
    imageUrl: '/assets/history/era-3-rodinia.webp',
    imageCaption: 'Rekonstruksi paleogeografi superbenua Rodinia sekitar 900 juta tahun lalu sebelum terpecah memicu era glasiasi global.',
    imageCredit: 'Wikimedia Commons (CC BY-SA)',
    sourceUrl: 'https://dinosaurpictures.org/ancient-earth',
    accentColor: '#0B6FA4',
  },
  {
    id: 'pangaea-assembly',
    ageLabel: '300 – 250 Juta Tahun Lalu',
    shortAge: '250 Ma',
    eonOrPeriod: 'Akhir Paleozoikum',
    title: 'Penyatuan Superbenua Pangea',
    continentState: 'Seluruh benua menyatu dalam satu daratan raksasa Pangea dikelilingi Samudra Panthalassa.',
    environmentMetric: 'Pedalaman gurun panas · 1 samudra global',
    summary:
      'Sesuai teori Apungan Benua yang digagas Alfred Wegener (1912), seluruh daratan modern pernah bersatu membentuk Pangea ("seluruh daratan"). Bagian dalam benua yang sangat jauh dari laut berubah menjadi gurun kering ekstrem.',
    keyEvents: [
      'Bukti kecocokan pantai Amerika Selatan & Afrika serta kesamaan fosil Mesosaurus.',
      'Tumbukan lempeng mengangkat pegunungan purba Appalachian dan Ural.',
      'Samudra tunggal Panthalassa mengelilingi benua dengan Teluk Laut Tethys di sisi timur.',
    ],
    sphereHighlights: {
      litosfer: 'Tabrakan lempeng membentuk pegunungan purba seperti Appalachian dan Ural.',
      atmosfer: 'Iklim bagian pedalaman Pangea sangat kering dan panas akibat jauhnya pasokan uap air laut.',
      hidrosfer: 'Satu samudra global raksasa (Panthalassa) dan Teluk Laut Tethys di sisi timur.',
    },
    continentConfig: 'pangaea',
    imageUrl: '/assets/history/era-4-pangaea.webp',
    imageCaption: 'Peta rekonstruksi superbenua Pangea saat seluruh daratan Bumi menyatu di sekeliling Samudra Panthalassa.',
    imageCredit: 'USGS / Wikimedia Commons',
    sourceUrl: 'https://www.britannica.com/place/Pangea',
    accentColor: '#B06B00',
  },
  {
    id: 'pangaea-breakup',
    ageLabel: '200 – 145 Juta Tahun Lalu',
    shortAge: '200 Ma',
    eonOrPeriod: 'Jura (Mesozoikum)',
    title: 'Pecahnya Pangea: Laurasia & Gondwana',
    continentState: 'Pangea retak menjadi Laurasia (utara) dan Gondwana (selatan); Samudra Atlantik mulai lahir.',
    environmentMetric: 'CO₂ tinggi · Iklim hangat lembap',
    summary:
      'Arus konveksi mantel membelah Pangea dari tengah. Laurasia bergerak ke utara (Amerika Utara, Eropa, Asia), sementara Gondwana bergerak ke selatan (Amerika Selatan, Afrika, India, Australia, Antartika) membuka cekungan Atlantik Tengah.',
    keyEvents: [
      'Rifting/pemekaran dasar laut melahirkan cikal bakal Samudra Atlantik dan Hindia.',
      'Laurasia memisahkan diri ke utara sementara Gondwana pecah di belahan selatan.',
      'Sirkulasi laut global berubah drastis sehingga iklim dunia menghangat merata.',
    ],
    sphereHighlights: {
      litosfer: 'Zona pemekaran (divergen) menghasilkan punggung tengah samudra dan kerak basalt baru.',
      atmosfer: 'Kadar CO₂ tinggi dan iklim hangat lembap merata tanpa tutupan es permanen di kutub.',
      hidrosfer: 'Terbukanya jalur laut baru (Atlantik & Hindia awal) mengubah arus laut global secara drastis.',
    },
    continentConfig: 'split-laurasia-gondwana',
    imageUrl: '/assets/history/era-5-laurasia-gondwana.webp',
    imageCaption: 'Peta pemisahan Pangea sekitar 200 juta tahun lalu menjadi dua daratan besar: Laurasia di utara dan Gondwana di selatan.',
    imageCredit: 'USGS / Wikimedia Commons',
    sourceUrl: 'https://pubs.usgs.gov/gip/dynamic/dynamic.html',
    accentColor: '#C84B31',
  },
  {
    id: 'cretaceous-drift',
    ageLabel: '100 – 50 Juta Tahun Lalu',
    shortAge: '66 Ma',
    eonOrPeriod: 'Kapur – Paleogen',
    title: 'Pemisahan Afrika–Amerika & Melajunya India',
    continentState: 'Amerika Selatan terpisah dari Afrika; lempeng India melesat ke utara menabrak Eurasia.',
    environmentMetric: 'Muka laut tinggi · Tumbukan Chicxulub',
    summary:
      'Pemekaran Samudra Atlantik Selatan makin lebar. Sekitar 66 juta tahun lalu tumbukan asteroid Chicxulub memicu kepunahan dinosaurus non-unggas. Selanjutnya sekitar 50 juta tahun lalu tabrakan India–Eurasia mengangkat Pegunungan Himalaya.',
    keyEvents: [
      'Tumbukan asteroid Chicxulub (Yukatan, 66 Ma) memicu pendinginan mendadak atmosfer.',
      'Lempeng India bergerak cepat ke utara lalu bertabrakan membentuk Pegunungan Himalaya.',
      'Benua Amerika, Afrika, dan Australia makin mendekati posisi modernnya.',
    ],
    sphereHighlights: {
      litosfer: 'Orogenesa kolisi membentuk Himalaya; tumbukan asteroid meninggalkan kawah di Semenanjung Yukatan.',
      atmosfer: 'Debu dan aerosol sulfat pascatumbukan sempat menggelapkan langit dan mendinginkan iklim global.',
      hidrosfer: 'Permukaan laut global jauh lebih tinggi sehingga sebagian besar paparan benua tergenang.',
    },
    continentConfig: 'cretaceous',
    imageUrl: '/assets/history/era-6-cretaceous.webp',
    imageCaption: 'Rekonstruksi ilmiah tumbukan asteroid Chicxulub sekitar 66 juta tahun lalu yang mengubah iklim dan mengakhiri era dinosaurus.',
    imageCredit: 'NASA / Wikimedia Commons',
    sourceUrl: 'https://science.nasa.gov/earth/earth-observatory/',
    accentColor: '#B06B00',
  },
  {
    id: 'indonesia-modern',
    ageLabel: '20 Juta Tahun Lalu – Kini',
    shortAge: 'Kini',
    eonOrPeriod: 'Neogen – Kuarter',
    title: 'Lahirnya Kepulauan Nusantara & Zaman Es',
    continentState: 'Pertemuan lempeng Eurasia, Indo-Australia, Pasifik & Filipina membentuk Cincin Api Indonesia.',
    environmentMetric: 'Lempeng gerak 2–7 cm/th · Muka laut +120 m',
    summary:
      'Subduksi aktif di barat Sumatera hingga selatan Jawa–Nusa Tenggara serta tabrakan Sesar Sorong dan Busur Banda mengangkat kepulauan Indonesia. Pada Zaman Es Kuarter, Paparan Sunda & Sahul sempat menjadi daratan luas sebelum tergenang menjadi Laut Jawa & Arafuru.',
    keyEvents: [
      'Subduksi dan tumbukan 4 lempeng membentuk rangkaian gunung api aktif Nusantara.',
      'Berakhirnya Zaman Es menaikkan muka laut ±120 m dan melahirkan laut transgresi dangkal.',
      'Jalur Arus Lintas Indonesia (Arlindo) menghubungkan Pasifik–Hindia untuk iklim global.',
    ],
    sphereHighlights: {
      litosfer: 'Terbentuknya rangkaian gunung api aktif Indonesia dan pergerakan lempeng ~2–7 cm/tahun.',
      atmosfer: 'Sirkulasi monsun Asia–Australia dan iklim tropis basah mengatur pola hujan Kepulauan Nusantara.',
      hidrosfer: 'Mencairnya es menaikkan muka laut ±120 m, membentuk laut transgresi dangkal & jalur Arlindo.',
    },
    continentConfig: 'modern',
    imageUrl: '/assets/history/era-7-modern.webp',
    imageCaption: 'Citra satelit NASA Blue Marble yang memperlihatkan wujud nyata benua dan samudra Bumi pada masa kini.',
    imageCredit: 'NASA Earth Observatory',
    sourceUrl: 'https://eyes.nasa.gov/apps/earth/',
    accentColor: '#0D7A6F',
  },
];

export const SCIENTIFIC_FACTS: ScientificFactItem[] = [
  // LITOSFER (8 fakta)
  {
    id: 'lit-1',
    sphere: 'litosfer',
    metric: '12,26 km',
    title: 'Lubang Bor Terdalam Manusia Hanya 0,19% Jari-Jari Bumi',
    fact: 'Kola Superdeep Borehole di Rusia berhenti di kedalaman 12,26 km karena suhu batuan mencapai 180 °C—jauh dari mantel yang dimulai di bawah kerak.',
    source: 'USGS',
    sourceUrl: 'https://pubs.usgs.gov/gip/dynamic/dynamic.html',
  },
  {
    id: 'lit-2',
    sphere: 'litosfer',
    metric: '2 – 7 cm/th',
    title: 'Lempeng Tektonik Bergerak Secepat Tumbuhnya Kuku',
    fact: 'Lempeng Indo-Australia mendorong ke utara di bawah Indonesia sekitar 6–7 cm per tahun, cukup untuk mengumpulkan energi gempa besar selama puluhan hingga ratusan tahun.',
    source: 'USGS Earthquakes',
    sourceUrl: 'https://earthquake.usgs.gov/earthquakes/map/',
  },
  {
    id: 'lit-3',
    sphere: 'litosfer',
    metric: '±127 gunung',
    title: 'Indonesia Memiliki Gunung Api Aktif Terbanyak di Dunia',
    fact: 'Berada di pertemuan tiga lempeng besar dan Cincin Api Pasifik, Indonesia memiliki lebih dari 120 gunung api aktif tipe A, B, dan C yang terus dipantau PVMBG.',
    source: 'PVMBG & Smithsonian GVP',
    sourceUrl: 'https://volcano.si.edu/',
  },
  {
    id: 'lit-4',
    sphere: 'litosfer',
    metric: '>5.200 °C',
    title: 'Inti Dalam Bumi Sepanas Permukaan Matahari',
    fact: 'Meski suhunya melampaui 5.200 °C, inti dalam Bumi tetap berwujud padat karena tekanan gravitasi di pusat planet mencapai lebih dari 3,6 juta atmosfer.',
    source: 'Cambridge Deep Earth',
    sourceUrl: 'https://deepearth.esc.cam.ac.uk/deep-earth-explorers-3/online-exhibition-experience/a-century-of-deep-earth-discoveries/',
  },
  {
    id: 'lit-5',
    sphere: 'litosfer',
    metric: '±70 km',
    title: 'Kerak Benua Jauh Lebih Tebal daripada Kerak Samudra',
    fact: 'Di bawah pegunungan tinggi seperti Himalaya, ketebalan kerak benua granit (Sial) dapat mencapai 70 km, sedangkan kerak samudra basalt (Sima) umumnya hanya 5–10 km.',
    source: 'Britannica',
    sourceUrl: 'https://www.britannica.com/science/Earth/Interior-structure',
  },
  {
    id: 'lit-6',
    sphere: 'litosfer',
    metric: '±4,4 Ga',
    title: 'Kristal Zirkon Australia Menjadi Saksi Tertua Kerak Bumi',
    fact: 'Butiran mineral zirkon dari Jack Hills, Australia Barat berusia sekitar 4,4 miliar tahun dan membuktikan adanya kerak padat serta air cair sangat awal di Bumi.',
    source: 'NASA Earth Observatory',
    sourceUrl: 'https://earthobservatory.nasa.gov/',
  },
  {
    id: 'lit-7',
    sphere: 'litosfer',
    metric: '200 – 1.000 th',
    title: 'Membentuk 1 cm Tanah Subur Memerlukan Ratusan Tahun',
    fact: 'Pelapukan fisik, kimia, dan biologis membentuk tanah sangat lambat, tetapi satu kejadian erosi berat akibat hutan gundul dapat menghanyutkannya dalam hitungan jam.',
    source: 'Badan Geologi ESDM',
    sourceUrl: 'https://geologi.esdm.go.id/',
  },
  {
    id: 'lit-8',
    sphere: 'litosfer',
    metric: '±65.000 km',
    title: 'Rangkaian Pegunungan Terpanjang Ada di Dasar Laut',
    fact: 'Punggung Tengah Samudra (Mid-Ocean Ridge) membentang sekitar 65.000 km mengelilingi Bumi—jauh lebih panjang daripada Pegunungan Andes atau Himalaya.',
    source: 'NOAA Ocean Exploration',
    sourceUrl: 'https://oceanexplorer.noaa.gov/',
  },

  // ATMOSFER (8 fakta)
  {
    id: 'atm-1',
    sphere: 'atmosfer',
    metric: '±80%',
    title: 'Troposfer Menyimpan Hampir Seluruh Massa & Cuaca Bumi',
    fact: 'Meskipun hanya setebal 8–18 km (kurang dari 0,3% jari-jari Bumi), troposfer menampung sekitar 75–80% massa total atmosfer serta hampir seluruh uap air dan awan hujan.',
    source: 'UCAR SciEd',
    sourceUrl: 'https://scied.ucar.edu/learning-zone/atmosphere/layers-earths-atmosphere',
  },
  {
    id: 'atm-2',
    sphere: 'atmosfer',
    metric: '78% N₂ · 21% O₂',
    title: 'Oksigen Bukan Gas Terbanyak di Udara yang Kita Hirup',
    fact: 'Atmosfer kering Bumi didominasi oleh Nitrogen (±78%), diikuti Oksigen (±21%), Argon (±0,93%), dan Karbon Dioksida (~0,04%), ditambah uap air yang berubah-ubah.',
    source: 'NASA Climate',
    sourceUrl: 'https://science.nasa.gov/climate-change/',
  },
  {
    id: 'atm-3',
    sphere: 'atmosfer',
    metric: '−0,6 °C / 100 m',
    title: 'Suhu Turun Drastis Saat Mendaki Pegunungan Tropis',
    fact: 'Di wilayah khatulistiwa seperti Indonesia, rata-rata penurunan suhu (lapse rate) sekitar 0,6 °C setiap kenaikan 100 meter—itulah sebabnya puncak Jayawijaya di Papua tetap bersalju.',
    source: 'BMKG Indonesia',
    sourceUrl: 'https://www.bmkg.go.id/',
  },
  {
    id: 'atm-4',
    sphere: 'atmosfer',
    metric: '−90 °C',
    title: 'Mesosfer Adalah Lapisan Paling Dingin di Atmosfer',
    fact: 'Di puncak mesosfer (sekitar 85 km), suhu dapat anjlok hingga −90 °C. Gesekan udara di lapisan inilah yang membakar jutaan meteor sebelum menghantam permukaan Bumi.',
    source: 'Kármán Line 3D',
    sourceUrl: 'https://freetoolonline.com/space-3d/karman-line-atmosphere-layers.html',
  },
  {
    id: 'atm-5',
    sphere: 'atmosfer',
    metric: '±90%',
    title: 'Hampir Semua Ozon Pelindung Berada di Stratosfer',
    fact: 'Sekitar 90% molekul ozon (O₃) terkonsentrasi pada ketinggian 15–35 km di stratosfer, menyerap radiasi ultraviolet-B (UV-B) yang merusak DNA dan ekosistem laut.',
    source: 'NASA Ozone Watch',
    sourceUrl: 'https://ozonewatch.gsfc.nasa.gov/',
  },
  {
    id: 'atm-6',
    sphere: 'atmosfer',
    metric: '3 – 6 juta/hari',
    title: 'Jutaan Sambaran Petir Terjadi di Atmosfer Setiap Hari',
    fact: 'Awan Cumulonimbus tropis memisahkan muatan positif dan negatif di dalam troposfer, menghasilkan sekitar 3 hingga 6 juta kilatan petir di seluruh planet tiap hari.',
    source: 'WMO Cloud Atlas',
    sourceUrl: 'https://cloudatlas.wmo.int/en/home.html',
  },
  {
    id: 'atm-7',
    sphere: 'atmosfer',
    metric: '100 – 400 km',
    title: 'Warna Aurora Ditentukan oleh Jenis Gas & Ketinggiannya',
    fact: 'Tabrakan partikel matahari dengan oksigen di ketinggian ~100–200 km memancarkan cahaya hijau, sedangkan oksigen di atas 250 km dan nitrogen memancarkan warna merah hingga ungu.',
    source: 'NASA Space Place',
    sourceUrl: 'https://spaceplace.nasa.gov/aurora/en/',
  },
  {
    id: 'atm-8',
    sphere: 'atmosfer',
    metric: '±408 km',
    title: 'Stasiun Luar Angkasa (ISS) Mengorbit di Termosfer Atas',
    fact: 'Meski atmosfer sangat tipis di ketinggian ±408 km, masih ada sedikit molekul udara yang menyebabkan hambatan ringan sehingga orbit ISS perlu dinaikkan secara berkala.',
    source: 'Earth Nullschool Live',
    sourceUrl: 'https://earth.nullschool.net/#current/wind/primary/waves/overlay=wind/orthographic=-231.42,-0.87,2502',
  },

  // HIDROSFER (8 fakta)
  {
    id: 'hid-1',
    sphere: 'hidrosfer',
    metric: '97,5% vs 2,5%',
    title: 'Hanya Sekitar 2,5% Air di Bumi Berupa Air Tawar',
    fact: 'Dari total air Bumi, 97,5% berada di lautan sebagai air asin. Dari sisa 2,5% air tawar, sebagian besar terkunci dalam gletser dan lapisan es kutub—kurang dari 1% yang mudah diakses.',
    source: 'USGS Water Science',
    sourceUrl: 'https://www.usgs.gov/special-topics/water-science-school/science/water-cycle',
  },
  {
    id: 'hid-2',
    sphere: 'hidrosfer',
    metric: '10.920+ m',
    title: 'Palung Mariana Lebih Dalam daripada Tinggi Gunung Everest',
    fact: 'Challenger Deep di Palung Mariana mencapai kedalaman hampir 11 km. Jika Gunung Everest (8,85 km) diletakkan di dasarnya, puncaknya masih terbenam lebih dari 2 km di bawah permukaan laut.',
    source: 'NOAA Ocean Exploration',
    sourceUrl: 'https://oceanexplorer.noaa.gov/',
  },
  {
    id: 'hid-3',
    sphere: 'hidrosfer',
    metric: '±15 Sv',
    title: 'Arlindo Memindahkan Air Laut Setara Ribuan Sungai Besar',
    fact: 'Arus Lintas Indonesia (Arlindo) mengalirkan sekitar 15 juta meter kubik air laut per detik dari Samudra Pasifik ke Samudra Hindia, mengatur suhu laut dunia dan kesuburan perikanan RI.',
    source: 'BRIN & PUSHIDROSAL',
    sourceUrl: 'https://www.pushidrosal.id/',
  },
  {
    id: 'hid-4',
    sphere: 'hidrosfer',
    metric: '35 g/L',
    title: 'Rata-Rata Salinitas Laut Global Sekitar 35 PSU',
    fact: 'Setiap satu liter air laut normal mengandung rata-rata 35 gram garam terlarut (mayoritas natrium klorida), meskipun di muara sungai besar dan Laut Baltik kadarnya jauh lebih rendah.',
    source: 'NOAA Climate.gov',
    sourceUrl: 'https://www.climate.gov/',
  },
  {
    id: 'hid-5',
    sphere: 'hidrosfer',
    metric: '±9 hari',
    title: 'Satu Molekul Uap Air Bertahan Singkat di Atmosfer',
    fact: 'Rata-rata waktu tinggal (residence time) uap air di atmosfer hanya sekitar 9 hari sebelum jatuh kembali sebagai hujan—jauh lebih singkat dibanding air samudra dalam (~3.000 tahun).',
    source: 'IWMI Water Cycle Map',
    sourceUrl: 'https://iwmihq-hydrological-cycle.static.hf.space/wasa-map.html',
  },
  {
    id: 'hid-6',
    sphere: 'hidrosfer',
    metric: '±76%',
    title: 'Segitiga Terumbu Karang Indonesia Pusat Hayati Laut Dunia',
    fact: 'Perairan Indonesia termasuk Raja Ampat menampung sekitar 76% spesies terumbu karang pembentuk terumbu dunia yang tumbuh optimal di zona neritik jernih (<200 m).',
    source: 'KKP RI',
    sourceUrl: 'https://kkp.go.id/',
  },
  {
    id: 'hid-7',
    sphere: 'hidrosfer',
    metric: '350 – 400 °C',
    title: 'Air di Ventilasi Hidrotermal Tetap Cair pada Suhu 400 °C',
    fact: 'Di punggung tengah samudra, tekanan air laut dalam mencegah semburan air panas 400 °C dari cerobong black smoker berubah menjadi uap, menopang ekosistem tanpa cahaya matahari.',
    source: 'Smithsonian Ocean',
    sourceUrl: 'https://ocean.si.edu/',
  },
  {
    id: 'hid-8',
    sphere: 'hidrosfer',
    metric: '±30%',
    title: 'Akuifer Bawah Tanah Menyimpan Hampir Sepertiga Air Tawar',
    fact: 'Sekitar 30% air tawar Bumi tersimpan di pori-pori batuan dan pasir bawah permukaan (akuifer), yang terus terisi ulang lewat infiltrasi hujan di kawasan hutan dan daerah resapan.',
    source: 'National Geographic',
    sourceUrl: 'https://education.nationalgeographic.org/resource/hydrosphere/',
  },
];
