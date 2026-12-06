# Product Requirements Document (PRD): Sistem Reservasi Hotel/Homestay

## 1. Ringkasan Produk (Product Overview)

* **Nama Produk:** Sistem Informasi Reservasi & Operasional Hotel/Homestay (Single-Property).

* **Tujuan:** Menyediakan aplikasi web terintegrasi untuk mengelola pemesanan kamar oleh tamu, memantau ketersediaan kamar secara *real-time*, memproses operasional *check-in/check-out*, mencatat pembayaran, mengelola hak akses staf berdasarkan peran (RBAC), serta menyajikan laporan okupansi dan pendapatan properti.

* **Ruang Lingkup:** Sistem dirancang khusus untuk operasional **1 properti hotel/homestay** dengan batasan **1 transaksi reservasi untuk 1 unit kamar** guna menjaga akurasi validasi jadwal anti-bentrok dan konsistensi transaksi basis data.

* **Arsitektur Teknologi:**

  * **Frontend:** Next.js (App Router / Pages Router, React) dengan **shadcn/ui** (dan Tailwind CSS) sebagai *UI component library*, serta *Next.js Middleware* untuk proteksi rute berbasis peran.

  * **Backend/API:** REST API (Next.js API Routes / Node.js Backend) dengan transaksi SQL atomik dan validasi otorisasi *server-side*.

  * **Database:** PostgreSQL (6 tabel relasional terstandarisasi 3NF: `pengguna`, `tipe_kamar`, `kamar`, `tamu`, `reservasi`, `pembayaran`).

## 2. Pengguna, Peran & Matriks RBAC (Role-Based Access Control)

Sistem menerapkan pemisahan hak akses ke dalam **3 peran utama** untuk memisahkan akses publik, operasional meja depan (*front-office*), dan pengelolaan strategis (*back-office*). Untuk menjaga alur pemesanan tetap ringkas, **Tamu** melakukan pemesanan tanpa wajib membuat akun (*guest checkout*), sedangkan **Resepsionis** dan **Admin** melakukan autentikasi melalui tabel `pengguna`.

### 2.1 Deskripsi Peran (User Personas)

| Peran | Deskripsi | Hak Akses Utama | 
| ----- | ----- | ----- | 
| **Tamu (Guest)** | Calon pengunjung publik yang memesan kamar secara mandiri melalui antarmuka depan website. | Melihat katalog tipe kamar, mencari ketersediaan kamar berdasarkan tanggal/kapasitas, mengisi data diri, dan mengajukan reservasi baru. | 
| **Resepsionis (Front-Office)** | Staf operasional harian yang melayani tamu *check-in/check-out* dan pemesanan langsung (*walk-in*). | Melihat seluruh daftar reservasi, memproses *check-in* dan *check-out*, membatalkan reservasi sebelum *check-in*, memverifikasi pembayaran, mengelola profil tamu, serta melihat/mengubah status fisik kamar. Tidak memiliki akses ke perubahan tarif kamar maupun laporan keuangan. | 
| **Admin (Owner / Manager)** | Pengelola utama properti yang memegang kendali penuh atas konfigurasi sistem dan keuangan. | Memiliki seluruh hak akses Resepsionis, ditambah pengelolaan penuh (CRUD) data master `tipe_kamar` dan `kamar` (termasuk tarif), penghapusan data master yang tidak terikat transaksi, manajemen akun staf (`pengguna`), serta akses penuh ke laporan pendapatan dan statistik okupansi. | 

### 2.2 Matriks Hak Akses (RBAC Permission Matrix)

| Modul / Fitur | Tamu | Resepsionis | Admin | 
| ----- | ----- | ----- | ----- | 
| **Katalog & Cek Ketersediaan Kamar** | Read | Read | Read | 
| **Buat Reservasi Baru** | Create (Mandiri) | Create (*Walk-in*) | Create | 
| **Lihat Daftar Reservasi** | Read (Konfirmasi sendiri) | Read (Semua) | Read (Semua) | 
| **Proses Check-In & Check-Out** | — | Update | Update | 
| **Batalkan Reservasi (`Dipesan`** $\rightarrow$ **`Dibatalkan`)** | — | Update (Sebelum *Check-In*) | Update / Override | 
| **Catat & Verifikasi Pembayaran (`DP` / `Lunas`)** | — | Create, Update | Create, Update | 
| **Kelola Data Profil Tamu (`tamu`)** | Create (Saat *booking*) | Create, Read, Update | Full CRUD | 
| **Kelola Status Fisik Kamar (`Tersedia` / `Maintenance`)** | — | Read, Update (Status) | Full CRUD | 
| **Kelola Master Kamar & Tarif (`kamar`, `tipe_kamar`)** | — | Read | Full CRUD | 
| **Laporan Pendapatan & Statistik Okupansi** | — | — | Read | 
| **Manajemen Akun Staf (`pengguna`)** | — | — | Full CRUD | 

