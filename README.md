# LSP INTEN — Website & Admin Platform

MVP full-stack untuk website publik LSP INTEN dan panel pengelolaan konten/pendaftaran. Dibangun menggunakan **Node.js, Express, SQLite, HTML, CSS, dan JavaScript vanilla** agar source code tetap mudah dipelajari dan dikembangkan.

## Isi website

- Beranda dengan company profile, copywriting, 10 skema, alur sertifikasi, dokumentasi kegiatan, CTA, dan kontak WhatsApp.
- Direktori 10 skema berikut unit kompetensi dan persyaratan yang ditranskrip dari Company Profile LSP INTEN.
- Direktori TUK dan asesor.
- Artikel, berita, galeri, dan testimoni.
- Form pendaftaran bertahap: APL 01 → APL 02 → review/persetujuan.
- Halaman panduan repository, hosting, domain, monitoring, dan backup.
- Halaman kebijakan privasi (draft untuk ditinjau sebelum publikasi).

## Panel Admin

Masuk melalui `/admin/login` setelah membuat akun admin.

- Dashboard kunjungan halaman, pengunjung unik berbasis cookie anonim, halaman populer, serta ringkasan pendaftaran.
- CRUD skema, TUK, asesor, artikel, galeri, dan testimoni.
- Upload foto ke media library.
- Daftar pendaftaran, detail APL 01/APL 02, perubahan status, lampiran, serta pengiriman ulang notifikasi email.
- Unduh ringkasan digital APL 01/APL 02 untuk dicetak / Save as PDF.
- Ekspor data APL 01 dan detail unit APL 02 ke CSV yang dapat dibuka di Excel atau LibreOffice.
- Upload dan unduh template PDF/DOCX secara privat dan terenkripsi.
- Konfigurasi email admin, repository GitHub, URL hosting, dan detail kontak.

## Menjalankan secara lokal

Persyaratan: **Node.js 20 atau lebih baru** dan npm.

```bash
npm install
npm run setup
npm start
```

Buka:

- Website publik: `http://localhost:3000`
- Panel admin: `http://localhost:3000/admin/login`
- Pemeriksaan server: `http://localhost:3000/api/health`

`npm run setup` akan meminta email dan password admin pertama, lalu membuat `.env` dengan session secret dan kunci enkripsi acak. Simpan kunci `DATA_ENCRYPTION_KEY` secara aman.

Di Windows, setelah `npm install` dan `npm run setup`, jalankan `run-local.bat` untuk menyalakan server.

## Email notifikasi admin

Pengiriman formulir dan penyimpanan database berjalan setelah setup selesai. Email notifikasi membutuhkan kredensial SMTP. Isi variabel berikut di `.env`, lalu restart server:

```env
SMTP_HOST=smtp.provider.example
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=alamat-pengirim@example.com
SMTP_PASS=password-aplikasi-smtp
MAIL_FROM=alamat-pengirim@example.com
ADMIN_NOTIFICATION_EMAIL=
```

Jika `ADMIN_NOTIFICATION_EMAIL` dikosongkan, sistem memakai alamat `admin_notification_email` yang dapat diubah melalui Admin → GitHub & hosting. Untuk mereset password admin, ubah `ADMIN_PASSWORD`, set `RESET_ADMIN_PASSWORD=true`, restart server satu kali, lalu hapus/kembalikan variabel `RESET_ADMIN_PASSWORD` agar password tidak di-reset setiap restart. Pesan notifikasi hanya berisi nomor referensi, nama skema, dan waktu masuk—tidak mengirim NIK atau isi formulir melalui email.

## Data, dokumen, dan keamanan

- SQLite disimpan di `DATA_DIR` (default `./storage`).
- Payload APL 01/APL 02, file lampiran, serta template dokumen disimpan terenkripsi AES-256-GCM.
- Session admin memakai SQLite session store dan password admin disimpan dalam bentuk hash bcrypt.
- Endpoint login dan pendaftaran diberi rate limit.
- Dashboard analytics menyimpan path halaman, tanggal, dan hash pengenal pengunjung anonim; bukan nama atau NIK.
- Lampiran asesi dan template dokumen disimpan di area privat, tidak menjadi file publik.
- CSV ekspor berisi data pribadi; unduh dan simpan hanya pada perangkat/penyimpanan yang berwenang.

