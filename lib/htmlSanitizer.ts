import DOMPurify, { type Config } from "isomorphic-dompurify";

/**
 * Default sanitization configuration:
 * - Allows standard HTML formatting tags (headings, paragraphs, lists, tables, bold, italics, links, images).
 * - Allows safe attributes required for external links and embedded media.
 * - Strips all executable scripts, event handlers (onload, onerror, onclick), and javascript: URIs.
 */
const DEFAULT_CONFIG: Config = {
  USE_PROFILES: { html: true },
  ADD_TAGS: ["iframe"],
  ADD_ATTR: [
    "allow",
    "allowfullscreen",
    "frameborder",
    "scrolling",
    "target",
    "rel",
    "loading",
  ],
};

/**
 * Sanitizes an HTML string to prevent Cross-Site Scripting (XSS).
 * Safe for use in both server-side rendering (SSR) and client-side components.
 */
export function sanitizeHtml(
  rawHtml: string | undefined | null,
  customConfig?: Config,
): string {
  if (!rawHtml || typeof rawHtml !== "string") {
    return "";
  }

  const config = customConfig
    ? { ...DEFAULT_CONFIG, ...customConfig }
    : DEFAULT_CONFIG;

  return DOMPurify.sanitize(rawHtml, config) as string;
}

export default sanitizeHtml;
