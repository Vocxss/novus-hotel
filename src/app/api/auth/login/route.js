import { NextResponse } from "next/server";
import { DEMO_ACCOUNTS, SESSION_COOKIE, signSession } from "@/lib/auth";
import { query } from "@/lib/db";
import { hashPassword, verifyPassword } from "@/lib/password";

async function ensureSeedUsers() {
  const { rows } = await query("SELECT COUNT(*)::int AS total FROM pengguna");
  if (rows[0]?.total > 0) return;
  for (const acc of DEMO_ACCOUNTS) {
    await query(
      `INSERT INTO pengguna (nama, email, password_hash, role)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (email) DO NOTHING`,
      [acc.name, acc.email, hashPassword(acc.password), acc.role],
    );
  }
}

export async function POST(request) {
  await ensureSeedUsers();
  const { email, password } = await request.json();
  const normalized = String(email || "")
    .trim()
    .toLowerCase();

  const { rows } = await query(
    "SELECT id_pengguna, nama, email, password_hash, role FROM pengguna WHERE email = $1 LIMIT 1",
    [normalized],
  );
  const account = rows[0];

  if (
    !account ||
    !verifyPassword(String(password || ""), account.password_hash)
  ) {
    return NextResponse.json(
      { error: "Email atau kata sandi salah." },
      { status: 401 },
    );
  }

  const user = {
    id: account.id_pengguna,
    email: account.email,
    name: account.nama,
    role: account.role,
  };
  const token = await signSession(user);

  const res = NextResponse.json({ user });
  res.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24,
  });
  return res;
}
