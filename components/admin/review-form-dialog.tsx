"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { toast } from "sonner";
import { useReviewAdminMutations } from "@/hooks/useTravelQueries";
import type { ReviewItem } from "@/lib/travelApi";
import {
  ImageUpload,
  uploadPendingImage,
} from "@/components/common/ImageUpload";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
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

const reviewSchema = z.object({
  name: z.string().trim().min(1, "Reviewer name is required"),
  rating: z
    .string()
    .trim()
    .min(1, "Rating is required")
    .refine(
      (v) => !Number.isNaN(Number(v)) && Number(v) >= 0 && Number(v) <= 5,
      "Please enter a rating between 0 and 5.",
    ),
  tag: z.string().trim(),
  quote: z.string().trim().min(1, "Quote is required"),
  location: z.string().trim(),
  image: z.string().trim(),
  featured: z.boolean(),
});

type ReviewFormValues = z.infer<typeof reviewSchema>;

function toFormValues(review?: ReviewItem | null): ReviewFormValues {
  return {
    name: review?.name || "",
    rating: review?.rating || "5.0",
    tag: review?.tag || "",
    quote: review?.quote || "",
    location: review?.location || "",
    image: review?.image || "",
    featured: Boolean(review?.featured),
  };
}

export function ReviewFormDialog({
  open,
  onOpenChange,
  review,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  review?: ReviewItem | null;
}) {
  const isEditing = Boolean(review?._id);
  const { create, update } = useReviewAdminMutations();
  const [pendingImageFile, setPendingImageFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const form = useForm<ReviewFormValues>({
    resolver: zodResolver(reviewSchema),
    defaultValues: toFormValues(),
  });

  useEffect(() => {
    if (open) {
      form.reset(toFormValues(review));
    }
  }, [open, review, form]);

  const handleOpenChange = (value: boolean) => {
    if (!value) setPendingImageFile(null);
    onOpenChange(value);
  };

  const onSubmit = async (values: ReviewFormValues) => {
    try {
      setIsUploading(true);
      const imageUrl = await uploadPendingImage(pendingImageFile, values.image);
      const payload = {
        name: values.name,
        rating: values.rating,
        tag: values.tag,
        quote: values.quote,
        location: values.location,
        image: imageUrl,
        featured: values.featured,
      };
      if (isEditing && review?._id) {
        await update.mutateAsync({ id: review._id, payload });
        toast.success("Review updated.");
      } else {
        await create.mutateAsync(payload);
        toast.success("Review created.");
      }
      handleOpenChange(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Operation failed.");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit Review" : "Add Review"}</DialogTitle>
          <DialogDescription>
            Add the traveler name, rating, and testimonial quote.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form
            noValidate
            onSubmit={form.handleSubmit(onSubmit)}
            className="flex flex-col gap-4"
          >
            <div className="grid grid-cols-1 md:grid-cols-[180px_1fr] gap-4 items-start">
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
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel isRequired>Reviewer Name</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g. Sarah Mitchell" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="rating"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel isRequired>Rating</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g. 4.9" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  <FormField
                    control={form.control}
                    name="tag"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Tag</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g. Honeymoon" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="location"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Location</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g. London, UK" {...field} />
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
                    <FormItem className="flex items-center gap-3 space-y-0">
                      <FormControl>
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                      <FormLabel className="text-sm font-medium cursor-pointer">
                        Featured Review
                      </FormLabel>
                    </FormItem>
                  )}
                />
              </div>
            </div>
            <FormField
              control={form.control}
              name="quote"
              render={({ field }) => (
                <FormItem>
                  <FormLabel isRequired>Quote</FormLabel>
                  <FormControl>
                    <Textarea
                      rows={4}
                      placeholder="The traveler's testimonial..."
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => handleOpenChange(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isUploading || create.isPending || update.isPending}
              >
                {isEditing ? "Save Changes" : "Publish Review"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
