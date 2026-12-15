"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import * as z from "zod";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { ChevronDown } from "lucide-react";
import apiClient from "@/lib/apiClient";
import { TEMPLATE_CONFIG } from "@/config/template.config";
import { SUPPORTED_CURRENCIES } from "@/lib/currency";
import {
  useAdminDestinationsQuery,
  usePackageAdminMutations,
} from "@/hooks/useTravelQueries";
import type { AdminPackageItem } from "@/lib/travelApi";
import { ImageUpload, uploadPendingImage } from "@/components/common/ImageUpload";
import { StringListInput } from "@/components/common/StringListInput";
import { DestinationPicker } from "@/components/admin/DestinationPicker";
import { Breadcrumb } from "@/components/common/breadcrumb";
import {
  Toolbar,
  ToolbarActions,
  ToolbarHeading,
  ToolbarTitle,
} from "@/components/common/toolbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const itineraryDaySchema = z.object({
  day: z.string().trim().min(1, "Day label is required"),
  title: z.string().trim().min(1, "Chapter title is required"),
  description: z.string().trim().min(1, "Description is required"),
  image: z.string().trim(),
});

const packageSchema = z.object({
  title: z.string().trim().min(1, "Package title is required"),
  destinationId: z.string().trim().min(1, "Please select a destination."),
  tripType: z.enum(["", "Domestic", "International"]),
  duration: z.string().trim().min(1, "Duration is required"),
  days: z
    .string()
    .trim()
    .min(1, "Please enter the number of days.")
    .refine(
      (v) => Number.isInteger(Number(v)) && Number(v) >= 1,
      "Please enter at least 1 day (whole number).",
    ),
  currency: z.string().trim().min(1, "Please select a currency."),
  priceUnit: z.string().trim(),
  price: z
    .string()
    .trim()
    .min(1, "Please enter a price.")
    .refine(
      (v) => !Number.isNaN(Number(v)) && Number(v) >= 0,
      "Please enter a valid price (0 or more).",
    ),
  originalPrice: z
    .string()
    .trim()
    .refine(
      (v) => v === "" || (!Number.isNaN(Number(v)) && Number(v) >= 0),
      "Please enter a valid original price (0 or more).",
    ),
  category: z.string().trim(),
  pace: z.enum(["Relaxed", "Balanced", "Active"]),
  hotelTier: z.string().trim(),
  season: z.string().trim(),
  groupSize: z.string().trim(),
  badge: z.string().trim(),
  featured: z.boolean(),
  isSeasonalDeal: z.boolean(),
  image: z.string().trim(),
  summary: z.string().trim().min(1, "Summary is required"),
  highlightsText: z.string(),
  inclusionsText: z.string(),
  exclusionsText: z.string(),
  itinerary: z.array(itineraryDaySchema),
}).superRefine((data, ctx) => {
  const daysNum = Number(data.days);
  if (Number.isInteger(daysNum) && daysNum >= 1) {
    if (data.itinerary.length !== daysNum) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["itinerary"],
        message: `Please complete all ${daysNum} ${daysNum === 1 ? "day" : "days"} in the itinerary.`,
      });
    }
    const durationMatch = data.duration.match(/\b(\d+)\s*day/i);
    if (durationMatch && Number(durationMatch[1]) !== daysNum) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["duration"],
        message: `Duration (${durationMatch[1]} days) should match Days (${daysNum}).`,
      });
    }
  }
});

type PackageFormValues = z.infer<typeof packageSchema>;

function splitLines(text: string): string[] {
  return text
    .split("\n")
    .map((line) => line.replace(/^[-â€¢]\s*/, "").trim())
    .filter(Boolean);
}

