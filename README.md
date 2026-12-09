# Musio Studio - Website Booking Studio Musik & Recording (Kelompok 4)

> **Mata Kuliah:** Teknologi Informasi & Dasar-dasar Pemrograman  
> **Program Studi:** Produksi Media, Sekolah Vokasi Universitas Indonesia  
> **Dosen Pengampu:** Anna Setiyani, S.T., M.M.S.I.  
> **Semester:** Gasal T.A. 2026/2027  
> **Link Demo Website:** https://mrafifahnafr.github.io/UAS-TI-KEL4/  
> **Link Presentasi Interaktif:** https://mrafifahnafr.github.io/UAS-TI-KEL4/presentasi/

---

## Anggota Kelompok 4

| No | Nama Lengkap | NPM | Peran |
| :-: | :--- | :-: | :--- |
| 1 | Muhammad Rafif Ahnaf Rabani | 2606891011 | Git & Dev |
| 2 | Nabil Fakhri Dumayana | 2606865392 | Alur Fitur & Alur Presentasi |
| 3 | Valezka Alifia Zara | 2606867416 | UI/UX Designer |
| 4 | Rayzan Alzena Sakhi | 2606891535 | Alur Fitur & Alur Presentasi |
| 5 | Muhammad Faiq Hardani | 2606865114 | Lead Dev & Git |
| 6 | Shahla Nadine Alamudi | 2606891762 | UI/UX Designer |

---

## Deskripsi Project

### 1. Tema yang Dipilih
**Tema 6: Booking Studio** (Studio Musik, Latihan Band, dan Recording bernama **Musio Studio**).

### 2. Gambaran Project
**Musio Studio** adalah website pemesanan ruang studio musik dan rekaman yang memungkinkan penyewa mengecek jadwal kosong, memilih paket sewa, dan langsung mendapatkan bukti pesanan (*Order Receipt*) tanpa harus menunggu balasan chat admin.

Website ini terdiri dari 8 halaman HTML yang saling terhubung:

1. **`index.html` (Beranda)**  
   Halaman utama dengan tema visual notasi musik (garis paranada, kunci G, galeri studio berbentuk kapsul, dan tombol not balok untuk masuk/daftar). Di dalamnya juga terdapat ringkasan 3 layanan sewa, bagian *About Us*, pemutar audio preview karakter studio, F.A.Q model *accordion* dengan ikon CD berputar, serta profil tim *Dibalik Layar*.
2. **`sewa.html` (Katalog Studio)**  
   Menampilkan 3 pilihan studio (**POP Studio**, **RnB Studio**, dan **RockHard Studio**) lengkap dengan fitur pencarian, filter genre, serta pengurutan berdasarkan harga dan rating.
3. **`studio-detail.html` (Detail Studio)**  
   Menampilkan galeri foto studio yang bisa diperbesar (*lightbox*), ukuran ruangan, kapasitas, jam operasional, daftar fasilitas, preview audio akustik, ulasan penyewa, dan tombol *Book Now*.
4. **`booking.html` (Form Sewa, Pembayaran & Order Receipt)**  
   Halaman pemesanan yang mendukung 3 jenis layanan:
   - **Sewa per Sif (3 Jam):** memilih tanggal di kalender lalu memilih 1 dari 4 sif harian.
   - **Sewa per Jam (Bebas Pilih):** memilih tanggal lalu menentukan jam mulai sampai jam selesai lewat *dropdown* atau klik langsung kotak slot waktu (hijau = tersedia, merah = terisi, abu = lewat).
   - **Recording per Sif (6 Jam):** memilih sif rekaman 6 jam bersama sound engineer, ditambah opsi tambahan Mixing/Mastering dan dokumentasi video 4K.
   
   Setelah mengisi data penyewa (Nama, No. WhatsApp, Email), memilih metode pembayaran, dan menekan tombol bayar, sistem langsung menyimpan data ke `localStorage`, mengunci jam yang dipesan, dan menampilkan **Order Receipt** yang bisa dicetak atau dikirim langsung ke WhatsApp admin.
5. **`testimoni.html` (Testimoni & Ulasan)**  
   Halaman untuk memberi ulasan dan rating bintang 1 sampai 5, melihat grafik distribusi rating, memfilter ulasan per studio, serta menghapus ulasan yang baru dibuat.
