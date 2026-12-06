import { fail, handleError, httpError, ok } from "@/lib/api";
import { withTransaction } from "@/lib/db";
import { parseStrictInt, validatePembayaranInput } from "@/lib/validation";

export async function POST(request) {
  try {
    const body = await request.json();
    const {
      id_reservasi,
      id_pembayaran,
      jumlah_bayar,
      metode_bayar,
      status_bayar,
    } = body;

    const err = validatePembayaranInput(body);
    if (err) return fail(err);

    const parsedResv = parseStrictInt(id_reservasi);
    const parsedAmt = parseStrictInt(jumlah_bayar);
    const parsedPayId = id_pembayaran ? parseStrictInt(id_pembayaran) : null;

    const result = await withTransaction(async (client) => {
      const resvRes = await client.query(
        `SELECT id_reservasi, id_kamar, total_harga, status_reservasi
         FROM reservasi
         WHERE id_reservasi = $1
         FOR UPDATE`,
        [parsedResv],
      );
      if (!resvRes.rows.length) {
        throw httpError(404, "Reservasi tidak ditemukan.");
      }

      const resv = resvRes.rows[0];
      if (
        resv.status_reservasi === "Checked-Out" ||
        resv.status_reservasi === "Dibatalkan"
      ) {
        throw httpError(
          409,
          `Status pembayaran tidak dapat diubah karena reservasi sudah berstatus ${resv.status_reservasi}.`,
        );
      }

      const paidCheck = await client.query(
        "SELECT 1 FROM pembayaran WHERE id_reservasi = $1 AND status_bayar = 'Lunas' LIMIT 1",
        [parsedResv],
      );
      if (paidCheck.rows.length) {
        throw httpError(
          409,
          "Status pembayaran sudah Lunas dan tidak dapat diubah.",
        );
      }

      const lockedTotal = Math.round(Number(resv.total_harga));
      if (parsedAmt !== lockedTotal) {
        throw httpError(
          400,
          "Nominal pembayaran tidak dapat diubah dan harus sesuai total tagihan reservasi.",
        );
      }

      let pembayaran = null;
      if (parsedPayId) {
        const upd = await client.query(
          `UPDATE pembayaran
           SET jumlah_bayar = $1, metode_bayar = $2, status_bayar = $3, tgl_bayar = NOW()
           WHERE id_pembayaran = $4 AND id_reservasi = $5
           RETURNING *`,
          [lockedTotal, metode_bayar, status_bayar, parsedPayId, parsedResv],
        );
        pembayaran = upd.rows[0] || null;
      }

      if (!pembayaran) {
        const ins = await client.query(
          `INSERT INTO pembayaran (id_reservasi, jumlah_bayar, metode_bayar, status_bayar)
           VALUES ($1, $2, $3, $4)
           RETURNING *`,
          [parsedResv, lockedTotal, metode_bayar, status_bayar],
        );
        pembayaran = ins.rows[0];
      }

      let autoCheckedIn = false;
      if (resv.status_reservasi === "Dipesan") {
        await client.query(
          "UPDATE reservasi SET status_reservasi = 'Checked-In' WHERE id_reservasi = $1",
          [resv.id_reservasi],
        );
        await client.query(
          "UPDATE kamar SET status_kamar = 'Terisi' WHERE id_kamar = $1",
          [resv.id_kamar],
        );
        autoCheckedIn = true;
      }

      return { pembayaran, auto_checked_in: autoCheckedIn };
    });

    return ok(result, 200);
  } catch (err) {
    return handleError(err);
  }
}
