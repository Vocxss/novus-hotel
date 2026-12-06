import { fail, handleError, ok } from "@/lib/api";
import { query } from "@/lib/db";
import { parseStrictInt, validateDateRange } from "@/lib/validation";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const checkin = searchParams.get("checkin");
    const checkout = searchParams.get("checkout");
    const idTipe = searchParams.get("id_tipe");
    const kapasitas = searchParams.get("kapasitas");

    if (checkin || checkout) {
      const dateErr = validateDateRange(checkin, checkout);
      if (dateErr) return fail(dateErr);
    }

    const params = [];
    const conditions = ["k.status_kamar = 'Tersedia'"];

    if (idTipe && idTipe !== "all") {
      const parsedTipe = parseStrictInt(idTipe);
      if (!parsedTipe) return fail("Parameter tipe kamar harus berupa angka.");
      params.push(parsedTipe);
      conditions.push(`k.id_tipe = $${params.length}`);
    }

    if (kapasitas) {
      const parsedKap = parseStrictInt(kapasitas);
      if (!parsedKap || parsedKap < 1)
        return fail("Parameter kapasitas tamu harus berupa angka positif.");
      params.push(parsedKap);
      conditions.push(`t.kapasitas >= $${params.length}`);
    }

    if (checkin && checkout) {
      params.push(checkout, checkin);
      const outIdx = params.length - 1;
      const inIdx = params.length;
      conditions.push(`
        NOT EXISTS (
          SELECT 1 FROM reservasi r
          WHERE r.id_kamar = k.id_kamar
            AND r.status_reservasi IN ('Dipesan', 'Checked-In')
            AND r.tgl_checkin < $${outIdx}::date
            AND r.tgl_checkout > $${inIdx}::date
        )
      `);
    }

    const { rows } = await query(
      `SELECT k.*, t.nama_tipe, t.harga_per_malam, t.kapasitas, t.fasilitas, t.deskripsi
       FROM kamar k
       JOIN tipe_kamar t ON k.id_tipe = t.id_tipe
       WHERE ${conditions.join(" AND ")}
       ORDER BY t.harga_per_malam ASC, k.nomor_kamar ASC`,
      params,
    );

    return ok(rows);
  } catch (err) {
    return handleError(err);
  }
}
