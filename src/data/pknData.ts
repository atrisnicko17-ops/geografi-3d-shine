import type {
  SocialFactItem,
  SocialInstitutionItem,
  SocialReferenceItem,
  SocialTimelineItem,
} from './antropologiData';

export interface GotongRoyongTradition {
  id: string;
  name: string;
  region: string;
  xPercent: number;
  yPercent: number;
  meaning: string;
  example: string;
  color: string;
  imageUrl: string;
  imageAlt: string;
  photoCredit: string;
}

export interface PknBab4Visual {
  environment: 'Sekolah' | 'Masyarakat' | 'Negara';
  title: string;
  caption: string;
  imageUrl: string;
  imageAlt: string;
  photoCredit: string;
}

export interface CitizenshipCase {
  id: string;
  environment: 'Sekolah' | 'Masyarakat' | 'Negara';
  rights: string[];
  obligations: string[];
  belaNegaraExample: string;
  constitutionRef: string;
}

export const PKN_GOTONG_ROYONG_PIN: GotongRoyongTradition[] = [
  {
    id: 'gr-marsiadapari',
    name: 'Marsiadapari',
    region: 'Sumatra Utara (Batak)',
    xPercent: 18,
    yPercent: 34,
    meaning: 'Bekerja sama bergiliran secara sukarela tanpa upah pada lahan pertanian atau hajatan.',
    example: 'Warga satu kampung bersama-sama menanam atau memanen padi di ladang tetangga.',
    color: '#B91C1C',
    imageUrl: '/assets/pkn/marsiadapari-batak.webp',
    imageAlt: 'Hamparan sawah padi masyarakat Batak di Ronggur Ni Huta, Pulau Samosir, Sumatra Utara',
    photoCredit: 'Wikimedia Commons · CC BY-SA 4.0 (Sawah Padi Ronggur Ni Huta, Samosir)',
  },
  {
    id: 'gr-sambatan',
    name: 'Sambatan',
    region: 'Jawa Tengah & DIY',
    xPercent: 39,
    yPercent: 72,
    meaning: 'Tradisi saling membantu membangun atau memperbaiki rumah tetangga dengan ikhlas.',
    example: 'Tetangga berkumpul menaikkan atap rumah atau membersihkan saluran air desa.',
    color: '#9A6B16',
    imageUrl: '/assets/pkn/sambatan-jawa.webp',
    imageAlt: 'Warga bergotong royong memindahkan dan membangun rumah bersama dalam tradisi Sambatan',
    photoCredit: 'Wikimedia Commons · CC BY-SA 4.0 (Gotong Royong Pindah Rumah)',
  },
  {
    id: 'gr-subak',
    name: 'Subak',
    region: 'Bali',
    xPercent: 50,
    yPercent: 76,
    meaning: 'Organisasi pengairan sawah berbasis asas harmoni Tri Hita Karana (diakui UNESCO).',
    example: 'Pembagian air irigasi secara adil melalui musyawarah seluruh petani subak.',
    color: '#0D7A6F',
    imageUrl: '/assets/pkn/subak-bali.webp',
    imageAlt: 'Sawah terasering Subak Jatiluwih di Tabanan, Bali yang diakui sebagai Warisan Dunia UNESCO',
    photoCredit: 'Wikimedia Commons · CC BY-SA 4.0 (Subak Jatiluwih, Bali)',
  },
  {
    id: 'gr-mapalus',
    name: 'Mapalus',
    region: 'Minahasa (Sulawesi Utara)',
    xPercent: 66,
    yPercent: 40,
    meaning: 'Sistem tolong-menolong timbal balik untuk tujuan bersama dan kesejahteraan komunitas.',
    example: 'Kelompok warga bersama membuka kebun, membangun jembatan, atau menjaga duka.',
    color: '#0B6FA4',
    imageUrl: '/assets/pkn/mapalus-minahasa.webp',
    imageAlt: 'Lanskap dataran tinggi dan pemukiman agraris Minahasa di Tomohon, Sulawesi Utara',
    photoCredit: 'Wikimedia Commons · CC BY-SA 4.0 (Dataran Tinggi Minahasa, Tomohon)',
  },
  {
    id: 'gr-bakar-batu',
    name: 'Bakar Batu',
    region: 'Papua & Papua Pegunungan',
    xPercent: 87,
    yPercent: 58,
    meaning: 'Tradisi memasak dan berbagi makanan bersama sebagai lambang syukur, perdamaian, dan persatuan.',
    example: 'Seluruh warga membawa hasil kebun, menyusun batu panas, dan makan bersama tanpa sekat.',
    color: '#5C7A4A',
    imageUrl: '/assets/pkn/bakar-batu-papua.webp',
    imageAlt: 'Tradisi Bakar Batu (Barapen) masyarakat Papua sebagai simbol syukur dan kebersamaan',
    photoCredit: 'Wikimedia Commons · CC BY-SA 4.0 (Tradisi Bakar Batu Papua)',
  },
];