## 3. Kebutuhan Fungsional (Functional Requirements)

### A. Modul Publik (Sisi Tamu)

1. **Katalog Tipe & Informasi Kamar (`FR-01`)**

   * Menampilkan daftar tipe kamar (*Standard*, *Deluxe*, *Suite*, dll.) menggunakan komponen *Card* dan *Badge* dari **shadcn/ui**, lengkap dengan harga per malam, kapasitas tamu, deskripsi fasilitas, dan jumlah unit yang tersedia.

2. **Pencarian & Filter Ketersediaan (`FR-02`)**

   * Pengguna dapat memfilter kamar kosong berdasarkan rentang tanggal (`tgl_checkin` dan `tgl_checkout`), tipe kamar, atau kapasitas menggunakan komponen *Calendar/DatePicker* dan *Select*.

   * Sistem hanya menampilkan kamar yang berstatus `Tersedia` dan tidak memiliki jadwal reservasi aktif yang bertabrakan pada rentang tanggal tersebut.

3. **Formulir Pemesanan / Reservasi (`FR-03`)**

   * Tamu menginput data diri (`nik`, `nama_lengkap`, `email`, `no_telepon`), memilih nomor kamar yang tersedia, serta menentukan tanggal *check-in* dan *check-out*.

   * Sistem menghitung `total_harga` secara otomatis (`jumlah_malam × harga_per_malam`) dan membuat record pada tabel `tamu` (jika NIK belum terdaftar), `reservasi` (status `Dipesan`), dan tagihan awal di tabel `pembayaran` (status `Belum Lunas`).

### B. Modul Autentikasi & Dashboard Staf (Resepsionis & Admin)

4. **Autentikasi & Otorisasi Berbasis Peran (`FR-04`)**

   * Halaman `/login` bagi Resepsionis dan Admin untuk masuk menggunakan `username` dan `password`.

   * Sistem memverifikasi kredensial terhadap tabel `pengguna`, membuat sesi terenkripsi berisi `id_pengguna` dan `role`, serta membatasi tampilan menu *sidebar* dan akses *endpoint* API sesuai peran.

5. **Manajemen Daftar Reservasi & Pembayaran (`FR-05`)**

   * Dapat diakses oleh **Resepsionis** dan **Admin**.

   * Menampilkan seluruh daftar reservasi dalam komponen *Table* **shadcn/ui** dengan fitur pencarian (berdasarkan nama tamu/nomor kamar) dan filter status (`Dipesan`, `Checked-In`, `Checked-Out`, `Dibatalkan`).

   * Resepsionis/Admin dapat menambahkan catatan pembayaran atau memperbarui status pembayaran (`Belum Lunas`, `DP`, `Lunas`) melalui komponen *Dialog/Modal* beserta metode pembayarannya (`Tunai`, `Transfer Bank`, `QRIS`, `Kartu Kredit`).

6. **Proses Check-In (`FR-06`)**

   * Dapat diakses oleh **Resepsionis** dan **Admin**.

   * Menekan tombol aksi **Check-In** pada reservasi berstatus `Dipesan` (dengan konfirmasi melalui *AlertDialog*).

   * Sistem menjalankan transaksi database: mengubah `status_reservasi` menjadi `Checked-In` dan memperbarui `status_kamar` terkait menjadi `Terisi`.

7. **Proses Check-Out (`FR-07`)**

   * Dapat diakses oleh **Resepsionis** dan **Admin**.

   * Menekan tombol aksi **Check-Out** pada reservasi berstatus `Checked-In`.

   * Sistem memvalidasi bahwa seluruh tagihan reservasi tersebut sudah berstatus `Lunas`. Jika valid, sistem mengubah `status_reservasi` menjadi `Checked-Out` dan mengembalikan `status_kamar` menjadi `Tersedia`.

