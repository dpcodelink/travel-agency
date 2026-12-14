"use client";

import { useMemo, useState } from "react";
import {
  Anchor,
  Award,
  Briefcase,
  Camera,
  Check,
  CheckCircle2,
  Clock,
  Compass,
  CreditCard,
  Globe,
  Headphones,
  Heart,
  Hotel,
  Lock,
  MapPin,
  Mountain,
  PhoneCall,
  Plane,
  Search,
  Shield,
  ShieldCheck,
  Sparkles,
  Star,
  Sun,
  ThumbsUp,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const ICON_OPTIONS: Array<{ name: string; label: string; icon: LucideIcon }> = [
  { name: "Star", label: "Star", icon: Star },
  { name: "Shield", label: "Shield", icon: Shield },
  { name: "ShieldCheck", label: "Verified", icon: ShieldCheck },
  { name: "Compass", label: "Compass", icon: Compass },
  { name: "MapPin", label: "Location", icon: MapPin },
  { name: "Globe", label: "Global", icon: Globe },
  { name: "Plane", label: "Flight", icon: Plane },
  { name: "Hotel", label: "Stays", icon: Hotel },
  { name: "Award", label: "Award", icon: Award },
  { name: "Heart", label: "Curated", icon: Heart },
  { name: "Clock", label: "24/7 / Fast", icon: Clock },
  { name: "CheckCircle2", label: "Included", icon: CheckCircle2 },
  { name: "Sparkles", label: "Luxury", icon: Sparkles },
  { name: "Users", label: "Local Hosts", icon: Users },
  { name: "Headphones", label: "Concierge", icon: Headphones },
  { name: "PhoneCall", label: "Support", icon: PhoneCall },
  { name: "Camera", label: "Experiences", icon: Camera },
  { name: "Sun", label: "Seasonal", icon: Sun },
  { name: "Mountain", label: "Alpine", icon: Mountain },
  { name: "Anchor", label: "Coastal", icon: Anchor },
  { name: "Briefcase", label: "Bespoke", icon: Briefcase },
  { name: "CreditCard", label: "Pricing", icon: CreditCard },
  { name: "Lock", label: "Secure", icon: Lock },
  { name: "ThumbsUp", label: "Trusted", icon: ThumbsUp },
];

interface IconPickerProps {
  value?: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

export function IconPicker({
  value,
  onChange,
  disabled = false,
}: IconPickerProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");

  const current = useMemo(
    () => ICON_OPTIONS.find((item) => item.name === value),
    [value],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return ICON_OPTIONS;
    return ICON_OPTIONS.filter(
      (item) =>
        item.name.toLowerCase().includes(q) ||
        item.label.toLowerCase().includes(q),
    );
  }, [search]);

  const CurrentIcon = current?.icon;

  return (
    <Popover open={open} onOpenChange={setOpen} modal={true}>
      <PopoverTrigger asChild disabled={disabled}>
        <button
          type="button"
          className={cn(
            "flex w-full items-center justify-between gap-3 rounded-lg border border-input bg-background px-3 py-2 text-left text-sm transition-colors hover:bg-accent/40",
            disabled && "cursor-not-allowed opacity-50",
          )}
        >
          <span className="flex items-center gap-2.5 min-w-0">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-border bg-muted/40">
              {CurrentIcon ? (
                <CurrentIcon className="h-4 w-4 text-primary" />
              ) : (
                <Sparkles className="h-4 w-4 text-muted-foreground" />
              )}
            </span>
            <span className="truncate font-medium">
              {current ? `${current.label} (${current.name})` : value || "Choose an icon..."}
            </span>
          </span>
          {value ? (
            <span
              role="button"
              tabIndex={0}
              aria-label="Clear icon"
              onClick={(e) => {
                e.stopPropagation();
                onChange("");
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.stopPropagation();
                  onChange("");
                }
              }}
              className="rounded p-0.5 text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <X className="h-3.5 w-3.5" />
            </span>
          ) : null}
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-3" align="start">
        <div className="space-y-2.5">
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search icons..."
              className="h-8 pl-8 text-xs"
            />
          </div>
          {filtered.length === 0 ? (
            <p className="py-4 text-center text-xs text-muted-foreground">
              No icons match &quot;{search}&quot;
            </p>
          ) : (
            <div className="grid grid-cols-4 gap-1.5 max-h-56 overflow-y-auto pr-0.5">
              {filtered.map((item) => {
                const IconComp = item.icon;
                const isSelected = value === item.name;
                return (
                  <button
                    key={item.name}
                    type="button"
                    onClick={() => {
                      onChange(item.name);
                      setOpen(false);
                    }}
                    className={cn(
                      "relative flex flex-col items-center justify-center gap-1 rounded-md border p-2 text-center transition-colors hover:bg-accent",
                      isSelected
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-transparent text-muted-foreground hover:text-foreground",
                    )}
                    title={item.name}
                  >
                    <IconComp className="h-4 w-4" />
                    <span className="w-full truncate text-[10px] font-medium">
                      {item.label}
                    </span>
                    {isSelected && (
                      <Check className="absolute right-1 top-1 h-2.5 w-2.5 text-primary" />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
