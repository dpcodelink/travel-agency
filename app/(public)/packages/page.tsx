import { Suspense } from "react";
import { PackagesExplorer } from "@/components/PackagesExplorer";

export default function PackagesPage() {
  return (
    <Suspense
      fallback={
        <div className="flex-1 w-full max-w-[1440px] mx-auto px-6 lg:px-10 py-16 text-center text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Loading curated packages...
        </div>
      }
    >
      <PackagesExplorer />
    </Suspense>
  );
}