export const PKN_BAB4_VISUALS: Record<'Sekolah' | 'Masyarakat' | 'Negara', PknBab4Visual> = {
  Sekolah: {
    environment: 'Sekolah',
    title: 'Upacara Bendera & Disiplin Pelajar',
    caption:
      'Pelajar mewujudkan kesadaran bela negara melalui upacara bendera, tertib belajar, OSIS, dan saling menghormati di sekolah.',
    imageUrl: '/assets/pkn/bela-negara-nkri.webp',
    imageAlt: 'Pelaksanaan upacara bendera Hari Senin di lingkungan sekolah Indonesia',
    photoCredit: 'Wikimedia Commons · CC BY-SA 4.0 (Upacara Bendera Hari Senin)',
  },
  Masyarakat: {
    environment: 'Masyarakat',
    title: 'Gotong Royong & Kerukunan Warga',
    caption:
      'Partisipasi warga dalam kerja bakti, siskamling, dan saling membantu tetangga memperkokoh ketahanan sosial NKRI.',
    imageUrl: '/assets/pkn/sambatan-jawa.webp',
    imageAlt: 'Kebersamaan warga masyarakat Indonesia bergotong royong membantu sesama',
    photoCredit: 'Wikimedia Commons · CC BY-SA 4.0 (Gotong Royong Masyarakat)',
  },
  Negara: {
    environment: 'Negara',
    title: 'Kedaulatan Rakyat & Konstitusi NKRI',
    caption:
      'Kompleks Gedung MPR/DPR RI melambangkan sistem demokrasi konstitusional berdasarkan Pancasila dan UUD NRI Tahun 1945.',
    imageUrl: '/assets/pkn/garuda-pancasila.webp',
    imageAlt: 'Kompleks Gedung MPR dan DPR Republik Indonesia di Jakarta',
    photoCredit: 'Wikimedia Commons · CC BY-SA 3.0 (Kompleks Gedung MPR/DPR RI)',
  },
};

export const PKN_KOENTJARANINGRAT_4_TYPES = [
  { num: 1, title: 'Kegiatan Pertanian', desc: 'Tolong-menolong mengolah sawah, menanam, hingga panen raya secara bergiliran.' },
  { num: 2, title: 'Sekitar Rumah Tangga', desc: 'Kerja bakti memperbaiki atap rumah, membersihkan pekarangan, atau membuat sumur warga.' },
  { num: 3, title: 'Persiapan Upacara / Pesta', desc: 'Membantu tetangga menyiapkan pernikahan, syukuran, atau upacara adat dan keagamaan.' },
  { num: 4, title: 'Kecelakaan, Bencana & Kematian', desc: 'Evakuasi korban bencana alam, santunan duka, dan pemulihan fasilitas bersama secara sukarela.' },
];

export const PKN_CITIZENSHIP_ENVIRONMENTS: CitizenshipCase[] = [
  {
    id: 'env-sekolah',
    environment: 'Sekolah',
    rights: [
      'Mendapatkan pendidikan dan bimbingan yang bermutu tanpa diskriminasi.',
      'Menyampaikan pendapat atau aspirasi secara santun melalui OSIS dan diskusi kelas.',
      'Memperoleh rasa aman, perlindungan dari perundungan (bullying), serta fasilitas belajar layak.',
    ],
    obligations: [
      'Menghormati tata tertib sekolah, guru, dan sesama teman dari latar belakang berbeda.',
      'Menjaga kebersihan ruang kelas lewat jadwal piket sukarela dan merawat fasilitas umum.',
      'Belajar tekun, jujur saat ujian, dan aktif bekerja sama dalam kelompok belajar.',
    ],
    belaNegaraExample: 'Mengikuti upacara bendera, mata pelajaran Pendidikan Pancasila, Pramuka, dan LDKS.',
    constitutionRef: 'Pasal 31 Ayat (1) & Pasal 28 UUD NRI 1945',
  },
  {
    id: 'env-masyarakat',
    environment: 'Masyarakat',
    rights: [
      'Hidup aman, tenteram, dan memperoleh perlindungan dari gangguan ketertiban umum.',
      'Menjalankan ibadah dan tradisi sesuai keyakinan tanpa paksaan pihak lain.',
      'Memanfaatkan fasilitas umum dan layanan kesehatan secara adil.',
    ],
    obligations: [
      'Mengikuti kerja bakti membersihkan lingkungan dan menjaga kerukunan antarumat beragama.',
      'Menghindari penyebaran ujaran kebencian atau hoaks bernuansa SARA.',
      'Membantu tetangga yang terdampak musibah melalui gotong royong dan bakti sosial.',
    ],
    belaNegaraExample: 'Menjaga keamanan lingkungan (siskamling), tanggap bencana, dan merawat kebersihan bersama.',
    constitutionRef: 'Pasal 28E, Pasal 29 Ayat (2), & Asas Kekeluargaan',
  },
  {
    id: 'env-negara',
    environment: 'Negara',
    rights: [
      'Persamaan kedudukan di dalam hukum dan pemerintahan (Pasal 27 Ayat 1).',
      'Pekerjaan dan penghidupan yang layak bagi kemanusiaan (Pasal 27 Ayat 2).',
      'Kemerdekaan berserikat, berkumpul, dan mengeluarkan pendapat (Pasal 28 & 28E).',
    ],
    obligations: [
      'Menaati hukum dan peraturan perundang-undangan (contoh: tertib lalu lintas & bayar pajak).',
      'Ikut serta dalam upaya pembelaan negara (Pasal 27 Ayat 3).',
      'Ikut serta dalam usaha pertahanan dan keamanan negara (Pasal 30 Ayat 1).',
    ],
    belaNegaraExample: 'Mengabdi sesuai profesi (guru, dokter, psikolog, teknisi), mencintai produk lokal, dan menjaga lingkungan.',
    constitutionRef: 'Pasal 27 Ayat (1)–(3) & Pasal 30 UUD NRI 1945',
  },
];