function toInitialValues(
  pkg: AdminPackageItem | null | undefined,
  defaultCurrency: string,
): PackageFormValues {
  if (!pkg) {
    return {
      title: "",
      destinationId: "",
      tripType: "",
      duration: "",
      days: "",
      price: "",
      originalPrice: "",
      currency: defaultCurrency,
      priceUnit: "per person",
      category: "",
      pace: "Balanced",
      hotelTier: "",
      season: "",
      groupSize: "",
      badge: "",
      featured: false,
      isSeasonalDeal: false,
      image: "",
      summary: "",
      highlightsText: "",
      inclusionsText: "",
      exclusionsText: "",
      itinerary: [],
    };
  }
  return {
    title: pkg.title,
    destinationId: pkg.destinationId || "",
    tripType: pkg.tripType || "",
    duration: pkg.duration,
    days: String(pkg.days),
    price: String(pkg.price),
    originalPrice:
      typeof pkg.originalPrice === "number" ? String(pkg.originalPrice) : "",
    currency: pkg.currency || defaultCurrency,
    priceUnit: pkg.priceUnit || "per person",
    category: pkg.category || "Coastal",
    pace: pkg.pace,
    hotelTier: pkg.hotelTier || "4â˜… Boutique",
    season: pkg.season || "Year-Round",
    groupSize: pkg.groupSize || "2â€“8 Guests",
    badge: pkg.badge || "",
    featured: Boolean(pkg.featured),
    isSeasonalDeal: Boolean(pkg.isSeasonalDeal),
    image: pkg.image || "",
    summary: pkg.summary,
    highlightsText: (pkg.highlights || []).join("\n"),
    inclusionsText: (pkg.inclusions || []).join("\n"),
    exclusionsText: (pkg.exclusions || []).join("\n"),
    itinerary: (pkg.itinerary || []).map((item) => ({
      day: item.day || "",
      title: item.title || "",
      description: item.description || "",
      image: item.image || "",
    })),
  };
}

