import type { Metadata } from "next";
import { generatePageSeoMetadata } from "@/lib/seoMetadata";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ site: string }>;
}): Promise<Metadata> {
  const { site } = await params;
  const base = await generatePageSeoMetadata(site, "home");
  return {
    ...base,
    title: "Terms & Conditions",
  };
}

export { default } from "@/app/(public)/terms/page";