export const PKN_CITIZENSHIP_PRINCIPLES = [
  { term: 'Ius Sanguinis', meaning: 'Asas kewarganegaraan berdasarkan keturunan / darah orang tua.' },
  { term: 'Ius Soli', meaning: 'Asas kewarganegaraan berdasarkan tempat / negara kelahiran seseorang.' },
  { term: 'Apatride', meaning: 'Status tidak memiliki kewarganegaraan (lahir di negara ius sanguinis dari orang tua ius soli).' },
  { term: 'Bipatride', meaning: 'Status memiliki dua kewarganegaraan sekaligus (lahir di negara ius soli dari orang tua ius sanguinis).' },
  { term: 'Naturalisasi', meaning: 'Tata cara hukum bagi warga negara asing untuk memperoleh kewarganegaraan Indonesia (UU 12/2006).' },
];

export const PKN_HISTORY_TIMELINE: SocialTimelineItem[] = [
  { id: 'pkn-tl-1', period: 'Abad ke-14 (Majapahit)', title: 'Kitab Sutasoma Karya Mpu Tantular', chapter: 'bab3', summary: 'Mpu Tantular (penganut Buddha Tantrayana di Majapahit yang bercorak Hindu) menuliskan kalimat "Bhinneka Tunggal Ika Tan Hana Dharma Mangrwa" untuk merangkul keberagaman keyakinan.', keyInsight: 'Awal mula filosofi kesatuan dalam keragaman di Nusantara.' },
  { id: 'pkn-tl-2', period: '1945 (Sidang BPUPK)', title: 'Penggalian Semboyan & Dasar Negara', chapter: 'bab3', summary: 'Mohammad Yamin mengangkat kembali semboyan Bhinneka Tunggal Ika dalam sidang BPUPK, lalu diusulkan Soekarno masuk dalam lambang negara Garuda Pancasila rancangan Sultan Hamid II.', keyInsight: 'Menjadi jati diri persatuan Indonesia modern.' },
  { id: 'pkn-tl-3', period: '18 Agustus 1945', title: 'Pengesahan UUD 1945 & Hak Warga Negara', chapter: 'bab4', summary: 'PPKI mengesahkan UUD 1945 sebagai konstitusi tertulis yang menjamin persamaan kedudukan warga negara, kebebasan berpendapat, serta pertahanan keamanan negara.', keyInsight: 'Landasan hukum utama kehidupan bernegara NKRI.' },
  { id: 'pkn-tl-4', period: '2006 (UU No. 12 Tahun 2006)', title: 'Penguatan Hukum Kewarganegaraan RI', chapter: 'bab4', summary: 'Mengatur asas ius sanguinis, ius soli terbatas, pencegahan apatride, serta prosedur naturalisasi guna melindungi hak warga negara Indonesia.', keyInsight: 'Menegaskan kedudukan dan status hukum WNI.' },
  { id: 'pkn-tl-5', period: '2009 (UU No. 24 Tahun 2009)', title: 'Bendera, Bahasa, dan Lambang Negara', chapter: 'bab3', summary: 'Pasal 24 Ayat (4) secara tegas menyatakan semboyan Bhinneka Tunggal Ika pada Garuda Pancasila menggambarkan persatuan dan kesatuan bangsa Indonesia.', keyInsight: 'Simbol persatuan resmi yang dilindungi undang-undang.' },
];

