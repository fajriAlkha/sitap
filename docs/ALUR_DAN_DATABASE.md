# Catatan desain SITAP V2

## 1. Alur pengajuan

```mermaid
flowchart TD
  A[Masyarakat mengirim pengajuan] --> B{Tingkat tujuan}
  B -->|Desa/Kelurahan| C[Verifikasi Desa]
  C --> D[Penerusan ke Kecamatan]
  D --> E[Verifikasi Kecamatan]
  B -->|Kecamatan| E
  E --> F[Penerusan ke OPD]
  B -->|Kabupaten/Kota atau Provinsi| F
  F --> G[Kajian Teknis OPD]
  G --> H[Hasil kajian dikirim]
  H --> I[Menunggu Keputusan Pejabat]
  I --> J{Keputusan}
  J -->|Ditolak| K[Selesai - Tidak Direalisasikan]
  J -->|Diterima| L[Perencanaan]
  L --> M[Pelaksanaan dan pembaruan progres]
  M --> N{Progres 100%?}
  N -->|Belum| M
  N -->|Ya| O[Selesai]
  O --> P[Evaluasi Masyarakat]
```

UI demo terpandu menggunakan daftar tahap adaptif yang sama di `public/demo-flow.js` dan diuji pada `tests/demo-flow.test.js`. Pengajuan desa/kelurahan memiliki tahap desa dan kecamatan; pengajuan kecamatan dimulai dari kecamatan; pengajuan kabupaten/kota dan provinsi langsung masuk ke OPD pada tingkat yang dipilih. Formulir menampilkan pratinjau rute sebelum dikirim agar pengguna dapat memeriksa jalur yang akan dijalankan.

Setiap transisi diperiksa dua kali: frontend hanya menampilkan tindakan yang relevan, sedangkan API memeriksa role, cakupan wilayah, organisasi penanggung jawab (khusus OPD), status saat ini, dan kondisi keputusan di dalam transaksi database. Masyarakat hanya memperoleh detail penuh atas pengajuan miliknya; kesamaan domisili tidak membuka catatan internal warga lain. Validasi API adalah pengendali utama.

### Aturan transisi utama

| Aktor | Status awal | Tindakan | Status berikutnya |
|---|---|---|---|
| Desa | `Diajukan` (pengajuan desa) | Verifikasi | `Terverifikasi Desa` |
| Desa | `Terverifikasi Desa` | Teruskan | `Diteruskan ke Kecamatan` |
| Kecamatan | `Diajukan` (pengajuan kecamatan) | Verifikasi | `Terverifikasi Kecamatan` |
| Kecamatan | `Diteruskan ke Kecamatan` (asal desa) | Verifikasi | `Terverifikasi Kecamatan` |
| Kecamatan | `Terverifikasi Kecamatan` | Teruskan | `Diteruskan ke OPD` |
| OPD | `Diteruskan ke OPD` / `Dalam Penanganan` | Kajian | `Dalam Penanganan` |
| OPD | `Dalam Penanganan` | Kirim hasil kajian | `Menunggu Keputusan` |
| Pejabat | `Menunggu Keputusan` | Terima | `Dalam Perencanaan` |
| Pejabat | `Menunggu Keputusan` | Tolak | `Selesai` |
| OPD | `Dalam Perencanaan` / `Dalam Pelaksanaan` | Progres < 100 | `Dalam Pelaksanaan` |
| OPD | `Dalam Perencanaan` / `Dalam Pelaksanaan` | Progres 100 | `Selesai` |
| Pemilik | `Selesai` | Evaluasi | Status tetap `Selesai` |

Pengajuan kabupaten/kota masuk ke OPD yang terikat wilayah kabupaten/kota. Pengajuan provinsi masuk ke profil OPD/pejabat provinsi demo Jawa Tengah. Untuk provinsi lain, tambahkan organisasi dan profil yang cocok sebelum mengaktifkan pengajuan provinsi di wilayah tersebut.

## 2. Dokumen antarinstansi

Registrasi dokumen menghasilkan `document_id` dan `verification_token` acak. Semua profil OPD, termasuk OPD PU Provinsi Jawa Tengah, berhak mendaftarkan dokumen ke Pemerintah Pusat. Detail QR menampilkan metadata yang diizinkan dan dapat diakses oleh instansi penerbit atau profil pusat sesuai kewenangannya. Jika dokumen ditujukan ke pusat, profil pusat dapat menyetujui atau meminta perbaikan, dengan catatan wajib. Proses dokumen ini terpisah dari keputusan substansi pengajuan. ID kasus opsional; bila diisi, profil harus berwenang atas kasus tersebut. Karena itu, formulir tidak mengisi ID kasus lama secara otomatis.

## 3. Model data dan relasi

- `organizations` — satu organisasi dapat memiliki banyak profil demo dan dapat menjadi instansi penanggung jawab banyak pengajuan.
- `demo_profiles` — profil demo merujuk ke organisasi; data ini hanya untuk simulasi.
- `cases` — menyimpan data inti pengajuan serta `owner_profile_id` dan `responsible_organization_id`.
- `case_events` — satu rangkaian riwayat per pengajuan; event tidak diubah melalui API.
- `case_decisions` — maksimal satu keputusan per pengajuan (`UNIQUE case_id`).
- `case_feedback` — maksimal satu evaluasi per pengajuan (`UNIQUE case_id`).
- `documents` — nomor dokumen dan token verifikasi unik.
- `attachments` — BLOB yang terhubung secara logis ke pengajuan atau dokumen.
- `demo_session` — satu baris pengendali sesi, satu jam per generasi.
- `id_sequences` — generator ID atomik di bawah transaksi.

Foreign key dipertahankan untuk relasi ke tabel referensi permanen. Foreign key dari tabel transaksi sementara tidak digunakan karena tabel transaksi tersebut menjadi target TTL TiDB dan tabel TTL tidak boleh direferensikan sebagai parent foreign key. Hubungan transaksi divalidasi aplikasi dalam transaksi database.

## 4. Retensi

Semua data transaksi dan lampiran menggunakan `expires_at` yang diturunkan dari `demo_session.expires_at`. Semua query utama menyaring masa berlaku. Middleware API mengecek sesi pada setiap request; ketika habis, transaksi baru mengunci `demo_session`, menghapus tabel transaksi, meningkatkan `generation`, dan membuat ulang seed.

TiDB TTL merupakan pembersihan fisik asinkron. Di TiDB Cloud Starter/Essential job berjalan per 15 menit; record yang sudah expired dapat tetap ada secara fisik untuk beberapa menit, tetapi API SITAP tidak lagi menampilkannya sesudah batas satu jam.
