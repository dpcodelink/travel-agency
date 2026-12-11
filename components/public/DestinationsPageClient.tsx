"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowRight, MapPin } from "lucide-react";
import { useDestinationsQuery } from "@/hooks/useTravelQueries";
import EditableText from "@/components/editor/EditableText";
import { useEditMode } from "@/components/editor/EditModeContext";

export function DestinationsPageClient() {
  const { isEditMode } = useEditMode();
  const { data: destinations = [], isLoading, isError } =
    useDestinationsQuery();

  return (
    <main className="flex-1 w-full max-w-[1440px] mx-auto px-6 lg:px-10 py-12 flex flex-col gap-8">
      <div className="border-b border-light-outline-variant/60 dark:border-dark-outline-variant/60 pb-5">
        <EditableText
          propId="destinationsPageKicker"
          fallback="REGIONAL ATLAS"
          className="font-mono text-[12px] text-light-secondary dark:text-dark-secondary"
        />
        <EditableText
          as="h1"
          propId="destinationsPageTitle"
          fallback="Destinations & Best Seasons"
          className="font-display text-[28px] sm:text-[32px] font-bold mt-1 text-light-on-surface dark:text-dark-on-surface"
        />
      </div>

      {isLoading ? (
        <div className="py-16 text-center text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Loading destinations...
        </div>
      ) : isError ? (
        <div className="py-16 text-center text-[13px] text-red-500">
          Could not load destinations right now. Please try again later.
        </div>
      ) : destinations.length === 0 ? (
        <div
          style={{ borderRadius: "var(--travel-card-radius, 1rem)" }}
          className="border border-light-outline-variant/70 dark:border-dark-outline-variant/70 bg-light-surface-container-lowest dark:bg-dark-surface-container-low shadow-sm p-10 sm:p-14 text-center flex flex-col items-center gap-4"
        >
          <span className="w-12 h-12 rounded-2xl bg-light-surface-container-low dark:bg-dark-surface-container text-light-secondary dark:text-dark-secondary flex items-center justify-center">
            <MapPin className="w-5 h-5" aria-hidden="true" />
          </span>
          <div className="flex flex-col gap-1.5 max-w-md">
            <h2 className="font-display text-[20px] font-semibold text-light-on-surface dark:text-dark-on-surface">
              New Regional Guides Coming Soon
            </h2>
            <p className="text-[13px] leading-[20px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Our travel editors are preparing our upcoming destination atlas.
              Already have a place in mind? Let our specialists design a bespoke
              route around your dates.
            </p>
            {isEditMode && (
              <span className="font-mono text-[11px] text-amber-600 dark:text-amber-400 mt-1">
                Editor note: Add destinations in the Destinations module to
                display them here.
              </span>
            )}
          </div>
          <Link
            href="/custom-trip"
            style={{ borderRadius: "var(--travel-btn-radius, 0.5rem)" }}
            className="inline-flex items-center gap-2 bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary px-5 py-2.5 text-[13px] font-semibold hover:opacity-90 transition-opacity"
          >
            <span>Plan a Custom Trip</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {destinations.map((dest, idx) => (
            <Link
              key={dest._id || dest.slug}
              href={`/destinations/${dest.slug}`}
              style={{ borderRadius: "var(--travel-card-radius, 1rem)" }}
              className="group border border-light-outline-variant/70 dark:border-dark-outline-variant/70 bg-light-surface-container-lowest dark:bg-dark-surface-container-low shadow-sm overflow-hidden flex flex-col"
            >
              <div className="relative h-52 w-full">
                <Image
                  src={dest.image || "/images/amalfi-coast.jpg"}
                  alt={dest.name}
                  fill
                  loading={idx < 3 ? "eager" : undefined}
                  sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  className="object-cover"
                />
              </div>
              <div className="p-6 flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[12px] text-light-secondary dark:text-dark-secondary uppercase">
                    BEST: {dest.bestTime}
                  </span>
                  <span className="font-mono text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {dest.packageCount} PACKAGES
                  </span>
                </div>
                <h2 className="font-display text-[22px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                  {dest.name}
                </h2>
                {dest.country || dest.region ? (
                  <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase">
                    {[dest.country, dest.region].filter(Boolean).join(" · ")}
                  </span>
                ) : null}
                <p className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {dest.tagline}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
