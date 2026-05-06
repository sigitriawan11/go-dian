import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getIronSession } from "iron-session";
import type { SessionData } from "@/lib/session.config";
import { sessionOptions } from "@/lib/session.config";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Allow public routes
  if (
    pathname.startsWith("/login") ||
    pathname.startsWith("/api/auth") ||
    pathname.startsWith("/_next") ||
    pathname.startsWith("/favicon") ||
    pathname.startsWith("/uploads/")
  ) {
    return NextResponse.next();
  }

  // Check session
  const response = NextResponse.next();
  const session = await getIronSession<SessionData>(request, response, sessionOptions);

  console.log(session)

  if (!session.isLoggedIn) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  const isEmployeeRoute =
    pathname === "/employee" ||
    pathname.startsWith("/employee/") ||
    pathname.startsWith("/api/employee");
  const isApiRoute = pathname.startsWith("/api/");

  if (session.role === "EMPLOYEE" && !isEmployeeRoute && !isApiRoute) {
    return NextResponse.redirect(new URL("/employee", request.url));
  }

  if (session.role === "ADMIN" && isEmployeeRoute && !isApiRoute) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|public).*)"],
};
