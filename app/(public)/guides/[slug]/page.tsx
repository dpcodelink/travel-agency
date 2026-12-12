import { Suspense } from "react";
import { notFound } from "next/navigation";
import { fetchGuideBySlug } from "@/lib/travelApi";
import { GuideDetailClient } from "@/components/public/GuideDetailClient";

export default function GuideDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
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
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const guide = await fetchGuideBySlug(slug);
  if (!guide) notFound();
  return <GuideDetailClient guide={guide} />;
}
