"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import * as z from "zod";
import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Plus, Trash2 } from "lucide-react";
import apiClient from "@/lib/apiClient";
import { TEMPLATE_CONFIG } from "@/config/template.config";
import { SUPPORTED_CURRENCIES } from "@/lib/currency";
import { usePackageAdminMutations } from "@/hooks/useTravelQueries";
import type { AdminPackageItem } from "@/lib/travelApi";
import { ImageUpload } from "@/components/common/ImageUpload";
import { Breadcrumb } from "@/components/common/breadcrumb";
import { Toolbar, ToolbarHeading, ToolbarTitle } from "@/components/common/toolbar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
  country: z.string().trim().min(1, "Country is required"),
  region: z.string().trim().min(1, "Region is required"),
  duration: z.string().trim().min(1, "Duration is required"),
  days: z
    .string()
    .trim()
    .min(1, "Days is required")
    .refine(
      (v) => Number.isInteger(Number(v)) && Number(v) >= 1,
      "Days must be a whole number of at least 1",
    ),
  currency: z.string().trim().min(1, "Currency is required"),
  price: z
    .string()
    .trim()
    .min(1, "Price is required")
    .refine(
      (v) => !Number.isNaN(Number(v)) && Number(v) >= 0,
      "Price must be a valid non-negative number",
    ),
  originalPrice: z
    .string()
    .trim()
    .refine(
      (v) => v === "" || (!Number.isNaN(Number(v)) && Number(v) >= 0),
      "Original price must be a valid non-negative number",
    ),
  category: z.string().trim(),
  pace: z.enum(["Relaxed", "Balanced", "Active"]),
  hotelTier: z.string().trim(),
  season: z.string().trim(),
  groupSize: z.string().trim(),
  badge: z.string().trim(),
  rating: z.string().trim(),
  reviewsCount: z
    .string()
    .trim()
    .refine(
      (v) => v === "" || (Number.isInteger(Number(v)) && Number(v) >= 0),
      "Reviews count must be a whole non-negative number",
    ),
  featured: z.boolean(),
  image: z.string().trim(),
  summary: z.string().trim().min(1, "Summary is required"),
  highlightsText: z.string(),
  inclusionsText: z.string(),
  exclusionsText: z.string(),
  itinerary: z.array(itineraryDaySchema),
});

type PackageFormValues = z.infer<typeof packageSchema>;

function splitLines(text: string): string[] {
  return text
    .split("\n")
    .map((line) => line.replace(/^[-•]\s*/, "").trim())
    .filter(Boolean);
}

