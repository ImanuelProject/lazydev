import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";

export async function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl;

    // Read the session token from the cookie
    const token =
        request.cookies.get("authjs.session-token")?.value ||
        request.cookies.get("__Secure-authjs.session-token")?.value;

    let isLoggedIn = false;
    let isAdmin = false;

    const authSecret = process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET;

    if (token && authSecret) {
        try {
            const sessionToken = await getToken({ req: request, secret: authSecret });
            if (sessionToken) {
                isLoggedIn = true;
                isAdmin = sessionToken.role === "ADMIN";
            }
        } catch {
            // Invalid or expired token
        }
    }

    // Protect /admin pages — require ADMIN role
    if (pathname.startsWith("/admin")) {
        if (!isLoggedIn) {
            return NextResponse.redirect(new URL("/login", request.url));
        }
        if (!isAdmin) {
            return NextResponse.redirect(new URL("/", request.url));
        }
    }

    // Protect /api/admin routes — return 401/403
    if (pathname.startsWith("/api/admin")) {
        if (!isLoggedIn) {
            return NextResponse.json(
                { error: { code: "UNAUTHORIZED", message: "Login diperlukan" } },
                { status: 401 }
            );
        }
        if (!isAdmin) {
            return NextResponse.json(
                { error: { code: "FORBIDDEN", message: "Akses ditolak" } },
                { status: 403 }
            );
        }
    }

    return NextResponse.next();
}

export const config = {
    matcher: ["/admin/:path*", "/api/admin/:path*"],
};
