"use client";

import * as React from "react";
import PhoneInputComponent, {
  getCountryCallingCode,
  Country,
} from "react-phone-number-input";
import "react-phone-number-input/style.css";
import { cn } from "@/lib/utils";
import { ChevronDown, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

interface CountrySelectOption {
  value?: string;
  label: string;
  divider?: boolean;
}

interface CountrySelectProps {
  value?: string;
  onChange: (value: string) => void;
  options: CountrySelectOption[];
  iconComponent: React.ComponentType<{ country: string }>;
  disabled?: boolean;
  readOnly?: boolean;
}

const CountrySelect = ({
  value,
  onChange,
  options,
  iconComponent: Icon,
  disabled,
  readOnly,
}: CountrySelectProps) => {
  const [open, setOpen] = React.useState(false);
  const [search, setSearch] = React.useState("");

  const filteredOptions = React.useMemo(() => {
    if (!search) return options;
    const lowerSearch = search.toLowerCase();
    return options.filter(
      (option) =>
        !option.divider && option.label.toLowerCase().includes(lowerSearch),
    );
  }, [options, search]);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        disabled={disabled || readOnly}
        className={cn(
          "flex items-center justify-between w-max border-none bg-transparent shadow-none focus:outline-none focus-visible:ring-0 px-3 h-full rounded-none",
        )}
      >
        <span className="flex items-center gap-1.5">
          {value ? (
            <>
              <Icon country={value} />
              <span className="text-xs font-medium opacity-75">
                +{getCountryCallingCode(value as Country)}
              </span>
            </>
          ) : (
            <span className="text-base">🌐</span>
          )}
          <ChevronDown className="h-3.5 w-3.5 opacity-50" />
        </span>
      </PopoverTrigger>
      <PopoverContent className="w-[260px] sm:w-[320px] p-0" align="start">
        <div className="flex items-center border-b px-3">
          <Search className="mr-2 h-4 w-4 shrink-0 opacity-50" />
          <Input
            placeholder="Search country..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex h-11 w-full rounded-md bg-transparent py-3 text-base sm:text-sm outline-none placeholder:text-muted-foreground border-none shadow-none focus-visible:ring-0 disabled:cursor-not-allowed disabled:opacity-50"
          />
        </div>
        <ScrollArea className="h-72 max-h-[50vh]">
          <div className="p-1">
            {filteredOptions.length === 0 ? (
              <div className="py-6 text-center text-sm text-muted-foreground">
                No country found.
              </div>
            ) : (
              filteredOptions.map((option) => {
                if (option.divider) return null;
                return (
                  <div
                    key={option.value || "intl"}
                    className={cn(
                      "relative flex w-full cursor-pointer select-none items-center rounded-sm py-1.5 px-2 text-sm outline-none hover:bg-accent focus:bg-accent",
                      value === option.value &&
                        "bg-accent text-accent-foreground",
                    )}
                    onClick={() => {
                      onChange(
                        (option.value === "" ? undefined : option.value) as unknown as string,
                      );
                      setOpen(false);
                      setSearch("");
                    }}
                  >
                    <div className="grid grid-cols-[1fr_auto] gap-2 items-center w-full pr-2">
                      <div className="flex items-center gap-2">
                        {option.value ? (
                          <Icon country={option.value} />
                        ) : (
                          <span>🌐</span>
                        )}
                        <span className="text-sm whitespace-normal leading-tight">
                          {option.label}
                        </span>
                      </div>
                      {option.value && (
                        <span className="text-xs text-muted-foreground text-right shrink-0">
                          (+{getCountryCallingCode(option.value as Country)})
                        </span>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </ScrollArea>
      </PopoverContent>
    </Popover>
  );
};

const PhoneInput = React.forwardRef<
  React.ElementRef<typeof PhoneInputComponent>,
  React.ComponentPropsWithoutRef<typeof PhoneInputComponent>
>(({ className, value, onChange, ...props }, ref) => {
  return (
    <PhoneInputComponent
      className={cn(
        "flex h-8.5 w-full rounded-md border border-input bg-card text-[0.8125rem] text-foreground shadow-xs shadow-black/5 transition-[color,box-shadow] placeholder:text-muted-foreground/80 focus-within:outline-none focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/30 disabled:cursor-not-allowed disabled:opacity-60",
        "[&_.PhoneInputInput]:h-full [&_.PhoneInputInput]:border-none [&_.PhoneInputInput]:bg-transparent [&_.PhoneInputInput]:px-3 [&_.PhoneInputInput]:text-inherit [&_.PhoneInputInput]:!outline-none [&_.PhoneInputInput]:focus:!outline-none [&_.PhoneInputInput]:focus-visible:!outline-none [&_.PhoneInputInput]:!ring-0 [&_.PhoneInputInput]:focus:!ring-0 [&_.PhoneInputInput]:shadow-none [&_.PhoneInputInput]:placeholder:text-muted-foreground/80",
        "[&_.PhoneInputCountry]:!border-r [&_.PhoneInputCountry]:border-input [&_.PhoneInputCountry]:mr-0 [&_.PhoneInputCountrySelectArrow]:hidden",
        className,
      )}
      ref={ref}
      value={value || undefined}
      onChange={onChange}
      countrySelectComponent={CountrySelect}
      {...props}
    />
  );
});
PhoneInput.displayName = "PhoneInput";

export { PhoneInput };
