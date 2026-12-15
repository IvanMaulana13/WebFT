/**
 * proxy.ts — Next.js 16 Edge-compatible proxy (menggantikan middleware.ts)
 *
 * PENTING: File ini berjalan di Edge Runtime.
 * NextAuth dibuat ulang dari authConfig yang edge-safe (tanpa provider DB/bcrypt).
 * Next-intl middleware mengelola locale-based routing (/id/... dan /en/...) untuk halaman publik.
 */

import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { authConfig } from "@/auth.config";
import createMiddleware from "next-intl/middleware";
import { routing } from "@/i18n/routing";

// Instance NextAuth yang ringan — hanya untuk validasi JWT di edge runtime
const { auth } = NextAuth(authConfig);

// Instance next-intl middleware untuk locale routing
const intlMiddleware = createMiddleware(routing);

/**
 * Helper untuk mendeteksi origin publik yang sebenarnya.
 * Berguna saat berada di balik reverse proxy (Nginx aaPanel) agar redirect tidak terlempar ke localhost,
 * dan sebaliknya memastikan saat testing di localhost tidak terlempar ke domain publik.
 */
function getPublicOrigin(req: { headers: Headers; url: string; nextUrl?: { origin: string } }): string {
  const forwardedHost = req.headers.get("x-forwarded-host");
  const host = forwardedHost || req.headers.get("host") || "localhost:3000";
  const proto = req.headers.get("x-forwarded-proto") || (host.includes("localhost") || host.includes("127.0.0.1") ? "http" : "https");

  // Jika request berasal dari localhost / 127.0.0.1 (sedang development lokal),
  // origin HARUS tetap localhost, jangan gunakan NEXTAUTH_URL domain publik!
  if (host.includes("localhost") || host.includes("127.0.0.1")) {
    return `http://${host}`;
  }

  // Jika request dari domain publik via reverse proxy Nginx
  if (forwardedHost && !forwardedHost.includes("localhost") && !forwardedHost.includes("127.0.0.1")) {
    return `${proto}://${forwardedHost}`;
  }

  // Jika NEXTAUTH_URL atau AUTH_URL di environment menunjuk ke domain publik
  const envUrl = process.env.NEXTAUTH_URL || process.env.AUTH_URL;
  if (envUrl && !envUrl.includes("localhost") && !envUrl.includes("127.0.0.1")) {
    return envUrl.replace(/\/$/, "");
  }

  return `${proto}://${host}`;
}

// Di Next.js 16, proxy.ts mengekspor named function "proxy" bukan default export
export const proxy = auth((req) => {
  const { pathname } = req.nextUrl;
  const isLoggedIn = !!req.auth;
  const publicOrigin = getPublicOrigin(req);
  const host = req.headers.get("x-forwarded-host") || req.headers.get("host") || "";
  const isLocalhost = host.includes("localhost") || host.includes("127.0.0.1");

  // 1. Proteksi semua route dashboard (tidak ada prefix locale)
  if (pathname.startsWith("/dashboard")) {
    if (!isLoggedIn) {
      const loginUrl = new URL("/login", publicOrigin);
      loginUrl.searchParams.set("callbackUrl", pathname);
      return NextResponse.redirect(loginUrl);
    }
    return NextResponse.next();
  }

  // 2. Redirect user yang sudah login dari halaman login ke dashboard
  if (pathname === "/login") {
    if (isLoggedIn) {
      return NextResponse.redirect(new URL("/dashboard", publicOrigin));
    }
    return NextResponse.next();
  }

  // 3. Bypass direct static uploads
  if (pathname.startsWith("/uploads")) {
    return NextResponse.next();
  }

  // 4. Delegate public routes to next-intl middleware
  const response = intlMiddleware(req);

  // 5. Normalisasi header redirect (Location):
  const location = response.headers.get("location");
  if (location) {
    try {
      const locUrl = new URL(location, publicOrigin);

      // KASUS A: Sedang akses localhost di browser (dev), tapi response redirect terlempar ke domain eksternal
      // (terjadi jika NEXTAUTH_URL di .env adalah domain publik https://ft.uwks.ac.id)
      if (isLocalhost) {
        if (!locUrl.host.includes("localhost") && !locUrl.host.includes("127.0.0.1")) {
          locUrl.host = host || "localhost:3000";
          locUrl.protocol = "http:";
          response.headers.set("location", locUrl.toString());
        }
      }
      // KASUS B: Sedang akses dari server publik (aaPanel / domain publik), tapi response redirect terlempar ke localhost
      // (terjadi jika NEXTAUTH_URL di .env masih localhost)
      else {
        const forwardedHost = req.headers.get("x-forwarded-host") || req.headers.get("host");
        const forwardedProto = req.headers.get("x-forwarded-proto") || "https";

        if (forwardedHost && !forwardedHost.includes("localhost") && locUrl.host.includes("localhost")) {
          locUrl.host = forwardedHost;
          locUrl.protocol = forwardedProto.endsWith(":") ? forwardedProto : `${forwardedProto}:`;
          response.headers.set("location", locUrl.toString());
        }
      }
    } catch {
      // Abaikan jika bukan format URL
    }
  }

  return response;
});

export const config = {
  matcher: [
    /*
     * Match semua path KECUALI:
     * - api (API routes, termasuk api/auth, api/users, dll)
     * - uploads (file upload publik)
     * - _next/static (static files)
     * - _next/image (image optimization)
     * - favicon.ico
     * - static files with extension (e.g. .png, .jpg, .svg, .pdf)
     */
    "/((?!api|uploads|_next/static|_next/image|favicon\\.ico|.*\\..*).*)",
  ],
};
