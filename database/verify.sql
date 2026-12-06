-- QT-01
SELECT k.nomor_kamar, t.nama_tipe, t.harga_per_malam, k.status_kamar
FROM kamar k
JOIN tipe_kamar t ON k.id_tipe = t.id_tipe;

-- QT-02
SELECT r.id_reservasi, tm.nama_lengkap, k.nomor_kamar, t.nama_tipe, r.tgl_checkin, r.tgl_checkout, r.status_reservasi
FROM reservasi r
JOIN tamu tm ON r.id_tamu = tm.id_tamu
JOIN kamar k ON r.id_kamar = k.id_kamar
JOIN tipe_kamar t ON k.id_tipe = t.id_tipe
WHERE tm.id_tamu = 1;

-- QT-03
SELECT t.nama_tipe,
       COUNT(r.id_reservasi) AS total_transaksi,
       COALESCE(SUM(p.jumlah_bayar), 0) AS total_pendapatan
FROM tipe_kamar t
LEFT JOIN kamar k ON t.id_tipe = k.id_tipe
LEFT JOIN reservasi r ON k.id_kamar = r.id_kamar
LEFT JOIN pembayaran p ON r.id_reservasi = p.id_reservasi AND p.status_bayar = 'Lunas'
GROUP BY t.nama_tipe;

-- QT-04
SELECT k.id_kamar, k.nomor_kamar
FROM kamar k
LEFT JOIN reservasi r ON k.id_kamar = r.id_kamar
WHERE r.id_reservasi IS NULL;

-- PF-01
EXPLAIN ANALYZE SELECT * FROM reservasi WHERE id_reservasi = 1;

-- PF-02
EXPLAIN ANALYZE
SELECT r.id_reservasi, tm.nama_lengkap, k.nomor_kamar, p.status_bayar
FROM reservasi r
JOIN tamu tm ON r.id_tamu = tm.id_tamu
JOIN kamar k ON r.id_kamar = k.id_kamar
LEFT JOIN pembayaran p ON r.id_reservasi = p.id_reservasi;

-- PF-03
EXPLAIN ANALYZE
SELECT DATE_TRUNC('month', tgl_bayar) AS bulan, SUM(jumlah_bayar)
FROM pembayaran
WHERE status_bayar = 'Lunas'
GROUP BY bulan;
