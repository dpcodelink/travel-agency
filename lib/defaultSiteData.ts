export interface TravelPageSeo {
  title?: string;
  description?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
}

export interface WhyChooseItem {
  num: string;
  title: string;
  desc: string;
  accent?: boolean;
}

export interface TravelerStoryItem {
  rating: string;
  tag: string;
  quote: string;
  author: string;
}

export interface ConciergeFaqItem {
  q: string;
  a: string;
}

export interface AboutTeamItem {
  name: string;
  role: string;
  img: string;
}

export interface TravelSiteData extends Record<string, unknown> {
  // Brand & Navigation (Global -> /site-data)
  brandName: string;
  brandLogo: string;
  logoHeight: number;
  logoWidth?: number;
  navCtaText: string;
  navCtaUrl: string;

  // Theme Preferences (Global -> /site-data)
  themeColor: string;
  themeSecondaryColor: string;
  themeAccentColor: string;
  themeBgColor: string;
  themeTextColor: string;
  themeMode: "system" | "light" | "dark";
  fontPairing: string;
  cardRadius: "sharp" | "soft" | "rounded";
  hiddenSections: Record<string, boolean>;

  // Footer (Global -> /site-data)
  footerPhone: string;
  footerEmail: string;
  footerLocation: string;
  footerCopyright: string;

  // SEO & Scripts (Global -> /site-data)
  seo: {
    titleTemplate: string;
    defaultMetaDescription: string;
    favicon: string;
    pages: Record<string, TravelPageSeo>;
  };
  customScripts: {
    head: string;
    bodyStart: string;
    bodyEnd: string;
  };

  // Home Page Content (-> /pages/home)
  heroImage: string;
  heroBadge: string;
  heroTitle: string;
  heroSubtitle: string;
  featuredKicker: string;
  featuredTitle: string;
  featuredCtaLabel: string;
  destinationsTitle: string;
  destinationsCtaLabel: string;
  whyTitle: string;
  whySubtitle: string;
  whyItems: WhyChooseItem[];
  dealsTitle: string;
  dealsCtaLabel: string;
  storiesTitle: string;
  stories: TravelerStoryItem[];
  faqKicker: string;
  faqTitle: string;
  faq: ConciergeFaqItem[];
  conciergeKicker: string;
  conciergeTitle: string;
  conciergeSubtitle: string;
  conciergeAgentAvatar: string;
  conciergeAgentName: string;
  conciergeAgentStatus: string;
  conciergePhone: string;
  conciergeEmail: string;
  conciergeHours: string;

  // Destinations Page Header (-> /pages/destinations)
  destinationsPageKicker: string;
  destinationsPageTitle: string;

  // Blog / Guides Page Header (-> /pages/blog)
  blogPageKicker: string;
  blogPageTitle: string;

  // About Page Content (-> /pages/about)
  aboutKicker: string;
  aboutTitle: string;
  aboutSubtitle: string;
  aboutStat1Value: string;
  aboutStat1Label: string;
  aboutStat2Value: string;
  aboutStat2Label: string;
  aboutBadge1: string;
  aboutBadge2: string;
  aboutTeamTitle: string;
  aboutTeam: AboutTeamItem[];

  // Custom Trip Page Content (-> /pages/custom-trip)
  customTripKicker: string;
  customTripTitle: string;
  customTripSubtitle: string;
  customTripLeadAvatar: string;
  customTripLeadName: string;
  customTripLeadStatus: string;
  customTripStep1: string;
  customTripStep2: string;
  customTripStep3: string;
}

