"use client";

import * as React from "react";
import MuiTypography, {
  type TypographyProps as MuiTypographyProps,
} from "@mui/material/Typography";

// ─── Types ─────────────────────────────────────────────────────────────────────

export type TypographyVariant =
  | "heading-h1"
  | "heading-h2"
  | "heading-h3"
  | "paragraph-1"
  | "paragraph-2"
  | "paragraph-3"
  | "subtitle-1"
  | "subtitle-2"
  | "subtitle-3"
  | "subtitle-4"
  | "subtitle-5";

export type SubtitleWeight = "medium" | "semibold" | "bold" | "slanted";

export interface TypographyProps
  extends Omit<MuiTypographyProps, "variant"> {
  variant?: TypographyVariant;
  /** For subtitle variants, controls the weight style */
  subtitleWeight?: SubtitleWeight;
}

// ─── Style Map ─────────────────────────────────────────────────────────────────

const HEADING_STYLES: Record<
  "heading-h1" | "heading-h2" | "heading-h3",
  React.CSSProperties
> = {
  "heading-h1": { fontSize: 32, lineHeight: "48px", fontWeight: 700 },
  "heading-h2": { fontSize: 24, lineHeight: "32px", fontWeight: 700 },
  "heading-h3": { fontSize: 20, lineHeight: "24px", fontWeight: 700 },
};

const PARAGRAPH_STYLES: Record<
  "paragraph-1" | "paragraph-2" | "paragraph-3",
  React.CSSProperties
> = {
  "paragraph-1": { fontSize: 16, lineHeight: "20px", fontWeight: 400 },
  "paragraph-2": { fontSize: 14, lineHeight: "16px", fontWeight: 400 },
  "paragraph-3": { fontSize: 12, lineHeight: "14px", fontWeight: 400 },
};

const SUBTITLE_BASE_STYLES: Record<
  "subtitle-1" | "subtitle-2" | "subtitle-3" | "subtitle-4" | "subtitle-5",
  { fontSize: number; lineHeight: string }
> = {
  "subtitle-1": { fontSize: 18, lineHeight: "20px" },
  "subtitle-2": { fontSize: 16, lineHeight: "18px" },
  "subtitle-3": { fontSize: 14, lineHeight: "16px" },
  "subtitle-4": { fontSize: 12, lineHeight: "14px" },
  "subtitle-5": { fontSize: 10, lineHeight: "12px" },
};

const SUBTITLE_WEIGHT_MAP: Record<SubtitleWeight, React.CSSProperties> = {
  medium: { fontWeight: 500, fontStyle: "normal" },
  semibold: { fontWeight: 600, fontStyle: "normal" },
  bold: { fontWeight: 700, fontStyle: "normal" },
  slanted: { fontWeight: 500, fontStyle: "italic" },
};

const VARIANT_TO_MUI: Record<TypographyVariant, MuiTypographyProps["variant"]> =
  {
    "heading-h1": "h1",
    "heading-h2": "h2",
    "heading-h3": "h3",
    "paragraph-1": "body1",
    "paragraph-2": "body2",
    "paragraph-3": "caption",
    "subtitle-1": "subtitle1",
    "subtitle-2": "subtitle2",
    "subtitle-3": "subtitle2",
    "subtitle-4": "caption",
    "subtitle-5": "caption",
  };

function resolveStyles(
  variant: TypographyVariant,
  subtitleWeight: SubtitleWeight
): React.CSSProperties {
  if (variant in HEADING_STYLES) {
    return HEADING_STYLES[variant as keyof typeof HEADING_STYLES];
  }
  if (variant in PARAGRAPH_STYLES) {
    return PARAGRAPH_STYLES[variant as keyof typeof PARAGRAPH_STYLES];
  }
  const base =
    SUBTITLE_BASE_STYLES[variant as keyof typeof SUBTITLE_BASE_STYLES];
  return { ...base, ...SUBTITLE_WEIGHT_MAP[subtitleWeight] };
}

// ─── Component ─────────────────────────────────────────────────────────────────

export const Typography = React.forwardRef<
  HTMLElement,
  TypographyProps
>(function Typography(
  {
    variant = "paragraph-1",
    subtitleWeight = "medium",
    sx,
    ...props
  },
  ref
) {
  const styles = resolveStyles(variant, subtitleWeight);
  const muiVariant = VARIANT_TO_MUI[variant];

  return (
    <MuiTypography
      ref={ref}
      variant={muiVariant}
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      sx={{ ...(styles as any), ...(sx as any) }}
      {...props}
    />
  );
});

Typography.displayName = "Typography";
