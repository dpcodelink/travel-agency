export interface TravelPackage {
  slug: string;
  title: string;
  region: string;
  country: string;
  duration: string;
  days: number;
  price: number;
  rating: string;
  category: string;
  pace: "Relaxed" | "Balanced" | "Active";
  groupSize: string;
  season: string;
  hotelTier: string;
  badge?: string;
  image: string;
  summary: string;
  highlights: string[];
  itinerary: { day: string; title: string; description: string }[];
  inclusions: string[];
  exclusions: string[];
}

export interface Destination {
  slug: string;
  name: string;
  region: string;
  bestTime: string;
  packageCount: number;
  image: string;
  tagline: string;
}

export interface TravelGuide {
  slug: string;
  title: string;
  category: string;
  readTime: string;
  date: string;
  image: string;
  excerpt: string;
}

export const WHATSAPP_NUMBER = "14158904421";

export const PACKAGES: TravelPackage[] = [
  {
    slug: "amalfi-coast-capri-odyssey",
    title: "Amalfi Coast & Capri Odyssey",
    region: "Europe",
    country: "Italy",
    duration: "6 Days / 5 Nights",
    days: 6,
    price: 2450,
    rating: "4.9",
    category: "Coastal",
    pace: "Balanced",
    groupSize: "2–8 Guests",
    season: "May – Oct",
    hotelTier: "4★–5★ Cliffside Boutique",
    badge: "Best Seller",
    image:
      "/images/amalfi-coast.jpg",
    summary:
      "Private wooden gozzo boat charters, cliffside lemon groves in Ravello, and sunset aperitivos overlooking Positano.",
    highlights: [
      "Private Riva-style boat day around Capri & the Blue Grotto",
      "Hands-on pasta & limoncello tasting in a Ravello villa",
      "Guided Path of the Gods coastal ridge walk",
      "Chauffeured Mercedes transfers from Naples",
    ],
    itinerary: [
      {
        day: "Day 01",
        title: "Naples Arrival & Positano Cliffside Check-In",
        description:
          "Private transfer along the Sorrentine Peninsula to your sea-view terrace suite, followed by a welcome coastal dinner.",
      },
      {
        day: "Day 02",
        title: "Private Boat Charter to Capri & Anacapri",
        description:
          "Sail past the Faraglioni sea stacks, swim in secluded coves, and ride the Monte Solaro chairlift.",
      },
      {
        day: "Day 03",
        title: "Path of the Gods & Praiano",
        description:
          "Morning guided hike high above the Tyrrhenian Sea with a farm-to-table lunch in Nocelle.",
      },
      {
        day: "Day 04",
        title: "Ravello Gardens & Culinary Workshop",
        description:
          "Explore Villa Cimbrone's Terrace of Infinity and cook handmade scialatielli with a local chef.",
      },
      {
        day: "Day 05",
        title: "Amalfi Cathedral & Leisurely Beach Club",
        description:
          "Morning stroll through historic Amalfi and reserved sunbeds at a private cove.",
      },
      {
        day: "Day 06",
        title: "Departure to Naples",
        description:
          "Espresso on the terrace before your private chauffeur transfer to Naples airport or rail station.",
      },
    ],
    inclusions: [
      "5 nights in handpicked boutique coastal hotels with daily breakfast",
      "Private full-day Capri boat charter with skipper & refreshments",
      "All private Mercedes airport & inter-town transfers",
      "24/7 WhatsApp concierge throughout your trip",
    ],
    exclusions: [
      "International airfare",
      "City tourist tax (€4–€6 per person/night)",
      "Personal travel insurance & gratuities",
    ],
  },
  {
    slug: "kyoto-hakone-ryokan-trail",
    title: "Kyoto & Hakone Ryokan Trail",
    region: "Asia",
    country: "Japan",
    duration: "8 Days / 7 Nights",
    days: 8,
    price: 3190,
    rating: "4.9",
    category: "Cultural",
    pace: "Balanced",
    groupSize: "2–6 Guests",
    season: "Mar – Nov",
    hotelTier: "Luxury Ryokan & Design Hotel",
    badge: "Editor's Pick",
    image:
      "/images/kyoto-ryokan.jpg",
    summary:
      "Private tea ceremonies in Gion, bamboo dawn walks in Arashiyama, and open-air cedar onsen baths facing Mt. Fuji.",
    highlights: [
      "Two nights in a private-onsen Hakone ryokan with kaiseki",
      "Early-access Arashiyama bamboo & temple walk",
      "Shinkansen Green Car tickets included",
    ],
    itinerary: [
      {
        day: "Day 01–02",
        title: "Kyoto Temples & Gion Evening",
        description:
          "Settle into a machiya-inspired hotel and walk lantern-lit Pontocho Alley with a local historian.",
      },
      {
        day: "Day 03–04",
        title: "Arashiyama, Tea Ceremony & Nara",
        description:
          "Private matcha ceremony in Uji and serene cedar forest trails.",
      },
      {
        day: "Day 05–06",
        title: "Hakone Open-Air Onsen & Lake Ashi",
        description:
          "Bullet train to Hakone for volcanic valley views and multi-course kaiseki dining.",
      },
      {
        day: "Day 07–08",
        title: "Tokyo Design District & Departure",
        description:
          "Final night in Aoyama before your private Haneda/Narita transfer.",
      },
    ],
    inclusions: [
      "7 nights across Kyoto, Hakone ryokan, and Tokyo",
      "Shinkansen bullet train passes & private transfers",
      "Daily breakfast + 2 traditional kaiseki dinners",
    ],
    exclusions: ["International flights", "Lunches & personal shopping"],
  },
  {
    slug: "patagonia-granite-towers",
    title: "Patagonia Granite Towers",
    region: "Americas",
    country: "Chile",
    duration: "7 Days / 6 Nights",
    days: 7,
    price: 3680,
    rating: "4.8",
    category: "Adventure",
    pace: "Active",
    groupSize: "4–10 Guests",
    season: "Nov – Mar",
    hotelTier: "Eco-Luxury Estancia",
    image:
      "/images/patagonia.jpg",
    summary:
      "Guided treks beneath Torres del Paine's granite spires, Grey Glacier boat crossings, and warm Patagonian estancias.",
    highlights: [
      "Full-day Base of the Towers guided trek",
      "Navigation across Lago Grey to the glacier wall",
      "All-inclusive estancia dining & Chilean wines",
    ],
    itinerary: [
      {
        day: "Day 01–02",
        title: "Puerto Natales & Torres del Paine",
        description:
          "Scenic drive across the Patagonian steppe to your eco-lodge.",
      },
      {
        day: "Day 03–05",
        title: "French Valley & Grey Glacier",
        description:
          "Guided day hikes with mountain leaders and catamaran crossing.",
      },
      {
        day: "Day 06–07",
        title: "Estancia Farewell & Return",
        description:
          "Horseback ride or fjord walk before returning to Punta Arenas.",
      },
    ],
    inclusions: [
      "6 nights eco-lodge accommodation with all meals",
      "Certified mountain guides & park entry fees",
      "4x4 transfers from Punta Arenas",
    ],
    exclusions: ["Domestic flights to Punta Arenas", "Gear rental"],
  },
  {
    slug: "dolomites-alpine-chalets",
    title: "Dolomites Alpine Chalets",
    region: "Europe",
    country: "Italy",
    duration: "5 Days / 4 Nights",
    days: 5,
    price: 2150,
    rating: "4.9",
    category: "Alpine",
    pace: "Balanced",
    groupSize: "2–8 Guests",
    season: "Jun – Sep",
    hotelTier: "5★ Timber Spa Chalet",
    badge: "Save 12%",
    image:
      "/images/dolomites.jpg",
    summary:
      "Sunrise above Lago di Braies, Seceda ridgeline cable cars, and Ladin mountain cuisine in South Tyrol.",
    highlights: [
      "Private sunrise access to Lago di Braies",
      "Seceda & Alpe di Siusi panoramic ridge walks",
      "Finnish sauna & heated infinity pool overlooking peaks",
    ],
    itinerary: [
      {
        day: "Day 01–02",
        title: "Cortina & Tre Cime di Lavaredo",
        description:
          "Alpine transfers and gentle circuit around the iconic Three Peaks.",
      },
      {
        day: "Day 03–05",
        title: "Val Gardena, Seceda & Departure",
        description:
          "Ridge walks, mountain rifugio lunches, and spa afternoons.",
      },
    ],
    inclusions: [
      "4 nights luxury chalet with half-board dining",
      "All cable car passes & private transfers",
    ],
    exclusions: ["Flights to Venice", "Lunches"],
  },
  {
    slug: "bali-ubud-uluwatu-sanctuary",
    title: "Bali: Ubud & Uluwatu Sanctuary",
    region: "Asia",
    country: "Indonesia",
    duration: "7 Days / 6 Nights",
    days: 7,
    price: 1890,
    rating: "4.8",
    category: "Honeymoon",
    pace: "Relaxed",
    groupSize: "2 Guests",
    season: "Apr – Oct",
    hotelTier: "Private Pool Villas",
    image:
      "/images/bali-ubud.jpg",
    summary:
      "Jungle infinity pools in Ubud, private Balinese purification rituals, and clifftop sunsets in Uluwatu.",
    highlights: [
      "Private plunge-pool villas in both Ubud & Uluwatu",
      "Sunrise Mount Batur jeep excursion",
      "Couples spa ritual & cliffside seafood dinner",
    ],
    itinerary: [
      {
        day: "Day 01–03",
        title: "Ubud Rice Terraces & Jungle Villa",
        description: "Arrive to a secluded canopy villa with floating breakfast.",
      },
      {
        day: "Day 04–07",
        title: "Uluwatu Cliffs & Indian Ocean",
        description: "Beach club afternoons and Kecak fire dance at sunset.",
      },
    ],
    inclusions: [
      "6 nights private pool villas with breakfast",
      "Private driver & airport transfers",
    ],
    exclusions: ["International flights", "Personal expenses"],
  },
  {
    slug: "serengeti-ngorongoro-safari",
    title: "Serengeti & Ngorongoro Safari",
    region: "Africa",
    country: "Tanzania",
    duration: "6 Days / 5 Nights",
    days: 6,
    price: 4250,
    rating: "5.0",
    category: "Safari",
    pace: "Balanced",
    groupSize: "2–6 Guests",
    season: "Jun – Oct",
    hotelTier: "Tented Luxury Camps",
    image:
      "/images/swiss-rail.jpg",
    summary:
      "Private 4x4 game drives across the Great Migration corridors and sunrise ballooning over the savannah.",
    highlights: [
      "Private pop-up-roof Land Cruiser with master tracker",
      "Ngorongoro Crater floor full-day safari",
      "Sundowners in the Serengeti bush",
    ],
    itinerary: [
      {
        day: "Day 01–02",
        title: "Arusha & Ngorongoro Crater",
        description: "Descend into the caldera for rhino and lion sightings.",
      },
      {
        day: "Day 03–06",
        title: "Central Serengeti & Bush Flight",
        description:
          "Morning and dusk game drives followed by bush flight to Kilimanjaro.",
      },
    ],
    inclusions: [
      "5 nights luxury tented camps, all-inclusive",
      "All park fees, 4x4 vehicle & bush flight",
    ],
    exclusions: ["International airfare", "Hot air balloon add-on"],
  },
];