export const defaultSiteData: TravelSiteData = {
  brandName: "Atlas & Tide",
  brandLogo: "",
  logoHeight: 32,
  navCtaText: "Bespoke Planner",
  navCtaUrl: "/custom-trip",

  themeColor: "#18181b",
  themeSecondaryColor: "#0369a1",
  themeAccentColor: "#0f7b47",
  themeBgColor: "#faf9f7",
  themeTextColor: "#111827",
  themeMode: "system",
  fontPairing: "editorial",
  cardRadius: "soft",
  hiddenSections: {},

  footerPhone: "+1 (415) 890-4420",
  footerEmail: "concierge@atlasandtide.io",
  footerLocation: "San Francisco, CA",
  footerCopyright: "© 2027 · PRIVACY · TERMS",

  seo: {
    titleTemplate: "%s | Atlas & Tide",
    defaultMetaDescription:
      "Handcrafted private itineraries, boutique stays, and 24/7 WhatsApp concierge across 34 countries.",
    favicon: "",
    pages: {
      home: {
        title: "Editorial Travel Agency & Private Itineraries",
        description:
          "Handpicked coastal retreats, alpine rail routes, and private local hosts curated end-to-end.",
      },
      packages: {
        title: "Curated Tour Packages",
        description:
          "Browse private coastal, alpine, and cultural tour packages with transparent pricing.",
      },
      destinations: {
        title: "Destinations & Best Seasons",
        description:
          "Explore our regional travel atlas with seasonal timing and vetted boutique itineraries.",
      },
      about: {
        title: "Our Editorial House & Local Guides",
        description:
          "Meet the regional specialists and vetted local hosts behind Atlas & Tide.",
      },
      blog: {
        title: "Travel & Visa Guides",
        description:
          "Field dispatches, rail timetables, packing ledgers, and visa checklists.",
      },
      "custom-trip": {
        title: "Custom Trip Planner",
        description:
          "Share your dates and travel pace for a tailored day-by-day itinerary within 2 hours.",
      },
    },
  },
  customScripts: {
    head: "",
    bodyStart: "",
    bodyEnd: "",
  },

  heroImage: "/images/amalfi-coast.jpg",
  heroBadge: "ISSUE NO. 14 · 2027 COASTAL & ALPINE COLLECTION",
  heroTitle: "Journeys written in unhurried detail.",
  heroSubtitle:
    "Handpicked coastal retreats, alpine rail routes, and private local hosts across 34 countries — curated end-to-end by Atlas & Tide.",
  featuredKicker: "01 / FEATURED PACKAGES",
  featuredTitle: "Featured Journeys",
  featuredCtaLabel: "View All Packages",
  destinationsTitle: "Popular Destinations",
  destinationsCtaLabel: "All Destinations",
  whyTitle: "Why Travelers Choose Us",
  whySubtitle:
    "Independent boutique planning backed by verified local partners.",
  whyItems: [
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
  ],
  dealsTitle: "Seasonal Deals & Early-Bird Offers",
  dealsCtaLabel: "View All Offers",
  storiesTitle: "Traveler Stories",
  stories: [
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
  ],
  faqKicker: "CONCIERGE FAQ",
  faqTitle: "Frequently Asked Questions",
  faq: [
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
  ],
  conciergeKicker: "BESPOKE CONCIERGE DESK",
  conciergeTitle: "Plan Your Custom Trip",
  conciergeSubtitle:
    "Share your rough dates and wish list. Our regional desk drafts a tailored day-by-day route within 2 hours.",
  conciergeAgentAvatar: "/images/elena-rostova.jpg",
  conciergeAgentName: "Elena Rostova · Lead Editor",
  conciergeAgentStatus: "● ONLINE · ~15 MIN REPLY",
  conciergePhone: "+1 (415) 890-4420",
  conciergeEmail: "concierge@atlasandtide.io",
  conciergeHours: "2-hour itinerary turnaround · Zero planning fees",

  destinationsPageKicker: "REGIONAL ATLAS",
  destinationsPageTitle: "Destinations & Best Seasons",

  blogPageKicker: "EDITORIAL FIELD DISPATCHES",
  blogPageTitle: "Travel & Visa Guides",

  aboutKicker: "OUR EDITORIAL HOUSE",
  aboutTitle: "Independent travel curation backed by local hosts.",
  aboutSubtitle:
    "Founded in San Francisco, Atlas & Tide pairs magazine-grade destination research with real-time human logistics across 34 countries.",
  aboutStat1Value: "10,000+",
  aboutStat1Label: "Travelers Hosted",
  aboutStat2Value: "120+",
  aboutStat2Label: "Vetted Local Guides",
  aboutBadge1: "IATA ACCREDITED",
  aboutBadge2: "ATOL PROTECTED",
  aboutTeamTitle: "Regional Editors & Local Guides",
  aboutTeam: [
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
  ],

  customTripKicker: "BESPOKE CONCIERGE DESK",
  customTripTitle: "Plan Your Custom Trip",
  customTripSubtitle:
    "Share your dates, preferred hotel tier, and travel pace. Our regional specialist will draft a day-by-day plan within 2 hours.",
  customTripLeadAvatar: "/images/elena-rostova.jpg",
  customTripLeadName: "Elena Rostova · Lead Editor",
  customTripLeadStatus: "● ONLINE · ~15 MIN REPLY",
  customTripStep1: "1. Dedicated specialist assigned to your route.",
  customTripStep2: "2. Transparent hotel & transfer breakdown.",
  customTripStep3: "3. Unlimited revisions over WhatsApp.",
};

