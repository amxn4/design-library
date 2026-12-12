"use client";

import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Copy,
  EllipsisVertical,
  Lock,
  PanelLeft,
  Plus,
  RotateCw,
  Share,
  Star,
  X,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "cn";

export interface BrowserTab {
  /** Tab title. */
  title: string;
  /** Small favicon shown before the title. */
  icon?: ReactNode;
}

export interface BrowserFrameProps
  extends Omit<ComponentProps<"div">, "title" | "children"> {
  /**
   * Browser chrome.
   * - `safari`: one toolbar with a centred address field (default)
   * - `chrome`: a tab strip over a toolbar with a rounded omnibox
   * - `minimal`: traffic lights and a small address pill
   * - `mobile`: a phone browser with the address bar at the bottom, sized to fill its parent
   */
  variant?: "safari" | "chrome" | "minimal" | "mobile";
  /** Address, e.g. "linear.app/changelog". Safari and mobile show just the host. */
  url?: string;
  /** Tabs. Chrome shows them in the tab strip, Safari in a row under the toolbar. */
  tabs?: (string | BrowserTab)[];
  /** Index of the selected tab. Default 0. */
  activeTab?: number;
  /** Called with the tab index when a tab is clicked. Without it tabs are static. */
  onTabChange?: (index: number) => void;
  /** Called when the new tab button is pressed. Without it the button is decorative. */
  onNewTab?: () => void;
  /** Traffic lights in grey (`mono`) or macOS colours (`color`). Default `mono`. */
  dots?: "mono" | "color";
  /** Page load progress from 0 to 1. Leave undefined to hide the bar. */
  progress?: number;
  /** Mobile only: shrink the bottom bar to a small address, as when scrolling. */
  compact?: boolean;
  /** Crop the bottom edge, so the window runs off its container. */
  crop?: boolean;
  /** Page content. */
  children?: ReactNode;
  /** Classes for the page area. */
  bodyClassName?: string;
}

const Dots = ({ tone }: { tone: "mono" | "color" }) => (
  <span className="flex shrink-0 gap-1.5" aria-hidden="true">
    {(tone === "color"
      ? ["bg-[#ff5f57]", "bg-[#febc2e]", "bg-[#28c840]"]
      : ["bg-foreground/15", "bg-foreground/15", "bg-foreground/15"]
    ).map((bg, i) => (
      <span key={i} className={cn("size-3 rounded-full", bg)} />
    ))}
  </span>
);

