import { FaqClient } from "@/components/admin/faq-client";
import { fetchAdminFaqs } from "@/lib/travelApi";

export const dynamic = "force-dynamic";

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

export default async function AdminFaqPage(props: {
  searchParams: SearchParams;
}) {
  const searchParams = await props.searchParams;
  const page = searchParams?.page ? parseInt(searchParams.page as string, 10) : 1;
  const limit = searchParams?.limit ? parseInt(searchParams.limit as string, 10) : 10;

  const initialFaqs = await fetchAdminFaqs({ page, limit }).catch(
    () => undefined,
  );
  return (
    <FaqClient
      initialFaqs={initialFaqs}
      initialPage={page}
      initialLimit={limit}
    />
  );
}
