import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";

const FEATURED_IMG =
  "/images/packing-flatlay.jpg";

const GUIDES_LIST = [
  {
    tag: "VISA & RAIL GUIDE",
    title: "Schengen Visa & Swiss Pass Checklist",
    desc: "Exact lead times and station transfer tips for summer 2027.",
    img: "/images/swiss-rail.jpg",
  },
  {
    tag: "CULTURAL ETIQUETTE",
    title: "First-Timer's Guide to Kyoto Ryokans",
    desc: "Kaiseki dining, private onsen hours, and luggage forwarding.",
    img: "/images/kyoto-ryokan.jpg",
  },
  {
    tag: "SEASONAL TIMING",
    title: "When to Hike Torres del Paine",
    desc: "Comparing November wildflower winds against March autumn light.",
    img: "/images/patagonia.jpg",
  },
];

export default function BlogPage() {
  return (
    <main className="flex-1 w-full max-w-[1440px] mx-auto px-6 lg:px-10 py-12 flex flex-col gap-10">
      {/* Featured Magazine Article */}
      <article className="rounded-2xl border border-light-outline-variant/70 dark:border-dark-outline-variant/70 bg-light-surface-container-lowest dark:bg-dark-surface-container-low shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        <div className="relative lg:col-span-7 h-72 lg:h-auto lg:min-h-[300px] overflow-hidden">
          <Image
            src={FEATURED_IMG}
            alt="Packing flatlay"
            fill
            loading="eager"
            sizes="(max-width: 1024px) 100vw, 58vw"
            className="object-cover"
          />
        </div>
        <div className="lg:col-span-5 p-8 flex flex-col justify-center gap-3">
          <span className="font-mono text-[12px] text-light-secondary dark:text-dark-secondary">
            FEATURED DISPATCH · 6 MIN READ
          </span>
          <h1 className="font-display text-[28px] sm:text-[30px] font-bold text-light-on-surface dark:text-dark-on-surface">
            The 2027 Mediterranean &amp; Rail Packing Ledger
          </h1>
          <p className="text-[13px] leading-[20px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Everything we pack for two weeks moving between coastal ferries,
            mountain trains, and boutique villas.
          </p>
          <Link
            href="/packages"
            className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-light-secondary dark:text-dark-secondary hover:underline pt-2"
          >
            <span>Read Dispatch</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>
      </article>

      {/* 3-Column Travel & Visa Guide Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {GUIDES_LIST.map((guide) => (
          <article
            key={guide.title}
            className="rounded-2xl border border-light-outline-variant/70 dark:border-dark-outline-variant/70 bg-light-surface-container-lowest dark:bg-dark-surface-container-low shadow-sm overflow-hidden"
          >
            <div className="relative h-44 w-full">
              <Image
                src={guide.img}
                alt={guide.title}
                fill
                sizes="(max-width: 768px) 100vw, 33vw"
                className="object-cover"
              />
            </div>
            <div className="p-6 flex flex-col gap-2">
              <span className="font-mono text-[12px] text-light-secondary dark:text-dark-secondary">
                {guide.tag}
              </span>
              <h2 className="font-display text-[17px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                {guide.title}
              </h2>
              <p className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {guide.desc}
              </p>
            </div>
          </article>
        ))}
      </div>
    </main>
  );
}
