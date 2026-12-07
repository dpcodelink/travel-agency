"use client";

import { useState } from "react";
import { Phone, Mail, MessageCircle, Plane, ArrowRight } from "lucide-react";
import { WHATSAPP_NUMBER } from "@/lib/travelData";
import { CustomSelect } from "@/components/CustomSelect";
import { PhoneInput } from "@/components/common/phone-input";
import { isValidPhoneNumber } from "react-phone-number-input";

const ELENA_AVATAR =
  "/images/elena-rostova.jpg";

export default function CustomTripPage() {
  const [phone, setPhone] = useState("");
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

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
            <img
              src={ELENA_AVATAR}
              alt="Elena Rostova"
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
          {submitted ? (
            <div className="h-full flex flex-col items-center justify-center text-center gap-3 py-10">
              <Plane
                className="w-10 h-10 text-light-secondary dark:text-dark-secondary"
                aria-hidden="true"
              />
              <h2 className="font-display text-[22px] font-bold text-light-on-surface dark:text-dark-on-surface">
                Custom Brief Submitted
              </h2>
              <p className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-md">
                Elena and our regional desk will reply via WhatsApp within 2
                hours with your draft itinerary.
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="text-[12px] font-semibold text-light-secondary dark:text-dark-secondary underline"
              >
                Submit another brief
              </button>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!phone || !isValidPhoneNumber(phone)) {
                  setPhoneError("Please enter a valid WhatsApp number.");
                  return;
                }
                setPhoneError(null);
                setSubmitted(true);
              }}
              className="grid grid-cols-1 sm:grid-cols-2 gap-5"
            >
              <div className="flex flex-col gap-1.5">
                <span className="text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Destination
                </span>
                <CustomSelect
                  ariaLabel="Destination"
                  options={[
                    "Amalfi Coast & Capri",
                    "Kyoto & Hakone",
                    "Patagonia, Chile",
                    "Marrakech & Atlas",
                  ]}
                />
              </div>

              <label className="flex flex-col gap-1.5">
                <span className="text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Travel Dates / Month
                </span>
                <input
                  type="text"
                  required
                  placeholder="September 2027"
                  className="rounded-lg border border-light-outline-variant/80 dark:border-dark-outline-variant/80 bg-light-surface-container-low dark:bg-dark-surface-container px-3.5 py-2.5 text-[13px]"
                />
              </label>

              <div className="flex flex-col gap-1.5">
                <span className="text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Travelers
                </span>
                <CustomSelect
                  ariaLabel="Travelers"
                  options={[
                    "2 Adults",
                    "4 Guests (Family)",
                    "6+ Guests (Group)",
                  ]}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <span className="text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Hotel Tier
                </span>
                <CustomSelect
                  ariaLabel="Hotel Tier"
                  options={[
                    "4-Star Boutique",
                    "5-Star Luxury",
                    "Private Villa",
                  ]}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <span className="text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Budget per Person
                </span>
                <CustomSelect
                  ariaLabel="Budget per Person"
                  options={["$2,000 – $3,500", "$3,500 – $5,000", "$5,000+"]}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <span className="text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  WhatsApp Number
                </span>
                <PhoneInput
                  defaultCountry="IN"
                  value={phone}
                  onChange={(val: string | undefined) => {
                    setPhone(val || "");
                    if (phoneError) setPhoneError(null);
                  }}
                  placeholder="98765 43210"
                  className="h-10 rounded-lg border-light-outline-variant/80 dark:border-dark-outline-variant/80 bg-light-surface-container-low dark:bg-dark-surface-container"
                />
                {phoneError && (
                  <span className="text-[12px] text-red-500">{phoneError}</span>
                )}
              </div>

              <label className="sm:col-span-2 flex flex-col gap-1.5">
                <span className="text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Trip Notes &amp; Preferences
                </span>
                <textarea
                  rows={3}
                  placeholder="Tell us your preferred hotel style, pace, or special occasion..."
                  className="rounded-lg border border-light-outline-variant/80 dark:border-dark-outline-variant/80 bg-light-surface-container-low dark:bg-dark-surface-container px-3.5 py-2.5 text-[13px] resize-none"
                />
              </label>

              <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-3 pt-2">
                <a
                  href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                    "Hello! I'd like to plan a custom trip.",
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-xl bg-whatsapp text-on-whatsapp px-5 py-2.5 text-[13px] font-semibold inline-flex items-center gap-2 hover:opacity-90"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  <span>Chat on WhatsApp</span>
                </a>
                <button
                  type="submit"
                  className="rounded-xl bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary px-6 py-2.5 text-[13px] font-semibold hover:opacity-90 inline-flex items-center gap-1.5"
                >
                  <span>Submit Custom Brief</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}
