import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const token = request.cookies.get("access_token")?.value;
  const { pathname } = request.nextUrl;

  // Public routes
  const publicRoutes = ["/", "/auth", "/terms", "/privacy"];
  const isPublicRoute = publicRoutes.includes(pathname);

  // If accessing /product without token, redirect to auth
  if (pathname.startsWith("/product") && !token) {
    return NextResponse.redirect(new URL("/auth", request.url));
  }

  // If accessing /auth with token, redirect to product
  if (pathname === "/auth" && token) {
    return NextResponse.redirect(new URL("/product", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
