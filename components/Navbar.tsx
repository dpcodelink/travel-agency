"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTheme } from "next-themes";
import { useState, useSyncExternalStore } from "react";
import { Sun, Moon, Menu, X } from "lucide-react";
import { useEditMode } from "@/components/editor/EditModeContext";
import EditableText from "@/components/editor/EditableText";

const NAV_LINKS = [
  { href: "/", label: "Journal & Home" },
  { href: "/packages", label: "Packages" },
  { href: "/destinations", label: "Destinations" },
  { href: "/about", label: "About" },
  { href: "/blog", label: "Guides" },
];

export function Navbar() {
  const pathname = usePathname();
  const { resolvedTheme, setTheme } = useTheme();
  const { siteData, isEditMode } = useEditMode();
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const [mobileOpen, setMobileOpen] = useState(false);

  const isDark = mounted && resolvedTheme === "dark";

  const brandName =
    typeof siteData?.brandName === "string" && siteData.brandName.trim()
      ? siteData.brandName
      : "Atlas & Tide";
  const brandLogo =
    typeof siteData?.brandLogo === "string" ? siteData.brandLogo.trim() : "";
  const logoHeight =
    typeof siteData?.logoHeight === "number" ? siteData.logoHeight : 32;
  const logoWidth =
    typeof siteData?.logoWidth === "number" ? siteData.logoWidth : undefined;
  const navCtaText =
    typeof siteData?.navCtaText === "string" && siteData.navCtaText.trim()
      ? siteData.navCtaText
      : "Bespoke Planner";
  const navCtaUrl =
    typeof siteData?.navCtaUrl === "string" && siteData.navCtaUrl.trim()
      ? siteData.navCtaUrl
      : "/custom-trip";

  const toggleTheme = () => {
    setTheme(isDark ? "light" : "dark");
  };

  return (
    <header className="sticky top-0 z-40 border-b border-light-outline-variant/70 dark:border-dark-outline-variant/70 bg-light-surface/90 dark:bg-dark-surface/90 backdrop-blur-md">
      <div className="w-full max-w-[1440px] mx-auto px-6 lg:px-10 h-16 flex items-center justify-between gap-6">
        <Link href="/" className="flex items-center gap-3 shrink-0">
          {brandLogo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={brandLogo}
              alt={brandName}
              style={{
                height: `${logoHeight}px`,
                width: logoWidth ? `${logoWidth}px` : "auto",
              }}
              className="object-contain"
            />
          ) : (
            <>
              <span className="w-8 h-8 rounded-lg border border-light-primary/80 dark:border-dark-primary/80 text-light-primary dark:text-dark-primary flex items-center justify-center">
                <svg
                  className="w-4 h-4"
                  viewBox="0 0 24 24"
                  fill="none"
                  aria-hidden="true"
                >
                  <circle
                    cx="12"
                    cy="12"
                    r="9"
                    stroke="currentColor"
                    strokeWidth="1.6"
                  />
                  <path
                    d="M12 3V21M3 12H21"
                    stroke="currentColor"
                    strokeWidth="1.4"
                  />
                  <circle cx="12" cy="12" r="2.5" fill="currentColor" />
                </svg>
              </span>
              <EditableText
                propId="brandName"
                fallback="Atlas & Tide"
                className="font-display text-[20px] font-semibold text-light-on-surface dark:text-dark-on-surface tracking-tight"
              />
            </>
          )}
        </Link>

        <nav aria-label="Primary" className="hidden md:flex items-center gap-8">
          {NAV_LINKS.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`text-[13px] font-semibold tracking-[0.2px] transition-colors ${
                  active
                    ? "text-light-primary dark:text-dark-primary"
                    : "text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          {!isEditMode && (
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle color theme"
              className="w-9 h-9 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-center text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container transition-colors"
            >
              {isDark ? (
                <Sun className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Moon className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          )}

          <Link
            href={navCtaUrl}
            style={{ borderRadius: "var(--travel-btn-radius, 0.5rem)" }}
            className="hidden sm:inline-flex border border-light-primary dark:border-dark-primary bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary px-4 py-2 text-[13px] font-semibold hover:opacity-90 transition-opacity"
          >
            <EditableText propId="navCtaText" fallback={navCtaText} />
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle menu"
            className="md:hidden w-9 h-9 rounded-lg border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-center text-light-on-surface dark:text-dark-on-surface"
          >
            {mobileOpen ? (
              <X className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Menu className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-light-outline-variant dark:border-dark-outline-variant bg-light-surface dark:bg-dark-surface px-6 py-4 flex flex-col gap-3">
          {NAV_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="text-sm font-semibold text-light-on-surface dark:text-dark-on-surface py-1"
            >
              {item.label}
            </Link>
          ))}
          <Link
            href={navCtaUrl}
            onClick={() => setMobileOpen(false)}
            style={{ borderRadius: "var(--travel-btn-radius, 0.5rem)" }}
            className="mt-1 bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary px-4 py-2.5 text-center text-sm font-semibold"
          >
            {navCtaText}
          </Link>
        </div>
      )}
    </header>
  );
}
