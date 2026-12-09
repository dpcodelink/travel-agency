import { GuidesClient } from "@/components/admin/guides-client";
import { fetchAdminGuides } from "@/lib/travelApi";

export const dynamic = "force-dynamic";

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

export default async function AdminGuidesPage(props: {
  searchParams: SearchParams;
}) {
  const searchParams = await props.searchParams;
  const page = searchParams?.page ? parseInt(searchParams.page as string, 10) : 1;
  const limit = searchParams?.limit ? parseInt(searchParams.limit as string, 10) : 10;

  const initialGuides = await fetchAdminGuides({ page, limit }).catch(
    () => undefined,
  );
  return (
    <GuidesClient
      initialGuides={initialGuides}
      initialPage={page}
      initialLimit={limit}
    />
  );
}
