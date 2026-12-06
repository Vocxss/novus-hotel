import { fail, handleError, ok } from "@/lib/api";
import { query } from "@/lib/db";
import { parseStrictInt, validateTamuInput } from "@/lib/validation";

export async function PUT(request, context) {
  try {
    const { id } = await context.params;
    const idTamu = parseStrictInt(id);
    if (!idTamu) return fail("ID tamu tidak valid.");
    const body = await request.json();
    const { nik, nama_lengkap, email, no_telepon } = body;
    const err = validateTamuInput(body);
    if (err) return fail(err);
    const { rows } = await query(
      `UPDATE tamu
       SET nik = $1, nama_lengkap = $2, email = $3, no_telepon = $4
       WHERE id_tamu = $5
       RETURNING *`,
      [
        nik.trim(),
        nama_lengkap.trim(),
        email.trim().toLowerCase(),
        no_telepon.trim(),
        idTamu,
      ],
    );
    if (!rows.length) return fail("Data tamu tidak ditemukan.", 404);
    return ok(rows[0]);
  } catch (err) {
    return handleError(err);
  }
}

export async function DELETE(_request, context) {
  try {
    const { id } = await context.params;
    const idTamu = parseStrictInt(id);
    if (!idTamu) return fail("ID tamu tidak valid.");
    const { rowCount } = await query("DELETE FROM tamu WHERE id_tamu = $1", [
      idTamu,
    ]);
    if (!rowCount) return fail("Data tamu tidak ditemukan.", 404);
    return ok({ deleted: true });
  } catch (err) {
    return handleError(err);
  }
}
