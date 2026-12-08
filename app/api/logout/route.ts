import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { isLocalHost, resolveCookieDomain } from "@/lib/tenantUtils";

const COOKIE_NAMES = [
  "auth_token",
  "token",
  "site_name",
  "siteName",
  "tenantId",
  "demo_auth_token",
  "demo_site_name",
];

export async function POST(req: NextRequest) {
  const host =
    req.headers.get("x-forwarded-host") ||
    req.headers.get("host") ||
    req.nextUrl.host;
  const isProd = process.env.NODE_ENV === "production" && !isLocalHost(host);
  const cookieDomain = resolveCookieDomain(host);

  const response = NextResponse.json({ success: true });
  const domainsToClear = cookieDomain ? [cookieDomain, undefined] : [undefined];

  for (const domain of domainsToClear) {
    for (const name of COOKIE_NAMES) {
      for (const httpOnly of [false, true]) {
        response.cookies.set(name, "", {
          path: "/",
          maxAge: 0,
          sameSite: "lax",
          secure: isProd,
          httpOnly,
          ...(domain ? { domain } : {}),
        });
      }
    }
  }

  return response;
}
