"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import * as z from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { isValidPhoneNumber } from "react-phone-number-input";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import apiClient, { getAuthBaseUrl } from "@/lib/apiClient";
import { editorApi } from "@/lib/editorApi";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { PhoneInput } from "@/components/common/phone-input";
import { TEMPLATE_CONFIG } from "@/config/template.config";
import { SUPPORTED_CURRENCIES } from "@/lib/currency";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const profileSchema = z.object({
  name: z.string().min(1, "Name is required"),
  businessName: z.string().min(1, "Business name is required"),
  city: z.string().min(1, "City is required"),
  whatsappNumber: z
    .string()
    .trim()
    .min(1, "WhatsApp number is required")
    .refine(isValidPhoneNumber, "Please enter a valid WhatsApp number"),
  currency: z.string().min(1, "Currency is required"),
  email: z.string().email("Invalid email").optional().or(z.literal("")),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

export function ProfileSettingsClient() {
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [avatarUrl, setAvatarUrl] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: "",
      businessName: TEMPLATE_CONFIG.brandName,
      city: "",
      whatsappNumber: "",
      currency: "USD",
      email: "",
    },
  });

  useEffect(() => {
    const controller = new AbortController();
    apiClient
      .get<{
        user?: ProfileFormValues & { avatarUrl?: string };
        data?: ProfileFormValues & { avatarUrl?: string };
      }>(`${getAuthBaseUrl()}/auth/profile`, { signal: controller.signal })
      .then((res) => {
        if (controller.signal.aborted) return;
        const u = res.data?.user || res.data?.data;
        if (u) {
          form.reset({
            name: u.name || "",
            businessName: u.businessName || TEMPLATE_CONFIG.brandName,
            city: u.city || "",
            whatsappNumber: u.whatsappNumber || "",
            currency: u.currency || "USD",
            email: u.email || "",
          });
          setAvatarUrl(u.avatarUrl || "");
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, [form]);

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/gif", "image/webp"];
    if (!allowedTypes.includes(file.type)) {
      toast.error(
        "Invalid file type. Only JPG, PNG, GIF, and WEBP are allowed.",
      );
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    if (file.size > 800 * 1024) {
      toast.error("File is too large. Maximum allowed size is 800KB.");
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    setSaving(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const uploadRes = await editorApi.uploadImage(formData);
      if (uploadRes.url) {
        await apiClient.put(`${getAuthBaseUrl()}/auth/profile`, {
          avatarUrl: uploadRes.url,
        });
        setAvatarUrl(uploadRes.url);
        queryClient.invalidateQueries({ queryKey: ["travel", "auth", "profile"] });
        toast.success("Avatar uploaded and updated successfully!");
      }
    } catch {
      toast.error("Failed to upload avatar.");
    } finally {
      setSaving(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const onSubmit = async (values: ProfileFormValues) => {
    try {
      setSaving(true);
      await apiClient.put(`${getAuthBaseUrl()}/auth/profile`, {
        name: values.name,
        businessName: values.businessName,
        city: values.city,
        whatsappNumber: values.whatsappNumber,
        currency: values.currency,
        email: values.email,
      });
      queryClient.invalidateQueries({ queryKey: ["travel", "auth", "profile"] });
      toast.success("Profile updated successfully!");
    } catch {
      toast.error("Failed to save profile settings.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card className="p-4">
      <CardHeader className="flex flex-row items-start justify-between">
        <div>
          <CardTitle>Profile Details</CardTitle>
          <CardDescription>
            Update your personal information and contact details.
          </CardDescription>
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        <div className="flex items-center gap-6">
          <div
            className="relative group"
            onClick={() => fileInputRef.current?.click()}
          >
            <Image
              width={80}
              height={80}
              unoptimized
              src={avatarUrl || "/media/images/placeholder.png"}
              alt="Avatar"
              className="w-20 h-20 rounded-full border border-border object-cover cursor-pointer"
            />
            <div className="absolute inset-0 bg-black/50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer text-xs text-white font-medium">
              Change
            </div>
          </div>
          <div>
            <input
              type="file"
              ref={fileInputRef}
              className="hidden"
              accept="image/*"
              onChange={handleAvatarUpload}
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="mb-1"
              onClick={() => fileInputRef.current?.click()}
            >
              Upload New Avatar
            </Button>
            <p className="text-xs text-muted-foreground">
              Allowed JPG, GIF or PNG. Max size of 800K
            </p>
          </div>
        </div>

        <Form {...form}>
          <form
            id="profile-form"
            onSubmit={form.handleSubmit(onSubmit)}
            className="grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Full Name <span className="text-destructive">*</span>
                  </FormLabel>
                  <FormControl>
                    <Input disabled={loading} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="businessName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Business Name <span className="text-destructive">*</span>
                  </FormLabel>
                  <FormControl>
                    <Input disabled={loading} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="city"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    City <span className="text-destructive">*</span>
                  </FormLabel>
                  <FormControl>
                    <Input disabled={loading} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="whatsappNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    WhatsApp / Phone Number{" "}
                    <span className="text-destructive">*</span>
                  </FormLabel>
                  <FormControl>
                    <PhoneInput
                      placeholder="Enter WhatsApp number"
                      defaultCountry="IN"
                      value={field.value}
                      onChange={(val: string | undefined) =>
                        field.onChange(val || "")
                      }
                      disabled={loading}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="currency"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Default Currency <span className="text-destructive">*</span>
                  </FormLabel>
                  <Select
                    disabled={loading}
                    value={field.value}
                    onValueChange={field.onChange}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select currency" />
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
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email Address</FormLabel>
                  <FormControl>
                    <Input disabled {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </form>
        </Form>
      </CardContent>

      <CardFooter className="border-t bg-muted/20 px-6 py-4 flex justify-end gap-2">
        <Button type="submit" form="profile-form" disabled={loading || saving}>
          {saving ? "Saving..." : "Save Changes"}
        </Button>
      </CardFooter>
    </Card>
  );
}
