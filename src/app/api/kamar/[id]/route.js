import { fail, forbidNonAdminSession, handleError, ok } from "@/lib/api";
import { query } from "@/lib/db";
import { parseStrictInt, validateKamarInput } from "@/lib/validation";

export async function PUT(request, context) {
  try {
    const forbidden = await forbidNonAdminSession(request);
    if (forbidden) return forbidden;
    const { id } = await context.params;
    const idKamar = parseStrictInt(id);
    if (!idKamar) return fail("ID kamar tidak valid.");
    const body = await request.json();
    const { id_tipe, nomor_kamar, lantai, status_kamar } = body;
    const err = validateKamarInput(body);
    if (err) return fail(err);
    const { rows } = await query(
      `UPDATE kamar
       SET id_tipe = $1, nomor_kamar = $2, lantai = $3, status_kamar = $4
       WHERE id_kamar = $5
       RETURNING *`,
      [
        parseStrictInt(id_tipe),
        String(nomor_kamar).trim(),
        parseStrictInt(lantai),
        status_kamar,
        idKamar,
      ],
    );
    if (!rows.length) return fail("Kamar tidak ditemukan.", 404);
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
    const idKamar = parseStrictInt(id);
    if (!idKamar) return fail("ID kamar tidak valid.");
    const { rowCount } = await query("DELETE FROM kamar WHERE id_kamar = $1", [
      idKamar,
    ]);
    if (!rowCount) return fail("Kamar tidak ditemukan.", 404);
    return ok({ deleted: true });
  } catch (err) {
    return handleError(err);
  }
}
