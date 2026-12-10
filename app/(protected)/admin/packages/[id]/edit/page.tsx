import { notFound } from "next/navigation";
import { PackageFormClient } from "@/components/admin/package-form-client";
import { fetchAdminPackageById } from "@/lib/travelApi";

export const dynamic = "force-dynamic";

export default async function EditAdminPackagePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const pkg = await fetchAdminPackageById(id);
  if (!pkg) {
    notFound();
  }
  return <PackageFormClient initialPackage={pkg} />;
}
