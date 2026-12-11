"use client";

import Link from "next/link";
import Image from "next/image";
import { MapPin } from "lucide-react";
import { usePackagesQuery } from "@/hooks/useTravelQueries";
import { formatPrice } from "@/lib/currency";
import type { Destination } from "@/types";

export function DestinationDetailClient({
  destination,
}: {
  destination: Destination;
}) {
  const {
    data: packages = [],
    isLoading,
    isError,
  } = usePackagesQuery(undefined, { destination: destination.slug });

  return (
    <main className="flex-1 w-full max-w-360 mx-auto px-6 lg:px-10 py-12 flex flex-col gap-8">
      <div className="rounded-2xl border border-light-outline-variant/70 dark:border-dark-outline-variant/70 bg-light-surface-container-lowest dark:bg-dark-surface-container-low shadow-sm overflow-hidden">
        <div className="relative h-64 sm:h-80">
          <Image
            src={destination.image || "/images/amalfi-coast.jpg"}
            alt={destination.name}
            fill
            priority
            sizes="(max-width: 1440px) 100vw, 1440px"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-linear-to-t from-black/70 via-black/20 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-8 flex flex-col gap-2">
            <span className="font-mono text-[12px] text-white/80 uppercase">
              {[destination.country, destination.region]
                .filter(Boolean)
                .join(" · ")}
            </span>
            <h1 className="font-display text-[30px] sm:text-[38px] font-bold text-white">
              {destination.name}
            </h1>
            <p className="text-[14px] text-white/85 max-w-2xl">
              {destination.tagline}
            </p>
            <div className="flex flex-wrap items-center gap-4 mt-2 font-mono text-[12px] text-white/80">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                BEST: {destination.bestTime}
              </span>
              <span>{destination.packageCount} PACKAGES</span>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-5">
        <div className="flex items-end justify-between border-b border-light-outline-variant/60 dark:border-dark-outline-variant/60 pb-3">
          <h2 className="font-display text-[22px] font-semibold text-light-on-surface dark:text-dark-on-surface">
            Packages in {destination.name}
          </h2>
          <span className="font-mono text-[12px] text-light-secondary dark:text-dark-secondary">
            {packages.length} ITINERARIES
          </span>
        </div>

        {isLoading ? (
          <div className="py-16 text-center text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Loading packages...
          </div>
        ) : isError ? (
          <div className="py-16 text-center text-[13px] text-red-500">
            Could not load packages right now. Please try again later.
          </div>
        ) : packages.length === 0 ? (
          <div className="py-16 text-center text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            No packages available for this destination yet.{" "}
            <Link href="/custom-trip" className="underline font-semibold">
              Plan a custom trip instead
            </Link>
            .
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {packages.map((pkg) => (
              <article
                key={pkg._id || pkg.slug}
                className="rounded-2xl border border-light-outline-variant/70 dark:border-dark-outline-variant/70 bg-light-surface-container-lowest dark:bg-dark-surface-container-low shadow-sm overflow-hidden flex flex-col"
              >
                <div className="relative h-44 w-full">
                  <Image
                    src={pkg.image || "/images/amalfi-coast.jpg"}
                    alt={pkg.title}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <span className="font-mono text-[12px] text-light-secondary dark:text-dark-secondary uppercase">
                      {pkg.days} DAYS ·{" "}
                      {pkg.destination?.name || pkg.country}
                    </span>
                    <h3 className="font-display text-[17px] font-semibold mt-1">
                      {pkg.title}
                    </h3>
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
