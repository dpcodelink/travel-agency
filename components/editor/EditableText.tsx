"use client";

import React, { useRef, useEffect } from "react";
import { useEditMode } from "./EditModeContext";
import { resolveSiteDataPath } from "@/lib/tenantUtils";

interface EditableTextProps {
  value?: string;
  onChange?: (value: string) => void;
  propId?: string;
  fallback?: string;
  as?: React.ElementType;
  className?: string;
}

export default function EditableText({
  value,
  onChange,
  propId,
  fallback = "",
  as: Component = "span",
  className = "",
}: EditableTextProps) {
  const { isEditMode, setHasUnsavedChanges, siteData, updateSiteData } =
    useEditMode();
  const elementRef = useRef<HTMLElement>(null);

  const siteDataValue = propId
    ? resolveSiteDataPath(siteData, propId)
    : undefined;

  const resolvedValue =
    value !== undefined
      ? value
      : typeof siteDataValue === "string" && siteDataValue.length > 0
        ? siteDataValue
        : fallback;

  useEffect(() => {
    if (elementRef.current && document.activeElement !== elementRef.current) {
      if (elementRef.current.innerText !== resolvedValue) {
        elementRef.current.innerText = resolvedValue;
      }
    }
  }, [resolvedValue]);

  const handleBlur = (e: React.FocusEvent<HTMLElement>) => {
    const newValue = e.currentTarget.innerText;
    if (newValue !== resolvedValue) {
      if (onChange) {
        onChange(newValue);
      } else if (propId && updateSiteData) {
        updateSiteData(propId, newValue);
      }
      setHasUnsavedChanges(true);
    }
  };

  if (!isEditMode) {
    return (
      <Component id={propId} data-prop-id={propId} className={className}>
        {resolvedValue}
      </Component>
    );
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      e.currentTarget.blur();
    }
  };

  return (
    <Component
      ref={elementRef}
      id={propId}
      data-prop-id={propId}
      className={`${className} hover:outline hover:outline-2 hover:outline-light-primary/50 hover:bg-light-primary/5 transition-all cursor-text rounded-sm empty:inline-block empty:min-w-[20px] empty:min-h-[1em]`}
      contentEditable
      suppressContentEditableWarning
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
    >
      {resolvedValue}
    </Component>
  );
}
