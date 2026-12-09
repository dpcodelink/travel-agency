import { SmtpSettingsClient } from "@/components/admin/settings/smtp-settings-client";
import { fetchSmtpCredentials } from "@/lib/travelApi";

export const dynamic = "force-dynamic";

export default async function SmtpSettingsPage() {
  const initialSmtp = await fetchSmtpCredentials().catch(() => undefined);
  return <SmtpSettingsClient initialSmtp={initialSmtp} />;
}
