import type { Metadata } from "next";
import { editorApi } from "@/lib/editorApi";
import {
  defaultSiteData,
  mergeTravelSiteData,
  type TravelSiteData,
} from "@/lib/defaultSiteData";

export type TravelPageSlug =
  | "home"
  | "packages"
  | "destinations"
  | "about"
  | "blog"
  | "custom-trip";

export async function generatePageSeoMetadata(
  site: string,
  pageKey: TravelPageSlug,
): Promise<Metadata> {
  let siteData: TravelSiteData = defaultSiteData;
  try {
    if (site) {
      const fetched = await editorApi.getSiteData(site, "published");
      if (fetched && Object.keys(fetched).length > 0) {
        siteData = mergeTravelSiteData(fetched);
      }
    }
  } catch (error) {
    console.error(`Failed to fetch travel metadata for ${pageKey}:`, error);
  }

  const seo = siteData.seo || defaultSiteData.seo;
  const pageSeo =
    seo.pages?.[pageKey] || defaultSiteData.seo.pages[pageKey] || {};

  const brand =
    typeof siteData.brandName === "string" && siteData.brandName.trim()
      ? siteData.brandName.trim()
      : defaultSiteData.brandName;
  const titleTemplate = seo.titleTemplate || `%s | ${brand}`;
  const defaultDesc =
    seo.defaultMetaDescription || defaultSiteData.seo.defaultMetaDescription;

  const rawTitle =
    pageSeo.title || pageKey.charAt(0).toUpperCase() + pageKey.slice(1);
  const title = titleTemplate.includes("%s")
    ? titleTemplate.replace("%s", rawTitle)
    : rawTitle;

  const description = pageSeo.description || defaultDesc;
  const ogTitle = pageSeo.ogTitle || title;
  const ogDescription = pageSeo.ogDescription || description;
  const ogImage = pageSeo.ogImage || undefined;
  const favicon = seo.favicon || undefined;

  return {
    title,
    description,
    icons: favicon ? { icon: favicon } : undefined,
    openGraph: {
      title: ogTitle,
      description: ogDescription,
      images: ogImage ? [{ url: ogImage }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: ogTitle,
      description: ogDescription,
      images: ogImage ? [ogImage] : undefined,
    },
  };
}
