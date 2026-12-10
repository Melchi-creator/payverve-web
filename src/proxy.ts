import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

/**
 * Keeps signed-out visitors out of the dashboard and signed-in owners out of
 * the sign-in pages. It only checks that a session cookie exists; Flask still
 * decides whether the token inside it is valid on every call.
 */
export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const signedIn = Boolean(
    request.cookies.get("pv_rt")?.value || request.cookies.get("pv_at")?.value,
  );

  if (pathname.startsWith("/dashboard") && !signedIn) {
    const login = new URL("/login", request.url);
    login.searchParams.set("next", pathname + search);
    return NextResponse.redirect(login);
  }

  // The staff area has its own session, separate from an owner's.
  const staffSignedIn = Boolean(request.cookies.get("pv_staff_at")?.value);
  if (pathname.startsWith("/staff") && pathname !== "/staff/login" && !staffSignedIn) {
    const login = new URL("/staff/login", request.url);
    login.searchParams.set("next", pathname + search);
    return NextResponse.redirect(login);
  }
  if (pathname === "/staff/login" && staffSignedIn) {
    return NextResponse.redirect(new URL("/staff", request.url));
  }

  if ((pathname === "/login" || pathname === "/signup") && signedIn) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/login", "/signup", "/staff", "/staff/:path*"],
};