8. **Pembatalan Reservasi (`FR-08`)**

   * Resepsionis dapat membatalkan reservasi berstatus `Dipesan` menjadi `Dibatalkan`. Admin memiliki hak *override* untuk pembatalan darurat.

### C. Modul Master Data & Konfigurasi (Pemisahan Resepsionis vs. Admin)

 9. **Manajemen Tipe Kamar & Unit Kamar (`FR-09`)**

    * **Resepsionis:** Hanya dapat melihat daftar kamar dan memperbarui `status_kamar` (misal: menandai kamar sebagai `Maintenance` atau kembali `Tersedia`).

    * **Admin:** Memiliki akses penuh (`CREATE`, `READ`, `UPDATE`, `DELETE`) untuk menambah/mengubah tipe kamar, mengubah `harga_per_malam`, serta menambah/menghapus unit nomor kamar.

10. **Manajemen Data Tamu (`FR-10`)**

    * **Resepsionis & Admin:** Dapat melihat daftar tamu, menambah data tamu secara manual (untuk reservasi *walk-in*), dan memperbarui kontak tamu.

    * **Admin:** Dapat menghapus data profil tamu yang tidak memiliki riwayat reservasi.

11. **Manajemen Akun Pengguna / Staf (`FR-11`)**

    * Khusus **Admin**: Menambah, melihat, mengubah peran/kata sandi, dan menghapus akun staf pada tabel `pengguna`.

### D. Modul Ringkasan & Laporan (Khusus Admin)

12. **Dashboard Statistik & Laporan Keuangan (`FR-12`)**

    * Khusus **Admin** (Resepsionis tidak dapat mengakses rute dan API ini).

    * Menampilkan kartu ringkasan (*summary cards* menggunakan komponen *Card* **shadcn/ui**): Total Pendapatan (dari pembayaran berstatus `Lunas`), Jumlah Kamar Tersedia vs. Terisi, dan Total Reservasi Aktif.

    * Menampilkan tabel rekapitulasi pendapatan dan jumlah pemesanan berdasarkan tipe kamar atau rentang bulan.

## 4. Aturan Bisnis & Validasi Database (Business Rules)

Aturan berikut wajib ditegakkan baik di lapisan validasi *form* Next.js maupun *constraint* PostgreSQL:

* **BR-01 (Validasi Rentang Tanggal):** Tanggal *check-out* wajib lebih besar dari tanggal *check-in* (`tgl_checkout > tgl_checkin`, minimal menginap 1 malam).

* **BR-02 (Anti-Bentrok Jadwal):** Satu nomor kamar tidak boleh memiliki dua reservasi aktif (`Dipesan` atau `Checked-In`) dengan rentang tanggal yang saling beririsan:
  

  $$
  \text{Existing\_CheckIn} < \text{New\_CheckOut} \quad \text{AND} \quad \text{Existing\_CheckOut} > \text{New\_CheckIn}
  $$

* **BR-03 (Harga Historis / Snapshot):** Nilai `total_harga` pada tabel `reservasi` dikunci pada saat transaksi dibuat. Perubahan `harga_per_malam` pada tabel `tipe_kamar` oleh Admin di masa depan tidak mengubah nominal tagihan reservasi yang sudah tercatat.

* **BR-04 (Syarat Mutlak Check-Out):** Reservasi tidak dapat diubah ke status `Checked-Out` apabila total pembayaran berstatus `Lunas` belum memenuhi `total_harga` reservasi.

* **BR-05 (Keunikan & Integritas Data):** `nik` dan `email` tamu bersifat unik (`UNIQUE`), `nomor_kamar` dan `username` pengguna bersifat unik, serta harga dan kapasitas tidak boleh bernilai nol atau negatif (`CHECK > 0`). Data master (`tipe_kamar`, `kamar`, `tamu`) yang masih memiliki riwayat reservasi tidak dapat dihapus secara paksa (`ON DELETE RESTRICT`).

* **BR-06 (Pembatasan Otorisasi Peran):** Kolom `role` pada tabel `pengguna` hanya menerima nilai `'resepsionis'` atau `'admin'`. Setiap *endpoint* sensitif (perubahan tarif kamar, penghapusan master data, manajemen pengguna, dan laporan keuangan) wajib menolak permintaan dari selain peran `admin` dengan kode status HTTP `403 Forbidden`.

## 5. Kebutuhan Non-Fungsional (Non-Functional Requirements)

