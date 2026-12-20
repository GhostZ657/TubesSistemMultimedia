export const locations = [
  { id: 'gedung-a-l2', name: 'Gedung A, Lantai 2', detail: 'Depan Lab Komputer 3 (Zona Barat)', zone: 'Zona 1A', pin: { x: 34, y: 44 } },
  { id: 'rektorat-l2', name: 'Gedung Rektorat, Lantai 2', detail: 'Sayap Timur', zone: 'Zona 2B', pin: { x: 66, y: 34 } },
  { id: 'perpus-l1', name: 'Perpustakaan Pusat, Lantai 1', detail: 'Dekat area baca utama', zone: 'Zona 1C', pin: { x: 50, y: 68 } },
  { id: 'kantin', name: 'Kantin Utama', detail: 'Area makan terbuka', zone: 'Zona 3A', pin: { x: 22, y: 74 } },
  { id: 'lapangan', name: 'Lapangan Olahraga', detail: 'Tribun sisi selatan', zone: 'Zona 4A', pin: { x: 78, y: 72 } },
  { id: 'asrama-c', name: 'Asrama Putra, Blok C', detail: 'Lobi lantai dasar', zone: 'Zona 5B', pin: { x: 84, y: 22 } },
]

export const victims = [
  { key: 'other', title: 'Orang Lain', desc: 'Satu atau lebih orang', summary: 'Orang lain (1 Mahasiswa)' },
  { key: 'self', title: 'Diri Sendiri', desc: 'Saya sendiri yang terluka', summary: 'Diri sendiri' },
]

export const conditions = [
  {
    key: 'medis', title: 'Sesak napas / Medis', desc: 'Kritis, pingsan, alergi', triage: 'Triage Kuning',
    team: 'Tim Medis Terdekat', unit: 'Unit Medis Cepat Posko 1',
    responders: [
      { name: 'dr. Satria W.', role: 'Dokter Jaga Kampus • PKM Siaga', phone: '021-888-702', verified: true },
      { name: 'Tim Satpam Regu B', role: 'Pengamanan Area • HT Saluran 4', phone: '021-888-777', badge: '3 Personel' },
    ],
  },
  {
    key: 'kebakaran', title: 'Kebakaran', desc: 'Api, ledakan, gas', triage: 'Triage Merah',
    team: 'Tim Pemadam Kampus', unit: 'Regu Pemadam Posko 2',
    responders: [
      { name: 'Tim Pemadam Regu A', role: 'Pemadam Kampus • HT Saluran 2', phone: '021-888-703', badge: '4 Personel' },
      { name: 'Tim Satpam Regu B', role: 'Pengamanan Area • HT Saluran 4', phone: '021-888-777', badge: '3 Personel' },
    ],
  },
  {
    key: 'kecelakaan', title: 'Kecelakaan Fisik', desc: 'Patah tulang, trauma', triage: 'Triage Kuning',
    team: 'Tim Medis Terdekat', unit: 'Unit Medis Cepat Posko 1',
    responders: [
      { name: 'dr. Satria W.', role: 'Dokter Jaga Kampus • PKM Siaga', phone: '021-888-702', verified: true },
      { name: 'Tim Satpam Regu B', role: 'Pengamanan Area • HT Saluran 4', phone: '021-888-777', badge: '3 Personel' },
    ],
  },
  {
    key: 'keamanan', title: 'Gangguan Keamanan', desc: 'Kekerasan, pencurian', triage: 'Siaga Satpam',
    team: 'Satpam & Patroli Kampus', unit: 'Regu Patroli Posko Utara',
    responders: [
      { name: 'Tim Satpam Regu B', role: 'Pengamanan Area • HT Saluran 4', phone: '021-888-777', badge: '3 Personel' },
      { name: 'Koordinator Posko Utara', role: 'Pusat Tanggap Darurat Kampus', phone: '021-888-701', verified: true },
    ],
  },
]

