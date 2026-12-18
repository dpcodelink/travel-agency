"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, MessageCircle, Star } from "lucide-react";
import { CustomSelect } from "@/components/CustomSelect";
import { SearchableSelect } from "@/components/common/SearchableSelect";
import { useDestinationsQuery, useReviewsQuery } from "@/hooks/useTravelQueries";
import { useEditMode } from "@/components/editor/EditModeContext";
import { formatPrice } from "@/lib/currency";
import { getWhatsAppUrl } from "@/lib/travelData";
import {
  BUDGET_BOUNDS,
  DURATION_BOUNDS,
  setRangeParams,
} from "@/lib/packageFilters";

const SEARCH_TABS = ["Holiday Packages", "Private Villas", "Scenic Rail"];

export function HeroSearchBar() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("Holiday Packages");
  const [destination, setDestination] = useState("");
  const [duration, setDuration] = useState("Any Duration");
  const [budget, setBudget] = useState("Any Budget");
  const { data: reviews = [] } = useReviewsQuery();
  const { data: destinations = [] } = useDestinationsQuery();
  const { siteData } = useEditMode();
  const destinationOptions = [
    "All Destinations",
    ...Array.from(new Set(destinations.map((d) => d.name).filter(Boolean))),
  ];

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
          const params = new URLSearchParams();
          const matchedDest = destinations.find((d) => d.name === destination);
          if (destination && destination !== "All Destinations") {
            params.set("destination", matchedDest?.slug || destination);
          }
          if (activeTab && activeTab !== "Holiday Packages") {
            params.set("style", activeTab);
          }
          setRangeParams(params, "minDays", "maxDays", DURATION_BOUNDS[duration]);
          setRangeParams(params, "minBudget", "maxBudget", BUDGET_BOUNDS[budget]);
          const qs = params.toString();
          router.push(qs ? `/packages?${qs}` : "/packages");
        }}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_minmax(0,1fr)_auto] gap-3 items-end"
      >
        <div className="min-w-0 flex flex-col gap-1">
          <span className="text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Destination
          </span>
          <SearchableSelect
            value={destination}
            onChange={setDestination}
            options={destinationOptions}
            placeholder="All Destinations"
            searchPlaceholder="Search destination..."
          />
        </div>

        <div className="min-w-0 flex flex-col gap-1">
          <span className="text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Duration
          </span>
          <CustomSelect
            ariaLabel="Duration"
            value={duration}
            onChange={setDuration}
            options={["Any Duration", "5 – 7 Days", "8 – 12 Days", "14+ Days"]}
          />
        </div>

        <div className="min-w-0 flex flex-col gap-1">
          <span className="text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Budget
          </span>
          <CustomSelect
            ariaLabel="Budget"
            value={budget}
            onChange={setBudget}
            options={[
              { value: "Any Budget", label: "Any Budget" },
              {
                value: "2000-3500",
                label: `${formatPrice(2000, currency)} – ${formatPrice(3500, currency)}`,
              },
              {
                value: "3500-6000",
                label: `${formatPrice(3500, currency)} – ${formatPrice(6000, currency)}`,
              },
              { value: "6000+", label: `${formatPrice(6000, currency)}+ Private` },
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
            href={getWhatsAppUrl(siteData)}
            target="_blank"
            rel="noopener noreferrer"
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
