"use client";

import Link from "next/link";
import Image from "next/image";
import { useDestinationsQuery } from "@/hooks/useTravelQueries";
import EditableText from "@/components/editor/EditableText";

export function DestinationsPageClient() {
  const { data: destinations } = useDestinationsQuery();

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

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {destinations.map((dest, idx) => (
          <Link
            key={dest.slug}
            href="/packages"
            style={{ borderRadius: "var(--travel-card-radius, 1rem)" }}
            className="group border border-light-outline-variant/70 dark:border-dark-outline-variant/70 bg-light-surface-container-lowest dark:bg-dark-surface-container-low shadow-sm overflow-hidden flex flex-col"
          >
            <div className="relative h-52 w-full">
              <Image
                src={dest.image}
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
              <p className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {dest.tagline}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </main>
  );
}
