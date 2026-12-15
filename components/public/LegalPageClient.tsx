"use client";

import Link from "next/link";
import EditableText from "@/components/editor/EditableText";
import TinyMceEditor from "@/components/common/TinyMceEditor";
import { useEditMode } from "@/components/editor/EditModeContext";
import { sanitizeHtml } from "@/lib/htmlSanitizer";

export type LegalPageType = "privacy" | "terms" | "cancellation";

interface LegalPageConfig {
  eyebrow: string;
  title: string;
  subtitle: string;
  updatedAt: string;
  defaultHtml: string;
}

function getLegalConfig(
  type: LegalPageType,
  agency: {
    brandName: string;
    email: string;
    phone: string;
    location: string;
  },
): LegalPageConfig {
  if (type === "privacy") {
    return {
      eyebrow: "LEGAL · PRIVACY POLICY",
      title: "Privacy Policy",
      subtitle: `How ${agency.brandName} collects, uses, stores, and protects your personal information when you visit our website or use our travel services.`,
      updatedAt: "Last Updated: December 15, 2026",
      defaultHtml: `
<h2>1. Introduction</h2>
<p>Welcome to our website. We respect your privacy and are committed to protecting your personal information. This Privacy Policy explains how we collect, use, store, and protect your information when you visit our website or use our travel services.</p>
<p>By using our website, you agree to the practices described in this Privacy Policy.</p>

<h2>2. Information We Collect</h2>
<p>We may collect the following types of information:</p>
<ul>
  <li><strong>Personal Information:</strong> Name, email address, phone number, and contact details.</li>
  <li><strong>Travel Information:</strong> Destination preferences, travel dates, number of travelers, and booking details.</li>
  <li><strong>Payment Information:</strong> Payment-related details required to process your bookings. Payments may be handled by secure third-party payment providers.</li>
  <li><strong>Technical Information:</strong> IP address, browser type, device information, and website usage data.</li>
</ul>

<h2>3. How We Use Your Information</h2>
<p>We use the collected information to:</p>
<ul>
  <li>Process travel inquiries and booking requests.</li>
  <li>Provide travel packages and personalized recommendations.</li>
  <li>Communicate booking confirmations, updates, and important information.</li>
  <li>Improve our website, services, and customer experience.</li>
  <li>Respond to customer questions and support requests.</li>
  <li>Send promotional offers and travel updates where permitted.</li>
</ul>

<h2>4. Sharing Your Information</h2>
<p>We do not sell your personal information to third parties.</p>
<p>We may share your information with trusted third-party service providers when necessary to deliver our services, including:</p>
<ul>
  <li>Hotels and accommodation providers.</li>
  <li>Airlines and transportation providers.</li>
  <li>Payment processing services.</li>
  <li>Travel partners and service providers.</li>
  <li>Legal or government authorities when required by law.</li>
</ul>

<h2>5. Cookies and Tracking Technologies</h2>
<p>Our website may use cookies and similar technologies to improve website functionality, understand visitor behavior, remember user preferences, and enhance your browsing experience.</p>
<p>You can manage or disable cookies through your browser settings. Some website features may not work properly if cookies are disabled.</p>

<h2>6. Data Security</h2>
<p>We take reasonable technical and organizational measures to protect your personal information against unauthorized access, misuse, alteration, or disclosure.</p>
<p>However, no method of data transmission or electronic storage is completely secure, and we cannot guarantee absolute security.</p>

<h2>7. Data Retention</h2>
<p>We retain personal information only for as long as necessary to provide our services, fulfill business requirements, resolve disputes, and comply with applicable legal obligations.</p>

<h2>8. Your Privacy Rights</h2>
<p>Depending on applicable laws, you may have the right to:</p>
<ul>
  <li>Request access to your personal information.</li>
  <li>Request correction of inaccurate information.</li>
  <li>Request deletion of your personal information.</li>
  <li>Withdraw consent where processing is based on consent.</li>
  <li>Opt out of promotional communications.</li>
</ul>
<p>To exercise these rights, please contact us using the details provided below.</p>

<h2>9. Third-Party Links</h2>
<p>Our website may contain links to third-party websites and services. We are not responsible for the privacy practices, content, or security of those external websites. We encourage you to review their privacy policies before sharing personal information.</p>

<h2>10. Children's Privacy</h2>
<p>Our services are not specifically directed toward children. We do not knowingly collect personal information from children without appropriate consent where required by applicable law.</p>

<h2>11. Changes to This Privacy Policy</h2>
<p>We may update this Privacy Policy from time to time to reflect changes in our services, business practices, or legal requirements. Any updates will be published on this page with a revised Last Updated date.</p>

<h2>12. Contact Us</h2>
<p>If you have any questions, concerns, or requests regarding this Privacy Policy, please contact us:</p>
<p><strong>Email:</strong> ${agency.email}</p>
<p><strong>Phone:</strong> ${agency.phone}</p>
<p><strong>Address:</strong> ${agency.location}</p>
<p>We will do our best to address your privacy-related concerns.</p>
`.trim(),
    };
  }

  if (type === "terms") {
    return {
      eyebrow: "LEGAL · TERMS & CONDITIONS",
      title: "Terms & Conditions",
      subtitle: `Terms governing itinerary enquiries, quotes, bookings, and travel services arranged by ${agency.brandName}.`,
      updatedAt: "Last updated: January 2026",
      defaultHtml: `
<h2>1. Quotes &amp; Availability</h2>
<p>All published package prices and sample itineraries are indicative until confirmed in writing by ${agency.brandName}. Seasonal availability, accommodation rates, and local permits are subject to confirmation at the time of booking.</p>
<h2>2. Currency &amp; Pricing</h2>
<p>Displayed prices reflect the agency's configured display currency for convenience. Final invoices, applicable taxes, and payment schedules are confirmed in your written proposal prior to deposit payment.</p>
<h2>3. Travel Documents &amp; Insurance</h2>
<p>Travelers are responsible for holding valid passports, visas, vaccinations, and comprehensive travel insurance covering medical emergencies, trip delays, and cancellations.</p>
<h2>4. Itinerary Adjustments</h2>
<p>While we strive to operate every journey as planned, weather, local regulations, or force majeure events may require route or accommodation adjustments of comparable standard.</p>
<h2>5. Liability &amp; Local Suppliers</h2>
<p>${agency.brandName} curates and coordinates journeys with independent local guides, airlines, and hotels, and operates under applicable local laws in ${agency.location}.</p>
`.trim(),
    };
  }

  return {
    eyebrow: "LEGAL · CANCELLATION & REFUND POLICY",
    title: "Cancellation & Refund Policy",
    subtitle: `Clear guidelines on booking deposits, schedule changes, and refunds for journeys booked with ${agency.brandName}.`,
    updatedAt: "Last updated: January 2026",
    defaultHtml: `
<h2>1. Booking Deposits</h2>
<p>Confirmed itineraries typically require an initial deposit to lock in accommodations, private transfers, and local guides. Exact deposit percentages are stated in your proposal before payment.</p>
<h2>2. Standard Cancellation Schedule</h2>
<p>Cancellations received 30 or more days prior to departure are eligible for a refund minus non-refundable supplier fees. Cancellations within 15–29 days may incur a partial retention fee, and cancellations within 14 days of departure are generally non-refundable.</p>
<h2>3. Date Changes &amp; Rescheduling</h2>
<p>Need to shift your dates? Contact us at ${agency.email} or ${agency.phone} as early as possible. We work with local partners to reschedule trips with minimal or zero change fees whenever availability permits.</p>
<h2>4. Refund Processing</h2>
<p>Approved refunds are processed back to the original payment method within 7–14 business days after written confirmation of cancellation.</p>
`.trim(),
  };
}

