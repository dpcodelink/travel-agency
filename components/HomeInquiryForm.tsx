"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { isValidPhoneNumber } from "react-phone-number-input";
import { CheckCircle2, MessageCircle, ArrowRight } from "lucide-react";
import { PhoneInput } from "@/components/common/phone-input";
import { getWhatsAppUrl } from "@/lib/travelData";
import { useSubmitEnquiryMutation } from "@/hooks/useTravelQueries";
import { useEditMode } from "@/components/editor/EditModeContext";

const inquirySchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters")
    .max(80, "Full name cannot exceed 80 characters"),
  whatsapp: z
    .string()
    .trim()
    .optional()
    .refine(
      (v) => !v || isValidPhoneNumber(v),
      "Please enter a valid WhatsApp number",
    ),
  email: z
    .string()
    .trim()
    .min(1, "Email address is required")
    .email("Please enter a valid email address"),
  website: z.string().optional(),
  destinationMonth: z
    .string()
    .trim()
    .min(2, "Please enter a destination and travel month")
    .max(120, "Too long"),
  notes: z
    .string()
    .trim()
    .max(1000, "Notes cannot exceed 1000 characters")
    .optional(),
});

type InquiryFormValues = z.infer<typeof inquirySchema>;

export function HomeInquiryForm() {
  const [inquirySent, setInquirySent] = useState(false);
  const enquiryMutation = useSubmitEnquiryMutation();
  const { siteData } = useEditMode();

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<InquiryFormValues>({
    resolver: zodResolver(inquirySchema),
    defaultValues: {
      fullName: "",
      whatsapp: "",
      email: "",
      website: "",
      destinationMonth: "",
      notes: "",
    },
  });

  const onInquirySubmit = async (values: InquiryFormValues) => {
    try {
      await enquiryMutation.mutateAsync({
        fullName: values.fullName,
        whatsapp: values.whatsapp || "",
        email: values.email,
        website: values.website || "",
        destinationMonth: values.destinationMonth,
        notes: values.notes || "",
        type: "concierge",
      });
      setInquirySent(true);
      reset();
    } catch {
      // Error surfaced via enquiryMutation.error
    }
  };

  if (inquirySent) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-center gap-3 py-8">
        <CheckCircle2 className="w-10 h-10 text-whatsapp" aria-hidden="true" />
        <h3 className="font-display text-[20px] font-semibold text-light-on-surface dark:text-dark-on-surface">
          Inquiry Received
        </h3>
        <p className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-md">
          {(typeof siteData?.brandName === "string" &&
            siteData.brandName.trim()) ||
            "Our regional desk"}{" "}
          will reply via WhatsApp and email within 2 hours.
        </p>
        <button
          type="button"
          onClick={() => setInquirySent(false)}
          className="text-[12px] font-semibold text-light-secondary dark:text-dark-secondary underline"
        >
          Send another inquiry
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onInquirySubmit)}
      noValidate
      className="grid grid-cols-1 sm:grid-cols-2 gap-5"
    >
      <label className="flex flex-col gap-1.5">
        <span className="text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Full Name <span className="text-red-500">*</span>
        </span>
        <input
          type="text"
          placeholder="Your full name"
          {...register("fullName")}
          className={`rounded-lg border bg-light-surface-container-low dark:bg-dark-surface-container px-3.5 py-2.5 text-[13px] text-light-on-surface dark:text-dark-on-surface ${
            errors.fullName
              ? "border-red-500"
              : "border-light-outline-variant/80 dark:border-dark-outline-variant/80"
          }`}
        />
        {errors.fullName && (
          <span className="text-[12px] text-red-500">
            {errors.fullName.message}
          </span>
        )}
      </label>

      <div className="flex flex-col gap-1.5">
        <span className="text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
          WhatsApp Number{" "}
          <span className="text-light-on-surface-variant/70 dark:text-dark-on-surface-variant/70 font-normal">
            (optional)
          </span>
        </span>
        <Controller
          control={control}
          name="whatsapp"
          render={({ field }) => (
            <PhoneInput
              defaultCountry="IN"
              value={field.value}
              onChange={(val: string | undefined) => field.onChange(val || "")}
              onBlur={field.onBlur}
              name={field.name}
              ref={field.ref}
              placeholder="98765 43210"
              className={`h-10 rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container ${
                errors.whatsapp
                  ? "border-red-500"
                  : "border-light-outline-variant/80 dark:border-dark-outline-variant/80"
              }`}
            />
          )}
        />
        {errors.whatsapp && (
          <span className="text-[12px] text-red-500">
            {errors.whatsapp.message}
          </span>
        )}
      </div>

      <label className="flex flex-col gap-1.5">
        <span className="text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Email Address <span className="text-red-500">*</span>
        </span>
        <input
          type="email"
          placeholder="you@example.com"
          {...register("email")}
          className={`rounded-lg border bg-light-surface-container-low dark:bg-dark-surface-container px-3.5 py-2.5 text-[13px] text-light-on-surface dark:text-dark-on-surface ${
            errors.email
              ? "border-red-500"
              : "border-light-outline-variant/80 dark:border-dark-outline-variant/80"
          }`}
        />
        {errors.email && (
          <span className="text-[12px] text-red-500">
            {errors.email.message}
          </span>
        )}
      </label>

      <label className="flex flex-col gap-1.5">
        <span className="text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Destination &amp; Month <span className="text-red-500">*</span>
        </span>
        <input
          type="text"
          placeholder="Amalfi Coast · September"
          {...register("destinationMonth")}
          className={`rounded-lg border bg-light-surface-container-low dark:bg-dark-surface-container px-3.5 py-2.5 text-[13px] text-light-on-surface dark:text-dark-on-surface ${
            errors.destinationMonth
              ? "border-red-500"
              : "border-light-outline-variant/80 dark:border-dark-outline-variant/80"
          }`}
        />
        {errors.destinationMonth && (
          <span className="text-[12px] text-red-500">
            {errors.destinationMonth.message}
          </span>
        )}
      </label>

      <label className="sm:col-span-2 flex flex-col gap-1.5">
        <span className="text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Trip Notes &amp; Preferences
        </span>
        <textarea
          rows={3}
          placeholder="Tell us your preferred hotel style, pace, or special occasion..."
          {...register("notes")}
          className="rounded-lg border border-light-outline-variant/80 dark:border-dark-outline-variant/80 bg-light-surface-container-low dark:bg-dark-surface-container px-3.5 py-2.5 text-[13px] text-light-on-surface dark:text-dark-on-surface resize-none"
        />
        {errors.notes && (
          <span className="text-[12px] text-red-500">
            {errors.notes.message}
          </span>
        )}
      </label>

      <input
        type="text"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
        {...register("website")}
      />

      {enquiryMutation.isError && (
        <p className="sm:col-span-2 text-[12px] text-red-500">
          {enquiryMutation.error.message}
        </p>
      )}

      <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-3 pt-2">
        <a
          href={getWhatsAppUrl(siteData)}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-xl bg-whatsapp text-on-whatsapp px-5 py-2.5 text-[13px] font-semibold inline-flex items-center gap-2 hover:opacity-90"
        >
          <MessageCircle className="w-4 h-4" aria-hidden="true" />
          <span>Chat on WhatsApp</span>
        </a>
        <button
          type="submit"
          disabled={enquiryMutation.isPending}
          className="rounded-xl bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary px-6 py-2.5 text-[13px] font-semibold hover:opacity-90 disabled:opacity-60 inline-flex items-center gap-1.5"
        >
          <span>{enquiryMutation.isPending ? "Sending..." : "Send Inquiry"}</span>
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>
      <p className="sm:col-span-2 text-[11px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
        By submitting, you agree to our{" "}
        <Link href="/privacy" className="underline hover:text-light-primary dark:hover:text-dark-primary">
          Privacy Policy
        </Link>{" "}
        and{" "}
        <Link href="/terms" className="underline hover:text-light-primary dark:hover:text-dark-primary">
          Terms &amp; Conditions
        </Link>
        .
      </p>
    </form>
  );
}