export const PKN_FACTS: SocialFactItem[] = [
  { id: 'pf-1', chapter: 'bab3', category: 'Lambang Negara', title: 'Arti Bulu Garuda: 17-8-1945', detail: 'Sayap Garuda berbulu 17 helai (tanggal), ekor 8 helai (bulan Agustus), pangkal ekor 19 helai, dan leher 45 helai (tahun kemerdekaan Indonesia).', sourceLabel: 'Setneg / UU 24/2009', sourceUrl: 'https://www.setneg.go.id/' },
  { id: 'pf-2', chapter: 'bab3', category: 'Sejarah', title: 'Bhinneka Tunggal Ika di Kitab Sutasoma', detail: 'Semboyan ini mencerminkan toleransi beragama di Majapahit. Di era modern maknanya meluas merangkul keragaman suku, bahasa, adat, dan budaya.', sourceLabel: 'BPIP RI', sourceUrl: 'https://bpip.go.id/' },
  { id: 'pf-3', chapter: 'bab3', category: 'Perancang', title: 'Sultan Hamid II Merancang Garuda Pancasila', detail: 'Garuda Pancasila dirancang oleh Sultan Hamid II dan disempurnakan bersama Presiden Soekarno serta masukan tokoh bangsa sebelum diresmikan tahun 1950.', sourceLabel: 'Perpusnas RI', sourceUrl: 'https://www.perpusnas.go.id/' },
  { id: 'pf-4', chapter: 'bab3', category: 'Gotong Royong', title: 'Kerja Sama vs Gotong Royong', detail: 'Kerja sama bisa berdasar perjanjian/kontrak dua pihak, sedangkan gotong royong adalah tradisi khas Indonesia yang berlandaskan kerelaan, keikhlasan, dan tanpa pamrih.', sourceLabel: 'Kemendikdasmen', sourceUrl: 'https://buku.kemdikbud.go.id/' },
  { id: 'pf-5', chapter: 'bab3', category: 'Sosiologi', title: '4 Jenis Gotong Royong Koentjaraningrat', detail: 'Pertanian, sekitar rumah tangga, persiapan upacara/pesta, serta saat kecelakaan/bencana/kematian.', sourceLabel: 'Kebudayaan RI', sourceUrl: 'https://kebudayaan.kemdikbud.go.id/' },
  { id: 'pf-6', chapter: 'bab3', category: 'Ekonomi Pancasila', title: 'Koperasi & Mohammad Hatta', detail: 'Mohammad Hatta merumuskan koperasi sebagai usaha bersama berdasarkan asas kekeluargaan dan tolong-menolong untuk kemakmuran bersama, bukan persaingan bebas.', sourceLabel: 'Kemenkop RI', sourceUrl: 'https://kemenkopukm.go.id/' },
  { id: 'pf-7', chapter: 'bab3', category: 'Harmoni Sosial', title: 'Bahaya Isu SARA di Era Digital', detail: 'Isu SARA bersifat provokatif karena mengeksploitasi perbedaan sehingga melemahkan kepercayaan, memicu diskriminasi, dan merusak persatuan bangsa.', sourceLabel: 'Kominfo / Literasi Digital', sourceUrl: 'https://literasidigital.id/' },
  { id: 'pf-8', chapter: 'bab3', category: 'Regulasi', title: 'Pasal 24 Ayat (4) UU No. 24 Tahun 2009', detail: 'Menegaskan kedudukan resmi semboyan Bhinneka Tunggal Ika sebagai gambaran persatuan dan kesatuan bangsa dan negara Indonesia.', sourceLabel: 'JDIH Nasional', sourceUrl: 'https://jdihn.go.id/' },
  { id: 'pf-9', chapter: 'bab4', category: 'Konstitusi', title: 'Pasal 27 Ayat (1): Kesetaraan di Hukum', detail: 'Segala warga negara bersamaan kedudukannya di dalam hukum dan pemerintahan serta wajib menjunjung hukum itu tanpa kecuali (contoh: patuh lalu lintas).', sourceLabel: 'MKRI — UUD 1945', sourceUrl: 'https://www.mkri.id/' },
  { id: 'pf-10', chapter: 'bab4', category: 'Hak & Kewajiban', title: 'Keseimbangan Konteks Kolektif', detail: 'Hak pribadi tidak boleh merugikan orang lain, dan kewajiban dijalankan untuk memenuhi hak bersama agar tercipta tatanan sosial adil.', sourceLabel: 'MPR RI', sourceUrl: 'https://www.mpr.go.id/' },
  { id: 'pf-11', chapter: 'bab4', category: 'Peran Warga', title: 'Peran Positif vs Peran Negatif', detail: 'Peran positif meminta layanan negara (misal listrik/kesehatan); peran negatif menunjukkan ruang kebebasan warga (misal memilih agama sesuai keyakinan).', sourceLabel: 'BPIP RI', sourceUrl: 'https://bpip.go.id/' },
  { id: 'pf-12', chapter: 'bab4', category: 'Kewarganegaraan', title: 'Apatride vs Bipatride', detail: 'Apatride terjadi bila tak diakui negara mana pun (hak sipil terbatas); Bipatride terjadi bila seseorang memiliki dua kewarganegaraan sekaligus.', sourceLabel: 'Kemenkumham / Imigrasi', sourceUrl: 'https://www.imigrasi.go.id/' },
  { id: 'pf-13', chapter: 'bab4', category: 'Demokrasi', title: 'Pasal 28: Berserikat & Berpendapat', detail: 'Di sekolah, peserta didik mewujudkannya lewat OSIS, mengajukan kritik konstruktif, dan menyampaikan aspirasi secara tertib sesuai Pancasila.', sourceLabel: 'MKRI', sourceUrl: 'https://www.mkri.id/' },
  { id: 'pf-14', chapter: 'bab4', category: 'Bela Negara', title: 'Bela Negara Lewat Pengabdian Profesi', detail: 'Tidak hanya TNI menjaga perbatasan; seorang psikolog memulihkan korban bencana atau guru mendidik generasi muda juga termasuk wujud bela negara sesuai keahlian.', sourceLabel: 'Kemhan RI', sourceUrl: 'https://www.kemhan.go.id/' },
  { id: 'pf-15', chapter: 'bab4', category: 'Keamanan Negara', title: 'Polusi Lingkungan = Ancaman Non-Militer', detail: 'Kerusakan lingkungan dan polusi ekstrem dapat mengancam keselamatan rakyat serta keberlangsungan wilayah negara.', sourceLabel: 'UU No. 3 Tahun 2002', sourceUrl: 'https://jdihn.go.id/' },
  { id: 'pf-16', chapter: 'bab4', category: 'Peran Pelajar', title: '3 Wujud Bela Negara Pelajar', detail: 'Mengikuti pelajaran Pendidikan Pancasila, aktif berorganisasi (Pramuka/OSIS), dan mengikuti Latihan Dasar Kepemimpinan Siswa (LDKS).', sourceLabel: 'Kemendikdasmen', sourceUrl: 'https://buku.kemdikbud.go.id/' },
];

