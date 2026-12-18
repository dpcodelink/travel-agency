"use client";

import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ArrowRight, BookOpen } from "lucide-react";
import { useGuidesQuery } from "@/hooks/useTravelQueries";
import { sanitizeHtml } from "@/lib/htmlSanitizer";
import type { TravelGuide } from "@/types";

function authorName(author?: TravelGuide["author"]): string {
  if (!author) return "Editorial Team";
  return typeof author === "string" ? author : author.name;
}

export function GuideDetailClient({ guide }: { guide: TravelGuide }) {
  const { data: guides = [] } = useGuidesQuery();
  const related = guides.filter((g) => g.slug !== guide.slug).slice(0, 3);

  return (
    <main className="flex-1 w-full max-w-[1440px] mx-auto px-6 lg:px-10 py-12 flex flex-col gap-10">
      <Link
        href="/blog"
        className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-light-secondary dark:text-dark-secondary hover:underline w-fit"
      >
        <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
        <span>All Travel Guides</span>
      </Link>

      <article className="flex flex-col gap-6">
        <div className="flex flex-col gap-3 max-w-3xl">
          <span className="font-mono text-[12px] text-light-secondary dark:text-dark-secondary uppercase">
            {guide.category} · {guide.readTime}
            {guide.date ? ` · ${guide.date}` : ""}
          </span>
          <h1 className="font-display text-[30px] sm:text-[38px] font-bold leading-[1.15] text-light-on-surface dark:text-dark-on-surface">
            {guide.title}
          </h1>
          <p className="text-[15px] leading-[24px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            {guide.excerpt}
          </p>
          <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            By {authorName(guide.author)}
          </span>
        </div>

        <div className="relative h-64 sm:h-96 rounded-2xl border border-light-outline-variant/70 dark:border-dark-outline-variant/70 bg-light-surface-container-low dark:bg-dark-surface-container shadow-sm overflow-hidden flex items-center justify-center">
          {guide.image ? (
            <Image
              src={guide.image}
              alt={guide.title}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 1440px"
              className="object-cover"
            />
          ) : (
            <BookOpen
              className="w-12 h-12 text-light-on-surface-variant/40 dark:text-dark-on-surface-variant/40"
              aria-hidden="true"
            />
          )}
        </div>

        {guide.content ? (
          <div
            className="guide-content max-w-none text-light-on-surface dark:text-dark-on-surface"
            dangerouslySetInnerHTML={{ __html: sanitizeHtml(guide.content) }}
          />
        ) : (
          <p className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Full article content coming soon.
          </p>
        )}
      </article>

      {related.length > 0 && (
        <section className="flex flex-col gap-5">
          <div className="flex items-end justify-between border-b border-light-outline-variant/60 dark:border-dark-outline-variant/60 pb-3">
            <h2 className="font-display text-[22px] font-semibold text-light-on-surface dark:text-dark-on-surface">
              More Field Dispatches
            </h2>
            <Link
              href="/blog"
              className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-light-secondary dark:text-dark-secondary hover:underline"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {related.map((g) => (
              <Link
                key={g._id || g.slug}
                href={`/guides/${g.slug}`}
                style={{ borderRadius: "var(--travel-card-radius, 1rem)" }}
                className="border border-light-outline-variant/70 dark:border-dark-outline-variant/70 bg-light-surface-container-lowest dark:bg-dark-surface-container-low shadow-sm overflow-hidden flex flex-col hover:shadow-md transition-shadow"
              >
                <div className="relative h-36 w-full bg-light-surface-container-low dark:bg-dark-surface-container flex items-center justify-center">
                  {g.image ? (
                    <Image
                      src={g.image}
                      alt={g.title}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover"
                    />
                  ) : (
                    <BookOpen
                      className="w-7 h-7 text-light-on-surface-variant/50 dark:text-dark-on-surface-variant/50"
                      aria-hidden="true"
                    />
                  )}
                </div>
                <div className="p-5 flex flex-col gap-2">
                  <span className="font-mono text-[12px] text-light-secondary dark:text-dark-secondary uppercase">
                    {g.category} · {g.readTime}
                  </span>
                  <h3 className="font-display text-[16px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                    {g.title}
                  </h3>
                  <p className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant line-clamp-2">
                    {g.excerpt}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <div
        style={{ borderRadius: "var(--travel-card-radius, 1rem)" }}
        className="border border-light-outline-variant/70 dark:border-dark-outline-variant/70 bg-light-surface-container-lowest dark:bg-dark-surface-container-low shadow-sm p-8 sm:p-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5"
      >
        <div className="flex flex-col gap-1.5 max-w-md">
          <span className="font-mono text-[12px] text-light-secondary dark:text-dark-secondary uppercase">
            PLAN YOUR NEXT CHAPTER
          </span>
          <h2 className="font-display text-[20px] font-semibold text-light-on-surface dark:text-dark-on-surface">
            Turn this guide into an itinerary
          </h2>
          <p className="text-[13px] leading-[20px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Tell us where you want to go and our travel specialists will build a
            custom proposal.
          </p>
        </div>
        <Link
          href="/custom-trip"
          style={{ borderRadius: "var(--travel-btn-radius, 0.5rem)" }}
          className="inline-flex items-center gap-2 bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary px-5 py-2.5 text-[13px] font-semibold hover:opacity-90 transition-opacity shrink-0"
        >
          <BookOpen className="w-4 h-4" aria-hidden="true" />
          <span>Start Planning</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      </div>
    </main>
  );
}
