import { Suspense, type ReactNode } from "react";
import { TenantProvider } from "@/providers/TenantProvider";
import { editorApi } from "@/lib/editorApi";
import { TEMPLATE_CONFIG } from "@/config/template.config";

export function generateStaticParams() {
  return [{ site: TEMPLATE_CONFIG.demoSiteName }];
}

async function TenantSiteShell({
  params,
  children,
}: {
  params: Promise<{ site: string }>;
  children: ReactNode;
}) {
  const { site } = await params;
  const siteData = await editorApi.getSiteData(site, "published", "home");
  return <TenantProvider siteData={siteData}>{children}</TenantProvider>;
}

export default function TenantSiteLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ site: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex-1 w-full max-w-[1440px] mx-auto px-6 lg:px-10 py-16 text-center text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Loading...
        </div>
      }
    >
      <TenantSiteShell params={params}>{children}</TenantSiteShell>
    </Suspense>
  );
}
