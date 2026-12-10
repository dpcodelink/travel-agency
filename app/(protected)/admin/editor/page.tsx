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
    const fetched = await editorApi.getSiteData(site, "draft");
    if (fetched && Object.keys(fetched).length > 0) {
      initialSiteData = fetched;
    }
  } catch {
    initialSiteData = null;
  }

  return <WebsiteEditorClient initialSiteData={initialSiteData} />;
}
