"use client";

import Link from "next/link";
import { useEditMode } from "@/components/editor/EditModeContext";
import EditableText from "@/components/editor/EditableText";

export function Footer() {
  const { siteData, updateSiteData, setHasUnsavedChanges } = useEditMode();
  const brandName =
    typeof siteData?.brandName === "string" && siteData.brandName.trim()
      ? siteData.brandName
      : "Atlas & Tide";
  const rawCopyright =
    typeof siteData?.footerCopyright === "string" &&
    siteData.footerCopyright.trim()
      ? siteData.footerCopyright
      : "© 2027";
  const copyrightText =
    rawCopyright.replace(/\s*·\s*PRIVACY\s*·\s*TERMS\s*$/i, "").trim() ||
    "© 2027";

  return (
    <footer className="w-full border-t border-light-outline-variant/70 dark:border-dark-outline-variant/70 bg-light-surface-container-low dark:bg-dark-surface-container-low">
      <div className="w-full max-w-[1440px] mx-auto px-6 lg:px-10 py-12 flex flex-col gap-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          <div className="flex flex-col gap-2">
            <span className="text-[13px] font-semibold text-light-on-surface dark:text-dark-on-surface mb-1">
              Explore
            </span>
            <Link
              href="/"
              className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary"
            >
              Home
            </Link>
            <Link
              href="/packages"
              className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary"
            >
              All Packages
            </Link>
            <Link
              href="/destinations"
              className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary"
            >
              Destinations
            </Link>
            <Link
              href="/custom-trip"
              className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary"
            >
              Custom Trip Builder
            </Link>
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-[13px] font-semibold text-light-on-surface dark:text-dark-on-surface mb-1">
              Popular
            </span>
            <Link
              href="/packages/amalfi-coast-capri-odyssey"
              className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary"
            >
              Amalfi Coast, Italy
            </Link>
            <Link
              href="/packages/kyoto-hakone-ryokan-trail"
              className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary"
            >
              Kyoto &amp; Hakone, Japan
            </Link>
            <Link
              href="/packages/patagonia-granite-towers"
              className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary"
            >
              Patagonia, Chile
            </Link>
            <Link
              href="/packages/dolomites-alpine-chalets"
              className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary"
            >
              Dolomites, Italy
            </Link>
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-[13px] font-semibold text-light-on-surface dark:text-dark-on-surface mb-1">
              Company
            </span>
            <Link
              href="/about"
              className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary"
            >
              About Us
            </Link>
            <Link
              href="/blog"
              className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary"
            >
              Travel Guides
            </Link>
            <Link
              href="/#inquiry"
              className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary"
            >
              Contact Concierge
            </Link>
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-[13px] font-semibold text-light-on-surface dark:text-dark-on-surface mb-1">
              Concierge
            </span>
            <EditableText
              propId="footerPhone"
              fallback="+1 (415) 890-4420"
              className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant"
            />
            <EditableText
              propId="footerEmail"
              fallback="concierge@atlasandtide.io"
              className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant"
            />
            <EditableText
              propId="footerLocation"
              fallback="San Francisco, CA"
              className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant"
            />
          </div>
        </div>

        <div className="pt-6 border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60 flex flex-col sm:flex-row items-center justify-between gap-4">
          <span className="font-display text-[17px] font-semibold text-light-on-surface dark:text-dark-on-surface">
            {brandName} · Powered by JustInMinute
          </span>
          <div className="flex flex-wrap items-center gap-3 font-mono text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            <EditableText
              value={copyrightText}
              onChange={(val) => {
                updateSiteData?.("footerCopyright", val);
                setHasUnsavedChanges(true);
              }}
              className="font-mono text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant"
            />
            <span>·</span>
            <Link
              href="/privacy"
              className="hover:text-light-primary dark:hover:text-dark-primary transition-colors"
            >
              PRIVACY
            </Link>
            <span>·</span>
            <Link
              href="/terms"
              className="hover:text-light-primary dark:hover:text-dark-primary transition-colors"
            >
              TERMS
            </Link>
            <span>·</span>
            <Link
              href="/cancellation-policy"
              className="hover:text-light-primary dark:hover:text-dark-primary transition-colors"
            >
              CANCELLATION POLICY
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
