import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { isLocalHost, resolveCookieDomain } from "@/lib/tenantUtils";
import { TEMPLATE_CONFIG } from "@/config/template.config";

export async function GET(req: NextRequest) {
  const url = req.nextUrl;
  const ticket = url.searchParams.get("ticket");

  const rawNext = url.searchParams.get("next") || TEMPLATE_CONFIG.adminBasePath;
  const safeNext =
    rawNext.startsWith("/") &&
    !rawNext.startsWith("//") &&
    !rawNext.startsWith("/\\") &&
    !rawNext.includes("\r") &&
    !rawNext.includes("\n")
      ? rawNext
      : TEMPLATE_CONFIG.adminBasePath;

  const protocol =
    req.headers.get("x-forwarded-proto") ||
    (req.nextUrl.protocol ? req.nextUrl.protocol.replace(":", "") : "http");
  const host =
    req.headers.get("x-forwarded-host") ||
    req.headers.get("host") ||
    req.nextUrl.host;
  const baseUrl = `${protocol}://${host}`;

  if (!ticket) {
    return NextResponse.redirect(new URL("/", baseUrl));
  }

  try {
    const envApiUrl = (
      process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"
    ).trim();
    const backendUrl = envApiUrl.replace(/\/$/, "");

    const res = await fetch(`${backendUrl}/auth/sso-exchange`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ticket }),
      cache: "no-store",
    });

    if (res.ok) {
      const data = await res.json();
      if (data.success && data.token) {
        const redirectUrl = new URL(safeNext, baseUrl);
        const response = NextResponse.redirect(redirectUrl);

        const isProd = process.env.NODE_ENV === "production" && !isLocalHost(host);
        const cookieDomain = resolveCookieDomain(host);

        const isDemoToken = Boolean(data.isDemo);
        const isDemoHost = Boolean(host?.startsWith("demo-"));
        if (
          isDemoToken
            ? data.siteName !== TEMPLATE_CONFIG.demoSiteName
            : !isDemoHost && data.siteName?.startsWith("demo-")
        ) {
          return NextResponse.redirect(new URL("/", baseUrl));
        }

        const cookieOptions = {
          path: "/",
          maxAge: isDemoToken ? 10 * 60 : 24 * 60 * 60,
          sameSite: "lax" as const,
          secure: isProd,
          httpOnly: isProd,
          ...(cookieDomain ? { domain: cookieDomain } : {}),
        };

        response.cookies.set(
          isDemoToken ? "demo_auth_token" : "auth_token",
          data.token,
          cookieOptions,
        );
        if (data.siteName) {
          response.cookies.set(
            isDemoToken ? "demo_site_name" : "site_name",
            data.siteName,
            {
              ...cookieOptions,
              httpOnly: false,
            },
          );
        }

        return response;
      }
    }
  } catch (error) {
    console.error("[SSO Route] Exchange error:", error);
  }

  return NextResponse.redirect(new URL("/", baseUrl));
}
