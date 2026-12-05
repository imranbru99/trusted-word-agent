import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { readSession, SESSION_COOKIE } from "@/lib/auth";

export async function middleware(request: NextRequest) {
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const session = token ? await readSession(token) : null;

  if (!session) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.search = "";
    url.searchParams.set("next", request.nextUrl.pathname);
    const response = NextResponse.redirect(url);
    if (token) response.cookies.delete(SESSION_COOKIE);
    return response;
  }

  if (request.nextUrl.pathname.startsWith("/admin") && session.role !== "ADMIN" && session.role !== "STAFF") {
    return NextResponse.redirect(new URL("/forbidden", request.url));
  }

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-pathname", request.nextUrl.pathname);
  return NextResponse.next({ request: { headers: requestHeaders } });
}

export const config = {
  matcher: [
    "/today",
    "/today/:path*",
    "/words",
    "/words/:path*",
    "/cards",
    "/cards/:path*",
    "/week",
    "/week/:path*",
    "/calendar",
    "/calendar/:path*",
    "/kept",
    "/kept/:path*",
    "/refused",
    "/refused/:path*",
    "/export",
    "/export/:path*",
    "/guide",
    "/guide/:path*",
    "/notices",
    "/notices/:path*",
    "/profile",
    "/profile/:path*",
    "/settings",
    "/settings/:path*",
    "/admin",
    "/admin/:path*",
    "/api/words/:path*",
  ],
};
