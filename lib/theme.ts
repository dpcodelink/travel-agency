import { generateShades, sanitizeCssColor } from "@/lib/colorUtils";
import { getActiveFontPairing } from "@/lib/fonts";

export interface TravelThemePreset {
  id: string;
  name: string;
  tagline: string;
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  text: string;
  mode: "light" | "dark";
}

export const TRAVEL_THEME_PRESETS: TravelThemePreset[] = [
  {
    id: "atlas-editorial",
    name: "Default (Atlas Editorial)",
    tagline: "Warm linen & obsidian ink",
    primary: "#18181b",
    secondary: "#0369a1",
    accent: "#0f7b47",
    background: "#faf9f7",
    text: "#111827",
    mode: "light",
  },
  {
    id: "mediterranean-azure",
    name: "Mediterranean Azure",
    tagline: "Amalfi coast & crisp white",
    primary: "#0369a1",
    secondary: "#0ea5e9",
    accent: "#d97706",
    background: "#f8fafc",
    text: "#0f172a",
    mode: "light",
  },
  {
    id: "terracotta-olive",
    name: "Terracotta & Olive",
    tagline: "Tuscan sun & sage villa",
    primary: "#9a3412",
    secondary: "#15803d",
    accent: "#ca8a04",
    background: "#fdf8f4",
    text: "#292524",
    mode: "light",
  },
  {
    id: "alpine-pine",
    name: "Alpine Pine",
    tagline: "Dolomites evergreen & glacier",
    primary: "#14532d",
    secondary: "#0f766e",
    accent: "#d97706",
    background: "#f7faf8",
    text: "#0f291e",
    mode: "light",
  },
  {
    id: "kyoto-indigo",
    name: "Kyoto Indigo",
    tagline: "Ryokan slate & vermilion",
    primary: "#1e3a8a",
    secondary: "#4338ca",
    accent: "#be123c",
    background: "#fafaf9",
    text: "#1c1917",
    mode: "light",
  },
  {
    id: "desert-saffron",
    name: "Desert Saffron",
    tagline: "Marrakech ochre & oasis teal",
    primary: "#b45309",
    secondary: "#0d9488",
    accent: "#0f7b47",
    background: "#fffbeb",
    text: "#292524",
    mode: "light",
  },
  {
    id: "midnight-concierge",
    name: "Midnight Concierge",
    tagline: "Deep slate & twilight cyan",
    primary: "#f4f4f5",
    secondary: "#38bdf8",
    accent: "#34d399",
    background: "#0e1116",
    text: "#e6edf3",
    mode: "dark",
  },
  {
    id: "obsidian-gold",
    name: "Obsidian Gold",
    tagline: "Luxury private charter dark",
    primary: "#d4af37",
    secondary: "#eab308",
    accent: "#38bdf8",
    background: "#09090b",
    text: "#fafafa",
    mode: "dark",
  },
];

export const getColorLuminance = (hexColor: string): number => {
  if (!hexColor) return 0;
  const hex = hexColor.replace("#", "");
  if (hex.length !== 6) return 0;
  const r = parseInt(hex.substring(0, 2), 16);
  const g = parseInt(hex.substring(2, 4), 16);
  const b = parseInt(hex.substring(4, 6), 16);
  return (r * 299 + g * 587 + b * 114) / 1000;
};

export const getContrastColor = (
  hexColor: string,
  option1: string,
  option2: string,
): string => {
  const lumTarget = getColorLuminance(hexColor);
  const lum1 = getColorLuminance(option1);
  const lum2 = getColorLuminance(option2);

  if (lumTarget >= 128) {
    return lum1 < lum2 ? option1 : option2;
  }
  return lum1 > lum2 ? option1 : option2;
};

export const blendColors = (
  color1: string,
  color2: string,
  weight: number,
): string => {
  if (!color1 || !color2) return color1;
  const c1 = color1.replace("#", "");
  const c2 = color2.replace("#", "");
  if (c1.length !== 6 || c2.length !== 6) return color1;
  const r1 = parseInt(c1.substring(0, 2), 16);
  const g1 = parseInt(c1.substring(2, 4), 16);
  const b1 = parseInt(c1.substring(4, 6), 16);
  const r2 = parseInt(c2.substring(0, 2), 16);
  const g2 = parseInt(c2.substring(2, 4), 16);
  const b2 = parseInt(c2.substring(4, 6), 16);
  const r = Math.round(r1 * weight + r2 * (1 - weight));
  const g = Math.round(g1 * weight + g2 * (1 - weight));
  const b = Math.round(b1 * weight + b2 * (1 - weight));
  return `#${r.toString(16).padStart(2, "0")}${g.toString(16).padStart(2, "0")}${b.toString(16).padStart(2, "0")}`;
};

