import type { ReactNode } from "react";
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
    <TenantProvider>
      <ThemeInjector />
      <div className="flex-1 flex flex-col min-h-screen travel-theme-wrapper">
        <Navbar />
        <div className="flex-1 flex flex-col">{children}</div>
        <Footer />
      </div>
    </TenantProvider>
  );
}