* **Transaksi Atomik (ACID):** Operasi pemesanan baru, *check-in*, dan *check-out* yang melibatkan pembaruan pada lebih dari satu tabel harus dibungkus dalam blok transaksi SQL (`BEGIN ... COMMIT / ROLLBACK`) untuk mencegah inkonsistensi status kamar.

* **Keamanan Autentikasi & RBAC:** Kata sandi staf pada tabel `pengguna` wajib disimpan dalam bentuk *hash* (misalnya `bcrypt`), bukan teks polos (*plain text*). Validasi peran dilakukan di *server-side* pada setiap API Route, bukan hanya menyembunyikan tombol di antarmuka.

* **Konsistensi UI & Umpan Balik Antarmuka (UI Feedback):** Antarmuka dibangun menggunakan komponen standar **shadcn/ui** (*Table*, *Dialog*, *Form*, *Input*, *Select*, *Badge*, *Card*). Setiap aksi pengguna (simpan, ubah, hapus, *check-in*, *check-out*, atau penolakan akses/jadwal bentrok) wajib menampilkan notifikasi pesan **Berhasil** atau **Gagal** yang informatif melalui komponen *Toast / Sonner* **shadcn/ui**.

* **Keamanan Kredensial:** Koneksi database PostgreSQL dikelola sepenuhnya di sisi server (*Backend/API*) menggunakan *environment variables* (`.env`) dan tidak terekspos ke klien maupun repositori kode.

* **Performa Query:** Query pencarian ketersediaan kamar, *JOIN* multi-tabel, dan agregasi laporan harus memiliki waktu eksekusi yang wajar dan terverifikasi melalui pengujian `EXPLAIN ANALYZE`.

## 6. Peta Halaman Next.js & Proteksi Endpoint API (RBAC)

| Rute Halaman (Next.js) | Akses Role | Endpoint API Terkait & Validasi Role Server-Side | Tabel Database | PIC Fitur | 
| ----- | ----- | ----- | ----- | ----- | 
| `/` (Beranda & Katalog) | Publik (Tamu) | `GET /api/tipe-kamar`, `GET /api/kamar/available` (Publik) | `tipe_kamar`, `kamar`, `reservasi` | Anggota 3 & 4 | 
| `/booking` (Form Reservasi) | Publik (Tamu) | `POST /api/reservasi` (Publik & Staf) | `tamu`, `reservasi`, `pembayaran` | Anda & Anggota 4 | 
| `/login` (Masuk Staf) | Resepsionis, Admin | `POST /api/auth/login`, `POST /api/auth/logout` | `pengguna` | Anda & Anggota 4 | 
| `/dashboard/reservasi` | Resepsionis, Admin | `GET /api/reservasi`, `PATCH /api/reservasi/[id]/status`, `POST /api/pembayaran` (`resepsionis`, `admin`) | `reservasi`, `kamar`, `pembayaran` | Anda & Anggota 5 | 
| `/dashboard/kamar` | Resepsionis (Lihat/Status), Admin (Penuh) | `GET /api/kamar` & `PATCH /api/kamar/[id]/status` (`resepsionis`, `admin`); `POST/PUT/DELETE /api/kamar` & `/api/tipe-kamar` (Hanya `admin`) | `kamar`, `tipe_kamar` | Anggota 3 & 4 | 
| `/dashboard/tamu` | Resepsionis (CRUD tanpa Hapus), Admin (Penuh) | `GET/POST/PUT /api/tamu` (`resepsionis`, `admin`); `DELETE /api/tamu/[id]` (Hanya `admin`) | `tamu` | Anggota 3 & 4 | 
| `/dashboard/laporan` | Khusus Admin | `GET /api/laporan/ringkasan` (Hanya `admin`, `403` untuk lainnya) | `reservasi`, `pembayaran`, `kamar` | Anda & Anggota 5 | 
| `/dashboard/pengguna` | Khusus Admin | `GET/POST/PUT/DELETE /api/pengguna` (Hanya `admin`, `403` untuk lainnya) | `pengguna` | Anggota 3 & 4 | 

## 7. Rencana & Skenario Pengujian Basis Data (Database Testing)

Sesuai ketentuan Panduan Proyek Akhir, pengujian basis data wajib dijalankan secara aktual pada PostgreSQL, dicatat hasil aktual serta statusnya (`Pass`/`Fail`), dan didokumentasikan dengan tangkapan layar/bukti *error* ke dalam **BAB V Laporan Akhir** (tidak dipisah ke file tersendiri).

