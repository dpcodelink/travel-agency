import { notFound } from "next/navigation";
import { GuideFormClient } from "@/components/admin/guide-form-client";
import { fetchAdminGuideById } from "@/lib/travelApi";

export const dynamic = "force-dynamic";

export default async function EditAdminGuidePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const guide = await fetchAdminGuideById(id);
  if (!guide) {
    notFound();
  }
  return <GuideFormClient initialGuide={guide} />;
}
