"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Check, ChevronsUpDown, Plus, Search } from "lucide-react";
import { toast } from "sonner";
import type { AdminDestinationItem } from "@/lib/travelApi";
import { useDestinationAdminMutations } from "@/hooks/useTravelQueries";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { CountrySelect } from "@/components/common/CountrySelect";

interface DestinationPickerProps {
  value: string;
  onChange: (id: string) => void;
  destinations: AdminDestinationItem[];
  disabled?: boolean;
}

interface QuickDestinationForm {
  name: string;
  country: string;
  region: string;
}

export function DestinationPicker({
  value,
  onChange,
  destinations,
  disabled,
}: DestinationPickerProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [quickForm, setQuickForm] = useState<QuickDestinationForm>({
    name: "",
    country: "",
    region: "",
  });
  const [quickErrors, setQuickErrors] = useState<
    Partial<Record<keyof QuickDestinationForm, string>>
  >({});
  const { create: createDestination } = useDestinationAdminMutations();

  // Keep locally created destinations visible before the query refetch lands
  const [createdItems, setCreatedItems] = useState<AdminDestinationItem[]>([]);
  const options = useMemo(() => {
    const known = new Set(destinations.map((d) => d._id));
    return [...createdItems.filter((d) => !known.has(d._id)), ...destinations];
  }, [destinations, createdItems]);

  const selected = useMemo(
    () => options.find((d) => d._id === value),
    [options, value],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return options;
    return options.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        (d.country || "").toLowerCase().includes(q) ||
        (d.region || "").toLowerCase().includes(q),
    );
  }, [options, search]);

  useEffect(() => {
    const el = listRef.current?.querySelector<HTMLElement>(
      `[data-index="${activeIndex}"]`,
    );
    el?.scrollIntoView({ block: "nearest" });
  }, [activeIndex]);

  const select = (id: string) => {
    onChange(id);
    setOpen(false);
    setSearch("");
    setActiveIndex(0);
  };

  const onSearchKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, filtered.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      const dest = filtered[activeIndex];
      if (dest) select(dest._id);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  const openCreateDialog = () => {
    setOpen(false);
    setDialogOpen(true);
  };

  const submitQuickDestination = async () => {
    const name = quickForm.name.trim();
    const errors: Partial<Record<keyof QuickDestinationForm, string>> = {};
    if (!name) errors.name = "Destination name is required.";
    if (!quickForm.country) errors.country = "Please select a country.";
    if (!quickForm.region.trim()) errors.region = "Region is required.";
    setQuickErrors(errors);
    if (Object.keys(errors).length > 0) return;
    try {
      const res = await createDestination.mutateAsync({
        name,
        country: quickForm.country,
        region: quickForm.region.trim(),
        bestTime: "Year-Round",
        tagline: name,
      });
      const created = (res as { data?: AdminDestinationItem })?.data;
      if (created?._id) {
        setCreatedItems((prev) => [created, ...prev]);
        select(created._id);
      } else {
        toast.success("Destination created.");
      }
      setDialogOpen(false);
      setQuickForm({ name: "", country: "", region: "" });
      setQuickErrors({});
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to create destination.",
      );
    }
  };

  return (
    <>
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
            <span className="truncate">
              {selected ? selected.name : "Select destination"}
            </span>
            <ChevronsUpDown className="h-4 w-4 shrink-0 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent
          className="w-(--radix-popover-trigger-width) p-0"
          align="start"
        >
          <div className="flex items-center gap-2 border-b border-border px-3 py-2">
            <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setActiveIndex(0);
              }}
              onKeyDown={onSearchKeyDown}
              placeholder="Search destinations…"
              className="h-8 border-0 px-0 shadow-none focus-visible:ring-0"
              autoFocus
            />
          </div>
          <div
            ref={listRef}
            className="max-h-64 overflow-y-auto p-1"
          >
            {filtered.map((d, i) => (
              <button
                key={d._id}
                type="button"
                data-index={i}
                onClick={() => select(d._id)}
                onMouseEnter={() => setActiveIndex(i)}
                className={cn(
                  "flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-sm",
                  i === activeIndex
                    ? "bg-accent text-accent-foreground"
                    : "hover:bg-accent hover:text-accent-foreground",
                )}
              >
                <span className="flex-1 truncate text-left">{d.name}</span>
                {d.country ? (
                  <span className="shrink-0 text-xs text-muted-foreground">
                    {d.country}
                  </span>
                ) : null}
                {value === d._id ? (
                  <Check className="h-4 w-4 shrink-0" />
                ) : null}
              </button>
            ))}
              {filtered.length === 0 ? (
                <p className="px-2 py-4 text-center text-sm text-muted-foreground">
                  No destinations found.
                </p>
              ) : null}
          </div>
          <div className="border-t border-border p-1">
            <button
              type="button"
              onClick={openCreateDialog}
              className="flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-sm font-medium text-primary hover:bg-accent"
            >
              <Plus className="h-4 w-4" />
              Create new destination
            </button>
          </div>
        </PopoverContent>
      </Popover>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>New Destination</DialogTitle>
            <DialogDescription>
              Quick-add a destination. You can refine images and details later
              from the Destinations page.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-4">
            <div className="space-y-1.5">
              <label className="text-sm font-medium">
                Name <span className="text-destructive">*</span>
              </label>
              <Input
                value={quickForm.name}
                onChange={(e) => {
                  setQuickForm((f) => ({ ...f, name: e.target.value }));
                  setQuickErrors((er) => ({ ...er, name: undefined }));
                }}
                placeholder="e.g. Goa, Amalfi Coast"
                aria-invalid={Boolean(quickErrors.name)}
              />
              {quickErrors.name ? (
                <p className="text-sm font-medium text-destructive">
                  {quickErrors.name}
                </p>
              ) : null}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-sm font-medium">
                  Country <span className="text-destructive">*</span>
                </label>
                <CountrySelect
                  value={quickForm.country}
                  onChange={(v) => {
                    setQuickForm((f) => ({ ...f, country: v }));
                    setQuickErrors((er) => ({ ...er, country: undefined }));
                  }}
                  placeholder="Select country"
                />
                {quickErrors.country ? (
                  <p className="text-sm font-medium text-destructive">
                    {quickErrors.country}
                  </p>
                ) : null}
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium">
                  Region <span className="text-destructive">*</span>
                </label>
                <Input
                  value={quickForm.region}
                  onChange={(e) => {
                    setQuickForm((f) => ({ ...f, region: e.target.value }));
                    setQuickErrors((er) => ({ ...er, region: undefined }));
                  }}
                  placeholder="e.g. Konkan, Campania"
                  aria-invalid={Boolean(quickErrors.region)}
                />
                {quickErrors.region ? (
                  <p className="text-sm font-medium text-destructive">
                    {quickErrors.region}
                  </p>
                ) : null}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={submitQuickDestination}
              disabled={createDestination.isPending}
            >
              {createDestination.isPending ? "Creating…" : "Create & Select"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
