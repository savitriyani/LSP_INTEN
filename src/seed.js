const schemes = [
  {
    name: 'Instruktur Master', level: '6', order: 1,
    description: 'Jenjang tertinggi untuk profesional yang merancang arah, sistem, dan strategi pengembangan pelatihan kerja.',
    requirements: ['Memiliki ijazah minimal Sarjana', 'Memiliki sertifikat TOT Instruktur Master', 'Memiliki pengalaman kerja minimal 5 tahun di bidangnya atau sertifikat keahlian di bidangnya'],
    units: [
      ['N.78SPS01.001.1','Membuat Peta Kompetensi'],['N.78SPS01.003.1','Merumuskan Standar Kompetensi'],['N.78SPS02.008.2','Menentukan Kebutuhan Pelatihan Makro'],['N.78SPS02.009.2','Menentukan Kebutuhan Pelatihan Mikro'],['N.78SPS02.013.1','Menyusun Rencana Bisnis'],['N.78SPS02.014.2','Merencanakan Strategi Pemasaran Pelatihan Kerja'],['N.78SPS02.016.1','Merancang Platform e-Learning'],['N.78SPS02.023.1','Mengembangkan Program Pelatihan Kerja'],['N.78SPS02.027.2','Mengembangkan Jejaring Kerja sama Kemitraan Antar Lembaga/Perusahaan'],['N.78SPS02.030.1','Memfasilitasi e-Learning'],['N.78SPS02.033.1','Melakukan Negosiasi dengan Mitra Lembaga Pelatihan Kerja'],['N.78SPS02.059.2','Memasarkan Program Pelatihan Kerja'],['N.78SPS02.084.2','Mengevaluasi Pelaksanaan Suatu Program Pelatihan Kerja'],['N.78SPS02.086.2','Mengevaluasi Biaya Suatu Program Pelatihan Kerja']
    ]
  },
  {
    name: 'Instruktur Senior', level: '5', order: 2,
    description: 'Untuk instruktur berpengalaman yang mengelola dan meningkatkan mutu proses pembelajaran kerja.',
    requirements: ['Memiliki ijazah minimal Sarjana', 'Memiliki sertifikat TOT Instruktur Senior', 'Memiliki pengalaman kerja minimal 5 tahun di bidangnya atau sertifikat keahlian di bidangnya'],
    units: [
      ['N.78SPS02.009.2','Menentukan Kebutuhan Pelatihan Mikro'],['N.78SPS02.010.2','Menentukan Kebutuhan Pelatihan Individu'],['N.78SPS02.012.2','Menyusun Program Pelatihan Kerja'],['N.78SPS02.019.2','Merencanakan Penyajian Materi Pelatihan Kerja'],['N.78SPS02.028.2','Melaksanakan Pelatihan Tatap Muka (Face to Face)'],['N.78SPS02.035.1','Menerapkan K3 di Lembaga Pelatihan Kerja'],['N.78SPS02.075.1','Menilai Kemajuan Kompetensi Peserta Pelatihan Secara Individu'],['N.78SPS02.015.1','Merancang Strategi Pembelajaran'],['N.78SPS02.017.2','Merancang Pembelajaran yang Inovatif untuk Suatu Program Pelatihan Kerja'],['N.78SPS02.018.1','Merancang Konten e-Learning'],['N.78SPS02.020.2','Menyusun Modul Pelatihan Kerja'],['N.78SPS02.029.2','Melaksanakan Pelatihan Jarak Jauh (Distance Learning)'],['N.78SPS02.038.1','Mengelola Pemenuhan Persyaratan Bahasa, Literasi, dan Berhitung dalam Proses Pembelajaran'],['N.78SPS02.023.1','Mengembangkan Program Pelatihan Kerja'],['N.78SPS02.030.1','Memfasilitasi e-Learning'],['N.78SPS02.081.1','Melakukan Kaji Ulang Strategi Pembelajaran'],['N.78SPS02.082.2','Melakukan Tindakan Korektif Pelaksanaan Pelatihan Kerja']
    ]
  },
  {
    name: 'Instruktur', level: '4', order: 3,
    description: 'Untuk tenaga profesional yang merencanakan, melaksanakan, dan mengevaluasi kegiatan pelatihan.',
    requirements: ['Memiliki ijazah minimal Diploma III', 'Memiliki sertifikat TOT Instruktur', 'Memiliki pengalaman kerja minimal 5 tahun di bidangnya atau sertifikat keahlian di bidangnya'],
    units: [
      ['N.78SPS02.010.2','Menentukan Kebutuhan Pelatihan Individu'],['N.78SPS02.012.2','Menyusun Program Pelatihan Kerja'],['N.78SPS02.019.2','Merencanakan Penyajian Materi Pelatihan Kerja'],['N.78SPS02.028.2','Melaksanakan Pelatihan Tatap Muka (Face to Face)'],['N.78SPS02.039.2','Mengelola Bahan Pelatihan Kerja'],['N.78SPS02.041.2','Mengelola Peralatan Pelatihan Kerja'],['N.78SPS02.035.1','Menerapkan K3 di Lembaga Pelatihan Kerja'],['N.78SPS02.075.1','Menilai Kemajuan Kompetensi Peserta Pelatihan Secara Individu'],['N.78SPS02.015.1','Merancang Strategi Pembelajaran'],['N.78SPS02.022.1','Merencanakan Evaluasi Hasil Pembelajaran'],['N.78SPS02.038.1','Mengelola Pemenuhan Persyaratan Bahasa, Literasi, dan Berhitung dalam Proses Pembelajaran'],['N.78SPS02.063.1','Menyiapkan Pelaksanaan Pelatihan atau Asesmen Berbasis Kompetensi'],['N.78SPS02.064.1','Melaksanakan Pelatihan Berbasis Kompetensi (PBK)'],['N.78SPS02.068.1','Melakukan Asesmen Berbasis Kompetensi']
    ]
  },
  {
    name: 'Pengajar Vokasi', level: '', order: 4,
    description: 'Untuk pendidik dan pengajar vokasi yang mengembangkan pembelajaran berbasis kompetensi.',
    requirements: ['Memiliki ijazah minimal Diploma III', 'Memiliki sertifikat TOT Pengajar Vokasi', 'Memiliki pengalaman kerja minimal 3 tahun di bidangnya atau sertifikat keahlian di bidangnya'],
    units: [
      ['N.78SPS02.010.2','Menentukan Kebutuhan Pelatihan Individu'],['N.78SPS02.011.1','Mengidentifikasi Standar Kompetensi dan Kualifikasi Kerja'],['N.78SPS02.012.2','Menyusun Program Pelatihan Kerja'],['N.78SPS02.019.2','Merencanakan Penyajian Materi Pelatihan Kerja'],['N.78SPS02.028.2','Melaksanakan Pelatihan Tatap Muka (Face to Face)'],['N.78SPS02.035.1','Menerapkan K3 di Lembaga Pelatihan Kerja'],['N.78SPS02.075.1','Menilai Kemajuan Kompetensi Peserta Pelatihan Secara Individu'],['N.78SPS02.015.1','Merancang Strategi Pembelajaran'],['N.78SPS02.022.1','Merencanakan Evaluasi Hasil Pembelajaran'],['N.78SPS02.038.1','Mengelola Pemenuhan Persyaratan Bahasa, Literasi, dan Berhitung dalam Proses Pembelajaran'],['N.78SPS02.063.1','Menyiapkan Pelaksanaan Pelatihan atau Asesmen Berbasis Kompetensi'],['N.78SPS02.064.1','Melaksanakan Pelatihan Berbasis Kompetensi (PBK)'],['N.78SPS02.065.1','Memberikan Dukungan dan Pembinaan Kepada Peserta Pelatihan Kerja'],['N.78SPS02.068.1','Melakukan Asesmen Berbasis Kompetensi']
    ]
  },
  {
    name: 'Staf Administrasi', level: '', order: 5,
    description: 'Untuk personel yang mendukung administrasi, arsip, fasilitas, dan layanan peserta pelatihan.',
    requirements: ['Memiliki ijazah minimal SLTA/Sederajat', 'Memiliki sertifikat TOT Staf Administrasi', 'Memiliki pengalaman kerja minimal 1 tahun di bidangnya atau sertifikat keahlian di bidangnya'],
    units: [
      ['N.78SPS02.039.2','Mengelola Bahan Pelatihan Kerja'],['N.78SPS02.041.2','Mengelola Peralatan Pelatihan Kerja'],['N.78SPS02.035.1','Menerapkan K3 di Lembaga Pelatihan Kerja'],['N.78SPS02.061.1','Melakukan Komunikasi di Tempat Kerja'],['N.78SPS02.034.1','Melakukan Surat-Menyurat di Lembaga Pelatihan Kerja'],['N.78SPS02.036.1','Mengarsipkan Dokumen Lembaga Pelatihan Kerja'],['N.78SPS02.049.1','Mengelola Peserta Pelatihan Kerja']
    ]
  },
  {
    name: 'Penyelenggara Pelatihan', level: '', order: 6,
    description: 'Untuk pengelola program dan penyelenggara pelatihan kerja.',
    requirements: ['Memiliki ijazah minimal SLTA/Sederajat', 'Memiliki sertifikat TOT Penyelenggara Pelatihan', 'Memiliki pengalaman kerja minimal 2 tahun di bidangnya atau sertifikat keahlian di bidangnya'],
    units: [
      ['N.78SPS02.011.1','Mengidentifikasi Standar Kompetensi dan Kualifikasi Kerja'],['N.78SPS02.035.1','Menerapkan K3 di Lembaga Pelatihan Kerja'],['N.78SPS02.061.1','Melakukan Komunikasi di Tempat Kerja'],['N.78SPS02.036.1','Mengarsipkan Dokumen Lembaga Pelatihan Kerja'],['N.78SPS02.049.1','Mengelola Peserta Pelatihan Kerja'],['N.78SPS02.058.1','Menyiapkan Informasi untuk Penyelenggaraan Pelatihan Kerja'],['N.78SPS02.059.2','Memasarkan Program Pelatihan Kerja']
    ]
  },
  {
    name: 'Mentor', level: '', order: 7,
    description: 'Untuk tenaga ahli yang membimbing dan menilai perkembangan kompetensi di tempat kerja.',
    requirements: ['Memiliki ijazah minimal SLTA/Sederajat', 'Memiliki sertifikat TOT Mentor', 'Memiliki pengalaman kerja minimal 2 tahun di bidangnya atau sertifikat keahlian di bidangnya'],
    units: [
      ['N.78SPS02.011.1','Mengidentifikasi Standar Kompetensi dan Kualifikasi Kerja'],['N.78SPS02.019.2','Merencanakan Penyajian Materi Pelatihan Kerja'],['N.78SPS02.028.2','Melaksanakan Pelatihan Tatap Muka (Face to Face)'],['N.78SPS02.041.2','Mengelola Peralatan Pelatihan Kerja'],['N.78SPS02.035.1','Menerapkan K3 di Lembaga Pelatihan Kerja'],['N.78SPS02.075.1','Menilai Kemajuan Kompetensi Peserta Pelatihan Secara Individu'],['N.78SPS02.061.1','Melakukan Komunikasi di Tempat Kerja'],['N.78SPS02.078.1','Menilai kompetensi peserta Pelatihan di Tempat Kerja'],['N.78SPS02.060.2','Memfasilitasi Pelaksanaan Pelatihan di Tempat Kerja (On The Job Training (OJT) /Pemagangan)']
    ]
  },
  {
    name: 'Pelatih di Tempat Kerja', level: '', order: 8,
    description: 'Untuk pelatih internal yang memfasilitasi pembelajaran dan pendampingan langsung di lingkungan kerja.',
    requirements: ['Memiliki ijazah minimal SLTA/Sederajat', 'Memiliki sertifikat TOT Pelatih di Tempat Kerja', 'Memiliki pengalaman kerja minimal 2 tahun di bidangnya atau sertifikat keahlian di bidangnya'],
    units: [
      ['N.78SPS02.011.1','Mengidentifikasi Standar Kompetensi dan Kualifikasi Kerja'],['N.78SPS02.019.2','Merencanakan Penyajian Materi Pelatihan Kerja'],['N.78SPS02.028.2','Melaksanakan Pelatihan Tatap Muka (Face to Face)'],['N.78SPS02.044.1','Memelihara Fasilitas Pelatihan Kerja'],['N.78SPS02.035.1','Menerapkan K3 di Lembaga Pelatihan Kerja'],['N.78SPS02.075.1','Menilai Kemajuan Kompetensi Peserta Pelatihan Secara Individu'],['N.78SPS02.061.1','Melakukan Komunikasi di Tempat Kerja'],['N.78SPS02.078.1','Menilai kompetensi peserta Pelatihan di Tempat Kerja'],['N.78SPS02.060.2','Memfasilitasi Pelaksanaan Pelatihan di Tempat Kerja (On The Job Training (OJT) /Pemagangan)']
    ]
  },
  {
    name: 'Pelatih (Coach)', level: '', order: 9,
    description: 'Untuk pelatih yang mengembangkan keterampilan melalui praktik, umpan balik, dan pendampingan.',
    requirements: ['Memiliki ijazah minimal SLTA/Sederajat', 'Memiliki sertifikat TOT Pelatih', 'Memiliki pengalaman kerja minimal 2 tahun di bidangnya atau sertifikat keahlian di bidangnya'],
    units: [
      ['N.78SPS02.011.1','Mengidentifikasi Standar Kompetensi dan Kualifikasi Kerja'],['N.78SPS02.019.2','Merencanakan Penyajian Materi Pelatihan Kerja'],['N.78SPS02.028.2','Melaksanakan Pelatihan Tatap Muka (Face to Face)'],['N.78SPS02.039.2','Mengelola Bahan Pelatihan Kerja'],['N.78SPS02.041.2','Mengelola Peralatan Pelatihan Kerja'],['N.78SPS02.035.1','Menerapkan K3 di Lembaga Pelatihan Kerja'],['N.78SPS02.075.1','Menilai Kemajuan Kompetensi Peserta Pelatihan Secara Individu'],['N.78SPS02.061.1','Melakukan Komunikasi di Tempat Kerja'],['N.78SPS02.078.1','Menilai kompetensi peserta Pelatihan di Tempat Kerja']
    ]
  },
  {
    name: 'Instruktur Junior', level: '3', order: 10,
    description: 'Langkah awal untuk profesional yang mulai menjalankan tugas instruktur dan fasilitator pelatihan.',
    requirements: ['Memiliki ijazah minimal SLTA/Sederajat', 'Memiliki sertifikat TOT Instruktur Junior', 'Memiliki pengalaman kerja minimal 2 tahun di bidangnya atau sertifikat keahlian di bidangnya'],
    units: [
      ['N.78SPS02.011.1','Mengidentifikasi Standar Kompetensi dan Kualifikasi Kerja'],['N.78SPS02.019.2','Merencanakan Penyajian Materi Pelatihan Kerja'],['N.78SPS02.028.2','Melaksanakan Pelatihan Tatap Muka (Face to Face)'],['N.78SPS02.039.2','Mengelola Bahan Pelatihan Kerja'],['N.78SPS02.041.2','Mengelola Peralatan Pelatihan Kerja'],['N.78SPS02.044.1','Memelihara Fasilitas Pelatihan Kerja'],['N.78SPS02.035.1','Menerapkan K3 di Lembaga Pelatihan Kerja'],['N.78SPS02.075.1','Menilai Kemajuan Kompetensi Peserta Pelatihan Secara Individu'],['N.78SPS02.061.1','Melakukan Komunikasi di Tempat Kerja']
    ]
  }
];

