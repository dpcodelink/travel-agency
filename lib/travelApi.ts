import axios from "axios";
import apiClient from "@/lib/apiClient";
import type { TravelPackage, Destination, TravelGuide } from "@/types";

function tenantConfig(siteId?: string) {
  return siteId ? { headers: { "x-tenant-id": siteId } } : undefined;
}

async function fetchCollection<T>(
  endpoint: string,
  siteId?: string,
  params?: Record<string, string | number | boolean>,
): Promise<T[]> {
  const res = await apiClient.get<{ success?: boolean; data?: T[] }>(
    endpoint,
    { params: { limit: 10, ...params }, ...tenantConfig(siteId) },
  );
  const json = res.data;
  if (json?.success && Array.isArray(json.data)) {
    return json.data;
  }
  return [];
}

export function fetchPackages(
  siteId?: string,
  options?: {
    featured?: boolean;
    seasonalDeal?: boolean;
    limit?: number;
    destination?: string;
    region?: string;
    category?: string;
    pace?: string;
    tripType?: string;
  },
): Promise<TravelPackage[]> {
  const params: Record<string, string | number | boolean> = {};
  if (options?.featured !== undefined) params.featured = options.featured;
  if (options?.seasonalDeal !== undefined) {
    params.seasonalDeal = options.seasonalDeal;
  }
  if (options?.limit !== undefined) params.limit = options.limit;
  if (options?.destination) params.destination = options.destination;
  if (options?.region) params.region = options.region;
  if (options?.category) params.category = options.category;
  if (options?.pace) params.pace = options.pace;
  if (options?.tripType) params.tripType = options.tripType;
  return fetchCollection("/packages", siteId, params);
}

export async function fetchPackageBySlug(
  slug: string,
  siteId?: string,
): Promise<TravelPackage | undefined> {
  try {
    const res = await apiClient.get<{
      success?: boolean;
      data?: TravelPackage;
    }>(`/packages/${encodeURIComponent(slug)}`, tenantConfig(siteId));
    const json = res.data;
    if (json?.success && json.data) return json.data;
  } catch {
    return undefined;
  }
  return undefined;
}

export function fetchDestinations(
  siteId?: string,
  options?: { featured?: boolean; limit?: number },
): Promise<Destination[]> {
  const params: Record<string, string | number | boolean> = {};
  if (options?.featured !== undefined) params.featured = options.featured;
  if (options?.limit !== undefined) params.limit = options.limit;
  return fetchCollection("/destinations", siteId, params);
}

export async function fetchDestinationBySlug(
  slug: string,
  siteId?: string,
): Promise<Destination | undefined> {
  try {
    const res = await apiClient.get<{
      success?: boolean;
      data?: Destination;
    }>(`/destinations/${encodeURIComponent(slug)}`, tenantConfig(siteId));
    const json = res.data;
    if (json?.success && json.data) return json.data;
  } catch {
    return undefined;
  }
  return undefined;
}

export function fetchGuides(
  siteId?: string,
  options?: { limit?: number },
): Promise<TravelGuide[]> {
  const params: Record<string, string | number | boolean> = {};
  if (options?.limit !== undefined) params.limit = options.limit;
  return fetchCollection("/guides", siteId, params);
}

export async function fetchGuideBySlug(
  slug: string,
  siteId?: string,
): Promise<TravelGuide | undefined> {
  try {
    const res = await apiClient.get<{
      success?: boolean;
      data?: TravelGuide;
    }>(`/guides/${encodeURIComponent(slug)}`, tenantConfig(siteId));
    const json = res.data;
    if (json?.success && json.data) return json.data;
  } catch {
    return undefined;
  }
  return undefined;
}

export interface TravelDashboardData {
  packages: { total: number; available: number; featured: number };
  destinations: { total: number; featured: number };
  guides: { total: number; featured: number };
  enquiries: { total: number };
  recentPackages: Array<{
    _id: string;
    title: string;
    slug: string;
    region: string;
    country: string;
    duration: string;
    price: number;
    isAvailable: boolean;
  }>;
  recentEnquiries: Array<{
    _id: string;
    fullName: string;
    email?: string;
    whatsapp: string;
    destination?: string;
    packageTitle?: string;
    type: string;
    status: string;
    createdAt: string;
  }>;
}