export const seedReports = [
  {
    id: 'KS-2025-001', createdAt: '2025-05-10T02:41:00.000Z', locationId: 'gedung-a-l2', victim: 'other', condition: 'medis',
    notes: 'Korban pingsan di koridor dekat tangga barat, butuh oksigen tabung',
    photoName: '', audioName: '', audioDuration: 0, videoName: '', videoDuration: 0, mediaMeta: {},
    status: 'selesai', stage: 3,
  },
  {
    id: 'KS-2025-002', createdAt: '2025-08-21T06:12:00.000Z', locationId: 'kantin', victim: 'self', condition: 'kecelakaan',
    notes: 'Terpeleset di dekat area cuci tangan, pergelangan kaki terkilir.',
    photoName: '', audioName: '', audioDuration: 0, videoName: '', videoDuration: 0, mediaMeta: {},
    status: 'selesai', stage: 3,
  },
]

export const seedAlerts = [
  { id: 'a1', kind: 'waspada', title: 'Latihan simulasi gempa bumi', time: 'Baru saja', read: false,
    body: 'Latihan simulasi tanggap gempa bumi di Gedung Rektorat pukul 14:00 WIB. Ikuti arahan petugas dan menuju titik kumpul Lapangan Olahraga.' },
  { id: 'a2', kind: 'info', title: 'Jalur evakuasi Gedung B ditutup sementara', time: '2 jam lalu', read: false,
    body: 'Perawatan lantai sedang berlangsung. Gunakan tangga timur sebagai jalur evakuasi alternatif sampai pukul 17:00 WIB.' },
  { id: 'a3', kind: 'waspada', title: 'Hujan lebat diperkirakan sore ini', time: 'Kemarin', read: true,
    body: 'Hindari area lapangan terbuka dan pohon besar saat hujan disertai petir. Posko Siaga Utara menyediakan tempat berteduh.' },
  { id: 'a4', kind: 'info', title: 'Posko Siaga Selatan buka 24 jam', time: '3 hari lalu', read: true,
    body: 'Selama masa ujian, Posko Siaga Selatan beroperasi 24 jam dan menyediakan layanan pemeriksaan kesehatan dasar.' },
]

export const seedContacts = [
  { id: 'c1', name: 'Ibu', relation: 'Orang tua', phone: '0812-3456-7890' },
]

export const directory = [
  { id: 'd1', name: 'Posko Siaga Utara', type: 'posko', desc: 'Pusat tanggap darurat dan penerima laporan SOS.', distance: 120, hours: '24 jam', phone: '021-888-701', pin: { x: 40, y: 36 } },
  { id: 'd2', name: 'Jalur Evakuasi Gedung A', type: 'evakuasi', desc: 'Tangga darurat sisi barat menuju titik kumpul.', distance: 60, hours: 'Selalu terbuka', phone: '', pin: { x: 30, y: 46 } },
  { id: 'd3', name: 'AED Lobi Rektorat', type: 'medis', desc: 'Alat kejut jantung otomatis di dekat meja resepsionis.', distance: 150, hours: 'Jam kerja', phone: '021-888-702', pin: { x: 62, y: 32 } },
  { id: 'd4', name: 'Pos Satpam Gerbang Utama', type: 'satpam', desc: 'Pengamanan gerbang dan akses ambulans.', distance: 260, hours: '24 jam', phone: '021-888-777', pin: { x: 12, y: 58 } },
  { id: 'd5', name: 'Klinik PKM Siaga', type: 'medis', desc: 'Dokter jaga, ruang observasi, dan layanan P3K.', distance: 340, hours: '07.00–21.00', phone: '021-888-702', pin: { x: 56, y: 56 } },
  { id: 'd6', name: 'Titik Kumpul Lapangan Olahraga', type: 'evakuasi', desc: 'Area terbuka utama untuk evakuasi gempa dan kebakaran.', distance: 480, hours: 'Selalu terbuka', phone: '', pin: { x: 78, y: 70 } },
  { id: 'd7', name: 'Posko Siaga Selatan', type: 'posko', desc: 'Pos pendukung untuk area asrama dan fasilitas olahraga.', distance: 610, hours: '24 jam', phone: '021-888-704', pin: { x: 70, y: 82 } },
  { id: 'd8', name: 'Titik Kumpul Parkir Timur', type: 'evakuasi', desc: 'Titik kumpul cadangan jika lapangan tidak dapat dipakai.', distance: 720, hours: 'Selalu terbuka', phone: '', pin: { x: 90, y: 46 } },
]