export function PackageFormClient({
  initialPackage,
}: {
  initialPackage?: AdminPackageItem | null;
}) {
  const router = useRouter();
  const isEditing = Boolean(initialPackage?._id);
  const { create, update } = usePackageAdminMutations();
  const { data: destinationsData } = useAdminDestinationsQuery({ limit: 100 });
  const destinations = destinationsData?.data || [];
  const [defaultCurrency, setDefaultCurrency] = useState("USD");
  const [pendingCoverFile, setPendingCoverFile] = useState<File | null>(null);
  const [pendingChapterFiles, setPendingChapterFiles] = useState<
    Record<number, File | null>
  >({});
  const [isUploading, setIsUploading] = useState(false);

  const form = useForm<PackageFormValues>({
    resolver: zodResolver(packageSchema),
    defaultValues: toInitialValues(initialPackage, defaultCurrency),
  });

  const { fields: itineraryFields, replace: replaceItinerary } = useFieldArray({
    control: form.control,
    name: "itinerary",
  });

  const watchedDays = useWatch({ control: form.control, name: "days" });
  const watchedSeasonalDeal = useWatch({
    control: form.control,
    name: "isSeasonalDeal",
  });
  const [openChapter, setOpenChapter] = useState<number | null>(0);

  useEffect(() => {
    const count = Number(watchedDays);
    if (!Number.isInteger(count) || count < 1 || count > 30) {
      if (watchedDays === "" && form.getValues("itinerary").length > 0) {
        replaceItinerary([]);
      }
      return;
    }
    const currentDuration = form.getValues("duration").trim();
    const isAutoDuration =
      currentDuration === "" ||
      /^\d+\s+Days?\s*(\/\s*\d+\s+Nights?)?$/i.test(currentDuration);
    if (isAutoDuration) {
      const nextDuration =
        count === 1 ? "1 Day" : `${count} Days / ${count - 1} Nights`;
      form.setValue("duration", nextDuration, { shouldValidate: false });
    }

    const current = form.getValues("itinerary");
    if (current.length === count) return;

    const next = Array.from({ length: count }, (_, idx) => {
      const existing = current[idx];
      return {
        day: existing?.day || `Day ${idx + 1}`,
        title: existing?.title || "",
        description: existing?.description || "",
        image: existing?.image || "",
      };
    });
    replaceItinerary(next);
  }, [watchedDays, form, replaceItinerary]);

  useEffect(() => {
    if (isEditing) return;
    const controller = new AbortController();
    const rawBase = (
      process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"
    ).replace(/\/+$/, "");
    const authBase = rawBase.replace(
      new RegExp(`${TEMPLATE_CONFIG.apiPrefix}$`),
      "",
    );
    apiClient
      .get<{ user?: { currency?: string } }>(`${authBase}/auth/profile`, {
        signal: controller.signal,
      })
      .then((res) => {
        if (controller.signal.aborted) return;
        const cur = res.data?.user?.currency;
        if (cur) {
          setDefaultCurrency(cur);
          if (!form.formState.dirtyFields.currency) {
            form.setValue("currency", cur);
          }
        }
      })
      .catch(() => {});
    return () => controller.abort();
  }, [isEditing, form]);

  const onSubmit = async (values: PackageFormValues) => {
    try {
      setIsUploading(true);
      const coverUrl = await uploadPendingImage(pendingCoverFile, values.image);
      const itineraryWithImages = await Promise.all(
        values.itinerary.map(async (chapter, index) => ({
          ...chapter,
          image: await uploadPendingImage(
            pendingChapterFiles[index],
            chapter.image,
          ),
        })),
      );

      const payload = {
        title: values.title,
        destinationId: values.destinationId,
        tripType: (values.tripType || "") as
          | "Domestic"
          | "International"
          | "",
        duration: values.duration,
        days: Number(values.days),
        currency: values.currency,
        priceUnit: values.priceUnit || "per person",
        price: Number(values.price),
        originalPrice:
          values.originalPrice === "" ? null : Number(values.originalPrice),
        category: values.category,
        pace: values.pace,
        hotelTier: values.hotelTier,
        season: values.season,
        groupSize: values.groupSize,
        badge: values.badge,
        featured: values.featured,
        isSeasonalDeal: values.isSeasonalDeal,
        image: coverUrl,
        summary: values.summary,
        highlights: splitLines(values.highlightsText),
        inclusions: splitLines(values.inclusionsText),
        exclusions: splitLines(values.exclusionsText),
        itinerary: itineraryWithImages,
      };

      if (isEditing && initialPackage?._id) {
        await update.mutateAsync({ id: initialPackage._id, payload });
        toast.success("Package updated.");
      } else {
        await create.mutateAsync(payload);
        toast.success("Package created.");
      }
      router.push("/admin/packages");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Operation failed.");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="flex flex-col gap-4 w-full">
      <Toolbar>
        <ToolbarHeading>
          <ToolbarTitle>
            {isEditing ? "Edit Travel Package" : "Add Travel Package"}
          </ToolbarTitle>
          <Breadcrumb />
        </ToolbarHeading>
        <ToolbarActions>
          <Button type="button" variant="outline" asChild>
            <Link href="/admin/packages">Cancel</Link>
          </Button>
          <Button
            type="submit"
            disabled={isUploading || create.isPending || update.isPending}
            onClick={() => form.handleSubmit(onSubmit)()}
          >
            {isEditing ? "Save Changes" : "Create Package"}
          </Button>
        </ToolbarActions>
      </Toolbar>

      <Form {...form}>
        <form
          noValidate
          onSubmit={form.handleSubmit(onSubmit)}
          className="flex flex-col gap-4"
        >
          <Card>
            <CardContent className="p-6 space-y-6">
              <div className="space-y-5">
                <div>
                  <h3 className="text-base font-semibold text-foreground">Overview</h3>
                  <p className="text-xs text-muted-foreground">
                    Package title, linked destination, route summary, and cover image.
                  </p>
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-6 items-start">
                  <FormField
                    control={form.control}
                    name="image"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <ImageUpload
                            value={field.value}
                            onChange={field.onChange}
                            file={pendingCoverFile}
                            onFileSelect={setPendingCoverFile}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="space-y-3.5">
                    <FormField
                      control={form.control}
                      name="title"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel isRequired>
                            Package Title
                          </FormLabel>
                          <FormControl>
                            <Input placeholder="e.g. Amalfi Coast & Capri Odyssey" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                      <FormField
                        control={form.control}
                        name="destinationId"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel isRequired>
                              Destination
                            </FormLabel>
                            <FormControl>
                              <DestinationPicker
                                value={field.value}
                                onChange={field.onChange}
                                destinations={destinations}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="tripType"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Trip Type</FormLabel>
                            <Select
                              value={field.value || "none"}
                              onValueChange={(val) =>
                                field.onChange(val === "none" ? "" : val)
                              }
                            >
                              <FormControl>
                                <SelectTrigger className="w-full">
                                  <SelectValue placeholder="Select type" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="none">Not specified</SelectItem>
                                <SelectItem value="Domestic">Domestic</SelectItem>
                                <SelectItem value="International">International</SelectItem>
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                      <FormField
                        control={form.control}
                        name="days"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel isRequired>
                              Days
                            </FormLabel>
                            <FormControl>
                              <Input type="number" min={1} placeholder="e.g. 6" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="duration"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel isRequired>
                              Duration
                            </FormLabel>
                            <FormControl>
                              <Input placeholder="e.g. 6 Days / 5 Nights" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    <FormField
                      control={form.control}
                      name="summary"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel isRequired>
                            Summary
                          </FormLabel>
                          <FormControl>
                            <Input placeholder="Short trip overview" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>
              </div>

              <div className="border-t border-border/60 pt-6 space-y-5">
                <div>
                  <h3 className="text-base font-semibold text-foreground">Trip Details</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <FormField
                    control={form.control}
                    name="category"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Category</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g. Coastal, Alpine" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="pace"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel isRequired>Pace</FormLabel>
                        <Select value={field.value} onValueChange={field.onChange}>
                          <FormControl>
                            <SelectTrigger className="w-full">
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="Relaxed">Relaxed</SelectItem>
                            <SelectItem value="Balanced">Balanced</SelectItem>
                            <SelectItem value="Active">Active</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="season"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Best Season</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g. May – October" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="groupSize"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Group Size</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g. 2–8 Guests" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <FormField
                  control={form.control}
                  name="hotelTier"
                  render={({ field }) => {
                    const TIER_PRESETS = [
                      "4★ Boutique",
                      "5★ Luxury",
                      "5★ Heritage",
                      "Private Villa",
                      "Boutique Resort",
                    ];
                    return (
                      <FormItem>
                        <FormLabel>Accommodation</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="e.g. 5★ Heritage Hotels"
                            {...field}
                          />
                        </FormControl>
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {TIER_PRESETS.map((tier) => (
                            <button
                              key={tier}
                              type="button"
                              onClick={() =>
                                field.onChange(field.value === tier ? "" : tier)
                              }
                              className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition-colors ${
                                field.value === tier
                                  ? "border-primary bg-primary/10 text-primary"
                                  : "border-border bg-muted/40 text-muted-foreground hover:text-foreground"
                              }`}
                            >
                              {tier}
                            </button>
                          ))}
                        </div>
                        <FormMessage />
                      </FormItem>
                    );
                  }}
                />
              </div>

              <div className="border-t border-border/60 pt-6 space-y-5">
                <div>
                  <h3 className="text-base font-semibold text-foreground">Route Chapters / Day Itinerary</h3>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Automatically synced with Days ({itineraryFields.length}{" "}
                    {itineraryFields.length === 1 ? "day" : "days"})
                  </p>
                </div>
                {itineraryFields.length === 0 ? (
                  <p className="text-sm text-muted-foreground py-2">
                    Enter the number of Days above to configure daily itinerary chapters.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {itineraryFields.map((chapter, index) => {
                      const isOpen = openChapter === index;
                      return (
                      <div
                        key={chapter.id}
                        className="rounded-lg border border-border/60 p-4"
                      >
                        <button
                          type="button"
                          onClick={() => setOpenChapter(isOpen ? null : index)}
                          className="flex w-full items-center justify-between gap-2 text-left"
                        >
                          <span className="text-xs font-mono uppercase text-muted-foreground">
                            Chapter {index + 1}
                            {chapter.title ? ` â€” ${chapter.title}` : ""}
                          </span>
                          <ChevronDown
                            className={`h-4 w-4 text-muted-foreground transition-transform ${
                              isOpen ? "rotate-180" : ""
                            }`}
                          />
                        </button>
                        {isOpen && (
                        <div className="mt-3 grid grid-cols-1 sm:grid-cols-[192px_1fr] gap-4 items-start">
                          <FormField
                            control={form.control}
                            name={`itinerary.${index}.image`}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel className="text-xs">
                                  Chapter Photo (Optional)
                                </FormLabel>
                                <FormControl>
                                  <ImageUpload
                                    value={field.value}
                                    onChange={field.onChange}
                                    file={pendingChapterFiles[index] ?? null}
                                    onFileSelect={(file) =>
                                      setPendingChapterFiles((prev) => ({
                                        ...prev,
                                        [index]: file,
                                      }))
                                    }
                                    className="w-48"
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <div className="space-y-3">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <FormField
                            control={form.control}
                            name={`itinerary.${index}.day`}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel className="text-xs" isRequired>
                                  Day
                                </FormLabel>
                                <FormControl>
                                  <Input placeholder="Day 01" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={form.control}
                            name={`itinerary.${index}.title`}
                            render={({ field }) => (
                              <FormItem >
                                <FormLabel className="text-xs" isRequired>
                                  Title
                                </FormLabel>
                                <FormControl>
                                  <Input placeholder="Arrival in Positano" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                        <FormField
                          control={form.control}
                          name={`itinerary.${index}.description`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-xs" isRequired>
                                Description
                              </FormLabel>
                              <FormControl>
                                <Textarea
                                  rows={2}
                                  placeholder="Private coastal transfer and check-in..."
                                  {...field}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                          </div>
                        </div>
                        )}
                      </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="border-t border-border/60 pt-6 space-y-5">
                <div>
                  <h3 className="text-base font-semibold text-foreground">Highlights, Inclusions &amp; Exclusions</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <FormField
                    control={form.control}
                    name="highlightsText"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Highlights</FormLabel>
                        <FormControl>
                          <StringListInput
                            value={field.value}
                            onChange={field.onChange}
                            placeholder="e.g. Private boat charter"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="inclusionsText"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Included</FormLabel>
                        <FormControl>
                          <StringListInput
                            value={field.value}
                            onChange={field.onChange}
                            placeholder="e.g. Boutique stays"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="exclusionsText"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Excluded</FormLabel>
                        <FormControl>
                          <StringListInput
                            value={field.value}
                            onChange={field.onChange}
                            placeholder="e.g. International flights"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              <div className="border-t border-border/60 pt-6 space-y-5">
                <div>
                  <h3 className="text-base font-semibold text-foreground">Pricing &amp; Merchandising</h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <FormField
                    control={form.control}
                    name="currency"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel isRequired>
                          Currency
                        </FormLabel>
                        <Select value={field.value} onValueChange={field.onChange}>
                          <FormControl>
                            <SelectTrigger className="w-full">
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {SUPPORTED_CURRENCIES.map((c) => (
                              <SelectItem key={c.code} value={c.code}>
                                {c.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="price"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel isRequired>
                          Price
                        </FormLabel>
                        <FormControl>
                          <Input type="number" min={0} {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="priceUnit"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Price Per</FormLabel>
                        <Select value={field.value} onValueChange={field.onChange}>
                          <FormControl>
                            <SelectTrigger className="w-full">
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="per person">Per Person</SelectItem>
                            <SelectItem value="per couple">Per Couple</SelectItem>
                            <SelectItem value="per group">Per Group</SelectItem>
                            <SelectItem value="total package">Total Package</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="featured"
                    render={({ field }) => (
                      <FormItem className="flex items-center justify-between rounded-lg border border-border p-3">
                        <div className="space-y-0.5">
                          <FormLabel className="text-sm font-medium">
                            Feature on Home Page
                          </FormLabel>
                          <p className="text-xs text-muted-foreground">
                            Prioritize in Featured Journeys
                          </p>
                        </div>
                        <FormControl>
                          <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="isSeasonalDeal"
                    render={({ field }) => (
                      <FormItem className="flex items-center justify-between rounded-lg border border-border p-3">
                        <div className="space-y-0.5">
                          <FormLabel className="text-sm font-medium">
                            Seasonal Deal
                          </FormLabel>
                          <p className="text-xs text-muted-foreground">
                            Show in Seasonal Deals &amp; Early-Bird Offers
                          </p>
                        </div>
                        <FormControl>
                          <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </div>
                {watchedSeasonalDeal && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="originalPrice"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Original Price</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              min={0}
                              placeholder="For seasonal deals"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="badge"
                      render={({ field }) => {
                        const PRESET_BADGES = [
                          "Early Bird",
                          "Best Seller",
                          "Limited Spots",
                          "New Route",
                          "Seasonal Pick",
                        ];
                        return (
                          <FormItem>
                            <FormLabel>Card Badge</FormLabel>
                            <FormControl>
                              <Input
                                placeholder="e.g. Early Bird, Best Seller"
                                {...field}
                              />
                            </FormControl>
                            <div className="flex flex-wrap gap-1.5 pt-1">
                              {PRESET_BADGES.map((b) => (
                                <button
                                  key={b}
                                  type="button"
                                  onClick={() =>
                                    field.onChange(field.value === b ? "" : b)
                                  }
                                  className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition-colors ${
                                    field.value === b
                                      ? "border-primary bg-primary/10 text-primary"
                                      : "border-border bg-muted/40 text-muted-foreground hover:text-foreground"
                                  }`}
                                >
                                  {b}
                                </button>
                              ))}
                            </div>
                            <FormMessage />
                          </FormItem>
                        );
                      }}
                    />
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-3 border-t border-border/60 pt-4">
                <Button type="button" variant="outline" asChild>
                  <Link href="/admin/packages">Cancel</Link>
                </Button>
                <Button
                  type="submit"
                  disabled={isUploading || create.isPending || update.isPending}
                >
                  {isEditing ? "Save Changes" : "Create Package"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </form>
      </Form>
    </div>
  );
}
