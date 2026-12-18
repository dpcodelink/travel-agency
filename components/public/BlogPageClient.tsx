"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, BookOpen, Search } from "lucide-react";
import { useGuidesQuery } from "@/hooks/useTravelQueries";
import EditableText from "@/components/editor/EditableText";
import { useEditMode } from "@/components/editor/EditModeContext";

const GUIDES_PAGE_SIZE = 12;

export function BlogPageClient() {
  const { isEditMode } = useEditMode();
  const [limit, setLimit] = useState(GUIDES_PAGE_SIZE);
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const { data: guides = [], isLoading } = useGuidesQuery(undefined, { limit });

  const categories = [
    "All",
    ...Array.from(new Set(guides.map((g) => g.category).filter(Boolean))),
  ];

  const filteredGuides = guides.filter((g) => {
    if (activeCategory !== "All" && g.category !== activeCategory) return false;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      const haystack = `${g.title} ${g.excerpt} ${g.category}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });

  const featuredGuide =
    !search.trim() && activeCategory === "All"
      ? filteredGuides.find((g) => g.featured) || filteredGuides[0]
      : undefined;
  const gridGuides = featuredGuide
    ? filteredGuides.filter((g) => g.slug !== featuredGuide.slug)
    : filteredGuides;
  const hasMore = guides.length >= limit;

  const handleViewMore = () => {
    setLimit((prev) => prev + GUIDES_PAGE_SIZE);
  };

  return (
    <main className="flex-1 w-full max-w-[1440px] mx-auto px-6 lg:px-10 py-12 flex flex-col gap-10">
      <div className="border-b border-light-outline-variant/60 dark:border-dark-outline-variant/60 pb-5 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="font-mono text-[12px] text-light-secondary dark:text-dark-secondary block">
            EDITORIAL FIELD DISPATCHES
          </span>
          <EditableText
            as="h1"
            propId="blogPageTitle"
            fallback="Travel & Visa Guides"
            className="font-display text-[28px] sm:text-[32px] font-bold mt-1 text-light-on-surface dark:text-dark-on-surface"
          />
        </div>
        {guides.length > 0 && (
          <div className="relative w-full md:w-72">
            <Search
              className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-light-on-surface-variant dark:text-dark-on-surface-variant"
              aria-hidden="true"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search guides..."
              className="w-full rounded-lg border border-light-outline-variant/80 dark:border-dark-outline-variant/80 bg-light-surface-container-low dark:bg-dark-surface-container pl-9 pr-3 py-2 text-[13px]"
            />
          </div>
        )}
      </div>

      {categories.length > 1 && (
        <div className="flex flex-wrap items-center gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={`rounded-full border px-4 py-1.5 text-[12px] font-semibold transition-colors ${
                activeCategory === cat
                  ? "border-light-primary dark:border-dark-primary bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary"
                  : "border-light-outline-variant/80 dark:border-dark-outline-variant/80 bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface hover:border-light-primary"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      {isLoading ? (
        <div className="py-16 text-center text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Loading travel guides...
        </div>
      ) : guides.length === 0 ? (
        <div
          style={{ borderRadius: "var(--travel-card-radius, 1rem)" }}
          className="border border-light-outline-variant/70 dark:border-dark-outline-variant/70 bg-light-surface-container-lowest dark:bg-dark-surface-container-low shadow-sm p-10 sm:p-14 text-center flex flex-col items-center gap-4"
        >
          <span className="w-12 h-12 rounded-2xl bg-light-surface-container-low dark:bg-dark-surface-container text-light-secondary dark:text-dark-secondary flex items-center justify-center">
            <BookOpen className="w-5 h-5" aria-hidden="true" />
          </span>
          <div className="flex flex-col gap-1.5 max-w-md">
            <h2 className="font-display text-[20px] font-semibold text-light-on-surface dark:text-dark-on-surface">
              Fresh Field Dispatches Coming Soon
            </h2>
            <p className="text-[13px] leading-[20px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Our regional editors are putting the finishing touches on upcoming
              visa checklists, rail timetables, and packing ledgers.
            </p>
            {isEditMode && (
              <span className="font-mono text-[11px] text-amber-600 dark:text-amber-400 mt-1">
                Editor note: Add articles in the Guides module to publish them
                here.
              </span>
            )}
          </div>
          <Link
            href="/custom-trip"
            style={{ borderRadius: "var(--travel-btn-radius, 0.5rem)" }}
            className="inline-flex items-center gap-2 bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary px-5 py-2.5 text-[13px] font-semibold hover:opacity-90 transition-opacity"
          >
            <span>Ask a Travel Specialist</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      ) : (
        <>
          {featuredGuide && (
            <article
              style={{ borderRadius: "var(--travel-card-radius, 1rem)" }}
              className="border border-light-outline-variant/70 dark:border-dark-outline-variant/70 bg-light-surface-container-lowest dark:bg-dark-surface-container-low shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12"
            >
              <div className="relative lg:col-span-7 h-72 lg:h-auto lg:min-h-[300px] overflow-hidden bg-light-surface-container-low dark:bg-dark-surface-container flex items-center justify-center">
                {featuredGuide.image ? (
                  <Image
                    src={featuredGuide.image}
                    alt={featuredGuide.title}
                    fill
                    loading="eager"
                    sizes="(max-width: 1024px) 100vw, 58vw"
                    className="object-cover"
                  />
                ) : (
                  <BookOpen
                    className="w-10 h-10 text-light-on-surface-variant/50 dark:text-dark-on-surface-variant/50"
                    aria-hidden="true"
                  />
                )}
              </div>
              <div className="lg:col-span-5 p-8 flex flex-col justify-center gap-3">
                <span className="font-mono text-[12px] text-light-secondary dark:text-dark-secondary uppercase">
                  {featuredGuide.category} · {featuredGuide.readTime}
                  {featuredGuide.date ? ` · ${featuredGuide.date}` : ""}
                </span>
                <h2 className="font-display text-[26px] sm:text-[30px] font-bold text-light-on-surface dark:text-dark-on-surface">
                  {featuredGuide.title}
                </h2>
                <p className="text-[13px] leading-[20px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {featuredGuide.excerpt}
                </p>
                {featuredGuide.author ? (
                  <span className="font-mono text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    By{" "}
                    {typeof featuredGuide.author === "string"
                      ? featuredGuide.author
                      : featuredGuide.author.name}
                  </span>
                ) : null}
                {featuredGuide.content ? (
                  <Link
                    href={`/guides/${featuredGuide.slug}`}
                    className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-light-primary dark:text-dark-primary hover:underline pt-1 w-fit"
                  >
                    <span>Read Full Guide</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                ) : null}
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

          {gridGuides.length > 0 && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {gridGuides.map((guide) => (
                  <Link
                    key={guide._id || guide.slug}
                    href={`/guides/${guide.slug}`}
                    style={{ borderRadius: "var(--travel-card-radius, 1rem)" }}
                    className="border border-light-outline-variant/70 dark:border-dark-outline-variant/70 bg-light-surface-container-lowest dark:bg-dark-surface-container-low shadow-sm overflow-hidden flex flex-col hover:shadow-md transition-shadow"
                  >
                    <div className="relative h-44 w-full bg-light-surface-container-low dark:bg-dark-surface-container flex items-center justify-center">
                      {guide.image ? (
                        <Image
                          src={guide.image}
                          alt={guide.title}
                          fill
                          sizes="(max-width: 768px) 100vw, 33vw"
                          className="object-cover"
                        />
                      ) : (
                        <BookOpen
                          className="w-8 h-8 text-light-on-surface-variant/50 dark:text-dark-on-surface-variant/50"
                          aria-hidden="true"
                        />
                      )}
                    </div>
                    <div className="p-6 flex flex-col gap-2">
                      <span className="font-mono text-[12px] text-light-secondary dark:text-dark-secondary uppercase">
                        {guide.category} · {guide.readTime}
                        {guide.date ? ` · ${guide.date}` : ""}
                      </span>
                      <h2 className="font-display text-[17px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                        {guide.title}
                      </h2>
                      <p className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                        {guide.excerpt}
                      </p>
                      {guide.content ? (
                        <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-light-secondary dark:text-dark-secondary pt-1">
                          <span>Read Guide</span>
                          <ArrowRight className="w-3 h-3" aria-hidden="true" />
                        </span>
                      ) : null}
                    </div>
                  </Link>
                ))}
              </div>
              {hasMore && (
                <button
                  type="button"
                  onClick={handleViewMore}
                  className="mx-auto flex items-center gap-2 px-6 py-2.5 rounded-lg border border-light-outline-variant/70 dark:border-dark-outline-variant/70 bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-[13px] font-semibold text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low transition-colors"
                >
                  <span>View More Guides</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              )}
            </>
          )}
        </>
      )}
    </main>
  );
}
