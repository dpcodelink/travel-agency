"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import "./preview-responsive.css";
import { toast } from "sonner";
import {
  ChevronDown,
  Undo2,
  Redo2,
  Monitor,
  Tablet,
  Smartphone,
  Loader2,
  MoreVertical,
  Maximize,
  Minimize,
  EyeOff,
  Eye,
  PenOff,
  Pen,
  PanelRightClose,
  PanelRightOpen,
  ExternalLink,
  Palette,
  Type,
  ImageIcon,
  Globe,
  Code,
  Layers,
  Info,
  Settings,
  Sun,
  Moon,
  Laptop,
  RotateCcw,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

import { EditModeProvider, useEditMode } from "@/components/editor/EditModeContext";
import SaveBar from "@/components/editor/SaveBar";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { HomePageClient } from "@/components/public/HomePageClient";
import { PackagesExplorer } from "@/components/PackagesExplorer";
import { DestinationsPageClient } from "@/components/public/DestinationsPageClient";
import { AboutPageClient } from "@/components/public/AboutPageClient";
import { BlogPageClient } from "@/components/public/BlogPageClient";
import { LegalPageClient } from "@/components/public/LegalPageClient";
import { CustomTripPageClient } from "@/components/public/CustomTripPageClient";

import { editorApi } from "@/lib/editorApi";
import {
  defaultSiteData,
  mergeTravelSiteData,
  type TravelSiteData,
} from "@/lib/defaultSiteData";
import { fontPairings, getActiveFontPairing } from "@/lib/fonts";
import {
  TRAVEL_THEME_PRESETS,
  buildTravelThemeVariables,
  getColorLuminance,
  type TravelThemePreset,
} from "@/lib/theme";

const EDITOR_PAGES = [
  { id: "home", label: "Home Page" },
  { id: "packages", label: "Packages" },
  { id: "destinations", label: "Destinations" },
  { id: "about", label: "About" },
  { id: "blog", label: "Guides" },
  { id: "custom-trip", label: "Custom Trip" },
  { id: "privacy", label: "Privacy Policy" },
  { id: "terms", label: "Terms & Conditions" },
  { id: "cancellation", label: "Cancellation Policy" },
] as const;

const HOME_SECTIONS = [
  { key: "hero", label: "Hero Banner & Search" },
  { key: "styleChips", label: "Trip Style Filter Strip" },
  { key: "featuredPackages", label: "Featured Journeys" },
  { key: "destinations", label: "Popular Destinations" },
  { key: "whyChooseUs", label: "Why Travelers Choose Us" },
  { key: "seasonalDeals", label: "Seasonal Deals & Offers" },
  { key: "stories", label: "Traveler Stories" },
  { key: "faq", label: "Concierge FAQ" },
  { key: "concierge", label: "Custom Trip Concierge" },
] as const;

type EditorPageId = (typeof EDITOR_PAGES)[number]["id"];

function setNestedPath(
  source: Record<string, unknown>,
  path: string,
  value: unknown,
): Record<string, unknown> {
  const nextState = JSON.parse(JSON.stringify(source)) as Record<
    string,
    unknown
  >;
  const parts = path.split(".");
  const lastPart = parts.pop();
  let current: Record<string, unknown> | unknown[] = nextState;

  for (let i = 0; i < parts.length; i++) {
    const part = parts[i];
    const nextPartIsNumber = !Number.isNaN(
      parseInt(parts[i + 1] || lastPart || "", 10),
    );
    if (Array.isArray(current)) {
      const idx = parseInt(part, 10);
      if (current[idx] === undefined || current[idx] === null) {
        current[idx] = nextPartIsNumber ? [] : {};
      }
      current = current[idx] as Record<string, unknown> | unknown[];
    } else {
      if (current[part] === undefined || current[part] === null) {
        current[part] = nextPartIsNumber ? [] : {};
      }
      current = current[part] as Record<string, unknown> | unknown[];
    }
  }

  if (lastPart) {
    if (Array.isArray(current)) {
      current[parseInt(lastPart, 10)] = value;
    } else {
      current[lastPart] = value;
    }
  }

  return nextState;
}

function getErrorMessage(error: unknown, fallback: string): string {
  if (error && typeof error === "object") {
    const err = error as {
      response?: { data?: { message?: string } };
      message?: string;
    };
    if (err.response?.data?.message) return err.response.data.message;
    if (err.message) return err.message;
  }
  return fallback;
}

interface EditorUIProps {
  siteData: TravelSiteData;
  onChange: (key: string, value: unknown) => void;
  onBulkChange: (fields: Record<string, unknown>) => void;
  activePage: EditorPageId;
  setActivePage: (page: EditorPageId) => void;
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
}

function EditorUI({
  siteData,
  onChange,
  onBulkChange,
  activePage,
  setActivePage,
  undo,
  redo,
  canUndo,
  canRedo,
}: EditorUIProps) {
  const { isEditMode, setIsEditMode, setHasUnsavedChanges, isPublishing } =
    useEditMode();

  const [activeSection, setActiveSection] = useState<string | null>(null);
  const [activeSeoPage, setActiveSeoPage] = useState<string>("home");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isMobileSheetOpen, setIsMobileSheetOpen] = useState(false);
  const [previewMode, setPreviewMode] = useState<
    "desktop" | "tablet" | "mobile"
  >("desktop");
  const [previewOverride, setPreviewOverride] = useState<
    "light" | "dark" | null
  >(null);

  const previewColorScheme: "light" | "dark" =
    previewOverride ??
    (siteData.themeMode === "dark"
      ? "dark"
      : siteData.themeMode === "light"
        ? "light"
        : getColorLuminance(siteData.themeBgColor) < 128
          ? "dark"
          : "light");

  const handleSelectPage = (pageId: EditorPageId) => {
    setActivePage(pageId);
    setActiveSeoPage(pageId);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isFullscreen) {
        setIsFullscreen(false);
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
        const target = e.target as HTMLElement | null;
        if (
          target &&
          (target.isContentEditable ||
            target.tagName === "INPUT" ||
            target.tagName === "TEXTAREA")
        ) {
          return;
        }
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isFullscreen, undo, redo]);

  const handleChange = (key: string, value: unknown) => {
    onChange(key, value);
    setHasUnsavedChanges(true);
  };

  const handleBulkChange = (fields: Record<string, unknown>) => {
    onBulkChange(fields);
    setHasUnsavedChanges(true);
  };

  const toggleSection = (section: string) => {
    if (!isSidebarOpen) {
      setIsSidebarOpen(true);
      setActiveSection(section);
    } else {
      setActiveSection(activeSection === section ? null : section);
    }
  };

  const applyPreset = (preset: TravelThemePreset) => {
    setPreviewOverride(preset.mode);
    handleBulkChange({
      themeColor: preset.primary,
      themeSecondaryColor: preset.secondary,
      themeAccentColor: preset.accent,
      themeBgColor: preset.background,
      themeTextColor: preset.text,
      themeMode: preset.mode,
    });
  };

  const resetThemeToDefault = () => {
    setPreviewOverride(null);
    handleBulkChange({
      themeColor: defaultSiteData.themeColor,
      themeSecondaryColor: defaultSiteData.themeSecondaryColor,
      themeAccentColor: defaultSiteData.themeAccentColor,
      themeBgColor: defaultSiteData.themeBgColor,
      themeTextColor: defaultSiteData.themeTextColor,
      themeMode: defaultSiteData.themeMode,
      fontPairing: defaultSiteData.fontPairing,
      cardRadius: defaultSiteData.cardRadius,
    });
  };

  const handleFileUpload = async (
    file: File | undefined,
    onSuccess: (url: string) => void,
    loadingMsg = "Uploading...",
  ) => {
    if (!file) return;
    const toastId = toast.loading(loadingMsg);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await editorApi.uploadImage(formData);
      if (res?.url) {
        onSuccess(res.url);
        toast.success("Upload successful", { id: toastId });
      } else {
        toast.error("Upload failed. Please try again.", { id: toastId });
      }
    } catch (err) {
      toast.error(getErrorMessage(err, "Upload failed."), { id: toastId });
    }
  };

  const handleGlobalSeoChange = (key: string, value: string) => {
    const currentSeo = siteData.seo || defaultSiteData.seo;
    handleChange("seo", { ...currentSeo, [key]: value });
  };

  const handlePageSeoChange = (page: string, key: string, value: string) => {
    const currentSeo = siteData.seo || defaultSiteData.seo;
    const currentPages = currentSeo.pages || defaultSiteData.seo.pages;
    const defaultPageSeo = defaultSiteData.seo.pages[page] || {};
    const currentPageSeo = currentPages[page] || defaultPageSeo;

    handleChange("seo", {
      ...currentSeo,
      pages: {
        ...currentPages,
        [page]: {
          ...defaultPageSeo,
          ...currentPageSeo,
          [key]: value,
        },
      },
    });
  };

  const handlePreviewClick = (e: React.MouseEvent) => {
    if (!isEditMode) return;
    const target = e.target as HTMLElement;

    if (
      target.closest("[data-editor-ui]") ||
      target.closest("[data-preview-interactive]")
    ) {
      return;
    }

    const linkOrBtn = target.closest("a, button, [role='button']");
    if (linkOrBtn) {
      if (
        target.tagName === "INPUT" &&
        (target as HTMLInputElement).type === "file"
      ) {
        return;
      }
      if (target.closest("[contenteditable='true']")) {
        e.preventDefault();
        return;
      }
      e.preventDefault();
      e.stopPropagation();
    }
  };

  const activeFontPairing = getActiveFontPairing(siteData.fontPairing);
  const themeVariables = useMemo(
    () => buildTravelThemeVariables(siteData, previewColorScheme === "dark"),
    [siteData, previewColorScheme],
  );

  const renderAccordionHeader = (
    id: string,
    label: string,
    Icon: React.ComponentType<{ className?: string }>,
    showExpanded: boolean,
  ) => {
    const isActive = activeSection === id;
    return (
      <button
        type="button"
        onClick={() => toggleSection(id)}
        className={`flex items-center transition-colors cursor-pointer text-left ${
          showExpanded
            ? "w-full h-9 rounded-lg justify-between px-3 text-sm font-medium"
            : "w-9 h-9 mx-auto rounded-lg justify-center"
        } ${
          isActive
            ? "text-primary bg-primary/10 font-medium"
            : "text-foreground hover:text-primary hover:bg-muted/60"
        }`}
        title={!showExpanded ? label : undefined}
      >
        <div className={`flex items-center ${showExpanded ? "gap-2.5" : ""}`}>
          <Icon
            className={`shrink-0 size-4 ${
              isActive ? "text-primary" : "text-muted-foreground"
            }`}
          />
          {showExpanded && <span>{label}</span>}
        </div>
        {showExpanded && (
          <ChevronDown
            className={`size-3.5 shrink-0 transition-transform duration-200 ${
              isActive ? "rotate-180 text-primary" : "text-muted-foreground"
            }`}
          />
        )}
      </button>
    );
  };

  const renderSettingsContent = (isDrawer = false) => {
    const showExpanded = isDrawer || isSidebarOpen;
    const seoPages = siteData.seo?.pages || defaultSiteData.seo.pages;

    return (
      <div className="flex-1 min-h-0 flex flex-col h-full w-full overflow-hidden">
        {!isDrawer && (
          <div
            className={`h-12 border-b border-border/60 flex items-center shrink-0 px-4 bg-card ${
              showExpanded ? "justify-between" : "justify-center"
            }`}
          >
            <div className="flex items-center gap-2 min-w-0">
              <Settings className="w-4 h-4 text-foreground/80 shrink-0" />
              {showExpanded && (
                <span className="font-semibold text-sm text-foreground tracking-tight whitespace-nowrap">
                  Editor Settings
                </span>
              )}
            </div>
          </div>
        )}

        <div
          className={`flex-1 min-h-0 overflow-y-auto overflow-x-hidden flex flex-col gap-3 ${
            showExpanded ? "p-4" : "p-2 items-center"
          }`}
        >
          {showExpanded && (
            <div className="bg-primary/5 border border-primary/10 rounded-xl p-3.5 text-sm flex gap-2.5 items-start">
              <Info className="w-4 h-4 text-primary shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold mb-1 text-primary text-xs tracking-wider uppercase">
                  How to Edit
                </p>
                <ul className="list-disc pl-4 space-y-1 text-xs text-muted-foreground">
                  <li>
                    Click directly on any <b>text</b> to edit it inline.
                  </li>
                  <li>
                    Click any <b>image</b> to upload a replacement.
                  </li>
                </ul>
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            {/* 0. Home Page Sections */}
            {activePage === "home" && (
              <div>
                {renderAccordionHeader(
                  "sections",
                  "Page Sections",
                  Layers,
                  showExpanded,
                )}
                {showExpanded && activeSection === "sections" && (
                  <div className="py-3 px-1 space-y-2">
                    <p className="text-[11px] text-muted-foreground px-1 leading-relaxed">
                      Show or hide homepage sections for public visitors.
                    </p>
                    <div className="space-y-1.5">
                      {HOME_SECTIONS.map((item) => {
                        const isHidden = Boolean(
                          siteData.hiddenSections?.[item.key] === true,
                        );
                        return (
                          <div
                            key={item.key}
                            className={`flex items-center justify-between p-2 rounded-xl border text-xs transition-colors ${
                              isHidden
                                ? "bg-amber-500/5 border-amber-500/30 text-muted-foreground"
                                : "bg-card border-border/60 text-foreground font-medium"
                            }`}
                          >
                            <span className="truncate pr-2">{item.label}</span>
                            <button
                              type="button"
                              onClick={() => {
                                const nextHidden = {
                                  ...(siteData.hiddenSections || {}),
                                  [item.key]: !isHidden,
                                };
                                handleChange("hiddenSections", nextHidden);
                              }}
                              className={`p-1.5 rounded-lg transition-colors cursor-pointer shrink-0 ${
                                isHidden
                                  ? "bg-amber-500/10 text-amber-600 hover:bg-amber-500/20"
                                  : "bg-muted text-muted-foreground hover:text-foreground"
                              }`}
                              title={
                                isHidden
                                  ? "Show section on public site"
                                  : "Hide section from public site"
                              }
                            >
                              {isHidden ? (
                                <EyeOff className="w-3.5 h-3.5" />
                              ) : (
                                <Eye className="w-3.5 h-3.5 text-primary" />
                              )}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* 1. Theme Colors & Presets */}
            <div>
              {renderAccordionHeader(
                "theme",
                "Theme Colors",
                Palette,
                showExpanded,
              )}
              {showExpanded && activeSection === "theme" && (
                <div className="py-3 px-1 sm:px-2 space-y-6">
                  {/* Presets Section (2-column grid matching coaching/realestate) */}
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                        Presets
                      </label>
                      <button
                        type="button"
                        onClick={resetThemeToDefault}
                        className="inline-flex items-center gap-1 text-[11px] text-primary hover:underline"
                      >
                        <RotateCcw className="w-3 h-3" />
                        Reset
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {TRAVEL_THEME_PRESETS.map((preset) => {
                        const isActive =
                          siteData.themeColor.toLowerCase() ===
                            preset.primary.toLowerCase() &&
                          siteData.themeBgColor.toLowerCase() ===
                            preset.background.toLowerCase();

                        return (
                          <Tooltip key={preset.id} delayDuration={200}>
                            <TooltipTrigger asChild>
                              <button
                                type="button"
                                onClick={() => applyPreset(preset)}
                                className={`relative flex items-center gap-2 p-2 border rounded-lg text-left text-xs transition-all truncate ${
                                  isActive
                                    ? "border-primary bg-primary/20 ring-2 ring-primary ring-offset-1 ring-offset-background shadow-md"
                                    : "border-border/60 hover:bg-muted/50 hover:border-primary/50"
                                }`}
                              >
                                <div className="flex -space-x-1.5 shrink-0">
                                  <span
                                    className="w-3.5 h-3.5 rounded-full border border-background shadow-sm"
                                    style={{ backgroundColor: preset.primary }}
                                  />
                                  <span
                                    className="w-3.5 h-3.5 rounded-full border border-background shadow-sm"
                                    style={{ backgroundColor: preset.secondary }}
                                  />
                                  <span
                                    className="w-3.5 h-3.5 rounded-full border border-background shadow-sm"
                                    style={{ backgroundColor: preset.accent }}
                                  />
                                </div>
                                <span className="truncate font-medium text-foreground">
                                  {preset.name}
                                </span>
                              </button>
                            </TooltipTrigger>
                            <TooltipContent
                              variant="light"
                              side="top"
                              className="z-[10002]"
                            >
                              <span className="font-semibold">{preset.name}</span>
                              <span className="text-muted-foreground">
                                {" "}
                                · {preset.tagline}
                              </span>
                            </TooltipContent>
                          </Tooltip>
                        );
                      })}
                    </div>
                  </div>

                  {/* Custom Colors */}
                  <div className="space-y-3">
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1 block">
                      Custom Colors
                    </label>
                    {(
                      [
                        {
                          key: "themeColor",
                          label: "Primary",
                          value: siteData.themeColor,
                        },
                        {
                          key: "themeSecondaryColor",
                          label: "Secondary",
                          value: siteData.themeSecondaryColor,
                        },
                        {
                          key: "themeAccentColor",
                          label: "Accent",
                          value: siteData.themeAccentColor,
                        },
                        {
                          key: "themeBgColor",
                          label: "Background",
                          value: siteData.themeBgColor,
                        },
                        {
                          key: "themeTextColor",
                          label: "Text",
                          value: siteData.themeTextColor,
                        },
                      ] as const
                    ).map((colorField) => (
                      <div
                        key={colorField.key}
                        className="flex items-center justify-between p-2.5 sm:p-3 border border-border/50 rounded-xl bg-muted/20 hover:border-primary/30 transition-all"
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className="relative w-8 h-8 rounded-lg border border-white/10 shadow-inner shrink-0 overflow-hidden"
                            style={{ backgroundColor: colorField.value }}
                          >
                            <input
                              type="color"
                              value={colorField.value}
                              onChange={(e) => {
                                if (colorField.key === "themeBgColor") {
                                  setPreviewOverride(null);
                                }
                                handleChange(colorField.key, e.target.value);
                              }}
                              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                            />
                          </div>
                          <span className="text-sm font-medium text-foreground">
                            {colorField.label}
                          </span>
                        </div>
                        <span className="text-xs font-mono text-muted-foreground uppercase">
                          {colorField.value}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Default Appearance Mode */}
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block">
                      Default Appearance
                    </label>
                    <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-muted/50 border border-border/50">
                      {(
                        [
                          {
                            id: "system",
                            label: "Default",
                            title: "System default (follows visitor light/dark)",
                            Icon: Laptop,
                          },
                          {
                            id: "light",
                            label: "Light",
                            title: "Always Light",
                            Icon: Sun,
                          },
                          {
                            id: "dark",
                            label: "Dark",
                            title: "Always Dark",
                            Icon: Moon,
                          },
                        ] as const
                      ).map(({ id, label, title, Icon }) => {
                        const selected = (siteData.themeMode || "system") === id;
                        return (
                          <Tooltip key={id} delayDuration={200}>
                            <TooltipTrigger asChild>
                              <button
                                type="button"
                                onClick={() => {
                                  setPreviewOverride(null);
                                  handleChange("themeMode", id);
                                }}
                                className={`flex items-center justify-center gap-1 py-1.5 px-1.5 rounded-lg text-[11px] font-medium whitespace-nowrap transition-all ${
                                  selected
                                    ? "bg-background text-foreground shadow-xs border border-border/50"
                                    : "text-muted-foreground hover:text-foreground"
                                }`}
                              >
                                <Icon className="w-3.5 h-3.5" />
                                <span>{label}</span>
                              </button>
                            </TooltipTrigger>
                            <TooltipContent
                              variant="light"
                              side="top"
                              className="z-[10002]"
                            >
                              {title}
                            </TooltipContent>
                          </Tooltip>
                        );
                      })}
                    </div>
                  </div>

                  {/* Card & Button Radius Preference */}
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block">
                      Corner Style
                    </label>
                    <div className="grid grid-cols-3 gap-1.5">
                      {(
                        [
                          { id: "sharp", label: "Sharp" },
                          { id: "soft", label: "Default (Soft)" },
                          { id: "rounded", label: "Plush" },
                        ] as const
                      ).map((opt) => {
                        const selected =
                          (siteData.cardRadius || "soft") === opt.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => handleChange("cardRadius", opt.id)}
                            className={`py-1.5 px-1.5 rounded-lg border text-[11px] font-medium whitespace-nowrap transition-all ${
                              selected
                                ? "border-primary bg-primary/10 text-primary"
                                : "border-border/60 text-muted-foreground hover:text-foreground"
                            }`}
                          >
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* 2. Typography & Fonts */}
            <div>
              {renderAccordionHeader(
                "typography",
                "Typography & Fonts",
                Type,
                showExpanded,
              )}
              {showExpanded && activeSection === "typography" && (
                <div className="py-3 px-1 space-y-3">
                  <p className="text-[11px] text-muted-foreground">
                    Choose an editorial font pairing across all travel pages.
                  </p>
                  <div className="space-y-2">
                    {fontPairings.map((pairing) => {
                      const isSelected =
                        (siteData.fontPairing || "editorial") === pairing.id;
                      return (
                        <button
                          key={pairing.id}
                          type="button"
                          onClick={() =>
                            handleChange("fontPairing", pairing.id)
                          }
                          className={`w-full text-left p-3 rounded-xl border transition-all ${
                            isSelected
                              ? "border-primary bg-primary/10 ring-1 ring-primary shadow-xs"
                              : "border-border/60 hover:bg-muted/40"
                          }`}
                        >
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-xs font-bold text-foreground">
                              {pairing.name}
                            </span>
                            {isSelected && (
                              <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-primary text-primary-foreground">
                                Active
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-primary font-medium mb-0.5">
                            {pairing.subtitle}
                          </div>
                          <p className="text-[11px] text-muted-foreground">
                            {pairing.description}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* 3. Brand Identity & Header/Footer */}
            <div>
              {renderAccordionHeader(
                "brand",
                "Brand Logo",
                ImageIcon,
                showExpanded,
              )}
              {showExpanded && activeSection === "brand" && (
                <div className="py-3 px-1 space-y-4">
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-1.5">
                      Agency Name
                    </label>
                    <input
                      type="text"
                      value={siteData.brandName || ""}
                      onChange={(e) =>
                        handleChange("brandName", e.target.value)
                      }
                      className="w-full px-3 py-2 text-sm border border-border/60 bg-background rounded-lg"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                        Brand Logo
                      </label>
                      {siteData.brandLogo && (
                        <button
                          type="button"
                          onClick={() => handleChange("brandLogo", "")}
                          className="text-[11px] text-destructive hover:underline"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        void handleFileUpload(
                          e.target.files?.[0],
                          (url) => handleChange("brandLogo", url),
                          "Uploading logo...",
                        );
                      }}
                      className="w-full px-3 py-2 text-xs border border-border/60 bg-muted/30 rounded-lg"
                    />
                    {siteData.brandLogo && (
                      <div className="mt-2 p-2 border rounded-lg bg-muted/30 flex justify-center">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={siteData.brandLogo}
                          alt="Brand logo preview"
                          className="max-h-12 object-contain"
                        />
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1 flex justify-between">
                      <span>Logo Height</span>
                      <span>{siteData.logoHeight || 32}px</span>
                    </label>
                    <input
                      type="range"
                      min={16}
                      max={100}
                      value={siteData.logoHeight || 32}
                      onChange={(e) =>
                        handleChange("logoHeight", parseInt(e.target.value, 10))
                      }
                      className="w-full accent-primary"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1 flex justify-between items-center">
                      <span>Logo Width</span>
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-mono">
                          {siteData.logoWidth
                            ? `${siteData.logoWidth}px`
                            : "Auto"}
                        </span>
                        {siteData.logoWidth && (
                          <button
                            type="button"
                            onClick={() => handleChange("logoWidth", undefined)}
                            className="text-[10px] text-primary hover:underline"
                          >
                            Reset
                          </button>
                        )}
                      </div>
                    </label>
                    <input
                      type="range"
                      min={40}
                      max={260}
                      value={siteData.logoWidth || 140}
                      onChange={(e) =>
                        handleChange("logoWidth", parseInt(e.target.value, 10))
                      }
                      className="w-full accent-primary"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-1.5">
                      Header CTA Label
                    </label>
                    <input
                      type="text"
                      value={siteData.navCtaText || ""}
                      onChange={(e) =>
                        handleChange("navCtaText", e.target.value)
                      }
                      className="w-full px-3 py-2 text-sm border border-border/60 bg-background rounded-lg"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block mb-1.5">
                      Header CTA Path
                    </label>
                    <input
                      type="text"
                      value={siteData.navCtaUrl || ""}
                      onChange={(e) =>
                        handleChange("navCtaUrl", e.target.value)
                      }
                      className="w-full px-3 py-2 text-sm border border-border/60 bg-background rounded-lg"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* 4. SEO Settings */}
            <div>
              {renderAccordionHeader("seo", "SEO Settings", Globe, showExpanded)}
              {showExpanded && activeSection === "seo" && (
                <div className="py-3 px-1 space-y-5">
                  <div className="space-y-3">
                    <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider border-b pb-1">
                      Global Defaults
                    </h4>
                    <div>
                      <label className="text-xs text-muted-foreground block mb-1">
                        Title Template (%s for page title)
                      </label>
                      <input
                        type="text"
                        value={siteData.seo?.titleTemplate || ""}
                        onChange={(e) =>
                          handleGlobalSeoChange("titleTemplate", e.target.value)
                        }
                        placeholder="%s | Atlas & Tide"
                        className="w-full px-3 py-2 text-sm border border-border/60 bg-background rounded-lg"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-muted-foreground block mb-1">
                        Default Meta Description
                      </label>
                      <textarea
                        rows={3}
                        value={siteData.seo?.defaultMetaDescription || ""}
                        onChange={(e) =>
                          handleGlobalSeoChange(
                            "defaultMetaDescription",
                            e.target.value,
                          )
                        }
                        className="w-full px-3 py-2 text-sm border border-border/60 bg-background rounded-lg resize-y"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-muted-foreground block mb-1">
                        Favicon Upload
                      </label>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          void handleFileUpload(
                            e.target.files?.[0],
                            (url) => handleGlobalSeoChange("favicon", url),
                            "Uploading favicon...",
                          );
                        }}
                        className="w-full px-3 py-2 text-xs border border-border/60 rounded-lg"
                      />
                      {siteData.seo?.favicon && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={siteData.seo.favicon}
                          alt="Favicon"
                          className="h-8 mt-2 border rounded p-1 bg-white"
                        />
                      )}
                    </div>
                  </div>

                  <div className="space-y-3 pt-3 border-t">
                    <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider border-b pb-1">
                      Per-Page SEO
                    </h4>
                    <select
                      value={activeSeoPage}
                      onChange={(e) => setActiveSeoPage(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-border/60 rounded-lg bg-background"
                    >
                      {EDITOR_PAGES.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.label}
                        </option>
                      ))}
                    </select>
                    <div>
                      <label className="text-xs text-muted-foreground block mb-1">
                        Page Title
                      </label>
                      <input
                        type="text"
                        value={seoPages[activeSeoPage]?.title || ""}
                        onChange={(e) =>
                          handlePageSeoChange(
                            activeSeoPage,
                            "title",
                            e.target.value,
                          )
                        }
                        className="w-full px-3 py-2 text-sm border border-border/60 rounded-lg bg-background"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-muted-foreground block mb-1">
                        Meta Description
                      </label>
                      <textarea
                        rows={2}
                        value={seoPages[activeSeoPage]?.description || ""}
                        onChange={(e) =>
                          handlePageSeoChange(
                            activeSeoPage,
                            "description",
                            e.target.value,
                          )
                        }
                        className="w-full px-3 py-2 text-sm border border-border/60 rounded-lg bg-background"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-muted-foreground block mb-1">
                        OG Title
                      </label>
                      <input
                        type="text"
                        value={seoPages[activeSeoPage]?.ogTitle || ""}
                        onChange={(e) =>
                          handlePageSeoChange(
                            activeSeoPage,
                            "ogTitle",
                            e.target.value,
                          )
                        }
                        className="w-full px-3 py-2 text-sm border border-border/60 rounded-lg bg-background"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-muted-foreground block mb-1">
                        OG Description
                      </label>
                      <textarea
                        rows={2}
                        value={seoPages[activeSeoPage]?.ogDescription || ""}
                        onChange={(e) =>
                          handlePageSeoChange(
                            activeSeoPage,
                            "ogDescription",
                            e.target.value,
                          )
                        }
                        className="w-full px-3 py-2 text-sm border border-border/60 rounded-lg bg-background"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-muted-foreground block mb-1">
                        OG Image
                      </label>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          void handleFileUpload(
                            e.target.files?.[0],
                            (url) =>
                              handlePageSeoChange(
                                activeSeoPage,
                                "ogImage",
                                url,
                              ),
                            "Uploading OG image...",
                          );
                        }}
                        className="w-full px-3 py-2 text-xs border border-border/60 rounded-lg"
                      />
                      {seoPages[activeSeoPage]?.ogImage && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={seoPages[activeSeoPage].ogImage}
                          alt="OG Preview"
                          className="h-16 mt-2 border rounded object-cover w-full"
                        />
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* 5. Custom Scripts */}
            <div>
              {renderAccordionHeader(
                "scripts",
                "Custom Scripts",
                Code,
                showExpanded,
              )}
              {showExpanded && activeSection === "scripts" && (
                <div className="py-3 px-1 space-y-3">
                  <p className="text-xs text-muted-foreground">
                    Add analytics or concierge widget scripts (Google Analytics,
                    Meta Pixel, etc.).
                  </p>
                  {(
                    [
                      { key: "head", label: "Head Scripts", placeholder: "<script>...</script>" },
                      {
                        key: "bodyStart",
                        label: "Body (Start) Scripts",
                        placeholder: "<noscript>...</noscript>",
                      },
                      {
                        key: "bodyEnd",
                        label: "Body (End) Scripts",
                        placeholder: "<script>...</script>",
                      },
                    ] as const
                  ).map((field) => (
                    <div key={field.key} className="space-y-1.5">
                      <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block">
                        {field.label}
                      </label>
                      <textarea
                        value={siteData.customScripts?.[field.key] || ""}
                        onChange={(e) =>
                          handleChange("customScripts", {
                            ...(siteData.customScripts || defaultSiteData.customScripts),
                            [field.key]: e.target.value,
                          })
                        }
                        placeholder={field.placeholder}
                        className="w-full px-3 py-2 text-xs font-mono border border-border/60 bg-muted/30 rounded-lg h-24 resize-y"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <>
      <div
        className={`w-full h-full flex flex-col min-h-0 bg-background overflow-hidden relative ${
          isFullscreen ? "!h-screen fixed inset-0 z-[9999]" : ""
        }`}
      >
        {/* Top Editor Toolbar */}
        <header className="h-12 w-full border-b border-border/60 bg-background/95 backdrop-blur-sm flex items-center justify-between px-3 sm:px-5 shrink-0 z-10">
          {/* Desktop Page Tabs */}
          <nav className="hidden lg:flex items-center h-full">
            {EDITOR_PAGES.map((p) => {
              const isActive = activePage === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handleSelectPage(p.id)}
                  className={`relative h-full px-3.5 text-xs font-medium transition-colors cursor-pointer flex items-center ${
                    isActive
                      ? "text-primary font-semibold after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[2px] after:bg-primary"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/30"
                  }`}
                >
                  {p.label}
                </button>
              );
            })}
          </nav>

          {/* Mobile Page Select */}
          <div className="flex lg:hidden items-center gap-1 min-w-0">
            <Select
              value={activePage}
              onValueChange={(val) => handleSelectPage(val as EditorPageId)}
            >
              <SelectTrigger className="h-8 text-xs font-medium w-[140px] px-2 bg-background border-border/60">
                <SelectValue placeholder="Select page" />
              </SelectTrigger>
              <SelectContent>
                {EDITOR_PAGES.map((p) => (
                  <SelectItem key={p.id} value={p.id} className="text-xs">
                    {p.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {/* Preview Light / Dark Toggle */}
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={() =>
                setPreviewOverride(
                  previewColorScheme === "dark" ? "light" : "dark",
                )
              }
              className="w-7 h-7 rounded-md text-muted-foreground hover:text-foreground"
              title={`Preview ${previewColorScheme === "dark" ? "Light" : "Dark"} Mode`}
            >
              {previewColorScheme === "dark" ? (
                <Sun className="w-3.5 h-3.5" />
              ) : (
                <Moon className="w-3.5 h-3.5" />
              )}
            </Button>

            {/* Viewport Switcher */}
            <div className="hidden sm:flex items-center p-0.5 rounded-lg bg-muted/40 border border-border/40">
              {(
                [
                  { mode: "desktop", label: "Desktop View", Icon: Monitor },
                  { mode: "tablet", label: "Tablet View", Icon: Tablet },
                  { mode: "mobile", label: "Mobile View", Icon: Smartphone },
                ] as const
              ).map(({ mode, label, Icon }) => (
                <Button
                  key={mode}
                  type="button"
                  variant="ghost"
                  size="icon"
                  className={`w-7 h-7 rounded-md ${
                    previewMode === mode
                      ? "bg-background text-foreground shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                  onClick={() => setPreviewMode(mode)}
                  title={label}
                >
                  <Icon className="w-3.5 h-3.5" />
                </Button>
              ))}
            </div>

            <div className="hidden md:block h-4 w-px bg-border/50 mx-0.5" />

            {/* Undo / Redo */}
            <div className="hidden md:flex items-center gap-0.5">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="w-7 h-7 rounded-md text-muted-foreground hover:text-foreground disabled:opacity-30"
                onClick={undo}
                disabled={!canUndo}
                title="Undo (Ctrl+Z)"
              >
                <Undo2 className="w-3.5 h-3.5" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="w-7 h-7 rounded-md text-muted-foreground hover:text-foreground disabled:opacity-30"
                onClick={redo}
                disabled={!canRedo}
                title="Redo (Ctrl+Shift+Z)"
              >
                <Redo2 className="w-3.5 h-3.5" />
              </Button>
            </div>

            <div className="hidden sm:block h-4 w-px bg-border/50 mx-0.5" />

            {/* Open Live Website */}
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="hidden sm:inline-flex w-7 h-7 rounded-md text-muted-foreground hover:text-foreground"
              onClick={() => window.open(window.location.origin, "_blank")}
              title="Preview Public Website"
            >
              <ExternalLink className="w-3.5 h-3.5" />
            </Button>

            {/* Secondary Actions Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="w-7 h-7 rounded-md text-muted-foreground hover:text-foreground"
                >
                  <MoreVertical className="w-3.5 h-3.5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem
                  onClick={() => window.open(window.location.origin, "_blank")}
                  className="sm:hidden"
                >
                  <ExternalLink className="w-4 h-4 mr-2" />
                  Preview Public Site
                </DropdownMenuItem>
                <DropdownMenuItem onClick={undo} disabled={!canUndo}>
                  <Undo2 className="w-4 h-4 mr-2" />
                  Undo
                </DropdownMenuItem>
                <DropdownMenuItem onClick={redo} disabled={!canRedo}>
                  <Redo2 className="w-4 h-4 mr-2" />
                  Redo
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => setIsEditMode(!isEditMode)}>
                  {isEditMode ? (
                    <PenOff className="w-4 h-4 mr-2" />
                  ) : (
                    <Pen className="w-4 h-4 mr-2" />
                  )}
                  {isEditMode ? "Preview Mode (Hide Guides)" : "Enable Editing"}
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => setIsFullscreen(!isFullscreen)}
                >
                  {isFullscreen ? (
                    <Minimize className="w-4 h-4 mr-2" />
                  ) : (
                    <Maximize className="w-4 h-4 mr-2" />
                  )}
                  {isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Mobile Settings Drawer Trigger */}
            {isEditMode && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setIsMobileSheetOpen(true)}
                className="lg:hidden w-7 h-7 text-primary"
                title="Editor Settings"
              >
                <Settings className="w-3.5 h-3.5" />
              </Button>
            )}

            {/* Publish Button */}
            <Button
              type="button"
              onClick={() => {
                const saveBarBtn = document.getElementById("hidden-publish-btn");
                if (saveBarBtn) saveBarBtn.click();
                else window.dispatchEvent(new Event("trigger-publish"));
              }}
              disabled={isPublishing}
              className="bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-semibold h-7.5 px-3 rounded-md shadow-xs flex items-center gap-1.5 ml-1"
            >
              {isPublishing ? (
                <>
                  <Loader2 className="animate-spin h-3.5 w-3.5" />
                  <span>Publishing...</span>
                </>
              ) : (
                <>
                  <Globe className="w-3.5 h-3.5" />
                  <span>Publish</span>
                </>
              )}
            </Button>

            {/* Desktop Sidebar Toggle */}
            {isEditMode && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                className="hidden lg:inline-flex w-7 h-7 rounded-md text-muted-foreground hover:text-foreground ml-0.5"
                title={isSidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
              >
                {isSidebarOpen ? (
                  <PanelRightClose className="w-4 h-4" />
                ) : (
                  <PanelRightOpen className="w-4 h-4 text-primary" />
                )}
              </Button>
            )}
          </div>
        </header>

        {/* Main Workspace: Live Canvas + Docked Right Sidebar */}
        <div className="flex flex-col lg:flex-row flex-1 min-h-0 h-full w-full min-w-0 overflow-hidden relative">
          <div className="flex flex-col flex-1 min-w-0 min-h-0 h-full overflow-hidden relative bg-muted/15">
            {isFullscreen && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsFullscreen(false)}
                className="fixed top-4 right-4 z-[10000] bg-background/80 backdrop-blur-sm border shadow-md"
              >
                <Minimize className="w-4 h-4 mr-2" />
                Exit Fullscreen
              </Button>
            )}

            <div
              onClickCapture={handlePreviewClick}
              className={`flex-1 h-full min-h-0 w-full relative z-0 isolate overflow-hidden flex flex-col ${
                previewMode !== "desktop"
                  ? "items-center justify-center bg-muted/30 p-4"
                  : ""
              }`}
            >
              <div
                className={`overflow-hidden flex flex-col relative h-full transition-all duration-200 [transform:translateZ(0)] isolate ${
                  previewMode === "desktop"
                    ? "w-full flex-1 min-h-0"
                    : previewMode === "tablet"
                      ? "w-[768px] max-w-full shadow-2xl border border-border/60 rounded-xl"
                      : "w-[375px] max-w-full shadow-2xl border border-border/60 rounded-xl"
                }`}
              >
                <div
                  className={`w-full flex-1 overflow-y-auto overflow-x-hidden travel-theme-wrapper website-editor-preview-container min-h-0 flex flex-col ${
                    previewMode === "mobile"
                      ? "is-mobile-preview"
                      : previewMode === "tablet"
                        ? "is-tablet-preview"
                        : ""
                  } ${previewColorScheme === "dark" ? "dark" : ""}`}
                  style={{
                    ...(themeVariables as React.CSSProperties),
                    fontFamily: activeFontPairing.bodyFont,
                    backgroundColor:
                      previewColorScheme === "dark"
                        ? themeVariables["--color-dark-surface"]
                        : themeVariables["--color-light-surface"],
                    color:
                      previewColorScheme === "dark"
                        ? themeVariables["--color-dark-on-surface"]
                        : themeVariables["--color-light-on-surface"],
                  }}
                >
                  <Navbar />
                  <div className="flex-1 flex flex-col">
                    {activePage === "home" && <HomePageClient />}
                    {activePage === "packages" && <PackagesExplorer />}
                    {activePage === "destinations" && (
                      <DestinationsPageClient />
                    )}
                    {activePage === "about" && <AboutPageClient />}
                    {activePage === "blog" && <BlogPageClient />}
                    {activePage === "custom-trip" && <CustomTripPageClient />}
                    {activePage === "privacy" && (
                      <LegalPageClient type="privacy" />
                    )}
                    {activePage === "terms" && <LegalPageClient type="terms" />}
                    {activePage === "cancellation" && (
                      <LegalPageClient type="cancellation" />
                    )}
                  </div>
                  <Footer />
                </div>
              </div>
            </div>
          </div>

          {isEditMode && (
            <aside
              data-editor-ui="true"
              className={`hidden lg:flex transition-[width] duration-200 relative flex-col shrink-0 bg-background border-l border-border/60 self-stretch h-full min-h-0 z-10 ${
                isSidebarOpen ? "w-80" : "w-12"
              }`}
            >
              {renderSettingsContent(false)}
            </aside>
          )}

          {isEditMode && (
            <Sheet open={isMobileSheetOpen} onOpenChange={setIsMobileSheetOpen}>
              <SheetContent
                side="right"
                className="w-full sm:max-w-md p-0 flex flex-col z-[10001] bg-card"
              >
                <SheetHeader className="p-4 border-b">
                  <SheetTitle className="flex items-center gap-2 text-base">
                    <Settings className="w-5 h-5 text-primary" />
                    Editor Settings
                  </SheetTitle>
                  <SheetDescription className="sr-only">
                    Customize travel website theme preferences, typography, SEO,
                    and page sections
                  </SheetDescription>
                </SheetHeader>
                <div className="flex-1 overflow-y-auto">
                  {renderSettingsContent(true)}
                </div>
              </SheetContent>
            </Sheet>
          )}
        </div>
      </div>
      <SaveBar />
    </>
  );
}

export default function WebsiteEditorClient({
  initialSiteData,
}: {
  initialSiteData?: Record<string, unknown> | null;
}) {
  const hasInitialData = Boolean(
    initialSiteData && Object.keys(initialSiteData).length > 0,
  );
  const [activePage, setActivePage] = useState<EditorPageId>("home");
  const [isLoading, setIsLoading] = useState(!hasInitialData);

  const initialMerged = useMemo(
    () => mergeTravelSiteData(initialSiteData),
    [initialSiteData],
  );

  const [siteData, setSiteData] = useState<TravelSiteData>(initialMerged);
  const [historyState, setHistoryState] = useState<{
    history: TravelSiteData[];
    index: number;
  }>({
    history: [initialMerged],
    index: 0,
  });

  useEffect(() => {
    if (hasInitialData) {
      return;
    }

    let cancelled = false;
    const fetchSiteData = async () => {
      try {
        let site = "";
        if (typeof window !== "undefined") {
          const hostname = window.location.hostname.toLowerCase();
          if (
            hostname &&
            hostname !== "localhost" &&
            hostname !== "127.0.0.1" &&
            hostname !== "justinminute.com"
          ) {
            site = hostname.split(".")[0];
          }
        }
        const tenantData = await editorApi.getSiteData(site, "draft");
        if (!cancelled && tenantData && Object.keys(tenantData).length > 0) {
          const merged = mergeTravelSiteData(tenantData);
          setSiteData(merged);
          setHistoryState({ history: [merged], index: 0 });
        }
      } catch (err) {
        console.error("Failed to fetch travel site data:", err);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    void fetchSiteData();
    return () => {
      cancelled = true;
    };
  }, [hasInitialData]);

  const pushToHistory = useCallback((newState: TravelSiteData) => {
    setHistoryState((prev) => {
      const sliced = prev.history.slice(0, prev.index + 1);
      sliced.push(newState);
      return { history: sliced, index: sliced.length - 1 };
    });
  }, []);

  const handleChange = useCallback(
    (key: string, value: unknown) => {
      setSiteData((prev) => {
        const nextState = setNestedPath(
          prev,
          key,
          value,
        ) as TravelSiteData;
        setTimeout(() => pushToHistory(nextState), 0);
        return nextState;
      });
    },
    [pushToHistory],
  );

  const handleBulkChange = useCallback(
    (fields: Record<string, unknown>) => {
      setSiteData((prev) => {
        let nextState: Record<string, unknown> = prev;
        for (const [key, val] of Object.entries(fields)) {
          nextState = setNestedPath(nextState, key, val);
        }
        const typedNext = nextState as TravelSiteData;
        setTimeout(() => pushToHistory(typedNext), 0);
        return typedNext;
      });
    },
    [pushToHistory],
  );

  const undo = useCallback(() => {
    setHistoryState((prev) => {
      if (prev.index <= 0) return prev;
      const newIndex = prev.index - 1;
      setSiteData(prev.history[newIndex]);
      return { ...prev, index: newIndex };
    });
  }, []);

  const redo = useCallback(() => {
    setHistoryState((prev) => {
      if (prev.index >= prev.history.length - 1) return prev;
      const newIndex = prev.index + 1;
      setSiteData(prev.history[newIndex]);
      return { ...prev, index: newIndex };
    });
  }, []);

  if (isLoading) {
    return (
      <div className="flex h-[calc(100vh-100px)] items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <EditModeProvider
      initialEditMode
      siteData={siteData}
      updateSiteData={handleChange}
      activePage={activePage}
    >
      <EditorUI
        siteData={siteData}
        onChange={handleChange}
        onBulkChange={handleBulkChange}
        activePage={activePage}
        setActivePage={setActivePage}
        undo={undo}
        redo={redo}
        canUndo={historyState.index > 0}
        canRedo={historyState.index < historyState.history.length - 1}
      />
    </EditModeProvider>
  );
}
