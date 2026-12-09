import { type ReactNode } from "react";
import { SettingsProvider } from "@/providers/settings-provider";
import { DashboardLayout } from "@/components/layout/dashboard-layout";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <SettingsProvider>
      <DashboardLayout>{children}</DashboardLayout>
    </SettingsProvider>
  );
}
