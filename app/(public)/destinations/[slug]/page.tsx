import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { fetchDestinationBySlug } from "@/lib/travelApi";
import { DestinationDetailClient } from "@/components/public/DestinationDetailClient";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; site?: string }>;
}): Promise<Metadata> {
  const { slug, site } = await params;
  const dest = await fetchDestinationBySlug(slug, site);
  if (!dest) return { title: "Destination Not Found" };
  return {
    title: `${dest.name}${dest.country ? `, ${dest.country}` : ""}`,
    description:
      dest.tagline ||
      `Explore curated journeys and travel packages in ${dest.name}.`,
    openGraph: dest.image ? { images: [{ url: dest.image }] } : undefined,
  };
}

export default function DestinationDetailPage({
  params,
}: {
  params: Promise<{ slug: string; site?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex-1 w-full max-w-[1440px] mx-auto px-6 lg:px-10 py-16 text-center text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Loading destination...
        </div>
      }
    >
      <DestinationDetailContent params={params} />
    </Suspense>
  );
}

async function DestinationDetailContent({
  params,
}: {
  params: Promise<{ slug: string; site?: string }>;
}) {
  const { slug, site } = await params;
  const destination = await fetchDestinationBySlug(slug, site);
  if (!destination) notFound();
  return <DestinationDetailClient destination={destination} />;
}
