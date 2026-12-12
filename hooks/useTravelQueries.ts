"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  createAdminDestination,
  createAdminGuide,
  createAdminPackage,
  deleteAdminDestination,
  deleteAdminEnquiry,
  deleteAdminGuide,
  deleteAdminPackage,
  fetchAdminDashboard,
  fetchAdminDestinations,
  fetchAdminEnquiries,
  fetchAdminGuides,
  fetchAdminPackages,
  fetchDestinations,
  fetchGuides,
  fetchPackages,
  fetchSmtpCredentials,
  restoreAdminDestination,
  restoreAdminEnquiry,
  restoreAdminGuide,
  restoreAdminPackage,
  saveSmtpCredentials,
  submitTravelEnquiry,
  testSmtpCredentials,
  updateAdminDestination,
  updateAdminEnquiry,
  updateAdminGuide,
  updateAdminPackage,
  updateAdminPackageStatus,
  type AdminDestinationItem,
  type AdminEnquiryItem,
  type AdminGuideItem,
  type AdminListParams,
  type AdminPackageItem,
  type CreateTravelEnquiryPayload,
  type PaginatedResponse,
  type SmtpCredentialsPayload,
} from "@/lib/travelApi";
import type { Destination, TravelGuide, TravelPackage } from "@/types";

export const travelQueryKeys = {
  packages: ["travel", "packages"] as const,
  featuredPackages: ["travel", "packages", "featured"] as const,
  destinations: ["travel", "destinations"] as const,
  featuredDestinations: ["travel", "destinations", "featured"] as const,
  guides: ["travel", "guides"] as const,
  adminDashboard: ["travel", "admin", "dashboard"] as const,
  adminPackages: (params?: AdminListParams) =>
    ["travel", "admin", "packages", params?.page ?? 1, params?.limit ?? 10, params?.search ?? "", params?.deleted ? "deleted" : "active"] as const,
  adminDestinations: (params?: AdminListParams) =>
    ["travel", "admin", "destinations", params?.page ?? 1, params?.limit ?? 10, params?.search ?? "", params?.deleted ? "deleted" : "active"] as const,
  adminGuides: (params?: AdminListParams) =>
    ["travel", "admin", "guides", params?.page ?? 1, params?.limit ?? 10, params?.search ?? "", params?.deleted ? "deleted" : "active"] as const,
  adminEnquiries: (params?: AdminListParams) =>
    [
      "travel",
      "admin",
      "enquiries",
      params?.page ?? 1,
      params?.limit ?? 10,
      params?.status || "all",
      params?.type || "all",
      params?.search ?? "",
      params?.deleted ? "deleted" : "active",
    ] as const,
  adminSmtp: ["travel", "admin", "smtp"] as const,
};

export function usePackagesQuery(
  initialData?: TravelPackage[],
  options?: { destination?: string },
) {
  return useQuery({
    queryKey: [
      ...travelQueryKeys.packages,
      options?.destination ?? "all",
    ],
    queryFn: () => fetchPackages(undefined, options),
    ...(initialData ? { initialData } : {}),
  });
}

export function useFeaturedPackagesQuery() {
  return useQuery({
    queryKey: travelQueryKeys.featuredPackages,
    queryFn: () => fetchPackages(undefined, { featured: true, limit: 3 }),
  });
}

export function useDestinationsQuery(initialData?: Destination[]) {
  return useQuery({
    queryKey: travelQueryKeys.destinations,
    queryFn: () => fetchDestinations(),
    ...(initialData ? { initialData } : {}),
  });
}

export function useFeaturedDestinationsQuery() {
  return useQuery({
    queryKey: travelQueryKeys.featuredDestinations,
    queryFn: () => fetchDestinations(undefined, { featured: true, limit: 4 }),
  });
}

export function useGuidesQuery(
  initialData?: TravelGuide[],
  options?: { limit?: number },
) {
  return useQuery({
    queryKey: [...travelQueryKeys.guides, options?.limit ?? 10],
    queryFn: () => fetchGuides(undefined, options),
    ...(initialData ? { initialData } : {}),
  });
}

export function useAdminDashboardQuery() {
  return useQuery({
    queryKey: travelQueryKeys.adminDashboard,
    queryFn: () => fetchAdminDashboard(),
  });
}

export interface AdminQueryOptions<T> extends AdminListParams {
  initialData?: PaginatedResponse<T>;
  isInitialQuery?: boolean;
}

export function useAdminPackagesQuery(
  opts?: AdminQueryOptions<AdminPackageItem>,
) {
  const useInitial = Boolean(opts?.isInitialQuery && opts?.initialData);
  return useQuery({
    queryKey: travelQueryKeys.adminPackages(opts),
    queryFn: () => fetchAdminPackages(opts),
    initialData: useInitial ? opts?.initialData : undefined,
    placeholderData: keepPreviousData,
    staleTime: 60 * 1000,
  });
}

export function useAdminDestinationsQuery(
  opts?: AdminQueryOptions<AdminDestinationItem>,
) {
  const useInitial = Boolean(opts?.isInitialQuery && opts?.initialData);
  return useQuery({
    queryKey: travelQueryKeys.adminDestinations(opts),
    queryFn: () => fetchAdminDestinations(opts),
    initialData: useInitial ? opts?.initialData : undefined,
    placeholderData: keepPreviousData,
    staleTime: 60 * 1000,
  });
}

export function useAdminGuidesQuery(opts?: AdminQueryOptions<AdminGuideItem>) {
  const useInitial = Boolean(opts?.isInitialQuery && opts?.initialData);
  return useQuery({
    queryKey: travelQueryKeys.adminGuides(opts),
    queryFn: () => fetchAdminGuides(opts),
    initialData: useInitial ? opts?.initialData : undefined,
    placeholderData: keepPreviousData,
    staleTime: 60 * 1000,
  });
}

