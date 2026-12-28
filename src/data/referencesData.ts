export interface ExternalReferenceItem {
  id: string;
  category: 'litosfer' | 'atmosfer' | 'hidrosfer' | 'terpadu';
  title: string;
  sourceOrg: string;
  region: 'Internasional' | 'Indonesia';
  type: 'Interaktif' | 'Peta Live' | 'Artikel' | 'Simulasi';
  url: string;
  summary: string;
}

export const REFERENCE_CATEGORIES: {
  id: ExternalReferenceItem['category'];
  label: string;
  subtitle: string;
  accentColor: string;
}[] = [
  {
    id: 'terpadu',
    label: 'Terpadu & Sejarah Bumi',
    subtitle: 'Simulasi 3D Bumi, pergeseran benua Pangea, dan atlas sistem planet global',
    accentColor: '#7C5A1E',
  },
  {
    id: 'litosfer',
    label: 'Litosfer',
    subtitle: 'Tektonik lempeng, pemantauan gunung api aktif, gempa bumi, dan geologi',
    accentColor: '#B84A27',
  },
  {
    id: 'atmosfer',
    label: 'Atmosfer',
    subtitle: 'Lapisan udara, prakiraan cuaca real-time, dinamika iklim global, dan ozon',
    accentColor: '#1D6396',
  },
  {
    id: 'hidrosfer',
    label: 'Hidrosfer',
    subtitle: 'Siklus air, oseanografi, batimetri dasar laut, dan konservasi maritim',
    accentColor: '#0F766E',
  },
];

