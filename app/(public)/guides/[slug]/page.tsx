import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { fetchGuideBySlug } from "@/lib/travelApi";
import { GuideDetailClient } from "@/components/public/GuideDetailClient";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; site?: string }>;
}): Promise<Metadata> {
  const { slug, site } = await params;
  const guide = await fetchGuideBySlug(slug, site);
  if (!guide) return { title: "Guide Not Found" };
  return {
    title: guide.title,
    description: guide.excerpt || `Read ${guide.title} travel guide.`,
    openGraph: guide.image ? { images: [{ url: guide.image }] } : undefined,
  };
}

export default function GuideDetailPage({
  params,
}: {
  params: Promise<{ slug: string; site?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex-1 w-full max-w-[1440px] mx-auto px-6 lg:px-10 py-16 text-center text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Loading guide...
        </div>
      }
    >
      <GuideDetailContent params={params} />
    </Suspense>
  );
}

async function GuideDetailContent({
  params,
}: {
  params: Promise<{ slug: string; site?: string }>;
}) {
  const { slug, site } = await params;
  const guide = await fetchGuideBySlug(slug, site);
  if (!guide) notFound();
  return <GuideDetailClient guide={guide} />;
}
