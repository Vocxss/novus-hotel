INSERT INTO tipe_kamar (nama_tipe, harga_per_malam, kapasitas, fasilitas, deskripsi)
VALUES
  ('Standard', 450000, 2, 'AC, Wi-Fi, TV 32", Shower Air Hangat, Meja Kerja', 'Kamar ringkas dan tenang dengan pencahayaan alami untuk perjalanan bisnis maupun singgah.'),
  ('Deluxe', 750000, 2, 'AC, Wi-Fi, Smart TV 43", Balkon, Mini Bar, Sarapan 2 Orang', 'Ruang lebih lega dengan balkon menghadap taman dalam dan sentuhan interior kayu hangat.'),
  ('Family Suite', 1350000, 4, 'AC, Wi-Fi, Smart TV 50", Ruang Tamu, Bathtub, Pantry, Sarapan 4 Orang', 'Suite keluarga dengan ruang duduk terpisah dan kenyamanan maksimal untuk menginap beberapa malam.')
ON CONFLICT (nama_tipe) DO NOTHING;

INSERT INTO kamar (id_tipe, nomor_kamar, lantai, status_kamar)
VALUES
  ((SELECT id_tipe FROM tipe_kamar WHERE nama_tipe = 'Standard'), '101', 1, 'Tersedia'),
  ((SELECT id_tipe FROM tipe_kamar WHERE nama_tipe = 'Standard'), '102', 1, 'Tersedia'),
  ((SELECT id_tipe FROM tipe_kamar WHERE nama_tipe = 'Standard'), '103', 1, 'Maintenance'),
  ((SELECT id_tipe FROM tipe_kamar WHERE nama_tipe = 'Deluxe'), '201', 2, 'Tersedia'),
  ((SELECT id_tipe FROM tipe_kamar WHERE nama_tipe = 'Deluxe'), '202', 2, 'Terisi'),
  ((SELECT id_tipe FROM tipe_kamar WHERE nama_tipe = 'Deluxe'), '203', 2, 'Tersedia'),
  ((SELECT id_tipe FROM tipe_kamar WHERE nama_tipe = 'Family Suite'), '301', 3, 'Tersedia'),
  ((SELECT id_tipe FROM tipe_kamar WHERE nama_tipe = 'Family Suite'), '302', 3, 'Tersedia')
ON CONFLICT (nomor_kamar) DO NOTHING;

INSERT INTO tamu (nik, nama_lengkap, email, no_telepon)
VALUES
  ('3174011205950001', 'Raka Pratama', 'raka.pratama@example.com', '081288990011'),
  ('3273012408920002', 'Nadia Kusuma', 'nadia.kusuma@example.com', '081377665544')
ON CONFLICT (nik) DO NOTHING;

INSERT INTO reservasi (id_tamu, id_kamar, tgl_checkin, tgl_checkout, total_harga, status_reservasi)
SELECT
  (SELECT id_tamu FROM tamu WHERE nik = '3174011205950001'),
  (SELECT id_kamar FROM kamar WHERE nomor_kamar = '202'),
  CURRENT_DATE,
  CURRENT_DATE + 2,
  1500000,
  'Checked-In'
WHERE NOT EXISTS (SELECT 1 FROM reservasi);

INSERT INTO pembayaran (id_reservasi, jumlah_bayar, metode_bayar, status_bayar)
SELECT r.id_reservasi, 1500000, 'QRIS', 'Lunas'
FROM reservasi r
WHERE NOT EXISTS (SELECT 1 FROM pembayaran);
