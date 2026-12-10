import type { Metadata } from "next";
import { generatePageSeoMetadata } from "@/lib/seoMetadata";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ site: string }>;
}): Promise<Metadata> {
  const { site } = await params;
  return generatePageSeoMetadata(site, "packages");
}

export { default } from "@/app/(public)/packages/page";