function toInitialValues(
  pkg: AdminPackageItem | null | undefined,
  defaultCurrency: string,
): PackageFormValues {
  if (!pkg) {
    return {
      title: "",
      region: "Europe",
      country: "",
      duration: "6 Days / 5 Nights",
      days: "6",
      price: "2450",
      originalPrice: "",
      currency: defaultCurrency,
      category: "Coastal",
      pace: "Balanced",
      hotelTier: "4★ Boutique",
      season: "May – October",
      groupSize: "2–8 Guests",
      badge: "",
      rating: "4.9",
      reviewsCount: "0",
      featured: false,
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
    region: pkg.region,
    country: pkg.country,
    duration: pkg.duration,
    days: String(pkg.days),
    price: String(pkg.price),
    originalPrice:
      typeof pkg.originalPrice === "number" ? String(pkg.originalPrice) : "",
    currency: pkg.currency || defaultCurrency,
    category: pkg.category || "Coastal",
    pace: pkg.pace,
    hotelTier: pkg.hotelTier || "4★ Boutique",
    season: pkg.season || "Year-Round",
    groupSize: pkg.groupSize || "2–8 Guests",
    badge: pkg.badge || "",
    rating: pkg.rating || "4.9",
    reviewsCount:
      typeof pkg.reviewsCount === "number" ? String(pkg.reviewsCount) : "0",
    featured: Boolean(pkg.featured),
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
  const [defaultCurrency, setDefaultCurrency] = useState("USD");

  const form = useForm<PackageFormValues>({
    resolver: zodResolver(packageSchema),
    defaultValues: toInitialValues(initialPackage, defaultCurrency),
  });

  const {
    fields: itineraryFields,
    append: appendItinerary,
    remove: removeItinerary,
  } = useFieldArray({
    control: form.control,
    name: "itinerary",
  });

  useEffect(() => {
    if (isEditing) return;
    const rawBase = (
      process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"
    ).replace(/\/+$/, "");
    const authBase = rawBase.replace(
      new RegExp(`${TEMPLATE_CONFIG.apiPrefix}$`),
      "",
    );
    apiClient
      .get<{ user?: { currency?: string } }>(`${authBase}/auth/profile`)
      .then((res) => {
        const cur = res.data?.user?.currency;
        if (cur) {
          setDefaultCurrency(cur);
          form.setValue("currency", cur);
        }
      })
      .catch(() => {});
  }, [isEditing, form]);

  const onSubmit = async (values: PackageFormValues) => {
    const payload = {
      title: values.title,
      country: values.country,
      region: values.region,
      duration: values.duration,
      days: Number(values.days),
      currency: values.currency,
      price: Number(values.price),
      originalPrice:
        values.originalPrice === "" ? null : Number(values.originalPrice),
      category: values.category,
      pace: values.pace,
      hotelTier: values.hotelTier,
      season: values.season,
      groupSize: values.groupSize,
      badge: values.badge,
      rating: values.rating || "4.9",
      reviewsCount: Number(values.reviewsCount || 0),
      featured: values.featured,
      image: values.image,
      summary: values.summary,
      highlights: splitLines(values.highlightsText),
      inclusions: splitLines(values.inclusionsText),
      exclusions: splitLines(values.exclusionsText),
      itinerary: values.itinerary,
    };

    try {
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
      </Toolbar>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
            <div className="xl:col-span-8 flex flex-col gap-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Basic Information</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col gap-4">
                  <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          Package Title <span className="text-destructive">*</span>
                        </FormLabel>
                        <FormControl>
                          <Input placeholder="e.g. Amalfi Coast & Capri Odyssey" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="country"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            Country <span className="text-destructive">*</span>
                          </FormLabel>
                          <FormControl>
                            <Input placeholder="e.g. Italy" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="region"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            Region <span className="text-destructive">*</span>
                          </FormLabel>
                          <Select value={field.value} onValueChange={field.onChange}>
                            <FormControl>
                              <SelectTrigger className="w-full">
                                <SelectValue />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="Europe">Europe</SelectItem>
                              <SelectItem value="Asia">Asia</SelectItem>
                              <SelectItem value="Americas">Americas</SelectItem>
                              <SelectItem value="Africa">Africa</SelectItem>
                              <SelectItem value="Oceania">Oceania</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="duration"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            Duration <span className="text-destructive">*</span>
                          </FormLabel>
                          <FormControl>
                            <Input placeholder="e.g. 6 Days / 5 Nights" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="days"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            Days <span className="text-destructive">*</span>
                          </FormLabel>
                          <FormControl>
                            <Input type="number" min={1} {...field} />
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
                        <FormLabel>
                          Summary <span className="text-destructive">*</span>
                        </FormLabel>
                        <FormControl>
                          <Textarea rows={2} {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0">
                  <div>
                    <CardTitle className="text-base">
                      Route Chapters / Day Itinerary
                    </CardTitle>
                    <p className="text-xs text-muted-foreground mt-1">
                      Displayed sequentially on the public package detail page
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      appendItinerary({
                        day: `Day ${itineraryFields.length + 1}`,
                        title: "",
                        description: "",
                        image: "",
                      })
                    }
                  >
                    <Plus className="w-3.5 h-3.5 mr-1" />
                    Add Day
                  </Button>
                </CardHeader>
                <CardContent className="space-y-4">
                  {itineraryFields.length === 0 ? (
                    <p className="text-sm text-muted-foreground py-2">
                      No itinerary chapters added yet. Click &quot;Add Day&quot; to build the route.
                    </p>
                  ) : (
                    itineraryFields.map((chapter, index) => (
                      <div
                        key={chapter.id}
                        className="space-y-3 rounded-lg border border-border bg-muted/20 p-4"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-mono uppercase text-muted-foreground">
                            Chapter {index + 1}
                          </span>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-red-600 hover:text-red-700"
                            onClick={() => removeItinerary(index)}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span className="sr-only">Remove chapter</span>
                          </Button>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <FormField
                            control={form.control}
                            name={`itinerary.${index}.day`}
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel className="text-xs">Day</FormLabel>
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
                              <FormItem className="sm:col-span-2">
                                <FormLabel className="text-xs">Title</FormLabel>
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
                              <FormLabel className="text-xs">Description</FormLabel>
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
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    ))
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base">
                    Highlights, Inclusions &amp; Exclusions
                  </CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <FormField
                    control={form.control}
                    name="highlightsText"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Highlights (one per line)</FormLabel>
                        <FormControl>
                          <Textarea
                            rows={3}
                            placeholder={"Private boat charter\nSunset tasting"}
                            {...field}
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
                        <FormLabel>Included (one per line)</FormLabel>
                        <FormControl>
                          <Textarea
                            rows={3}
                            placeholder={"Boutique stays\nDaily breakfast\nTransfers"}
                            {...field}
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
                        <FormLabel>Excluded (one per line)</FormLabel>
                        <FormControl>
                          <Textarea
                            rows={3}
                            placeholder={"International flights\nTravel insurance"}
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>
            </div>

            <div className="xl:col-span-4 flex flex-col gap-4">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Cover Image</CardTitle>
                </CardHeader>
                <CardContent>
                  <FormField
                    control={form.control}
                    name="image"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <ImageUpload
                            value={field.value}
                            onChange={field.onChange}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Pricing &amp; Merchandising</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <FormField
                      control={form.control}
                      name="currency"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            Currency <span className="text-destructive">*</span>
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
                          <FormLabel>
                            Price <span className="text-destructive">*</span>
                          </FormLabel>
                          <FormControl>
                            <Input type="number" min={0} {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <FormField
                    control={form.control}
                    name="originalPrice"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Original Price (Optional)</FormLabel>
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
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Card Badge</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g. Early Bird, Featured" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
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
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Trip Specifications</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <FormField
                    control={form.control}
                    name="category"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Category</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g. Coastal, Alpine, Cultural" {...field} />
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
                        <FormLabel>
                          Pace <span className="text-destructive">*</span>
                        </FormLabel>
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
                    name="hotelTier"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Accommodation Tier</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g. 5★ Heritage Hotels" {...field} />
                        </FormControl>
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
                  <div className="grid grid-cols-2 gap-3">
                    <FormField
                      control={form.control}
                      name="rating"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Rating</FormLabel>
                          <FormControl>
                            <Input placeholder="4.9" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="reviewsCount"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Reviews</FormLabel>
                          <FormControl>
                            <Input type="number" min={0} placeholder="0" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-border pt-4">
            <Button type="button" variant="outline" asChild>
              <Link href="/admin/packages">Cancel</Link>
            </Button>
            <Button
              type="submit"
              disabled={create.isPending || update.isPending}
            >
              {isEditing ? "Save Changes" : "Create Package"}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
