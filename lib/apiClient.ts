import axios from "axios";
import { extractTenantSubdomain, pickAuthToken } from "@/lib/tenantUtils";
import { TEMPLATE_CONFIG } from "@/config/template.config";

const RAW_API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"
).replace(/\/+$/, "");

const TEMPLATE_BASE_URL = RAW_API_URL.endsWith(TEMPLATE_CONFIG.apiPrefix)
  ? RAW_API_URL
  : `${RAW_API_URL}${TEMPLATE_CONFIG.apiPrefix}`;

export function getAuthBaseUrl(): string {
  return RAW_API_URL.replace(new RegExp(`${TEMPLATE_CONFIG.apiPrefix}$`), "");
}

const DEFAULT_TENANT_ID =
  process.env.NEXT_PUBLIC_TENANT_ID || TEMPLATE_CONFIG.demoSiteName;

const STATIC_ROOT_SEGMENTS = new Set<string>(
  TEMPLATE_CONFIG.publicRouteSegments,
);

export function getClientCookie(name: string): string | undefined {
  if (typeof document === "undefined") return undefined;
  const cookies = document.cookie.split(";");
  for (let i = cookies.length - 1; i >= 0; i--) {
    const cookie = cookies[i].trim();
    if (cookie.startsWith(`${name}=`)) {
      const val = decodeURIComponent(cookie.substring(name.length + 1));
      if (val && val !== "false" && val !== "null" && val !== "undefined") {
        return val;
      }
    }
  }
  return undefined;
}

const apiClient = axios.create({
  baseURL: TEMPLATE_BASE_URL,
  withCredentials: true,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.request.use(
  async (config) => {
    let token: string | undefined;
    let siteName = "";

    if (typeof window !== "undefined") {
      const hostname = window.location.hostname.toLowerCase();
      token = pickAuthToken(hostname, getClientCookie);

      siteName = extractTenantSubdomain(hostname);
      if (!siteName && window.location.pathname) {
        const segments = window.location.pathname.split("/").filter(Boolean);
        if (segments.length > 0 && !STATIC_ROOT_SEGMENTS.has(segments[0])) {
          siteName = segments[0];
        }
      }

      if (!siteName) {
        siteName =
          getClientCookie(
            hostname.startsWith("demo-") ? "demo_site_name" : "site_name",
          ) ||
          getClientCookie("site_name") ||
          DEFAULT_TENANT_ID;
      }
    } else {
      try {
        const { cookies, headers } = await import("next/headers");
        const cookieStore = await cookies();
        const headerStore = await headers();

        const rawCookies = headerStore.get("cookie") || cookieStore.toString();
        if (rawCookies) {
          config.headers["Cookie"] = rawCookies;
        }

        const rawHost = (
          headerStore.get("x-forwarded-host") ||
          headerStore.get("host") ||
          ""
        ).toLowerCase();

        token =
          pickAuthToken(rawHost, (name) => cookieStore.get(name)?.value) ||
          headerStore.get("authorization")?.replace(/^Bearer\s+/i, "");

        siteName = extractTenantSubdomain(rawHost);

        if (!siteName) {
          siteName =
            headerStore.get("x-tenant-id") ||
            cookieStore.get("site_name")?.value ||
            DEFAULT_TENANT_ID;
        }
      } catch {
        siteName = DEFAULT_TENANT_ID;
      }
    }

    if (token && !config.headers["Authorization"]) {
      config.headers["Authorization"] = `Bearer ${token}`;
    }

    if (siteName && !config.headers["x-tenant-id"]) {
      config.headers["x-tenant-id"] = siteName;
    }

    if (config.data instanceof FormData) {
      delete config.headers["Content-Type"];
    }

    return config;
  },
  (error) => Promise.reject(error),
);

apiClient.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject(error),
);

export default apiClient;