const IconButton = ({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) => (
  <span
    aria-hidden="true"
    className={cn(
      "flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground [&_svg]:size-4",
      className,
    )}
  >
    {children}
  </span>
);

const splitUrl = (url: string) => {
  const clean = url.replace(/^https?:\/\//, "");
  const slash = clean.indexOf("/");
  return slash === -1
    ? { host: clean, path: "" }
    : { host: clean.slice(0, slash), path: clean.slice(slash) };
};

const toTab = (tab: string | BrowserTab): BrowserTab =>
  typeof tab === "string" ? { title: tab } : tab;

const Progress = ({ value }: { value?: number }) => {
  const reduce = useReducedMotion();
  if (value === undefined) return null;
  const done = value >= 1;
  return (
    <motion.span
      aria-hidden="true"
      className="absolute bottom-0 left-0 h-0.5 bg-blue-500"
      initial={false}
      animate={{ width: `${Math.min(Math.max(value, 0), 1) * 100}%`, opacity: done ? 0 : 1 }}
      transition={
        reduce
          ? { duration: 0 }
          : {
              width: { duration: 0.4, ease: "easeOut" },
              opacity: { duration: 0.3, delay: done ? 0.25 : 0 },
            }
      }
    />
  );
};

/**
 * Browser chrome around live UI or a screenshot: Safari, Chrome, a minimal
 * window, or a mobile browser to place inside a phone frame.
 */
export const BrowserFrame = ({
  variant = "safari",
  url = "",
  tabs,
  activeTab = 0,
  onTabChange,
  onNewTab,
  dots = "mono",
  progress,
  compact = false,
  crop = false,
  children,
  className,
  bodyClassName,
  ...props
}: BrowserFrameProps) => {
  const reduce = useReducedMotion();
  const { host, path } = splitUrl(url);
  const placeholder = (
    <span className="text-muted-foreground">Search or enter website name</span>
  );
  const list = (tabs ?? []).map(toTab);

  const renderTab = (
    tab: BrowserTab,
    i: number,
    tabClassName: (selected: boolean) => string,
  ) => {
    const selected = i === activeTab;
    const inner = (
      <>
        {tab.icon && (
          <span className="flex size-4 shrink-0 items-center justify-center [&_svg]:size-3.5">
            {tab.icon}
          </span>
        )}
        <span className="truncate">{tab.title}</span>
      </>
    );
    return onTabChange ? (
      <button
        key={`${tab.title}-${i}`}
        type="button"
        role="tab"
        aria-selected={selected}
        onClick={() => onTabChange(i)}
        className={cn(
          tabClassName(selected),
          "outline-none focus-visible:ring-2 focus-visible:ring-ring",
        )}
      >
        {inner}
      </button>
    ) : (
      <span key={`${tab.title}-${i}`} className={tabClassName(selected)}>
        {inner}
      </span>
    );
  };

  const newTab = onNewTab ? (
    <button
      type="button"
      aria-label="New tab"
      onClick={onNewTab}
      className="flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground outline-none hover:bg-foreground/5 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring [&_svg]:size-4"
    >
      <Plus />
    </button>
  ) : (
    <IconButton>
      <Plus />
    </IconButton>
  );

  const body = (
    <div className={cn("relative min-h-0 flex-1 bg-background", bodyClassName)}>
      {children}
    </div>
  );

  if (variant === "mobile") {
    return (
      <div
        className={cn(
          "flex size-full flex-col bg-background text-foreground",
          className,
        )}
        {...props}
      >
        <div className="relative min-h-0 flex-1 overflow-hidden">{body}</div>
        <motion.div
          layout={!reduce}
          transition={{ type: "spring", stiffness: 380, damping: 34 }}
          className={cn(
            "relative shrink-0 border-t bg-muted/70 backdrop-blur",
            compact ? "px-4 pt-1.5 pb-4" : "px-3 pt-2.5 pb-3",
          )}
        >
          <motion.div
            layout={!reduce ? "position" : false}
            className={cn(
              "flex items-center gap-2 rounded-xl text-foreground",
              compact
                ? "justify-center text-[0.7em] text-muted-foreground"
                : "h-[2.6em] bg-background px-3 shadow-xs ring-1 ring-border",
            )}
          >
            {!compact && (
              <span className="text-[0.85em] font-semibold" aria-hidden="true">
                aA
              </span>
            )}
            <span
              className={cn(
                "flex min-w-0 items-center justify-center gap-1",
                !compact && "flex-1",
              )}
            >
              {!compact && (
                <Lock className="size-[0.9em] shrink-0" aria-hidden="true" />
              )}
              <span className="truncate">{host}</span>
            </span>
            {!compact && (
              <RotateCw className="size-[1em] shrink-0" aria-hidden="true" />
            )}
          </motion.div>
          {!compact && (
            <div
              className="mt-2.5 flex items-center justify-between px-2 text-blue-500 [&_svg]:size-[1.4em]"
              aria-hidden="true"
            >
              <ChevronLeft />
              <ChevronRight className="opacity-40" />
              <Share />
              <BookOpen />
              <Copy />
            </div>
          )}
          <Progress value={progress} />
        </motion.div>
      </div>
    );
  }

  const frame = cn(
    "flex w-full flex-col overflow-hidden border bg-background text-foreground shadow-sm",
    crop ? "rounded-t-xl border-b-0" : "rounded-xl",
    className,
  );

  if (variant === "chrome") {
    return (
      <div className={frame} {...props}>
        <div className="flex items-end gap-2 bg-muted px-3 pt-2">
          <span className="self-center pb-2">
            <Dots tone={dots} />
          </span>
          <div
            role={onTabChange ? "tablist" : undefined}
            className="ml-2 flex min-w-0 flex-1 items-end gap-0.5"
          >
            {list.map((tab, i) =>
              renderTab(tab, i, (selected) =>
                cn(
                  "relative flex h-8 max-w-44 min-w-0 flex-1 items-center gap-2 rounded-t-lg px-3 text-left text-xs transition-colors",
                  selected
                    ? "bg-background text-foreground"
                    : "text-muted-foreground hover:bg-foreground/5",
                ),
              ),
            )}
            <span className="pb-0.5">{newTab}</span>
          </div>
        </div>
        <div className="relative flex items-center gap-1 border-b bg-background px-2 py-1.5">
          <IconButton>
            <ArrowLeft />
          </IconButton>
          <IconButton className="opacity-40">
            <ArrowRight />
          </IconButton>
          <IconButton>
            {progress !== undefined && progress < 1 ? <X /> : <RotateCw />}
          </IconButton>
          <span className="mx-1 flex h-8 min-w-0 flex-1 items-center gap-2 rounded-full bg-muted px-3.5 text-[13px]">
            <Lock
              className="size-3.5 shrink-0 text-muted-foreground"
              aria-hidden="true"
            />
            <span className="min-w-0 truncate">
              {host ? (
                <>
                  <span className="text-foreground">{host}</span>
                  <span className="text-muted-foreground">{path}</span>
                </>
              ) : (
                placeholder
              )}
            </span>
            <Star
              className="ml-auto size-3.5 shrink-0 text-muted-foreground"
              aria-hidden="true"
            />
          </span>
          <span
            aria-hidden="true"
            className="mx-1 size-6 shrink-0 rounded-full bg-foreground/15"
          />
          <IconButton>
            <EllipsisVertical />
          </IconButton>
          <Progress value={progress} />
        </div>
        {body}
      </div>
    );
  }

  if (variant === "minimal") {
    return (
      <div className={frame} {...props}>
        <div className="relative flex items-center gap-3 border-b bg-muted/60 px-3.5 py-2.5">
          <Dots tone={dots} />
          <span className="mx-auto flex max-w-xs min-w-0 flex-1 items-center justify-center gap-1.5 rounded-md bg-background px-3 py-1 text-xs text-muted-foreground ring-1 ring-border">
            <Lock className="size-3 shrink-0" aria-hidden="true" />
            <span className="truncate">{host}</span>
          </span>
          <span className="w-[3.75rem] shrink-0" aria-hidden="true" />
          <Progress value={progress} />
        </div>
        {body}
      </div>
    );
  }

  // Safari
  return (
    <div className={frame} {...props}>
      <div className="relative border-b bg-muted/60">
        <div className="flex items-center gap-1 px-3 py-2">
          <span className="mr-2">
            <Dots tone={dots} />
          </span>
          <IconButton className="max-sm:hidden">
            <PanelLeft />
          </IconButton>
          <IconButton>
            <ChevronLeft />
          </IconButton>
          <IconButton className="opacity-40">
            <ChevronRight />
          </IconButton>
          <span className="mx-2 flex h-8 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-lg bg-foreground/[0.06] px-3 text-[13px]">
            <Lock
              className="size-3 shrink-0 text-muted-foreground"
              aria-hidden="true"
            />
            <span className="truncate">{host || placeholder}</span>
          </span>
          <IconButton className="max-sm:hidden">
            <Share />
          </IconButton>
          {newTab}
          <IconButton className="max-sm:hidden">
            <Copy />
          </IconButton>
        </div>
        {list.length > 0 && (
          <div
            role={onTabChange ? "tablist" : undefined}
            className="flex gap-1 px-2 pb-1.5"
          >
            {list.map((tab, i) =>
              renderTab(tab, i, (selected) =>
                cn(
                  "flex h-7 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-md px-2 text-xs transition-colors",
                  selected
                    ? "bg-background text-foreground shadow-xs ring-1 ring-border"
                    : "text-muted-foreground hover:bg-foreground/5",
                ),
              ),
            )}
          </div>
        )}
        <Progress value={progress} />
      </div>
      {body}
    </div>
  );
};

