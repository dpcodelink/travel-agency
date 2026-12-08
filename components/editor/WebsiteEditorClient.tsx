"use client";

import React, { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { EditModeProvider } from "@/components/editor/EditModeContext";
import { editorApi } from "@/lib/editorApi";
import HomePage from "@/app/page";

function setNestedValue(
  obj: Record<string, unknown>,
  path: string,
  value: unknown,
): Record<string, unknown> {
  const parts = path.split(".");
  const clone: Record<string, unknown> = { ...obj };
  let current: Record<string, unknown> = clone;

  for (let i = 0; i < parts.length - 1; i++) {
    const key = parts[i];
    const next = current[key];
    current[key] =
      next && typeof next === "object" && !Array.isArray(next)
        ? { ...(next as Record<string, unknown>) }
        : {};
    current = current[key] as Record<string, unknown>;
  }

  current[parts[parts.length - 1]] = value;
  return clone;
}

export default function WebsiteEditorClient({
  initialSiteData,
}: {
  initialSiteData?: Record<string, unknown> | null;
}) {
  const [siteData, setSiteData] = useState<Record<string, unknown>>(
    initialSiteData || {},
  );
  const [isSaving, setIsSaving] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);

  const updateSiteData = (key: string, value: unknown) => {
    setSiteData((prev) => setNestedValue(prev, key, value));
  };

  const handleSaveDraft = async () => {
    try {
      setIsSaving(true);
      await editorApi.saveDraft(siteData, { home: siteData });
      toast.success("Draft saved successfully.");
    } catch {
      toast.error("Failed to save draft.");
    } finally {
      setIsSaving(false);
    }
  };

  const handlePublish = async () => {
    try {
      setIsPublishing(true);
      await editorApi.saveDraft(siteData, { home: siteData });
      await editorApi.publishSite();
      toast.success("Site published live!");
    } catch {
      toast.error("Failed to publish site.");
    } finally {
      setIsPublishing(false);
    }
  };

  return (
    <EditModeProvider
      initialEditMode
      siteData={siteData}
      updateSiteData={updateSiteData}
      activePage="home"
    >
      <div className="sticky top-0 z-50 border-b border-light-outline-variant/80 dark:border-dark-outline-variant/80 bg-light-surface-container-lowest/95 dark:bg-dark-surface-container-low/95 backdrop-blur px-6 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="font-mono text-[11px] uppercase px-2.5 py-1 rounded-full bg-light-primary/10 text-light-primary dark:bg-dark-primary/15 dark:text-dark-primary font-semibold">
            Visual Editor
          </span>
          <span className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Click any highlighted text or image to edit inline
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="/admin"
            className="rounded-xl border border-light-outline-variant/80 dark:border-dark-outline-variant/80 px-3.5 py-1.5 text-[12px] font-semibold hover:opacity-80"
          >
            Back to Admin
          </Link>
          <button
            type="button"
            onClick={handleSaveDraft}
            disabled={isSaving || isPublishing}
            className="rounded-xl border border-light-outline-variant/80 dark:border-dark-outline-variant/80 px-4 py-1.5 text-[12px] font-semibold hover:opacity-80 disabled:opacity-50"
          >
            {isSaving ? "Saving..." : "Save Draft"}
          </button>
          <button
            type="button"
            onClick={handlePublish}
            disabled={isSaving || isPublishing}
            className="rounded-xl bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary px-4 py-1.5 text-[12px] font-semibold hover:opacity-90 disabled:opacity-50"
          >
            {isPublishing ? "Publishing..." : "Publish"}
          </button>
        </div>
      </div>

      <HomePage />
    </EditModeProvider>
  );
}
