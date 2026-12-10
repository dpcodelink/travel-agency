"use client";

import React from "react";
import { useEditMode } from "./EditModeContext";
import { Eye, EyeOff, Image as ImageIcon, Settings2 } from "lucide-react";

interface EditableSectionWrapperProps {
  title: string;
  sectionKey: string;
  children: React.ReactNode;
  hasMedia?: boolean;
  onOpenSettings?: () => void;
  onOpenMedia?: () => void;
}

export function EditableSectionWrapper({
  title,
  sectionKey,
  children,
  hasMedia = false,
  onOpenSettings,
  onOpenMedia,
}: EditableSectionWrapperProps) {
  const { isEditMode, siteData, updateSiteData, setHasUnsavedChanges } =
    useEditMode();

  const hiddenMap =
    siteData?.hiddenSections && typeof siteData.hiddenSections === "object"
      ? (siteData.hiddenSections as Record<string, unknown>)
      : {};
  const isHidden = Boolean(hiddenMap[sectionKey] === true);

  const toggleVisibility = (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    const nextHidden = { ...hiddenMap, [sectionKey]: !isHidden };
    if (updateSiteData) {
      updateSiteData("hiddenSections", nextHidden);
    }
    if (setHasUnsavedChanges) {
      setHasUnsavedChanges(true);
    }
  };

  if (!isEditMode) {
    if (isHidden) return null;
    return <>{children}</>;
  }

  return (
    <div
      className={`relative group/editable-section transition-all duration-300 ${
        isHidden
          ? "border-2 border-dashed border-amber-500/50 rounded-3xl p-2 my-4 bg-amber-500/[0.03] opacity-80"
          : ""
      }`}
    >
      <div
        data-editor-ui="true"
        className={`absolute top-3 right-4 sm:right-8 z-30 transition-all duration-200 pointer-events-auto ${
          isHidden
            ? "opacity-100"
            : "opacity-0 group-hover/editable-section:opacity-100"
        }`}
      >
        <div
          data-editor-ui="true"
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/95 text-slate-800 backdrop-blur-md border border-slate-200 shadow-md text-xs font-medium"
        >
          {isHidden && (
            <span
              data-editor-ui="true"
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-600 me-0.5"
            >
              <EyeOff className="w-3.5 h-3.5" />
              <span>Hidden</span>
            </span>
          )}

          <span
            data-editor-ui="true"
            className="text-[11px] font-medium tracking-wide text-slate-500"
          >
            {title}
          </span>

          {hasMedia && onOpenMedia && (
            <button
              data-editor-ui="true"
              type="button"
              onClick={onOpenMedia}
              title="Replace Background / Media"
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <ImageIcon className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Media</span>
            </button>
          )}

          {onOpenSettings && (
            <button
              data-editor-ui="true"
              type="button"
              onClick={onOpenSettings}
              title="Configure Section"
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <Settings2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Edit</span>
            </button>
          )}

          <div data-editor-ui="true" className="h-3 w-px bg-slate-200 mx-0.5" />

          <button
            data-editor-ui="true"
            type="button"
            onClick={toggleVisibility}
            title={
              isHidden
                ? "Make Visible on Live Website"
                : "Hide from Public Website"
            }
            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium transition-colors cursor-pointer ${
              isHidden
                ? "bg-amber-500 text-black hover:bg-amber-400 font-semibold"
                : "text-rose-500 hover:text-rose-600 hover:bg-rose-50"
            }`}
          >
            {isHidden ? (
              <Eye className="w-3.5 h-3.5" />
            ) : (
              <EyeOff className="w-3.5 h-3.5" />
            )}
            <span>{isHidden ? "Unhide" : "Hide"}</span>
          </button>
        </div>
      </div>

      {children}
    </div>
  );
}

export default EditableSectionWrapper;
