import { fail, handleError, httpError, ok } from "@/lib/api";
import { ROLES, SESSION_COOKIE, verifySession } from "@/lib/auth";
import { query, withTransaction } from "@/lib/db";
import { hitungMalam } from "@/lib/utils";
import { parseStrictInt, validateReservasiInput } from "@/lib/validation";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const q = searchParams.get("q")?.trim();

    const params = [];
    const conditions = [];

    if (status && status !== "all") {
      params.push(status);
      conditions.push(`r.status_reservasi = $${params.length}`);
    }
    if (q) {
      params.push(`%${q}%`);
      conditions.push(
        `(tm.nama_lengkap ILIKE $${params.length} OR k.nomor_kamar ILIKE $${params.length})`,
      );
    }

    const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";
    const { rows } = await query(
      `SELECT
        r.*,
        tm.nik, tm.nama_lengkap, tm.email, tm.no_telepon,
        k.nomor_kamar, k.lantai, k.status_kamar,
        t.nama_tipe, t.harga_per_malam,
        p.id_pembayaran,
        COALESCE(p.jumlah_bayar, 0) AS jumlah_bayar,
        COALESCE(p.metode_bayar, 'Tunai') AS metode_bayar,
        COALESCE(p.status_bayar, 'Tidak Lunas') AS status_bayar
      FROM reservasi r
      JOIN tamu tm ON r.id_tamu = tm.id_tamu
      JOIN kamar k ON r.id_kamar = k.id_kamar
      JOIN tipe_kamar t ON k.id_tipe = t.id_tipe
      LEFT JOIN LATERAL (
        SELECT id_pembayaran, jumlah_bayar, metode_bayar, status_bayar
        FROM pembayaran
        WHERE id_reservasi = r.id_reservasi
        ORDER BY id_pembayaran DESC
        LIMIT 1
      ) p ON TRUE
      ${where}
      ORDER BY r.dibuat_pada DESC, r.id_reservasi DESC`,
      params,
    );
    return ok(rows);
  } catch (err) {
    return handleError(err);
  }
}

export async function POST(request) {
  try {
    const token = request.cookies.get(SESSION_COOKIE)?.value;
    const user = await verifySession(token);
    if (user && user.role !== ROLES.PELANGGAN) {
      return fail(
        "Staf dan admin tidak diperbolehkan membuat reservasi kamar.",
        403,
      );
    }

    const body = await request.json();
    const {
      nik,
      nama_lengkap,
      email,
      no_telepon,
      id_kamar,
      tgl_checkin,
      tgl_checkout,
    } = body;

    const err = validateReservasiInput(body);
    if (err) return fail(err);

    const parsedRoomId = parseStrictInt(id_kamar);
    const malam = hitungMalam(tgl_checkin, tgl_checkout);
    if (malam <= 0) {
      return fail(
        "Tanggal check-out harus lebih besar dari tanggal check-in (minimal 1 malam).",
      );
    }

    const result = await withTransaction(async (client) => {
      const roomRes = await client.query(
        `SELECT k.id_kamar, k.status_kamar, t.harga_per_malam
         FROM kamar k
         JOIN tipe_kamar t ON k.id_tipe = t.id_tipe
         WHERE k.id_kamar = $1
         FOR UPDATE OF k`,
        [parsedRoomId],
      );
      if (!roomRes.rows.length) {
        throw httpError(404, "Unit kamar tidak ditemukan.");
      }
      const room = roomRes.rows[0];
      if (room.status_kamar === "Maintenance") {
        throw httpError(409, "Kamar sedang dalam status Maintenance.");
      }

      const conflictRes = await client.query(
        `SELECT 1 FROM reservasi
         WHERE id_kamar = $1
           AND status_reservasi IN ('Dipesan', 'Checked-In')
           AND tgl_checkin < $2::date
           AND tgl_checkout > $3::date
         LIMIT 1`,
        [Number(id_kamar), tgl_checkout, tgl_checkin],
      );
      if (conflictRes.rows.length) {
        throw httpError(
          409,
          "Jadwal bentrok: kamar sudah dipesan pada rentang tanggal tersebut.",
        );
      }

      const existingGuest = await client.query(
        "SELECT id_tamu FROM tamu WHERE nik = $1",
        [nik.trim()],
      );
      let idTamu;
      if (existingGuest.rows.length) {
        idTamu = existingGuest.rows[0].id_tamu;
      } else {
        const guestRes = await client.query(
          `INSERT INTO tamu (nik, nama_lengkap, email, no_telepon)
           VALUES ($1, $2, $3, $4)
           RETURNING id_tamu`,
          [
            nik.trim(),
            nama_lengkap.trim(),
            email.trim().toLowerCase(),
            no_telepon.trim(),
          ],
        );
        idTamu = guestRes.rows[0].id_tamu;
      }

      const totalHarga = malam * Number(room.harga_per_malam);
      const resvRes = await client.query(
        `INSERT INTO reservasi (id_tamu, id_kamar, tgl_checkin, tgl_checkout, total_harga, status_reservasi)
         VALUES ($1, $2, $3::date, $4::date, $5, 'Dipesan')
         RETURNING *`,
        [idTamu, Number(id_kamar), tgl_checkin, tgl_checkout, totalHarga],
      );
      const reservasi = resvRes.rows[0];

      const payRes = await client.query(
        `INSERT INTO pembayaran (id_reservasi, jumlah_bayar, metode_bayar, status_bayar)
         VALUES ($1, 0, 'Tunai', 'Tidak Lunas')
         RETURNING *`,
        [reservasi.id_reservasi],
      );

      return { reservasi, pembayaran: payRes.rows[0] };
    });

    return ok(result, 201);
  } catch (err) {
    return handleError(err);
  }
}
