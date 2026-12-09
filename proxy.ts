import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify, decodeJwt } from "jose";
import type { JWTPayload } from "jose";
import {
  extractTenantSubdomain,
  isPlatformHost,
  pickAuthToken,
} from "@/lib/tenantUtils";
import { TEMPLATE_CONFIG } from "@/config/template.config";

export const config = {
  matcher: [
    "/((?!_next|api|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
  ],
};

type TravelJwtPayload = JWTPayload & {
  role?: string;
  isDemo?: boolean;
  siteName?: string;
};

async function verifyJwtSignature(
  token: string,
): Promise<TravelJwtPayload | null> {
  const secret = process.env.JWT_SECRET;
  if (secret) {
    try {
      const { payload } = await jwtVerify(
        token,
        new TextEncoder().encode(secret),
      );
      return payload as TravelJwtPayload;
    } catch {
      // Fallback to unverified decode
    }
  }

  try {
    const payload = decodeJwt(token);
    if (payload) {
      if (payload.exp && payload.exp * 1000 < Date.now()) {
        return null;
      }
      return payload as TravelJwtPayload;
    }
  } catch {
    return null;
  }

  return null;
}

function extractToken(req: NextRequest): string | undefined {
  const host =
    req.headers.get("x-forwarded-host") || req.headers.get("host") || "";
  const cookieToken = pickAuthToken(host, (name) => req.cookies.get(name)?.value);
  if (cookieToken) return cookieToken;

  const authHeader = req.headers.get("authorization");
  if (authHeader && authHeader.toLowerCase().startsWith("bearer ")) {
    return authHeader.substring(7).trim();
  }

  return undefined;
}

export async function proxy(req: NextRequest) {
  const url = req.nextUrl;

  // 0. Intercept incoming SSO tickets or tokens
  const queryTicket = url.searchParams.get("ticket");
  if (queryTicket) {
    const ssoUrl = new URL("/api/sso", req.url);
    ssoUrl.searchParams.set("ticket", queryTicket);
    const cleanNext = req.nextUrl.clone();
    cleanNext.searchParams.delete("ticket");
    ssoUrl.searchParams.set("next", cleanNext.pathname + cleanNext.search);
    return NextResponse.redirect(ssoUrl);
  }

  const queryToken =
    url.searchParams.get("auth_token") || url.searchParams.get("token");
  if (queryToken) {
    const querySite = url.searchParams.get("site_name");
    const cleanUrl = req.nextUrl.clone();
    cleanUrl.searchParams.delete("auth_token");
    cleanUrl.searchParams.delete("token");
    cleanUrl.searchParams.delete("site_name");

    const response = NextResponse.redirect(cleanUrl);
    const cookieOpts = {
      path: "/",
      maxAge: 24 * 60 * 60,
      sameSite: "lax" as const,
      secure: process.env.NODE_ENV === "production",
      httpOnly: process.env.NODE_ENV === "production",
    };
    response.cookies.set("auth_token", queryToken, cookieOpts);
    if (querySite) {
      response.cookies.set("site_name", querySite, {
        ...cookieOpts,
        httpOnly: false,
      });
    }
    return response;
  }

  const rawPlatform =
    process.env.NEXT_PUBLIC_PLATFORM_URL ||
    process.env.NEXT_PUBLIC_TENANT_DOMAIN ||
    "localhost:3000";
  const isLocalPlatform = rawPlatform.includes("localhost");
  const platformProto = isLocalPlatform ? "http:" : "https:";
  const cleanPlatform = rawPlatform
    .replace(/^https?:\/\//, "")
    .replace(/\/$/, "");
  const platformUrl = `${platformProto}//${cleanPlatform}`;

  // 1. Admin Dashboard Authorization Check
  if (url.pathname.startsWith(TEMPLATE_CONFIG.adminBasePath)) {
    const token = extractToken(req);
    const reqHost =
      req.headers.get("x-forwarded-host") || req.headers.get("host");
    const reqProto =
      req.headers.get("x-forwarded-proto") ||
      (isLocalPlatform ? "http" : "https");
    const effectiveUrl = reqHost
      ? `${reqProto}://${reqHost}${url.pathname}${url.search}`
      : req.url;

    if (!token) {
      const callbackParam = encodeURIComponent(effectiveUrl);
      return NextResponse.redirect(
        new URL(`${platformUrl}/login?callbackUrl=${callbackParam}`),
      );
    }

    const payload = await verifyJwtSignature(token);
    const hostHeader = (
      req.headers.get("x-forwarded-host") ||
      req.headers.get("host") ||
      ""
    )
      .split(":")[0]
      .toLowerCase();
    const subdomain = hostHeader.split(".")[0];
    const isDemoHost = subdomain.startsWith("demo-");
    const isSuperAdmin =
      payload?.role === "super_admin" || payload?.role === "superadmin";
    const isAuthorized = isDemoHost
      ? subdomain === TEMPLATE_CONFIG.demoSiteName &&
        (isSuperAdmin || payload?.siteName === TEMPLATE_CONFIG.demoSiteName)
      : !payload?.isDemo;

    if (!payload || !isAuthorized) {
      const callbackParam = encodeURIComponent(effectiveUrl);
      return NextResponse.redirect(
        new URL(`${platformUrl}/login?callbackUrl=${callbackParam}`),
      );
    }

    return NextResponse.next();
  }

  // 1.5 Login Page Redirection Check
  if (url.pathname.startsWith("/login")) {
    const token = extractToken(req);
    if (token) {
      const payload = await verifyJwtSignature(token);
      if (payload) {
        return NextResponse.redirect(
          new URL(TEMPLATE_CONFIG.adminBasePath, req.url),
        );
      }
    }
    return NextResponse.redirect(new URL(`${platformUrl}/login`));
  }

  // 2. Subdomain Proxy Logic
  if (url.pathname.startsWith("/api")) {
    return NextResponse.next();
  }

  const forwardedHost =
    req.nextUrl.searchParams.get("__tenant") ||
    req.headers.get("x-forwarded-host");
  const hostname = forwardedHost || req.headers.get("host") || "";

  if (isPlatformHost(hostname)) {
    return NextResponse.next();
  }

  const subdomain =
    req.nextUrl.searchParams.get("site") ||
    req.headers.get("x-tenant-id") ||
    extractTenantSubdomain(hostname);

  if (subdomain && !url.pathname.startsWith(`/${subdomain}`)) {
    return NextResponse.rewrite(
      new URL(`/${subdomain}${url.pathname}${url.search}`, req.url),
    );
  }

  return NextResponse.next();
}

export default proxy;
