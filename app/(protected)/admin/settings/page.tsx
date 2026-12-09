import { redirect } from "next/navigation";

const VALID_TABS = ["profile", "smtp"] as const;

export default async function SettingsRedirectPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const params = await searchParams;
  const tab = params?.tab;
  const target =
    tab && (VALID_TABS as readonly string[]).includes(tab) ? tab : "profile";
  redirect(`/admin/settings/${target}`);
}
