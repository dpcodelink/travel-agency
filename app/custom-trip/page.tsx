import Image from "next/image";
import { Phone, Mail } from "lucide-react";
import { CustomTripForm } from "@/components/CustomTripForm";

const ELENA_AVATAR = "/images/elena-rostova.jpg";

export default function CustomTripPage() {
  return (
    <main className="flex-1 w-full max-w-[1440px] mx-auto px-6 lg:px-10 py-12">
      <div className="rounded-2xl border border-light-outline-variant/70 dark:border-dark-outline-variant/70 bg-light-surface-container-lowest dark:bg-dark-surface-container-low shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Left High-Contrast Concierge Panel */}
        <div className="lg:col-span-5 bg-light-primary dark:bg-dark-surface-container-high text-light-on-primary dark:text-dark-on-surface p-8 lg:p-10 flex flex-col justify-between gap-8">
          <div className="flex flex-col gap-3">
            <span className="font-mono text-[12px] text-light-on-primary/75 dark:text-dark-secondary">
              BESPOKE CONCIERGE DESK
            </span>
            <h1 className="font-display text-[28px] sm:text-[30px] font-bold text-light-on-primary dark:text-dark-on-surface">
              Plan Your Custom Trip
            </h1>
            <p className="text-[13px] leading-[20px] text-light-on-primary/80 dark:text-dark-on-surface-variant">
              Share your dates, preferred hotel tier, and travel pace. Our
              regional specialist will draft a day-by-day plan within 2 hours.
            </p>
          </div>

          {/* Concierge Lead Card */}
          <div className="rounded-xl border border-light-on-primary/15 dark:border-dark-outline-variant/70 bg-light-on-primary/10 dark:bg-dark-surface p-4 flex items-center gap-4">
            <Image
              src={ELENA_AVATAR}
              alt="Elena Rostova"
              width={48}
              height={48}
              loading="eager"
              className="w-12 h-12 rounded-full object-cover shrink-0 border border-light-on-primary/30"
            />
            <div className="flex flex-col gap-0.5 min-w-0">
              <span className="text-[15px] font-semibold text-light-on-primary dark:text-dark-on-surface">
                Elena Rostova · Lead Editor
              </span>
              <span className="font-mono text-[12px] text-light-on-primary/75 dark:text-dark-secondary">
                ● ONLINE · ~15 MIN REPLY
              </span>
            </div>
          </div>

          {/* What Happens Next + Direct Contact */}
          <div className="flex flex-col gap-4 pt-4 border-t border-light-on-primary/15 dark:border-dark-outline-variant/60">
            <div className="flex flex-col gap-1.5">
              <span className="font-mono text-[12px] text-light-on-primary/75 dark:text-dark-secondary">
                WHAT HAPPENS NEXT
              </span>
              <span className="text-[13px] text-light-on-primary/90 dark:text-dark-on-surface">
                1. Dedicated specialist assigned to your route.
              </span>
              <span className="text-[13px] text-light-on-primary/90 dark:text-dark-on-surface">
                2. Transparent hotel &amp; transfer breakdown.
              </span>
              <span className="text-[13px] text-light-on-primary/90 dark:text-dark-on-surface">
                3. Unlimited revisions over WhatsApp.
              </span>
            </div>
            <div className="flex flex-col gap-1.5 pt-3 border-t border-light-on-primary/15 dark:border-dark-outline-variant/60 text-[13px] text-light-on-primary/90 dark:text-dark-on-surface">
              <span className="inline-flex items-center gap-2.5">
                <Phone className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>+1 (415) 890-4420</span>
              </span>
              <span className="inline-flex items-center gap-2.5">
                <Mail className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>concierge@atlasandtide.io</span>
              </span>
            </div>
          </div>
        </div>

        {/* Right Custom Trip Form Panel */}
        <div className="lg:col-span-7 p-8 lg:p-10">
          <CustomTripForm />
        </div>
      </div>
    </main>
  );
}
