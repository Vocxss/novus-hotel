import { Pool } from "pg";

const globalForPg = globalThis;

function getPool() {
  if (!globalForPg.__novusPgPool) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
      throw new Error(
        "DATABASE_URL belum dikonfigurasi pada environment (.env).",
      );
    }
    globalForPg.__novusPgPool = new Pool({ connectionString });
  }
  return globalForPg.__novusPgPool;
}

export async function query(text, params) {
  return getPool().query(text, params);
}

export async function withTransaction(fn) {
  const client = await getPool().connect();
  try {
    await client.query("BEGIN");
    const result = await fn(client);
    await client.query("COMMIT");
    return result;
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

export function parsePgError(err) {
  if (err?.status && err?.message) {
    return { status: err.status, message: err.message };
  }
  switch (err?.code) {
    case "23505":
      return {
        status: 409,
        message:
          "Data duplikat: nilai unik (NIK, email, nomor kamar, atau nama tipe) sudah terdaftar.",
      };
    case "23503":
    case "23001":
      return {
        status: 409,
        message:
          "Operasi ditolak karena data masih direferensikan oleh transaksi lain.",
      };
    case "23502":
      return { status: 400, message: "Kolom wajib tidak boleh kosong." };
    case "23514":
      return {
        status: 400,
        message: "Data melanggar aturan validasi (CHECK constraint).",
      };
    default:
      return {
        status: 500,
        message: err?.message || "Terjadi kesalahan pada server database.",
      };
  }
}
