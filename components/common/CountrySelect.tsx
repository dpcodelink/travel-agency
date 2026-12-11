"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronsUpDown, Search } from "lucide-react";
import "flag-icons/css/flag-icons.min.css";
import { COUNTRIES } from "@/lib/countries";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

interface CountrySelectProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
}

export function CountrySelect({
  value,
  onChange,
  placeholder = "Select country",
  disabled,
}: CountrySelectProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);

  const selected = useMemo(
    () => COUNTRIES.find((c) => c.name === value),
    [value],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return COUNTRIES;
    return COUNTRIES.filter((c) => c.name.toLowerCase().includes(q));
  }, [search]);

  // Index 0 is the "None" row, countries start at 1
  const itemCount = filtered.length + 1;

  useEffect(() => {
    const el = listRef.current?.querySelector<HTMLElement>(
      `[data-index="${activeIndex}"]`,
    );
    el?.scrollIntoView({ block: "nearest" });
  }, [activeIndex]);

  const select = (name: string) => {
    onChange(name);
    setOpen(false);
    setSearch("");
    setActiveIndex(0);
  };

  const onSearchKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, itemCount - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (activeIndex === 0) {
        select("");
      } else {
        const country = filtered[activeIndex - 1];
        if (country) select(country.name);
      }
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  const rowClass = (index: number) =>
    cn(
      "flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-sm",
      index === activeIndex
        ? "bg-accent text-accent-foreground"
        : "hover:bg-accent hover:text-accent-foreground",
    );

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (next) {
          setSearch("");
          setActiveIndex(0);
        }
      }}
    >
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          disabled={disabled}
          className={cn(
            "h-9 w-full justify-between px-3 font-normal",
            !value && "text-muted-foreground",
          )}
        >
          <span className="flex items-center gap-2 truncate">
            {selected ? (
              <>
                <span
                  className={cn("fi", `fi-${selected.code}`)}
                  aria-hidden="true"
                />
                <span className="truncate">{selected.name}</span>
              </>
            ) : (
              placeholder
            )}
          </span>
          <ChevronsUpDown className="h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-(--radix-popover-trigger-width) p-0" align="start">
        <div className="flex items-center gap-2 border-b border-border px-3 py-2">
          <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={onSearchKeyDown}
            placeholder="Search countries…"
            className="h-8 border-0 px-0 shadow-none focus-visible:ring-0"
            autoFocus
          />
        </div>
        <div ref={listRef} className="max-h-64 overflow-y-auto p-1">
            <button
              type="button"
              data-index={0}
              onClick={() => select("")}
              onMouseEnter={() => setActiveIndex(0)}
              className={rowClass(0)}
            >
              <span className="w-5" />
              None
            </button>
            {filtered.map((c, i) => {
              const index = i + 1;
              return (
                <button
                  key={c.code}
                  type="button"
                  data-index={index}
                  onClick={() => select(c.name)}
                  onMouseEnter={() => setActiveIndex(index)}
                  className={rowClass(index)}
                >
                  <span
                    className={cn("fi", `fi-${c.code}`)}
                    aria-hidden="true"
                  />
                  <span className="flex-1 truncate text-left">{c.name}</span>
                  {value === c.name ? (
                    <Check className="h-4 w-4 shrink-0" />
                  ) : null}
                </button>
              );
            })}
            {filtered.length === 0 ? (
              <p className="px-2 py-4 text-center text-sm text-muted-foreground">
                No countries found.
              </p>
            ) : null}
        </div>
      </PopoverContent>
    </Popover>
  );
}
