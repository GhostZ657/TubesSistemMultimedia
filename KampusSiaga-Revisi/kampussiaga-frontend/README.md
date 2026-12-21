# KampusSiaga — Frontend Prototype

Aplikasi tanggap darurat kampus (SOS) berdasarkan 8 layar desain Stitch.
Hanya frontend: tanpa backend/database, data memakai mock data + `localStorage`.

## Menjalankan

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # build produksi ke folder dist/
```

## Tech stack

React 18 · JavaScript · Vite · Tailwind CSS 3 · React Router DOM 6 · Lucide React · Leaflet (peta OpenStreetMap)

## Halaman & rute

| Rute | Halaman | Referensi |
| --- | --- | --- |
| `/` | Beranda (SOS) | 1. Beranda |
| `/laporan/baru` | Formulir laporan + modal konfirmasi + modal duplikasi | 2, 3, 7 |
| `/laporan/kirim` | Proses pengiriman (loading) | 4 |
| `/laporan/berhasil` | Laporan terkirim | 5 |
| `/laporan/gagal` | Gagal mengirim | 6 |
| `/laporan/:id` | Detail laporan saya | 8 |
| `/laporan` | Riwayat laporan (filter Semua/Aktif/Selesai) | pendukung |
| `/direktori`, `/panduan`, `/kontak`, `/info`, `/pengaturan`, `/lainnya` | Halaman layanan dari Beranda & navigasi bawah | pendukung |

## Lokasi terkini (GPS) & peta

- Saat formulir laporan dibuka, aplikasi meminta izin lokasi (Geolocation API browser) dan menandai titik kejadian di peta sungguhan
  (Leaflet + OpenStreetMap, tanpa API key) lengkap dengan lingkaran akurasi. Nama jalan diambil dari Nominatim (OpenStreetMap).
- Tombol **Gunakan Lokasi Saya** mengambil ulang posisi; **Ubah Titik Lokasi Manual** memilih titik kampus bila GPS ditolak/tidak tersedia.
- Detail laporan menyediakan tautan **Buka di Google Maps** (hanya tautan, tanpa API key).
- GPS hanya berjalan di `localhost` atau HTTPS. Mematikan "Lokasi akurat" di Pengaturan menghentikan permintaan GPS otomatis.
- Privasi: koordinat dikirim ke layanan OpenStreetMap (ubin peta + Nominatim) untuk menampilkan peta dan alamat.

## Menghapus laporan

Di **Laporan Kejadian** setiap laporan punya tombol Hapus (untuk laporan aktif: "Batalkan & hapus"), begitu pula di halaman detail.
Penghapusan meminta konfirmasi dan hanya menghapus data di perangkat (prototipe). "Atur ulang data prototipe" di Pengaturan memulihkan data contoh.

## Cara mencoba setiap kondisi

- **Sukses**: Beranda → SOS → pilih kondisi → Konfirmasi & Kirim → Kirim Laporan.
- **Dibatalkan**: tekan "Batalkan Pengiriman" dalam 5 detik pertama; draf tetap tersimpan.
- **Gagal**: Pengaturan → aktifkan "Simulasikan gagal kirim", lalu kirim laporan. Gagal satu kali; "Coba Lagi" akan berhasil.
- **Duplikat**: kirim laporan dengan lokasi dan kondisi yang sama dengan laporan yang masih aktif.

## Struktur folder

```
src/
  components/   Header, BottomNav, Sidebar, Modal, Toast, MapView, ui (Card, Button, Chip, ...)
  context/      AppContext (laporan, draf, pengaturan, kontak, peringatan; tersimpan di localStorage)
  data/         mock.js (lokasi, kondisi, direktori, panduan, data awal)
  layouts/      Shell (sidebar desktop, kolom konten, navigasi bawah mobile)
  pages/        satu berkas per halaman
  utils/        format tanggal WIB, helper tel:
```

## Responsif

Mobile: satu kolom + navigasi bawah. Tablet: kolom lebih lebar. Desktop (≥1024px): sidebar navigasi di kiri.

## Catatan

Semua laporan adalah simulasi dan tidak menghubungi layanan darurat sungguhan.
Peta memakai ilustrasi SVG lokal. Font Inter dan JetBrains Mono dimuat dari Google Fonts (ada fallback sistem bila offline).

## Pemecahan masalah

- **Halaman blank / muncul "Terjadi kesalahan"**: data lokal aplikasi mungkin rusak. Klik "Atur ulang data" di layar kesalahan,
  atau buka DevTools (F12) → Console → jalankan `localStorage.clear(); location.reload()`.
- **Port berbeda (mis. 5174)**: ada server Vite lain yang sedang berjalan. Buka alamat yang tampil di terminal.
