"use client";

import React, { createContext, useContext, useState } from "react";

interface EditModeContextType {
  isEditMode: boolean;
  setIsEditMode: (mode: boolean) => void;
  hasUnsavedChanges: boolean;
  setHasUnsavedChanges: (hasChanges: boolean) => void;
  isPublishing: boolean;
  setIsPublishing: (isPublishing: boolean) => void;
  siteData?: Record<string, unknown>;
  updateSiteData?: (key: string, value: unknown) => void;
  activePage: string;
  isSectionHidden: (sectionKey: string) => boolean;
}

const EditModeContext = createContext<EditModeContextType | undefined>(
  undefined,
);

export function EditModeProvider({
  children,
  siteData,
  updateSiteData,
  activePage = "home",
  initialEditMode = true,
}: {
  children: React.ReactNode;
  siteData?: Record<string, unknown>;
  updateSiteData?: (key: string, value: unknown) => void;
  activePage?: string;
  initialEditMode?: boolean;
}) {
  const [isEditMode, setIsEditMode] = useState(initialEditMode);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);

  const isSectionHidden = (sectionKey: string) => {
    const hiddenMap = siteData?.hiddenSections;
    if (!hiddenMap || typeof hiddenMap !== "object") return false;
    return Boolean((hiddenMap as Record<string, unknown>)[sectionKey] === true);
  };

  return (
    <EditModeContext.Provider
      value={{
        isEditMode,
        setIsEditMode,
        hasUnsavedChanges,
        setHasUnsavedChanges,
        isPublishing,
        setIsPublishing,
        siteData,
        updateSiteData,
        activePage,
        isSectionHidden,
      }}
    >
      {children}
    </EditModeContext.Provider>
  );
}

export function useEditMode() {
  const context = useContext(EditModeContext);
  if (context === undefined) {
    return {
      isEditMode: false,
      setIsEditMode: () => {},
      hasUnsavedChanges: false,
      setHasUnsavedChanges: () => {},
      isPublishing: false,
      setIsPublishing: () => {},
      siteData: {},
      updateSiteData: () => {},
      activePage: "home",
      isSectionHidden: () => false,
    };
  }
  return context;
}
