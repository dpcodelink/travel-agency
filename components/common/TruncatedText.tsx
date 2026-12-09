"use client";

import React, { useRef, useState } from "react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

interface TruncatedTextProps {
  text?: string | null;
  maxLength?: number;
  className?: string;
  fallback?: string;
}

export default function TruncatedText({
  text,
  maxLength,
  className = "truncate block max-w-[170px]",
  fallback = "-",
}: TruncatedTextProps) {
  const [isOverflowed, setIsOverflowed] = useState(false);
  const spanRef = useRef<HTMLSpanElement>(null);

  const isCharTruncated =
    maxLength !== undefined && !!text && text.length > maxLength;
  const displayText =
    isCharTruncated && text
      ? `${text.slice(0, maxLength).trimEnd()}...`
      : text;

  const checkOverflow = () => {
    const el = spanRef.current;
    if (!el || !text) {
      setIsOverflowed(false);
      return;
    }
    setIsOverflowed(isCharTruncated || el.scrollWidth > el.clientWidth);
  };

  if (!text) {
    return <span>{fallback}</span>;
  }

  if (!isCharTruncated && !isOverflowed) {
    return (
      <span
        ref={spanRef}
        onMouseEnter={checkOverflow}
        className={cn("truncate block", className)}
      >
        {displayText}
      </span>
    );
  }

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span
          ref={spanRef}
          onMouseEnter={checkOverflow}
          className={cn("truncate block cursor-default", className)}
        >
          {displayText}
        </span>
      </TooltipTrigger>
      <TooltipContent variant="light" className="max-w-xs break-words">
        <p>{text}</p>
      </TooltipContent>
    </Tooltip>
  );
}
