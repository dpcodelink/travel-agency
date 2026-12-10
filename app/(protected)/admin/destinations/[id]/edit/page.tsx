import { notFound } from "next/navigation";
import { DestinationFormClient } from "@/components/admin/destination-form-client";
import { fetchAdminDestinationById } from "@/lib/travelApi";

export const dynamic = "force-dynamic";

export default async function EditAdminDestinationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const destination = await fetchAdminDestinationById(id);
  if (!destination) {
    notFound();
  }
  return <DestinationFormClient initialDestination={destination} />;
}
