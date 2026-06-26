import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

const JWT_SECRET = new TextEncoder().encode(
  process.env.NEXTAUTH_SECRET || "fallback-secret-key-for-development-do-not-use-in-production",
);

export async function proxy(request: NextRequest) {
  const token = request.cookies.get("token")?.value;

  // 1. If token cookie is missing, redirect user to login page
  if (!token) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  try {
    // 2. Verify token signature and validity on Node.js runtime
    const { payload } = await jwtVerify(token, JWT_SECRET);
    const role = payload.role as string;
    const { pathname } = request.nextUrl;

    // 3. Role-Based Access Control (RBAC) validations
    if (pathname.startsWith("/patient") && role !== "PATIENT") {
      return new NextResponse("Forbidden: Access denied. Role mismatch.", { status: 403 });
    }

    if (pathname.startsWith("/doctor") && role !== "DOCTOR") {
      return new NextResponse("Forbidden: Access denied. Role mismatch.", { status: 403 });
    }

    if (pathname.startsWith("/admin") && role !== "ADMIN") {
      return new NextResponse("Forbidden: Access denied. Role mismatch.", { status: 403 });
    }

    return NextResponse.next();
  } catch (error) {
    console.error("Proxy Auth Verification Error:", error);

    // 4. Token is expired or tampered with; clear cookie and force re-login
    const response = NextResponse.redirect(new URL("/login", request.url));
    response.cookies.set("token", "", { maxAge: 0, path: "/" });
    return response;
  }
}

// Protect all role-specific workspaces
export const config = {
  matcher: ["/patient/:path*", "/doctor/:path*", "/admin/:path*"],
};
