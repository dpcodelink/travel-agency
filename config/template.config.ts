/**
 * Centralized vertical/template configuration.
 * To spin up a new JustInMinute category frontend from this blueprint,
 * update this file and `config/menu.config.tsx`, then add your vertical
 * pages and API hooks.
 */
export const TEMPLATE_CONFIG = {
  slug: "travel-agency",
  apiPrefix: "/travel",
  demoSiteName: "demo-travel",
  brandName: "Atlas & Tide",
  adminBasePath: "/admin",
  adminFallbackEmail: "demo-travel@justinminute.com",
  pageSlugs: [
    "home",
    "packages",
    "destinations",
    "custom-trip",
    "blog",
    "about",
  ],
  publicRouteSegments: [
    "admin",
    "login",
    "api",
    "packages",
    "destinations",
    "custom-trip",
    "blog",
    "guides",
    "about",
    "privacy",
    "terms",
    "cancellation-policy",
  ],
} as const;
