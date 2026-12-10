"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import * as z from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { useGuideAdminMutations } from "@/hooks/useTravelQueries";
import type { AdminGuideItem } from "@/lib/travelApi";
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
    return {
      title: "",
      category: "Coastal",
      readTime: "5 min read",
      date: "May 2027",
      author: "Editorial Team",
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

export function GuideFormClient({
  initialGuide,
}: {
  initialGuide?: AdminGuideItem | null;
}) {
  const router = useRouter();
  const isEditing = Boolean(initialGuide?._id);
  const { create, update } = useGuideAdminMutations();

  const form = useForm<GuideFormValues>({
    resolver: zodResolver(guideSchema),
    defaultValues: toInitialValues(initialGuide),
  });

  const onSubmit = async (values: GuideFormValues) => {
    try {
      if (isEditing && initialGuide?._id) {
        await update.mutateAsync({ id: initialGuide._id, payload: values });
        toast.success("Guide updated.");
      } else {
        await create.mutateAsync(values);
        toast.success("Guide created.");
      }
      router.push("/admin/guides");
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
            {isEditing ? "Edit Travel Guide" : "Add Travel Guide"}
          </ToolbarTitle>
          <Breadcrumb />
        </ToolbarHeading>
      </Toolbar>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            <Card className="lg:col-span-8">
              <CardHeader>
                <CardTitle className="text-base">Article Content</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Title <span className="text-destructive">*</span>
                      </FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. Slow Travel Along the Amalfi Coast" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="excerpt"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Excerpt <span className="text-destructive">*</span>
                      </FormLabel>
                      <FormControl>
                        <Textarea rows={3} {...field} />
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
                        <Textarea
                          rows={5}
                          placeholder="Full travel guide notes, packing checklist, or editorial dispatch..."
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>

            <div className="lg:col-span-4 flex flex-col gap-4">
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
                  <CardTitle className="text-base">Metadata &amp; Visibility</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <FormField
                      control={form.control}
                      name="category"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Category</FormLabel>
                          <FormControl>
                            <Input placeholder="e.g. Coastal" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="readTime"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Read Time</FormLabel>
                          <FormControl>
                            <Input placeholder="e.g. 5 min read" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <FormField
                      control={form.control}
                      name="date"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Published Date</FormLabel>
                          <FormControl>
                            <Input placeholder="e.g. May 2027" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="author"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Author</FormLabel>
                          <FormControl>
                            <Input placeholder="Editorial Team" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <FormField
                    control={form.control}
                    name="featured"
                    render={({ field }) => (
                      <FormItem className="flex items-center justify-between rounded-lg border border-border p-3">
                        <div className="space-y-0.5">
                          <FormLabel className="text-sm font-medium">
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
                </CardContent>
              </Card>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-border pt-4">
            <Button type="button" variant="outline" asChild>
              <Link href="/admin/guides">Cancel</Link>
            </Button>
            <Button
              type="submit"
              disabled={create.isPending || update.isPending}
            >
              {isEditing ? "Save Changes" : "Create Guide"}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