export const directoryTypes = [
  { key: 'semua', label: 'Semua' },
  { key: 'posko', label: 'Posko' },
  { key: 'medis', label: 'Medis' },
  { key: 'evakuasi', label: 'Evakuasi' },
  { key: 'satpam', label: 'Satpam' },
]

export const guides = [
  {
    id: 'g1',
    title: 'Henti jantung (CPR dewasa)',
    tag: 'Kritis',
    conditionKeys: ['medis'],
    summary: 'Korban tidak sadar dan tidak bernapas normal.',
    videoUrl: '/videos/p3k-cpr.mp4',
    videoDuration: '00:45',
    keyMetric: '100–120 kompresi/menit • Kedalaman 5–6 cm',
    animType: 'cpr',
    steps: [
      'Pastikan area aman, lalu panggil bantuan dan minta seseorang membawa AED.',
      'Baringkan korban telentang di permukaan keras.',
      'Tekan tengah dada dengan dua tangan sedalam 5–6 cm, kecepatan 100–120 kali per menit.',
      'Jika terlatih, beri 2 napas buatan setelah 30 kompresi. Jika tidak, lanjutkan kompresi saja.',
      'Pasang AED begitu tiba dan ikuti instruksinya. Jangan berhenti sampai petugas mengambil alih.',
    ],
  },
  {
    id: 'g2',
    title: 'Pingsan',
    tag: 'Medis',
    conditionKeys: ['medis'],
    summary: 'Korban kehilangan kesadaran sesaat.',
    videoUrl: '/videos/p3k-pingsan.mp4',
    videoDuration: '00:35',
    keyMetric: 'Tinggikan kaki ±30 cm • Pantau napas 1 menit',
    animType: 'faint',
    steps: [
      'Baringkan korban dan tinggikan kaki sekitar 30 cm.',
      'Longgarkan pakaian yang ketat di leher dan pinggang.',
      'Pastikan korban bernapas dan sirkulasi udara cukup.',
      'Jika tidak sadar lebih dari 1 menit atau tidak bernapas, mulai CPR dan panggil bantuan.',
      'Jangan beri makan atau minum sampai korban sadar penuh.',
    ],
  },
  {
    id: 'g3',
    title: 'Perdarahan hebat',
    tag: 'Kritis',
    conditionKeys: ['kecelakaan', 'keamanan'],
    summary: 'Darah keluar deras dari luka terbuka.',
    videoUrl: '/videos/p3k-perdarahan.mp4',
    videoDuration: '00:40',
    keyMetric: 'Tekan langsung luka dengan kain bersih tanpa melepas lapisan',
    animType: 'bleeding',
    steps: [
      'Pakai sarung tangan atau kantong plastik bila ada.',
      'Tekan langsung luka dengan kain bersih dan tahan terus.',
      'Jika kain basah, tambahkan lapisan baru tanpa melepas yang lama.',
      'Tinggikan bagian luka jika tidak ada dugaan patah tulang.',
      'Hubungi posko dan jaga korban tetap hangat sampai petugas tiba.',
    ],
  },
  {
    id: 'g4',
    title: 'Tersedak',
    tag: 'Medis',
    conditionKeys: ['medis'],
    summary: 'Korban tidak bisa batuk, bicara, atau bernapas.',
    videoUrl: '/videos/p3k-tersedak.mp4',
    videoDuration: '00:40',
    keyMetric: '5 tepukan punggung + 5 hentakan perut (Heimlich)',
    animType: 'choking',
    steps: [
      'Tanyakan “Apakah kamu tersedak?” dan minta korban membungkuk ke depan.',
      'Beri 5 tepukan keras di punggung, di antara tulang belikat.',
      'Jika belum keluar, beri 5 hentakan perut (Heimlich) dari belakang.',
      'Ulangi bergantian tepukan punggung dan hentakan perut.',
      'Jika korban pingsan, mulai CPR dan panggil bantuan.',
    ],
  },
  {
    id: 'g5',
    title: 'Luka bakar',
    tag: 'Medis',
    conditionKeys: ['kebakaran', 'kecelakaan'],
    summary: 'Terkena api, air panas, atau bahan kimia.',
    videoUrl: '/videos/p3k-luka-bakar.mp4',
    videoDuration: '00:35',
    keyMetric: 'Aliri air suhu ruang selama ±20 menit • Jangan pakai es/odol',
    animType: 'burn',
    steps: [
      'Jauhkan korban dari sumber panas.',
      'Alirkan air bersih bersuhu biasa pada luka selama sekitar 20 menit.',
      'Lepas perhiasan atau pakaian di sekitar luka sebelum bengkak, kecuali yang menempel pada kulit.',
      'Tutup longgar dengan kasa steril atau kain bersih.',
      'Jangan oleskan odol, mentega, atau es. Segera cari bantuan medis untuk luka luas atau di wajah.',
    ],
  },
  {
    id: 'g6',
    title: 'Dugaan patah tulang',
    tag: 'Medis',
    conditionKeys: ['kecelakaan'],
    summary: 'Nyeri hebat, bengkak, atau bentuk anggota tubuh berubah.',
    videoUrl: '/videos/p3k-patah-tulang.mp4',
    videoDuration: '00:40',
    keyMetric: 'Imobilisasi dengan bidai • Jangan meluruskan tulang paksa',
    animType: 'fracture',
    steps: [
      'Jangan menggerakkan atau meluruskan bagian yang cedera.',
      'Topang dengan bidai atau bantal agar tidak bergeser.',
      'Kompres dingin berbalut kain selama 15–20 menit.',
      'Hentikan perdarahan dengan menekan di sekitar luka, bukan pada tulang yang menonjol.',
      'Tunggu tim medis untuk evakuasi.',
    ],
  },
  {
    id: 'g7',
    title: 'Kebakaran di gedung',
    tag: 'Evakuasi',
    conditionKeys: ['kebakaran'],
    summary: 'Api atau asap terlihat di dalam gedung.',
    videoUrl: '/videos/p3k-kebakaran.mp4',
    videoDuration: '00:35',
    keyMetric: 'Merunduk di bawah asap • Pakai tangga darurat (bukan lift)',
    animType: 'fire',
    steps: [
      'Bunyikan alarm dan hubungi posko.',
      'Keluar lewat tangga darurat, jangan memakai lift.',
      'Merunduk di bawah asap dan tutup pintu di belakang Anda.',
      'Berkumpul di titik kumpul dan laporkan jika ada yang belum keluar.',
      'Jangan kembali ke dalam sebelum petugas menyatakan aman.',
    ],
  },
  {
    id: 'g8',
    title: 'Gempa bumi',
    tag: 'Evakuasi',
    conditionKeys: ['keamanan'],
    summary: 'Guncangan kuat saat berada di dalam gedung.',
    videoUrl: '/videos/p3k-gempa.mp4',
    videoDuration: '00:35',
    keyMetric: 'Drop, Cover, Hold On • Berlindung di bawah meja kokoh',
    animType: 'quake',
    steps: [
      'Lakukan Drop, Cover, Hold On: merunduk, berlindung di bawah meja kokoh, dan berpegangan.',
      'Jauhi jendela kaca, rak tinggi, dan lampu gantung.',
      'Setelah guncangan berhenti, keluar lewat tangga menuju area terbuka.',
      'Waspadai gempa susulan dan jangan memakai lift.',
      'Lapor ke posko dan ikuti arahan petugas.',
    ],
  },
]

export function getRecommendedGuides(conditionKey) {
  if (!conditionKey) return guides.slice(0, 2)
  const matched = guides.filter((g) => Array.isArray(g.conditionKeys) && g.conditionKeys.includes(conditionKey))
  return matched.length > 0 ? matched : guides.slice(0, 2)
}
