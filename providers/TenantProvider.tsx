"use client";

import React from "react";
import { EditModeProvider } from "@/components/editor/EditModeContext";
import { mergeTravelSiteData } from "@/lib/defaultSiteData";

export function TenantProvider({
  children,
  siteData,
}: {
  children: React.ReactNode;
  siteData?: Record<string, unknown>;
}) {
  const normalizedSiteData = mergeTravelSiteData(siteData);

  return (
    <EditModeProvider initialEditMode={false} siteData={normalizedSiteData}>
      {children}
    </EditModeProvider>
  );
}
