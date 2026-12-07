import { NextResponse } from "next/server";
import { handleError } from "@/lib/api";
import { ROLES, SESSION_COOKIE, signSession } from "@/lib/auth";
import { query } from "@/lib/db";
import { hashPassword } from "@/lib/password";
import { validatePenggunaInput } from "@/lib/validation";

export async function POST(request) {
  try {
    const body = await request.json();
    const { nama, email, password } = body;

    const err = validatePenggunaInput({
      nama,
      email,
      password,
      role: ROLES.PELANGGAN,
      isEdit: false,
    });
    if (err) {
      return NextResponse.json({ error: err }, { status: 400 });
    }

    const cleanName = nama.trim();
    const cleanEmail = email.trim().toLowerCase();

    const { rows } = await query(
      `INSERT INTO pengguna (nama, email, password_hash, role)
       VALUES ($1, $2, $3, $4)
       RETURNING id_pengguna, nama, email, role`,
      [cleanName, cleanEmail, hashPassword(password), ROLES.PELANGGAN],
    );

    const created = rows[0];
    const user = {
      id: created.id_pengguna,
      email: created.email,
      name: created.nama,
      role: created.role,
    };
    const token = await signSession(user);

    const res = NextResponse.json({ user }, { status: 201 });
    res.cookies.set(SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24,
    });
    return res;
  } catch (err) {
    if (err?.code === "23505") {
      return NextResponse.json(
        {
          error:
            "Email sudah terdaftar. Silakan masuk atau gunakan email lain.",
        },
        { status: 409 },
      );
    }
    return handleError(err);
  }
}