export const DESTINATIONS: Destination[] = [
  {
    slug: "italy",
    name: "Amalfi & Dolomites, Italy",
    region: "Europe",
    bestTime: "May – October",
    packageCount: 14,
    image:
      "/images/amalfi-coast.jpg",
    tagline: "Coastal cliffs, alpine spires, and slow regional gastronomy.",
  },
  {
    slug: "japan",
    name: "Kyoto & Hakone, Japan",
    region: "Asia",
    bestTime: "Mar – May · Oct – Nov",
    packageCount: 9,
    image:
      "/images/kyoto-ryokan.jpg",
    tagline: "Ancient shrines, cedar onsens, and precision rail journeys.",
  },
  {
    slug: "chile",
    name: "Patagonia, Chile",
    region: "Americas",
    bestTime: "November – March",
    packageCount: 6,
    image:
      "/images/patagonia.jpg",
    tagline: "Granite massifs, turquoise fjords, and windswept steppes.",
  },
  {
    slug: "indonesia",
    name: "Ubud & Bali, Indonesia",
    region: "Asia",
    bestTime: "April – October",
    packageCount: 11,
    image:
      "/images/bali-ubud.jpg",
    tagline: "Terraced jungles, volcanic sunrises, and ocean sanctuaries.",
  },
  {
    slug: "tanzania",
    name: "Serengeti, Tanzania",
    region: "Africa",
    bestTime: "June – October",
    packageCount: 7,
    image:
      "/images/morocco-atlas.jpg",
    tagline: "Endless savannah horizons and private conservation camps.",
  },
  {
    slug: "greece",
    name: "Cyclades Islands, Greece",
    region: "Europe",
    bestTime: "May – September",
    packageCount: 10,
    image:
      "/images/santorini-cyclades.jpg",
    tagline: "Whitewashed villages, Aegean sailing, and cliffside sunsets.",
  },
];

