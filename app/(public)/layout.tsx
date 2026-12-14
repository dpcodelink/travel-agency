import type { ReactNode } from "react";
import { ThemeProvider } from "@/components/ThemeProvider";
import { TenantProvider } from "@/providers/TenantProvider";
import { ThemeInjector } from "@/components/ThemeInjector";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export default function PublicRootLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="light"
      enableSystem
      storageKey="travel-public-theme"
      disableTransitionOnChange
    >
      <TenantProvider>
        <ThemeInjector />
        <div className="flex-1 flex flex-col min-h-screen travel-theme-wrapper">
          <Navbar />
          <div className="flex-1 flex flex-col">{children}</div>
          <Footer />
        </div>
      </TenantProvider>
    </ThemeProvider>
  );
}
