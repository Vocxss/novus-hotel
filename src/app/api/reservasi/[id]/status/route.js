import { fail, handleError, httpError, ok } from "@/lib/api";
import { withTransaction } from "@/lib/db";

const TRANSITIONS = {
  "Checked-In": { from: "Dipesan", roomStatus: "Terisi" },
  "Checked-Out": { from: "Checked-In", roomStatus: "Tersedia" },
  Dibatalkan: { from: "Dipesan", roomStatus: null },
};

export async function PATCH(request, context) {
  try {
    const { id } = await context.params;
    const { status } = await request.json();
    const rule = TRANSITIONS[status];
    if (!rule) {
      return fail("Status tujuan tidak valid.");
    }

    const updated = await withTransaction(async (client) => {
      const resvRes = await client.query(
        "SELECT * FROM reservasi WHERE id_reservasi = $1 FOR UPDATE",
        [Number(id)],
      );
      if (!resvRes.rows.length) {
        throw httpError(404, "Reservasi tidak ditemukan.");
      }
      const resv = resvRes.rows[0];
      if (resv.status_reservasi !== rule.from) {
        throw httpError(
          409,
          `Reservasi berstatus ${resv.status_reservasi} tidak dapat diubah ke ${status}.`,
        );
      }

      if (status === "Checked-Out") {
        const payRes = await client.query(
          `SELECT COALESCE(SUM(jumlah_bayar), 0) AS total_lunas
           FROM pembayaran
           WHERE id_reservasi = $1 AND status_bayar = 'Lunas'`,
          [resv.id_reservasi],
        );
        if (Number(payRes.rows[0].total_lunas) < Number(resv.total_harga)) {
          throw httpError(
            400,
            "Check-Out ditolak: pembayaran reservasi belum berstatus Lunas sesuai total tagihan.",
          );
        }
      }

      const updRes = await client.query(
        "UPDATE reservasi SET status_reservasi = $1 WHERE id_reservasi = $2 RETURNING *",
        [status, resv.id_reservasi],
      );

      if (rule.roomStatus) {
        await client.query(
          "UPDATE kamar SET status_kamar = $1 WHERE id_kamar = $2",
          [rule.roomStatus, resv.id_kamar],
        );
      }

      return updRes.rows[0];
    });

    return ok(updated);
  } catch (err) {
    return handleError(err);
  }
}
