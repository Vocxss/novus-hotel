import { fail, forbidNonAdminSession, handleError, ok } from "@/lib/api";
import { query } from "@/lib/db";
import { parseStrictInt, validateTipeKamarInput } from "@/lib/validation";

export async function PUT(request, context) {
  try {
    const forbidden = await forbidNonAdminSession(request);
    if (forbidden) return forbidden;
    const { id } = await context.params;
    const idTipe = parseStrictInt(id);
    if (!idTipe) return fail("ID tipe kamar tidak valid.");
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
      `UPDATE tipe_kamar
       SET nama_tipe = $1, harga_per_malam = $2, kapasitas = $3, fasilitas = $4, deskripsi = $5
       WHERE id_tipe = $6
       RETURNING *`,
      [
        nama_tipe.trim(),
        parseStrictInt(harga_per_malam),
        parseStrictInt(kapasitas),
        String(fasilitas).trim(),
        String(deskripsi).trim(),
        idTipe,
      ],
    );
    if (!rows.length) return fail("Tipe kamar tidak ditemukan.", 404);
    return ok(rows[0]);
  } catch (err) {
    return handleError(err);
  }
}

export async function DELETE(request, context) {
  try {
    const forbidden = await forbidNonAdminSession(request);
    if (forbidden) return forbidden;
    const { id } = await context.params;
    const idTipe = parseStrictInt(id);
    if (!idTipe) return fail("ID tipe kamar tidak valid.");
    const { rowCount } = await query(
      "DELETE FROM tipe_kamar WHERE id_tipe = $1",
      [idTipe],
    );
    if (!rowCount) return fail("Tipe kamar tidak ditemukan.", 404);
    return ok({ deleted: true });
  } catch (err) {
    return handleError(err);
  }
}
