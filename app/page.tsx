"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  MessageCircle,
  ChevronDown,
  Phone,
  Mail,
  Clock,
  CheckCircle2,
  ArrowRight,
  Star,
} from "lucide-react";
import { WHATSAPP_NUMBER } from "@/lib/travelData";
import { CustomSelect } from "@/components/CustomSelect";
import { PhoneInput } from "@/components/common/phone-input";
import { isValidPhoneNumber } from "react-phone-number-input";

const SEARCH_TABS = ["Holiday Packages", "Private Villas", "Scenic Rail"];
const STYLE_CHIPS = ["Honeymoon", "Adventure", "Family", "Luxury", "Weekend"];

export default function HomePage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("Holiday Packages");
  const [activeStyle, setActiveStyle] = useState("Honeymoon");
  const [inquiryPhone, setInquiryPhone] = useState("");
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [inquirySent, setInquirySent] = useState(false);

  return (
    <main className="flex-1 flex flex-col">
      {/* Full-Width Edge-to-Edge Hero + Integrated Tabbed Search */}
      <section className="relative w-full min-h-[520px] flex flex-col justify-between py-12 px-6 lg:px-10 overflow-hidden">
        <img
          src="/images/amalfi-coast.jpg"
          alt="Amalfi Coast editorial coastal cliffside"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-light-on-surface/55 via-light-on-surface/45 to-light-on-surface/85" />

        <div className="relative z-10 w-full max-w-[1440px] mx-auto flex flex-col items-center justify-between gap-8 flex-1">
          {/* Top Pill */}
          <span className="rounded-full bg-light-surface-container-lowest/90 text-light-primary px-4 py-1 text-[12px] font-semibold tracking-[0.3px]">
            ISSUE NO. 14 · 2027 COASTAL &amp; ALPINE COLLECTION
          </span>

          {/* Centered Editorial Headline */}
          <div className="max-w-3xl mx-auto text-center flex flex-col gap-3">
            <h1 className="font-display text-[32px] sm:text-[44px] leading-[1.14] tracking-[-0.8px] font-bold text-light-on-primary text-balance">
              Journeys written in <em className="italic">unhurried</em> detail.
            </h1>
            <p className="text-[15px] leading-[23px] text-light-on-primary/90 max-w-2xl mx-auto">
              Handpicked coastal retreats, alpine rail routes, and private local
              hosts across 34 countries — curated end-to-end by Atlas &amp;
              Tide.
            </p>
          </div>

          {/* Wide Integrated Tabbed Search Bar */}
          <div className="w-full max-w-5xl mx-auto rounded-2xl bg-light-surface-container-lowest dark:bg-dark-surface-container border border-light-outline-variant/80 dark:border-dark-outline-variant/80 p-4 shadow-xl flex flex-col gap-3.5">
            <div className="flex items-center justify-between gap-3 border-b border-light-outline-variant/60 dark:border-dark-outline-variant/60 pb-2.5 flex-wrap">
              <div className="flex items-center gap-2">
                {SEARCH_TABS.map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setActiveTab(tab)}
                    className={`rounded-lg px-3.5 py-1.5 text-[12px] font-semibold transition-colors ${
                      activeTab === tab
                        ? "bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary"
                        : "text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-low"
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
              <span className="hidden sm:inline-flex items-center gap-1 font-mono text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                4.9 <Star className="w-3 h-3 fill-current" aria-hidden="true" /> · 10,000+ GUESTS
              </span>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                router.push("/packages");
              }}
              className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
            >
              <label className="md:col-span-4 flex flex-col gap-1">
                <span className="text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Destination
                </span>
                <input
                  type="text"
                  placeholder="Amalfi, Kyoto, Patagonia, Marrakech..."
                  className="w-full rounded-lg border border-light-outline-variant/80 dark:border-dark-outline-variant/80 bg-light-surface-container-low dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface px-3.5 py-2.5 text-[13px]"
                />
              </label>

              <div className="md:col-span-3 flex flex-col gap-1">
                <span className="text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Duration
                </span>
                <CustomSelect
                  ariaLabel="Duration"
                  options={["5 – 7 Days", "8 – 12 Days", "14+ Days"]}
                />
              </div>

              <div className="md:col-span-3 flex flex-col gap-1">
                <span className="text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Budget
                </span>
                <CustomSelect
                  ariaLabel="Budget"
                  options={[
                    "$2,000 – $3,500",
                    "$3,500 – $6,000",
                    "$6,000+ Private",
                  ]}
                />
              </div>

              <div className="md:col-span-2 flex items-center gap-2">
                <button
                  type="submit"
                  className="flex-1 rounded-lg bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary py-2.5 px-4 text-[13px] font-semibold inline-flex items-center justify-center gap-1.5 hover:opacity-90 transition-opacity"
                >
                  <Search className="w-4 h-4" aria-hidden="true" />
                  <span>Explore</span>
                </button>
                <a
                  href="#inquiry"
                  aria-label="Chat on WhatsApp"
                  className="rounded-lg bg-whatsapp text-on-whatsapp py-2.5 px-3 text-[13px] font-semibold inline-flex items-center justify-center hover:opacity-90 transition-opacity"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                </a>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* Full-Width Trip Categories Strip */}
      <section
        aria-label="Trip Categories"
        className="w-full border-b border-light-outline-variant/60 dark:border-dark-outline-variant/60 bg-light-surface-container-lowest dark:bg-dark-surface-container-low"
      >
        <div className="w-full max-w-[1440px] mx-auto px-6 lg:px-10 py-4 flex items-center justify-between gap-4 overflow-x-auto">
          <div className="flex items-center gap-3">
            <span className="font-mono text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0 mr-2">
              CURATED BY STYLE:
            </span>
            {STYLE_CHIPS.map((style) => (
              <button
                key={style}
                type="button"
                onClick={() => setActiveStyle(style)}
                className={`shrink-0 rounded-full border px-4 py-1.5 text-[12px] font-semibold transition-colors ${
                  activeStyle === style
                    ? "border-light-primary dark:border-dark-primary bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary"
                    : "border-light-outline-variant/80 dark:border-dark-outline-variant/80 bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface hover:border-light-primary"
                }`}
              >
                {style}
              </button>
            ))}
          </div>
          <Link
            href="/custom-trip"
            className="hidden md:inline-flex items-center gap-1 text-[12px] font-semibold text-light-secondary dark:text-dark-secondary hover:underline shrink-0"
          >
            <span>Need a custom route?</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>
      </section>

      {/* Featured Packages (Large Feature Card + Right Stacked Pair) */}
      <section className="w-full max-w-[1440px] mx-auto px-6 lg:px-10 py-14 flex flex-col gap-6">
        <div className="flex items-end justify-between gap-4 border-b border-light-outline-variant/60 dark:border-dark-outline-variant/60 pb-4">
          <div>
            <span className="font-mono text-[12px] text-light-secondary dark:text-dark-secondary">
              01 / FEATURED PACKAGES
            </span>
            <h2 className="font-display text-[26px] sm:text-[30px] font-bold tracking-[-0.5px] text-light-on-surface dark:text-dark-on-surface mt-0.5">
              Featured Journeys
            </h2>
          </div>
          <Link
            href="/packages"
            className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-light-secondary dark:text-dark-secondary hover:underline"
          >
            <span>View All Packages</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Large Feature Card */}
          <Link
            href="/packages/amalfi-coast-capri-odyssey"
            className="group lg:col-span-7 rounded-2xl border border-light-outline-variant/70 dark:border-dark-outline-variant/70 bg-light-surface-container-lowest dark:bg-dark-surface-container-low shadow-sm overflow-hidden flex flex-col justify-between"
          >
            <div className="relative h-80 overflow-hidden">
              <img
                src="/images/amalfi-coast.jpg"
                alt="Amalfi Coast"
                className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-105"
              />
              <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2">
                <span className="rounded-full bg-light-surface-container-lowest/95 dark:bg-dark-surface/95 text-light-on-surface dark:text-dark-on-surface px-3.5 py-1 font-mono text-[12px] border border-light-outline-variant/70 dark:border-dark-outline-variant/70">
                  BEST SELLER · 6 DAYS
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-light-surface-container-lowest/95 dark:bg-dark-surface/95 text-light-on-surface dark:text-dark-on-surface px-3 py-1 font-mono text-[12px] border border-light-outline-variant/70 dark:border-dark-outline-variant/70">
                  <Star className="w-3 h-3 fill-current" aria-hidden="true" />
                  <span>4.9 (142)</span>
                </span>
              </div>
            </div>
            <div className="p-6 flex flex-col gap-4 flex-1 justify-between">
              <div className="flex flex-col gap-1.5">
                <span className="font-mono text-[12px] text-light-secondary dark:text-dark-secondary">
                  ITALY · PRIVATE BOAT &amp; BOUTIQUE STAYS
                </span>
                <h3 className="font-display text-[22px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                  Amalfi Coast &amp; Capri Private Charter
                </h3>
                <p className="text-[13px] leading-[20px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Cliffside suites in Positano, private Ravello garden access,
                  and a full-day wooden gozzo charter around Capri.
                </p>
              </div>
              <div className="pt-4 border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60 flex items-center justify-between gap-4">
                <div className="flex items-baseline gap-1.5">
                  <span className="font-display text-[17px] font-semibold text-light-primary dark:text-dark-primary tabular-nums">
                    $2,450
                  </span>
                  <span className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    / person
                  </span>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary px-4 py-2 text-[12px] font-semibold group-hover:opacity-90 transition-opacity">
                  <span>Explore Itinerary</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </span>
              </div>
            </div>
          </Link>

          {/* Right Stacked Pair */}
          <div className="lg:col-span-5 grid grid-rows-2 gap-6">
            <Link
              href="/packages/kyoto-hakone-ryokan-trail"
              className="group rounded-2xl border border-light-outline-variant/70 dark:border-dark-outline-variant/70 bg-light-surface-container-lowest dark:bg-dark-surface-container-low shadow-sm grid grid-cols-12 overflow-hidden"
            >
              <div className="col-span-5 relative overflow-hidden min-h-[210px]">
                <img
                  src="/images/kyoto-ryokan.jpg"
                  alt="Kyoto Ryokan"
                  className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-105"
                />
                <span className="inline-flex items-center gap-1 absolute top-3 left-3 rounded-full bg-light-surface-container-lowest/95 dark:bg-dark-surface/95 text-light-on-surface dark:text-dark-on-surface px-2.5 py-0.5 font-mono text-[12px] border border-light-outline-variant/70 dark:border-dark-outline-variant/70">
                  <Star className="w-3 h-3 fill-current" aria-hidden="true" />
                  <span>4.9</span>
                </span>
              </div>
              <div className="col-span-7 p-5 flex flex-col justify-between gap-3">
                <div className="flex flex-col gap-1">
                  <span className="font-mono text-[12px] text-light-secondary dark:text-dark-secondary">
                    8 DAYS · JAPAN
                  </span>
                  <h3 className="font-display text-[17px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                    Kyoto Ryokan &amp; Hakone
                  </h3>
                  <p className="text-[13px] leading-[20px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Private tea ceremony, cedar onsen suites, and Shinkansen
                    passes.
                  </p>
                </div>
                <div className="pt-3 border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60 flex items-center justify-between gap-2">
                  <span className="text-[15px] font-semibold text-light-primary dark:text-dark-primary tabular-nums">
                    From $3,180
                  </span>
                  <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-light-secondary dark:text-dark-secondary group-hover:underline">
                    <span>View</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                </div>
              </div>
            </Link>

            <Link
              href="/packages/patagonia-granite-towers"
              className="group rounded-2xl border border-light-outline-variant/70 dark:border-dark-outline-variant/70 bg-light-surface-container-lowest dark:bg-dark-surface-container-low shadow-sm grid grid-cols-12 overflow-hidden"
            >
              <div className="col-span-5 relative overflow-hidden min-h-[210px]">
                <img
                  src="/images/patagonia.jpg"
                  alt="Patagonia Peaks"
                  className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-105"
                />
                <span className="inline-flex items-center gap-1 absolute top-3 left-3 rounded-full bg-light-surface-container-lowest/95 dark:bg-dark-surface/95 text-light-on-surface dark:text-dark-on-surface px-2.5 py-0.5 font-mono text-[12px] border border-light-outline-variant/70 dark:border-dark-outline-variant/70">
                  <Star className="w-3 h-3 fill-current" aria-hidden="true" />
                  <span>4.8</span>
                </span>
              </div>
              <div className="col-span-7 p-5 flex flex-col justify-between gap-3">
                <div className="flex flex-col gap-1">
                  <span className="font-mono text-[12px] text-light-secondary dark:text-dark-secondary">
                    7 DAYS · CHILE
                  </span>
                  <h3 className="font-display text-[17px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                    Patagonia Eco-Lodge
                  </h3>
                  <p className="text-[13px] leading-[20px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Guided Torres del Paine treks, glacier boat tour, and
                    full-board lodge.
                  </p>
                </div>
                <div className="pt-3 border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60 flex items-center justify-between gap-2">
                  <span className="text-[15px] font-semibold text-light-primary dark:text-dark-primary tabular-nums">
                    From $2,890
                  </span>
                  <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-light-secondary dark:text-dark-secondary group-hover:underline">
                    <span>View</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </span>
                </div>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* Curated Regions */}
      <section className="w-full max-w-[1440px] mx-auto px-6 lg:px-10 pb-14 flex flex-col gap-6">
        <div className="flex items-end justify-between border-b border-light-outline-variant/60 dark:border-dark-outline-variant/60 pb-4">
          <h2 className="font-display text-[26px] sm:text-[30px] font-bold text-light-on-surface dark:text-dark-on-surface">
            Popular Destinations
          </h2>
          <Link
            href="/destinations"
            className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-light-secondary dark:text-dark-secondary hover:underline"
          >
            <span>All Destinations</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            {
              name: "Bali, Indonesia",
              trips: "14 TRIPS",
              img: "/images/bali-ubud.jpg",
            },
            {
              name: "Cyclades, Greece",
              trips: "9 TRIPS",
              img: "/images/santorini-cyclades.jpg",
            },
            {
              name: "Atlas, Morocco",
              trips: "7 TRIPS",
              img: "/images/morocco-atlas.jpg",
            },
            {
              name: "Dolomites, Italy",
              trips: "11 TRIPS",
              img: "/images/dolomites.jpg",
            },
          ].map((dest) => (
            <Link
              key={dest.name}
              href="/destinations"
              className="group rounded-2xl border border-light-outline-variant/70 dark:border-dark-outline-variant/70 bg-light-surface-container-lowest dark:bg-dark-surface-container-low shadow-sm overflow-hidden"
            >
              <div className="h-48 overflow-hidden">
                <img
                  src={dest.img}
                  alt={dest.name}
                  className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-105"
                />
              </div>
              <div className="p-5 flex items-center justify-between">
                <span className="font-display text-[17px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                  {dest.name}
                </span>
                <span className="font-mono text-[12px] text-light-secondary dark:text-dark-secondary">
                  {dest.trips}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Full-Bleed Why Travelers Choose Us Band */}
      <section className="w-full bg-light-surface-container-low/80 dark:bg-dark-surface-container-low border-y border-light-outline-variant/60 dark:border-dark-outline-variant/60 py-14">
        <div className="w-full max-w-[1440px] mx-auto px-6 lg:px-10 flex flex-col gap-6">
          <div className="flex flex-col gap-1">
            <h2 className="font-display text-[26px] sm:text-[30px] font-bold text-light-on-surface dark:text-dark-on-surface">
              Why Travelers Choose Us
            </h2>
            <p className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Independent boutique planning backed by verified local partners.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                num: "10,000+",
                title: "Happy Travelers",
                desc: "Across 34 countries with a 98% satisfaction score.",
                accent: false,
              },
              {
                num: "24/7",
                title: "WhatsApp Concierge",
                desc: "Direct access to your trip director before and during travel.",
                accent: true,
              },
              {
                num: "120+",
                title: "Curated Local Guides",
                desc: "Art historians, mountaineers, and culinary hosts vetted in person.",
                accent: false,
              },
              {
                num: "100%",
                title: "Best Price Guarantee",
                desc: "Direct boutique hotel contracts with zero hidden agency markups.",
                accent: false,
              },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-xl border border-light-outline-variant/70 dark:border-dark-outline-variant/70 bg-light-surface-container-lowest dark:bg-dark-surface-container p-6 flex flex-col gap-1.5 shadow-sm"
              >
                <span
                  className={`font-display text-[22px] font-semibold tabular-nums ${
                    item.accent
                      ? "text-whatsapp"
                      : "text-light-primary dark:text-dark-primary"
                  }`}
                >
                  {item.num}
                </span>
                <span className="text-[15px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                  {item.title}
                </span>
                <p className="text-[13px] leading-[20px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Seasonal Deals & Early-Bird Offers */}
      <section className="w-full max-w-[1440px] mx-auto px-6 lg:px-10 py-14 flex flex-col gap-6">
        <div className="flex items-end justify-between border-b border-light-outline-variant/60 dark:border-dark-outline-variant/60 pb-4">
          <h2 className="font-display text-[26px] sm:text-[30px] font-bold text-light-on-surface dark:text-dark-on-surface">
            Seasonal Deals &amp; Early-Bird Offers
          </h2>
          <Link
            href="/packages"
            className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-light-secondary dark:text-dark-secondary hover:underline"
          >
            <span>View All Offers</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <article className="rounded-2xl border border-light-outline-variant/70 dark:border-dark-outline-variant/70 bg-light-surface-container-lowest dark:bg-dark-surface-container-low shadow-sm overflow-hidden grid grid-cols-1 sm:grid-cols-12">
            <div className="sm:col-span-5 relative min-h-[200px]">
              <img
                src="/images/dolomites.jpg"
                alt="Dolomites"
                className="w-full h-full object-cover"
              />
              <span className="absolute top-3 left-3 rounded-full bg-light-secondary text-light-on-secondary px-3 py-0.5 font-mono text-[12px]">
                SAVE 15%
              </span>
            </div>
            <div className="sm:col-span-7 p-6 flex flex-col justify-between gap-3">
              <div>
                <span className="font-mono text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  5 DAYS · BOOK BY MAY 30
                </span>
                <h3 className="font-display text-[17px] font-semibold text-light-on-surface dark:text-dark-on-surface mt-1">
                  Dolomites Alpine Chalets
                </h3>
                <p className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                  Complimentary private lakeside spa session and half-board
                  dining.
                </p>
              </div>
              <div className="pt-3 border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60 flex items-center justify-between">
                <div className="flex items-baseline gap-2">
                  <span className="text-[17px] font-semibold text-light-on-surface dark:text-dark-on-surface tabular-nums">
                    $1,980
                  </span>
                  <span className="text-[13px] text-light-on-surface-variant line-through tabular-nums">
                    $2,330
                  </span>
                </div>
                <Link
                  href="/packages/dolomites-alpine-chalets"
                  className="rounded-lg bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary px-4 py-1.5 text-[12px] font-semibold"
                >
                  Claim Offer
                </Link>
              </div>
            </div>
          </article>

          <article className="rounded-2xl border border-light-outline-variant/70 dark:border-dark-outline-variant/70 bg-light-surface-container-lowest dark:bg-dark-surface-container-low shadow-sm overflow-hidden grid grid-cols-1 sm:grid-cols-12">
            <div className="sm:col-span-5 relative min-h-[200px]">
              <img
                src="/images/swiss-rail.jpg"
                alt="Serengeti Safari"
                className="w-full h-full object-cover"
              />
              <span className="absolute top-3 left-3 rounded-full bg-light-secondary text-light-on-secondary px-3 py-0.5 font-mono text-[12px]">
                $350 OFF
              </span>
            </div>
            <div className="sm:col-span-7 p-6 flex flex-col justify-between gap-3">
              <div>
                <span className="font-mono text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  6 DAYS · EARLY BIRD
                </span>
                <h3 className="font-display text-[17px] font-semibold text-light-on-surface dark:text-dark-on-surface mt-1">
                  Serengeti &amp; Ngorongoro Safari
                </h3>
                <p className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant mt-1">
                  Complimentary private bush flight upgrade for summer
                  departures.
                </p>
              </div>
              <div className="pt-3 border-t border-light-outline-variant/60 dark:border-dark-outline-variant/60 flex items-center justify-between">
                <div className="flex items-baseline gap-2">
                  <span className="text-[17px] font-semibold text-light-on-surface dark:text-dark-on-surface tabular-nums">
                    $3,900
                  </span>
                  <span className="text-[13px] text-light-on-surface-variant line-through tabular-nums">
                    $4,250
                  </span>
                </div>
                <Link
                  href="/packages/serengeti-ngorongoro-safari"
                  className="rounded-lg bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary px-4 py-1.5 text-[12px] font-semibold"
                >
                  Claim Offer
                </Link>
              </div>
            </div>
          </article>
        </div>
      </section>

      {/* 3-Column Traveler Stories */}
      <section className="w-full max-w-[1440px] mx-auto px-6 lg:px-10 pb-14 flex flex-col gap-6">
        <div className="border-b border-light-outline-variant/60 dark:border-dark-outline-variant/60 pb-4">
          <h2 className="font-display text-[26px] sm:text-[30px] font-bold text-light-on-surface dark:text-dark-on-surface">
            Traveler Stories
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              rating: "5.0",
              tag: "6-DAY PRIVATE",
              quote:
                "Every boat transfer and dinner reservation in Positano ran like clockwork. Having our coordinator on WhatsApp made the whole week effortless.",
              author: "CLAIRE & HENRIK · AMALFI COAST",
            },
            {
              rating: "5.0",
              tag: "8-DAY CULTURAL",
              quote:
                "Our Kyoto ryokan was tucked down a quiet lantern alley we never would have found on our own. Worth every penny for the local insight.",
              author: "DANIELA MORALES · KYOTO & HAKONE",
            },
            {
              rating: "4.9",
              tag: "7-DAY EXPEDITION",
              quote:
                "Patagonia logistics can be daunting, but the eco-lodge pacing and private glacier boat charter were balanced for hikers and photographers.",
              author: "ARJUN & PRIYA NAIR · PATAGONIA",
            },
          ].map((story) => (
            <blockquote
              key={story.author}
              className="rounded-2xl border border-light-outline-variant/70 dark:border-dark-outline-variant/70 bg-light-surface-container-lowest dark:bg-dark-surface-container-low shadow-sm p-6 flex flex-col justify-between gap-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1 font-mono text-[12px] text-light-primary dark:text-dark-primary">
                  <span>{story.rating}</span>
                  <Star className="w-3 h-3 fill-current" aria-hidden="true" />
                </span>
                <span className="rounded-full bg-light-surface-container-low dark:bg-dark-surface-container px-2.5 py-0.5 font-mono text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {story.tag}
                </span>
              </div>
              <p className="text-[13px] leading-[20px] text-light-on-surface dark:text-dark-on-surface">
                &ldquo;{story.quote}&rdquo;
              </p>
              <footer className="font-mono text-[12px] text-light-secondary dark:text-dark-secondary">
                {story.author}
              </footer>
            </blockquote>
          ))}
        </div>
      </section>

      {/* Full-Width 2-Column FAQ Grid */}
      <section className="w-full max-w-[1440px] mx-auto px-6 lg:px-10 pb-14 flex flex-col gap-6">
        <div className="flex items-end justify-between gap-4 border-b border-light-outline-variant/60 dark:border-dark-outline-variant/60 pb-4">
          <div>
            <span className="font-mono text-[12px] text-light-secondary dark:text-dark-secondary">
              CONCIERGE FAQ
            </span>
            <h2 className="font-display text-[26px] sm:text-[30px] font-bold text-light-on-surface dark:text-dark-on-surface mt-0.5">
              Frequently Asked Questions
            </h2>
          </div>
          <a
            href="#inquiry"
            className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-light-secondary dark:text-dark-secondary hover:underline"
          >
            <span>Ask a Specialist</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
          {[
            {
              q: "Do you provide visa assistance and entry documentation?",
              a: "Yes — every international booking includes confirmed hotel vouchers and official visa support letters.",
            },
            {
              q: "What is your cancellation and rescheduling policy?",
              a: "Free date shifts up to 30 days prior to departure on all land packages with zero administrative penalty.",
            },
            {
              q: "Can I pay in installments or split deposits?",
              a: "Yes — reserve your itinerary with a 25% deposit and settle the remaining balance 30 days before departure.",
            },
            {
              q: "Are flights included or arranged separately?",
              a: "Land packages exclude international airfare by default, though our desk can ticket preferred flights on request.",
            },
          ].map((faq) => (
            <details
              key={faq.q}
              open
              className="group rounded-2xl border border-light-outline-variant/70 dark:border-dark-outline-variant/70 bg-light-surface-container-lowest dark:bg-dark-surface-container-low shadow-sm p-6 flex flex-col"
            >
              <summary className="list-none flex items-center justify-between gap-4 text-[15px] font-semibold text-light-on-surface dark:text-dark-on-surface cursor-pointer">
                <span>{faq.q}</span>
                <ChevronDown
                  className="w-4 h-4 text-light-on-surface-variant dark:text-dark-on-surface-variant shrink-0 transition-transform group-open:rotate-180"
                  aria-hidden="true"
                />
              </summary>
              <p className="pt-3 text-[13px] leading-[20px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {faq.a}
              </p>
            </details>
          ))}
        </div>
      </section>

      {/* Full-Width Two-Panel Concierge Contact Section */}
      <section
        id="inquiry"
        className="w-full max-w-[1440px] mx-auto px-6 lg:px-10 pb-16"
      >
        <div className="rounded-2xl border border-light-outline-variant/70 dark:border-dark-outline-variant/70 bg-light-surface-container-lowest dark:bg-dark-surface-container-low shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          {/* Left High-Contrast Concierge Panel */}
          <div className="lg:col-span-5 bg-light-primary dark:bg-dark-surface-container-high text-light-on-primary dark:text-dark-on-surface p-8 lg:p-10 flex flex-col justify-between gap-8">
            <div className="flex flex-col gap-3">
              <span className="font-mono text-[12px] text-light-on-primary/75 dark:text-dark-secondary">
                BESPOKE CONCIERGE DESK
              </span>
              <h2 className="font-display text-[26px] sm:text-[30px] font-bold text-light-on-primary dark:text-dark-on-surface">
                Plan Your Custom Trip
              </h2>
              <p className="text-[13px] leading-[20px] text-light-on-primary/80 dark:text-dark-on-surface-variant">
                Share your rough dates and wish list. Our regional desk drafts
                a tailored day-by-day route within 2 hours.
              </p>
            </div>

            <div className="rounded-xl border border-light-on-primary/15 dark:border-dark-outline-variant/70 bg-light-on-primary/10 dark:bg-dark-surface p-4 flex items-center gap-4">
              <img
                src="/images/elena-rostova.jpg"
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

            <div className="flex flex-col gap-2.5 pt-4 border-t border-light-on-primary/15 dark:border-dark-outline-variant/60 text-[13px] text-light-on-primary/90 dark:text-dark-on-surface">
              <span className="inline-flex items-center gap-2.5">
                <Phone className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>+1 (415) 890-4420</span>
              </span>
              <span className="inline-flex items-center gap-2.5">
                <Mail className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>concierge@atlasandtide.io</span>
              </span>
              <span className="inline-flex items-center gap-2.5">
                <Clock className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>2-hour itinerary turnaround · Zero planning fees</span>
              </span>
            </div>
          </div>

          {/* Right Form Panel */}
          <div className="lg:col-span-7 p-8 lg:p-10">
            {inquirySent ? (
              <div className="h-full flex flex-col items-center justify-center text-center gap-3 py-8">
                <CheckCircle2
                  className="w-10 h-10 text-whatsapp"
                  aria-hidden="true"
                />
                <h3 className="font-display text-[20px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                  Inquiry Received
                </h3>
                <p className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-md">
                  Elena and our regional desk will reply via WhatsApp and email
                  within 2 hours.
                </p>
                <button
                  type="button"
                  onClick={() => setInquirySent(false)}
                  className="text-[12px] font-semibold text-light-secondary dark:text-dark-secondary underline"
                >
                  Send another inquiry
                </button>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!inquiryPhone || !isValidPhoneNumber(inquiryPhone)) {
                    setPhoneError("Please enter a valid WhatsApp number.");
                    return;
                  }
                  setPhoneError(null);
                  setInquirySent(true);
                }}
                className="grid grid-cols-1 sm:grid-cols-2 gap-5"
              >
                <label className="flex flex-col gap-1.5">
                  <span className="text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Full Name
                  </span>
                  <input
                    type="text"
                    required
                    placeholder="Elena Rostova"
                    className="rounded-lg border border-light-outline-variant/80 dark:border-dark-outline-variant/80 bg-light-surface-container-low dark:bg-dark-surface-container px-3.5 py-2.5 text-[13px] text-light-on-surface dark:text-dark-on-surface"
                  />
                </label>

                <div className="flex flex-col gap-1.5">
                  <span className="text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    WhatsApp Number
                  </span>
                  <PhoneInput
                    defaultCountry="IN"
                    value={inquiryPhone}
                    onChange={(val: string | undefined) => {
                      setInquiryPhone(val || "");
                      if (phoneError) setPhoneError(null);
                    }}
                    placeholder="98765 43210"
                    className="h-10 rounded-lg border-light-outline-variant/80 dark:border-dark-outline-variant/80 bg-light-surface-container-low dark:bg-dark-surface-container"
                  />
                  {phoneError && (
                    <span className="text-[12px] text-red-500">
                      {phoneError}
                    </span>
                  )}
                </div>

                <label className="flex flex-col gap-1.5">
                  <span className="text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Email Address
                  </span>
                  <input
                    type="email"
                    required
                    placeholder="you@example.com"
                    className="rounded-lg border border-light-outline-variant/80 dark:border-dark-outline-variant/80 bg-light-surface-container-low dark:bg-dark-surface-container px-3.5 py-2.5 text-[13px] text-light-on-surface dark:text-dark-on-surface"
                  />
                </label>

                <label className="flex flex-col gap-1.5">
                  <span className="text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Destination &amp; Month
                  </span>
                  <input
                    type="text"
                    placeholder="Amalfi Coast · September"
                    className="rounded-lg border border-light-outline-variant/80 dark:border-dark-outline-variant/80 bg-light-surface-container-low dark:bg-dark-surface-container px-3.5 py-2.5 text-[13px] text-light-on-surface dark:text-dark-on-surface"
                  />
                </label>

                <label className="sm:col-span-2 flex flex-col gap-1.5">
                  <span className="text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
                    Trip Notes &amp; Preferences
                  </span>
                  <textarea
                    rows={3}
                    placeholder="Tell us your preferred hotel style, pace, or special occasion..."
                    className="rounded-lg border border-light-outline-variant/80 dark:border-dark-outline-variant/80 bg-light-surface-container-low dark:bg-dark-surface-container px-3.5 py-2.5 text-[13px] text-light-on-surface dark:text-dark-on-surface resize-none"
                  />
                </label>

                <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-3 pt-2">
                  <a
                    href={`https://wa.me/${WHATSAPP_NUMBER}`}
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
                    <span>Send Inquiry</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
