export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data: T;
  pagination?: PaginationMeta;
}

export type PackagePace = "Relaxed" | "Balanced" | "Active";

export type PackageCategory =
  | "Coastal"
  | "Cultural"
  | "Adventure"
  | "Alpine"
  | "Honeymoon"
  | "Safari"
  | string;

export interface PackageItineraryDay {
  day: string;
  title: string;
  description: string;
  image?: string;
}

export interface TravelPackage {
  id?: string | number;
  _id?: string;
  slug: string;
  title: string;
  destinationId?: string | null;
  destination?: { name: string; slug: string } | null;
  region: string;
  country: string;
  tripType?: "Domestic" | "International" | "";
  duration: string;
  days: number;
  price: number;
  originalPrice?: number | null;
  currency?: string;
  priceUnit?: string;
  rating: string;
  reviewsCount?: number;
  category: PackageCategory;
  pace: PackagePace;
  groupSize: string;
  season: string;
  hotelTier: string;
  badge?: string;
  image: string;
  images?: string[];
  summary: string;
  highlights: string[];
  itinerary: PackageItineraryDay[];
  inclusions: string[];
  exclusions: string[];
  featured?: boolean;
  isSeasonalDeal?: boolean;
  isAvailable?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface Destination {
  id?: string | number;
  _id?: string;
  slug: string;
  name: string;
  region: string;
  country?: string;
  bestTime: string;
  packageCount: number;
  image: string;
  tagline: string;
  featured?: boolean;
}

export interface TravelGuide {
  id?: string | number;
  _id?: string;
  slug: string;
  title: string;
  category: string;
  readTime: string;
  date: string;
  image: string;
  excerpt: string;
  content?: string;
  author?: string | { name: string };
  featured?: boolean;
  publishedAt?: string;
}

export interface TravelSpecialist {
  id?: string | number;
  name: string;
  role: string;
  location?: string;
  bio?: string;
  img: string;
}

export interface Testimonial {
  id?: string | number;
  name: string;
  trip: string;
  rating?: string;
  tag?: string;
  quote: string;
  location?: string;
}

export interface ReviewItem {
  _id?: string;
  name: string;
  rating: string;
  tag: string;
  quote: string;
  location: string;
  image: string;
  featured: boolean;
  createdAt?: string;
}

export interface FaqItem {
  q: string;
  a: string;
}

export interface Faq {
  _id?: string;
  question: string;
  answer: string;
  category: string;
  order: number;
  featured: boolean;
  createdAt?: string;
}

export interface TeamMember {
  _id?: string;
  name: string;
  role: string;
  image: string;
  bio: string;
  linkedin: string;
  featured: boolean;
  order: number;
  createdAt?: string;
}

export interface Feature {
  _id?: string;
  number: string;
  title: string;
  description: string;
  accent: boolean;
  icon: string;
  order: number;
  createdAt?: string;
}

export type EnquiryStatus =
  | "new"
  | "contacted"
  | "proposal_sent"
  | "booked"
  | "closed"
  | string;

export interface Enquiry {
  id?: string | number;
  _id?: string;
  fullName: string;
  email: string;
  whatsapp: string;
  destinationMonth?: string;
  notes?: string;
  packageSlug?: string;
  status?: EnquiryStatus;
  createdAt?: string;
  updatedAt?: string;
}

export interface CustomTripRequest {
  id?: string | number;
  _id?: string;
  destination: string;
  travelDates: string;
  travelers: string;
  hotelTier: string;
  budget: string;
  whatsapp: string;
  email?: string;
  fullName?: string;
  notes?: string;
  status?: EnquiryStatus;
  createdAt?: string;
}

export interface PackageProposalRequest {
  packageSlug: string;
  packageTitle: string;
  travelMonth: string;
  whatsapp: string;
}

export interface SiteData {
  siteName?: string;
  businessName?: string;
  tagline?: string;
  whatsappNumber?: string;
  contactPhone?: string;
  contactEmail?: string;
  officeAddress?: string;
  themeColor?: string;
  themeSecondaryColor?: string;
  themeAccentColor?: string;
  themeBgColor?: string;
  themeTextColor?: string;
  fontPairing?: string;
  customScripts?: {
    head?: string;
    bodyStart?: string;
    bodyEnd?: string;
  };
  [key: string]: unknown;
}

export type PackageResponse = ApiResponse<TravelPackage>;
export type PackageListResponse = ApiResponse<TravelPackage[]>;
export type DestinationListResponse = ApiResponse<Destination[]>;
export type GuideListResponse = ApiResponse<TravelGuide[]>;
export type EnquiryResponse = ApiResponse<Enquiry>;
export type EnquiryListResponse = ApiResponse<Enquiry[]>;
export type CustomTripListResponse = ApiResponse<CustomTripRequest[]>;
