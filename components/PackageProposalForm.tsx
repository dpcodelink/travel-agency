"use client";

import { useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { isValidPhoneNumber } from "react-phone-number-input";
import { MessageCircle, CheckCircle2 } from "lucide-react";
import { PhoneInput } from "@/components/common/phone-input";
import { getWhatsAppUrl } from "@/lib/travelData";
import { useSubmitEnquiryMutation } from "@/hooks/useTravelQueries";
import { useEditMode } from "@/components/editor/EditModeContext";

const proposalSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, "Full name must be at least 2 characters")
      .max(80, "Full name cannot exceed 80 characters"),
    travelMonth: z
      .string()
      .trim()
      .min(2, "Please enter your preferred travel month")
      .max(60, "Too long"),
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
  })
  .superRefine((data, ctx) => {
    if (!data.whatsapp && !data.email) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["whatsapp"],
        message: "Please provide a WhatsApp number or an email address.",
      });
    }
  });

type ProposalFormValues = z.infer<typeof proposalSchema>;

export function PackageProposalForm({
  packageTitle,
  packageSlug,
  duration,
}: {
  packageTitle: string;
  packageSlug?: string;
  duration: string;
}) {
  const [submitted, setSubmitted] = useState(false);
  const enquiryMutation = useSubmitEnquiryMutation();
  const { siteData } = useEditMode();

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProposalFormValues>({
    resolver: zodResolver(proposalSchema),
    defaultValues: {
      fullName: "",
      travelMonth: "",
      whatsapp: "",
      email: "",
      website: "",
    },
  });

  const onSubmit = async (values: ProposalFormValues) => {
    try {
      await enquiryMutation.mutateAsync({
        fullName: values.fullName,
        whatsapp: values.whatsapp || "",
        email: values.email || "",
        website: values.website || "",
        travelDates: values.travelMonth,
        packageSlug,
        packageTitle,
        notes: `Duration: ${duration}`,
        type: "package_proposal",
      });
      setSubmitted(true);
      reset();
    } catch {
      // Error surfaced via enquiryMutation.error
    }
  };

  if (submitted) {
    return (
      <div className="rounded-xl border border-light-outline-variant/80 dark:border-dark-outline-variant/80 bg-light-surface-container-low dark:bg-dark-surface-container p-4 text-center flex flex-col items-center gap-2">
        <CheckCircle2 className="w-6 h-6 text-whatsapp" aria-hidden="true" />
        <p className="text-[13px] font-semibold text-light-on-surface dark:text-dark-on-surface">
          Proposal Request Sent
        </p>
        <p className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Our specialist will message you on WhatsApp shortly.
        </p>
        <button
          type="button"
          onClick={() => setSubmitted(false)}
          className="text-[12px] font-semibold text-light-secondary dark:text-dark-secondary underline"
        >
          Request another
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="flex flex-col gap-3"
    >
      <label className="flex flex-col gap-1">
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

      <label className="flex flex-col gap-1">
        <span className="text-[12px] font-semibold text-light-on-surface-variant dark:text-dark-on-surface-variant">
          Preferred Travel Month <span className="text-red-500">*</span>
        </span>
        <input
          type="text"
          placeholder="September 2027"
          {...register("travelMonth")}
          className={`rounded-lg border bg-light-surface-container-low dark:bg-dark-surface-container px-3.5 py-2.5 text-[13px] ${
            errors.travelMonth
              ? "border-red-500"
              : "border-light-outline-variant/80 dark:border-dark-outline-variant/80"
          }`}
        />
        {errors.travelMonth && (
          <span className="text-[12px] text-red-500">
            {errors.travelMonth.message}
          </span>
        )}
      </label>

      <div className="flex flex-col gap-1">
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

      <label className="flex flex-col gap-1">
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

      <input
        type="text"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
        {...register("website")}
      />

      {enquiryMutation.isError && (
        <p className="text-[12px] text-red-500">
          {enquiryMutation.error.message}
        </p>
      )}

      <button
        type="submit"
        disabled={enquiryMutation.isPending}
        className="w-full rounded-xl bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary py-2.5 text-center text-[13px] font-semibold hover:opacity-90 disabled:opacity-60"
      >
        {enquiryMutation.isPending ? "Sending..." : "Request Proposal"}
      </button>

      <a
        href={getWhatsAppUrl(
          siteData,
          `Hello! I'm interested in the ${packageTitle} (${duration}) package.`,
        )}
        target="_blank"
        rel="noopener noreferrer"
        className="w-full rounded-xl bg-whatsapp text-on-whatsapp py-2.5 text-[13px] font-semibold inline-flex items-center justify-center gap-2 hover:opacity-90"
      >
        <MessageCircle className="w-4 h-4" aria-hidden="true" />
        <span>Chat on WhatsApp</span>
      </a>
    </form>
  );
}
