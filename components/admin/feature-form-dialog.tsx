"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { toast } from "sonner";
import { useFeatureAdminMutations } from "@/hooks/useTravelQueries";
import type { FeatureItem } from "@/lib/travelApi";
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

const featureSchema = z.object({
  number: z.string().trim().min(1, "Number/label is required"),
  title: z.string().trim().min(1, "Title is required"),
  description: z.string().trim().min(1, "Description is required"),
  accent: z.boolean(),
  icon: z.string().trim(),
  order: z
    .string()
    .trim()
    .refine(
      (v) => v === "" || (Number.isInteger(Number(v)) && Number(v) >= 0),
      "Please enter a whole number (0 or more).",
    ),
});

type FeatureFormValues = z.infer<typeof featureSchema>;

function toFormValues(feature?: FeatureItem | null): FeatureFormValues {
  return {
    number: feature?.number || "",
    title: feature?.title || "",
    description: feature?.description || "",
    accent: Boolean(feature?.accent),
    icon: feature?.icon || "",
    order: feature?.order != null ? String(feature.order) : "0",
  };
}

export function FeatureFormDialog({
  open,
  onOpenChange,
  feature,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  feature?: FeatureItem | null;
}) {
  const isEditing = Boolean(feature?._id);
  const { create, update } = useFeatureAdminMutations();

  const form = useForm<FeatureFormValues>({
    resolver: zodResolver(featureSchema),
    defaultValues: toFormValues(),
  });

  useEffect(() => {
    if (open) {
      form.reset(toFormValues(feature));
    }
  }, [open, feature, form]);

  const onSubmit = async (values: FeatureFormValues) => {
    try {
      const payload = {
        number: values.number,
        title: values.title,
        description: values.description,
        accent: values.accent,
        icon: values.icon,
        order: values.order === "" ? 0 : Number(values.order),
      };
      if (isEditing && feature?._id) {
        await update.mutateAsync({ id: feature._id, payload });
        toast.success("Feature updated.");
      } else {
        await create.mutateAsync(payload);
        toast.success("Feature created.");
      }
      onOpenChange(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Operation failed.");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{isEditing ? "Edit Feature" : "Add Feature"}</DialogTitle>
          <DialogDescription>
            Add a highlight shown in the &quot;Why Choose Us&quot; section.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form
            noValidate
            onSubmit={form.handleSubmit(onSubmit)}
            className="flex flex-col gap-4"
          >
            <div className="grid grid-cols-1 md:grid-cols-[140px_1fr] gap-3.5">
              <FormField
                control={form.control}
                name="number"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel isRequired>Number</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. 01" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel isRequired>Title</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. Handpicked Stays" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel isRequired>Description</FormLabel>
                  <FormControl>
                    <Textarea
                      rows={3}
                      placeholder="Short description of this feature..."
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
                name="icon"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Icon</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g. Star, Shield, Compass" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="order"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Display Order</FormLabel>
                    <FormControl>
                      <Input type="number" min={0} placeholder="0" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="accent"
              render={({ field }) => (
                <FormItem className="flex items-center gap-3 space-y-0">
                  <FormControl>
                    <Switch checked={field.value} onCheckedChange={field.onChange} />
                  </FormControl>
                  <FormLabel className="text-sm font-medium cursor-pointer">
                    Accent Color
                  </FormLabel>
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={create.isPending || update.isPending}
              >
                {isEditing ? "Save Changes" : "Create Feature"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