const tuks = [
  ['PT SINERGI KOMPETENSI INDONESIA - SINERSIA','Tempat Kerja','Pati','Jawa Tengah','001/TUK-T/IX/2025'],
  ['LPK JAGAD ANYAR SEJAHTERA','Tempat Kerja','Sragen','Jawa Tengah','002/TUK-T/IX/2025'],
  ['AMS TRAINING SOLUTION','Tempat Kerja','Jombang','Jawa Timur','003/TUK-T/IX/2025'],
  ['JAGAD DEWANTARA','Tempat Kerja','Pati','Jawa Tengah','004/TUK-T/IX/2025'],
  ['CIKAL PLUS EDU TRAINING','Tempat Kerja','Pacitan','Jawa Timur','005/TUK-T/IX/2025'],
  ['PT BALEKREASI HIDAYAH VISUAL','Tempat Kerja','Pati','Jawa Tengah','006/TUK-T/IX/2025'],
  ['LPK JAGAD MITRA BERSAMA','Tempat Kerja','Ponorogo','Jawa Timur','007/TUK-T/IX/2025'],
  ['LPK KOMPETENSIKU','Tempat Kerja','Kota Semarang','Jawa Tengah','008/TUK-T/IX/2025'],
  ['SSB ACADEMY','Tempat Kerja','Kota Semarang','Jawa Tengah','009/TUK-T/IX/2025'],
  ['LPK OVICK KOMPUTER','Tempat Kerja','Cirebon','Jawa Barat','010/TUK-T/X/2025'],
  ['LPK VISION COLLEGE','Tempat Kerja','Semarang','Jawa Tengah','011/TUK-T/X/2025'],
  ['HOTEL METRO PARK VIEW','Sewaktu','Semarang','Jawa Tengah','001/TUK-S/IX/2025'],
  ['HOTEL KUSMA BANDUNGAN','Sewaktu','Kabupaten Semarang','Jawa Tengah','002/TUK-S/IX/2025']
].map((x,i)=>({name:x[0],type:x[1],city:x[2],province:x[3],sk:x[4],address:'',maps_url:'',active:1,sort_order:i+1}));

