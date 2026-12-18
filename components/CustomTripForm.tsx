"use client";

import { useState } from "react";
import Link from "next/link";
import { MessageCircle, Plane, ArrowRight } from "lucide-react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { isValidPhoneNumber } from "react-phone-number-input";
import { CustomSelect } from "@/components/CustomSelect";
import { SearchableSelect } from "@/components/common/SearchableSelect";
import { PhoneInput } from "@/components/common/phone-input";
import { getWhatsAppUrl } from "@/lib/travelData";
import {
  useDestinationsQuery,
  useSubmitEnquiryMutation,
} from "@/hooks/useTravelQueries";
import { useEditMode } from "@/components/editor/EditModeContext";
import { formatPrice } from "@/lib/currency";

const customTripSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters")
    .max(80, "Full name cannot exceed 80 characters"),
  destination: z.string().min(1, "Please select a destination"),
  travelDates: z
    .string()
    .trim()
    .min(2, "Please enter your preferred travel dates or month")
    .max(80, "Too long"),
  travelers: z.string().min(1, "Please select travelers"),
  hotelTier: z.string().min(1, "Please select a hotel tier"),
  budget: z.string().min(1, "Please select a budget"),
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
    .optional()
    .refine(
      (v) => !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v),
      "Please enter a valid email address",
    ),
  website: z.string().optional(),
  notes: z
    .string()
    .trim()
    .max(1000, "Notes cannot exceed 1000 characters")
    .optional(),
}).superRefine((data, ctx) => {
  if (!data.whatsapp && !data.email) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      path: ["whatsapp"],
      message: "Please provide a WhatsApp number or an email address.",
    });
  }
});

type CustomTripValues = z.infer<typeof customTripSchema>;