export interface AdminEnquiryItem {
  _id: string;
  fullName: string;
  email?: string;
  whatsapp: string;
  destinationMonth?: string;
  destination?: string;
  travelDates?: string;
  travelers?: string;
  hotelTier?: string;
  budget?: string;
  packageSlug?: string;
  packageTitle?: string;
  notes?: string;
  type: "concierge" | "custom_trip" | "package_proposal";
  status: "new" | "contacted" | "proposal_sent" | "booked" | "closed";
  createdAt: string;
}

export interface AdminPackageItem extends TravelPackage {
  _id: string;
  isAvailable?: boolean;
  featured?: boolean;
}

export interface AdminDestinationItem extends Destination {
  _id: string;
  featured?: boolean;
}

export interface AdminGuideItem extends TravelGuide {
  _id: string;
  featured?: boolean;
  content?: string;
  author?: string;
}

export interface SmtpCredentialsPayload {
  host: string;
  port: number | string;
  user: string;
  pass?: string;
  fromEmail?: string;
  fromName?: string;
  secure?: boolean;
}

function extractApiError(error: unknown, fallback: string): Error {
  if (axios.isAxiosError(error)) {
    const msg =
      (error.response?.data as { message?: string } | undefined)?.message ||
      fallback;
    return new Error(msg);
  }
  if (error instanceof Error) return error;
  return new Error(fallback);
}

export async function fetchAdminDashboard(): Promise<TravelDashboardData | null> {
  try {
    const res = await apiClient.get<{
      success?: boolean;
      data?: TravelDashboardData;
    }>("/admin/dashboard");
    const json = res.data;
    return json?.success && json.data ? json.data : null;
  } catch {
    return null;
  }
}

export interface PaginationMeta {
  totalItems: number;
  totalPages: number;
  currentPage: number;
  itemsPerPage?: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: PaginationMeta;
}

export interface AdminListParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  type?: string;
  region?: string;
  isAvailable?: string;
  tripType?: string;
  featured?: string;
  category?: string;
  deleted?: boolean;
}

const DEFAULT_PAGINATION: PaginationMeta = {
  totalItems: 0,
  totalPages: 1,
  currentPage: 1,
};

async function fetchAdminPaginated<T>(
  endpoint: string,
  params?: AdminListParams,
): Promise<PaginatedResponse<T>> {
  const res = await apiClient.get<{
    data?: T[];
    pagination?: PaginationMeta;
  }>(endpoint, {
    params: {
      page: params?.page ?? 1,
      limit: params?.limit ?? 10,
      ...(params?.search ? { search: params.search } : {}),
      ...(params?.status && params.status !== "all"
        ? { status: params.status }
        : {}),
      ...(params?.type && params.type !== "all" ? { type: params.type } : {}),
      ...(params?.region && params.region !== "all"
        ? { region: params.region }
        : {}),
      ...(params?.isAvailable && params.isAvailable !== "all"
        ? { isAvailable: params.isAvailable }
        : {}),
      ...(params?.tripType && params.tripType !== "all"
        ? { tripType: params.tripType }
        : {}),
      ...(params?.featured && params.featured !== "all"
        ? { featured: params.featured }
        : {}),
      ...(params?.category && params.category !== "all"
        ? { category: params.category }
        : {}),
      ...(params?.deleted ? { deleted: "true" } : {}),
    },
  });
  return {
    data: res.data?.data || [],
    pagination: res.data?.pagination || DEFAULT_PAGINATION,
  };
}

export function fetchAdminPackages(
  params?: AdminListParams,
): Promise<PaginatedResponse<AdminPackageItem>> {
  return fetchAdminPaginated<AdminPackageItem>("/admin/packages", params);
}

export async function fetchAdminPackageById(
  id: string,
): Promise<AdminPackageItem | null> {
  try {
    const res = await apiClient.get<{ data?: AdminPackageItem }>(
      `/admin/packages/${encodeURIComponent(id)}`,
    );
    return res.data?.data || null;
  } catch {
    return null;
  }
}

