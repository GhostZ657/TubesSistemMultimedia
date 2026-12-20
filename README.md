# KampusSiaga — Aplikasi Pelaporan Darurat Kampus Berbasis Multimedia

**Tugas Besar Sistem Multimedia**  
Program Studi S1 Teknologi Informasi, Fakultas Informatika  
Telkom University Jakarta

## Deskripsi Proyek

**KampusSiaga** adalah aplikasi web *full-stack* untuk pelaporan kondisi darurat di lingkungan kampus secara cepat dan terstruktur. Aplikasi ini dilengkapi deteksi lokasi GPS (atau pemilihan lokasi manual), pelacakan status penanganan, serta dukungan bukti multimedia (**foto, *voice note*, dan video**) dengan kompresi otomatis agar hemat penyimpanan dan kuota.

## Anggota Kelompok

| Nama | NIM |
| :--- | :--- |
| Iqbal Hanafi | 103062500009 |
| Farrel Muhammad Zulham | 103062500017 |
| Muhammad Fadhil Adiansyah | 103062500044 |
| Armadhan Badrani Zahran | 103062500075 |

## Fitur Utama

### Sisi Pengguna (Mahasiswa)
- **Beranda & SOS:** Akses cepat laporan darurat, hotline kampus, dan peringatan terbaru.
- **Form Laporan Darurat (2 Langkah):** Pilih lokasi (GPS otomatis atau manual), subjek korban, kategori insiden, dan lampirkan bukti multimedia.
- **Kompresi Multimedia Otomatis:** Rekam atau unggah foto, *voice note* (maks. 60 detik), dan video (maks. 30 detik, batas unggah 50 MB).
- **Riwayat & Detail Laporan:** Pantau progres 3 tahap (Diterima, Meluncur, Selesai), putar ulang bukti media, lihat peta lokasi, serta unduh ringkasan (`.txt`).
- **Fitur Pendukung:** Direktori Kampus, Panduan Medis & Video P3K, Kontak Darurat, Peringatan & Info, serta Pengaturan.

### Sisi Admin (Posko)
- **Dashboard Admin:** Ringkasan jumlah laporan (Total, Diproses, Selesai) dan filter status.
- **Manajemen Laporan:** Memperbarui status penanganan (*Diproses* / *Selesai*) dan menghapus laporan beserta file medianya.

## Implementasi Sistem Multimedia

- **Akuisisi:** Menggunakan *Browser Media API* (`MediaDevices` & `MediaRecorder`) untuk kamera (`480p`, `24–30 fps`), mikrofon (`16 kHz`, Mono), serta GPS perangkat.
- **Pengolahan:** *Echo cancellation* & *noise suppression* pada audio, *downscale* resolusi, konversi piksel `yuv420p` pada video, serta perbaikan metadata durasi WebM.
- **Kompresi Dua Tahap (Browser + Server FFmpeg):**
  - **Foto:** Kompresi *lossy* di browser (HTML5 Canvas) + FFmpeg server (JPEG `-q:v 4`, lebar maks. `1600 px` jika > 500 KB).
  - **Audio:** Perekaman browser dengan Opus/AAC `24 kbps` + transcoding server ke AAC-LC `32 kbps` Mono (dilewati jika sudah dikompresi browser untuk mencegah *generation loss*).
  - **Video:** Perekaman langsung `480p` (`450 kbps`) + transcoding server H.264/AVC (`libx264`, CRF `28`, preset `veryfast`, `yuv420p`, audio AAC `48 kbps`).
  - **Size-Guard Validation:** Mempertahankan file asli jika hasil kompresi server berukuran lebih besar.
- **Distribusi & Penyajian:** Pengiriman via `multipart/form-data` (`multer`), flag MP4 `-movflags +faststart` untuk *progressive streaming*, dan `preload="metadata"` di halaman Detail Laporan.
- **Keamanan & Manajemen File:** Izin akses browser eksplisit, pemisahan peran User/Admin, batas unggah `50 MB` per media, penamaan file acak (`timestamp + UUID`), dan penghapusan file fisik otomatis saat laporan dihapus.

## Teknologi yang Digunakan

- **Frontend:** React, Vite, Tailwind CSS, Lucide Icons
- **Backend:** Node.js, Express, SQLite, Multer
- **Pemrosesan Media:** Browser Media API, HTML5 Canvas, FFmpeg *(opsional di server)*

## Struktur Folder

```text
TubesSistemMultimedia/
├── kampussiaga-backend/     # Server Express, SQLite, upload & kompresi FFmpeg
├── kampussiaga-frontend/    # Aplikasi web React + Vite
└── README.md
