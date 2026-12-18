import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Star } from "lucide-react";
import { PACKAGES } from "@/lib/travelData";
import { fetchPackageBySlug } from "@/lib/travelApi";
import { formatPrice } from "@/lib/currency";
import { PackageProposalForm } from "@/components/PackageProposalForm";

export function generateStaticParams() {
  return PACKAGES.map((pkg) => ({ slug: pkg.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; site?: string }>;
}): Promise<Metadata> {
  const { slug, site } = await params;
  const pkg = await fetchPackageBySlug(slug, site);
  if (!pkg) return { title: "Package Not Found" };
  return {
    title: pkg.title,
    description:
      pkg.summary ||
      `${pkg.days}-day curated itinerary in ${pkg.destination?.name || pkg.country}.`,
    openGraph: pkg.image ? { images: [{ url: pkg.image }] } : undefined,
  };
}

export default function PackageDetailPage({
  params,
}: {
  params: Promise<{ slug: string; site?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex-1 w-full max-w-[1440px] mx-auto px-6 lg:px-10 py-16 text-center text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Loading itinerary dossier...
        </div>
      }
    >
      <PackageDetailContent params={params} />
    </Suspense>
  );
}

async function PackageDetailContent({
  params,
}: {
  params: Promise<{ slug: string; site?: string }>;
}) {
  const { slug, site } = await params;
  const pkg = await fetchPackageBySlug(slug, site);
  if (!pkg) notFound();

  return (
    <main className="flex-1 w-full max-w-[1440px] mx-auto px-6 lg:px-10 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Left Sticky Editorial Dossier & Booking Rail */}
      <aside className="lg:col-span-4 lg:sticky lg:top-24 flex flex-col gap-5">
        <div className="rounded-2xl border border-light-outline-variant/70 dark:border-dark-outline-variant/70 bg-light-surface-container-lowest dark:bg-dark-surface-container-low shadow-sm p-6 flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[12px] text-light-secondary dark:text-dark-secondary uppercase">
                {pkg.duration} ·{" "}
                {pkg.destination?.name || pkg.country}
              </span>
              {pkg.rating ? (
                <span className="inline-flex items-center gap-1 rounded-full border border-light-outline-variant/70 dark:border-dark-outline-variant/70 px-2.5 py-0.5 font-mono text-[12px] text-light-on-surface dark:text-dark-on-surface">
                  <Star className="w-3 h-3 fill-current" aria-hidden="true" />
                  <span>
                    {pkg.rating}
                    {pkg.reviewsCount ? ` (${pkg.reviewsCount})` : ""}
                  </span>
                </span>
              ) : null}
            </div>
            <h1 className="font-display text-[26px] sm:text-[30px] leading-[1.18] font-bold text-light-on-surface dark:text-dark-on-surface">
              {pkg.title}
            </h1>
            <p className="text-[13px] leading-[20px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {pkg.summary}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-4 border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60">
            <div className="rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container p-3 flex flex-col gap-0.5">
              <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                PACE
              </span>
              <span className="text-[14px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                {pkg.pace === "Balanced" ? "Unhurried" : pkg.pace}
              </span>
            </div>
            <div className="rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container p-3 flex flex-col gap-0.5">
              <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                ACCOMMODATION
              </span>
              <span className="text-[14px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                {pkg.hotelTier}
              </span>
            </div>
          </div>

          <div className="pt-4 border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60 flex items-baseline justify-between">
            <span className="font-mono text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              STARTING FROM
            </span>
            <div className="flex items-baseline gap-1.5">
              {typeof pkg.originalPrice === "number" &&
              pkg.originalPrice > pkg.price ? (
                <span className="text-[14px] text-light-on-surface-variant line-through tabular-nums">
                  {formatPrice(pkg.originalPrice, pkg.currency)}
                </span>
              ) : null}
              <span className="font-display text-[28px] font-bold text-light-primary dark:text-dark-primary tabular-nums">
                {formatPrice(pkg.price, pkg.currency)}
              </span>
              <span className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {pkg.priceUnit || "per person"}
              </span>
            </div>
          </div>

          <PackageProposalForm
            packageTitle={pkg.title}
            packageSlug={pkg.slug}
            duration={pkg.duration}
          />
        </div>
      </aside>

      {/* Right Visual Story Column */}
      <div className="lg:col-span-8 flex flex-col gap-8">
        {/* Lead Feature Photograph */}
        <div className="relative h-80 sm:h-96 rounded-2xl border border-light-outline-variant/70 dark:border-dark-outline-variant/70 shadow-sm overflow-hidden">
          <Image
            src={pkg.image || "/images/amalfi-coast.jpg"}
            alt={pkg.title}
            fill
            priority
            loading="eager"
            sizes="(max-width: 1024px) 100vw, 66vw"
            className="object-cover"
          />
          <span className="absolute bottom-4 left-4 rounded-full bg-light-surface-container-lowest/95 dark:bg-dark-surface/95 text-light-on-surface dark:text-dark-on-surface px-4 py-1.5 font-mono text-[12px] border border-light-outline-variant/70 dark:border-dark-outline-variant/70 uppercase">
            {pkg.destination?.name || pkg.country} · {pkg.category}
            {pkg.tripType ? ` · ${pkg.tripType}` : ""}
            {pkg.season ? ` · ${pkg.season}` : ""}
            {pkg.groupSize ? ` · ${pkg.groupSize}` : ""}
          </span>
        </div>

        {/* Highlights */}
        {pkg.highlights && pkg.highlights.length > 0 && (
          <section className="rounded-2xl border border-light-outline-variant/70 dark:border-dark-outline-variant/70 bg-light-surface-container-lowest dark:bg-dark-surface-container-low shadow-sm p-6 flex flex-col gap-3">
            <span className="font-mono text-[12px] text-light-secondary dark:text-dark-secondary uppercase">
              JOURNEY HIGHLIGHTS
            </span>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {pkg.highlights.map((highlight, idx) => (
                <li
                  key={`${highlight}-${idx}`}
                  className="text-[13px] leading-[20px] text-light-on-surface dark:text-dark-on-surface"
                >
                  • {highlight}
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Illustrated Day Chapters */}
        {pkg.itinerary && pkg.itinerary.length > 0 && (
          <section className="flex flex-col gap-5">
            <div className="flex items-end justify-between border-b border-light-outline-variant/60 dark:border-dark-outline-variant/60 pb-3">
              <h2 className="font-display text-[22px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                Route Chapters
              </h2>
              <span className="font-mono text-[12px] text-light-secondary dark:text-dark-secondary">
                {pkg.days}-DAY ITINERARY
              </span>
            </div>

            {pkg.itinerary.map((item, idx) => {
              if (item.image) {
                return (
                  <article
                    key={`${item.day}-${item.title}-${idx}`}
                    className="rounded-2xl border border-light-outline-variant/70 dark:border-dark-outline-variant/70 bg-light-surface-container-lowest dark:bg-dark-surface-container-low shadow-sm overflow-hidden grid grid-cols-1 sm:grid-cols-12"
                  >
                    <div className="relative sm:col-span-5 min-h-[200px]">
                      <Image
                        src={item.image}
                        alt={item.title}
                        fill
                        sizes="(max-width: 640px) 100vw, 28vw"
                        className="object-cover"
                      />
                    </div>
                    <div className="sm:col-span-7 p-6 flex flex-col justify-center gap-2">
                      <span className="font-mono text-[12px] text-light-secondary dark:text-dark-secondary uppercase">
                        {item.day}
                      </span>
                      <h3 className="font-display text-[17px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                        {item.title}
                      </h3>
                      <p className="text-[13px] leading-[20px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {item.description}
                      </p>
                    </div>
                  </article>
                );
              }
              return (
                <article
                  key={`${item.day}-${item.title}-${idx}`}
                  className="rounded-2xl border border-light-outline-variant/70 dark:border-dark-outline-variant/70 bg-light-surface-container-lowest dark:bg-dark-surface-container-low shadow-sm p-6 flex flex-col gap-2"
                >
                  <span className="font-mono text-[12px] text-light-secondary dark:text-dark-secondary uppercase">
                    {item.day}
                  </span>
                  <h3 className="font-display text-[17px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                    {item.title}
                  </h3>
                  <p className="text-[13px] leading-[20px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {item.description}
                  </p>
                </article>
              );
            })}
          </section>
        )}

        {/* Inclusions / Exclusions Ledger */}
        {((pkg.inclusions && pkg.inclusions.length > 0) ||
          (pkg.exclusions && pkg.exclusions.length > 0)) && (
          <section className="rounded-2xl border border-light-outline-variant/70 dark:border-dark-outline-variant/70 bg-light-surface-container-lowest dark:bg-dark-surface-container-low shadow-sm overflow-hidden grid grid-cols-1 sm:grid-cols-2">
            <div className="p-6 border-b sm:border-b-0 sm:border-r border-light-outline-variant/60 dark:border-dark-outline-variant/60 flex flex-col gap-2.5">
              <span className="font-mono text-[12px] text-light-secondary dark:text-dark-secondary">
                INCLUDED IN PACKAGE
              </span>
              {pkg.inclusions && pkg.inclusions.length > 0 ? (
                pkg.inclusions.map((inc, idx) => (
                  <span
                    key={`${inc}-${idx}`}
                    className="text-[13px] text-light-on-surface dark:text-dark-on-surface"
                  >
                    • {inc}
                  </span>
                ))
              ) : (
                <span className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Custom inclusions shared in your itinerary proposal.
                </span>
              )}
            </div>
            <div className="p-6 flex flex-col gap-2.5">
              <span className="font-mono text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                EXCLUDED
              </span>
              {pkg.exclusions && pkg.exclusions.length > 0 ? (
                pkg.exclusions.map((exc, idx) => (
                  <span
                    key={`${exc}-${idx}`}
                    className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant"
                  >
                    • {exc}
                  </span>
                ))
              ) : (
                <span className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  No additional exclusions listed.
                </span>
              )}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
