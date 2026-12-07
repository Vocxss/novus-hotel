import { NextResponse } from "next/server";
import {
  canAccess,
  defaultHomeForRole,
  SESSION_COOKIE,
  verifySession,
} from "@/lib/auth";

export async function proxy(request) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const user = await verifySession(token);

  if (pathname === "/login" || pathname === "/register") {
    if (user) {
      return NextResponse.redirect(
        new URL(defaultHomeForRole(user.role), request.url),
      );
    }
    return NextResponse.next();
  }

  if (!user) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (!canAccess(user.role, pathname)) {
    return NextResponse.redirect(new URL("/unauthorized", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/booking/:path*", "/admin/:path*", "/login", "/register"],
};
