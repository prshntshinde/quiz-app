import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getAdminSessionFromRequest } from "@/lib/auth/session";

const protectedPaths = ["/admin/dashboard", "/admin/quiz", "/admin/questions"];
const publicAdminPaths = ["/admin", "/api/auth"];

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isProtectedPath = protectedPaths.some((path) =>
    pathname.startsWith(path)
  );
  const isPublicAdminPath = publicAdminPaths.some((path) =>
    pathname.startsWith(path)
  );

  if (isProtectedPath) {
    const session = getAdminSessionFromRequest(request);

    if (!session) {
      return NextResponse.redirect(new URL("/admin/login", request.url));
    }
  }

  if (isPublicAdminPath && pathname === "/admin") {
    const session = getAdminSessionFromRequest(request);
    if (session) {
      return NextResponse.redirect(new URL("/admin/dashboard", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
