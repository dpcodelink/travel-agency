"use client";

import React, { useEffect, useState } from "react";
import { EditModeProvider } from "@/components/editor/EditModeContext";
import { mergeTravelSiteData } from "@/lib/defaultSiteData";
import { editorApi } from "@/lib/editorApi";

export function TenantProvider({
  children,
  siteData,
}: {
  children: React.ReactNode;
  siteData?: Record<string, unknown>;
}) {
  const [clientSiteData, setClientSiteData] = useState<
    Record<string, unknown> | undefined
  >(siteData);

  useEffect(() => {
    if (siteData) return;
    let active = true;
    editorApi
      .getSiteData("", "published")
      .then((data) => {
        if (active && data && Object.keys(data).length > 0) {
          setClientSiteData(data);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [siteData]);

  const normalizedSiteData = {
    ...mergeTravelSiteData(clientSiteData),
    ...(typeof clientSiteData?.currency === "string"
      ? { currency: clientSiteData.currency }
      : {}),
  };

  return (
    <EditModeProvider
      key={clientSiteData ? "loaded" : "init"}
      initialEditMode={false}
      siteData={normalizedSiteData}
    >
      {children}
    </EditModeProvider>
  );
}
