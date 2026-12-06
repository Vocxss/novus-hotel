import { fail, forbidNonAdminSession, handleError, ok } from "@/lib/api";
import { query } from "@/lib/db";
import { hashPassword } from "@/lib/password";
import { parseStrictInt, validatePenggunaInput } from "@/lib/validation";

export async function PUT(request, context) {
  try {
    const forbidden = await forbidNonAdminSession(request);
    if (forbidden) return forbidden;

    const { id } = await context.params;
    const idPengguna = parseStrictInt(id);
    if (!idPengguna) return fail("ID pengguna tidak valid.");

    const body = await request.json();
    const err = validatePenggunaInput({ ...body, isEdit: true });
    if (err) return fail(err);

    const existing = await query(
      "SELECT id_pengguna, role FROM pengguna WHERE id_pengguna = $1 AND role IN ('pelanggan', 'resepsionis')",
      [idPengguna],
    );
    if (!existing.rows.length) {
      return fail("Akun staf atau tamu tidak ditemukan.", 404);
    }
    if (body.role !== undefined && body.role !== existing.rows[0].role) {
      return fail("Role pengguna tidak dapat diubah.");
    }

    const cleanName = body.nama.trim();
    const cleanEmail = body.email.trim().toLowerCase();
    const hasNewPassword = Boolean(
      body.password && String(body.password).length > 0,
    );

    const { rows } = hasNewPassword
      ? await query(
          `UPDATE pengguna
           SET nama = $1, email = $2, password_hash = $3
           WHERE id_pengguna = $4 AND role IN ('pelanggan', 'resepsionis')
           RETURNING id_pengguna, nama, email, role, dibuat_pada`,
          [cleanName, cleanEmail, hashPassword(body.password), idPengguna],
        )
      : await query(
          `UPDATE pengguna
           SET nama = $1, email = $2
           WHERE id_pengguna = $3 AND role IN ('pelanggan', 'resepsionis')
           RETURNING id_pengguna, nama, email, role, dibuat_pada`,
          [cleanName, cleanEmail, idPengguna],
        );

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
    const idPengguna = parseStrictInt(id);
    if (!idPengguna) return fail("ID pengguna tidak valid.");

    const { rowCount } = await query(
      "DELETE FROM pengguna WHERE id_pengguna = $1 AND role IN ('pelanggan', 'resepsionis')",
      [idPengguna],
    );
    if (!rowCount) return fail("Akun staf atau tamu tidak ditemukan.", 404);
    return ok({ deleted: true });
  } catch (err) {
    return handleError(err);
  }
}