export const PKN_INSTITUTIONS: SocialInstitutionItem[] = [
  { id: 'pi-1', name: 'Majelis Permusyawaratan Rakyat (MPR)', shortName: 'MPR RI', role: 'Lembaga tinggi permusyawaratan rakyat yang berwenang mengubah dan menetapkan UUD 1945.', category: 'stratifikasi', regulation: 'Pasal 2 & 3 UUD NRI 1945', url: 'https://www.mpr.go.id/' },
  { id: 'pi-2', name: 'Dewan Perwakilan Rakyat (DPR)', shortName: 'DPR RI', role: 'Fungsi legislasi (membentuk UU), anggaran, dan pengawasan jalannya pemerintahan.', category: 'stratifikasi', regulation: 'Pasal 19–22B UUD NRI 1945', url: 'https://www.dpr.go.id/' },
  { id: 'pi-3', name: 'Mahkamah Konstitusi (MK)', shortName: 'MKRI', role: 'Menguji undang-undang terhadap UUD 1945 dan memutus sengketa kewenangan lembaga negara.', category: 'lintas', regulation: 'Pasal 24C UUD NRI 1945', url: 'https://www.mkri.id/' },
  { id: 'pi-4', name: 'Badan Pembinaan Ideologi Pancasila', shortName: 'BPIP', role: 'Merumuskan arah kebijakan dan edukasi pembudayaan nilai Pancasila & Bhinneka Tunggal Ika.', category: 'diferensiasi', regulation: 'Perpres No. 7 Tahun 2018', url: 'https://bpip.go.id/' },
  { id: 'pi-5', name: 'Kementerian Pertahanan & TNI', shortName: 'Kemhan / TNI', role: 'Menjaga kedaulatan wilayah, perbatasan negara, dan membina kesadaran bela negara.', category: 'stratifikasi', regulation: 'Pasal 30 UUD 1945 & UU No. 3/2002', url: 'https://www.kemhan.go.id/' },
  { id: 'pi-6', name: 'Kepolisian Negara RI (Polri)', shortName: 'Polri', role: 'Memelihara keamanan, ketertiban masyarakat, menegakkan hukum, dan melindungi warga.', category: 'stratifikasi', regulation: 'Pasal 30 Ayat (4) UUD 1945', url: 'https://polri.go.id/' },
];

