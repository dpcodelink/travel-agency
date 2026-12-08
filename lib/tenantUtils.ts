const NON_TENANT_HOSTS = new Set([
  "localhost",
  "127.0.0.1",
  "justinminute.com",
  "www.justinminute.com",
]);

const RESERVED_SUBDOMAINS = new Set([
  "admin",
  "login",
  "api",
  "www",
  "localhost",
  "127",
]);

export function isPlatformHost(host: string): boolean {
  const hostBase = host.split(":")[0].toLowerCase();
  return (
    !hostBase ||
    NON_TENANT_HOSTS.has(hostBase) ||
    /^\d+\.\d+\.\d+\.\d+$/.test(hostBase)
  );
}

export function extractTenantSubdomain(host: string): string {
  if (isPlatformHost(host)) return "";
  const sub = host.split(":")[0].toLowerCase().split(".")[0] || "";
  return sub && !RESERVED_SUBDOMAINS.has(sub) ? sub : "";
}

export function isLocalHost(host: string): boolean {
  return (
    !host ||
    host.includes("localhost") ||
    host.startsWith("127.") ||
    host.startsWith("192.168.")
  );
}

export function resolveCookieDomain(host: string): string | undefined {
  if (isLocalHost(host)) return undefined;
  const parts = host.split(":")[0].split(".");
  const derivedDomain =
    parts.length >= 2 ? `.${parts.slice(-2).join(".")}` : undefined;
  return (
    process.env.COOKIE_DOMAIN ||
    process.env.NEXT_PUBLIC_COOKIE_DOMAIN ||
    derivedDomain
  );
}

export function pickAuthToken(
  host: string,
  getCookie: (name: string) => string | undefined,
): string | undefined {
  const isDemoHost = host.toLowerCase().startsWith("demo-");
  return (
    (isDemoHost ? getCookie("demo_auth_token") : undefined) ||
    getCookie("auth_token") ||
    getCookie("token")
  );
}

export function resolveSiteDataPath(
  siteData: Record<string, unknown> | undefined,
  path: string,
): unknown {
  if (!siteData) return undefined;
  const parts = path.split(".");
  let current: unknown = siteData;
  for (const part of parts) {
    if (current === null || current === undefined) return undefined;
    const index = parseInt(part, 10);
    if (!Number.isNaN(index) && Array.isArray(current)) {
      current = current[index];
    } else if (typeof current === "object") {
      current = (current as Record<string, unknown>)[part];
    } else {
      return undefined;
    }
  }
  return current;
}