export const GUIDES: TravelGuide[] = [
  {
    slug: "amalfi-without-crowds",
    title: "Amalfi Without the Crowds: A 2027 Local Playbook",
    category: "Coastal",
    readTime: "6 min read",
    date: "May 2027",
    image:
      "/images/amalfi-coast.jpg",
    excerpt:
      "Timing ferry departures, booking private gozzo boats from Praiano, and finding quiet lemon-grove lunches.",
  },
  {
    slug: "japan-schengen-entry-checklist",
    title: "Japan & Schengen Entry Checklist 2027",
    category: "Visa & Entry",
    readTime: "5 min read",
    date: "April 2027",
    image:
      "/images/kyoto-ryokan.jpg",
    excerpt:
      "Everything you need for ETIAS pre-authorization, Visit Japan Web QR codes, and passport validity.",
  },
  {
    slug: "packing-for-patagonia",
    title: "Layering for Four Seasons in One Day in Patagonia",
    category: "Packing",
    readTime: "4 min read",
    date: "March 2027",
    image:
      "/images/patagonia.jpg",
    excerpt:
      "Merino base layers, windproof shells, and lightweight trekking poles that fit in a single carry-on.",
  },
];

export const TESTIMONIALS = [
  {
    name: "Elena & Marcus V.",
    trip: "Amalfi Coast & Capri · 6 Days",
    quote:
      "Every boat captain, driver, and hotelier knew our names before we arrived. Having their WhatsApp concierge on standby made the entire week effortless.",
  },
  {
    name: "Rohan Mehta",
    trip: "Kyoto & Hakone Ryokan Trail · 8 Days",
    quote:
      "The ryokan in Hakone and the early-morning Kyoto walk were unforgettable. Zero tourist traps, just thoughtful pacing.",
  },
  {
    name: "Claire & Tom H.",
    trip: "Serengeti & Ngorongoro · 6 Days",
    quote:
      "Our tracker spotted a leopard within 20 minutes of landing. Seamless logistics from start to finish.",
  },
];

export const FAQS = [
  {
    q: "Can every itinerary be customized to our dates and pace?",
    a: "Yes. Every journey is 100% private and tailored around your preferred travel dates, hotel tier, and daily pace.",
  },
  {
    q: "How does your 24/7 WhatsApp concierge work?",
    a: "Once you book, you get a dedicated WhatsApp thread with your trip designer and local ground team for real-time updates, restaurant bookings, and flight changes.",
  },
  {
    q: "Do you assist with visas and travel insurance?",
    a: "We provide full visa documentation support (hotel vouchers, confirmed itineraries, invitation letters) and can recommend comprehensive travel protection.",
  },
  {
    q: "What is your deposit and cancellation policy?",
    a: "Most trips require a 25% deposit to lock in boutique hotels, with flexible date-change options up to 45 days prior to departure.",
  },
];
