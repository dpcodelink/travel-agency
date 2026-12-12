import { FeaturesClient } from "@/components/admin/features-client";
import { fetchAdminFeatures } from "@/lib/travelApi";

export const dynamic = "force-dynamic";

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

export default async function AdminFeaturesPage(props: {
  searchParams: SearchParams;
}) {
  const searchParams = await props.searchParams;
  const page = searchParams?.page ? parseInt(searchParams.page as string, 10) : 1;
  const limit = searchParams?.limit ? parseInt(searchParams.limit as string, 10) : 10;

  const initialFeatures = await fetchAdminFeatures({ page, limit }).catch(
    () => undefined,
  );
  return (
    <FeaturesClient
      initialFeatures={initialFeatures}
      initialPage={page}
      initialLimit={limit}
    />
  );
}