export async function createAdminPackage(payload: Partial<AdminPackageItem>) {
  try {
    const res = await apiClient.post("/admin/packages", payload);
    return res.data;
  } catch (err) {
    throw extractApiError(err, "Failed to create package.");
  }
}

export async function updateAdminPackage(
  id: string,
  payload: Partial<AdminPackageItem>,
) {
  try {
    const res = await apiClient.put(`/admin/packages/${id}`, payload);
    return res.data;
  } catch (err) {
    throw extractApiError(err, "Failed to update package.");
  }
}

export async function updateAdminPackageStatus(
  id: string,
  payload: { isAvailable?: boolean; featured?: boolean },
) {
  try {
    const res = await apiClient.patch(`/admin/packages/${id}/status`, payload);
    return res.data;
  } catch (err) {
    throw extractApiError(err, "Failed to update package status.");
  }
}

export async function deleteAdminPackage(id: string) {
  try {
    const res = await apiClient.delete(`/admin/packages/${id}`);
    return res.data;
  } catch (err) {
    throw extractApiError(err, "Failed to delete package.");
  }
}

export async function restoreAdminPackage(id: string) {
  try {
    const res = await apiClient.post(`/admin/packages/${id}/restore`);
    return res.data;
  } catch (err) {
    throw extractApiError(err, "Failed to restore package.");
  }
}

export function fetchAdminDestinations(
  params?: AdminListParams,
): Promise<PaginatedResponse<AdminDestinationItem>> {
  return fetchAdminPaginated<AdminDestinationItem>(
    "/admin/destinations",
    params,
  );
}

export async function fetchAdminDestinationById(
  id: string,
): Promise<AdminDestinationItem | null> {
  try {
    const res = await apiClient.get<{ data?: AdminDestinationItem }>(
      `/admin/destinations/${encodeURIComponent(id)}`,
    );
    return res.data?.data || null;
  } catch {
    return null;
  }
}

export async function createAdminDestination(
  payload: Partial<AdminDestinationItem>,
) {
  try {
    const res = await apiClient.post("/admin/destinations", payload);
    return res.data;
  } catch (err) {
    throw extractApiError(err, "Failed to create destination.");
  }
}

export async function updateAdminDestination(
  id: string,
  payload: Partial<AdminDestinationItem>,
) {
  try {
    const res = await apiClient.put(`/admin/destinations/${id}`, payload);
    return res.data;
  } catch (err) {
    throw extractApiError(err, "Failed to update destination.");
  }
}

export async function deleteAdminDestination(id: string) {
  try {
    const res = await apiClient.delete(`/admin/destinations/${id}`);
    return res.data;
  } catch (err) {
    throw extractApiError(err, "Failed to delete destination.");
  }
}

export async function restoreAdminDestination(id: string) {
  try {
    const res = await apiClient.post(`/admin/destinations/${id}/restore`);
    return res.data;
  } catch (err) {
    throw extractApiError(err, "Failed to restore destination.");
  }
}

export function fetchAdminGuides(
  params?: AdminListParams,
): Promise<PaginatedResponse<AdminGuideItem>> {
  return fetchAdminPaginated<AdminGuideItem>("/admin/guides", params);
}

export async function fetchAdminGuideById(
  id: string,
): Promise<AdminGuideItem | null> {
  try {
    const res = await apiClient.get<{ data?: AdminGuideItem }>(
      `/admin/guides/${encodeURIComponent(id)}`,
    );
    return res.data?.data || null;
  } catch {
    return null;
  }
}

export async function createAdminGuide(payload: Partial<AdminGuideItem>) {
  try {
    const res = await apiClient.post("/admin/guides", payload);
    return res.data;
  } catch (err) {
    throw extractApiError(err, "Failed to create travel guide.");
  }
}

export async function updateAdminGuide(
  id: string,
  payload: Partial<AdminGuideItem>,
) {
  try {
    const res = await apiClient.put(`/admin/guides/${id}`, payload);
    return res.data;
  } catch (err) {
    throw extractApiError(err, "Failed to update travel guide.");
  }
}

