<div align="center">

# Novus Hotel — Sistem Reservasi & Operasional Hotel (Single-Property)

Aplikasi web terintegrasi berbasis **Next.js 16 (Full JavaScript)** dan **PostgreSQL** untuk mengelola pemesanan kamar oleh tamu, validasi ketersediaan jadwal anti-bentrok, operasional harian front desk (*check-in / check-out*), pencatatan pembayaran, manajemen pengguna berbasis peran (RBAC), serta laporan ringkasan & ekspor Excel.

</div>

---

## Daftar Isi

1. [Deskripsi Singkat & Masalah yang Diangkat](#1-deskripsi-singkat--masalah-yang-diangkat)
2. [Fitur Utama & Flowchart Sistem](#2-fitur-utama--flowchart-sistem)
3. [Peran Pengguna & Matriks RBAC](#3-peran-pengguna--matriks-rbac)
4. [Arsitektur Kode & Keamanan](#4-arsitektur-kode--keamanan)
5. [Skema Database PostgreSQL](#5-skema-database-postgresql)
6. [Struktur Folder Proyek](#6-struktur-folder-proyek)
7. [Struktur Endpoint API](#7-struktur-endpoint-api)
8. [Panduan Instalasi & Penggunaan](#8-panduan-instalasi--penggunaan)

---

## 1. Deskripsi Singkat & Masalah yang Diangkat

**Novus Hotel** dirancang khusus untuk operasional **1 properti hotel/homestay (*single-property*)** dengan aturan **1 transaksi reservasi untuk 1 unit kamar**.

### Masalah yang Diangkat
- **Bentrok Jadwal Pemesanan (*Double Booking*):** Pencatatan manual atau query tanpa penguncian baris sering menyebabkan satu unit kamar dipesan oleh dua tamu pada rentang tanggal yang beririsan.
- **Inkonsistensi Status Kamar & Pembayaran:** Perubahan status reservasi (`Dipesan` → `Checked-In` → `Checked-Out`) sering tidak sinkron dengan status fisik kamar (`Tersedia` / `Terisi`) maupun status pelunasan tagihan.
- **Perubahan Tarif Historis:** Perubahan tarif kamar di masa depan berisiko mengubah nominal tagihan reservasi yang sudah tercatat sebelumnya.
- **Pemisahan Hak Akses Operasional:** Staf front desk, admin pengelola master data, dan tamu memerlukan batas akses yang jelas agar data kamar, tarif, akun pengguna, dan laporan keuangan tetap terkendali.

---

## 2. Fitur Utama & Flowchart Sistem

### Fitur-Fitur Sistem
- **Modul Publik (Sisi Tamu / Pelanggan):**
  - **Katalog Tipe & Unit Kamar (`/`):** Menampilkan tipe kamar (*Standard*, *Deluxe*, *Family Suite*), fasilitas, tarif per malam, dan jumlah unit siap pakai.
  - **Pencarian Ketersediaan Anti-Bentrok (`/`):** Filter unit kamar berdasarkan `tgl_checkin`, `tgl_checkout`, tipe kamar, dan kapasitas minimum tamu.
  - **Formulir Reservasi (`/booking`):** Input identitas tamu (`nik` 16 digit, nama tanpa angka, email, no. telepon), kalkulasi otomatis `jumlah_malam × harga_per_malam`, serta transaksi SQL atomik yang membuat/memakai record `tamu`, mengunci `total_harga`, membuat `reservasi` (`Dipesan`), dan tagihan awal `pembayaran` (`Tidak Lunas`).
- **Modul Operasional Staf & Admin (`/admin/*`):**
  - **Dashboard Ringkasan & Laporan (`/admin`):** Kartu KPI pendapatan Lunas, kamar tersedia/terisi, reservasi aktif, rekap pendapatan per tipe kamar & per bulan, serta tombol **Unduh Excel** (khusus `admin`) berisi 6 sheet (*Ringkasan Keuangan*, *Transaksi & Keuangan*, *Master Tipe Kamar*, *Master Kamar*, *Master Tamu*, *Master Pengguna*).
  - **Manajemen Reservasi & Pembayaran (`/admin/reservasi`):** Pencarian nama/kamar, filter status tab, paginasi tabel, konfirmasi *Check-In*, *Check-Out* (wajib sudah `Lunas`), pembatalan, serta pencatatan pembayaran (`Lunas` / `Tidak Lunas`) dengan nominal terkunci sesuai total tagihan dan transisi otomatis ke `Checked-In`. Setelah berstatus `Lunas`, status pembayaran terkunci dan tidak dapat diubah lagi.
  - **Master Tipe Kamar & Unit Kamar (`/admin/kamar`):** CRUD penuh untuk `admin` (termasuk status `Maintenance`), dan mode **Lihat Saja (*read-only*)** untuk `resepsionis`.
  - **Manajemen Data Tamu (`/admin/tamu`):** Daftar tamu, pendaftaran tamu *walk-in*, pembaruan kontak, pencarian, dan paginasi.
  - **Kelola Pengguna (`/admin/pengguna`):** Khusus `admin` untuk menambah, mengedit, dan menghapus akun **Staf (`resepsionis`)** dan **Tamu (`pelanggan`)** dengan `role` terkunci saat pengeditan.

### Flowchart Alur Sistem

![Flowchart Sistem Novus Hotel](public/images/flowchart-sistem.svg)

---

## 3. Peran Pengguna & Matriks RBAC

Sistem menerapkan **Role-Based Access Control (RBAC)** dengan **3 peran** yang ditegakkan oleh middleware (`src/proxy.js`), rendering bersyarat di UI (`Navbar` & `AdminShell`), serta guard khusus pada rute mutasi sensitif.

| Rute / Fitur | `pelanggan` | `resepsionis` (Staf) | `admin` |
|---|:---:|:---:|:---:|
| `/` (Beranda & Katalog) | Ya | Ya (tanpa tombol pesan) | Ya (tanpa tombol pesan) |
| `/booking` (Buat Reservasi) | Ya | Tidak (`/unauthorized`) | Tidak (`/unauthorized`) |
| `/admin` (Ringkasan & Laporan) | Tidak | Ya (tanpa Unduh Excel) | Ya (+ Unduh Excel) |
| `/admin/reservasi` (Operasional & Bayar) | Tidak | Ya | Ya |
| `/admin/kamar` (Master Kamar & Tipe) | Tidak | Lihat Saja (*Read-Only*) | Ya (CRUD Penuh) |
| `/admin/tamu` (Data Tamu) | Tidak | Ya | Ya |
| `/admin/pengguna` (Kelola Akun Staf & Tamu) | Tidak | Tidak (`/unauthorized`) | Ya |

---

## 4. Arsitektur Kode & Keamanan

### Arsitektur Aplikasi & Streaming SSR
- **Full JavaScript (Next.js 16 App Router):** Seluruh halaman, komponen UI, utilitas, dan Route Handlers ditulis dalam JavaScript (`.js`/`.jsx`) tanpa TypeScript.
- **Server-Side Fetching dengan `<Suspense>`:** Setiap halaman dinamis (`export const dynamic = "force-dynamic"`) memuat session (`getServerSession`) dan data awal langsung dari PostgreSQL melalui `src/lib/server-data.js` di dalam batas `<Suspense fallback={...}>` sebelum komponen klien dihidrasi, sehingga bebas *flash* status login kosong maupun tabel kosong.

### Keamanan Autentikasi, HTTP Request, & Database
- **Autentikasi Cookie HMAC-SHA256:** Session (`novus_session`) ditandatangani menggunakan Web Crypto API (`crypto.subtle` HMAC-SHA256) dengan atribut `httpOnly: true` dan `sameSite: "lax"`.
- **Hashing Kata Sandi:** Password pengguna disimpan di tabel `pengguna` dalam bentuk hash `salt:hash` menggunakan `node:crypto` `scryptSync` (key length 64) dan diverifikasi memakai `timingSafeEqual` di `src/lib/password.js`.
- **Frontend Proxy Middleware (`src/proxy.js`):** Konvensi Next.js 16 `proxy.js` hanya memproteksi rute frontend (`/booking/:path*`, `/admin/:path*`, `/login`) tanpa membebani endpoint `/api/*`.
- **Perlindungan Mutasi & Validasi Ketat (`src/lib/validation.js`):**
  - Validasi ganda (client-side sanitizer + server-side validator) menolak karakter non-angka pada seluruh kolom numerik (`onlyDigits` & `parseStrictInt`), menolak angka pada kolom nama (`stripDigits`), memvalidasi NIK 16 digit, no. telepon 9–15 digit, rentang tanggal `tgl_checkout > tgl_checkin`, dan nominal pembayaran terkunci.
  - Guard `forbidNonAdminSession` pada endpoint master kamar (`/api/kamar*`, `/api/tipe-kamar*`) dan `/api/pengguna*`, validasi `role === 'pelanggan'` pada `POST /api/reservasi`, serta verifikasi admin pada `GET /api/laporan/export`.
- **Keamanan & Transaksi Database (`src/lib/db.js`):**
  - Kredensial PostgreSQL disimpan hanya di sisi server (`.env` / `process.env.DATABASE_URL`).
  - Seluruh query menggunakan *parameterized queries* (`$1, $2, ...`) untuk mencegah SQL Injection.
  - Operasi multi-tabel (`POST /api/reservasi`, `PATCH /api/reservasi/[id]/status`, `POST /api/pembayaran`) dibungkus transaksi atomik `BEGIN ... COMMIT / ROLLBACK` dengan `SELECT ... FOR UPDATE` untuk mencegah *race condition* jadwal bentrok.

---

## 5. Skema Database PostgreSQL

Database menggunakan **PostgreSQL** dengan 5 tabel operasional terstandarisasi **3NF** ditambah 1 tabel akun pengguna:
![alt text](image.png)

```

### Constraint & Index Utama (`database/schema.sql`)
- **Integritas Referensial (`ON DELETE RESTRICT`):** Mencegah penghapusan `tipe_kamar`, `kamar`, `tamu`, atau `reservasi` yang masih memiliki data turunan.
- **Anti-Bentrok Jadwal (`BR-02`):** `r.tgl_checkin < new_checkout AND r.tgl_checkout > new_checkin` untuk status `Dipesan` atau `Checked-In`.
- **Index Performa:** `idx_kamar_tipe_status`, `idx_reservasi_kamar_jadwal`, dan `idx_pembayaran_reservasi_status`.
```


## 6. Struktur Folder Proyek

```text
novus-hotel/
├── database/
│   ├── schema.sql                  # Skema tabel PostgreSQL, constraint, & index
│   ├── seed.sql                    # Data awal kamar, tipe, tamu, & contoh reservasi
│   └── verify.sql                  # Query uji validasi, JOIN, agregasi, & EXPLAIN ANALYZE
├── public/images/                  # Banner logo, flowchart sistem, & foto kamar hotel
├── scripts/
│   ├── verify-db.mjs               # Uji skema, migrasi constraint, DV/DI/QT/PF
│   ├── verify-rbac.mjs             # Uji matriks RBAC & verifikasi token HMAC
│   ├── verify-validation.mjs       # Uji sanitizer angka/nama & validasi payload
│   └── verify-excel.mjs            # Uji generator workbook Excel 6 sheet
├── src/
│   ├── proxy.js                    # Next.js 16 frontend middleware (RBAC & redirect)
│   ├── lib/
│   │   ├── api.js                  # Helper response JSON, parsePgError, & admin guard
│   │   ├── auth.js                 # Definisi role, aturan akses RBAC, & HMAC session
│   │   ├── db.js                   # Pool pg, query(), withTransaction(), & parsePgError()
│   │   ├── excel-report.js         # Builder workbook ExcelJS (keuangan & master data)
│   │   ├── password.js             # Hashing & verifikasi password (scryptSync)
│   │   ├── server-data.js          # Fetcher SSR untuk session & data PostgreSQL
│   │   ├── utils.js                # cn(), formatRupiah(), hitungMalam(), formatTanggal()
│   │   └── validation.js           # Sanitizer & validator input klien/server
│   ├── components/
│   │   ├── ui/                     # Komponen UI (button, card, badge, dialog, table, pagination, dll.)
│   │   ├── pages/                  # Client components untuk tiap halaman (home, booking, login, admin/*)
│   │   ├── admin-shell.jsx         # Layout admin/staf, sidebar RBAC, & breadcrumb
│   │   ├── footer.jsx              # Footer halaman publik
│   │   ├── navbar.jsx              # Navigasi publik & menu profil pengguna
│   │   ├── navbar-server.jsx       # Server wrapper untuk fetch session navbar
│   │   └── page-skeletons.jsx      # Fallback skeleton untuk boundary <Suspense>
│   └── app/
│       ├── globals.css             # Token tema Tailwind v4 (Warm Cream, Obsidian, Ember)
│       ├── layout.js               # Root layout, DM_Sans & JetBrains_Mono, Sonner Toaster
│       ├── loading.js              # Route loading publik
│       ├── page.js                 # Halaman Beranda & Katalog (/)
│       ├── booking/page.js         # Halaman Formulir Reservasi (/booking)
│       ├── login/page.js           # Halaman Masuk (/login)
│       ├── unauthorized/page.js    # Halaman Akses Ditolak 403 (/unauthorized)
│       ├── admin/                  # Halaman /admin, /admin/reservasi, /admin/kamar, /admin/tamu, /admin/pengguna
│       └── api/                    # Route Handlers REST API (Next.js App Router)
├── biome.json                      # Konfigurasi formatter & linter Biome
├── components.json                 # Konfigurasi shadcn/ui (tsx: false)
└── package.json                    # Dependensi & skrip npm/bun
```

---

## 7. Struktur Endpoint API

### Autentikasi & Manajemen Pengguna
| Method & Endpoint | Fungsi | Akses / Catatan |
|---|---|---|
| `POST /api/auth/login` | Verifikasi email & sandi terhadap tabel `pengguna`, set cookie `novus_session` | Publik (otomatis seed 3 akun demo jika tabel kosong) |
| `POST /api/auth/logout` | Menghapus cookie `novus_session` | Publik |
| `GET /api/auth/me` | Mengembalikan payload user dari cookie session aktif | Publik |
| `GET /api/pengguna` | Daftar akun `resepsionis` & `pelanggan` (mendukung `?q=` & `?role=`) | Admin (`forbidNonAdminSession`) |
| `POST /api/pengguna` | Membuat akun baru khusus `resepsionis` atau `pelanggan` | Admin |
| `PUT /api/pengguna/[id]` | Edit nama, email, & sandi opsional (`role` terkunci) | Admin |
| `DELETE /api/pengguna/[id]` | Menghapus akun `resepsionis` atau `pelanggan` | Admin |

### Master Data Kamar, Ketersediaan, & Tamu
| Method & Endpoint | Fungsi | Akses / Catatan |
|---|---|---|
| `GET /api/tipe-kamar` | Daftar tipe kamar beserta jumlah unit tersedia & total unit | Publik / Operasional |
| `POST /api/tipe-kamar` | Menambah tipe kamar baru (`harga_per_malam > 0`, `kapasitas > 0`) | Admin (`forbidNonAdminSession`) |
| `PUT /api/tipe-kamar/[id]` | Memperbarui data tipe kamar | Admin |
| `DELETE /api/tipe-kamar/[id]` | Menghapus tipe kamar (`ON DELETE RESTRICT`) | Admin |
| `GET /api/kamar` | Daftar seluruh unit kamar beserta tipe & tarifnya | Operasional |
| `POST /api/kamar` | Menambah unit kamar baru (`nomor_kamar` unik) | Admin |
| `PUT /api/kamar/[id]` | Memperbarui data & status unit (`Tersedia`/`Terisi`/`Maintenance`) | Admin |
| `DELETE /api/kamar/[id]` | Menghapus unit kamar (`ON DELETE RESTRICT`) | Admin |
| `GET /api/kamar/available` | Mencari kamar `Tersedia` yang bebas bentrok pada `checkin`–`checkout` | Publik / Pelanggan |
| `GET /api/tamu` | Daftar tamu beserta jumlah riwayat reservasi (`?q=`) | Operasional |
| `POST /api/tamu` | Menambah data tamu *walk-in* (validasi NIK 16 digit & email unik) | Operasional |
| `PUT /api/tamu/[id]` | Memperbarui kontak/identitas tamu | Operasional |
| `DELETE /api/tamu/[id]` | Menghapus data tamu (`ON DELETE RESTRICT`) | Operasional |

### Transaksi Reservasi, Pembayaran, & Laporan
| Method & Endpoint | Fungsi | Akses / Catatan |
|---|---|---|
| `GET /api/reservasi` | Daftar reservasi join tamu, kamar, & status pembayaran (`?status=` & `?q=`) | Operasional |
| `POST /api/reservasi` | Membuat reservasi atomik (`FOR UPDATE`, cek anti-bentrok, kunci harga, tagihan awal `Tidak Lunas`) | Khusus `pelanggan` (menolak sesi `resepsionis`/`admin`) |
| `PATCH /api/reservasi/[id]/status` | Transisi `Checked-In`, `Checked-Out` (wajib `Lunas`), & `Dibatalkan` secara atomik | Operasional |
| `POST /api/pembayaran` | Catat pembayaran (`Lunas` / `Tidak Lunas`, nominal terkunci = `total_harga`, otomatis `Checked-In`, terkunci setelah `Lunas`) | Operasional |
| `GET /api/laporan/ringkasan` | Agregasi KPI pendapatan Lunas, okupansi unit, rekap per tipe & per bulan | Operasional |
| `GET /api/laporan/export` | Mengunduh file `.xlsx` berisi ringkasan keuangan, transaksi, & seluruh master data | Khusus `admin` (`403` untuk non-admin) |

---

## 8. Panduan Instalasi & Penggunaan

### Prasyarat
- **Bun** (`v1.3+`) atau **Node.js** (`v20+`)
- **PostgreSQL** (`v14+`, teruji pada PostgreSQL 18)

### Langkah Instalasi

1. **Instal dependensi proyek:**
   ```bash
   npm install
   ```

2. **Siapkan database PostgreSQL & environment variable:**
   Buat database baru di PostgreSQL (misalnya `novus_hotel`), lalu salin `.env.example` menjadi `.env`:
   ```env
   DATABASE_URL=postgresql://postgres:password_anda@localhost:5432/novus_hotel
   ```

3. **Jalankan server pengembangan:**
   ```bash
   npm run dev
   ```
   Buka [http://localhost:3000](http://localhost:3000) di browser.

### Akun Demo Bawaan
Semua akun demo menggunakan kata sandi **`password123`** (atau klik langsung kartu akun demo di halaman `/login`):

| Peran | Email | Hak Akses |
|---|---|---|
| **Pelanggan** | `pelanggan@novus.id` | Katalog `/` dan formulir pemesanan `/booking` |
| **Resepsionis (Staf)** | `resepsionis@novus.id` | `/admin`, `/admin/reservasi`, `/admin/tamu`, & `/admin/kamar` (*lihat saja*) |
| **Admin** | `admin@novus.id` | Seluruh menu admin termasuk CRUD `/admin/kamar`, `/admin/pengguna`, & Unduh Excel |
