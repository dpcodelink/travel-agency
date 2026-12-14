"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { ArrowRight, Compass } from "lucide-react";
import { CustomSelect } from "@/components/CustomSelect";
import {
  useDestinationsQuery,
  usePackagesQuery,
} from "@/hooks/useTravelQueries";
import { formatPrice, toUsdApprox } from "@/lib/currency";
import { useEditMode } from "@/components/editor/EditModeContext";

export function PackagesExplorer() {
  const { isEditMode, siteData } = useEditMode();
  const {
    data: packages = [],
    isLoading,
    isError,
  } = usePackagesQuery();
  const { data: destinations = [] } = useDestinationsQuery();
  const [regionFilter, setRegionFilter] = useState("All Regions");
  const [durationFilter, setDurationFilter] = useState("Any Duration");
  const [budgetFilter, setBudgetFilter] = useState("All Tiers");
  const [tripTypeFilter, setTripTypeFilter] = useState("All Types");

  const [applied, setApplied] = useState({
    region: "All Regions",
    duration: "Any Duration",
    budget: "All Tiers",
    tripType: "All Types",
  });

  const regionOptions = [
    "All Regions",
    ...Array.from(
      new Set([
        ...destinations.map((d) => d.name),
        ...packages.map((pkg) => pkg.region).filter(Boolean),
      ]),
    ),
  ];

  const currency =
    (siteData as { currency?: string } | undefined)?.currency || "INR";
  const budgetLow = `Under ${formatPrice(2500, currency)}`;
  const budgetMid = `${formatPrice(2500, currency)} – ${formatPrice(4000, currency)}`;
  const budgetHigh = `${formatPrice(4000, currency)}+`;

  const filtered = packages.filter((pkg) => {
    if (applied.region !== "All Regions") {
      const matchesDestination =
        pkg.destination?.name === applied.region ||
        pkg.destination?.slug === applied.region;
      const matchesRegion = pkg.region === applied.region;
      if (!matchesDestination && !matchesRegion) return false;
    }

    if (applied.tripType !== "All Types" && pkg.tripType !== applied.tripType)
      return false;

    if (applied.duration === "5 – 7 Days" && (pkg.days < 5 || pkg.days > 7))
      return false;
    if (applied.duration === "8 – 12 Days" && (pkg.days < 8 || pkg.days > 12))
      return false;
    if (applied.duration === "14+ Days" && pkg.days < 14) return false;

    const usdPrice = toUsdApprox(pkg.price, pkg.currency);
    if (applied.budget === budgetLow && usdPrice >= 2500) return false;
    if (
      applied.budget === budgetMid &&
      (usdPrice < 2500 || usdPrice > 4000)
    )
      return false;
    if (applied.budget === budgetHigh && usdPrice <= 4000) return false;

    return true;
  });

  return (
    <main className="flex-1 w-full max-w-360 mx-auto px-6 lg:px-10 py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Left Sticky Filter Sidebar */}
      <aside className="lg:col-span-3 rounded-2xl border border-light-outline-variant/70 dark:border-dark-outline-variant/70 bg-light-surface-container-lowest dark:bg-dark-surface-container-low shadow-sm p-6 h-fit flex flex-col gap-5">
        <span className="font-mono text-[12px] text-light-secondary dark:text-dark-secondary">
          FILTER ARCHIVE
        </span>
        <div className="flex flex-col gap-1.5">
          <span className="text-[12px] font-semibold">Destination</span>
          <CustomSelect
            ariaLabel="Destination"
            value={regionFilter}
            onChange={setRegionFilter}
            options={regionOptions}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <span className="text-[12px] font-semibold">Trip Type</span>
          <CustomSelect
            ariaLabel="Trip Type"
            value={tripTypeFilter}
            onChange={setTripTypeFilter}
            options={["All Types", "Domestic", "International"]}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <span className="text-[12px] font-semibold">Duration</span>
          <CustomSelect
            ariaLabel="Duration"
            value={durationFilter}
            onChange={setDurationFilter}
            options={["Any Duration", "5 – 7 Days", "8 – 12 Days", "14+ Days"]}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <span className="text-[12px] font-semibold">Budget</span>
          <CustomSelect
            ariaLabel="Budget"
            value={budgetFilter}
            onChange={setBudgetFilter}
            options={[
              "All Tiers",
              budgetLow,
              budgetMid,
              budgetHigh,
            ]}
          />
        </div>
        <button
          type="button"
          onClick={() =>
            setApplied({
              region: regionFilter,
              duration: durationFilter,
              budget: budgetFilter,
              tripType: tripTypeFilter,
            })
          }
          className="w-full rounded-xl bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary py-2.5 text-[13px] font-semibold hover:opacity-90"
        >
          Apply Filters
        </button>
      </aside>

      {/* 3-Column Package Grid */}
      <div className="lg:col-span-9 flex flex-col gap-6">
        <div className="border-b border-light-outline-variant/60 dark:border-dark-outline-variant/60 pb-4 flex items-end justify-between">
          <h1 className="font-display text-[26px] sm:text-[30px] font-bold">
            All Curated Packages
          </h1>
          <span className="font-mono text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {filtered.length} ITINERARIES
          </span>
        </div>

        {isLoading ? (
          <div className="py-16 text-center text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Loading curated packages...
          </div>
        ) : isError ? (
          <div className="py-16 text-center text-[13px] text-red-500">
            Could not load packages right now. Please try again later.
          </div>
        ) : filtered.length === 0 ? (
          <div
            style={{ borderRadius: "var(--travel-card-radius, 1rem)" }}
            className="border border-light-outline-variant/70 dark:border-dark-outline-variant/70 bg-light-surface-container-lowest dark:bg-dark-surface-container-low shadow-sm p-10 sm:p-14 text-center flex flex-col items-center gap-4"
          >
            <span className="w-12 h-12 rounded-2xl bg-light-surface-container-low dark:bg-dark-surface-container text-light-primary dark:text-dark-primary flex items-center justify-center">
              <Compass className="w-5 h-5" aria-hidden="true" />
            </span>
            <div className="flex flex-col gap-1.5 max-w-md">
              <h2 className="font-display text-[20px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                {packages.length === 0
                  ? "Custom Itineraries Available on Request"
                  : "No Itineraries Match These Filters"}
              </h2>
              <p className="text-[13px] leading-5 text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {packages.length === 0
                  ? "Our travel desk is curating upcoming seasonal departures. Share your preferred destination and dates for a tailored proposal within 2 hours."
                  : "Adjust your destination, duration, or budget filters to explore more trips."}
              </p>
              {packages.length === 0 && isEditMode && (
                <span className="font-mono text-[11px] text-amber-600 dark:text-amber-400 mt-1">
                  Editor note: Add packages in the Packages module to display
                  them here.
                </span>
              )}
            </div>
            {packages.length === 0 ? (
              <Link
                href="/custom-trip"
                style={{ borderRadius: "var(--travel-btn-radius, 0.5rem)" }}
                className="inline-flex items-center gap-2 bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary px-5 py-2.5 text-[13px] font-semibold hover:opacity-90 transition-opacity"
              >
                <span>Plan a Custom Trip</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setRegionFilter("All Regions");
                  setDurationFilter("Any Duration");
                  setBudgetFilter("All Tiers");
                  setTripTypeFilter("All Types");
                  setApplied({
                    region: "All Regions",
                    duration: "Any Duration",
                    budget: "All Tiers",
                    tripType: "All Types",
                  });
                }}
                style={{ borderRadius: "var(--travel-btn-radius, 0.5rem)" }}
                className="border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface px-4 py-2 text-[13px] font-semibold hover:opacity-85 transition-opacity"
              >
                Reset Filters
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {filtered.map((pkg, idx) => (
            <article
              key={pkg._id || pkg.slug}
              className="rounded-2xl border border-light-outline-variant/70 dark:border-dark-outline-variant/70 bg-light-surface-container-lowest dark:bg-dark-surface-container-low shadow-sm overflow-hidden flex flex-col"
            >
              <div className="relative h-44 w-full">
                <Image
                  src={pkg.image || "/images/amalfi-coast.jpg"}
                  alt={pkg.title}
                  fill
                  loading={idx < 3 ? "eager" : undefined}
                  sizes="(max-width: 768px) 100vw, 25vw"
                  className="object-cover"
                />
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div>
                  <span className="font-mono text-[12px] text-light-secondary dark:text-dark-secondary uppercase">
                    {pkg.days} DAYS ·{" "}
                    {pkg.destination?.name || pkg.country}
                  </span>
                  <h2 className="font-display text-[17px] font-semibold mt-1">
                    {pkg.title}
                  </h2>
                </div>
                <div className="pt-3 border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60 flex items-center justify-between">
                  <span className="text-[15px] font-semibold tabular-nums">
                    {formatPrice(pkg.price, pkg.currency)}
                  </span>
                  <Link
                    href={`/packages/${pkg.slug}`}
                    className="rounded-lg bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary px-3.5 py-1.5 text-[12px] font-semibold"
                  >
                    Enquire
                  </Link>
                </div>
              </div>
            </article>
          ))}
          </div>
        )}
      </div>
    </main>
  );
}
