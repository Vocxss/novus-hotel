import { fail, forbidNonAdminSession, handleError, ok } from "@/lib/api";
import { query } from "@/lib/db";
import { hashPassword } from "@/lib/password";
import { validatePenggunaInput } from "@/lib/validation";

export async function GET(request) {
  try {
    const forbidden = await forbidNonAdminSession(request);
    if (forbidden) return forbidden;

    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q")?.trim();
    const role = searchParams.get("role");

    const params = [];
    const conditions = ["role IN ('pelanggan', 'resepsionis')"];

    if (role && role !== "all") {
      if (role !== "pelanggan" && role !== "resepsionis") {
        return fail("Filter role hanya mendukung pelanggan atau resepsionis.");
      }
      params.push(role);
      conditions.push(`role = $${params.length}`);
    }
    if (q) {
      params.push(`%${q}%`);
      conditions.push(
        `(nama ILIKE $${params.length} OR email ILIKE $${params.length})`,
      );
    }

    const { rows } = await query(
      `SELECT id_pengguna, nama, email, role, dibuat_pada
       FROM pengguna
       WHERE ${conditions.join(" AND ")}
       ORDER BY id_pengguna DESC`,
      params,
    );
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
    const err = validatePenggunaInput({ ...body, isEdit: false });
    if (err) return fail(err);

    const { nama, email, password, role } = body;
    const { rows } = await query(
      `INSERT INTO pengguna (nama, email, password_hash, role)
       VALUES ($1, $2, $3, $4)
       RETURNING id_pengguna, nama, email, role, dibuat_pada`,
      [nama.trim(), email.trim().toLowerCase(), hashPassword(password), role],
    );
    return ok(rows[0], 201);
  } catch (err) {
    return handleError(err);
  }
}
