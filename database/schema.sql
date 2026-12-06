CREATE TABLE IF NOT EXISTS tipe_kamar (
  id_tipe SERIAL PRIMARY KEY,
  nama_tipe VARCHAR(100) NOT NULL UNIQUE,
  harga_per_malam NUMERIC(12, 2) NOT NULL CHECK (harga_per_malam > 0),
  kapasitas INT NOT NULL CHECK (kapasitas > 0),
  fasilitas TEXT NOT NULL DEFAULT '',
  deskripsi TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS kamar (
  id_kamar SERIAL PRIMARY KEY,
  id_tipe INT NOT NULL REFERENCES tipe_kamar(id_tipe) ON DELETE RESTRICT,
  nomor_kamar VARCHAR(20) NOT NULL UNIQUE,
  lantai INT NOT NULL CHECK (lantai > 0),
  status_kamar VARCHAR(20) NOT NULL DEFAULT 'Tersedia'
    CHECK (status_kamar IN ('Tersedia', 'Terisi', 'Maintenance'))
);

CREATE TABLE IF NOT EXISTS tamu (
  id_tamu SERIAL PRIMARY KEY,
  nik VARCHAR(20) NOT NULL UNIQUE,
  nama_lengkap VARCHAR(150) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  no_telepon VARCHAR(30) NOT NULL
);

CREATE TABLE IF NOT EXISTS reservasi (
  id_reservasi SERIAL PRIMARY KEY,
  id_tamu INT NOT NULL REFERENCES tamu(id_tamu) ON DELETE RESTRICT,
  id_kamar INT NOT NULL REFERENCES kamar(id_kamar) ON DELETE RESTRICT,
  tgl_checkin DATE NOT NULL,
  tgl_checkout DATE NOT NULL,
  total_harga NUMERIC(12, 2) NOT NULL CHECK (total_harga > 0),
  status_reservasi VARCHAR(20) NOT NULL DEFAULT 'Dipesan'
    CHECK (status_reservasi IN ('Dipesan', 'Checked-In', 'Checked-Out', 'Dibatalkan')),
  dibuat_pada TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (tgl_checkout > tgl_checkin)
);

CREATE TABLE IF NOT EXISTS pembayaran (
  id_pembayaran SERIAL PRIMARY KEY,
  id_reservasi INT NOT NULL REFERENCES reservasi(id_reservasi) ON DELETE RESTRICT,
  jumlah_bayar NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (jumlah_bayar >= 0),
  metode_bayar VARCHAR(30) NOT NULL DEFAULT 'Tunai'
    CHECK (metode_bayar IN ('Tunai', 'Transfer Bank', 'QRIS', 'Kartu Kredit')),
  status_bayar VARCHAR(20) NOT NULL DEFAULT 'Tidak Lunas'
    CHECK (status_bayar IN ('Tidak Lunas', 'Lunas')),
  tgl_bayar TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_kamar_tipe_status
  ON kamar (id_tipe, status_kamar);

CREATE INDEX IF NOT EXISTS idx_reservasi_kamar_jadwal
  ON reservasi (id_kamar, tgl_checkin, tgl_checkout, status_reservasi);

CREATE INDEX IF NOT EXISTS idx_pembayaran_reservasi_status
  ON pembayaran (id_reservasi, status_bayar);

CREATE TABLE IF NOT EXISTS pengguna (
  id_pengguna SERIAL PRIMARY KEY,
  nama VARCHAR(150) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role VARCHAR(20) NOT NULL CHECK (role IN ('pelanggan', 'resepsionis', 'admin')),
  dibuat_pada TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