export async function deleteAdminGuide(id: string) {
  try {
    const res = await apiClient.delete(`/admin/guides/${id}`);
    return res.data;
  } catch (err) {
    throw extractApiError(err, "Failed to delete travel guide.");
  }
}

export async function restoreAdminGuide(id: string) {
  try {
    const res = await apiClient.post(`/admin/guides/${id}/restore`);
    return res.data;
  } catch (err) {
    throw extractApiError(err, "Failed to restore travel guide.");
  }
}

export function fetchAdminEnquiries(
  params?: AdminListParams,
): Promise<PaginatedResponse<AdminEnquiryItem>> {
  return fetchAdminPaginated<AdminEnquiryItem>("/admin/enquiries", params);
}

export async function updateAdminEnquiry(
  id: string,
  payload: { status?: AdminEnquiryItem["status"]; notes?: string },
) {
  try {
    const res = await apiClient.put(`/admin/enquiries/${id}`, payload);
    return res.data;
  } catch (err) {
    throw extractApiError(err, "Failed to update enquiry.");
  }
}

export async function deleteAdminEnquiry(id: string) {
  try {
    const res = await apiClient.delete(`/admin/enquiries/${id}`);
    return res.data;
  } catch (err) {
    throw extractApiError(err, "Failed to delete enquiry.");
  }
}

export async function restoreAdminEnquiry(id: string) {
  try {
    const res = await apiClient.post(`/admin/enquiries/${id}/restore`);
    return res.data;
  } catch (err) {
    throw extractApiError(err, "Failed to restore enquiry.");
  }
}

export async function fetchSmtpCredentials(): Promise<SmtpCredentialsPayload | null> {
  try {
    const res = await apiClient.get<{ data?: SmtpCredentialsPayload }>(
      "/admin/get-smtp-creden",
    );
    return res.data?.data || null;
  } catch {
    return null;
  }
}

export async function saveSmtpCredentials(payload: SmtpCredentialsPayload) {
  try {
    const res = await apiClient.post("/admin/save-smtp-creden", payload);
    return res.data;
  } catch (err) {
    throw extractApiError(err, "Failed to save SMTP settings.");
  }
}

export async function testSmtpCredentials(testEmail: string) {
  try {
    const res = await apiClient.post("/admin/test-smtp", { testEmail });
    return res.data;
  } catch (err) {
    throw extractApiError(err, "SMTP test failed.");
  }
}

export interface CreateTravelEnquiryPayload {
  fullName: string;
  email?: string;
  whatsapp?: string;
  website?: string;
  destinationMonth?: string;
  destination?: string;
  travelDates?: string;
  travelers?: string;
  hotelTier?: string;
  budget?: string;
  packageSlug?: string;
  packageTitle?: string;
  notes?: string;
  type: "concierge" | "custom_trip" | "package_proposal";
}

export async function submitTravelEnquiry(
  payload: CreateTravelEnquiryPayload,
): Promise<{ ok: boolean; message: string }> {
  try {
    const res = await apiClient.post<{
      success?: boolean;
      message?: string;
    }>("/enquiries", payload);
    const json = res.data;
    if (!json?.success) {
      throw new Error(
        json?.message || "Could not submit enquiry. Please try again.",
      );
    }
    return {
      ok: true,
      message: json.message || "Travel enquiry submitted successfully.",
    };
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const msg =
        (error.response?.data as { message?: string } | undefined)?.message ||
        "Could not submit enquiry. Please try again.";
      throw new Error(msg);
    }
    if (error instanceof Error) throw error;
    throw new Error("Unable to reach the server. Please check your connection.");
  }
}

// ==========================================
// Reviews / Testimonials
// ==========================================

export interface ReviewItem {
  _id: string;
  name: string;
  rating: string;
  tag: string;
  quote: string;
  location: string;
  image: string;
  featured: boolean;
  createdAt: string;
}

export function fetchReviews(
  siteId?: string,
  options?: { featured?: boolean; limit?: number },
): Promise<ReviewItem[]> {
  const params: Record<string, string | number | boolean> = {};
  if (options?.featured !== undefined) params.featured = options.featured;
  if (options?.limit !== undefined) params.limit = options.limit;
  return fetchCollection("/reviews", siteId, params);
}

