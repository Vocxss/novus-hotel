import { NextResponse } from "next/server";
import { ROLES, SESSION_COOKIE, verifySession } from "@/lib/auth";
import { parsePgError } from "@/lib/db";

export function ok(data, status = 200) {
  return NextResponse.json(data, { status });
}

export function fail(message, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

export function handleError(err) {
  const { status, message } = parsePgError(err);
  return fail(message, status);
}

export function httpError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

export async function forbidNonAdminSession(request) {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const user = await verifySession(token);
  if (user && user.role !== ROLES.ADMIN) {
    return fail("Hanya admin yang diperbolehkan mengubah data kamar.", 403);
  }
  return null;
}