### 7.1 Data Validation Testing

Menguji kesesuaian data dengan tipe data, atribut wajib (`NOT NULL`), keunikan (`UNIQUE`), dan batasan aturan (`CHECK`).

| ID | Skenario Pengujian | Data / Query Uji | Hasil yang Diharapkan (Expected Result) | 
| ----- | ----- | ----- | ----- | 
| **DV-01** | Menambah data tamu dengan seluruh atribut wajib valid | `INSERT INTO tamu (nik, nama_lengkap, email, no_telepon) VALUES ('7371010101990001', 'Budi Santoso', 'budi@email.com', '08123456789');` | Data berhasil disimpan ke tabel `tamu`. | 
| **DV-02** | Mengosongkan kolom wajib (`NOT NULL`) pada tabel `tamu` | `INSERT INTO tamu (nik, nama_lengkap, email, no_telepon) VALUES ('7371010101990002', NULL, 'andi@email.com', '08129999888');` | Ditolak oleh database dengan pesan *error* `null value in column "nama_lengkap" violates not-null constraint`. | 
| **DV-03** | Memasukkan NIK atau email duplikat (`UNIQUE`) | `INSERT INTO tamu (nik, nama_lengkap, email, no_telepon) VALUES ('7371010101990001', 'Budi Kedua', 'budi2@email.com', '08120000111');` | Ditolak oleh database karena melanggar `UNIQUE` constraint pada kolom `nik`. | 
| **DV-04** | Memasukkan nilai negatif pada tarif kamar (`CHECK`) | `INSERT INTO tipe_kamar (nama_tipe, harga_per_malam, kapasitas) VALUES ('Promo', -150000, 2);` | Ditolak oleh database karena melanggar `CHECK (harga_per_malam > 0)`. | 
| **DV-05** | Memasukkan tanggal *check-out* lebih kecil/sama dengan *check-in* (`CHECK`) | `INSERT INTO reservasi (id_tamu, id_kamar, tgl_checkin, tgl_checkout, total_harga) VALUES (1, 1, '2026-12-15', '2026-12-12', 500000);` | Ditolak oleh database karena melanggar `CHECK (tgl_checkout > tgl_checkin)`. | 
| **DV-06** | Memasukkan nilai `role` di luar daftar RBAC yang diizinkan (`CHECK`) | `INSERT INTO pengguna (nama_lengkap, username, password_hash, role) VALUES ('User Uji', 'uji01', 'hashed_pw', 'superadmin');` | Ditolak oleh database karena melanggar `CHECK (role IN ('resepsionis', 'admin'))`. | 

### 7.2 Data Integrity Testing

Menguji relasi *Foreign Key*, keunikan *Primary Key*, serta aturan penghapusan data induk (`ON DELETE`).

| ID | Skenario Pengujian | Data / Query Uji | Hasil yang Diharapkan (Expected Result) | 
| ----- | ----- | ----- | ----- | 
| **DI-01** | Membuat reservasi dengan `id_tamu` yang tidak terdaftar | `INSERT INTO reservasi (id_tamu, id_kamar, tgl_checkin, tgl_checkout, total_harga) VALUES (9999, 1, '2026-12-20', '2026-12-22', 1000000);` | Ditolak oleh *Foreign Key* constraint karena `id_tamu = 9999` tidak ditemukan di tabel `tamu`. | 
| **DI-02** | Membuat reservasi dengan `id_kamar` yang tidak terdaftar | `INSERT INTO reservasi (id_tamu, id_kamar, tgl_checkin, tgl_checkout, total_harga) VALUES (1, 8888, '2026-12-20', '2026-12-22', 1000000);` | Ditolak oleh *Foreign Key* constraint karena `id_kamar = 8888` tidak ditemukan di tabel `kamar`. | 
| **DI-03** | Memasukkan *Primary Key* yang sudah digunakan | `INSERT INTO kamar (id_kamar, id_tipe, nomor_kamar, lantai) VALUES (1, 1, '999', 9);` | Ditolak karena duplikasi *Primary Key* (`id_kamar = 1` sudah ada). | 
| **DI-04** | Menghapus data kamar yang masih memiliki riwayat reservasi | `DELETE FROM kamar WHERE id_kamar = 1;` | Ditolak oleh aturan `ON DELETE RESTRICT` selama data kamar masih direferensikan oleh tabel `reservasi`. | 

