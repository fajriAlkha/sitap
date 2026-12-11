# SITAP — Purwarupa V2

SITAP adalah purwarupa platform pencatatan aspirasi/pengaduan masyarakat, alur penanganan pemerintah, evaluasi masyarakat, serta administrasi dokumen antarinstansi. Seluruh profil dan data bawaan merupakan **data fiktif untuk demonstrasi**.

## Perubahan utama pada V2

- Migrasi dari SQLite lokal ke MySQL/TiDB menggunakan `mysql2/promise`.
- Backend Express diekspor sebagai `default export` dari `app.js` agar dikenali sebagai Vercel Function. Server lokal terpisah berada di `dev-server.js`.
- Penyimpanan lampiran dipindah ke database (BLOB) agar tidak bergantung pada filesystem serverless. Ukuran dibatasi 2 MB untuk lampiran pengajuan dan 3 MB untuk dokumen antarinstansi.
- Perubahan status divalidasi di server dalam transaksi dan menggunakan `SELECT ... FOR UPDATE` untuk mencegah dua request bersamaan menimpa perubahan.
- ID pengajuan dibuat melalui sequence database, bukan `COUNT(*) + 1`.
- Data simulasi memiliki `expires_at` satu jam, dicek sebelum API melayani request. Setelah kedaluwarsa, request berikutnya memulai generasi demo baru dan menghapus data generasi sebelumnya.
- Ditambahkan indeks, unique key, check constraint, foreign key untuk data referensi, audit trail, token QR acak, pembatasan ukuran upload, pemeriksaan signature file, rate limit, dan respons error tanpa detail koneksi database.

## Kebutuhan

- Node.js 24.x
- MySQL 8.x atau TiDB Cloud MySQL-compatible
- npm

## Menjalankan secara lokal

1. Salin `.env.example` menjadi `.env`.
2. Isi koneksi database. Untuk MySQL lokal gunakan `MYSQL_HOST`, `MYSQL_PORT=3306`, `MYSQL_USER`, `MYSQL_PASSWORD`, dan `MYSQL_DATABASE=sitap`. Buat database `sitap` terlebih dahulu.
3. Instal dependency dan siapkan data demo:

   ```bash
   npm install
   npm run seed
   npm run dev
   ```

4. Buka `http://localhost:3000`.

`npm run seed` membuat/memperbarui tabel referensi dan **mereset seluruh data demo** ke skenario awal satu jam. Jangan jalankan perintah itu saat ingin mempertahankan sesi demo yang sedang berlangsung.

## Menyiapkan TiDB Cloud

1. Buat instance TiDB Cloud Starter MySQL-compatible.
2. Buat database bernama `sitap` dari SQL Editor atau klien MySQL.
3. Jalankan `database/schema.sql` pada database tersebut.
4. Setelah tabel dibuat, jalankan `database/tidb-ttl.sql` untuk mengaktifkan TTL pada tabel transaksi demo.
5. Ambil host, port, user, password dan nama database dari halaman Connect TiDB Cloud. Umumnya port MySQL-compatible TiDB adalah `4000`; aktifkan TLS.
6. Isi environment variables berikut di Vercel:

   ```env
   TIDB_HOST=host-dari-tidb
   TIDB_PORT=4000
   TIDB_USER=user-dari-tidb
   TIDB_PASSWORD=password-dari-tidb
   TIDB_DATABASE=sitap
   TIDB_ENABLE_SSL=true
   MYSQL_CONNECTION_LIMIT=5
   PUBLIC_APP_URL=https://nama-project.vercel.app
   CRON_SECRET=buat-random-secret-yang-panjang
   ```

   Jangan menambahkan tanda kutip pada nilai kecuali memang bagian dari password. Jangan commit `.env` atau memasukkan secret ke source code.

TiDB kompatibel dengan protokol MySQL dan aplikasi memakai koneksi `mysql2`. Untuk koneksi `DATABASE_URL`, format yang didukung adalah `mysql://user:password@host:4000/sitap`.

## Deploy ke Vercel

