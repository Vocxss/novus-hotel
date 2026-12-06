import { fail, forbidNonAdminSession, handleError, ok } from "@/lib/api";
import { query } from "@/lib/db";
import { parseStrictInt, validateTipeKamarInput } from "@/lib/validation";

export async function GET() {
  try {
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
    const {
      nama_tipe,
      harga_per_malam,
      kapasitas,
      fasilitas = "",
      deskripsi = "",
    } = body;
    const err = validateTipeKamarInput(body);
    if (err) return fail(err);
    const { rows } = await query(
      `INSERT INTO tipe_kamar (nama_tipe, harga_per_malam, kapasitas, fasilitas, deskripsi)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [
        nama_tipe.trim(),
        parseStrictInt(harga_per_malam),
        parseStrictInt(kapasitas),
        String(fasilitas).trim(),
        String(deskripsi).trim(),
      ],
    );
    return ok(rows[0], 201);
  } catch (err) {
    return handleError(err);
  }
}
