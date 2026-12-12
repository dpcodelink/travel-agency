"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { toast } from "sonner";
import { useTeamAdminMutations } from "@/hooks/useTravelQueries";
import type { TeamItem } from "@/lib/travelApi";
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

const teamSchema = z.object({
  name: z.string().trim().min(1, "Name is required"),
  role: z.string().trim().min(1, "Role is required"),
  image: z.string().trim(),
  bio: z.string().trim(),
  linkedin: z.string().trim(),
  order: z
    .string()
    .trim()
    .refine(
      (v) => v === "" || (Number.isInteger(Number(v)) && Number(v) >= 0),
      "Please enter a whole number (0 or more).",
    ),
  featured: z.boolean(),
});

type TeamFormValues = z.infer<typeof teamSchema>;

function toFormValues(member?: TeamItem | null): TeamFormValues {
  return {
    name: member?.name || "",
    role: member?.role || "",
    image: member?.image || "",
    bio: member?.bio || "",
    linkedin: member?.linkedin || "",
    order: member?.order != null ? String(member.order) : "0",
    featured: Boolean(member?.featured),
  };
}

export function TeamFormDialog({
  open,
  onOpenChange,
  member,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  member?: TeamItem | null;
}) {
  const isEditing = Boolean(member?._id);
  const { create, update } = useTeamAdminMutations();
  const [pendingImageFile, setPendingImageFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const form = useForm<TeamFormValues>({
    resolver: zodResolver(teamSchema),
    defaultValues: toFormValues(),
  });

  useEffect(() => {
    if (open) {
      form.reset(toFormValues(member));
    }
  }, [open, member, form]);

  const handleOpenChange = (value: boolean) => {
    if (!value) setPendingImageFile(null);
    onOpenChange(value);
  };

  const onSubmit = async (values: TeamFormValues) => {
    try {
      setIsUploading(true);
      const imageUrl = await uploadPendingImage(pendingImageFile, values.image);
      const payload = {
        name: values.name,
        role: values.role,
        image: imageUrl,
        bio: values.bio,
        linkedin: values.linkedin,
        order: values.order === "" ? 0 : Number(values.order),
        featured: values.featured,
      };
      if (isEditing && member?._id) {
        await update.mutateAsync({ id: member._id, payload });
        toast.success("Team member updated.");
      } else {
        await create.mutateAsync(payload);
        toast.success("Team member created.");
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
          <DialogTitle>
            {isEditing ? "Edit Team Member" : "Add Team Member"}
          </DialogTitle>
          <DialogDescription>
            Add the team member&apos;s name, role, photo, and bio.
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
                        <FormLabel isRequired>Name</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g. Amara Okafor" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="role"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel isRequired>Role</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g. Head Concierge" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <FormField
                  control={form.control}
                  name="linkedin"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>LinkedIn URL</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="https://linkedin.com/in/..."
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
                          Featured Member
                        </FormLabel>
                      </FormItem>
                    )}
                  />
                </div>
              </div>
            </div>
            <FormField
              control={form.control}
              name="bio"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Bio</FormLabel>
                  <FormControl>
                    <Textarea
                      rows={4}
                      placeholder="Short biography shown on the public site..."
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
                {isEditing ? "Save Changes" : "Add Member"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
