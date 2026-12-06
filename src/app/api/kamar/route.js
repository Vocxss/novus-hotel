import { fail, forbidNonAdminSession, handleError, ok } from "@/lib/api";
import { query } from "@/lib/db";
import { parseStrictInt, validateKamarInput } from "@/lib/validation";

export async function GET() {
  try {
    const { rows } = await query(`
      SELECT k.*, t.nama_tipe, t.harga_per_malam, t.kapasitas, t.fasilitas
      FROM kamar k
      JOIN tipe_kamar t ON k.id_tipe = t.id_tipe
      ORDER BY k.nomor_kamar ASC
    `);
    return ok(rows);
  } catch (err) {
    return handleError(err);
  }
}

export async function POST(request) {
  try {
    const forbidden = await forbidNonAdminSession(request);
    if (forbidden) return forbidden;
    const body = await request.json();
    const { id_tipe, nomor_kamar, lantai, status_kamar = "Tersedia" } = body;
    const err = validateKamarInput({
      id_tipe,
      nomor_kamar,
      lantai,
      status_kamar,
    });
    if (err) return fail(err);
    const { rows } = await query(
      `INSERT INTO kamar (id_tipe, nomor_kamar, lantai, status_kamar)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [
        parseStrictInt(id_tipe),
        String(nomor_kamar).trim(),
        parseStrictInt(lantai),
        status_kamar,
      ],
    );
    return ok(rows[0], 201);
  } catch (err) {
    return handleError(err);
  }
}