6. **`login.html` (Masuk Akun)**  
   Tampilan *split card* modern dengan panel foto studio di kiri dan form masuk di kanan. Mendukung login menggunakan username/email dan password, opsi *Ingat saya*, modal *Lupa password*, isi cepat akun demo (`musisi` / `musio123`), dan simulasi *Lanjutkan dengan Google*.
7. **`register.html` (Daftar Akun)**  
   Tampilan *split card* modern dengan panel foto studio di kiri dan form pendaftaran 2 kolom di kanan. Data akun tersimpan di browser, lengkap dengan validasi email, format nomor WhatsApp Indonesia, dan indikator kekuatan password.
8. **`riwayat.html` (Riwayat Booking)**  
   Menampilkan daftar semua booking yang pernah dibuat, ringkasan total jam dan transaksi, tombol buka ulang *Order Receipt*, serta tombol pembatalan yang otomatis membuka kembali slot jam di kalender.

### 3. Alasan Memilih Tema
Sebagai mahasiswa Prodi Produksi Media, aktivitas seperti latihan band, bikin cover lagu, *voice-over*, sampai rekaman audio cukup sering kami lakukan. Di lapangan, masih banyak studio musik yang proses booking-nya manual lewat WhatsApp sehingga penyewa harus bolak-balik tanya jam kosong dan rincian harga. Karena itu kami memilih membuat website booking studio yang lebih praktis dan transparan.

### 4. Masalah yang Ingin Diselesaikan
- Penyewa sering tidak tahu jam berapa saja studio masih kosong, sehingga kami buat kalender bulanan dan slot waktu yang otomatis menandai jam yang sudah terisi.
- Harga per jam, per sif, dan paket recording kadang membingungkan, sehingga kami sediakan tab pilihan layanan dan hitung total otomatis (termasuk potongan kode promo).
- Penyewa butuh bukti pesanan yang jelas saat datang ke studio, sehingga setelah pembayaran langsung keluar *Order Receipt* berisi Nama, No. WhatsApp, Hari/Tanggal, Waktu, dan Kode Booking.
- Calon penyewa juga bisa melihat foto ruangan, fasilitas, ulasan, dan mendengar preview karakter suara tiap studio sebelum memesan.

### 5. Cara Pembuatan Project
1. Merancang konsep tampilan, layout tiap halaman, dan palet warna di Canva (`#541450`, `#731386`, `#c89116`, `#9b7025`, `#b88c3d`, `#bfa372`, `#a6a6a6`, `#a20cbc`, `#0e3ebb`).
2. Menyusun 8 halaman HTML yang saling terhubung dengan navbar *floating glass pill* yang konsisten di seluruh halaman.
3. Membuat styling di `assets/css/style.css` agar tampilan sesuai desain, responsif di layar HP maupun laptop, serta rapi saat struk dicetak.
4. Menulis logika interaktif dengan JavaScript murni yang dibagi ke beberapa file sesuai fungsinya (`data.js`, `main.js`, `auth.js`, `catalog.js`, `booking.js`, `testimoni.js`, `riwayat.js`) dengan penyimpanan data di `localStorage` dan `sessionStorage`.
5. Menguji seluruh fitur dari registrasi, login, filter studio, booking, hingga review, lalu mengelola kolaborasi kode lewat GitHub (`develop` dan `main`).

### 6. Fitur Interaktif & Tools yang Digunakan
**Fitur Interaktif (Vanilla JavaScript):**
- Registrasi, login, logout, hashing password, proteksi wajib login (untuk booking, riwayat, dan kirim ulasan), isolasi riwayat per akun, serta pengisian otomatis data penyewa menggunakan `localStorage` dan `sessionStorage`.
- Kalender bulanan interaktif, pilihan slot jam bebas (*dari jam - sampai jam*), dan pilihan paket sif dengan proteksi agar jadwal tidak bentrok.
- Hitung total biaya otomatis (durasi/sif, layanan tambahan recording, serta kode promo `MUSIO10`, `MAHASISWA`, `NEWBAND`).
- Tampilan *Order Receipt* otomatis yang bisa dicetak/simpan PDF dan dikirim langsung ke WhatsApp admin (`wa.me`).
- Pencarian, filter kategori, pengurutan katalog studio, dan *lightbox* galeri foto.
- F.A.Q *accordion* dengan animasi piringan CD berputar.
- Pemutar audio preview studio berbasis Web Audio API (play/pause, pilih studio, equalizer animasi, dan pengatur volume, bisa berjalan offline).
- Efek nada kalimba/marimba hangat setiap kali tombol ditekan, dilengkapi tombol mute/unmute (`🔊/🔇`) di navbar.
- Rating bintang 1-5 interaktif beserta grafik distribusi ulasan.
- Jam operasional real-time (WIB) di navbar dengan status Buka/Tutup (`10.00 – 23.00 WIB`), info bahwa booking online tetap dapat dilakukan 24 jam di luar jam operasional pada bagian bawah halaman, tombol ganti tema (Cerah / Mode Studio Gelap), dan animasi saat *scroll*.

