"use client";

import React from "react";
import { useEditMode } from "@/components/editor/EditModeContext";
import { buildTravelThemeVariables } from "@/lib/theme";

export function ThemeInjector() {
  const { siteData } = useEditMode();

  const vars = buildTravelThemeVariables(siteData);
  const cssDeclarations = Object.entries(vars)
    .map(([k, v]) => `  ${k}: ${v};`)
    .join("\n");

  return (
    <style
      dangerouslySetInnerHTML={{
        __html: `
:root:not(.jim-admin),
.travel-theme-wrapper {
${cssDeclarations}
}
.travel-theme-wrapper {
  font-family: var(--font-body);
  background-color: var(--color-light-surface);
  color: var(--color-light-on-surface);
}
.dark .travel-theme-wrapper {
  background-color: var(--color-dark-surface);
  color: var(--color-dark-on-surface);
}
        `,
      }}
    />
  );
}
