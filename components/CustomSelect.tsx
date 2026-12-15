"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import { ChevronDown, Check } from "lucide-react";

export type CustomSelectOption = string | { value: string; label: string };

interface CustomSelectProps {
  options: CustomSelectOption[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  className?: string;
  ariaLabel?: string;
}

const getOptionValue = (opt: CustomSelectOption) =>
  typeof opt === "string" ? opt : opt.value;

const getOptionLabel = (opt: CustomSelectOption) =>
  typeof opt === "string" ? opt : opt.label;

export function CustomSelect({
  options,
  value,
  defaultValue,
  onChange,
  className = "",
  ariaLabel,
}: CustomSelectProps) {
  const firstValue = options[0] ? getOptionValue(options[0]) : "";
  const [internalValue, setInternalValue] = useState(
    defaultValue ?? firstValue,
  );
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState({ top: 0, left: 0, width: 0 });
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLUListElement>(null);

  const selected = value !== undefined ? value : internalValue;
  const selectedLabel =
    options
      .map((opt) => ({ value: getOptionValue(opt), label: getOptionLabel(opt) }))
      .find((o) => o.value === selected)?.label ?? selected;

  const updatePosition = useCallback(() => {
    if (!buttonRef.current) return;
    const rect = buttonRef.current.getBoundingClientRect();
    setCoords({
      top: rect.bottom + 6,
      left: rect.left,
      width: Math.max(rect.width, 140),
    });
  }, []);

  useEffect(() => {
    if (!open) return;
    updatePosition();

    const handleOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        containerRef.current &&
        !containerRef.current.contains(target) &&
        menuRef.current &&
        !menuRef.current.contains(target)
      ) {
        setOpen(false);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const handleScrollOrResize = () => updatePosition();

    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEscape);
    window.addEventListener("scroll", handleScrollOrResize, true);
    window.addEventListener("resize", handleScrollOrResize);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEscape);
      window.removeEventListener("scroll", handleScrollOrResize, true);
      window.removeEventListener("resize", handleScrollOrResize);
    };
  }, [open, updatePosition]);

  const handleSelect = (opt: string) => {
    if (value === undefined) setInternalValue(opt);
    onChange?.(opt);
    setOpen(false);
  };

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        onClick={() => setOpen((prev) => !prev)}
        className="w-full rounded-lg border border-light-outline-variant/80 dark:border-dark-outline-variant/80 bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface px-3.5 py-2.5 text-[13px] flex items-center justify-between gap-2 text-left hover:border-light-primary/60 dark:hover:border-dark-primary/60 focus:outline-none focus:ring-2 focus:ring-light-secondary/30 dark:focus:ring-dark-secondary/30 transition-colors"
      >
        <span className="truncate">{selectedLabel}</span>
        <ChevronDown
          className={`w-4 h-4 shrink-0 text-light-on-surface-variant dark:text-dark-on-surface-variant transition-transform duration-150 ${
            open ? "rotate-180" : ""
          }`}
          aria-hidden="true"
        />
      </button>

      {open &&
        typeof document !== "undefined" &&
        createPortal(
          <ul
            ref={menuRef}
            role="listbox"
            style={{
              position: "fixed",
              top: coords.top,
              left: coords.left,
              width: coords.width,
            }}
            className="z-[9999] rounded-xl border border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low shadow-lg py-1.5 max-h-60 overflow-auto"
          >
            {options.map((opt) => {
              const optValue = getOptionValue(opt);
              const optLabel = getOptionLabel(opt);
              const isSelected = optValue === selected;
              return (
                <li
                  key={optValue}
                  role="option"
                  aria-selected={isSelected}
                  onClick={() => handleSelect(optValue)}
                  className={`px-3.5 py-2 text-[13px] cursor-pointer flex items-center justify-between gap-2 transition-colors ${
                    isSelected
                      ? "bg-light-surface-container-low dark:bg-dark-surface-container font-semibold text-light-primary dark:text-dark-primary"
                      : "text-light-on-surface dark:text-dark-on-surface hover:bg-light-surface-container-low/70 dark:hover:bg-dark-surface-container/70"
                  }`}
                >
                  <span className="truncate">{optLabel}</span>
                  {isSelected && (
                    <Check
                      className="w-3.5 h-3.5 shrink-0 text-light-secondary dark:text-dark-secondary"
                      aria-hidden="true"
                    />
                  )}
                </li>
              );
            })}
          </ul>,
          document.body,
        )}
    </div>
  );
}
