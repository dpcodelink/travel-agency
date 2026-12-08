import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { fetchDestinations } from "@/lib/travelApi";

export default function DestinationsPage() {
  return (
    <main className="flex-1 w-full max-w-[1440px] mx-auto px-6 lg:px-10 py-12 flex flex-col gap-8">
      <div className="border-b border-light-outline-variant/60 dark:border-dark-outline-variant/60 pb-5">
        <span className="font-mono text-[12px] text-light-secondary dark:text-dark-secondary">
          REGIONAL ATLAS
        </span>
        <h1 className="font-display text-[28px] sm:text-[32px] font-bold mt-1">
          Destinations &amp; Best Seasons
        </h1>
      </div>

      <Suspense
        fallback={
          <div className="py-12 text-center text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Loading destinations...
          </div>
        }
      >
        <DestinationsGrid />
      </Suspense>
    </main>
  );
}

async function DestinationsGrid() {
  const destinations = await fetchDestinations();

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {destinations.map((dest, idx) => (
          <Link
            key={dest.slug}
            href="/packages"
            className="group rounded-2xl border border-light-outline-variant/70 dark:border-dark-outline-variant/70 bg-light-surface-container-lowest dark:bg-dark-surface-container-low shadow-sm overflow-hidden flex flex-col"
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
  );
}