**Tools yang Digunakan:**
- HTML5, CSS3, dan JavaScript murni (tanpa CMS dan tanpa framework backend).
- Web Audio API dan Web Storage API (`localStorage` / `sessionStorage`).
- Canva untuk desain UI/UX, serta Git dan GitHub untuk manajemen versi kode.

---

## Struktur Folder

```text
UAS-TI-KEL4/
├── index.html               # Halaman Beranda
├── sewa.html                # Halaman Katalog Studio
├── studio-detail.html       # Halaman Detail Studio
├── booking.html             # Halaman Booking, Pembayaran & Order Receipt
├── testimoni.html           # Halaman Testimoni & Review
├── login.html               # Halaman Masuk Akun
├── register.html            # Halaman Daftar Akun
├── riwayat.html             # Halaman Riwayat Booking
├── assets/
│   ├── css/
│   │   └── style.css        # Stylesheet utama & aturan cetak struk
│   ├── js/
│   │   ├── data.js          # Data studio, layanan, promo, FAQ, tim & localStorage
│   │   ├── main.js          # Navigasi, tema, jam real-time, FAQ, Audio & Nada tombol
│   │   ├── auth.js          # Logika Login, Register, Logout & validasi form
│   │   ├── catalog.js       # Logika Katalog & Detail Studio + Lightbox
│   │   ├── booking.js       # Logika Kalender, Slot Waktu, Total & Order Receipt
│   │   ├── testimoni.js     # Logika Review Bintang, Grafik Rating & Filter
│   │   └── riwayat.js       # Logika Riwayat Booking & Pembatalan Slot
│   └── images/              # Seluruh aset logo, foto studio & foto anggota (lokal)
│       ├── logo.svg
│       ├── studio-pop.jpg
│       ├── studio-rnb.jpg
│       ├── studio-rockhard.jpg
│       ├── studio-recording.jpg
│       ├── studio-mic.jpg
│       ├── studio-guitar.jpg
│       ├── crew-faiq.jpg
│       ├── crew-valez.jpg
│       ├── crew-shahla.jpg
│       ├── crew-rayzan.jpg
│       ├── crew-rafif.jpg
│       └── crew-nabil.jpg
├── presentasi/
│   ├── index.html           # Slide Presentasi Interaktif UAS (10 Slide)
│   └── qr-musio.jpg         # QR Code akses cepat website
└── README.md
```

---

## Cara Menjalankan Website

Website ini bisa langsung diakses secara online lewat link demo, atau dijalankan secara lokal tanpa instalasi tambahan:

### A. Akses Online (Link Demo & Presentasi)
Buka langsung di browser (HP maupun laptop):  
- **Website Musio Studio:** https://mrafifahnafr.github.io/UAS-TI-KEL4/  
- **Presentasi Interaktif UAS:** https://mrafifahnafr.github.io/UAS-TI-KEL4/presentasi/

### B. Jalankan Secara Lokal
1. Clone repositori ini atau download ZIP dari GitHub:
   ```bash
   git clone https://github.com/mrafifahnafr/UAS-TI-KEL4.git
   cd UAS-TI-KEL4
   ```
2. Buka file `index.html` langsung di browser (klik dua kali), atau jalankan memakai ekstensi **Live Server** di VS Code.

### Akun Demo & Kode Promo (untuk Uji Coba)
- **Login Demo:** Username `musisi` (atau `demo@musiostudio.id`), Password `musio123`
- **Kode Promo:** `MUSIO10` (10%), `MAHASISWA` (15%), `NEWBAND` (20%)
