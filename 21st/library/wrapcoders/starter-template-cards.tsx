"use client";

import * as React from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { MotionConfig, motion } from "framer-motion";

/**
 * Merges conditional class names with Tailwind conflict resolution.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

/**
 * Icon variant rendered inside a starter template tile.
 */
export type StarterTemplateIconType = "document" | "chat";

/**
 * Configuration for a single starter template launcher card.
 */
export interface StarterTemplateItem {
  /** Unique identifier for the template option. */
  id: string;
  /** Concise two-line card heading. */
  title: string;
  /** Label for the bottom-left action button. */
  buttonLabel: string;
  /** Icon artwork variant displayed in the top-left tile. */
  iconType: StarterTemplateIconType;
}

/**
 * Props for the StarterTemplateCards component.
 */
export interface StarterTemplateCardsProps {
  /** Starter template options rendered in the two-column grid. */
  templates?: StarterTemplateItem[];
  /** Controlled active template identifier. */
  selectedId?: string;
  /** Initial active template identifier in uncontrolled mode. */
  defaultSelectedId?: string;
  /** Optional additional class names for the outer wrapper. */
  className?: string;
  /** Callback fired when a card or its Create new button is activated. */
  onCreate?: (template: StarterTemplateItem) => void;
  /** Callback fired when the active selection changes. */
  onSelect?: (template: StarterTemplateItem) => void;
}

const DEFAULT_TEMPLATES: StarterTemplateItem[] = [
  {
    id: "text-image-app",
    title: "Text or image app",
    buttonLabel: "Create new",
    iconType: "document",
  },
  {
    id: "chat-assistant",
    title: "Chat assistant",
    buttonLabel: "Create new",
    iconType: "chat",
  },
];

function SparkleGlyph({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M8 1.5L9.45 6.55L14.5 8L9.45 9.45L8 14.5L6.55 9.45L1.5 8L6.55 6.55L8 1.5Z" />
    </svg>
  );
}

function TemplateTileIcon({ iconType }: { iconType: StarterTemplateIconType }) {
  return (
    <div className="relative flex h-12 w-12 items-center justify-center overflow-hidden rounded-xl border border-border bg-muted/50">
      <svg
        viewBox="0 0 48 48"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full text-border/70"
      >
        <path
          d="M16 0V48M32 0V48M0 16H48M0 32H48"
          stroke="currentColor"
          strokeWidth="1"
        />
      </svg>

      {iconType === "document" ? (
        <div className="relative flex items-center justify-center">
          <svg
            viewBox="0 0 28 28"
            fill="none"
            aria-hidden="true"
            className="h-7 w-7 text-foreground"
          >
            <path
              d="M7 4.5C7 3.67157 7.67157 3 8.5 3H16.2929C16.6907 3 17.0722 3.15804 17.3536 3.43934L21.5607 7.64645C21.842 7.92775 22 8.30936 22 8.70711V23.5C22 24.3284 21.3284 25 20.5 25H8.5C7.67157 25 7 24.3284 7 23.5V4.5Z"
              className="fill-card stroke-border"
              strokeWidth="1.5"
            />
            <path
              d="M16.5 3.5V7.5C16.5 8.05228 16.9477 8.5 17.5 8.5H21.5"
              className="stroke-border"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <path
              d="M11 13H17M11 17H15.5"
              className="stroke-muted-foreground"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </svg>
          <SparkleGlyph className="absolute -bottom-1 -left-1.5 h-3.5 w-3.5 text-primary" />
          <SparkleGlyph className="absolute right-0 top-1.5 h-2.5 w-2.5 text-primary/75" />
        </div>
      ) : (
        <div className="relative flex items-center justify-center">
          <svg
            viewBox="0 0 28 28"
            fill="none"
            aria-hidden="true"
            className="h-7 w-7 text-foreground"
          >
            <path
              d="M14 5C8.47715 5 4 8.80558 4 13.5C4 15.6542 4.94624 17.6213 6.50679 19.1206L5.5 22.75L9.45562 21.1869C10.8482 21.7118 12.3849 22 14 22C19.5228 22 24 18.1944 24 13.5C24 8.80558 19.5228 5 14 5Z"
              className="fill-card stroke-border"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
            <path
              d="M10.5 12H17.5M10.5 15.25H15.25"
              className="stroke-muted-foreground"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </svg>
          <SparkleGlyph className="absolute -left-1 top-0.5 h-3 w-3 text-primary/80" />
          <SparkleGlyph className="absolute -bottom-0.5 -right-1 h-3.5 w-3.5 text-primary" />
        </div>
      )}
    </div>
  );
}

