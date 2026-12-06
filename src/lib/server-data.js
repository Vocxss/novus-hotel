import { cookies } from "next/headers";
import { SESSION_COOKIE, verifySession } from "@/lib/auth";
import { query } from "@/lib/db";

export async function getServerSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  return verifySession(token);
}

export async function getTipeKamarList() {
  const { rows } = await query(`
    SELECT
      t.*,
      COUNT(k.id_kamar) FILTER (WHERE k.status_kamar = 'Tersedia')::int AS unit_tersedia,
      COUNT(k.id_kamar)::int AS total_unit
    FROM tipe_kamar t
    LEFT JOIN kamar k ON t.id_tipe = k.id_tipe
    GROUP BY t.id_tipe
    ORDER BY t.harga_per_malam ASC
  `);
  return rows;
}

export async function getKamarList() {
  const { rows } = await query(`
    SELECT k.*, t.nama_tipe, t.harga_per_malam, t.kapasitas, t.fasilitas
    FROM kamar k
    JOIN tipe_kamar t ON k.id_tipe = t.id_tipe
    ORDER BY k.nomor_kamar ASC
  `);
  return rows;
}

export async function getAvailableRooms({ checkin, checkout }) {
  const { rows } = await query(
    `SELECT k.*, t.nama_tipe, t.harga_per_malam, t.kapasitas, t.fasilitas, t.deskripsi
     FROM kamar k
     JOIN tipe_kamar t ON k.id_tipe = t.id_tipe
     WHERE k.status_kamar = 'Tersedia'
       AND NOT EXISTS (
         SELECT 1 FROM reservasi r
         WHERE r.id_kamar = k.id_kamar
           AND r.status_reservasi IN ('Dipesan', 'Checked-In')
           AND r.tgl_checkin < $1::date
           AND r.tgl_checkout > $2::date
       )
     ORDER BY t.harga_per_malam ASC, k.nomor_kamar ASC`,
    [checkout, checkin],
  );
  return rows;
}

export async function getReservasiList() {
  const { rows } = await query(`
    SELECT
      r.*,
      tm.nik, tm.nama_lengkap, tm.email, tm.no_telepon,
      k.nomor_kamar, k.lantai, k.status_kamar,
      t.nama_tipe, t.harga_per_malam,
      p.id_pembayaran,
      COALESCE(p.jumlah_bayar, 0) AS jumlah_bayar,
      COALESCE(p.metode_bayar, 'Tunai') AS metode_bayar,
      COALESCE(p.status_bayar, 'Tidak Lunas') AS status_bayar
    FROM reservasi r
    JOIN tamu tm ON r.id_tamu = tm.id_tamu
    JOIN kamar k ON r.id_kamar = k.id_kamar
    JOIN tipe_kamar t ON k.id_tipe = t.id_tipe
    LEFT JOIN LATERAL (
      SELECT id_pembayaran, jumlah_bayar, metode_bayar, status_bayar
      FROM pembayaran
      WHERE id_reservasi = r.id_reservasi
      ORDER BY id_pembayaran DESC
      LIMIT 1
    ) p ON TRUE
    ORDER BY r.dibuat_pada DESC, r.id_reservasi DESC
  `);
  return rows;
}

export async function getTamuList() {
  const { rows } = await query(`
    SELECT t.*, COUNT(r.id_reservasi)::int AS total_reservasi
    FROM tamu t
    LEFT JOIN reservasi r ON t.id_tamu = r.id_tamu
    GROUP BY t.id_tamu
    ORDER BY t.id_tamu DESC
  `);
  return rows;
}

export async function getPenggunaList() {
  const { rows } = await query(`
    SELECT id_pengguna, nama, email, role, dibuat_pada
    FROM pengguna
    WHERE role IN ('pelanggan', 'resepsionis')
    ORDER BY id_pengguna DESC
  `);
  return rows;
}

export async function getLaporanRingkasan() {
  const [summaryRes, byTypeRes, byMonthRes] = await Promise.all([
    query(`
      SELECT
        (SELECT COALESCE(SUM(jumlah_bayar), 0) FROM pembayaran WHERE status_bayar = 'Lunas')::numeric AS total_pendapatan,
        (SELECT COUNT(*)::int FROM kamar WHERE status_kamar = 'Tersedia') AS kamar_tersedia,
        (SELECT COUNT(*)::int FROM kamar WHERE status_kamar = 'Terisi') AS kamar_terisi,
        (SELECT COUNT(*)::int FROM kamar WHERE status_kamar = 'Maintenance') AS kamar_maintenance,
        (SELECT COUNT(*)::int FROM reservasi WHERE status_reservasi IN ('Dipesan', 'Checked-In')) AS reservasi_aktif
    `),
    query(`
      SELECT
        t.nama_tipe,
        COUNT(r.id_reservasi)::int AS total_transaksi,
        COALESCE(SUM(p.jumlah_bayar), 0)::numeric AS total_pendapatan
      FROM tipe_kamar t
      LEFT JOIN kamar k ON t.id_tipe = k.id_tipe
      LEFT JOIN reservasi r ON k.id_kamar = r.id_kamar
      LEFT JOIN pembayaran p ON r.id_reservasi = p.id_reservasi AND p.status_bayar = 'Lunas'
      GROUP BY t.id_tipe, t.nama_tipe
      ORDER BY total_pendapatan DESC
    `),
    query(`
      SELECT
        TO_CHAR(DATE_TRUNC('month', tgl_bayar), 'YYYY-MM') AS bulan,
        COUNT(*)::int AS total_transaksi,
        COALESCE(SUM(jumlah_bayar), 0)::numeric AS total_pendapatan
      FROM pembayaran
      WHERE status_bayar = 'Lunas'
      GROUP BY DATE_TRUNC('month', tgl_bayar)
      ORDER BY bulan DESC
      LIMIT 12
    `),
  ]);

  return {
    ringkasan: summaryRes.rows[0],
    per_tipe: byTypeRes.rows,
    per_bulan: byMonthRes.rows,
  };
}