const assessors = [
  ['Mohammad Riza Radyanto','MET.000.001819 2012'],['Andreas Agus Wibawa','MET.000.005835 2016'],['Dian Susilawati','MET.000.000345 2009'],['Arina Ulfa','MET.000.000547 2025'],['Dwi Astiningsih','MET.000.000548 2025'],['Prahastiwi Kurnia Sitorosmi','MET.000.008542 2025'],['Rina Candra Noor Santi','MET.000.008892 2025'],['Siti Nur Konsiyah','MET.000.001102 2015'],['Arifiansyah','MET.000.000546.2025'],['Acep Iqbal Syamsul Bilad','MET.000.000553 2025'],['Irwan Sudaryanto','MET.000.000550 2025'],['Sulistiati Supriyadi','MET.000.007302 2024'],['Yusuf Maulidin','MET.000.000552 2025'],['Jaeni','MET.000.008888 2025'],['Aris Lesmana','MET.000.002697 2025'],['Luluk Syofiatun Ekaningsih','MET.000.008890 2025'],['Muhamad Muttaqin','MET.000.008891 2025'],['Agustinus Teguh Imanto','MET.000.000554 2025'],['Yusa Bramidha','MET.000.000551 2025'],['Rina Candra Noor Santi','MET.000.008892 2025'],['Ahmad Fauzan Mubarok','MET.000.000545 2025'],['Rina Susiantri','MET.000.000559 2025'],['Rizka Happy Prastyani','MET.000.000560 2025'],['Laili Hidayah Dwi Rini','MET.000.008891 2025'],['Lina Verawati','MET.000.006993 2024'],['Daniel Jozua Runkat','MET.000.000555 2025']
].map((x,i)=>({name:x[0],registration_no:x[1],specialty:'Metodologi pelatihan',status:'Perlu verifikasi',sort_order:i+1}));

