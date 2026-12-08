"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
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
  type AdminPackageItem,
  type CreateTravelEnquiryPayload,
  type SmtpCredentialsPayload,
} from "@/lib/travelApi";
import { DESTINATIONS, GUIDES, PACKAGES } from "@/lib/travelData";
import type { Destination, TravelGuide, TravelPackage } from "@/types";

export const travelQueryKeys = {
  packages: ["travel", "packages"] as const,
  destinations: ["travel", "destinations"] as const,
  guides: ["travel", "guides"] as const,
  adminDashboard: ["travel", "admin", "dashboard"] as const,
  adminPackages: ["travel", "admin", "packages"] as const,
  adminDestinations: ["travel", "admin", "destinations"] as const,
  adminGuides: ["travel", "admin", "guides"] as const,
  adminEnquiries: (status?: string, type?: string) =>
    ["travel", "admin", "enquiries", status || "all", type || "all"] as const,
  adminSmtp: ["travel", "admin", "smtp"] as const,
};

export function usePackagesQuery(initialData: TravelPackage[] = PACKAGES) {
  return useQuery({
    queryKey: travelQueryKeys.packages,
    queryFn: () => fetchPackages(),
    initialData,
  });
}

export function useDestinationsQuery(
  initialData: Destination[] = DESTINATIONS,
) {
  return useQuery({
    queryKey: travelQueryKeys.destinations,
    queryFn: () => fetchDestinations(),
    initialData,
  });
}

export function useGuidesQuery(initialData: TravelGuide[] = GUIDES) {
  return useQuery({
    queryKey: travelQueryKeys.guides,
    queryFn: () => fetchGuides(),
    initialData,
  });
}

export function useAdminDashboardQuery() {
  return useQuery({
    queryKey: travelQueryKeys.adminDashboard,
    queryFn: () => fetchAdminDashboard(),
  });
}

export function useAdminPackagesQuery() {
  return useQuery({
    queryKey: travelQueryKeys.adminPackages,
    queryFn: () => fetchAdminPackages(),
  });
}

export function useAdminDestinationsQuery() {
  return useQuery({
    queryKey: travelQueryKeys.adminDestinations,
    queryFn: () => fetchAdminDestinations(),
  });
}

export function useAdminGuidesQuery() {
  return useQuery({
    queryKey: travelQueryKeys.adminGuides,
    queryFn: () => fetchAdminGuides(),
  });
}

export function useAdminEnquiriesQuery(status?: string, type?: string) {
  return useQuery({
    queryKey: travelQueryKeys.adminEnquiries(status, type),
    queryFn: () => fetchAdminEnquiries({ status, type }),
  });
}

export function useSmtpCredentialsQuery() {
  return useQuery({
    queryKey: travelQueryKeys.adminSmtp,
    queryFn: () => fetchSmtpCredentials(),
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
    qc.invalidateQueries({ queryKey: travelQueryKeys.adminPackages });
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
  };
}

export function useDestinationAdminMutations() {
  const qc = useQueryClient();
  const invalidate = () => {
    qc.invalidateQueries({ queryKey: travelQueryKeys.adminDestinations });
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
  };
}

export function useGuideAdminMutations() {
  const qc = useQueryClient();
  const invalidate = () => {
    qc.invalidateQueries({ queryKey: travelQueryKeys.adminGuides });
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
