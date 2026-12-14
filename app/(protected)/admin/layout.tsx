import { type ReactNode } from "react";
import { ThemeProvider } from "@/components/ThemeProvider";
import { SettingsProvider } from "@/providers/settings-provider";
import { DashboardLayout } from "@/components/layout/dashboard-layout";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="light"
      enableSystem={false}
      storageKey="travel-admin-theme"
      disableTransitionOnChange
    >
      <SettingsProvider>
        <DashboardLayout>{children}</DashboardLayout>
      </SettingsProvider>
    </ThemeProvider>
  );
}