export const EXTERNAL_REFERENCES: ExternalReferenceItem[] = [
  // TERPADU & SEJARAH BUMI
  {
    id: 'ref-nasa-eyes',
    category: 'terpadu',
    title: 'NASA Eyes on the Earth',
    sourceOrg: 'NASA',
    region: 'Internasional',
    type: 'Interaktif',
    url: 'https://eyes.nasa.gov/apps/earth/',
    summary: 'Visualisasi 3D langsung satelit pemantau Bumi beserta data vital CO₂, suhu permukaan, tinggi muka laut, dan ozon.',
  },
  {
    id: 'ref-ancient-earth',
    category: 'terpadu',
    title: 'Ancient Earth Globe (750 Juta Tahun Lalu)',
    sourceOrg: 'Dinosaur Pictures / PALEOMAP',
    region: 'Internasional',
    type: 'Interaktif',
    url: 'https://dinosaurpictures.org/ancient-earth',
    summary: 'Putar bola Bumi purba dari 750 juta tahun lalu hingga hari ini untuk melihat langsung bersatunya dan pecahnya Pangea.',
  },
  {
    id: 'ref-nasa-worldview',
    category: 'terpadu',
    title: 'NASA Earthdata Worldview',
    sourceOrg: 'NASA',
    region: 'Internasional',
    type: 'Peta Live',
    url: 'https://worldview.earthdata.nasa.gov/',
    summary: 'Jelajahi lebih dari 1.200 citra satelit global harian untuk mengamati awan siklon, abu vulkanik, dan arus laut.',
  },
  {
    id: 'ref-britannica-pangaea',
    category: 'terpadu',
    title: 'Pangea & Continental Drift',
    sourceOrg: 'Encyclopaedia Britannica',
    region: 'Internasional',
    type: 'Artikel',
    url: 'https://www.britannica.com/place/Pangea',
    summary: 'Rangkuman ilmiah pembentukan superbenua Pangea, pemecahan menjadi Laurasia dan Gondwana, serta bukti fosilnya.',
  },
  {
    id: 'ref-big-geoportal',
    category: 'terpadu',
    title: 'Tanah Air Indonesia — Inageoportal',
    sourceOrg: 'Badan Informasi Geospasial (BIG)',
    region: 'Indonesia',
    type: 'Peta Live',
    url: 'https://tanahair.indonesia.go.id/',
    summary: 'Portal resmi peta rupabumi, garis pantai, dan informasi geospasial wilayah Indonesia dari hulu hingga pesisir.',
  },

  // LITOSFER
  {
    id: 'ref-usgs-earthquakes',
    category: 'litosfer',
    title: 'USGS Latest Earthquakes Map',
    sourceOrg: 'U.S. Geological Survey (USGS)',
    region: 'Internasional',
    type: 'Peta Live',
    url: 'https://earthquake.usgs.gov/earthquakes/map/',
    summary: 'Peta gempa bumi global real-time lengkap garis batas lempeng tektonik, kedalaman hiposentrum, dan magnitudo.',
  },
  {
    id: 'ref-smithsonian-volcano',
    category: 'litosfer',
    title: 'Global Volcanism Program',
    sourceOrg: 'Smithsonian Institution',
    region: 'Internasional',
    type: 'Peta Live',
    url: 'https://volcano.si.edu/',
    summary: 'Basis data resmi aktivitas seluruh gunung api aktif dunia termasuk laporan erupsi mingguan di Indonesia.',
  },
  {
    id: 'ref-usgs-dynamic-earth',
    category: 'litosfer',
    title: 'This Dynamic Earth: Story of Plate Tectonics',
    sourceOrg: 'USGS',
    region: 'Internasional',
    type: 'Artikel',
    url: 'https://pubs.usgs.gov/gip/dynamic/dynamic.html',
    summary: 'Referensi klasik interaktif web tentang teori tektonik lempeng, pemekaran dasar laut, dan subduksi.',
  },
  {
    id: 'ref-phet-tectonics',
    category: 'litosfer',
    title: 'PhET Plate Tectonics & Earth Science',
    sourceOrg: 'University of Colorado Boulder',
    region: 'Internasional',
    type: 'Simulasi',
    url: 'https://phet.colorado.edu/en/simulations/filter?subjects=earth-science',
    summary: 'Kumpulan simulasi laboratorium sains Bumi interaktif untuk eksperimen kerak, tekanan, dan dinamika planet.',
  },
  {
    id: 'ref-pvmbg-magma',
    category: 'litosfer',
    title: 'MAGMA Indonesia — Pemantauan Geologi',
    sourceOrg: 'PVMBG Badan Geologi ESDM',
    region: 'Indonesia',
    type: 'Peta Live',
    url: 'https://magma.esdm.go.id/',
    summary: 'Sistem pemantauan resmi status gunung api aktif, gerakan tanah (longsor), dan gempa bumi di seluruh Indonesia.',
  },

  // ATMOSFER
  {
    id: 'ref-bmkg-cuaca',
    category: 'atmosfer',
    title: 'Portal Resmi Cuaca & Iklim Indonesia',
    sourceOrg: 'BMKG',
    region: 'Indonesia',
    type: 'Peta Live',
    url: 'https://www.bmkg.go.id/',
    summary: 'Prakiraan cuaca kabupaten/kota, peringatan dini hidrometeorologi, citra satelit awan Himawari, dan iklim Indonesia.',
  },
  {
    id: 'ref-ucar-atmosphere',
    category: 'atmosfer',
    title: 'Layers of Earth’s Atmosphere',
    sourceOrg: 'UCAR Center for Science Education',
    region: 'Internasional',
    type: 'Artikel',
    url: 'https://scied.ucar.edu/learning-zone/atmosphere/layers-earths-atmosphere',
    summary: 'Penjelasan visual terstruktur setiap lapisan dari troposfer hingga eksosfer beserta grafik suhu terhadap ketinggian.',
  },
  {
    id: 'ref-nasa-climate',
    category: 'atmosfer',
    title: 'NASA Science — Earth Climate & Vital Signs',
    sourceOrg: 'NASA',
    region: 'Internasional',
    type: 'Interaktif',
    url: 'https://science.nasa.gov/climate-change/',
    summary: 'Grafik interaktif pemanasan global, konsentrasi CO₂ atmosfer, suhu rata-rata planet, dan dampak perubahan iklim.',
  },
  {
    id: 'ref-noaa-climate',
    category: 'atmosfer',
    title: 'NOAA Climate.gov — Maps & Data',
    sourceOrg: 'NOAA',
    region: 'Internasional',
    type: 'Peta Live',
    url: 'https://www.climate.gov/',
    summary: 'Atlas iklim global dari NOAA termasuk pemantauan berkala fenomena El Niño, La Niña (ENSO), dan suhu permukaan laut.',
  },
  {
    id: 'ref-earth-nullschool',
    category: 'atmosfer',
    title: 'Earth Nullschool — Peta Angin Global Live',
    sourceOrg: 'Cameron Beccario / GFS Data',
    region: 'Internasional',
    type: 'Interaktif',
    url: 'https://earth.nullschool.net/',
    summary: 'Bola dunia 3D interaktif yang menampilkan aliran angin monsun, jet stream, tekanan udara, dan arus laut secara live.',
  },

  // HIDROSFER
  {
    id: 'ref-usgs-water-cycle',
    category: 'hidrosfer',
    title: 'USGS Water Cycle Diagram & School',
    sourceOrg: 'USGS Water Science School',
    region: 'Internasional',
    type: 'Interaktif',
    url: 'https://www.usgs.gov/special-topics/water-science-school/science/water-cycle',
    summary: 'Diagram dan penjelasan resmi siklus air lengkap termasuk infiltrasi, akuifer, sungai, dan penguapan samudra.',
  },
  {
    id: 'ref-noaa-ocean',
    category: 'hidrosfer',
    title: 'NOAA Ocean Exploration & Deep Sea',
    sourceOrg: 'NOAA',
    region: 'Internasional',
    type: 'Artikel',
    url: 'https://oceanexplorer.noaa.gov/',
    summary: 'Galeri temuan ROV laut dalam tentang palung samudra, terumbu karang dalam, dan ventilasi hidrotermal black smoker.',
  },
  {
    id: 'ref-smithsonian-ocean',
    category: 'hidrosfer',
    title: 'Smithsonian Ocean Portal',
    sourceOrg: 'Smithsonian Institution',
    region: 'Internasional',
    type: 'Artikel',
    url: 'https://ocean.si.edu/',
    summary: 'Eksplorasi ekosistem laut, arus samudra, karbon biru, dan keterkaitan laut dengan iklim Bumi.',
  },
  {
    id: 'ref-natgeo-hydrosphere',
    category: 'hidrosfer',
    title: 'National Geographic Education — Hydrosphere',
    sourceOrg: 'National Geographic',
    region: 'Internasional',
    type: 'Artikel',
    url: 'https://education.nationalgeographic.org/resource/hydrosphere/',
    summary: 'Materi ringkas kelas menengah tentang perairan darat, zona laut, dan konservasi sumber daya air.',
  },
  {
    id: 'ref-pushidrosal',
    category: 'hidrosfer',
    title: 'Portal Peta Laut & Hidrografi Indonesia',
    sourceOrg: 'PUSHIDROSAL TNI AL',
    region: 'Indonesia',
    type: 'Peta Live',
    url: 'https://www.pushidrosal.id/',
    summary: 'Informasi resmi survei batimetri, pasang surut, dan pemetaan kelautan wilayah kedaulatan perairan Indonesia.',
  },
];
