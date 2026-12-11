import { Suspense } from "react";
import { notFound } from "next/navigation";
import { fetchDestinationBySlug } from "@/lib/travelApi";
import { DestinationDetailClient } from "@/components/public/DestinationDetailClient";

export default function DestinationDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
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
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const destination = await fetchDestinationBySlug(slug);
  if (!destination) notFound();
  return <DestinationDetailClient destination={destination} />;
}