**PENTING:** backup `storage/` dan backup `DATA_ENCRYPTION_KEY` harus disimpan terpisah, aman, dan terkontrol. Jika kunci hilang, data terenkripsi lama tidak bisa dibuka kembali. Jangan commit `.env`, database, maupun lampiran asesi ke GitHub.

## Deploy ke hosting

Pilih layanan Node.js yang mendukung persistent disk/volume karena SQLite dan file terenkripsi harus tetap ada setelah redeploy.

Environment minimum untuk production:

```env
NODE_ENV=production
PORT=3000
DATA_DIR=/data
TRUST_PROXY=true
SESSION_SECRET=<random-secret-minimal-32-karakter>
DATA_ENCRYPTION_KEY=<kunci-32-byte-base64-yang-sama-dengan-backup>
ADMIN_EMAIL=<email-admin>
ADMIN_PASSWORD=<password-awal-yang-kuat>
APP_BASE_URL=https://www.lspinten.id
```

Build/start command:

```bash
npm install
npm start
```

Mount persistent disk ke `/data`, aktifkan HTTPS, pasang domain, isi SMTP, dan atur backup otomatis. Set `TRUST_PROXY=true` hanya ketika aplikasi berada di belakang reverse proxy tepercaya milik penyedia hosting.

## Batas MVP yang perlu diselesaikan sebelum operasional penuh

1. **Blanko resmi APL 01 dan APL 02 belum ada pada lampiran company profile yang diunggah.** Company profile memuat alur praasesmen dan data unit skema, bukan file blanko APL yang dapat dipetakan. Sistem saat ini menghasilkan ringkasan digital APL 01/02 yang terisi otomatis dari database dan dapat dicetak sebagai PDF. Ringkasan ini diberi penanda bahwa ia bukan pengganti blanko resmi.
2. Admin dapat mengunggah blanko PDF/DOCX ke penyimpanan privat sebagai referensi. Auto-fill ke layout blanko resmi membutuhkan file blanko final dari LSP dan pemetaan field (khusus PDF, perlu dipastikan field form dapat diisi atau harus ditimpa pada koordinat tertentu).
3. Email notifikasi belum aktif sampai SMTP lembaga diisi dan diuji.
4. GitHub/hosting belum terhubung otomatis ke akun LSP INTEN. Halaman dan tempat pencatatan URL repository/domain sudah tersedia; pemilik akun perlu membuat repository dan mengatur deployment.
5. Data asesor pada company profile berisi 26 baris dan terdapat pengulangan nama/nomor. Entri awal dipertahankan dengan status **Perlu verifikasi** agar admin dapat memeriksa sebelum publikasi resmi.
6. Daftar TUK awal diambil dari halaman TUK resmi saat pembuatan prototipe; admin perlu meninjau alamat lengkap, PIC, status, dan cakupan skema sebelum mengaktifkan semuanya.
7. Halaman kebijakan privasi masih berupa draft. LSP perlu menetapkan dasar pemrosesan, masa retensi, prosedur koreksi/penghapusan, petugas kontak, serta menyetujui redaksi final sebelum form dibuka untuk publik.

## Struktur folder

```text
lsp-inten-fullstack/
├── public/                 # Website publik + aset
│   ├── admin/              # UI panel admin
│   └── assets/             # CSS, JavaScript, logo, foto
├── scripts/setup.js        # Setup admin & secret
├── src/db.js               # Skema database dan seed
├── src/seed.js             # Data awal LSP INTEN
├── src/crypto.js           # Enkripsi payload dan dokumen
├── src/mailer.js           # Notifikasi SMTP
├── src/session-store.js    # Session admin persisten di SQLite
├── storage/                # Database & berkas privat (tidak di Git)
├── server.js               # Express API dan routing
├── package.json
└── README.md
```

## Perintah pemeriksaan

```bash
npm run check
```

Perintah ini memeriksa sintaks Node.js dan JavaScript inti tanpa menjalankan server.
