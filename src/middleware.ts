import { NextResponse, type NextRequest } from "next/server";
import { COOKIE, readSession } from "@/lib/jwt";

const PROTECTED = ["/desk", "/admin", "/me", "/api/export"];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(COOKIE)?.value;
  const session = token ? await readSession(token) : null;
  const needsAuth = PROTECTED.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));

  if (needsAuth && !session) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  if (session && (pathname === "/login" || pathname === "/register")) {
    const url = request.nextUrl.clone();
    url.pathname = session.role === "USER" ? "/me" : "/desk";
    url.search = "";
    return NextResponse.redirect(url);
  }

  if (session?.role === "USER" && (pathname.startsWith("/admin") || pathname.startsWith("/desk") || pathname.startsWith("/api/export"))) {
    const url = request.nextUrl.clone();
    url.pathname = "/me";
    url.search = "error=" + encodeURIComponent("The desk and office are for staff.");
    return NextResponse.redirect(url);
  }

  if (session && session.role !== "USER" && pathname.startsWith("/me")) {
    const url = request.nextUrl.clone();
    url.pathname = "/desk";
    url.search = "";
    return NextResponse.redirect(url);
  }

  const headers = new Headers(request.headers);
  headers.set("x-pathname", pathname);
  return NextResponse.next({ request: { headers } });
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|brand/).*)"],
};
