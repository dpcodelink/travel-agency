"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Compass } from "lucide-react";
import { CustomSelect } from "@/components/CustomSelect";
import { SearchableSelect } from "@/components/common/SearchableSelect";
import {
  useDestinationsQuery,
  usePackagesQuery,
} from "@/hooks/useTravelQueries";
import { formatPrice } from "@/lib/currency";
import {
  BUDGET_BOUNDS,
  DURATION_BOUNDS,
  matchPresetKey,
  setRangeParams,
} from "@/lib/packageFilters";
import { useEditMode } from "@/components/editor/EditModeContext";

export function PackagesExplorer() {
  const router = useRouter();
  const { isEditMode, siteData } = useEditMode();
  const {
    data: packages = [],
    isLoading,
    isError,
  } = usePackagesQuery();
  const { data: destinations = [] } = useDestinationsQuery();
  const searchParams = useSearchParams();
  const currency =
    (siteData as { currency?: string } | undefined)?.currency || "INR";

  const initialQuery = searchParams.get("q") || "";
  const initialStyle = searchParams.get("style") || "";
  const initialRegion = searchParams.get("destination") || "All Regions";

  const initialTripTypeParam = searchParams.get("type") || "";
  const initialTripType =
    initialTripTypeParam.toLowerCase() === "domestic"
      ? "Domestic"
      : initialTripTypeParam.toLowerCase() === "international"
        ? "International"
        : "All Types";

  const initialMinDays = searchParams.get("minDays") || "";
  const initialMaxDays = searchParams.get("maxDays") || "";
  const matchedDuration = matchPresetKey(
    DURATION_BOUNDS,
    initialMinDays,
    initialMaxDays,
  );
  const initialDuration = matchedDuration
    ? matchedDuration
    : initialMinDays || initialMaxDays
      ? "Custom"
      : "Any Duration";
  const initCustomMinDays = initialDuration === "Custom" ? initialMinDays : "";
  const initCustomMaxDays = initialDuration === "Custom" ? initialMaxDays : "";

  const initialMinBudget = searchParams.get("minBudget") || "";
  const initialMaxBudget = searchParams.get("maxBudget") || "";
  const matchedBudget = matchPresetKey(
    BUDGET_BOUNDS,
    initialMinBudget,
    initialMaxBudget,
  );
  const initialBudget = matchedBudget
    ? matchedBudget
    : initialMinBudget || initialMaxBudget
      ? "Custom"
      : "All Tiers";
  const initCustomMinBudget = initialBudget === "Custom" ? initialMinBudget : "";
  const initCustomMaxBudget = initialBudget === "Custom" ? initialMaxBudget : "";

  const [regionFilter, setRegionFilter] = useState(initialRegion);
  const [durationFilter, setDurationFilter] = useState(initialDuration);
  const [customMinDays, setCustomMinDays] = useState(initCustomMinDays);
  const [customMaxDays, setCustomMaxDays] = useState(initCustomMaxDays);
  const [budgetFilter, setBudgetFilter] = useState(initialBudget);
  const [customMinBudget, setCustomMinBudget] = useState(initCustomMinBudget);
  const [customMaxBudget, setCustomMaxBudget] = useState(initCustomMaxBudget);
  const [tripTypeFilter, setTripTypeFilter] = useState(initialTripType);
  const [searchFilter, setSearchFilter] = useState(initialQuery);

  const [applied, setApplied] = useState({
    region: initialRegion,
    duration: initialDuration,
    customMinDays: initCustomMinDays,
    customMaxDays: initCustomMaxDays,
    budget: initialBudget,
    customMinBudget: initCustomMinBudget,
    customMaxBudget: initCustomMaxBudget,
    tripType: initialTripType,
    search: initialQuery,
  });

  const resolvedRegion =
    destinations.find(
      (d) =>
        d.slug?.toLowerCase() === regionFilter.toLowerCase() ||
        d.name?.toLowerCase() === regionFilter.toLowerCase(),
    )?.name || regionFilter;

  const regionOptions = [
    "All Regions",
    ...Array.from(
      new Set([
        ...destinations.map((d) => d.name),
        ...packages.map((pkg) => pkg.region).filter(Boolean),
      ]),
    ),
  ];

  const budgetOptions = [
    { value: "All Tiers", label: "All Tiers" },
    {
      value: "2000-3500",
      label: `${formatPrice(2000, currency)} – ${formatPrice(3500, currency)}`,
    },
    {
      value: "3500-6000",
      label: `${formatPrice(3500, currency)} – ${formatPrice(6000, currency)}`,
    },
    { value: "6000+", label: `${formatPrice(6000, currency)}+` },
    { value: "Custom", label: "Custom" },
  ];

  const filtered = packages.filter((pkg) => {
    if (applied.search) {
      const q = applied.search.toLowerCase();
      const haystack = `${pkg.title} ${pkg.country} ${pkg.region} ${pkg.category}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    if (initialStyle && pkg.category?.toLowerCase() !== initialStyle.toLowerCase()) {
      return false;
    }
    if (applied.region !== "All Regions") {
      const target = applied.region.toLowerCase();
      const matchesDestination =
        pkg.destination?.name?.toLowerCase() === target ||
        pkg.destination?.slug?.toLowerCase() === target;
      const matchesRegion = pkg.region?.toLowerCase() === target;
      if (!matchesDestination && !matchesRegion) return false;
    }

    if (applied.tripType !== "All Types" && pkg.tripType !== applied.tripType)
      return false;

    const durationPreset = DURATION_BOUNDS[applied.duration];
    if (durationPreset) {
      if (durationPreset.min !== undefined && pkg.days < durationPreset.min)
        return false;
      if (durationPreset.max !== undefined && pkg.days > durationPreset.max)
        return false;
    } else if (applied.duration === "Custom") {
      if (applied.customMinDays && pkg.days < Number(applied.customMinDays)) {
        return false;
      }
      if (
        applied.customMaxDays &&
        Number(applied.customMaxDays) > 0 &&
        pkg.days > Number(applied.customMaxDays)
      ) {
        return false;
      }
    }

    const budgetPreset = BUDGET_BOUNDS[applied.budget];
    if (budgetPreset) {
      if (budgetPreset.min !== undefined && pkg.price < budgetPreset.min)
        return false;
      if (budgetPreset.max !== undefined && pkg.price > budgetPreset.max)
        return false;
    } else if (applied.budget === "Custom") {
      if (applied.customMinBudget && pkg.price < Number(applied.customMinBudget)) {
        return false;
      }
      if (
        applied.customMaxBudget &&
        Number(applied.customMaxBudget) > 0 &&
        pkg.price > Number(applied.customMaxBudget)
      ) {
        return false;
      }
    }

    return true;
  });

  const hasActiveFilters =
    Boolean(initialStyle) ||
    regionFilter !== "All Regions" ||
    durationFilter !== "Any Duration" ||
    budgetFilter !== "All Tiers" ||
    tripTypeFilter !== "All Types" ||
    Boolean(searchFilter.trim()) ||
    applied.region !== "All Regions" ||
    applied.duration !== "Any Duration" ||
    applied.budget !== "All Tiers" ||
    applied.tripType !== "All Types" ||
    Boolean(applied.search);

  const resetFilters = () => {
    setRegionFilter("All Regions");
    setDurationFilter("Any Duration");
    setCustomMinDays("");
    setCustomMaxDays("");
    setBudgetFilter("All Tiers");
    setCustomMinBudget("");
    setCustomMaxBudget("");
    setTripTypeFilter("All Types");
    setSearchFilter("");
    setApplied({
      region: "All Regions",
      duration: "Any Duration",
      customMinDays: "",
      customMaxDays: "",
      budget: "All Tiers",
      customMinBudget: "",
      customMaxBudget: "",
      tripType: "All Types",
      search: "",
    });
    router.replace("/packages", { scroll: false });
  };

  return (
    <main className="flex-1 w-full max-w-360 mx-auto px-6 lg:px-10 py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Left Sticky Filter Sidebar */}
      <aside className="lg:col-span-3 rounded-2xl border border-light-outline-variant/70 dark:border-dark-outline-variant/70 bg-light-surface-container-lowest dark:bg-dark-surface-container-low shadow-sm p-6 h-fit flex flex-col gap-5">
        <div className="flex items-center justify-between gap-2">
          <span className="font-mono text-[12px] text-light-secondary dark:text-dark-secondary">
            FILTER ARCHIVE
          </span>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-primary dark:hover:text-dark-primary transition-colors"
            >
              Clear all
            </button>
          )}
        </div>
        <label className="flex flex-col gap-1.5">
          <span className="text-[12px] font-semibold">Search</span>
          <input
            type="text"
            value={searchFilter}
            onChange={(e) => setSearchFilter(e.target.value)}
            placeholder="Destination, country, or trip..."
            className="w-full rounded-lg border border-light-outline-variant/80 dark:border-dark-outline-variant/80 bg-light-surface-container-low dark:bg-dark-surface-container px-3 py-2 text-[13px]"
          />
        </label>
        <div className="flex flex-col gap-1.5">
          <span className="text-[12px] font-semibold">Destination</span>
          <SearchableSelect
            value={resolvedRegion}
            onChange={setRegionFilter}
            options={regionOptions}
            placeholder="All Regions"
            searchPlaceholder="Search destination..."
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
            options={["Any Duration", "5 – 7 Days", "8 – 12 Days", "14+ Days", "Custom"]}
          />
          {durationFilter === "Custom" && (
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                min={1}
                value={customMinDays}
                onChange={(e) => setCustomMinDays(e.target.value)}
                placeholder="Min days"
                className="w-full rounded-lg border border-light-outline-variant/80 dark:border-dark-outline-variant/80 bg-light-surface-container-low dark:bg-dark-surface-container px-3 py-2 text-[13px]"
              />
              <input
                type="number"
                min={1}
                value={customMaxDays}
                onChange={(e) => setCustomMaxDays(e.target.value)}
                placeholder="Max days"
                className="w-full rounded-lg border border-light-outline-variant/80 dark:border-dark-outline-variant/80 bg-light-surface-container-low dark:bg-dark-surface-container px-3 py-2 text-[13px]"
              />
            </div>
          )}
        </div>
        <div className="flex flex-col gap-1.5">
          <span className="text-[12px] font-semibold">Budget</span>
          <CustomSelect
            ariaLabel="Budget"
            value={budgetFilter}
            onChange={setBudgetFilter}
            options={budgetOptions}
          />
          {budgetFilter === "Custom" && (
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                min={0}
                value={customMinBudget}
                onChange={(e) => setCustomMinBudget(e.target.value)}
                placeholder="Min budget"
                className="w-full rounded-lg border border-light-outline-variant/80 dark:border-dark-outline-variant/80 bg-light-surface-container-low dark:bg-dark-surface-container px-3 py-2 text-[13px]"
              />
              <input
                type="number"
                min={0}
                value={customMaxBudget}
                onChange={(e) => setCustomMaxBudget(e.target.value)}
                placeholder="Max budget"
                className="w-full rounded-lg border border-light-outline-variant/80 dark:border-dark-outline-variant/80 bg-light-surface-container-low dark:bg-dark-surface-container px-3 py-2 text-[13px]"
              />
            </div>
          )}
        </div>
        <button
          type="button"
          onClick={() => {
            const nextApplied = {
              region: resolvedRegion,
              duration: durationFilter,
              customMinDays: customMinDays.trim(),
              customMaxDays: customMaxDays.trim(),
              budget: budgetFilter,
              customMinBudget: customMinBudget.trim(),
              customMaxBudget: customMaxBudget.trim(),
              tripType: tripTypeFilter,
              search: searchFilter.trim(),
            };
            setApplied(nextApplied);

            const params = new URLSearchParams();
            if (nextApplied.search) params.set("q", nextApplied.search);
            if (initialStyle) params.set("style", initialStyle);
            if (nextApplied.region !== "All Regions") {
              const matched = destinations.find(
                (d) => d.name === nextApplied.region,
              );
              params.set("destination", matched?.slug || nextApplied.region);
            }
            if (nextApplied.tripType !== "All Types") {
              params.set("type", nextApplied.tripType.toLowerCase());
            }

            setRangeParams(
              params,
              "minDays",
              "maxDays",
              DURATION_BOUNDS[nextApplied.duration] ??
              (nextApplied.duration === "Custom"
                ? {
                  min: nextApplied.customMinDays
                    ? Number(nextApplied.customMinDays)
                    : undefined,
                  max: nextApplied.customMaxDays
                    ? Number(nextApplied.customMaxDays)
                    : undefined,
                }
                : undefined),
            );
            setRangeParams(
              params,
              "minBudget",
              "maxBudget",
              BUDGET_BOUNDS[nextApplied.budget] ??
              (nextApplied.budget === "Custom"
                ? {
                  min: nextApplied.customMinBudget
                    ? Number(nextApplied.customMinBudget)
                    : undefined,
                  max: nextApplied.customMaxBudget
                    ? Number(nextApplied.customMaxBudget)
                    : undefined,
                }
                : undefined),
            );

            const qs = params.toString();
            router.replace(qs ? `/packages?${qs}` : "/packages", {
              scroll: false,
            });
          }}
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
                onClick={resetFilters}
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