export function CustomTripForm() {
  const [submitted, setSubmitted] = useState(false);
  const enquiryMutation = useSubmitEnquiryMutation();
  const { data: destinations = [] } = useDestinationsQuery();
  const { siteData } = useEditMode();
  const currency =
    (siteData as { currency?: string } | undefined)?.currency || "INR";
  const budgetOptions = [
    {
      value: "2000-3500",
      label: `${formatPrice(2000, currency)} – ${formatPrice(3500, currency)}`,
    },
    {
      value: "3500-5000",
      label: `${formatPrice(3500, currency)} – ${formatPrice(5000, currency)}`,
    },
    {
      value: "5000+",
      label: `${formatPrice(5000, currency)}+`,
    },
  ];
  const destinationOptions = destinations.map((d) => d.name);

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CustomTripValues>({
    resolver: zodResolver(customTripSchema),
    defaultValues: {
      fullName: "",
      destination: "",
      travelDates: "",
      travelers: "2 Adults",
      hotelTier: "4-Star Boutique",
      budget: "2000-3500",
      whatsapp: "",
      email: "",
      website: "",
      notes: "",
    },
  });

  const onSubmit = async (values: CustomTripValues) => {
    const budgetLabel =
      budgetOptions.find((opt) => opt.value === values.budget)?.label ||
      values.budget;
    try {
      await enquiryMutation.mutateAsync({
        fullName: values.fullName,
        whatsapp: values.whatsapp || "",
        email: values.email || "",
        website: values.website || "",
        destination: values.destination,
        travelDates: values.travelDates,
        travelers: values.travelers,
        hotelTier: values.hotelTier,
        budget: budgetLabel,
        notes: values.notes || "",
        type: "custom_trip",
      });
      setSubmitted(true);
      reset();
    } catch {
      // Error surfaced via enquiryMutation.error
    }
  };

  if (submitted) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-center gap-3 py-10">
        <Plane
          className="w-10 h-10 text-light-secondary dark:text-dark-secondary"
          aria-hidden="true"
        />
        <h2 className="font-display text-[22px] font-bold text-light-on-surface dark:text-dark-on-surface">
          Custom Brief Submitted
        </h2>
        <p className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant max-w-md">
          {(typeof siteData?.brandName === "string" &&
            siteData.brandName.trim()) ||
            "Our regional desk"}{" "}
          will reply via WhatsApp within 2 hours with your draft itinerary.
        </p>
        <button
          type="button"
          onClick={() => setSubmitted(false)}
          className="text-[12px] font-semibold text-light-secondary dark:text-dark-secondary underline"
        >
          Submit another brief
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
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
          className={`rounded-lg border bg-light-surface-container-low dark:bg-dark-surface-container px-3.5 py-2.5 text-[13px] ${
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

      <label className="flex flex-col gap-1.5">
        <span className="text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Email Address
        </span>
        <input
          type="email"
          placeholder="you@example.com"
          {...register("email")}
          className={`rounded-lg border bg-light-surface-container-low dark:bg-dark-surface-container px-3.5 py-2.5 text-[13px] ${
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

      <div className="flex flex-col gap-1.5">
        <span className="text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Destination <span className="text-red-500">*</span>
        </span>
        <Controller
          control={control}
          name="destination"
          render={({ field }) => (
            <SearchableSelect
              value={field.value}
              onChange={field.onChange}
              options={destinationOptions}
              placeholder="Select destination"
              searchPlaceholder="Search destination..."
            />
          )}
        />
        {errors.destination && (
          <span className="text-[12px] text-red-500">
            {errors.destination.message}
          </span>
        )}
      </div>

      <label className="flex flex-col gap-1.5">
        <span className="text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Travel Dates / Month <span className="text-red-500">*</span>
        </span>
        <input
          type="text"
          placeholder="September 2027"
          {...register("travelDates")}
          className={`rounded-lg border bg-light-surface-container-low dark:bg-dark-surface-container px-3.5 py-2.5 text-[13px] ${
            errors.travelDates
              ? "border-red-500"
              : "border-light-outline-variant/80 dark:border-dark-outline-variant/80"
          }`}
        />
        {errors.travelDates && (
          <span className="text-[12px] text-red-500">
            {errors.travelDates.message}
          </span>
        )}
      </label>

      <div className="flex flex-col gap-1.5">
        <span className="text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Travelers <span className="text-red-500">*</span>
        </span>
        <Controller
          control={control}
          name="travelers"
          render={({ field }) => (
            <CustomSelect
              ariaLabel="Travelers"
              value={field.value}
              onChange={field.onChange}
              options={["2 Adults", "4 Guests (Family)", "6+ Guests (Group)"]}
            />
          )}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <span className="text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Hotel Tier <span className="text-red-500">*</span>
        </span>
        <Controller
          control={control}
          name="hotelTier"
          render={({ field }) => (
            <CustomSelect
              ariaLabel="Hotel Tier"
              value={field.value}
              onChange={field.onChange}
              options={["4-Star Boutique", "5-Star Luxury", "Private Villa"]}
            />
          )}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <span className="text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Budget per Person <span className="text-red-500">*</span>
        </span>
        <Controller
          control={control}
          name="budget"
          render={({ field }) => (
            <CustomSelect
              ariaLabel="Budget per Person"
              value={field.value}
              onChange={field.onChange}
              options={budgetOptions}
            />
          )}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <span className="text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
          WhatsApp Number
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

      <input
        type="text"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
        {...register("website")}
      />

      <label className="sm:col-span-2 flex flex-col gap-1.5">
        <span className="text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Trip Notes &amp; Preferences
        </span>
        <textarea
          rows={3}
          placeholder="Tell us your preferred hotel style, pace, or special occasion..."
          {...register("notes")}
          className="rounded-lg border border-light-outline-variant/80 dark:border-dark-outline-variant/80 bg-light-surface-container-low dark:bg-dark-surface-container px-3.5 py-2.5 text-[13px] resize-none"
        />
        {errors.notes && (
          <span className="text-[12px] text-red-500">
            {errors.notes.message}
          </span>
        )}
      </label>

      {enquiryMutation.isError && (
        <p className="sm:col-span-2 text-[12px] text-red-500">
          {enquiryMutation.error.message}
        </p>
      )}

      <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-3 pt-2">
        <a
          href={getWhatsAppUrl(
            siteData,
            "Hello! I'd like to plan a custom trip.",
          )}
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
          <span>{enquiryMutation.isPending ? "Submitting..." : "Submit Custom Brief"}</span>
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