export function fetchAdminReviews(
  params?: AdminListParams,
): Promise<PaginatedResponse<ReviewItem>> {
  return fetchAdminPaginated<ReviewItem>("/admin/reviews", params);
}

export async function fetchAdminReviewById(id: string): Promise<ReviewItem | null> {
  try {
    const res = await apiClient.get<{ data?: ReviewItem }>(
      `/admin/reviews/${encodeURIComponent(id)}`,
    );
    return res.data?.data || null;
  } catch {
    return null;
  }
}

export async function createAdminReview(payload: Partial<ReviewItem>) {
  try {
    const res = await apiClient.post("/admin/reviews", payload);
    return res.data;
  } catch (err) {
    throw extractApiError(err, "Failed to create review.");
  }
}

export async function updateAdminReview(id: string, payload: Partial<ReviewItem>) {
  try {
    const res = await apiClient.put(`/admin/reviews/${encodeURIComponent(id)}`, payload);
    return res.data;
  } catch (err) {
    throw extractApiError(err, "Failed to update review.");
  }
}

export async function deleteAdminReview(id: string) {
  try {
    const res = await apiClient.delete(`/admin/reviews/${encodeURIComponent(id)}`);
    return res.data;
  } catch (err) {
    throw extractApiError(err, "Failed to delete review.");
  }
}

export async function restoreAdminReview(id: string) {
  try {
    const res = await apiClient.post(`/admin/reviews/${encodeURIComponent(id)}/restore`);
    return res.data;
  } catch (err) {
    throw extractApiError(err, "Failed to restore review.");
  }
}

// ==========================================
// FAQ
// ==========================================

export interface FaqItem {
  _id: string;
  question: string;
  answer: string;
  category: string;
  order: number;
  featured: boolean;
  createdAt: string;
}

export function fetchFaqs(
  siteId?: string,
  options?: { featured?: boolean; limit?: number },
): Promise<FaqItem[]> {
  const params: Record<string, string | number | boolean> = {};
  if (options?.featured !== undefined) params.featured = options.featured;
  if (options?.limit !== undefined) params.limit = options.limit;
  return fetchCollection("/faqs", siteId, params);
}

export function fetchAdminFaqs(
  params?: AdminListParams,
): Promise<PaginatedResponse<FaqItem>> {
  return fetchAdminPaginated<FaqItem>("/admin/faqs", params);
}

export async function fetchAdminFaqById(id: string): Promise<FaqItem | null> {
  try {
    const res = await apiClient.get<{ data?: FaqItem }>(
      `/admin/faqs/${encodeURIComponent(id)}`,
    );
    return res.data?.data || null;
  } catch {
    return null;
  }
}

export async function createAdminFaq(payload: Partial<FaqItem>) {
  try {
    const res = await apiClient.post("/admin/faqs", payload);
    return res.data;
  } catch (err) {
    throw extractApiError(err, "Failed to create FAQ.");
  }
}

export async function updateAdminFaq(id: string, payload: Partial<FaqItem>) {
  try {
    const res = await apiClient.put(`/admin/faqs/${encodeURIComponent(id)}`, payload);
    return res.data;
  } catch (err) {
    throw extractApiError(err, "Failed to update FAQ.");
  }
}

export async function deleteAdminFaq(id: string) {
  try {
    const res = await apiClient.delete(`/admin/faqs/${encodeURIComponent(id)}`);
    return res.data;
  } catch (err) {
    throw extractApiError(err, "Failed to delete FAQ.");
  }
}

export async function restoreAdminFaq(id: string) {
  try {
    const res = await apiClient.post(`/admin/faqs/${encodeURIComponent(id)}/restore`);
    return res.data;
  } catch (err) {
    throw extractApiError(err, "Failed to restore FAQ.");
  }
}

// ==========================================
// Team
// ==========================================

export interface TeamItem {
  _id: string;
  name: string;
  role: string;
  image: string;
  bio: string;
  linkedin: string;
  featured: boolean;
  order: number;
  createdAt: string;
}

