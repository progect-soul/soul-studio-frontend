import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { frontendSecurityConfig } from "./lib/security";

export function middleware(request: NextRequest) {
  const response = NextResponse.next();

  // Apply security headers
  const headers = response.headers;

  // Content Security Policy
  const cspDirectives = frontendSecurityConfig.csp.directives;
  const cspHeader = Object.entries(cspDirectives)
    .map(([key, values]) => `${key} ${values.join(" ")}`)
    .join("; ");
  headers.set("Content-Security-Policy", cspHeader);

  // Other security headers
  headers.set("X-DNS-Prefetch-Control", "on");
  headers.set(
    "Strict-Transport-Security",
    "max-age=31536000; includeSubDomains",
  );
  headers.set("X-Frame-Options", "SAMEORIGIN");
  headers.set("X-Content-Type-Options", "nosniff");
  headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
  headers.set("X-Permitted-Cross-Domain-Policies", "none");
  headers.set("X-XSS-Protection", "0");
  headers.set("Cross-Origin-Opener-Policy", "same-origin");

  return response;
}

export const config = {
  matcher: "/:path*",
};
