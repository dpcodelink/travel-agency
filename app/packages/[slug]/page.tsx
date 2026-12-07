import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { MessageCircle, Star } from "lucide-react";
import { PACKAGES, WHATSAPP_NUMBER } from "@/lib/travelData";

export function generateStaticParams() {
  return PACKAGES.map((pkg) => ({ slug: pkg.slug }));
}

const CAPRI_BOAT_IMG = "/images/capri-boat.jpg";
const RAVELLO_VILLA_IMG = "/images/ravello-villa.jpg";

export default function PackageDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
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
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const pkg = PACKAGES.find((p) => p.slug === slug);
  if (!pkg) notFound();

  return (
    <main className="flex-1 w-full max-w-[1440px] mx-auto px-6 lg:px-10 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Left Sticky Editorial Dossier & Booking Rail */}
      <aside className="lg:col-span-4 lg:sticky lg:top-24 flex flex-col gap-5">
        <div className="rounded-2xl border border-light-outline-variant/70 dark:border-dark-outline-variant/70 bg-light-surface-container-lowest dark:bg-dark-surface-container-low shadow-sm p-6 flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-[12px] text-light-secondary dark:text-dark-secondary uppercase">
                {pkg.duration} · {pkg.country}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-light-outline-variant/70 dark:border-dark-outline-variant/70 px-2.5 py-0.5 font-mono text-[12px] text-light-on-surface dark:text-dark-on-surface">
                <Star className="w-3 h-3 fill-current" aria-hidden="true" />
                <span>{pkg.rating} (142)</span>
              </span>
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
            <div className="flex items-baseline gap-1">
              <span className="font-display text-[28px] font-bold text-light-primary dark:text-dark-primary tabular-nums">
                ${pkg.price.toLocaleString()}
              </span>
              <span className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                / person
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Preferred Travel Month
              </span>
              <input
                type="text"
                placeholder="September 2027"
                className="rounded-lg border border-light-outline-variant/80 dark:border-dark-outline-variant/80 bg-light-surface-container-low dark:bg-dark-surface-container px-3.5 py-2.5 text-[13px]"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                WhatsApp Number
              </span>
              <input
                type="tel"
                placeholder="+1 (555) 234-5678"
                className="rounded-lg border border-light-outline-variant/80 dark:border-dark-outline-variant/80 bg-light-surface-container-low dark:bg-dark-surface-container px-3.5 py-2.5 text-[13px]"
              />
            </label>
            <Link
              href="/custom-trip"
              className="w-full rounded-xl bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary py-2.5 text-center text-[13px] font-semibold hover:opacity-90"
            >
              Request Proposal
            </Link>
            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                `Hello! I'm interested in the ${pkg.title} (${pkg.duration}) package.`,
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full rounded-xl bg-whatsapp text-on-whatsapp py-2.5 text-[13px] font-semibold inline-flex items-center justify-center gap-2 hover:opacity-90"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              <span>Chat on WhatsApp</span>
            </a>
          </div>
        </div>
      </aside>

      {/* Right Visual Story Column */}
      <div className="lg:col-span-8 flex flex-col gap-8">
        {/* Lead Feature Photograph */}
        <div className="relative h-80 sm:h-96 rounded-2xl border border-light-outline-variant/70 dark:border-dark-outline-variant/70 shadow-sm overflow-hidden">
          <img
            src={pkg.image}
            alt={pkg.title}
            className="w-full h-full object-cover"
          />
          <span className="absolute bottom-4 left-4 rounded-full bg-light-surface-container-lowest/95 dark:bg-dark-surface/95 text-light-on-surface dark:text-dark-on-surface px-4 py-1.5 font-mono text-[12px] border border-light-outline-variant/70 dark:border-dark-outline-variant/70 uppercase">
            {pkg.country} · {pkg.category} · {pkg.season}
          </span>
        </div>

        {/* Illustrated Day Chapters */}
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
            if (idx === 1 || idx === 2) {
              const chapterImg = idx === 1 ? CAPRI_BOAT_IMG : RAVELLO_VILLA_IMG;
              return (
                <article
                  key={item.day}
                  className="rounded-2xl border border-light-outline-variant/70 dark:border-dark-outline-variant/70 bg-light-surface-container-lowest dark:bg-dark-surface-container-low shadow-sm overflow-hidden grid grid-cols-1 sm:grid-cols-12"
                >
                  <div className="sm:col-span-5 min-h-[200px]">
                    <img
                      src={chapterImg}
                      alt={item.title}
                      className="w-full h-full object-cover"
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
                key={item.day}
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

        {/* Inclusions / Exclusions Ledger */}
        <section className="rounded-2xl border border-light-outline-variant/70 dark:border-dark-outline-variant/70 bg-light-surface-container-lowest dark:bg-dark-surface-container-low shadow-sm overflow-hidden grid grid-cols-1 sm:grid-cols-2">
          <div className="p-6 border-b sm:border-b-0 sm:border-r border-light-outline-variant/60 dark:border-dark-outline-variant/60 flex flex-col gap-2.5">
            <span className="font-mono text-[12px] text-light-secondary dark:text-dark-secondary">
              INCLUDED IN PACKAGE
            </span>
            {pkg.inclusions.map((inc) => (
              <span
                key={inc}
                className="text-[13px] text-light-on-surface dark:text-dark-on-surface"
              >
                • {inc}
              </span>
            ))}
          </div>
          <div className="p-6 flex flex-col gap-2.5">
            <span className="font-mono text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              EXCLUDED
            </span>
            {pkg.exclusions.map((exc) => (
              <span
                key={exc}
                className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant"
              >
                • {exc}
              </span>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