export function LegalPageClient({ type }: { type: LegalPageType }) {
  const { isEditMode, siteData, updateSiteData, setHasUnsavedChanges } =
    useEditMode();
  const data = siteData as Record<string, unknown> | undefined;

  const agency = {
    brandName: (data?.brandName as string) || "Atlas & Tide",
    email: (data?.footerEmail as string) || "concierge@atlasandtide.io",
    phone: (data?.footerPhone as string) || "+1 (415) 890-4420",
    location: (data?.footerLocation as string) || "San Francisco, CA",
  };

  const config = getLegalConfig(type, agency);
  const contentKey = `${type}Content`;
  const storedContent = data?.[contentKey];
  const htmlContent =
    typeof storedContent === "string" && storedContent.trim().length > 0
      ? storedContent
      : config.defaultHtml;

  return (
    <main className="flex-1 w-full max-w-4xl mx-auto px-6 lg:px-10 py-12 flex flex-col gap-10">
      <header className="border-b border-light-outline-variant/60 dark:border-dark-outline-variant/60 pb-8 flex flex-col gap-3">
        <span className="font-mono text-[12px] text-light-secondary dark:text-dark-secondary">
          {config.eyebrow}
        </span>
        <EditableText
          as="h1"
          propId={`${type}Title`}
          fallback={config.title}
          className="font-display text-[28px] sm:text-[34px] font-bold text-light-on-surface dark:text-dark-on-surface"
        />
        <EditableText
          as="p"
          propId={`${type}Subtitle`}
          fallback={config.subtitle}
          className="text-[15px] leading-[23px] text-light-on-surface-variant dark:text-dark-on-surface-variant"
        />
        <EditableText
          as="span"
          propId={`${type}UpdatedAt`}
          fallback={config.updatedAt}
          className="font-mono text-[12px] text-light-on-surface-variant/80 dark:text-dark-on-surface-variant/80 pt-1"
        />
      </header>

      {isEditMode ? (
        <div data-editor-ui="true" className="flex flex-col gap-2">
          <TinyMceEditor
            value={htmlContent}
            onChange={(nextHtml) => {
              updateSiteData?.(contentKey, nextHtml);
              setHasUnsavedChanges(true);
            }}
            height={480}
            placeholder="Write your policy content here..."
          />
        </div>
      ) : (
        <article
          className="guide-content max-w-none text-light-on-surface dark:text-dark-on-surface"
          dangerouslySetInnerHTML={{ __html: sanitizeHtml(htmlContent) }}
        />
      )}

      <footer
        style={{ borderRadius: "var(--travel-card-radius, 1rem)" }}
        className="border border-light-outline-variant/70 dark:border-dark-outline-variant/70 bg-light-surface-container-lowest dark:bg-dark-surface-container-low p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div className="flex flex-col gap-1">
          <span className="text-[13px] font-semibold text-light-on-surface dark:text-dark-on-surface">
            Questions about this policy?
          </span>
          <span className="text-[13px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
            Contact {agency.brandName} at {agency.email} · {agency.phone}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-3 text-[12px] font-semibold">
          <Link
            href="/privacy"
            className={`hover:underline ${
              type === "privacy"
                ? "text-light-primary dark:text-dark-primary"
                : "text-light-on-surface-variant dark:text-dark-on-surface-variant"
            }`}
          >
            Privacy Policy
          </Link>
          <span className="text-light-outline-variant dark:text-dark-outline-variant">
            ·
          </span>
          <Link
            href="/terms"
            className={`hover:underline ${
              type === "terms"
                ? "text-light-primary dark:text-dark-primary"
                : "text-light-on-surface-variant dark:text-dark-on-surface-variant"
            }`}
          >
            Terms
          </Link>
          <span className="text-light-outline-variant dark:text-dark-outline-variant">
            ·
          </span>
          <Link
            href="/cancellation-policy"
            className={`hover:underline ${
              type === "cancellation"
                ? "text-light-primary dark:text-dark-primary"
                : "text-light-on-surface-variant dark:text-dark-on-surface-variant"
            }`}
          >
            Cancellation Policy
          </Link>
        </div>
      </footer>
    </main>
  );
}
