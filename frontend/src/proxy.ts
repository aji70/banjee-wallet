import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Soft route hints only — auth state lives in Zustand (client persist).
 * Cookie-based middleware can be added once BFF Set-Cookie auth is wired.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === "/admin") {
    return NextResponse.redirect(new URL("/admin/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
