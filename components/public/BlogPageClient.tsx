"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { useGuidesQuery } from "@/hooks/useTravelQueries";
import EditableText from "@/components/editor/EditableText";

export function BlogPageClient() {
  const { data: guides } = useGuidesQuery();

  const featuredGuide = guides.find((g) => g.featured) || guides[0];
  const gridGuides = guides.filter((g) => g.slug !== featuredGuide?.slug);

  return (
    <main className="flex-1 w-full max-w-[1440px] mx-auto px-6 lg:px-10 py-12 flex flex-col gap-10">
      <div className="border-b border-light-outline-variant/60 dark:border-dark-outline-variant/60 pb-5">
        <EditableText
          propId="blogPageKicker"
          fallback="EDITORIAL FIELD DISPATCHES"
          className="font-mono text-[12px] text-light-secondary dark:text-dark-secondary block"
        />
        <EditableText
          as="h1"
          propId="blogPageTitle"
          fallback="Travel & Visa Guides"
          className="font-display text-[28px] sm:text-[32px] font-bold mt-1 text-light-on-surface dark:text-dark-on-surface"
        />
      </div>

      {featuredGuide && (
        <article
          style={{ borderRadius: "var(--travel-card-radius, 1rem)" }}
          className="border border-light-outline-variant/70 dark:border-dark-outline-variant/70 bg-light-surface-container-lowest dark:bg-dark-surface-container-low shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12"
        >
          <div className="relative lg:col-span-7 h-72 lg:h-auto lg:min-h-[300px] overflow-hidden">
            <Image
              src={featuredGuide.image || "/images/packing-flatlay.jpg"}
              alt={featuredGuide.title}
              fill
              loading="eager"
              sizes="(max-width: 1024px) 100vw, 58vw"
              className="object-cover"
            />
          </div>
          <div className="lg:col-span-5 p-8 flex flex-col justify-center gap-3">
            <span className="font-mono text-[12px] text-light-secondary dark:text-dark-secondary uppercase">
              {featuredGuide.category} · {featuredGuide.readTime}
            </span>
            <h2 className="font-display text-[26px] sm:text-[30px] font-bold text-light-on-surface dark:text-dark-on-surface">
              {featuredGuide.title}
            </h2>
            <p className="text-[13px] leading-[20px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {featuredGuide.excerpt}
            </p>
            <Link
              href="/packages"
              className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-light-secondary dark:text-dark-secondary hover:underline pt-2"
            >
              <span>Explore Related Trips</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>
        </article>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {(gridGuides.length > 0 ? gridGuides : guides).map((guide) => (
          <article
            key={guide.slug}
            style={{ borderRadius: "var(--travel-card-radius, 1rem)" }}
            className="border border-light-outline-variant/70 dark:border-dark-outline-variant/70 bg-light-surface-container-lowest dark:bg-dark-surface-container-low shadow-sm overflow-hidden"
          >
            <div className="relative h-44 w-full">
              <Image
                src={guide.image || "/images/swiss-rail.jpg"}
                alt={guide.title}
                fill
                sizes="(max-width: 768px) 100vw, 33vw"
                className="object-cover"
              />
            </div>
            <div className="p-6 flex flex-col gap-2">
              <span className="font-mono text-[12px] text-light-secondary dark:text-dark-secondary uppercase">
                {guide.category} · {guide.readTime}
              </span>
              <h2 className="font-display text-[17px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                {guide.title}
              </h2>
              <p className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {guide.excerpt}
              </p>
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}
