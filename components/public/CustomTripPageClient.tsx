"use client";

import { Phone, Mail } from "lucide-react";
import { CustomTripForm } from "@/components/CustomTripForm";
import EditableText from "@/components/editor/EditableText";
import EditableImage from "@/components/editor/EditableImage";
import { useEditMode } from "@/components/editor/EditModeContext";

const ELENA_AVATAR = "/images/elena-rostova.jpg";

export function CustomTripPageClient() {
  const { isEditMode, siteData } = useEditMode();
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
    <main className="flex-1 w-full max-w-[1440px] mx-auto px-6 lg:px-10 py-12">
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
              as="h1"
              propId="customTripTitle"
              fallback="Plan Your Custom Trip"
              className="font-display text-[28px] sm:text-[30px] font-bold text-light-on-primary dark:text-dark-on-surface"
            />
            <EditableText
              as="p"
              propId="customTripSubtitle"
              fallback="Share your dates, preferred hotel tier, and travel pace. Our regional specialist will draft a day-by-day plan within 2 hours."
              className="text-[13px] leading-[20px] text-light-on-primary/80 dark:text-dark-on-surface-variant"
            />
          </div>

          <div className="rounded-xl border border-light-on-primary/15 dark:border-dark-outline-variant/70 bg-light-on-primary/10 dark:bg-dark-surface p-4 flex items-center gap-4">
            <EditableImage
              propId="customTripLeadAvatar"
              fallbackSrc={ELENA_AVATAR}
              alt="Elena Rostova"
              className="w-12 h-12 rounded-full overflow-hidden shrink-0 border border-light-on-primary/30"
              imageClassName="w-12 h-12 rounded-full object-cover"
            />
            <div className="flex flex-col gap-0.5 min-w-0">
              <EditableText
                propId="customTripLeadName"
                fallback="Elena Rostova · Lead Editor"
                className="text-[15px] font-semibold text-light-on-primary dark:text-dark-on-surface"
              />
              <EditableText
                propId="customTripLeadStatus"
                fallback="● ONLINE · ~15 MIN REPLY"
                className="font-mono text-[12px] text-light-on-primary/75 dark:text-dark-secondary"
              />
            </div>
          </div>

          <div className="flex flex-col gap-4 pt-4 border-t border-light-on-primary/15 dark:border-dark-outline-variant/60">
            <div className="flex flex-col gap-1.5">
              <span className="font-mono text-[12px] text-light-on-primary/75 dark:text-dark-secondary">
                WHAT HAPPENS NEXT
              </span>
              <EditableText
                propId="customTripStep1"
                fallback="1. Dedicated specialist assigned to your route."
                className="text-[13px] text-light-on-primary/90 dark:text-dark-on-surface"
              />
              <EditableText
                propId="customTripStep2"
                fallback="2. Transparent hotel & transfer breakdown."
                className="text-[13px] text-light-on-primary/90 dark:text-dark-on-surface"
              />
              <EditableText
                propId="customTripStep3"
                fallback="3. Unlimited revisions over WhatsApp."
                className="text-[13px] text-light-on-primary/90 dark:text-dark-on-surface"
              />
            </div>
            <div className="flex flex-col gap-1.5 pt-3 border-t border-light-on-primary/15 dark:border-dark-outline-variant/60 text-[13px] text-light-on-primary/90 dark:text-dark-on-surface">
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
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 p-8 lg:p-10">
          <CustomTripForm />
        </div>
      </div>
    </main>
  );
}
