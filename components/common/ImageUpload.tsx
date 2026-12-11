"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ImagePlus, Loader2, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { editorApi } from "@/lib/editorApi";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ImageUploadProps {
  value?: string;
  onChange: (url: string) => void;
  file?: File | null;
  onFileSelect?: (file: File | null) => void;
  disabled?: boolean;
  label?: string;
  className?: string;
}

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024;

export async function uploadPendingImage(
  file: File | null | undefined,
  currentUrl: string,
): Promise<string> {
  if (!file) return currentUrl;
  const formData = new FormData();
  formData.append("file", file);
  const data = await editorApi.uploadImage(formData);
  if (!data?.url) {
    throw new Error("Image upload failed: no URL returned.");
  }
  return data.url;
}

export function ImageUpload({
  value,
  onChange,
  file,
  onFileSelect,
  disabled = false,
  label,
  className,
}: ImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);

  const objectUrl = useMemo(() => {
    if (!file) return null;
    return URL.createObjectURL(file);
  }, [file]);

  useEffect(() => {
    return () => {
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [objectUrl]);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;

    if (!selected.type.startsWith("image/")) {
      toast.error("Please select an image file.");
      if (inputRef.current) inputRef.current.value = "";
      return;
    }

    if (selected.size > MAX_FILE_SIZE_BYTES) {
      toast.error("Image size must be less than 5MB.");
      if (inputRef.current) inputRef.current.value = "";
      return;
    }

    if (onFileSelect) {
      onFileSelect(selected);
      if (inputRef.current) inputRef.current.value = "";
      return;
    }

    setIsUploading(true);
    try {
      const url = await uploadPendingImage(selected, value || "");
      onChange(url);
      toast.success("Image uploaded successfully.");
    } catch (err: unknown) {
      const errorObj = err as { response?: { data?: { message?: string } }; message?: string };
      const message =
        errorObj?.response?.data?.message ||
        errorObj?.message ||
        "Failed to upload image.";
      toast.error(message);
    } finally {
      setIsUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const handleRemove = () => {
    onFileSelect?.(null);
    onChange("");
    if (inputRef.current) inputRef.current.value = "";
  };

  const displaySrc = objectUrl || value;

  return (
    <div className={cn("space-y-2", className)}>
      {label ? <span className="text-sm font-medium leading-none">{label}</span> : null}

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        disabled={disabled || isUploading}
        onChange={handleFileChange}
      />

      <div className="flex flex-col gap-3">
        <div className="relative flex aspect-[4/3] w-full max-h-48 items-center justify-center overflow-hidden rounded-lg border border-dashed border-border bg-muted/40">
          {displaySrc ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={displaySrc}
                alt={label || "Uploaded preview"}
                className="h-full w-full object-cover"
              />
              {!disabled && !isUploading && (
                <button
                  type="button"
                  onClick={handleRemove}
                  aria-label="Remove image"
                  className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-black/70 text-white transition-colors hover:bg-black"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </>
          ) : (
            <ImagePlus className="h-6 w-6 text-muted-foreground" />
          )}
        </div>

        <div className="flex flex-col gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={disabled || isUploading}
            onClick={() => inputRef.current?.click()}
            className="w-full justify-start"
          >
            {isUploading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Uploading...
              </>
            ) : (
              <>
                <Upload className="mr-2 h-4 w-4" />
                {displaySrc ? "Change Image" : "Choose Image"}
              </>
            )}
          </Button>
          <p className="text-xs text-muted-foreground">
            PNG, JPG or WEBP up to 5MB
          </p>
        </div>
      </div>
    </div>
  );
}
