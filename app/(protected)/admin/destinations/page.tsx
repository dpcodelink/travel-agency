import { DestinationsClient } from "@/components/admin/destinations-client";
import { fetchAdminDestinations } from "@/lib/travelApi";

export const dynamic = "force-dynamic";

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

export default async function AdminDestinationsPage(props: {
  searchParams: SearchParams;
}) {
  const searchParams = await props.searchParams;
  const page = searchParams?.page ? parseInt(searchParams.page as string, 10) : 1;
  const limit = searchParams?.limit ? parseInt(searchParams.limit as string, 10) : 10;

  const initialDestinations = await fetchAdminDestinations({
    page,
    limit,
  }).catch(() => undefined);
  return (
    <DestinationsClient
      initialDestinations={initialDestinations}
      initialPage={page}
      initialLimit={limit}
    />
  );
}