export function resolveCardRadius(cardRadius?: unknown): {
  card: string;
  button: string;
} {
  switch (cardRadius) {
    case "sharp":
      return { card: "0.375rem", button: "0.25rem" };
    case "rounded":
      return { card: "1.5rem", button: "9999px" };
    case "soft":
    default:
      return { card: "1rem", button: "0.5rem" };
  }
}

export function buildTravelThemeVariables(
  siteData?: Record<string, unknown> | null,
  forceDarkPreview?: boolean,
): Record<string, string> {
  const themeObj =
    siteData?.theme && typeof siteData.theme === "object"
      ? (siteData.theme as Record<string, unknown>)
      : undefined;

  const primary = sanitizeCssColor(
    siteData?.themeColor ?? themeObj?.primaryColor,
    "#18181b",
  );
  const secondary = sanitizeCssColor(siteData?.themeSecondaryColor, "#0369a1");
  const accent = sanitizeCssColor(siteData?.themeAccentColor, "#0f7b47");
  const rawBg = sanitizeCssColor(siteData?.themeBgColor, "#faf9f7");
  const rawText = sanitizeCssColor(siteData?.themeTextColor, "#111827");

  const themeMode = siteData?.themeMode as string | undefined;
  const isDarkPalette =
    forceDarkPreview === true ||
    themeMode === "dark" ||
    (forceDarkPreview !== false &&
      themeMode !== "light" &&
      getColorLuminance(rawBg) < 128);

  const bg =
    isDarkPalette && getColorLuminance(rawBg) >= 128 ? "#0e1116" : !isDarkPalette && getColorLuminance(rawBg) < 128 ? "#faf9f7" : rawBg;

  const textLum = getColorLuminance(rawText);
  let safeText = rawText;
  if (isDarkPalette && textLum < 128) safeText = "#e6edf3";
  else if (!isDarkPalette && textLum >= 128) safeText = "#111827";

  const primaryLum = getColorLuminance(primary);
  const activePrimary = isDarkPalette
    ? primaryLum < 75
      ? "#f4f4f5"
      : primary
    : primaryLum > 205
      ? "#18181b"
      : primaryLum > 160
        ? blendColors(primary, "#111827", 0.55)
        : primary;
  const onPrimary = getContrastColor(activePrimary, "#ffffff", "#18181b");

  const secondaryLum = getColorLuminance(secondary);
  const activeSecondary = isDarkPalette
    ? secondaryLum < 90
      ? blendColors(secondary, "#ffffff", 0.55)
      : secondary
    : secondaryLum > 155
      ? blendColors(secondary, "#0f172a", 0.55)
      : secondary;

  const shades = generateShades(activePrimary);

  const surfaceLowest = isDarkPalette
    ? blendColors(bg, "#000000", 0.72)
    : "#ffffff";
  const surfaceLow = isDarkPalette
    ? blendColors(bg, "#ffffff", 0.94)
    : blendColors(bg, safeText, 0.96);
  const surfaceContainer = isDarkPalette
    ? blendColors(bg, "#ffffff", 0.89)
    : blendColors(bg, safeText, 0.91);
  const surfaceContainerHigh = isDarkPalette
    ? blendColors(bg, "#ffffff", 0.84)
    : blendColors(bg, safeText, 0.86);
  const onSecondary = getContrastColor(activeSecondary, "#ffffff", "#111827");
  const onSurfaceVariant = isDarkPalette
    ? blendColors(safeText, bg, 0.72)
    : blendColors(safeText, bg, 0.72);
  const outlineVariant = isDarkPalette
    ? blendColors(safeText, bg, 0.18)
    : blendColors(safeText, bg, 0.14);

  const secondaryContainer = isDarkPalette
    ? blendColors(bg, activeSecondary, 0.72)
    : blendColors(activeSecondary, "#ffffff", 0.14);
  const onSecondaryContainer = isDarkPalette
    ? blendColors(activeSecondary, "#ffffff", 0.25)
    : blendColors(activeSecondary, "#000000", 0.65);

  const forceLight =
    forceDarkPreview === false || (!isDarkPalette && themeMode === "light");

  // Also compute a matching dark-mode variant when user is in system/light mode
  const darkBg = forceLight
    ? bg
    : getColorLuminance(rawBg) < 128
      ? rawBg
      : "#0e1116";
  const darkText = forceLight ? safeText : "#e6edf3";
  const darkPrimary = forceLight
    ? activePrimary
    : getColorLuminance(primary) < 60
      ? "#f4f4f5"
      : primary;
  const darkOnPrimary = forceLight
    ? onPrimary
    : getContrastColor(darkPrimary, "#ffffff", "#18181b");
  const darkSecondary = forceLight
    ? activeSecondary
    : getColorLuminance(secondary) < 90
      ? blendColors(secondary, "#ffffff", 0.55)
      : secondary;

  const activeFont = getActiveFontPairing(siteData?.fontPairing);
  const radii = resolveCardRadius(siteData?.cardRadius);

  return {
    "--color-brand-50": shades[50],
    "--color-brand-100": shades[100],
    "--color-brand-200": shades[200],
    "--color-brand-300": shades[300],
    "--color-brand-400": shades[400],
    "--color-brand-500": shades[500],
    "--color-brand-600": shades[600],
    "--color-brand-700": shades[700],
    "--color-brand-800": shades[800],
    "--color-brand-900": shades[900],
    "--color-brand-950": shades[950],

    "--color-whatsapp": accent,
    "--color-on-whatsapp": getContrastColor(accent, "#ffffff", "#0f172a"),

    "--color-light-primary": activePrimary,
    "--color-light-on-primary": onPrimary,
    "--color-light-secondary": activeSecondary,
    "--color-on-secondary": onSecondary,
    "--color-light-secondary-container": secondaryContainer,
    "--color-light-on-secondary-container": onSecondaryContainer,
    "--color-light-surface": bg,
    "--color-light-surface-container-lowest": surfaceLowest,
    "--color-light-surface-container-low": surfaceLow,
    "--color-light-surface-container": surfaceContainer,
    "--color-light-on-surface": safeText,
    "--color-light-on-surface-variant": onSurfaceVariant,
    "--color-light-outline-variant": outlineVariant,

    "--color-dark-primary": isDarkPalette ? activePrimary : darkPrimary,
    "--color-dark-on-primary": isDarkPalette ? onPrimary : darkOnPrimary,
    "--color-dark-secondary": isDarkPalette ? activeSecondary : darkSecondary,
    "--color-dark-secondary-container": isDarkPalette
      ? secondaryContainer
      : blendColors(darkBg, darkSecondary, 0.72),
    "--color-dark-on-secondary-container": isDarkPalette
      ? onSecondaryContainer
      : blendColors(darkSecondary, "#ffffff", 0.25),
    "--color-dark-surface": isDarkPalette ? bg : darkBg,
    "--color-dark-surface-container-lowest": isDarkPalette
      ? surfaceLowest
      : forceLight
        ? surfaceLowest
        : "#090c10",
    "--color-dark-surface-container-low": isDarkPalette
      ? surfaceLow
      : forceLight
        ? surfaceLow
        : "#161b22",
    "--color-dark-surface-container": isDarkPalette
      ? surfaceContainer
      : forceLight
        ? surfaceContainer
        : "#1c222b",
    "--color-dark-surface-container-high": isDarkPalette
      ? surfaceContainerHigh
      : forceLight
        ? surfaceContainerHigh
        : "#232a35",
    "--color-dark-on-surface": isDarkPalette ? safeText : darkText,
    "--color-dark-on-surface-variant": isDarkPalette
      ? onSurfaceVariant
      : forceLight
        ? onSurfaceVariant
        : "#9ba3ae",
    "--color-dark-outline-variant": isDarkPalette
      ? outlineVariant
      : forceLight
        ? outlineVariant
        : "#30363d",

    "--background": bg,
    "--foreground": safeText,
    "--card": surfaceLowest,
    "--card-foreground": safeText,
    "--popover": surfaceLowest,
    "--popover-foreground": safeText,
    "--primary": activePrimary,
    "--primary-foreground": onPrimary,
    "--secondary": surfaceLow,
    "--secondary-foreground": safeText,
    "--muted": surfaceLow,
    "--muted-foreground": onSurfaceVariant,
    "--accent": surfaceLow,
    "--accent-foreground": safeText,
    "--border": outlineVariant,
    "--input": outlineVariant,
    "--ring": activeSecondary,

    "--font-display": activeFont.headingFont,
    "--font-body": activeFont.bodyFont,
    "--font-sans": activeFont.bodyFont,

    "--travel-card-radius": radii.card,
    "--travel-btn-radius": radii.button,
  };
}
