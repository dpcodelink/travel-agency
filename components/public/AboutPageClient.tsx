"use client";

import Image from "next/image";
import { Users2 } from "lucide-react";
import EditableText from "@/components/editor/EditableText";
import { useEditMode } from "@/components/editor/EditModeContext";
import { useTeamQuery } from "@/hooks/useTravelQueries";

export function AboutPageClient() {
  const { isEditMode } = useEditMode();
  const { data: teamMembers = [], isLoading } = useTeamQuery();
  return (
    <main className="flex-1 w-full max-w-[1440px] mx-auto px-6 lg:px-10 py-12 flex flex-col gap-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center border-b border-light-outline-variant/60 dark:border-dark-outline-variant/60 pb-10">
        <div className="lg:col-span-7 flex flex-col gap-3">
          <span className="font-mono text-[12px] text-light-secondary dark:text-dark-secondary">
            OUR EDITORIAL HOUSE
          </span>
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
        {isLoading ? (
          <div className="py-12 text-center text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Loading team...
          </div>
        ) : teamMembers.length === 0 ? (
          <div
            style={{ borderRadius: "var(--travel-card-radius, 1rem)" }}
            className="border border-light-outline-variant/70 dark:border-dark-outline-variant/70 bg-light-surface-container-lowest dark:bg-dark-surface-container-low shadow-sm p-8 sm:p-10 text-center flex flex-col items-center gap-3"
          >
            <span className="w-11 h-11 rounded-xl bg-light-surface-container-low dark:bg-dark-surface-container text-light-secondary dark:text-dark-secondary flex items-center justify-center">
              <Users2 className="w-5 h-5" aria-hidden="true" />
            </span>
            <h3 className="font-display text-[18px] font-semibold text-light-on-surface dark:text-dark-on-surface">
              Meet Our Travel Specialists Soon
            </h3>
            <p className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-md">
              Our regional editors and local guides directory is being updated.
            </p>
            {isEditMode && (
              <span className="font-mono text-[11px] text-amber-600 dark:text-amber-400">
                Editor note: Add team members in the Team module to populate this section.
              </span>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {teamMembers.map((member) => (
              <article
                key={member._id || member.name}
                style={{ borderRadius: "var(--travel-card-radius, 1rem)" }}
                className="border border-light-outline-variant/70 dark:border-dark-outline-variant/70 bg-light-surface-container-lowest dark:bg-dark-surface-container-low shadow-sm overflow-hidden"
              >
                <div className="relative h-56 w-full bg-light-surface-container-low dark:bg-dark-surface-container">
                  <Image
                    src={member.image || "/images/elena-rostova.jpg"}
                    alt={member.name}
                    fill
                    sizes="(max-width: 768px) 100vw, 33vw"
                    className="object-cover"
                  />
                </div>
                <div className="p-5">
                  <span className="font-mono text-[12px] text-light-secondary dark:text-dark-secondary block">
                    {member.role}
                  </span>
                  <h3 className="font-display text-[17px] font-semibold mt-1 text-light-on-surface dark:text-dark-on-surface block">
                    {member.name}
                  </h3>
                  {member.bio && (
                    <p className="text-[13px] leading-5 text-light-on-surface-variant dark:text-dark-on-surface-variant mt-2 line-clamp-2">
                      {member.bio}
                    </p>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