function CornerGridTexture({ instanceId }: { instanceId: string }) {
  const gradId = `corner-grid-fade-${instanceId}`;
  return (
    <svg
      viewBox="0 0 160 160"
      fill="none"
      aria-hidden="true"
      className="pointer-events-none absolute bottom-0 right-0 h-40 w-40 text-border"
    >
      <defs>
        <radialGradient
          id={gradId}
          cx="82%"
          cy="82%"
          r="72%"
          fx="82%"
          fy="82%"
        >
          <stop offset="0%" stopColor="currentColor" stopOpacity="0.9" />
          <stop offset="55%" stopColor="currentColor" stopOpacity="0.45" />
          <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
        </radialGradient>
      </defs>
      <path
        d="M24 0V160M48 0V160M72 0V160M96 0V160M120 0V160M144 0V160M0 24H160M0 48H160M0 72H160M0 96H160M0 120H160M0 144H160"
        stroke={`url(#${gradId})`}
        strokeWidth="1"
      />
    </svg>
  );
}

/**
 * Two-card creation launcher with framed icon tiles, fading corner grids, and interactive selection.
 */
export function StarterTemplateCards({
  templates = DEFAULT_TEMPLATES,
  selectedId,
  defaultSelectedId,
  className,
  onCreate,
  onSelect,
}: StarterTemplateCardsProps) {
  const reactId = React.useId().replace(/:/g, "");
  const [internalSelectedId, setInternalSelectedId] = React.useState<
    string | undefined
  >(defaultSelectedId);

  const activeId = selectedId !== undefined ? selectedId : internalSelectedId;

  const handleActivate = (template: StarterTemplateItem) => {
    if (selectedId === undefined) {
      setInternalSelectedId(template.id);
    }
    onSelect?.(template);
    onCreate?.(template);
  };

  return (
    <MotionConfig reducedMotion="user">
      <section
        aria-label="Starter templates"
        className={cn("w-full px-4 py-10 sm:px-6", className)}
      >
        <div className="mx-auto grid max-w-2xl grid-cols-1 gap-6 sm:grid-cols-2">
          {templates.map((template, index) => {
            const isSelected = activeId === template.id;

            return (
              <motion.article
                key={template.id}
                whileHover={{ y: -2 }}
                transition={{ duration: 0.18, ease: "easeOut" }}
                onClick={() => handleActivate(template)}
                className={cn(
                  "relative flex min-h-[300px] cursor-pointer flex-col justify-between overflow-hidden rounded-2xl border bg-card p-8 shadow-sm transition-[border-color,box-shadow]",
                  isSelected
                    ? "border-primary ring-1 ring-primary/20"
                    : "border-border hover:border-border/80 hover:shadow-md"
                )}
              >
                <div className="relative z-10 space-y-8">
                  <TemplateTileIcon iconType={template.iconType} />

                  <h2 className="max-w-[8rem] text-xl font-semibold leading-snug tracking-tight text-foreground">
                    {template.title}
                  </h2>
                </div>

                <div className="relative z-10 pt-6">
                  <button
                    type="button"
                    aria-pressed={isSelected}
                    onClick={(event) => {
                      event.stopPropagation();
                      handleActivate(template);
                    }}
                    className={cn(
                      "inline-flex items-center justify-center rounded-xl border px-4 py-2 text-xs font-medium transition-colors",
                      FOCUS_RING,
                      isSelected
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-background text-foreground hover:bg-muted"
                    )}
                  >
                    {template.buttonLabel}
                  </button>
                </div>

                <CornerGridTexture instanceId={`${reactId}-${index}`} />
              </motion.article>
            );
          })}
        </div>
      </section>
    </MotionConfig>
  );
}

export default StarterTemplateCards;
