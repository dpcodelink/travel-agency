import { PackagesClient } from "@/components/admin/packages-client";
import { fetchAdminPackages } from "@/lib/travelApi";

export const dynamic = "force-dynamic";

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

export default async function AdminPackagesPage(props: {
  searchParams: SearchParams;
}) {
  const searchParams = await props.searchParams;
  const page = searchParams?.page ? parseInt(searchParams.page as string, 10) : 1;
  const limit = searchParams?.limit ? parseInt(searchParams.limit as string, 10) : 10;

  const initialPackages = await fetchAdminPackages({ page, limit }).catch(
    () => undefined,
  );
  return (
    <PackagesClient
      initialPackages={initialPackages}
      initialPage={page}
      initialLimit={limit}
    />
  );
}
