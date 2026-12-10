"use client";

import React, { useRef, useState } from "react";
import { toast } from "sonner";
import { useEditMode } from "./EditModeContext";
import { editorApi } from "@/lib/editorApi";
import { resolveSiteDataPath } from "@/lib/tenantUtils";
import { cn } from "@/lib/utils";

interface EditableImageProps {
  propId?: string;
  inputId?: string;
  fallbackSrc?: string;
  src?: string;
  onChange?: (value: string) => void;
  alt?: string;
  className?: string;
  imageClassName?: string;
  style?: React.CSSProperties;
  maxSizeMB?: number;
}

export default function EditableImage({
  propId,
  inputId,
  fallbackSrc = "",
  src,
  onChange,
  alt = "",
  className = "",
  imageClassName = "",
  style,
  maxSizeMB = 2,
}: EditableImageProps) {
  const { isEditMode, setHasUnsavedChanges, siteData, updateSiteData } =
    useEditMode();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);

  const siteDataValue = propId
    ? resolveSiteDataPath(siteData, propId)
    : undefined;

  const displaySrc =
    typeof siteDataValue === "string" && siteDataValue.length > 0
      ? siteDataValue
      : src || fallbackSrc;

  const handleClick = () => {
    if (isEditMode && fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image file.");
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    const fileSizeMB = file.size / (1024 * 1024);
    if (fileSizeMB > maxSizeMB) {
      toast.error(
        `Image file is too large! Please select an image under ${maxSizeMB}MB.`,
      );
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    try {
      setIsUploading(true);
      const formData = new FormData();
      formData.append("file", file);

      const res = await editorApi.uploadImage(formData);
      if (res?.url) {
        if (onChange) onChange(res.url);
        if (propId && updateSiteData) updateSiteData(propId, res.url);
        setHasUnsavedChanges(true);
      }
    } catch {
      toast.error("Image upload failed. Please try again.");
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  if (!isEditMode) {
    if (!displaySrc) return null;
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={displaySrc}
        alt={alt}
        className={`${className} ${imageClassName}`.trim()}
        style={style}
      />
    );
  }

  return (
    <div
      className={cn("relative group", className)}
      onClick={handleClick}
      style={{ cursor: "pointer", ...style }}
    >
      {displaySrc && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={displaySrc}
          alt={alt}
          className={`transition-opacity group-hover:opacity-80 ${imageClassName || "w-full h-full object-cover"}`}
        />
      )}
      <input
        id={inputId}
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileChange}
      />
      <div className="absolute inset-0 flex items-center justify-center bg-black/35 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
        <span className="rounded-full bg-white/90 text-black px-3 py-1 text-[11px] font-semibold">
          {isUploading ? "Uploading..." : "Replace Image"}
        </span>
      </div>
    </div>
  );
}
