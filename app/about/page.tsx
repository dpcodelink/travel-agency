import Image from "next/image";
import type { TravelSpecialist } from "@/types";

const SPECIALISTS: TravelSpecialist[] = [
  {
    name: "Elena Rostova",
    role: "FOUNDER & EDITOR",
    img: "/images/elena-rostova.jpg",
  },
  {
    name: "Kenji Takahashi",
    role: "JAPAN SPECIALIST",
    img: "/images/kenji-takahashi.jpg",
  },
  {
    name: "Marco Bellini",
    role: "ITALY LEAD GUIDE",
    img: "/images/marco-bellini.jpg",
  },
];

export default function AboutPage() {
  return (
    <main className="flex-1 w-full max-w-[1440px] mx-auto px-6 lg:px-10 py-12 flex flex-col gap-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center border-b border-light-outline-variant/60 dark:border-dark-outline-variant/60 pb-10">
        <div className="lg:col-span-7 flex flex-col gap-3">
          <span className="font-mono text-[12px] text-light-secondary dark:text-dark-secondary">
            OUR EDITORIAL HOUSE
          </span>
          <h1 className="font-display text-[28px] sm:text-[32px] font-bold text-light-on-surface dark:text-dark-on-surface">
            Independent travel curation backed by local hosts.
          </h1>
          <p className="text-[15px] leading-[23px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Founded in San Francisco, Atlas &amp; Tide pairs magazine-grade
            destination research with real-time human logistics across 34
            countries.
          </p>
        </div>

        <div className="lg:col-span-5 grid grid-cols-2 gap-4">
          <div className="rounded-2xl border border-light-outline-variant/70 dark:border-dark-outline-variant/70 bg-light-surface-container-lowest dark:bg-dark-surface-container-low shadow-sm p-5">
            <span className="font-display text-[28px] font-bold text-light-primary dark:text-dark-primary tabular-nums">
              10,000+
            </span>
            <span className="block text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
              Travelers Hosted
            </span>
          </div>
          <div className="rounded-2xl border border-light-outline-variant/70 dark:border-dark-outline-variant/70 bg-light-surface-container-lowest dark:bg-dark-surface-container-low shadow-sm p-5">
            <span className="font-display text-[28px] font-bold text-light-primary dark:text-dark-primary tabular-nums">
              120+
            </span>
            <span className="block text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
              Vetted Local Guides
            </span>
          </div>
          <div className="rounded-2xl border border-light-outline-variant/70 dark:border-dark-outline-variant/70 bg-light-surface-container-lowest dark:bg-dark-surface-container-low shadow-sm p-5">
            <span className="font-mono text-[12px]">IATA ACCREDITED</span>
          </div>
          <div className="rounded-2xl border border-light-outline-variant/70 dark:border-dark-outline-variant/70 bg-light-surface-container-lowest dark:bg-dark-surface-container-low shadow-sm p-5">
            <span className="font-mono text-[12px]">ATOL PROTECTED</span>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-6">
        <h2 className="font-display text-[22px] font-semibold text-light-on-surface dark:text-dark-on-surface">
          Regional Editors &amp; Local Guides
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {SPECIALISTS.map((person) => (
            <article
              key={person.name}
              className="rounded-2xl border border-light-outline-variant/70 dark:border-dark-outline-variant/70 bg-light-surface-container-lowest dark:bg-dark-surface-container-low shadow-sm overflow-hidden"
            >
              <div className="relative h-56 w-full">
                <Image
                  src={person.img}
                  alt={person.name}
                  fill
                  loading="eager"
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover"
                />
              </div>
              <div className="p-5">
                <span className="font-mono text-[12px] text-light-secondary dark:text-dark-secondary">
                  {person.role}
                </span>
                <h3 className="font-display text-[17px] font-semibold mt-1 text-light-on-surface dark:text-dark-on-surface">
                  {person.name}
                </h3>
              </div>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}