const galleries = Array.from({length:12},(_,i)=>({title:`Dokumentasi kegiatan ${i+1}`,caption:'Foto kegiatan yang dimuat dalam Company Profile LSP INTEN, halaman 17–18.',image:`/assets/gallery/kegiatan-${String(i+1).padStart(2,'0')}.webp`,active:1,sort_order:i+1}));

const articles = [
  {title:'Mengenal Proses Sertifikasi Kompetensi BNSP',slug:'mengenal-proses-sertifikasi-bnsp',excerpt:'Dari pendaftaran, praasesmen, asesmen, hingga rekomendasi hasil uji kompetensi.',content:'Proses sertifikasi di LSP INTEN dimulai dengan pendaftaran. Peserta mengisi formulir APL 01 dan APL 02 untuk kebutuhan praasesmen. Tahap berikutnya adalah asesmen kompetensi dan rekomendasi hasil uji oleh asesor. Informasi ini dirangkum dari alur sertifikasi dalam Company Profile LSP INTEN. Silakan hubungi admin untuk jadwal dan persyaratan terbaru.',status:'published',published_at:'2026-11-28'},
  {title:'Siapkan Bukti Kompetensi Sebelum Asesmen',slug:'siapkan-bukti-kompetensi',excerpt:'Pengalaman kerja akan lebih mudah dinilai ketika didukung bukti yang relevan dan tertata.',content:'Catat pengalaman kerja, hasil pelatihan, dokumen pendukung, serta contoh pekerjaan yang sesuai dengan unit kompetensi pada skema yang dipilih. Daftar bukti yang diperlukan tetap mengikuti ketentuan skema dan arahan asesor.',status:'draft',published_at:''}
];

const testimonials = [
  {name:'Nama asesi / mitra',role:'Jabatan atau instansi',quote:'Tambahkan testimoni asli yang telah mendapat persetujuan untuk dipublikasikan.',rating:5,approved:0,sort_order:1}
];

const settings = {
  organization_name:'Lembaga Sertifikasi Profesi Instruktur dan Tenaga Latih Kompeten',
  short_name:'LSP INTEN',
  tagline:'#KompetenBerdayaSaing',
  email:'lsp.inten@gmail.com',
  phone:'087700558300',
  whatsapp:'6287700558300',
  address:'Graha INDEVIT, Jl. Suratmo No. 78, Semarang Barat, Kota Semarang, Provinsi Jawa Tengah',
  license:'BNSP-2668-ID',
  license_decree:'2090/BNSP/IX/2025',
  license_date:'8 September 2025',
  license_valid_until:'8 September 2030',
  standard:'SKKNI 333/2020',
  github_url:'',
  hosting_url:'',
  admin_notification_email:'lsp.inten@gmail.com'
};

module.exports = { schemes, tuks, assessors, galleries, articles, testimonials, settings };
