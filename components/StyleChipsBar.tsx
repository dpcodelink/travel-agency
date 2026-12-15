"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { usePackagesQuery } from "@/hooks/useTravelQueries";

const DEFAULT_STYLE_CHIPS = ["Honeymoon", "Adventure", "Family", "Luxury", "Weekend"];

export function StyleChipsBar() {
  const router = useRouter();
  const { data: packages = [] } = usePackagesQuery();
  const dynamicCategories = Array.from(
    new Set(packages.map((p) => p.category).filter(Boolean)),
  ).slice(0, 6);
  const styleChips =
    dynamicCategories.length > 0 ? dynamicCategories : DEFAULT_STYLE_CHIPS;
  const [selectedStyle, setSelectedStyle] = useState<string | null>(null);
  const activeStyle =
    selectedStyle && styleChips.includes(selectedStyle)
      ? selectedStyle
      : styleChips[0];

  return (
    <section
      aria-label="Trip Categories"
      className="w-full border-b border-light-outline-variant/60 dark:border-dark-outline-variant/60 bg-light-surface-container-lowest dark:bg-dark-surface-container-low"
    >
      <div className="w-full max-w-[1440px] mx-auto px-6 lg:px-10 py-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <div className="flex flex-wrap items-center gap-2.5 min-w-0">
          <span className="font-mono text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0 mr-1">
            CURATED BY STYLE:
          </span>
          {styleChips.map((style) => (
            <button
              key={style}
              type="button"
              onClick={() => {
                setSelectedStyle(style);
                router.push(`/packages?style=${encodeURIComponent(style)}`);
              }}
              className={`shrink-0 rounded-full border px-4 py-1.5 text-[12px] font-semibold transition-colors ${
                activeStyle === style
                  ? "border-light-primary dark:border-dark-primary bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary"
                  : "border-light-outline-variant/80 dark:border-dark-outline-variant/80 bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface hover:border-light-primary"
              }`}
            >
              {style}
            </button>
          ))}
        </div>
        <Link
          href="/custom-trip"
          className="hidden md:inline-flex items-center gap-1 text-[12px] font-semibold text-light-secondary dark:text-dark-secondary hover:underline shrink-0"
        >
          <span>Need a custom route?</span>
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
