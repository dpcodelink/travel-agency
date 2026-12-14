import { Suspense, type ReactNode } from "react";
import type { Metadata } from "next";
import { ThemeProvider } from "@/components/ThemeProvider";
import { TenantProvider } from "@/providers/TenantProvider";
import { ThemeInjector } from "@/components/ThemeInjector";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { editorApi } from "@/lib/editorApi";
import { generatePageSeoMetadata } from "@/lib/seoMetadata";
import { TEMPLATE_CONFIG } from "@/config/template.config";

export function generateStaticParams() {
  return [{ site: TEMPLATE_CONFIG.demoSiteName }];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ site: string }>;
}): Promise<Metadata> {
  const { site } = await params;
  return generatePageSeoMetadata(site, "home");
}

async function TenantSiteShell({
  params,
  children,
}: {
  params: Promise<{ site: string }>;
  children: ReactNode;
}) {
  const { site } = await params;
  const siteData = await editorApi.getSiteData(site, "published");
  const customScripts =
    siteData?.customScripts && typeof siteData.customScripts === "object"
      ? (siteData.customScripts as {
          head?: string;
          bodyStart?: string;
          bodyEnd?: string;
        })
      : {};

  return (
    <TenantProvider siteData={siteData}>
      <ThemeInjector />
      {customScripts.head && (
        <script
          dangerouslySetInnerHTML={{
            __html: customScripts.head.replace(/<\/?script[^>]*>/gi, ""),
          }}
        />
      )}
      <div className="flex-1 flex flex-col min-h-screen travel-theme-wrapper">
        {customScripts.bodyStart && (
          <div
            dangerouslySetInnerHTML={{
              __html: customScripts.bodyStart.replace(/<\/?script[^>]*>/gi, ""),
            }}
          />
        )}
        <Navbar />
        <div className="flex-1 flex flex-col">{children}</div>
        <Footer />
        {customScripts.bodyEnd && (
          <div
            dangerouslySetInnerHTML={{
              __html: customScripts.bodyEnd.replace(/<\/?script[^>]*>/gi, ""),
            }}
          />
        )}
      </div>
    </TenantProvider>
  );
}

export default function TenantSiteLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ site: string }>;
}) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="light"
      enableSystem
      storageKey="travel-public-theme"
      disableTransitionOnChange
    >
      <Suspense
        fallback={
          <div className="flex-1 w-full max-w-[1440px] mx-auto px-6 lg:px-10 py-16 text-center text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Loading...
          </div>
        }
      >
        <TenantSiteShell params={params}>{children}</TenantSiteShell>
      </Suspense>
    </ThemeProvider>
  );
}