export function useAdminEnquiriesQuery(
  opts?: AdminQueryOptions<AdminEnquiryItem>,
) {
  const useInitial = Boolean(opts?.isInitialQuery && opts?.initialData);
  return useQuery({
    queryKey: travelQueryKeys.adminEnquiries(opts),
    queryFn: () => fetchAdminEnquiries(opts),
    initialData: useInitial ? opts?.initialData : undefined,
    placeholderData: keepPreviousData,
    staleTime: 60 * 1000,
  });
}

export function useSmtpCredentialsQuery(
  initialData?: SmtpCredentialsPayload | null,
) {
  return useQuery({
    queryKey: travelQueryKeys.adminSmtp,
    queryFn: () => fetchSmtpCredentials(),
    initialData: initialData ?? undefined,
    staleTime: 60 * 1000,
  });
}

export function useSubmitEnquiryMutation() {
  return useMutation({
    mutationFn: (payload: CreateTravelEnquiryPayload) =>
      submitTravelEnquiry(payload),
  });
}

export function usePackageAdminMutations() {
  const qc = useQueryClient();
  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ["travel", "admin", "packages"] });
    qc.invalidateQueries({ queryKey: travelQueryKeys.adminDashboard });
    qc.invalidateQueries({ queryKey: travelQueryKeys.packages });
  };
  return {
    create: useMutation({
      mutationFn: (payload: Partial<AdminPackageItem>) =>
        createAdminPackage(payload),
      onSuccess: invalidate,
    }),
    update: useMutation({
      mutationFn: ({
        id,
        payload,
      }: {
        id: string;
        payload: Partial<AdminPackageItem>;
      }) => updateAdminPackage(id, payload),
      onSuccess: invalidate,
    }),
    toggleStatus: useMutation({
      mutationFn: ({
        id,
        payload,
      }: {
        id: string;
        payload: { isAvailable?: boolean; featured?: boolean };
      }) => updateAdminPackageStatus(id, payload),
      onSuccess: invalidate,
    }),
    remove: useMutation({
      mutationFn: (id: string) => deleteAdminPackage(id),
      onSuccess: invalidate,
    }),
    restore: useMutation({
      mutationFn: (id: string) => restoreAdminPackage(id),
      onSuccess: invalidate,
    }),
  };
}

export function useDestinationAdminMutations() {
  const qc = useQueryClient();
  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ["travel", "admin", "destinations"] });
    qc.invalidateQueries({ queryKey: travelQueryKeys.adminDashboard });
    qc.invalidateQueries({ queryKey: travelQueryKeys.destinations });
  };
  return {
    create: useMutation({
      mutationFn: (payload: Partial<AdminDestinationItem>) =>
        createAdminDestination(payload),
      onSuccess: invalidate,
    }),
    update: useMutation({
      mutationFn: ({
        id,
        payload,
      }: {
        id: string;
        payload: Partial<AdminDestinationItem>;
      }) => updateAdminDestination(id, payload),
      onSuccess: invalidate,
    }),
    remove: useMutation({
      mutationFn: (id: string) => deleteAdminDestination(id),
      onSuccess: invalidate,
    }),
    restore: useMutation({
      mutationFn: (id: string) => restoreAdminDestination(id),
      onSuccess: invalidate,
    }),
  };
}

export function useGuideAdminMutations() {
  const qc = useQueryClient();
  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ["travel", "admin", "guides"] });
    qc.invalidateQueries({ queryKey: travelQueryKeys.adminDashboard });
    qc.invalidateQueries({ queryKey: travelQueryKeys.guides });
  };
  return {
    create: useMutation({
      mutationFn: (payload: Partial<AdminGuideItem>) =>
        createAdminGuide(payload),
      onSuccess: invalidate,
    }),
    update: useMutation({
      mutationFn: ({
        id,
        payload,
      }: {
        id: string;
        payload: Partial<AdminGuideItem>;
      }) => updateAdminGuide(id, payload),
      onSuccess: invalidate,
    }),
    remove: useMutation({
      mutationFn: (id: string) => deleteAdminGuide(id),
      onSuccess: invalidate,
    }),
    restore: useMutation({
      mutationFn: (id: string) => restoreAdminGuide(id),
      onSuccess: invalidate,
    }),
  };
}

export function useEnquiryAdminMutations() {
  const qc = useQueryClient();
  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ["travel", "admin", "enquiries"] });
    qc.invalidateQueries({ queryKey: travelQueryKeys.adminDashboard });
  };
  return {
    update: useMutation({
      mutationFn: ({
        id,
        payload,
      }: {
        id: string;
        payload: { status?: AdminEnquiryItem["status"]; notes?: string };
      }) => updateAdminEnquiry(id, payload),
      onSuccess: invalidate,
    }),
    remove: useMutation({
      mutationFn: (id: string) => deleteAdminEnquiry(id),
      onSuccess: invalidate,
    }),
    restore: useMutation({
      mutationFn: (id: string) => restoreAdminEnquiry(id),
      onSuccess: invalidate,
    }),
  };
}

export function useSmtpMutations() {
  const qc = useQueryClient();
  return {
    save: useMutation({
      mutationFn: (payload: SmtpCredentialsPayload) =>
        saveSmtpCredentials(payload),
      onSuccess: () =>
        qc.invalidateQueries({ queryKey: travelQueryKeys.adminSmtp }),
    }),
    test: useMutation({
      mutationFn: (testEmail: string) => testSmtpCredentials(testEmail),
    }),
  };
}
