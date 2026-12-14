"use client";

import * as React from "react";
import { ChevronDown, Plus } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import { cn } from "@/lib/utils";

/* Collapsible family: 5 decorative single-section collapsibles. Every export is a complete collapsible: one trigger plus one expanding body, a button with aria-expanded, a framer height auto animation. Works controlled (open/onOpenChange) and uncontrolled (defaultOpen). Colour comes ONLY from tokens. Alpha via color-mix. Opening and closing are instant under reduced-motion. Size = padding plus the text scale. Renders without props too. */

export type StyledSize = "sm" | "md" | "lg" | "xl";

interface StyledCollapsibleProps {
  className?: string;
  size?: StyledSize;
  title?: React.ReactNode;
  children?: React.ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (o: boolean) => void;
}

const headerPad: Record<StyledSize, string> = {
  sm: "px-3 py-2.5 text-sm",
  md: "px-4 py-3 text-sm",
  lg: "px-5 py-4 text-base",
  xl: "px-6 py-5 text-lg",
};

const bodyPad: Record<StyledSize, string> = {
  sm: "px-3 pb-2.5 text-sm",
  md: "px-4 pb-3 text-sm",
  lg: "px-5 pb-4 text-base",
  xl: "px-6 pb-5 text-base",
};

const iconSize: Record<StyledSize, string> = {
  sm: "size-4",
  md: "size-4",
  lg: "size-5",
  xl: "size-5",
};

const hoverTint =
  "hover:bg-[color-mix(in_oklab,var(--color-foreground)_5%,transparent)]";

const headerBase =
  "flex w-full items-center justify-between gap-3 text-left font-medium outline-none transition-colors focus-visible:ring-[3px] focus-visible:ring-ring/50";

const defaultTitle = "What is included?";

const defaultChildren =
  "Every plan ships the full component library, semantic tokens, and lifetime updates for the tier you own. Add any component with a single CLI command and keep the files fully editable.";

/* Controlled and uncontrolled open state in a single hook. */
function useControllableOpen({
  open,
  defaultOpen,
  onOpenChange,
}: {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (o: boolean) => void;
}) {
  const isControlled = open !== undefined;
  const [internal, setInternal] = React.useState<boolean>(defaultOpen ?? false);
  const current = isControlled ? (open as boolean) : internal;
  const toggle = React.useCallback(() => {
    const next = !current;
    if (!isControlled) setInternal(next);
    onOpenChange?.(next);
  }, [current, isControlled, onOpenChange]);
  return { isOpen: current, toggle };
}

