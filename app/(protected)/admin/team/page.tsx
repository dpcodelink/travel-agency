import { TeamClient } from "@/components/admin/team-client";
import { fetchAdminTeam } from "@/lib/travelApi";

export const dynamic = "force-dynamic";

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

export default async function AdminTeamPage(props: {
  searchParams: SearchParams;
}) {
  const searchParams = await props.searchParams;
  const page = searchParams?.page ? parseInt(searchParams.page as string, 10) : 1;
  const limit = searchParams?.limit ? parseInt(searchParams.limit as string, 10) : 10;

  const initialTeam = await fetchAdminTeam({ page, limit }).catch(
    () => undefined,
  );
  return (
    <TeamClient
      initialTeam={initialTeam}
      initialPage={page}
      initialLimit={limit}
    />
  );
}
