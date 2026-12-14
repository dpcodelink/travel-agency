"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, MessageCircle, Star } from "lucide-react";
import { CustomSelect } from "@/components/CustomSelect";
import { useReviewsQuery } from "@/hooks/useTravelQueries";
import { useEditMode } from "@/components/editor/EditModeContext";
import { formatPrice } from "@/lib/currency";

const SEARCH_TABS = ["Holiday Packages", "Private Villas", "Scenic Rail"];

export function HeroSearchBar() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("Holiday Packages");
  const { data: reviews = [] } = useReviewsQuery();
  const { siteData } = useEditMode();

  const currency =
    (siteData as { currency?: string } | undefined)?.currency || "INR";
  const avgRating =
    reviews.length > 0
      ? (
          reviews.reduce((sum, r) => sum + (Number(r.rating) || 0), 0) /
          reviews.length
        ).toFixed(1)
      : null;

  return (
    <div className="w-full max-w-5xl mx-auto rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant/80 dark:border-dark-outline-variant/80 p-4 shadow-xl flex flex-col gap-3.5">
      <div className="flex items-center justify-between gap-3 border-b border-light-outline-variant/60 dark:border-dark-outline-variant/60 pb-2.5 flex-wrap">
        <div className="flex items-center gap-2">
          {SEARCH_TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`rounded-lg px-3.5 py-1.5 text-[12px] font-semibold transition-colors ${
                activeTab === tab
                  ? "bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary"
                  : "text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
        {avgRating && (
          <span className="hidden sm:inline-flex items-center gap-1 font-mono text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
            {avgRating} <Star className="w-3 h-3 fill-amber-400 text-amber-400" aria-hidden="true" /> · {reviews.length}{" "}
            {reviews.length === 1 ? "REVIEW" : "REVIEWS"}
          </span>
        )}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          router.push("/packages");
        }}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)_auto] gap-3 items-end"
      >
        <label className="min-w-0 flex flex-col gap-1">
          <span className="text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Destination
          </span>
          <input
            type="text"
            placeholder="Amalfi, Kyoto, Patagonia, Marrakech..."
            className="w-full min-w-0 rounded-lg border border-light-outline-variant/80 dark:border-dark-outline-variant/80 bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface px-3.5 py-2.5 text-[13px]"
          />
        </label>

        <div className="min-w-0 flex flex-col gap-1">
          <span className="text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Duration
          </span>
          <CustomSelect
            ariaLabel="Duration"
            options={["5 – 7 Days", "8 – 12 Days", "14+ Days"]}
          />
        </div>

        <div className="min-w-0 flex flex-col gap-1">
          <span className="text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Budget
          </span>
          <CustomSelect
            key={currency}
            ariaLabel="Budget"
            options={[
              `${formatPrice(2000, currency)} – ${formatPrice(3500, currency)}`,
              `${formatPrice(3500, currency)} – ${formatPrice(6000, currency)}`,
              `${formatPrice(6000, currency)}+ Private`,
            ]}
          />
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="submit"
            className="flex-1 lg:flex-initial rounded-lg bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary py-2.5 px-4 text-[13px] font-semibold inline-flex items-center justify-center gap-1.5 hover:opacity-90 transition-opacity whitespace-nowrap"
          >
            <Search className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Explore</span>
          </button>
          <a
            href="#inquiry"
            aria-label="Chat on WhatsApp"
            className="rounded-lg bg-whatsapp text-on-whatsapp py-2.5 px-3 text-[13px] font-semibold inline-flex items-center justify-center hover:opacity-90 transition-opacity shrink-0"
          >
            <MessageCircle className="w-4 h-4" aria-hidden="true" />
          </a>
        </div>
      </form>
    </div>
  );
}