export const PKN_REFERENCES: SocialReferenceItem[] = [
  // Bab 3 (9)
  { id: 'pr-3-1', category: 'bab3', title: 'Portal Resmi BPIP RI', publisher: 'BPIP', description: 'Materi pembinaan ideologi Pancasila dan semboyan Bhinneka Tunggal Ika.', url: 'https://bpip.go.id/' },
  { id: 'pr-3-2', category: 'bab3', title: 'UU No. 24 Tahun 2009 (Lambang Negara)', publisher: 'JDIH BPK', description: 'Aturan resmi Bendera, Bahasa, dan Lambang Negara serta Lagu Kebangsaan.', url: 'https://peraturan.bpk.go.id/' },
  { id: 'pr-3-3', category: 'bab3', title: 'Kementerian Koperasi RI', publisher: 'Kemenkop', description: 'Prinsip koperasi, asas kekeluargaan, dan ekonomi kerakyatan Pancasila.', url: 'https://kemenkopukm.go.id/' },
  { id: 'pr-3-4', category: 'bab3', title: 'Warisan Budaya UNESCO: Subak Bali', publisher: 'UNESCO', description: 'Profil sistem irigasi gotong royong Subak sebagai warisan dunia.', url: 'https://whc.unesco.org/en/list/1194/' },
  { id: 'pr-3-5', category: 'bab3', title: 'Portal Literasi Digital (Anti-SARA)', publisher: 'Komdigi', description: 'Panduan menangkal hoaks dan menjaga ruang digital sehat.', url: 'https://literasidigital.id/' },
  { id: 'pr-3-6', category: 'bab3', title: 'Direktorat Jenderal Kebudayaan', publisher: 'Kemendikdasmen', description: 'Tradisi gotong royong & keragaman budaya Nusantara.', url: 'https://kebudayaan.kemdikbud.go.id/' },
  { id: 'pr-3-7', category: 'bab3', title: 'Kementerian Agama — Moderasi', publisher: 'Kemenag', description: 'Edukasi toleransi dan kerukunan antarumat beragama.', url: 'https://kemenag.go.id/' },
  { id: 'pr-3-8', category: 'bab3', title: 'Kementerian Sekretariat Negara', publisher: 'Setneg', description: 'Sejarah dan penggunaan resmi lambang negara Garuda Pancasila.', url: 'https://www.setneg.go.id/' },
  { id: 'pr-3-9', category: 'bab3', title: 'Museum Nasional Indonesia', publisher: 'Kemendikdasmen', description: 'Koleksi sejarah Kerajaan Majapahit dan kebhinekaan Nusantara.', url: 'https://www.museumnasional.or.id/' },
  // Bab 4 (9)
  { id: 'pr-4-1', category: 'bab4', title: 'Naskah UUD NRI Tahun 1945', publisher: 'MPR RI', description: 'Teks resmi konstitusi termasuk Pasal 27–30 tentang warga negara.', url: 'https://www.mpr.go.id/' },
  { id: 'pr-4-2', category: 'bab4', title: 'Mahkamah Konstitusi RI', publisher: 'MKRI', description: 'Portal putusan, uji materi, dan edukasi hak konstitusional.', url: 'https://www.mkri.id/' },
  { id: 'pr-4-3', category: 'bab4', title: 'Kementerian Pertahanan RI', publisher: 'Kemhan', description: 'Program pembinaan kesadaran bela negara dan pertahanan rakyat semesta.', url: 'https://www.kemhan.go.id/' },
  { id: 'pr-4-4', category: 'bab4', title: 'Ditjen Imigrasi (Kewarganegaraan)', publisher: 'Imigrasi RI', description: 'Informasi resmi paspor, ius soli/sanguinis, dan kewarganegaraan.', url: 'https://www.imigrasi.go.id/' },
  { id: 'pr-4-5', category: 'bab4', title: 'Dewan Perwakilan Rakyat RI', publisher: 'DPR RI', description: 'Profil legislasi, partisipasi publik, dan pengawasan anggaran.', url: 'https://www.dpr.go.id/' },
  { id: 'pr-4-6', category: 'bab4', title: 'Kepolisian Negara RI', publisher: 'Polri', description: 'Layanan ketertiban, keamanan masyarakat, dan tertib lalu lintas.', url: 'https://polri.go.id/' },
  { id: 'pr-4-7', category: 'bab4', title: 'Komnas HAM RI', publisher: 'Komnas HAM', description: 'Advokasi perlindungan hak asasi dan persamaan kedudukan warga.', url: 'https://www.komnasham.go.id/' },
  { id: 'pr-4-8', category: 'bab4', title: 'Ombudsman RI', publisher: 'Ombudsman', description: 'Pengawasan pelayanan publik demi terpenuhinya hak warga negara.', url: 'https://ombudsman.go.id/' },
  { id: 'pr-4-9', category: 'bab4', title: 'BNPB — Tangguh Bencana', publisher: 'BNPB', description: 'Wujud bela negara non-militer dalam kesiapsiagaan bencana.', url: 'https://bnpb.go.id/' },
  // Lintas (9)
  { id: 'pr-l-1', category: 'lintas', title: 'Buku Pendidikan Pancasila Kelas X', publisher: 'SIBI Kemendikdasmen', description: 'Sumber resmi Kurikulum Merdeka Fase E.', url: 'https://buku.kemdikbud.go.id/' },
  { id: 'pr-l-2', category: 'lintas', title: 'JDIH Nasional', publisher: 'BPHN', description: 'Database hukum lengkap UU No. 12/2006, UU No. 24/2009, UU No. 3/2002.', url: 'https://jdihn.go.id/' },
  { id: 'pr-l-3', category: 'lintas', title: 'iCivics (Inspirasi Game Kewargaan)', publisher: 'iCivics', description: 'Referensi global simulasi pembelajaran konstitusi dan hak warga.', url: 'https://www.icivics.org/' },
  { id: 'pr-l-4', category: 'lintas', title: 'Portal Indonesia.go.id', publisher: 'Pemerintah RI', description: 'Informasi resmi struktur negara dan kebijakan nasional.', url: 'https://indonesia.go.id/' },
  { id: 'pr-l-5', category: 'lintas', title: 'Arsip Nasional Republik Indonesia', publisher: 'ANRI', description: 'Arsip sejarah kemerdekaan, BPUPK, dan PPKI.', url: 'https://www.anri.go.id/' },
  { id: 'pr-l-6', category: 'lintas', title: 'Perpustakaan Nasional RI', publisher: 'Perpusnas', description: 'Literatur sejarah kebangsaan dan Pancasila.', url: 'https://www.perpusnas.go.id/' },
  { id: 'pr-l-7', category: 'lintas', title: 'Komisi Yudisial RI', publisher: 'KY RI', description: 'Edukasi peradilan bersih dan integritas hukum.', url: 'https://www.komisiyudisial.go.id/' },
  { id: 'pr-l-8', category: 'lintas', title: 'BPS Indonesia', publisher: 'BPS', description: 'Statistik demografi dan pembangunan nasional.', url: 'https://www.bps.go.id/' },
  { id: 'pr-l-9', category: 'lintas', title: 'Portal Pendidikan Kemendikdasmen', publisher: 'Kemendikdasmen', description: 'Sumber belajar Kurikulum Merdeka lintas mata pelajaran.', url: 'https://www.kemdikbud.go.id/' },
];

