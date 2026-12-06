import { fail, handleError, ok } from "@/lib/api";
import { query } from "@/lib/db";
import { validateTamuInput } from "@/lib/validation";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q")?.trim();
    const params = [];
    let where = "";
    if (q) {
      params.push(`%${q}%`);
      where = `WHERE t.nama_lengkap ILIKE $1 OR t.nik ILIKE $1 OR t.email ILIKE $1`;
    }
    const { rows } = await query(
      `SELECT t.*, COUNT(r.id_reservasi)::int AS total_reservasi
       FROM tamu t
       LEFT JOIN reservasi r ON t.id_tamu = r.id_tamu
       ${where}
       GROUP BY t.id_tamu
       ORDER BY t.id_tamu DESC`,
      params,
    );
    return ok(rows);
  } catch (err) {
    return handleError(err);
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const { nik, nama_lengkap, email, no_telepon } = body;
    const err = validateTamuInput(body);
    if (err) return fail(err);
    const { rows } = await query(
      `INSERT INTO tamu (nik, nama_lengkap, email, no_telepon)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [
        nik.trim(),
        nama_lengkap.trim(),
        email.trim().toLowerCase(),
        no_telepon.trim(),
      ],
    );
    return ok(rows[0], 201);
  } catch (err) {
    return handleError(err);
  }
}
