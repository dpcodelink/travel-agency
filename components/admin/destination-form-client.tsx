"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import * as z from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { useDestinationAdminMutations } from "@/hooks/useTravelQueries";
import type { AdminDestinationItem } from "@/lib/travelApi";
import { ImageUpload, uploadPendingImage } from "@/components/common/ImageUpload";
import { CountrySelect } from "@/components/common/CountrySelect";
import { Breadcrumb } from "@/components/common/breadcrumb";
import {
  Toolbar,
  ToolbarHeading,
  ToolbarTitle,
} from "@/components/common/toolbar";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

const destinationSchema = z.object({
  name: z.string().trim().min(1, "Destination name is required"),
  region: z.string().trim(),
  country: z.string().trim(),
  bestTime: z.string().trim().min(1, "Best time is required"),
  image: z.string().trim(),
  tagline: z.string().trim().min(1, "Tagline is required"),
  featured: z.boolean(),
});

type DestinationFormValues = z.infer<typeof destinationSchema>;

function toInitialValues(
  d?: AdminDestinationItem | null,
): DestinationFormValues {
  if (!d) {
    return {
      name: "",
      region: "",
      country: "",
      bestTime: "May – October",
      image: "",
      tagline: "",
      featured: false,
    };
  }
  return {
    name: d.name,
    region: d.region,
    country: d.country || "",
    bestTime: d.bestTime,
    image: d.image || "",
    tagline: d.tagline,
    featured: Boolean(d.featured),
  };
}

export function DestinationFormClient({
  initialDestination,
}: {
  initialDestination?: AdminDestinationItem | null;
}) {
  const router = useRouter();
  const isEditing = Boolean(initialDestination?._id);
  const { create, update } = useDestinationAdminMutations();
  const [pendingImageFile, setPendingImageFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const form = useForm<DestinationFormValues>({
    resolver: zodResolver(destinationSchema),
    defaultValues: toInitialValues(initialDestination),
  });

  const onSubmit = async (values: DestinationFormValues) => {
    try {
      setIsUploading(true);
      const imageUrl = await uploadPendingImage(pendingImageFile, values.image);
      const payload = {
        ...values,
        image: imageUrl,
      };
      if (isEditing && initialDestination?._id) {
        await update.mutateAsync({ id: initialDestination._id, payload });
        toast.success("Destination updated.");
      } else {
        await create.mutateAsync(payload);
        toast.success("Destination created.");
      }
      router.push("/admin/destinations");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Operation failed.");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="flex flex-col gap-4 w-full">
      <Form {...form}>
        <form
          noValidate
          onSubmit={form.handleSubmit(onSubmit)}
          className="flex flex-col gap-4"
        >
          <Toolbar>
            <ToolbarHeading>
              <ToolbarTitle>
                {isEditing ? "Edit Destination" : "Add Destination"}
              </ToolbarTitle>
              <Breadcrumb />
            </ToolbarHeading>
          </Toolbar>

          <Card>
            <CardContent className="p-6 space-y-6">
              <div className="space-y-5">
                <div>
                  <h3 className="text-base font-semibold text-foreground">Destination Details</h3>
                  <p className="text-xs text-muted-foreground">
                    Name, location, and best season. Package count is computed automatically.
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
                            file={pendingImageFile}
                            onFileSelect={setPendingImageFile}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="space-y-3.5">
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel isRequired>
                            Destination Name
                          </FormLabel>
                          <FormControl>
                            <Input placeholder="e.g. Amalfi & Dolomites, Italy" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                      <FormField
                        control={form.control}
                        name="country"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Country</FormLabel>
                            <FormControl>
                              <CountrySelect
                                value={field.value}
                                onChange={field.onChange}
                                placeholder="Select country"
                              />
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
                            <FormLabel>Region</FormLabel>
                            <FormControl>
                              <Input placeholder="e.g. Goa, Kerala, Tuscany" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                      <FormField
                        control={form.control}
                        name="bestTime"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel isRequired>
                              Best Time
                            </FormLabel>
                            <FormControl>
                              <Input placeholder="e.g. May – October" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="tagline"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel isRequired>
                              Tagline
                            </FormLabel>
                            <FormControl>
                              <Input placeholder="Short editorial description" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-border/60 pt-5">
                <FormField
                  control={form.control}
                  name="featured"
                  render={({ field }) => (
                    <FormItem className="flex items-center justify-between gap-4 rounded-lg border border-border px-3.5 py-2.5 sm:min-w-[300px]">
                      <div className="space-y-0.5">
                        <FormLabel className="text-sm font-medium">
                          Feature on Home Page
                        </FormLabel>
                        <p className="text-xs text-muted-foreground">
                          Show in Popular Destinations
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
                <div className="flex items-center justify-end gap-3">
                  <Button type="button" variant="outline" asChild>
                    <Link href="/admin/destinations">Cancel</Link>
                  </Button>
                  <Button
                    type="submit"
                    disabled={isUploading || create.isPending || update.isPending}
                  >
                    {isEditing ? "Save Changes" : "Create Destination"}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </form>
      </Form>
    </div>
  );
}