function Panel({
  isOpen,
  size,
  children,
}: {
  isOpen: boolean;
  size: StyledSize;
  children: React.ReactNode;
}) {
  const reduce = useReducedMotion();
  return (
    <AnimatePresence initial={false}>
      {isOpen && (
        <motion.div
          key="panel"
          initial={reduce ? false : { height: 0, opacity: 0 }}
          animate={{ height: "auto", opacity: 1 }}
          exit={reduce ? { height: 0, opacity: 0 } : { height: 0, opacity: 0 }}
          transition={
            reduce
              ? { duration: 0 }
              : { duration: 0.25, ease: [0.4, 0, 0.2, 1] }
          }
          className="overflow-hidden"
        >
          <div className={cn(bodyPad[size], "text-muted-foreground")}>
            {children}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Chevron({ isOpen, size }: { isOpen: boolean; size: StyledSize }) {
  const reduce = useReducedMotion();
  return (
    <motion.span
      aria-hidden
      className="shrink-0 text-muted-foreground"
      animate={{ rotate: isOpen ? 180 : 0 }}
      transition={reduce ? { duration: 0 } : { duration: 0.2 }}
    >
      <ChevronDown className={iconSize[size]} />
    </motion.span>
  );
}

/* Arti ikonu: acikken 45 derece doner ve x'e donusur. */
function PlusMark({ isOpen, size }: { isOpen: boolean; size: StyledSize }) {
  const reduce = useReducedMotion();
  return (
    <motion.span
      aria-hidden
      className="shrink-0 text-muted-foreground"
      animate={{ rotate: isOpen ? 45 : 0 }}
      transition={reduce ? { duration: 0 } : { duration: 0.2 }}
    >
      <Plus className={iconSize[size]} />
    </motion.span>
  );
}

/* Simple: temiz cerceveli tek bolum, chevron doner. */
export function SimpleCollapsible({
  className,
  size = "md",
  title = defaultTitle,
  children = defaultChildren,
  open,
  defaultOpen,
  onOpenChange,
}: StyledCollapsibleProps) {
  const { isOpen, toggle } = useControllableOpen({
    open,
    defaultOpen,
    onOpenChange,
  });
  return (
    <div
      data-slot="styled-collapsible"
      className={cn(
        "overflow-hidden rounded-xl border border-border bg-background",
        className,
      )}
    >
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={toggle}
        className={cn(headerBase, headerPad[size], hoverTint)}
      >
        {title}
        <Chevron isOpen={isOpen} size={size} />
      </button>
      <Panel isOpen={isOpen} size={size}>
        {children}
      </Panel>
    </div>
  );
}

/* Card: token kart; baslik satiri + genisleyen govde, acikken hafif ayirici. */
export function CardCollapsible({
  className,
  size = "md",
  title = defaultTitle,
  children = defaultChildren,
  open,
  defaultOpen,
  onOpenChange,
}: StyledCollapsibleProps) {
  const { isOpen, toggle } = useControllableOpen({
    open,
    defaultOpen,
    onOpenChange,
  });
  return (
    <div
      data-slot="styled-collapsible"
      className={cn(
        "overflow-hidden rounded-xl border border-border bg-surface-2 shadow-sm",
        className,
      )}
    >
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={toggle}
        className={cn(
          headerBase,
          headerPad[size],
          "hover:bg-[color-mix(in_oklab,var(--color-foreground)_4%,transparent)]",
        )}
      >
        {title}
        <Chevron isOpen={isOpen} size={size} />
      </button>
      <div
        className={cn(
          "border-t border-border transition-opacity",
          isOpen ? "opacity-100" : "opacity-0",
        )}
        aria-hidden={!isOpen}
      />
      <Panel isOpen={isOpen} size={size}>
        {children}
      </Panel>
    </div>
  );
}

/* Ghost: no frame, minimal; only a chevron + a hover token tint. */
export function GhostCollapsible({
  className,
  size = "md",
  title = defaultTitle,
  children = defaultChildren,
  open,
  defaultOpen,
  onOpenChange,
}: StyledCollapsibleProps) {
  const { isOpen, toggle } = useControllableOpen({
    open,
    defaultOpen,
    onOpenChange,
  });
  return (
    <div
      data-slot="styled-collapsible"
      className={cn("flex flex-col", className)}
    >
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={toggle}
        className={cn(headerBase, headerPad[size], "rounded-lg", hoverTint)}
      >
        {title}
        <Chevron isOpen={isOpen} size={size} />
      </button>
      <Panel isOpen={isOpen} size={size}>
        {children}
      </Panel>
    </div>
  );
}

/* Plus: token arti ikonu, acikken doner ve x'e donusur. */
export function PlusCollapsible({
  className,
  size = "md",
  title = defaultTitle,
  children = defaultChildren,
  open,
  defaultOpen,
  onOpenChange,
}: StyledCollapsibleProps) {
  const { isOpen, toggle } = useControllableOpen({
    open,
    defaultOpen,
    onOpenChange,
  });
  return (
    <div
      data-slot="styled-collapsible"
      className={cn(
        "overflow-hidden rounded-xl border border-border bg-background",
        className,
      )}
    >
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={toggle}
        className={cn(headerBase, headerPad[size], hoverTint)}
      >
        {title}
        <PlusMark isOpen={isOpen} size={size} />
      </button>
      <Panel isOpen={isOpen} size={size}>
        {children}
      </Panel>
    </div>
  );
}

/* Preview: it always shows a single-line truncated preview, "Show more" opens the
   full content and "Show less" closes it. */
export function PreviewCollapsible({
  className,
  size = "md",
  title = defaultTitle,
  children = defaultChildren,
  open,
  defaultOpen,
  onOpenChange,
}: StyledCollapsibleProps) {
  const { isOpen, toggle } = useControllableOpen({
    open,
    defaultOpen,
    onOpenChange,
  });
  return (
    <div
      data-slot="styled-collapsible"
      className={cn(
        "overflow-hidden rounded-xl border border-border bg-background",
        className,
      )}
    >
      <div className={cn(headerPad[size], "font-medium")}>{title}</div>
      {!isOpen && (
        <div
          className={cn(bodyPad[size], "pt-0 truncate text-muted-foreground")}
        >
          {children}
        </div>
      )}
      <Panel isOpen={isOpen} size={size}>
        {children}
      </Panel>
      <div className={cn(bodyPad[size], "pt-0")}>
        <button
          type="button"
          aria-expanded={isOpen}
          onClick={toggle}
          className={cn(
            "inline-flex items-center gap-1 rounded-md font-medium text-foreground outline-none transition-colors focus-visible:ring-[3px] focus-visible:ring-ring/50 hover:text-muted-foreground",
          )}
        >
          {isOpen ? "Show less" : "Show more"}
          <Chevron isOpen={isOpen} size={size} />
        </button>
      </div>
    </div>
  );
}

export default SimpleCollapsible;