export function fetchTeam(
  siteId?: string,
  options?: { featured?: boolean; limit?: number },
): Promise<TeamItem[]> {
  const params: Record<string, string | number | boolean> = {};
  if (options?.featured !== undefined) params.featured = options.featured;
  if (options?.limit !== undefined) params.limit = options.limit;
  return fetchCollection("/team", siteId, params);
}

export function fetchAdminTeam(
  params?: AdminListParams,
): Promise<PaginatedResponse<TeamItem>> {
  return fetchAdminPaginated<TeamItem>("/admin/team", params);
}

export async function fetchAdminTeamMemberById(id: string): Promise<TeamItem | null> {
  try {
    const res = await apiClient.get<{ data?: TeamItem }>(
      `/admin/team/${encodeURIComponent(id)}`,
    );
    return res.data?.data || null;
  } catch {
    return null;
  }
}

export async function createAdminTeamMember(payload: Partial<TeamItem>) {
  try {
    const res = await apiClient.post("/admin/team", payload);
    return res.data;
  } catch (err) {
    throw extractApiError(err, "Failed to create team member.");
  }
}

export async function updateAdminTeamMember(id: string, payload: Partial<TeamItem>) {
  try {
    const res = await apiClient.put(`/admin/team/${encodeURIComponent(id)}`, payload);
    return res.data;
  } catch (err) {
    throw extractApiError(err, "Failed to update team member.");
  }
}

export async function deleteAdminTeamMember(id: string) {
  try {
    const res = await apiClient.delete(`/admin/team/${encodeURIComponent(id)}`);
    return res.data;
  } catch (err) {
    throw extractApiError(err, "Failed to delete team member.");
  }
}

export async function restoreAdminTeamMember(id: string) {
  try {
    const res = await apiClient.post(`/admin/team/${encodeURIComponent(id)}/restore`);
    return res.data;
  } catch (err) {
    throw extractApiError(err, "Failed to restore team member.");
  }
}

// ==========================================
// Features (Why Choose Us)
// ==========================================

export interface FeatureItem {
  _id: string;
  number: string;
  title: string;
  description: string;
  accent: boolean;
  icon: string;
  order: number;
  createdAt: string;
}

export function fetchFeatures(
  siteId?: string,
  options?: { limit?: number },
): Promise<FeatureItem[]> {
  const params: Record<string, string | number | boolean> = {};
  if (options?.limit !== undefined) params.limit = options.limit;
  return fetchCollection("/features", siteId, params);
}

export function fetchAdminFeatures(
  params?: AdminListParams,
): Promise<PaginatedResponse<FeatureItem>> {
  return fetchAdminPaginated<FeatureItem>("/admin/features", params);
}

export async function fetchAdminFeatureById(id: string): Promise<FeatureItem | null> {
  try {
    const res = await apiClient.get<{ data?: FeatureItem }>(
      `/admin/features/${encodeURIComponent(id)}`,
    );
    return res.data?.data || null;
  } catch {
    return null;
  }
}

export async function createAdminFeature(payload: Partial<FeatureItem>) {
  try {
    const res = await apiClient.post("/admin/features", payload);
    return res.data;
  } catch (err) {
    throw extractApiError(err, "Failed to create feature.");
  }
}

export async function updateAdminFeature(id: string, payload: Partial<FeatureItem>) {
  try {
    const res = await apiClient.put(`/admin/features/${encodeURIComponent(id)}`, payload);
    return res.data;
  } catch (err) {
    throw extractApiError(err, "Failed to update feature.");
  }
}

export async function deleteAdminFeature(id: string) {
  try {
    const res = await apiClient.delete(`/admin/features/${encodeURIComponent(id)}`);
    return res.data;
  } catch (err) {
    throw extractApiError(err, "Failed to delete feature.");
  }
}

export async function restoreAdminFeature(id: string) {
  try {
    const res = await apiClient.post(`/admin/features/${encodeURIComponent(id)}/restore`);
    return res.data;
  } catch (err) {
    throw extractApiError(err, "Failed to restore feature.");
  }
}