function mergeItemArray<T extends object>(
  defaults: T[],
  incoming: unknown,
): T[] {
  if (!Array.isArray(incoming)) return defaults.map((item) => ({ ...item }));
  return defaults.map((defItem, idx) => {
    const rawItem = incoming[idx];
    if (rawItem && typeof rawItem === "object" && !Array.isArray(rawItem)) {
      return { ...defItem, ...(rawItem as Partial<T>) };
    }
    return { ...defItem };
  });
}

export function mergeTravelSiteData(
  incoming?: Record<string, unknown> | null,
): TravelSiteData {
  if (!incoming || typeof incoming !== "object") {
    return structuredClone(defaultSiteData);
  }

  const incomingSeo =
    incoming.seo && typeof incoming.seo === "object"
      ? (incoming.seo as Partial<TravelSiteData["seo"]>)
      : {};
  const incomingSeoPages =
    incomingSeo.pages && typeof incomingSeo.pages === "object"
      ? incomingSeo.pages
      : {};

  const mergedSeoPages: Record<string, TravelPageSeo> = {};
  for (const [slug, defPage] of Object.entries(defaultSiteData.seo.pages)) {
    mergedSeoPages[slug] = {
      ...defPage,
      ...(incomingSeoPages[slug] || {}),
    };
  }
  for (const [slug, extraPage] of Object.entries(incomingSeoPages)) {
    if (!mergedSeoPages[slug]) {
      mergedSeoPages[slug] = extraPage;
    }
  }

  const incomingScripts =
    incoming.customScripts && typeof incoming.customScripts === "object"
      ? (incoming.customScripts as Partial<TravelSiteData["customScripts"]>)
      : {};

  const incomingHidden =
    incoming.hiddenSections && typeof incoming.hiddenSections === "object"
      ? (incoming.hiddenSections as Record<string, boolean>)
      : {};

  return {
    ...defaultSiteData,
    ...incoming,
    hiddenSections: {
      ...defaultSiteData.hiddenSections,
      ...incomingHidden,
    },
    seo: {
      ...defaultSiteData.seo,
      ...incomingSeo,
      pages: mergedSeoPages,
    },
    customScripts: {
      ...defaultSiteData.customScripts,
      ...incomingScripts,
    },
    whyItems: mergeItemArray(defaultSiteData.whyItems, incoming.whyItems),
    stories: mergeItemArray(defaultSiteData.stories, incoming.stories),
    faq: mergeItemArray(defaultSiteData.faq, incoming.faq),
    aboutTeam: mergeItemArray(defaultSiteData.aboutTeam, incoming.aboutTeam),
  } as TravelSiteData;
}