### 7.3 Query Testing

Memastikan *query* menampilkan data relasional dan kalkulasi laporan yang akurat.

| ID | Query / Skenario Pengujian | Deskripsi Query | Hasil yang Diharapkan (Expected Result) | 
| ----- | ----- | ----- | ----- | 
| **QT-01** | Menampilkan seluruh daftar kamar beserta tipe dan harganya | `SELECT k.nomor_kamar, t.nama_tipe, t.harga_per_malam, k.status_kamar FROM kamar k JOIN tipe_kamar t ON k.id_tipe = t.id_tipe;` | Seluruh unit kamar tampil lengkap dengan nama tipe dan tarif per malam yang sesuai. | 
| **QT-02** | Menampilkan detail reservasi tamu tertentu (`JOIN` 4 tabel) | `SELECT r.id_reservasi, tm.nama_lengkap, k.nomor_kamar, t.nama_tipe, r.tgl_checkin, r.tgl_checkout, r.status_reservasi FROM reservasi r JOIN tamu tm ON r.id_tamu = tm.id_tamu JOIN kamar k ON r.id_kamar = k.id_kamar JOIN tipe_kamar t ON k.id_tipe = t.id_tipe WHERE tm.id_tamu = 1;` | Hanya menampilkan riwayat reservasi milik `id_tamu = 1` dengan detail kamar yang akurat. | 
| **QT-03** | Menghitung total pendapatan berstatus `Lunas` per tipe kamar (`GROUP BY` & `SUM`) | `SELECT t.nama_tipe, COUNT(r.id_reservasi) AS total_transaksi, COALESCE(SUM(p.jumlah_bayar), 0) AS total_pendapatan FROM tipe_kamar t LEFT JOIN kamar k ON t.id_tipe = k.id_tipe LEFT JOIN reservasi r ON k.id_kamar = r.id_kamar LEFT JOIN pembayaran p ON r.id_reservasi = p.id_reservasi AND p.status_bayar = 'Lunas' GROUP BY t.nama_tipe;` | Menampilkan rekapitulasi jumlah transaksi dan total pemasukan lunas untuk setiap tipe kamar secara akurat. | 
| **QT-04** | Menampilkan kamar yang belum pernah dipesan sama sekali (`LEFT JOIN`) | `SELECT k.id_kamar, k.nomor_kamar FROM kamar k LEFT JOIN reservasi r ON k.id_kamar = r.id_kamar WHERE r.id_reservasi IS NULL;` | Hanya menampilkan unit kamar yang belum memiliki satu pun baris transaksi pada tabel `reservasi`. | 

### 7.4 Basic Query Performance Testing

Mengamati waktu eksekusi dan *execution plan* query pada PostgreSQL menggunakan perintah `EXPLAIN ANALYZE` (dilakukan oleh Lead Backend & Database).

| ID | Jenis Query yang Diuji | Perintah Uji PostgreSQL | Metrik yang Dicatat | 
| ----- | ----- | ----- | ----- | 
| **PF-01** | Pencarian data berdasarkan *Primary Key* | `EXPLAIN ANALYZE SELECT * FROM reservasi WHERE id_reservasi = 1;` | *Planning Time*, *Execution Time* aktual (ms), dan *Index Scan plan*. | 
| **PF-02** | Query `JOIN` multi-tabel (Daftar Reservasi Aktif) | `EXPLAIN ANALYZE SELECT r.id_reservasi, tm.nama_lengkap, k.nomor_kamar, p.status_bayar FROM reservasi r JOIN tamu tm ON r.id_tamu = tm.id_tamu JOIN kamar k ON r.id_kamar = k.id_kamar LEFT JOIN pembayaran p ON r.id_reservasi = p.id_reservasi;` | *Planning Time*, *Execution Time* aktual (ms), dan metode *Join* (*Hash Join / Nested Loop*). | 
| **PF-03** | Query laporan/agregasi pendapatan bulanan | `EXPLAIN ANALYZE SELECT DATE_TRUNC('month', tgl_bayar) AS bulan, SUM(jumlah_bayar) FROM pembayaran WHERE status_bayar = 'Lunas' GROUP BY bulan;` | *Planning Time*, *Execution Time* aktual (ms), dan *Aggregate plan*. | 
