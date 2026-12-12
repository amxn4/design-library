import type { ComponentPropsWithoutRef } from "react";

import { cn } from "cn";

export type StoreBadgeStore = "app-store" | "google-play";

export interface StoreBadgeProps
  extends Omit<ComponentPropsWithoutRef<"a">, "children"> {
  /** Which store the badge links to. */
  store: StoreBadgeStore;
  /**
   * `solid` uses the foreground colour as the fill (dark on a light theme),
   * `outline` sits on the background with a border.
   */
  variant?: "solid" | "outline";
  size?: "sm" | "default" | "lg";
  /** Draw the Google Play mark in its four brand colours instead of the text colour. */
  colorMark?: boolean;
  /** Small line above the store name. Defaults to "Download on the" or "Get it on". */
  caption?: string;
  /** Store name. Defaults to "App Store" or "Google Play". */
  label?: string;
}

const AppleMark = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className={cn("fill-current", className)}>
    <path d="M16.37 12.62c-.02-2.2 1.8-3.26 1.88-3.31-1.03-1.5-2.62-1.7-3.18-1.73-1.35-.14-2.64.8-3.33.8-.69 0-1.74-.78-2.87-.76-1.47.02-2.83.86-3.59 2.17-1.54 2.66-.39 6.59 1.1 8.75.73 1.05 1.6 2.24 2.73 2.2 1.1-.05 1.51-.71 2.84-.71 1.32 0 1.7.71 2.86.69 1.18-.02 1.93-1.07 2.65-2.13.84-1.22 1.18-2.4 1.2-2.46-.03-.01-2.3-.88-2.3-3.5ZM14.2 6.16c.6-.73 1-1.74.9-2.75-.87.04-1.92.58-2.54 1.3-.56.64-1.05 1.67-.92 2.66.97.07 1.96-.49 2.56-1.21Z" />
  </svg>
);

const PlayMark = ({
  className,
  color,
}: {
  className?: string;
  color?: boolean;
}) =>
  color ? (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <path d="M4 2.8v18.4L14.2 12Z" fill="#34d399" />
      <path d="M4 2.8 17.6 10.5 14.2 12Z" fill="#38bdf8" />
      <path d="M4 21.2 17.6 13.5 14.2 12Z" fill="#fb7185" />
      <path d="M17.6 10.5 21 12.4l-3.4 1.1L14.2 12Z" fill="#fde047" />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={cn("fill-current", className)}>
      <path d="M4.6 2.3c-.3.2-.5.6-.5 1.1v17.2c0 .5.2.9.5 1.1l9.5-9.7-9.5-9.7Zm10.6 10.8 2.6 2.6-11 6.3 8.4-8.9Zm0-2.2L6.8 2l11 6.3-2.6 2.6Zm3.9-1.9 2.8 1.6c.8.5.8 1.3 0 1.8l-2.8 1.6-2.8-2.5 2.8-2.5Z" />
    </svg>
  );

const SIZES = {
  sm: {
    root: "h-10 gap-2 rounded-lg px-3",
    mark: "size-5",
    caption: "text-[10px]",
    label: "text-sm font-medium",
  },
  default: {
    root: "h-12 gap-2.5 rounded-xl px-4",
    mark: "size-6",
    caption: "text-[11px]",
    label: "text-base font-semibold",
  },
  lg: {
    root: "h-14 gap-3 rounded-xl px-5",
    mark: "size-7",
    caption: "text-xs",
    label: "text-lg font-semibold tracking-tight",
  },
} as const;

const COPY: Record<StoreBadgeStore, { caption: string; label: string }> = {
  "app-store": { caption: "Download on the", label: "App Store" },
  "google-play": { caption: "Get it on", label: "Google Play" },
};

/**
 * An App Store or Google Play download link with the store mark drawn inline.
 * Colours come from theme tokens, so `solid` and `outline` both follow light
 * and dark mode.
 */
export const StoreBadge = ({
  store,
  variant = "solid",
  size = "default",
  colorMark = false,
  caption,
  label,
  href = "#",
  className,
  ...props
}: StoreBadgeProps) => {
  const s = SIZES[size];
  const copy = COPY[store];
  const name = label ?? copy.label;
  const top = caption ?? copy.caption;

  return (
    <a
      href={href}
      aria-label={`${top} ${name}`}
      className={cn(
        "inline-flex shrink-0 items-center text-left transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
        variant === "solid"
          ? "bg-foreground text-background hover:bg-foreground/85"
          : "border border-border bg-background text-foreground hover:bg-muted",
        s.root,
        className,
      )}
      {...props}
    >
      {store === "app-store" ? (
        <AppleMark className={s.mark} />
      ) : (
        <PlayMark className={s.mark} color={colorMark} />
      )}
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            s.caption,
            variant === "solid" ? "text-background/70" : "text-muted-foreground",
          )}
        >
          {top}
        </span>
        <span className={cn("mt-0.5", s.label)}>{name}</span>
      </span>
    </a>
  );
};
