"use client";

import React from "react";
import { EditModeProvider } from "@/components/editor/EditModeContext";

export function TenantProvider({
  children,
  siteData,
}: {
  children: React.ReactNode;
  siteData?: Record<string, unknown>;
}) {
  return (
    <EditModeProvider initialEditMode={false} siteData={siteData}>
      {children}
    </EditModeProvider>
  );
}
