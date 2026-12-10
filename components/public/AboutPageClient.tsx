"use client";

import type { TravelSpecialist } from "@/types";
import EditableText from "@/components/editor/EditableText";
import EditableImage from "@/components/editor/EditableImage";
import { defaultSiteData } from "@/lib/defaultSiteData";

const SPECIALISTS: TravelSpecialist[] = defaultSiteData.aboutTeam;

export function AboutPageClient() {
  return (
    <main className="flex-1 w-full max-w-[1440px] mx-auto px-6 lg:px-10 py-12 flex flex-col gap-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center border-b border-light-outline-variant/60 dark:border-dark-outline-variant/60 pb-10">
        <div className="lg:col-span-7 flex flex-col gap-3">
          <EditableText
            propId="aboutKicker"
            fallback="OUR EDITORIAL HOUSE"
            className="font-mono text-[12px] text-light-secondary dark:text-dark-secondary"
          />
          <EditableText
            as="h1"
            propId="aboutTitle"
            fallback="Independent travel curation backed by local hosts."
            className="font-display text-[28px] sm:text-[32px] font-bold text-light-on-surface dark:text-dark-on-surface"
          />
          <EditableText
            as="p"
            propId="aboutSubtitle"
            fallback="Founded in San Francisco, Atlas & Tide pairs magazine-grade destination research with real-time human logistics across 34 countries."
            className="text-[15px] leading-[23px] text-light-on-surface-variant dark:text-dark-on-surface-variant"
          />
        </div>

        <div className="lg:col-span-5 grid grid-cols-2 gap-4">
          <div
            style={{ borderRadius: "var(--travel-card-radius, 1rem)" }}
            className="border border-light-outline-variant/70 dark:border-dark-outline-variant/70 bg-light-surface-container-lowest dark:bg-dark-surface-container-low shadow-sm p-5"
          >
            <EditableText
              propId="aboutStat1Value"
              fallback="10,000+"
              className="font-display text-[28px] font-bold text-light-primary dark:text-dark-primary tabular-nums block"
            />
            <EditableText
              propId="aboutStat1Label"
              fallback="Travelers Hosted"
              className="block text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1"
            />
          </div>
          <div
            style={{ borderRadius: "var(--travel-card-radius, 1rem)" }}
            className="border border-light-outline-variant/70 dark:border-dark-outline-variant/70 bg-light-surface-container-lowest dark:bg-dark-surface-container-low shadow-sm p-5"
          >
            <EditableText
              propId="aboutStat2Value"
              fallback="120+"
              className="font-display text-[28px] font-bold text-light-primary dark:text-dark-primary tabular-nums block"
            />
            <EditableText
              propId="aboutStat2Label"
              fallback="Vetted Local Guides"
              className="block text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1"
            />
          </div>
          <div
            style={{ borderRadius: "var(--travel-card-radius, 1rem)" }}
            className="border border-light-outline-variant/70 dark:border-dark-outline-variant/70 bg-light-surface-container-lowest dark:bg-dark-surface-container-low shadow-sm p-5"
          >
            <EditableText
              propId="aboutBadge1"
              fallback="IATA ACCREDITED"
              className="font-mono text-[12px]"
            />
          </div>
          <div
            style={{ borderRadius: "var(--travel-card-radius, 1rem)" }}
            className="border border-light-outline-variant/70 dark:border-dark-outline-variant/70 bg-light-surface-container-lowest dark:bg-dark-surface-container-low shadow-sm p-5"
          >
            <EditableText
              propId="aboutBadge2"
              fallback="ATOL PROTECTED"
              className="font-mono text-[12px]"
            />
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-6">
        <EditableText
          as="h2"
          propId="aboutTeamTitle"
          fallback="Regional Editors & Local Guides"
          className="font-display text-[22px] font-semibold text-light-on-surface dark:text-dark-on-surface"
        />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {SPECIALISTS.map((person, idx) => (
            <article
              key={person.name}
              style={{ borderRadius: "var(--travel-card-radius, 1rem)" }}
              className="border border-light-outline-variant/70 dark:border-dark-outline-variant/70 bg-light-surface-container-lowest dark:bg-dark-surface-container-low shadow-sm overflow-hidden"
            >
              <div className="relative h-56 w-full">
                <EditableImage
                  propId={`aboutTeam.${idx}.img`}
                  fallbackSrc={person.img}
                  alt={person.name}
                  className="w-full h-full"
                  imageClassName="w-full h-full object-cover"
                />
              </div>
              <div className="p-5">
                <EditableText
                  propId={`aboutTeam.${idx}.role`}
                  fallback={person.role}
                  className="font-mono text-[12px] text-light-secondary dark:text-dark-secondary block"
                />
                <EditableText
                  as="h3"
                  propId={`aboutTeam.${idx}.name`}
                  fallback={person.name}
                  className="font-display text-[17px] font-semibold mt-1 text-light-on-surface dark:text-dark-on-surface block"
                />
              </div>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}
