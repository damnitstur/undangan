import { NextRequest, NextResponse } from "next/server";

// ── Routes yang hanya boleh diakses dari perangkat mobile ──────────────────
const MOBILE_ONLY_PATHS = ["/invitation"];

// ── User-Agent patterns yang teridentifikasi sebagai perangkat mobile ───────
// Referensi: https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/User-Agent
const MOBILE_UA_PATTERN =
  /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Mobile|mobile|CriOS|FxiOS/i;

function isMobile(userAgent: string | null): boolean {
  if (!userAgent) return false;
  return MOBILE_UA_PATTERN.test(userAgent);
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Cek apakah path ini termasuk mobile-only
  const isMobileOnlyPath = MOBILE_ONLY_PATHS.some((p) =>
    pathname.startsWith(p)
  );

  if (!isMobileOnlyPath) {
    return NextResponse.next();
  }

  // Izinkan route /invitation/admin tanpa batasan (akses admin dari desktop)
  if (pathname.startsWith("/invitation/admin")) {
    return NextResponse.next();
  }

  const userAgent = request.headers.get("user-agent");

  if (!isMobile(userAgent)) {
    // Redirect ke halaman khusus "buka di HP"
    return NextResponse.redirect(new URL("/mobile-only", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/invitation/:path*"],
};