1. Push folder proyek ini ke repository Git.
2. Import repository tersebut di Vercel.
3. Gunakan root direktori proyek. Tidak perlu custom build command; Vercel mendeteksi Express dari `app.js` dan mengemasnya sebagai Function.
4. Tambahkan seluruh environment variables TiDB di atas untuk **Production** dan **Preview** bila diperlukan.
5. Deploy, lalu buka `/api/health`. Respons sehat berbentuk JSON dengan `ok: true` dan `database: "mysql-compatible"`.
6. Buka halaman utama dan coba skenario dengan mengganti profil demo.

Aset frontend berada di `public/` agar disajikan melalui CDN Vercel. `express.static()` hanya dipakai saat pengembangan lokal. Pola ini mengikuti mekanisme Express dan static assets Vercel saat ini.

`vercel.json` menambahkan Cron harian ke `/api/maintenance/cleanup` sebagai pembersihan tambahan. Endpoint tersebut membutuhkan `CRON_SECRET` dan menggunakan header `Authorization: Bearer <CRON_SECRET>`.

## Retensi data demo satu jam

- Saat sesi dibentuk, `demo_session.expires_at` diset ke waktu UTC saat itu + 1 jam.
- Semua pengajuan, riwayat, keputusan, evaluasi, dokumen, dan lampiran mewarisi `expires_at` sesi yang sama. Tabel referensi (`organizations`, `demo_profiles`), kontrol sesi, dan sequence ID tetap disimpan agar daftar profil/instansi dan generator ID tersedia untuk sesi berikutnya.
- API memeriksa masa sesi pada setiap request. Sesudah lewat satu jam, data sesi lama tidak disajikan; request berikutnya mengunci baris sesi, menghapus data lama, menaikkan `generation`, lalu membuat ulang data demo.
- ID pengajuan dan ID dokumen demo memuat nomor generasi; token verifikasi QR dibuat acak. Tautan lama tidak akan menunjuk ke record baru.
- `database/tidb-ttl.sql` mengaktifkan penghapusan otomatis di sisi TiDB sebagai lapisan tambahan.

**Catatan penting:** batas satu jam pada aplikasi bersifat logis dan ditegakkan ketika API dipanggil. Penghapusan fisik oleh TTL TiDB bersifat asinkron; pada TiDB Cloud Starter/Essential job pembersih dijadwalkan setiap 15 menit. Jadi record yang sudah kedaluwarsa tidak dapat dibaca melalui API, tetapi penghapusan fisik dapat terjadi beberapa menit setelah batas satu jam. Pada MySQL biasa, reset fisik terjadi pada request API pertama setelah sesi berakhir atau saat proses seed/reset dijalankan.

## Alur bisnis yang diterapkan

### Pengajuan masyarakat

- Tingkat desa/kelurahan: `Diajukan` → verifikasi desa → `Terverifikasi Desa` → diteruskan ke kecamatan → `Diteruskan ke Kecamatan` → verifikasi kecamatan → `Terverifikasi Kecamatan` → diteruskan ke OPD.
- Tingkat kecamatan: `Diajukan` → verifikasi kecamatan → `Terverifikasi Kecamatan` → diteruskan ke OPD.
- Tingkat kabupaten/kota atau provinsi: langsung masuk antrean OPD (`Diteruskan ke OPD`) dalam skenario demo.
- OPD hanya dapat melihat dan menangani pengajuan yang instansi penanggung jawabnya sama dengan organisasi pada profil OPD. OPD mengisi kajian teknis (`Dalam Penanganan`) dan mengirimkan hasil kajian (`Menunggu Keputusan`). OPD tidak dapat mengubah progres realisasi sebelum keputusan diterima.
- Pejabat memberi keputusan satu kali dengan alasan dan dasar pertimbangan wajib. Keputusan diterima membuka tahap perencanaan/realisasi; keputusan ditolak menutup pengajuan.
- OPD mencatat progres 0–100 secara monoton setelah keputusan diterima. Progres 100 menutup proses dengan status `Selesai`.
- Pemilik pengajuan dapat mengirim evaluasi setelah status selesai, satu kali per pengajuan.

### Dokumen antarinstansi

Dokumen diregistrasi dengan nomor unik dan token verifikasi acak, lalu dapat ditinjau jika ditujukan ke pemerintah pusat. QR hanya memverifikasi metadata/status dokumen; QR **bukan tanda tangan elektronik dan bukan bukti kewenangan atau keaslian isi dokumen**.

