"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import * as z from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { useGuideAdminMutations } from "@/hooks/useTravelQueries";
import type { AdminGuideItem } from "@/lib/travelApi";
import {
  ImageUpload,
  uploadPendingImage,
} from "@/components/common/ImageUpload";
import TinyMceEditor from "@/components/common/TinyMceEditor";
import { Breadcrumb } from "@/components/common/breadcrumb";
import {
  Toolbar,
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

const guideSchema = z.object({
  title: z.string().trim().min(1, "Title is required"),
  category: z.string().trim(),
  readTime: z.string().trim(),
  date: z.string().trim(),
  author: z.string().trim(),
  image: z.string().trim(),
  excerpt: z.string().trim().min(1, "Excerpt is required"),
  content: z.string().trim(),
  featured: z.boolean(),
});

type GuideFormValues = z.infer<typeof guideSchema>;

function toInitialValues(g?: AdminGuideItem | null): GuideFormValues {
  if (!g) {
    const currentMonthYear = new Date().toLocaleDateString("en-US", {
      month: "short",
      year: "numeric",
    });
    return {
      title: "",
      category: "",
      readTime: "1 min read",
      date: currentMonthYear,
      author: "",
      image: "",
      excerpt: "",
      content: "",
      featured: false,
    };
  }
  return {
    title: g.title,
    category: g.category || "Coastal",
    readTime: g.readTime || "5 min read",
    date: g.date || "May 2027",
    author: g.author || "Editorial Team",
    image: g.image || "",
    excerpt: g.excerpt,
    content: g.content || "",
    featured: Boolean(g.featured),
  };
}

function estimateReadTime(content: string, excerpt: string): string {
  const plain = `${excerpt} ${content}`
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  const words = plain ? plain.split(" ").length : 0;
  const minutes = Math.max(1, Math.ceil(words / 200));
  return `${minutes} min read`;
}

export function GuideFormClient({
  initialGuide,
}: {
  initialGuide?: AdminGuideItem | null;
}) {
  const router = useRouter();
  const isEditing = Boolean(initialGuide?._id);
  const { create, update } = useGuideAdminMutations();
  const [pendingImageFile, setPendingImageFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const form = useForm<GuideFormValues>({
    resolver: zodResolver(guideSchema),
    defaultValues: toInitialValues(initialGuide),
  });

  const onSubmit = async (values: GuideFormValues) => {
    try {
      setIsUploading(true);
      const imageUrl = await uploadPendingImage(pendingImageFile, values.image);
      const payload = {
        ...values,
        readTime: estimateReadTime(values.content, values.excerpt),
        image: imageUrl,
      };
      if (isEditing && initialGuide?._id) {
        await update.mutateAsync({ id: initialGuide._id, payload });
        toast.success("Guide updated.");
      } else {
        await create.mutateAsync(payload);
        toast.success("Guide created.");
      }
      router.push("/admin/guides");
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
          className="flex flex-col gap-6 pb-8"
        >
          <Toolbar>
            <ToolbarHeading>
              <ToolbarTitle>
                {isEditing ? "Edit Travel Guide" : "Add Travel Guide"}
              </ToolbarTitle>
              <Breadcrumb />
            </ToolbarHeading>
          </Toolbar>

          <Card>
            <CardContent className="p-6 space-y-6">
              <div className="space-y-5">
                <div>
                  <h3 className="text-base font-semibold text-foreground">
                    Article Content
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Write the guide title, short excerpt, and full travel
                    dispatch.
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
                      name="title"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel isRequired>Title</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="e.g. Slow Travel Along the Amalfi Coast"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                      <FormField
                        control={form.control}
                        name="author"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Author</FormLabel>
                            <FormControl>
                              <Input placeholder="e.g. Editorial Team" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="date"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Published Date</FormLabel>
                            <FormControl>
                              <Input placeholder="e.g. Dec 2026" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                    <FormField
                      control={form.control}
                      name="category"
                      render={({ field }) => {
                        const CATEGORY_PRESETS = [
                          "Coastal",
                          "Alpine",
                          "Cultural",
                          "Packing",
                          "Visas & Entry",
                          "Rail & Routes",
                        ];
                        return (
                          <FormItem>
                            <FormLabel>Category</FormLabel>
                            <FormControl>
                              <Input placeholder="e.g. Coastal" {...field} />
                            </FormControl>
                            <div className="flex flex-wrap gap-1.5 pt-1">
                              {CATEGORY_PRESETS.map((cat) => (
                                <button
                                  key={cat}
                                  type="button"
                                  onClick={() =>
                                    field.onChange(field.value === cat ? "" : cat)
                                  }
                                  className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition-colors ${
                                    field.value === cat
                                      ? "border-primary bg-primary/10 text-primary"
                                      : "border-border bg-muted/40 text-muted-foreground hover:text-foreground"
                                  }`}
                                >
                                  {cat}
                                </button>
                              ))}
                            </div>
                            <FormMessage />
                          </FormItem>
                        );
                      }}
                    />
                    <FormField
                      control={form.control}
                      name="featured"
                      render={({ field }) => (
                        <FormItem className="flex items-center justify-between gap-4 rounded-lg border border-border px-3.5 py-2.5">
                          <div className="space-y-0.5">
                            <FormLabel className="text-sm font-medium cursor-pointer">
                              Featured Lead Guide
                            </FormLabel>
                            <p className="text-xs text-muted-foreground">
                              Highlight on Travel Guides page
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
                </div>
                <FormField
                  control={form.control}
                  name="excerpt"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel isRequired>Excerpt</FormLabel>
                      <FormControl>
                        <Textarea rows={2} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="content"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Article Content (Optional)</FormLabel>
                      <FormControl>
                        <TinyMceEditor
                          value={field.value}
                          onChange={field.onChange}
                          height={360}
                          placeholder="Write your travel guide, packing checklist, or editorial dispatch..."
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

         

              <div className="flex justify-end gap-3 ">
                <Button type="button" variant="outline" asChild>
                  <Link href="/admin/guides">Cancel</Link>
                </Button>
                <Button
                  type="submit"
                  disabled={isUploading || create.isPending || update.isPending}
                >
                  {isEditing ? "Save Changes" : "Publish Guide"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </form>
      </Form>
    </div>
  );
}
