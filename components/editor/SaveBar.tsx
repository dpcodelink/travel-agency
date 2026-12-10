"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { useEditMode } from "./EditModeContext";
import { Button } from "@/components/ui/button";
import { editorApi } from "@/lib/editorApi";

const GLOBAL_KEYS = new Set([
  "themeColor",
  "themeSecondaryColor",
  "themeAccentColor",
  "themeBgColor",
  "themeTextColor",
  "themeMode",
  "fontPairing",
  "cardRadius",
  "brandName",
  "brandLogo",
  "logoHeight",
  "logoWidth",
  "seo",
  "customScripts",
  "hiddenSections",
  "navCtaText",
  "navCtaUrl",
  "footerPhone",
  "footerEmail",
  "footerLocation",
  "footerCopyright",
]);

const PAGE_PREFIX_MAP: Record<string, string> = {
  home: "home",
  hero: "home",
  featured: "home",
  destinations: "home",
  why: "home",
  deals: "home",
  stories: "home",
  faq: "home",
  concierge: "home",
  packages: "packages",
  about: "about",
  blog: "blog",
  guides: "blog",
  customtrip: "custom-trip",
  custom: "custom-trip",
};

const INTERNAL_FIELDS = new Set([
  "slug",
  "_id",
  "createdAt",
  "updatedAt",
  "__v",
  "status",
]);

function getPageForField(key: string): string {
  if (!key) return "home";
  const prefix = key.split(/[._A-Z]/)[0]?.toLowerCase() || "";
  if (key.startsWith("customTrip")) return "custom-trip";
  if (key.startsWith("destinationsPage")) return "destinations";
  return PAGE_PREFIX_MAP[prefix] || "home";
}

function getApiErrorMessage(error: unknown, fallback: string): string {
  if (error && typeof error === "object") {
    const maybeAxios = error as {
      response?: { data?: { message?: string } };
      message?: string;
    };
    if (maybeAxios.response?.data?.message) {
      return maybeAxios.response.data.message;
    }
    if (maybeAxios.message) return maybeAxios.message;
  }
  return fallback;
}

export default function SaveBar() {
  const {
    hasUnsavedChanges,
    setHasUnsavedChanges,
    siteData,
    isPublishing,
    setIsPublishing,
  } = useEditMode();
  const [isSaving, setIsSaving] = useState(false);
  const [justSaved, setJustSaved] = useState(false);

  const handleSave = useCallback(async (showToast = true) => {
    setIsSaving(true);
    try {
      const globalData: Record<string, unknown> = {};
      const pageDataMap: Record<string, Record<string, unknown>> = {};

      Object.entries(siteData || {}).forEach(([key, value]) => {
        if (INTERNAL_FIELDS.has(key)) return;

        if (
          GLOBAL_KEYS.has(key) ||
          key.startsWith("nav") ||
          key.startsWith("footer") ||
          key.startsWith("theme") ||
          key.startsWith("brand")
        ) {
          globalData[key] = value;
        } else {
          const targetPage = getPageForField(key);
          if (!pageDataMap[targetPage]) {
            pageDataMap[targetPage] = {};
          }
          pageDataMap[targetPage][key] = value;
        }
      });

      await editorApi.saveDraft(globalData, pageDataMap);

      setHasUnsavedChanges(false);
      setJustSaved(true);
      if (showToast) {
        toast.success("Draft saved.");
      }
      setTimeout(() => setJustSaved(false), 2000);
      return true;
    } catch (error) {
      toast.error(
        getApiErrorMessage(error, "Failed to save draft. Please try again."),
      );
      return false;
    } finally {
      setIsSaving(false);
    }
  }, [siteData, setHasUnsavedChanges]);

  const handlePublish = useCallback(async () => {
    setIsPublishing(true);
    try {
      if (hasUnsavedChanges) {
        const saved = await handleSave(false);
        if (!saved) return;
      }

      await editorApi.publishSite();
      toast.success("Website published live!");
    } catch (error) {
      toast.error(
        getApiErrorMessage(error, "Failed to publish site. Please try again."),
      );
    } finally {
      setIsPublishing(false);
    }
  }, [hasUnsavedChanges, handleSave, setIsPublishing]);

  useEffect(() => {
    const onPublish = () => {
      void handlePublish();
    };
    window.addEventListener("trigger-publish", onPublish);
    return () => window.removeEventListener("trigger-publish", onPublish);
  }, [handlePublish]);

  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (hasUnsavedChanges) {
        e.preventDefault();
        e.returnValue =
          "You have unsaved changes. Are you sure you want to leave?";
      }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [hasUnsavedChanges]);

  if (!hasUnsavedChanges && !justSaved) {
    return (
      <button
        id="hidden-publish-btn"
        type="button"
        className="hidden"
        onClick={() => void handlePublish()}
      />
    );
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 p-2 sm:p-4 z-50 flex justify-center pointer-events-none pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))]">
      <div className="bg-card/95 backdrop-blur-md border shadow-xl rounded-2xl sm:rounded-full px-3.5 sm:px-6 py-2 sm:py-3 flex items-center justify-between sm:justify-start gap-2.5 sm:gap-4 pointer-events-auto max-w-[calc(100vw-1.5rem)] sm:max-w-none">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse shrink-0" />
          <span className="text-xs sm:text-sm font-medium text-foreground whitespace-nowrap">
            {justSaved ? (
              "Changes saved!"
            ) : (
              <>
                <span className="inline sm:hidden">Unsaved</span>
                <span className="hidden sm:inline">
                  You have unsaved changes
                </span>
              </>
            )}
          </span>
        </div>

        {!justSaved && (
          <div className="flex items-center gap-1.5 sm:gap-2">
            <Button
              type="button"
              onClick={() => void handleSave()}
              disabled={isSaving || isPublishing}
              className="rounded-full text-xs sm:text-sm h-8 sm:h-9 px-2.5 sm:px-4"
              variant="outline"
            >
              {isSaving ? (
                <span className="flex items-center gap-1.5">
                  <Loader2 className="animate-spin h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Saving Draft...</span>
                  <span className="sm:hidden">Saving...</span>
                </span>
              ) : (
                "Save Draft"
              )}
            </Button>
            <Button
              type="button"
              onClick={() => void handlePublish()}
              disabled={isSaving || isPublishing}
              className="rounded-full text-xs sm:text-sm h-8 sm:h-9 px-3 sm:px-4 bg-primary text-primary-foreground hover:bg-primary/90"
            >
              {isPublishing ? (
                <span className="flex items-center gap-1.5">
                  <Loader2 className="animate-spin h-3.5 w-3.5" />
                  <span>Publishing...</span>
                </span>
              ) : (
                "Publish"
              )}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