## Demo terpandu adaptif

Alur pada demo terpandu dibentuk dari **tingkat pemerintahan tujuan yang dipilih warga**, bukan dari satu urutan aktor yang tetap:

- **Desa/Kelurahan:** Masyarakat → Desa/Kelurahan (verifikasi dan penerusan) → Kecamatan (verifikasi dan penerusan) → OPD → Pejabat.
- **Kecamatan:** Masyarakat → Kecamatan (verifikasi dan penerusan) → OPD → Pejabat.
- **Kabupaten/Kota:** Masyarakat → OPD kabupaten/kota → Pejabat kabupaten/kota.
- **Provinsi:** Masyarakat → OPD provinsi → Pejabat provinsi.

OPD ditentukan oleh kategori (Pekerjaan Umum, Perhubungan, Kesehatan, atau Pendidikan) serta wilayah tujuan. Jika keputusan diterima, OPD mengisi realisasi sampai selesai; jika ditolak, proses berakhir dan warga dapat mengirim evaluasi.

Formulir pengajuan dibuat dalam tiga tahap dengan pratinjau rute yang berubah saat tingkat tujuan atau kategori diubah. Tahap berikutnya terkunci sampai tahap aktif valid. Formulir dokumen memiliki dua tahap serupa. Panel panduan mengambang menunjukkan petugas, tugas, dan tombol perpindahan; halaman/tindakan di luar tahap aktif dibatasi selama demo terpandu.

Setelah evaluasi warga, demo menampilkan **Registrasi Surat dan QR** sebagai jalur pemerintah-ke-pemerintah yang terpisah dari pengajuan warga. Jalur contoh ini dijalankan oleh profil OPD PU Provinsi Jawa Tengah menuju Pemerintah Pusat. Untuk menguji skenario alternatif seperti pengembalian dokumen, tutup panduan dan gunakan navigasi manual.

## Struktur database

| Tabel | Tujuan |
|---|---|
| `organizations` | Referensi instansi |
| `demo_profiles` | Profil/role simulasi |
| `demo_session` | Generasi dan masa berlaku sesi demo |
| `id_sequences` | Sequence ID aman dari request paralel |
| `cases` | Data inti pengajuan |
| `case_events` | Riwayat aktivitas/audit trail |
| `case_decisions` | Keputusan pejabat |
| `case_feedback` | Evaluasi masyarakat |
| `documents` | Registrasi dan status dokumen antarinstansi |
| `attachments` | BLOB lampiran yang berumur sementara |

Tabel transaksi demo memakai `case_id`/`document_id` sebagai relasi logis dan divalidasi di dalam transaksi aplikasi. Foreign key tetap digunakan untuk referensi permanen (`organizations`, `demo_profiles`). Desain ini disengaja karena tabel yang memakai TTL di TiDB tidak boleh menjadi tabel induk yang direferensikan oleh foreign key tabel lain.

## Pengujian

```bash
npm run check
npm test
```

`npm run check` memeriksa sintaks file JavaScript. `npm test` menjalankan unit test aturan transisi status. Uji integrasi database perlu dijalankan setelah kredensial MySQL/TiDB tersedia.

## Batasan keamanan

Ini tetap purwarupa. Pemilihan profil demo di browser **bukan autentikasi**; pengguna dapat mengganti/memalsukan `profileId`. Pemeriksaan role dan wilayah pada API berguna untuk menguji alur demo, tetapi tidak menggantikan login dan otorisasi produksi. Jangan masukkan NIK, nomor telepon pribadi, data pasien, dokumen rahasia, atau data warga nyata.

Sebelum dipakai sungguhan, tambahkan autentikasi server-side (misalnya OIDC), session/cookie aman, RBAC berbasis akun/organisasi, perlindungan CSRF untuk autentikasi berbasis cookie, object storage untuk lampiran, malware scanning, kebijakan retensi dan backup, logging/monitoring, serta audit legal-operasional. File saat ini disimpan sebagai BLOB di database untuk demo skala kecil; bukan rancangan penyimpanan berkas produksi.
