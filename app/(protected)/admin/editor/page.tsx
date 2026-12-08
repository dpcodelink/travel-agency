import { headers } from "next/headers";
import WebsiteEditorClient from "@/components/editor/WebsiteEditorClient";
import { editorApi } from "@/lib/editorApi";
import { extractTenantSubdomain } from "@/lib/tenantUtils";

export default async function TravelEditorPage() {
  let initialSiteData: Record<string, unknown> | null = null;
  try {
    const headerStore = await headers();
    const rawHost =
      headerStore.get("x-forwarded-host") || headerStore.get("host") || "";
    const site = extractTenantSubdomain(rawHost);
    initialSiteData = await editorApi.getSiteData(site, "draft", "home");
  } catch {
    initialSiteData = null;
  }

  return <WebsiteEditorClient initialSiteData={initialSiteData} />;
}
