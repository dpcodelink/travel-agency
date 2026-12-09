import { EnquiriesClient } from "@/components/admin/enquiries-client";
import { fetchAdminEnquiries } from "@/lib/travelApi";

export const dynamic = "force-dynamic";

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

export default async function AdminEnquiriesPage(props: {
  searchParams: SearchParams;
}) {
  const searchParams = await props.searchParams;
  const page = searchParams?.page ? parseInt(searchParams.page as string, 10) : 1;
  const limit = searchParams?.limit ? parseInt(searchParams.limit as string, 10) : 10;

  const initialEnquiries = await fetchAdminEnquiries({ page, limit }).catch(
    () => undefined,
  );
  return (
    <EnquiriesClient
      initialEnquiries={initialEnquiries}
      initialPage={page}
      initialLimit={limit}
    />
  );
}
