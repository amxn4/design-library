"use client";

import * as React from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { MotionConfig, AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  FileSpreadsheet,
  Plus,
  Rocket,
  X,
} from "lucide-react";

/**
 * Merges conditional class names with Tailwind conflict resolution.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const FOCUS_RING =
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

/**
 * Supported icon variants for project starter options.
 */
export type ProjectStartIconType = "blank" | "template" | "spreadsheet";

/**
 * Option tile displayed inside the new project launcher modal card.
 */
export interface ProjectStartOption {
  /** Unique identifier for the starter option. */
  id: string;
  /** Short method title shown beneath the square tile. */
  title: string;
  /** Supporting one-line description below the title. */
  description: string;
  /** Visual style and icon type for the square tile. */
  iconType: ProjectStartIconType;
}

/**
 * Props for the NewProjectModalCard component.
 */
export interface NewProjectModalCardProps {
  /** Modal heading text. */
  title?: string;
  /** Supporting prompt text below the heading. */
  subtitle?: string;
  /** Three project starter options rendered in the grid. */
  options?: ProjectStartOption[];
  /** Controlled selected option identifier. */
  selectedId?: string | null;
  /** Initial selected option identifier when uncontrolled. */
  defaultSelectedId?: string | null;
  /** Additional Tailwind classes applied to the outer card. */
  className?: string;
  /** Callback fired when the top-left back button is clicked. */
  onBack?: () => void;
  /** Callback fired when the top-right close button is clicked. */
  onClose?: () => void;
  /** Callback fired when an option tile is selected. */
  onSelect?: (option: ProjectStartOption) => void;
  /** Callback fired when the inline continue pill is clicked. */
  onContinue?: (option: ProjectStartOption) => void;
}

const DEFAULT_OPTIONS: ProjectStartOption[] = [
  {
    id: "blank",
    title: "Blank project",
    description: "Start from scratch",
    iconType: "blank",
  },
  {
    id: "template",
    title: "Use a template",
    description: "Choose from library",
    iconType: "template",
  },
  {
    id: "spreadsheet",
    title: "Import spreadsheet",
    description: "Add from another tool",
    iconType: "spreadsheet",
  },
];

function OptionTileArtwork({
  iconType,
  isSelected,
}: {
  iconType: ProjectStartIconType;
  isSelected: boolean;
}) {
  if (iconType === "blank") {
    return (
      <Plus
        className={cn(
          "h-6 w-6 transition-colors",
          isSelected ? "text-primary" : "text-muted-foreground"
        )}
        strokeWidth={1.75}
      />
    );
  }

  if (iconType === "template") {
    return (
      <div
        className={cn(
          "flex h-11 w-11 items-center justify-center rounded-xl transition-colors",
          isSelected
            ? "bg-primary text-primary-foreground"
            : "bg-primary/10 text-primary"
        )}
      >
        <Rocket className="h-5 w-5" strokeWidth={1.75} />
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex h-11 w-11 items-center justify-center rounded-xl transition-colors",
        isSelected
          ? "bg-primary text-primary-foreground"
          : "bg-primary/10 text-primary"
      )}
    >
      <FileSpreadsheet className="h-5 w-5" strokeWidth={1.75} />
    </div>
  );
}

/**
 * Clean new project launcher card with three selectable starter tiles and an inline continue action.
 */
export function NewProjectModalCard({
  title = "Create a new project",
  subtitle = "How would you like to start?",
  options = DEFAULT_OPTIONS,
  selectedId,
  defaultSelectedId = null,
  className,
  onBack,
  onClose,
  onSelect,
  onContinue,
}: NewProjectModalCardProps) {
  const [internalSelectedId, setInternalSelectedId] = React.useState<
    string | null
  >(defaultSelectedId);

  const activeId =
    selectedId !== undefined ? selectedId : internalSelectedId;
  const activeOption =
    options.find((item) => item.id === activeId) ?? null;

  const handleSelect = (option: ProjectStartOption) => {
    if (selectedId === undefined) {
      setInternalSelectedId(option.id);
    }
    onSelect?.(option);
  };

  const handleBack = () => {
    if (selectedId === undefined) {
      setInternalSelectedId(null);
    }
    onBack?.();
  };

  return (
    <MotionConfig reducedMotion="user">
      <section
        aria-label={title}
        className={cn("w-full px-4 py-10 sm:px-6", className)}
      >
        <div className="mx-auto flex min-h-[440px] max-w-3xl flex-col justify-between rounded-2xl border border-border bg-card p-6 shadow-lg">
          <div className="flex items-center justify-between">
            <button
              type="button"
              aria-label="Go back"
              onClick={handleBack}
              className={cn(
                "flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
                FOCUS_RING
              )}
            >
              <ArrowLeft className="h-4 w-4" />
            </button>

            <button
              type="button"
              aria-label="Close"
              onClick={onClose}
              className={cn(
                "flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground",
                FOCUS_RING
              )}
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="my-auto space-y-6 py-6 text-center">
            <div className="space-y-1.5">
              <h2 className="text-xl font-semibold tracking-tight text-foreground">
                {title}
              </h2>
              <p className="text-sm text-muted-foreground">{subtitle}</p>
            </div>

            <div className="mx-auto grid max-w-lg grid-cols-1 gap-4 sm:grid-cols-3">
              {options.map((option) => {
                const isSelected = activeId === option.id;
                const isDashed = option.iconType === "blank";

                return (
                  <button
                    key={option.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => handleSelect(option)}
                    className={cn(
                      "group flex flex-col items-center rounded-2xl p-2 text-center transition-colors",
                      FOCUS_RING
                    )}
                  >
                    <div
                      className={cn(
                        "flex h-28 w-28 items-center justify-center rounded-2xl transition-[border-color,background-color,box-shadow]",
                        isDashed
                          ? "border-2 border-dashed"
                          : "border shadow-sm",
                        isSelected
                          ? "border-primary bg-primary/5 ring-2 ring-primary/20"
                          : "border-border bg-card group-hover:border-foreground/30 group-hover:bg-muted/30"
                      )}
                    >
                      <OptionTileArtwork
                        iconType={option.iconType}
                        isSelected={isSelected}
                      />
                    </div>

                    <span className="mt-3 text-xs font-semibold text-foreground">
                      {option.title}
                    </span>
                    <span className="mt-0.5 text-[11px] text-muted-foreground">
                      {option.description}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex min-h-[40px] items-center justify-center">
              <AnimatePresence mode="wait">
                {activeOption && (
                  <motion.button
                    key={activeOption.id}
                    type="button"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.16, ease: "easeOut" }}
                    onClick={() => onContinue?.(activeOption)}
                    className={cn(
                      "inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2 text-xs font-medium text-primary-foreground shadow-sm transition-opacity hover:opacity-90",
                      FOCUS_RING
                    )}
                  >
                    <span>Continue with {activeOption.title}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </motion.button>
                )}
              </AnimatePresence>
            </div>
          </div>

          <div className="h-2" aria-hidden="true" />
        </div>
      </section>
    </MotionConfig>
  );
}

export default NewProjectModalCard;
