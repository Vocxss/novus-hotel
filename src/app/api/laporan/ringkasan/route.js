import { handleError, ok } from "@/lib/api";
import { query } from "@/lib/db";

export async function GET() {
  try {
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

    return ok({
      ringkasan: summaryRes.rows[0],
      per_tipe: byTypeRes.rows,
      per_bulan: byMonthRes.rows,
    });
  } catch (err) {
    return handleError(err);
  }
}
