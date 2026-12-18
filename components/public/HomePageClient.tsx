"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ChevronDown,
  Phone,
  Mail,
  Clock,
  ArrowRight,
  Star,
  Compass,
  MapPin,
  Calendar,
  HelpCircle,
} from "lucide-react";
import { HeroSearchBar } from "@/components/HeroSearchBar";
import { StyleChipsBar } from "@/components/StyleChipsBar";
import { HomeInquiryForm } from "@/components/HomeInquiryForm";
import EditableText from "@/components/editor/EditableText";
import EditableImage from "@/components/editor/EditableImage";
import { EditableSectionWrapper } from "@/components/editor/EditableSectionWrapper";
import { useEditMode } from "@/components/editor/EditModeContext";
import {
  useFeaturedDestinationsQuery,
  useFeaturedPackagesQuery,
  useSeasonalDealPackagesQuery,
  useReviewsQuery,
  useFaqsQuery,
  useFeaturesQuery,
} from "@/hooks/useTravelQueries";
import { formatPrice } from "@/lib/currency";

export function HomePageClient() {
  const { isEditMode, siteData } = useEditMode();
  const [expandedReviews, setExpandedReviews] = useState<Record<string, boolean>>({});
  const { data: featuredPackages = [], isLoading: packagesLoading } =
    useFeaturedPackagesQuery();
  const { data: dealPackages = [] } = useSeasonalDealPackagesQuery();
  const {
    data: popularDestinations = [],
    isLoading: destinationsLoading,
    isError: destinationsError,
  } = useFeaturedDestinationsQuery();
  const { data: reviews = [] } = useReviewsQuery();
  const { data: faqs = [] } = useFaqsQuery();
  const { data: features = [] } = useFeaturesQuery();

  const leadPackage = featuredPackages[0];
  const sidePackages = featuredPackages.slice(1, 3);

  return (
    <main className="flex-1 flex flex-col">
      {/* Full-Width Edge-to-Edge Hero + Integrated Tabbed Search */}
      <EditableSectionWrapper
        title="Hero Banner & Search"
        sectionKey="hero"
        hasMedia
        onOpenMedia={() => {
          document.getElementById("travel-hero-bg-upload")?.click();
        }}
      >
        <section className="relative w-full min-h-[520px] flex flex-col justify-between py-12 px-6 lg:px-10 overflow-hidden">
          <EditableImage
            propId="heroImage"
            inputId="travel-hero-bg-upload"
            fallbackSrc="/images/amalfi-coast.jpg"
            alt="Amalfi Coast editorial coastal cliffside"
            className="absolute inset-0 w-full h-full"
            imageClassName="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/45 to-black/80 pointer-events-none" />

          <div className="relative z-10 w-full max-w-[1440px] mx-auto flex flex-col items-center justify-between gap-8 flex-1 pointer-events-none">
            <EditableText
              propId="heroBadge"
              fallback="ISSUE NO. 14 · 2027 COASTAL & ALPINE COLLECTION"
              className="pointer-events-auto rounded-full bg-white/90 text-zinc-900 px-4 py-1 text-[12px] font-semibold tracking-[0.3px]"
            />

            <div className="pointer-events-auto max-w-3xl mx-auto text-center flex flex-col gap-3">
              <EditableText
                as="h1"
                propId="heroTitle"
                fallback="Journeys written in unhurried detail."
                className="font-display text-[32px] sm:text-[44px] leading-[1.14] tracking-[-0.8px] font-bold text-white text-balance"
              />
              <EditableText
                as="p"
                propId="heroSubtitle"
                fallback="Handpicked coastal retreats, alpine rail routes, and private local hosts across 34 countries — curated end-to-end by Atlas & Tide."
                className="text-[15px] leading-[23px] text-white/90 max-w-2xl mx-auto"
              />
            </div>

            <div className="w-full pointer-events-auto">
              <HeroSearchBar />
            </div>
          </div>
        </section>
      </EditableSectionWrapper>

      {/* Full-Width Trip Categories Strip */}
      <EditableSectionWrapper
        title="Trip Style Filter Strip"
        sectionKey="styleChips"
      >
        <StyleChipsBar />
      </EditableSectionWrapper>

      {/* Featured Packages (Dynamic from Packages Module) */}
      <EditableSectionWrapper
        title="Featured Journeys"
        sectionKey="featuredPackages"
      >
        <section className="w-full max-w-[1440px] mx-auto px-6 lg:px-10 py-14 flex flex-col gap-6">
          <div className="flex items-end justify-between gap-4 border-b border-light-outline-variant/60 dark:border-dark-outline-variant/60 pb-4">
            <div>
              <span className="font-mono text-[12px] text-light-secondary dark:text-dark-secondary block">
                01 / FEATURED PACKAGES
              </span>
              <EditableText
                as="h2"
                propId="featuredTitle"
                fallback="Featured Journeys"
                className="font-display text-[26px] sm:text-[30px] font-bold tracking-[-0.5px] text-light-on-surface dark:text-dark-on-surface mt-0.5"
              />
            </div>
            <Link
              href="/packages"
              className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-light-secondary dark:text-dark-secondary hover:underline"
            >
              <EditableText
                propId="featuredCtaLabel"
                fallback="View All Packages"
              />
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>

          {packagesLoading ? (
            <div className="rounded-2xl border border-light-outline-variant/60 dark:border-dark-outline-variant/60 bg-light-surface-container-low/50 dark:bg-dark-surface-container-low/50 p-10 text-center text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Loading featured journeys...
            </div>
          ) : !leadPackage ? (
            <div
              style={{ borderRadius: "var(--travel-card-radius, 1rem)" }}
              className="border border-light-outline-variant/70 dark:border-dark-outline-variant/70 bg-light-surface-container-lowest dark:bg-dark-surface-container-low shadow-sm p-8 sm:p-12 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6"
            >
              <div className="flex items-start gap-4 max-w-xl">
                <span className="w-11 h-11 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container text-light-primary dark:text-dark-primary flex items-center justify-center shrink-0">
                  <Compass className="w-5 h-5" aria-hidden="true" />
                </span>
                <div className="flex flex-col gap-1">
                  <h3 className="font-display text-[19px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                    Curated Journeys Available on Request
                  </h3>
                  <p className="text-[13px] leading-[20px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Our regional specialists are finalizing this season&apos;s
                    signature departures. Share your travel dates for a private
                    itinerary tailored to your pace.
                  </p>
                  {isEditMode && (
                    <span className="font-mono text-[11px] text-amber-600 dark:text-amber-400 mt-1">
                      Editor note: Add packages in the Packages module to
                      populate this section.
                    </span>
                  )}
                </div>
              </div>
              <Link
                href="/custom-trip"
                style={{ borderRadius: "var(--travel-btn-radius, 0.5rem)" }}
                className="inline-flex items-center gap-2 bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary px-5 py-2.5 text-[13px] font-semibold shrink-0 hover:opacity-90 transition-opacity"
              >
                <span>Plan a Custom Trip</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              <Link
                href={`/packages/${leadPackage.slug}`}
                style={{ borderRadius: "var(--travel-card-radius, 1rem)" }}
                className={`group ${sidePackages.length > 0 ? "lg:col-span-7" : "lg:col-span-12"} border border-light-outline-variant/70 dark:border-dark-outline-variant/70 bg-light-surface-container-lowest dark:bg-dark-surface-container-low shadow-sm overflow-hidden flex flex-col justify-between`}
              >
                <div className="relative h-80 overflow-hidden">
                  <Image
                    src={leadPackage.image || "/images/amalfi-coast.jpg"}
                    alt={leadPackage.title}
                    fill
                    loading="eager"
                    sizes="(max-width: 1024px) 100vw, 58vw"
                    className="object-cover transition-transform duration-200 group-hover:scale-105"
                  />
                  <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2">
                    <span className="rounded-full bg-light-surface-container-lowest/95 dark:bg-dark-surface/95 text-light-on-surface dark:text-dark-on-surface px-3.5 py-1 font-mono text-[12px] border border-light-outline-variant/70 dark:border-dark-outline-variant/70 uppercase">
                      {leadPackage.badge || "Featured"} · {leadPackage.days} DAYS
                    </span>
                    {leadPackage.rating ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-light-surface-container-lowest/95 dark:bg-dark-surface/95 text-light-on-surface dark:text-dark-on-surface px-3 py-1 font-mono text-[12px] border border-light-outline-variant/70 dark:border-dark-outline-variant/70">
                        <Star className="w-3 h-3 fill-current" aria-hidden="true" />
                        <span>
                          {leadPackage.rating}
                          {leadPackage.reviewsCount
                            ? ` (${leadPackage.reviewsCount})`
                            : ""}
                        </span>
                      </span>
                    ) : null}
                  </div>
                </div>
                <div className="p-6 flex flex-col gap-4 flex-1 justify-between">
                  <div className="flex flex-col gap-1.5">
                    <span className="font-mono text-[12px] text-light-secondary dark:text-dark-secondary uppercase">
                      {leadPackage.destination?.name ||
                        leadPackage.country}{" "}
                      · {leadPackage.category}
                    </span>
                    <h3 className="font-display text-[22px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                      {leadPackage.title}
                    </h3>
                    <p className="text-[13px] leading-[20px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {leadPackage.summary}
                    </p>
                  </div>
                  <div className="pt-4 border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60 flex items-center justify-between gap-4">
                    <div className="flex items-baseline gap-1.5">
                      <span className="font-display text-[17px] font-semibold text-light-primary dark:text-dark-primary tabular-nums">
                        {formatPrice(leadPackage.price, leadPackage.currency)}
                      </span>
                      <span className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {leadPackage.priceUnit || "per person"}
                      </span>
                    </div>
                    <span
                      style={{
                        borderRadius: "var(--travel-btn-radius, 0.5rem)",
                      }}
                      className="inline-flex items-center gap-1.5 bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary px-4 py-2 text-[12px] font-semibold group-hover:opacity-90 transition-opacity"
                    >
                      <span>Explore Itinerary</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                  </div>
                </div>
              </Link>

              <div className="lg:col-span-5 grid grid-rows-2 gap-6">
                {sidePackages.map((pkg) => (
                  <Link
                    key={pkg._id || pkg.slug}
                    href={`/packages/${pkg.slug}`}
                    style={{ borderRadius: "var(--travel-card-radius, 1rem)" }}
                    className="group border border-light-outline-variant/70 dark:border-dark-outline-variant/70 bg-light-surface-container-lowest dark:bg-dark-surface-container-low shadow-sm grid grid-cols-12 overflow-hidden"
                  >
                    <div className="col-span-5 relative overflow-hidden min-h-[210px]">
                      <Image
                        src={pkg.image || "/images/kyoto-ryokan.jpg"}
                        alt={pkg.title}
                        fill
                        loading="eager"
                        sizes="(max-width: 1024px) 42vw, 20vw"
                        className="object-cover transition-transform duration-200 group-hover:scale-105"
                      />
                      {pkg.rating ? (
                        <span className="inline-flex items-center gap-1 absolute top-3 left-3 rounded-full bg-light-surface-container-lowest/95 dark:bg-dark-surface/95 text-light-on-surface dark:text-dark-on-surface px-2.5 py-0.5 font-mono text-[12px] border border-light-outline-variant/70 dark:border-dark-outline-variant/70">
                          <Star
                            className="w-3 h-3 fill-current"
                            aria-hidden="true"
                          />
                          <span>{pkg.rating}</span>
                        </span>
                      ) : null}
                    </div>
                    <div className="col-span-7 p-5 flex flex-col justify-between gap-3">
                      <div className="flex flex-col gap-1">
                        <span className="font-mono text-[12px] text-light-secondary dark:text-dark-secondary uppercase">
                          {pkg.days} DAYS ·{" "}
                          {pkg.destination?.name || pkg.country}
                        </span>
                        <h3 className="font-display text-[17px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                          {pkg.title}
                        </h3>
                        <p className="text-[13px] leading-[20px] text-light-on-surface-variant dark:text-dark-on-surface-variant line-clamp-2">
                          {pkg.summary}
                        </p>
                      </div>
                      <div className="pt-3 border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60 flex items-center justify-between gap-2">
                        <span className="text-[15px] font-semibold text-light-primary dark:text-dark-primary tabular-nums">
                          From {formatPrice(pkg.price, pkg.currency)}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-light-secondary dark:text-dark-secondary group-hover:underline">
                          <span>View</span>
                          <ArrowRight
                            className="w-3.5 h-3.5"
                            aria-hidden="true"
                          />
                        </span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </section>
      </EditableSectionWrapper>

      {/* Curated Regions (Dynamic from Destinations Module) */}
      <EditableSectionWrapper
        title="Popular Destinations"
        sectionKey="destinations"
      >
        <section className="w-full max-w-[1440px] mx-auto px-6 lg:px-10 pb-14 flex flex-col gap-6">
          <div className="flex items-end justify-between border-b border-light-outline-variant/60 dark:border-dark-outline-variant/60 pb-4">
            <EditableText
              as="h2"
              propId="destinationsTitle"
              fallback="Popular Destinations"
              className="font-display text-[26px] sm:text-[30px] font-bold text-light-on-surface dark:text-dark-on-surface"
            />
            <Link
              href="/destinations"
              className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-light-secondary dark:text-dark-secondary hover:underline"
            >
              <EditableText
                propId="destinationsCtaLabel"
                fallback="All Destinations"
              />
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>

          {destinationsLoading ? (
            <div className="rounded-2xl border border-light-outline-variant/60 dark:border-dark-outline-variant/60 bg-light-surface-container-low/50 dark:bg-dark-surface-container-low/50 p-10 text-center text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Loading destinations...
            </div>
          ) : destinationsError ? (
            <div className="rounded-2xl border border-light-outline-variant/60 dark:border-dark-outline-variant/60 bg-light-surface-container-low/50 dark:bg-dark-surface-container-low/50 p-10 text-center text-[13px] text-red-500">
              Could not load destinations right now.
            </div>
          ) : popularDestinations.length === 0 ? (
            <div
              style={{ borderRadius: "var(--travel-card-radius, 1rem)" }}
              className="border border-light-outline-variant/70 dark:border-dark-outline-variant/70 bg-light-surface-container-lowest dark:bg-dark-surface-container-low shadow-sm p-8 sm:p-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6"
            >
              <div className="flex items-start gap-4 max-w-xl">
                <span className="w-11 h-11 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container text-light-secondary dark:text-dark-secondary flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5" aria-hidden="true" />
                </span>
                <div className="flex flex-col gap-1">
                  <h3 className="font-display text-[19px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                    Bespoke Routes Across 34 Countries
                  </h3>
                  <p className="text-[13px] leading-[20px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Tell our desk where you dream of going next and we will pair
                    you with vetted local hosts and boutique stays.
                  </p>
                  {isEditMode && (
                    <span className="font-mono text-[11px] text-amber-600 dark:text-amber-400 mt-1">
                      Editor note: Add destinations in the Destinations module
                      to populate this grid.
                    </span>
                  )}
                </div>
              </div>
              <Link
                href="/custom-trip"
                style={{ borderRadius: "var(--travel-btn-radius, 0.5rem)" }}
                className="inline-flex items-center gap-2 border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface px-5 py-2.5 text-[13px] font-semibold shrink-0 hover:opacity-85 transition-opacity"
              >
                <span>Request a Destination</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {popularDestinations.map((dest) => (
                <Link
                  key={dest._id || dest.slug}
                  href={`/destinations/${dest.slug}`}
                  style={{ borderRadius: "var(--travel-card-radius, 1rem)" }}
                  className="group border border-light-outline-variant/70 dark:border-dark-outline-variant/70 bg-light-surface-container-lowest dark:bg-dark-surface-container-low shadow-sm overflow-hidden"
                >
                  <div className="relative h-48 overflow-hidden">
                    <Image
                      src={dest.image || "/images/bali-ubud.jpg"}
                      alt={dest.name}
                      fill
                      loading="eager"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      className="object-cover transition-transform duration-200 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-5 flex items-center justify-between gap-2">
                    <span className="font-display text-[17px] font-semibold text-light-on-surface dark:text-dark-on-surface truncate">
                      {dest.name}
                    </span>
                    <span className="font-mono text-[12px] text-light-secondary dark:text-dark-secondary shrink-0">
                      {dest.packageCount} TRIPS
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </EditableSectionWrapper>

      {/* Full-Bleed Why Travelers Choose Us Band */}
      <EditableSectionWrapper
        title="Why Travelers Choose Us"
        sectionKey="whyChooseUs"
      >
        <section className="w-full bg-light-surface-container-low/80 dark:bg-dark-surface-container-low border-y border-light-outline-variant/60 dark:border-dark-outline-variant/60 py-14">
          <div className="w-full max-w-[1440px] mx-auto px-6 lg:px-10 flex flex-col gap-6">
            <div className="flex flex-col gap-1">
              <EditableText
                as="h2"
                propId="whyTitle"
                fallback="Why Travelers Choose Us"
                className="font-display text-[26px] sm:text-[30px] font-bold text-light-on-surface dark:text-dark-on-surface"
              />
              <EditableText
                as="p"
                propId="whySubtitle"
                fallback="Independent boutique planning backed by verified local partners."
                className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant"
              />
            </div>
            {features.length === 0 ? (
              <div
                style={{ borderRadius: "var(--travel-card-radius, 1rem)" }}
                className="border border-light-outline-variant/70 dark:border-dark-outline-variant/70 bg-light-surface-container-lowest dark:bg-dark-surface-container-low shadow-sm p-8 sm:p-10 text-center flex flex-col items-center gap-4"
              >
                <span className="w-12 h-12 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container text-light-secondary dark:text-dark-secondary flex items-center justify-center">
                  <Star className="w-5 h-5" aria-hidden="true" />
                </span>
                <div className="flex flex-col gap-1 max-w-md">
                  <h3 className="font-display text-[20px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                    Coming Soon
                  </h3>
                  <p className="text-[13px] leading-[20px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Our team is preparing the key reasons why travelers choose us.
                  </p>
                  {isEditMode && (
                    <span className="font-mono text-[11px] text-amber-600 dark:text-amber-400 mt-1">
                      Editor note: Add features in the Features module to populate this section.
                    </span>
                  )}
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {features.map((feature) => (
                  <div
                    key={feature._id}
                    style={{ borderRadius: "var(--travel-card-radius, 0.75rem)" }}
                    className="border border-light-outline-variant/70 dark:border-dark-outline-variant/70 bg-light-surface-container-lowest dark:bg-dark-surface-container p-6 flex flex-col gap-1.5 shadow-sm"
                  >
                    <span
                      className={`font-display text-[22px] font-semibold tabular-nums ${feature.accent
                          ? "text-whatsapp"
                          : "text-light-primary dark:text-dark-primary"
                        }`}
                    >
                      {feature.number}
                    </span>
                    <span className="text-[15px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                      {feature.title}
                    </span>
                    <p className="text-[13px] leading-[20px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {feature.description}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </EditableSectionWrapper>

      {/* Seasonal Deals & Early-Bird Offers (Dynamic from Packages Module) */}
      <EditableSectionWrapper
        title="Seasonal Deals & Offers"
        sectionKey="seasonalDeals"
      >
        <section className="w-full max-w-[1440px] mx-auto px-6 lg:px-10 py-14 flex flex-col gap-6">
          <div className="flex items-end justify-between border-b border-light-outline-variant/60 dark:border-dark-outline-variant/60 pb-4">
            <EditableText
              as="h2"
              propId="dealsTitle"
              fallback="Seasonal Deals & Early-Bird Offers"
              className="font-display text-[26px] sm:text-[30px] font-bold text-light-on-surface dark:text-dark-on-surface"
            />
            <Link
              href="/packages"
              className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-light-secondary dark:text-dark-secondary hover:underline"
            >
              <EditableText propId="dealsCtaLabel" fallback="View All Offers" />
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>
          {packagesLoading ? (
            <div className="rounded-2xl border border-light-outline-variant/60 dark:border-dark-outline-variant/60 bg-light-surface-container-low/50 dark:bg-dark-surface-container-low/50 p-10 text-center text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Loading seasonal deals...
            </div>
          ) : dealPackages.length === 0 ? (
            <div
              style={{ borderRadius: "var(--travel-card-radius, 1rem)" }}
              className="border border-light-outline-variant/70 dark:border-dark-outline-variant/70 bg-light-surface-container-lowest dark:bg-dark-surface-container-low shadow-sm p-8 sm:p-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6"
            >
              <div className="flex items-start gap-4 max-w-xl">
                <span className="w-11 h-11 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container text-light-primary dark:text-dark-primary flex items-center justify-center shrink-0">
                  <Calendar className="w-5 h-5" aria-hidden="true" />
                </span>
                <div className="flex flex-col gap-1">
                  <h3 className="font-display text-[19px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                    Direct Boutique Rates &amp; Zero Planning Fees
                  </h3>
                  <p className="text-[13px] leading-[20px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Reach out to our concierge desk for preferred seasonal hotel
                    rates and complimentary itinerary design.
                  </p>
                  {isEditMode && (
                    <span className="font-mono text-[11px] text-amber-600 dark:text-amber-400 mt-1">
                      Editor note: Add packages (optionally with an original
                      price) in Packages to highlight seasonal offers here.
                    </span>
                  )}
                </div>
              </div>
              <a
                href="#inquiry"
                style={{ borderRadius: "var(--travel-btn-radius, 0.5rem)" }}
                className="inline-flex items-center gap-2 bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary px-5 py-2.5 text-[13px] font-semibold shrink-0 hover:opacity-90 transition-opacity"
              >
                <span>Request a Quote</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {dealPackages.map((pkg) => {
                const hasDiscount =
                  typeof pkg.originalPrice === "number" &&
                  pkg.originalPrice > pkg.price;
                const pctOff = hasDiscount
                  ? Math.round(
                    ((pkg.originalPrice! - pkg.price) / pkg.originalPrice!) *
                    100,
                  )
                  : null;
                return (
                  <article
                    key={pkg._id || pkg.slug}
                    style={{ borderRadius: "var(--travel-card-radius, 1rem)" }}
                    className="border border-light-outline-variant/70 dark:border-dark-outline-variant/70 bg-light-surface-container-lowest dark:bg-dark-surface-container-low shadow-sm overflow-hidden grid grid-cols-1 sm:grid-cols-12"
                  >
                    <div className="sm:col-span-5 relative min-h-[200px]">
                      <Image
                        src={pkg.image || "/images/dolomites.jpg"}
                        alt={pkg.title}
                        fill
                        sizes="(max-width: 640px) 100vw, 25vw"
                        className="object-cover"
                      />
                      <span
                        style={{ color: "var(--color-on-secondary, #ffffff)" }}
                        className="absolute top-3 left-3 rounded-full bg-light-secondary px-3 py-0.5 font-mono text-[12px] uppercase"
                      >
                        {pctOff
                          ? `SAVE ${pctOff}%`
                          : pkg.badge || "EARLY BIRD"}
                      </span>
                    </div>
                    <div className="sm:col-span-7 p-6 flex flex-col justify-between gap-3">
                      <div>
                        <span className="font-mono text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant block uppercase">
                          {pkg.days} DAYS · {pkg.season}
                        </span>
                        <h3 className="font-display text-[17px] font-semibold text-light-on-surface dark:text-dark-on-surface mt-1 block">
                          {pkg.title}
                        </h3>
                        <p className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1 block line-clamp-2">
                          {pkg.summary}
                        </p>
                      </div>
                      <div className="pt-3 border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60 flex items-center justify-between">
                        <div className="flex items-baseline gap-2">
                          <span className="text-[17px] font-semibold text-light-on-surface dark:text-dark-on-surface tabular-nums">
                            {formatPrice(pkg.price, pkg.currency)}
                          </span>
                          {hasDiscount && (
                            <span className="text-[13px] text-light-on-surface-variant line-through tabular-nums">
                              {formatPrice(pkg.originalPrice!, pkg.currency)}
                            </span>
                          )}
                        </div>
                        <Link
                          href={`/packages/${pkg.slug}`}
                          style={{
                            borderRadius: "var(--travel-btn-radius, 0.5rem)",
                          }}
                          className="bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary px-4 py-1.5 text-[12px] font-semibold"
                        >
                          Claim Offer
                        </Link>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </EditableSectionWrapper>

      {/* 3-Column Traveler Stories */}
      <EditableSectionWrapper title="Traveler Stories" sectionKey="stories">
        <section className="w-full max-w-[1440px] mx-auto px-6 lg:px-10 pb-14 flex flex-col gap-6">
          <div className="border-b border-light-outline-variant/60 dark:border-dark-outline-variant/60 pb-4">
            <EditableText
              as="h2"
              propId="storiesTitle"
              fallback="Traveler Stories"
              className="font-display text-[26px] sm:text-[30px] font-bold text-light-on-surface dark:text-dark-on-surface"
            />
          </div>
          {reviews.length === 0 ? (
            <div
              style={{ borderRadius: "var(--travel-card-radius, 1rem)" }}
              className="border border-light-outline-variant/70 dark:border-dark-outline-variant/70 bg-light-surface-container-lowest dark:bg-dark-surface-container-low shadow-sm p-8 sm:p-10 text-center flex flex-col items-center gap-4"
            >
              <span className="w-12 h-12 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container text-light-secondary dark:text-dark-secondary flex items-center justify-center">
                <Star className="w-5 h-5" aria-hidden="true" />
              </span>
              <div className="flex flex-col gap-1 max-w-md">
                <h3 className="font-display text-[20px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                  No Reviews Yet
                </h3>
                <p className="text-[13px] leading-[20px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Be the first to share your travel experience with us.
                </p>
                {isEditMode && (
                  <span className="font-mono text-[11px] text-amber-600 dark:text-amber-400 mt-1">
                    Editor note: Add reviews in the Reviews module to populate this section.
                  </span>
                )}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {reviews.map((review) => (
                <blockquote
                  key={review._id}
                  style={{ borderRadius: "var(--travel-card-radius, 1rem)" }}
                  className="border border-light-outline-variant/70 dark:border-dark-outline-variant/70 bg-light-surface-container-lowest dark:bg-dark-surface-container-low shadow-sm p-6 flex flex-col justify-between gap-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-mono text-[12px] text-light-primary dark:text-dark-primary">
                      <span className="inline-flex items-center gap-0.5" aria-label={`Rated ${review.rating} out of 5`}>
                        {Array.from({ length: 5 }, (_, idx) => {
                          const score = Math.min(5, Math.max(0, Number(review.rating) || 0));
                          const full = score >= idx + 1;
                          const half = !full && score >= idx + 0.5;
                          return (
                            <span key={idx} className="relative inline-block w-3.5 h-3.5">
                              <Star
                                className="w-3.5 h-3.5 text-light-outline-variant/60 dark:text-dark-outline-variant/60"
                                aria-hidden="true"
                              />
                              {(full || half) && (
                                <span
                                  className={`absolute inset-y-0 left-0 overflow-hidden ${half ? "w-1/2" : "w-full"
                                    }`}
                                >
                                  <Star
                                    className="w-3.5 h-3.5 fill-amber-400 text-amber-400"
                                    aria-hidden="true"
                                  />
                                </span>
                              )}
                            </span>
                          );
                        })}
                      </span>
                      <span>{review.rating}</span>
                    </span>
                    {review.tag && (
                      <span className="rounded-full bg-light-surface-container-low dark:bg-dark-surface-container px-2.5 py-0.5 font-mono text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {review.tag}
                      </span>
                    )}
                  </div>
                  <p className="text-[13px] leading-[20px] text-light-on-surface dark:text-dark-on-surface break-words">
                    {review.quote.length > 160 && !expandedReviews[review._id]
                      ? `${review.quote.slice(0, 160).trimEnd()}...`
                      : review.quote}
                    {review.quote.length > 160 && (
                      <>
                        {" "}
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedReviews((prev) => ({
                              ...prev,
                              [review._id]: !prev[review._id],
                            }))
                          }
                          className="inline text-[12px] font-semibold text-light-secondary dark:text-dark-secondary hover:underline"
                        >
                          {expandedReviews[review._id] ? "View less" : "View more"}
                        </button>
                      </>
                    )}
                  </p>
                  <footer className="font-mono text-[12px] text-light-secondary dark:text-dark-secondary">
                    {review.name}
                    {review.location && ` · ${review.location}`}
                  </footer>
                </blockquote>
              ))}
            </div>
          )}
        </section>
      </EditableSectionWrapper>

      {/* Full-Width 2-Column FAQ Grid */}
      <EditableSectionWrapper title="Concierge FAQ" sectionKey="faq">
        <section className="w-full max-w-[1440px] mx-auto px-6 lg:px-10 pb-14 flex flex-col gap-6">
          <div className="flex items-end justify-between gap-4 border-b border-light-outline-variant/60 dark:border-dark-outline-variant/60 pb-4">
            <div>
              <span className="font-mono text-[12px] text-light-secondary dark:text-dark-secondary block">
                CONCIERGE FAQ
              </span>
              <EditableText
                as="h2"
                propId="faqTitle"
                fallback="Frequently Asked Questions"
                className="font-display text-[26px] sm:text-[30px] font-bold text-light-on-surface dark:text-dark-on-surface mt-0.5"
              />
            </div>
            <a
              href="#inquiry"
              className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-light-secondary dark:text-dark-secondary hover:underline"
            >
              <span>Ask a Specialist</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>
          {faqs.length === 0 ? (
            <div
              style={{ borderRadius: "var(--travel-card-radius, 1rem)" }}
              className="border border-light-outline-variant/70 dark:border-dark-outline-variant/70 bg-light-surface-container-lowest dark:bg-dark-surface-container-low shadow-sm p-8 sm:p-10 text-center flex flex-col items-center gap-4"
            >
              <span className="w-12 h-12 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container text-light-secondary dark:text-dark-secondary flex items-center justify-center">
                <HelpCircle className="w-5 h-5" aria-hidden="true" />
              </span>
              <div className="flex flex-col gap-1 max-w-md">
                <h3 className="font-display text-[20px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                  No FAQs Available
                </h3>
                <p className="text-[13px] leading-[20px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Check back soon for frequently asked questions about our services.
                </p>
                {isEditMode && (
                  <span className="font-mono text-[11px] text-amber-600 dark:text-amber-400 mt-1">
                    Editor note: Add FAQs in the FAQ module to populate this section.
                  </span>
                )}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
              {faqs.map((faq, idx) => (
                <details
                  key={faq._id}
                  open={idx === 0}
                  style={{ borderRadius: "var(--travel-card-radius, 1rem)" }}
                  className="group border border-light-outline-variant/70 dark:border-dark-outline-variant/70 bg-light-surface-container-lowest dark:bg-dark-surface-container-low shadow-sm p-6 flex flex-col"
                >
                  <summary className="list-none flex items-center justify-between gap-4 text-[15px] font-semibold text-light-on-surface dark:text-dark-on-surface cursor-pointer">
                    {faq.question}
                    <ChevronDown
                      className="w-4 h-4 text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0 transition-transform group-open:rotate-180"
                      aria-hidden="true"
                    />
                  </summary>
                  <p className="pt-3 text-[13px] leading-[20px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    {faq.answer}
                  </p>
                </details>
              ))}
            </div>
          )}
        </section>
      </EditableSectionWrapper>

      {/* Full-Width Two-Panel Concierge Contact Section */}
      <EditableSectionWrapper
        title="Custom Trip Concierge"
        sectionKey="concierge"
      >
        <section
          id="inquiry"
          className="w-full max-w-[1440px] mx-auto px-6 lg:px-10 pb-16"
        >
          <div
            style={{ borderRadius: "var(--travel-card-radius, 1rem)" }}
            className="border border-light-outline-variant/70 dark:border-dark-outline-variant/70 bg-light-surface-container-lowest dark:bg-dark-surface-container-low shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12"
          >
            <div className="lg:col-span-5 bg-light-primary dark:bg-dark-surface-container-high text-light-on-primary dark:text-dark-on-surface p-8 lg:p-10 flex flex-col justify-between gap-8">
              <div className="flex flex-col gap-3">
                <span className="font-mono text-[12px] text-light-on-primary/75 dark:text-dark-secondary">
                  BESPOKE CONCIERGE DESK
                </span>
                <EditableText
                  as="h2"
                  propId="conciergeTitle"
                  fallback="Plan Your Custom Trip"
                  className="font-display text-[26px] sm:text-[30px] font-bold text-light-on-primary dark:text-dark-on-surface"
                />
                <EditableText
                  as="p"
                  propId="conciergeSubtitle"
                  fallback="Share your rough dates and wish list. Our regional desk drafts a tailored day-by-day route within 2 hours."
                  className="text-[13px] leading-[20px] text-light-on-primary/80 dark:text-dark-on-surface-variant"
                />
              </div>

              <div className="rounded-xl border border-light-on-primary/15 dark:border-dark-outline-variant/70 bg-light-on-primary/10 dark:bg-dark-surface p-4 flex items-center gap-4">
                <EditableImage
                  propId="conciergeAgentAvatar"
                  fallbackSrc="/images/elena-rostova.jpg"
                  alt="Elena Rostova"
                  className="w-12 h-12 rounded-full overflow-hidden shrink-0 border border-light-on-primary/30"
                  imageClassName="w-12 h-12 rounded-full object-cover"
                />
                <div className="flex flex-col gap-0.5 min-w-0">
                  <EditableText
                    propId="conciergeAgentName"
                    fallback="Elena Rostova · Lead Editor"
                    className="text-[15px] font-semibold text-light-on-primary dark:text-dark-on-surface"
                  />
                  <EditableText
                    propId="conciergeAgentStatus"
                    fallback="● ONLINE · ~15 MIN REPLY"
                    className="font-mono text-[12px] text-light-on-primary/75 dark:text-dark-secondary"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-2.5 pt-4 border-t border-light-on-primary/15 dark:border-dark-outline-variant/60 text-[13px] text-light-on-primary/90 dark:text-dark-on-surface">
                {(() => {
                  const phoneFallback =
                    (typeof siteData?.footerPhone === "string" &&
                      siteData.footerPhone.trim()) ||
                    "+1 (415) 890-4420";
                  const emailFallback =
                    (typeof siteData?.footerEmail === "string" &&
                      siteData.footerEmail.trim()) ||
                    "concierge@atlasandtide.io";
                  const displayPhone =
                    (typeof siteData?.conciergePhone === "string" &&
                      siteData.conciergePhone.trim()) ||
                    phoneFallback;
                  const displayEmail =
                    (typeof siteData?.conciergeEmail === "string" &&
                      siteData.conciergeEmail.trim()) ||
                    emailFallback;
                  return (
                    <>
                      <span className="inline-flex items-center gap-2.5">
                        <Phone className="w-4 h-4 shrink-0" aria-hidden="true" />
                        {isEditMode ? (
                          <EditableText
                            propId="conciergePhone"
                            fallback={phoneFallback}
                          />
                        ) : (
                          <a
                            href={`tel:${displayPhone.replace(/\s+/g, "")}`}
                            className="hover:underline"
                          >
                            {displayPhone}
                          </a>
                        )}
                      </span>
                      <span className="inline-flex items-center gap-2.5">
                        <Mail className="w-4 h-4 shrink-0" aria-hidden="true" />
                        {isEditMode ? (
                          <EditableText
                            propId="conciergeEmail"
                            fallback={emailFallback}
                          />
                        ) : (
                          <a
                            href={`mailto:${displayEmail}`}
                            className="hover:underline break-all"
                          >
                            {displayEmail}
                          </a>
                        )}
                      </span>
                    </>
                  );
                })()}
                <span className="inline-flex items-center gap-2.5">
                  <Clock className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <EditableText
                    propId="conciergeHours"
                    fallback="2-hour itinerary turnaround · Zero planning fees"
                  />
                </span>
              </div>
            </div>

            <div className="lg:col-span-7 p-8 lg:p-10">
              <HomeInquiryForm />
            </div>
          </div>
        </section>
      </EditableSectionWrapper>
    </main>
  );
}
