import { ReviewsClient } from "@/components/admin/reviews-client";
import { fetchAdminReviews } from "@/lib/travelApi";

export const dynamic = "force-dynamic";

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

export default async function AdminReviewsPage(props: {
  searchParams: SearchParams;
}) {
  const searchParams = await props.searchParams;
  const page = searchParams?.page ? parseInt(searchParams.page as string, 10) : 1;
  const limit = searchParams?.limit ? parseInt(searchParams.limit as string, 10) : 10;

  const initialReviews = await fetchAdminReviews({ page, limit }).catch(
    () => undefined,
  );
  return (
    <ReviewsClient
      initialReviews={initialReviews}
      initialPage={page}
      initialLimit={limit}
    />
  );
}