export interface PknConstitutionCase {
  id: string;
  level: 'Level 1 · Dasar' | 'Level 2 · Penerapan' | 'Level 3 · Analisis';
  pasalRef: string;
  title: string;
  scenario: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const PKN_CONSTITUTION_CASES: PknConstitutionCase[] = [
  {
    id: 'cc-1',
    level: 'Level 1 · Dasar',
    pasalRef: 'Pasal 27 Ayat (1) UUD NRI 1945',
    title: 'Persamaan di Hadapan Hukum',
    scenario:
      'Saat berkendara menuju sekolah, seorang anak pejabat menerobos lampu merah di depan pos lalu lintas bersama pengendara lain. Bagaimana sikap penegak hukum yang sesuai konstitusi?',
    options: [
      'Menilang semua pelanggar secara sama tanpa memandang status jabatan orang tua.',
      'Memberi teguran ringan khusus anak pejabat dan menilang pengendara lain.',
      'Membiarkan keduanya demi menghindari perdebatan di jalan raya.',
    ],
    correctIndex: 0,
    explanation:
      'Pasal 27 Ayat (1) menegaskan segala warga negara bersamaan kedudukannya di dalam hukum dan pemerintahan, serta wajib menjunjung hukum itu dengan tidak ada kecualinya.',
  },
  {
    id: 'cc-2',
    level: 'Level 1 · Dasar',
    pasalRef: 'Pasal 27 Ayat (2) UUD NRI 1945',
    title: 'Hak Pekerjaan & Penghidupan Layak',
    scenario:
      'Sebuah perusahaan lokal menolak pelamar kerja yang kompeten semata-mata karena asal daerahnya, bukan karena kemampuan teknis atau wawancara. Apa evaluasi konstitusionalnya?',
    options: [
      'Hal itu sah karena perusahaan swasta bebas menolak berdasarkan suku.',
      'Bertentangan dengan hak tiap warga atas pekerjaan dan penghidupan yang layak serta prinsip non-diskriminasi.',
      'Tidak berkaitan dengan UUD 1945 karena hanya mengatur pegawai negeri.',
    ],
    correctIndex: 1,
    explanation:
      'Pasal 27 Ayat (2) menjamin tiap-tiap warga negara berhak atas pekerjaan dan penghidupan yang layak bagi kemanusiaan, yang wajib bebas dari diskriminasi asal daerah.',
  },
  {
    id: 'cc-3',
    level: 'Level 2 · Penerapan',
    pasalRef: 'Pasal 27 Ayat (3) UUD NRI 1945',
    title: 'Wujud Bela Negara Pelajar',
    scenario:
      'Sebagai pelajar kelas X, temanmu berpendapat bahwa bela negara hanya dilakukan oleh TNI yang mengangkat senjata di perbatasan. Jawaban paling tepat berdasarkan UUD 1945 adalah?',
    options: [
      'Setuju, karena pelajar belum cukup umur untuk ikut pembelaan negara.',
      'Menyarankan pelajar fokus bermain media sosial selama situasi negara aman.',
      'Meluruskan bahwa bela negara adalah hak dan kewajiban tiap warga, termasuk lewat belajar tekun, anti-hoaks, dan Pramuka.',
    ],
    correctIndex: 2,
    explanation:
      'Pasal 27 Ayat (3) menyatakan setiap warga negara berhak dan wajib ikut serta dalam upaya pembelaan negara — bagi pelajar diwujudkan lewat pendidikan kewarganegaraan, pengabdian, dan disiplin belajar.',
  },
  {
    id: 'cc-4',
    level: 'Level 2 · Penerapan',
    pasalRef: 'Pasal 28 & 28E Ayat (3) UUD NRI 1945',
    title: 'Kemerdekaan Menyampaikan Pendapat',
    scenario:
      'Pengurus OSIS ingin mengusulkan penambahan ruang baca sekolah yang lebih nyaman. Langkah mana yang mencerminkan hak berserikat dan berpendapat secara bertanggung jawab?',
    options: [
      'Menyebarkan sindiran anonim di media sosial agar sekolah malu.',
      'Menyusun surat usulan tertulis berbasis data kunjungan perpustakaan lalu berdialog santun dengan kepala sekolah.',
      'Melakukan aksi mogok belajar agar tuntutan segera disetujui tanpa diskusi.',
    ],
    correctIndex: 1,
    explanation:
      'Pasal 28 dan 28E Ayat (3) menjamin kemerdekaan berserikat, berkumpul, dan mengeluarkan pendapat secara damai, konstitusional, serta menghormati hak orang lain.',
  },
  {
    id: 'cc-5',
    level: 'Level 3 · Analisis',
    pasalRef: 'Pasal 30 Ayat (1) & (2) UUD NRI 1945',
    title: 'Pertahanan & Keamanan Rakyat Semesta',
    scenario:
      'Sebuah wilayah pesisir mengalami banjir bandang dan akses jalan terputus. Bagaimana kolaborasi sesuai sistem pertahanan dan keamanan rakyat semesta (Sishankamrata) bekerja?',
    options: [
      'Seluruh warga hanya menunggu bantuan dari luar kota tanpa koordinasi lokal.',
      'Hanya TNI yang bertugas di lokasi karena warga dilarang membantu evakuasi.',
      'TNI dan Polri berperan sebagai kekuatan utama didukung pemerintah daerah, relawan, dan masyarakat sebagai kekuatan pendukung.',
    ],
    correctIndex: 2,
    explanation:
      'Pasal 30 Ayat (1)–(2) menegaskan usaha pertahanan dan keamanan negara dilaksanakan melalui Sishankamrata: TNI/Polri sebagai kekuatan utama, dan rakyat sebagai kekuatan pendukung.',
  },
];

export const PKN_SUTASOMA_ETYMOLOGY = [
  { phrase: 'Bhinna + Ika (Bhinneka)', literal: 'Terpecah / beraneka ragam itu', meaning: 'Pengakuan nyata atas kemajemukan suku, agama, ras, bahasa daerah, dan adat Nusantara.' },
  { phrase: 'Tunggal + Ika', literal: 'Satu jua / tetap satu itu', meaning: 'Kesatuan bangsa dan tekad hidup bersama dalam wadah NKRI.' },
  { phrase: 'Tan Hana Dharma Mangrwa', literal: 'Tidak ada kebenaran/pengabdian yang mendua', meaning: 'Di balik perbedaan lahiriah (pupuh 139 bait 5), tujuan pengabdian pada kebaikan, kemanusiaan, dan keutuhan bangsa tetap satu.' },
];

export const PKN_SOCIAL_CAPITAL = {
  scholars: 'Robert Putnam & Francis Fukuyama',
  pillars: [
    { title: 'Kepercayaan Sosial (Trust)', desc: 'Keyakinan bahwa warga lain bertindak jujur, adil, dan dapat diandalkan sehingga memudahkan kerja sama.' },
    { title: 'Norma & Nilai Bersama', desc: 'Aturan tertulis maupun tidak tertulis yang menjaga ketertiban dan saling menghormati.' },
    { title: 'Jejaring Kerja Sama', desc: 'Koneksi antarorganisasi, paguyuban, dan komunitas yang mempercepat aksi kolektif.' },
  ],
  comparison: [
    {
      kind: 'Bonding Social Capital (Pengikat)',
      direction: 'Ke dalam (inward-looking)',
      example: 'Keluarga besar, paguyuban marga, atau kerukunan satu suku.',
      benefit: 'Rasa aman & solidaritas internal; risiko bila terlalu tertutup: eksklusivisme.',
    },
    {
      kind: 'Bridging Social Capital (Penjembatan)',
      direction: 'Ke luar (outward-looking)',
      example: 'Forum pemuda lintas agama, kelompok belajar lintas suku, kolaborasi perajin noken Papua dengan desainer Nusantara.',
      benefit: 'Merajut persatuan lintas kelompok dan membuka peluang pembangunan inklusif.',
    },
  ],
};

export const PKN_HARMONY_WISDOM = [
  { title: 'Toleransi Pasif vs Aktif', desc: 'Pasif hanya membiarkan tanpa mengganggu; aktif berarti merangkul, berdialog, dan menolak/meluruskan hoaks SARA.' },
  { title: 'Satu Tungku Tiga Batu (Fakfak)', desc: 'Filosofi damai Papua Barat: tiga unsur umat (Islam, Kristen Protestan, Katolik) menopang satu tungku kehidupan bersama.' },
  { title: 'Helem Foi Kenambai Umbai (Papua)', desc: 'Gotong royong kampung membangun kebun, rumah adat, dan membantu warga tertimpa musibah dengan tulus.' },
  { title: 'Mediasi Restoratif', desc: 'Penyelesaian gesekan sosial melalui musyawarah inklusif yang memulihkan hubungan baik kedua pihak.' },
];

export const PKN_ECONOMY_REJECTIONS = [
  { term: 'Free Fight Liberalism', desc: 'Persaingan bebas eksploitatif yang mematikan pelaku usaha kecil.' },
  { term: 'Etatisme', desc: 'Dominasi mutlak negara yang mematikan inisiatif dan kreativitas ekonomi warga.' },
  { term: 'Monopoli', desc: 'Pemusatan kekuatan ekonomi pada satu kelompok yang merugikan masyarakat luas.' },
];

export const PKN_SISHANKAMRATA = {
  traits: [
    { title: 'Kerakyatan', desc: 'Diselenggarakan dari rakyat dan diabdikan bagi kepentingan seluruh rakyat Indonesia.' },
    { title: 'Kesemestaan', desc: 'Mendayagunakan seluruh sumber daya manusia, alam, buatan, dan sarana nasional secara terpadu.' },
    { title: 'Kewilayahan', desc: 'Gelar pertahanan menyebar di seluruh negara kepulauan termasuk kawasan maritim Papua Barat Daya.' },
  ],
  threats: [
    { kind: 'Ancaman Militer', desc: 'Agresi bersenjata, pelanggaran batas darat/laut/udara, spionase, dan sabotase objek vital.' },
    { kind: 'Ancaman Nonmiliter', desc: 'Serangan siber/phishing, hoaks pemecah belah, radikalisme, narkoba, judi daring, bencana alam, serta illegal fishing di perairan Papua Barat Daya.' },
    { kind: 'Ancaman Hibrida', desc: 'Gabungan terpadu serangan siber, kampanye disinformasi adu domba, dan tekanan ekonomi ilegal.' },
  ],
  belaNegaraValues: [
    'Cinta tanah air',
    'Sadar berbangsa dan bernegara',
    'Setia pada Pancasila sebagai ideologi negara',
    'Rela berkorban untuk bangsa dan negara',
    'Kemampuan awal bela negara (termasuk keamanan digital)',
  ],
};

export const PKN_FOREIGN_POLICY = [
  { forum: 'ASEAN', role: 'Menjaga stabilitas, perdamaian, dan kerja sama ekonomi kawasan Asia Tenggara.' },
  { forum: 'PBB & Kontingen Garuda', role: '4× anggota tidak tetap DK PBB dan pengiriman pasukan perdamaian Konga sejak 1957.' },
  { forum: 'GNB (Dasasila Bandung 1955)', role: 'Pelopor KAA 1955 yang melahirkan 10 prinsip perdamaian dan cikal bakal GNB 1961.' },
  { forum: 'G20 & Kawasan Pasifik', role: 'Presidensi G20 Bali 2022 mewakili Global South; Papua Barat Daya sebagai gerbang diplomasi budaya & maritim Pasifik.' },
];

export const PKN_DEVELOPMENT_2045 = [
  { principle: 'Pembangunan Inklusif (No One Left Behind)', desc: 'Wajib melibatkan warga melalui Musrenbang — mencakup masyarakat adat, perempuan, disabilitas, wilayah 3T, dan Papua Barat Daya.' },
  { principle: 'Keadilan Sosial & Antikorupsi', desc: 'Pemerataan Sabang–Merauke serta integritas menolak korupsi anggaran fasilitas publik (Sila ke-2 & ke-5).' },
  { principle: 'Keberlanjutan Lingkungan & Etika IPTEK/AI', desc: 'Pertumbuhan ekonomi tidak boleh merusak hutan, mangrove, atau laut serta wajib menjaga etika teknologi.' },
];
