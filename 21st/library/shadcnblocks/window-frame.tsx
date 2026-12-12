"use client";

import { Lock } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "cn";

export interface WindowFrameProps
  extends Omit<ComponentProps<"div">, "title" | "children"> {
  /** Window chrome. `browser` adds a URL bar, `app` centres the title, `terminal` uses a monospace body. Default `browser`. */
  variant?: "browser" | "app" | "terminal";
  /** Traffic-light dots in grey (`mono`) or macOS colours (`color`). Default `mono`. */
  dots?: "mono" | "color";
  /** Window title. Shown centred for `app`, beside the dots for `terminal`. */
  title?: ReactNode;
  /** Address shown in the browser URL bar. */
  url?: string;
  /** Tab labels shown in the title bar. */
  tabs?: string[];
  /** Index of the selected tab. Default 0. */
  activeTab?: number;
  /** Called with the tab index when a tab is clicked. Without it tabs are static. */
  onTabChange?: (index: number) => void;
  /** Extra controls placed at the right end of the title bar. */
  actions?: ReactNode;
  /** Crop the bottom edge, so the window looks like it runs off its container. */
  crop?: boolean;
  /** Window content. */
  children?: ReactNode;
  /** Classes for the body area under the title bar. */
  bodyClassName?: string;
}

const Dots = ({ tone }: { tone: "mono" | "color" }) => (
  <span className="flex shrink-0 gap-1.5" aria-hidden="true">
    {(tone === "color"
      ? ["bg-[#ff5f57]", "bg-[#febc2e]", "bg-[#28c840]"]
      : ["bg-border", "bg-border", "bg-border"]
    ).map((bg, i) => (
      <span key={i} className={cn("size-2.5 rounded-full", bg)} />
    ))}
  </span>
);

/**
 * A rounded window with traffic-light dots, an optional title, URL bar or tabs,
 * and a body slot. Use it to frame screenshots, live UI or a terminal.
 */
export const WindowFrame = ({
  variant = "browser",
  dots = "mono",
  title,
  url,
  tabs,
  activeTab = 0,
  onTabChange,
  actions,
  crop = false,
  children,
  className,
  bodyClassName,
  ...props
}: WindowFrameProps) => {
  const tabRow = tabs && tabs.length > 0 && (
    <div
      role={onTabChange ? "tablist" : undefined}
      className="flex min-w-0 items-center gap-1 overflow-hidden"
    >
      {tabs.map((tab, i) => {
        const selected = i === activeTab;
        const classes = cn(
          "truncate rounded-md px-2.5 py-1 text-xs transition-colors",
          variant === "terminal" && "font-mono",
          selected
            ? "bg-background text-foreground shadow-xs ring-1 ring-border"
            : "text-muted-foreground",
          onTabChange && !selected && "hover:text-foreground",
        );
        return onTabChange ? (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onTabChange(i)}
            className={cn(
              classes,
              "outline-none focus-visible:ring-2 focus-visible:ring-ring",
            )}
          >
            {tab}
          </button>
        ) : (
          <span key={tab} className={classes}>
            {tab}
          </span>
        );
      })}
    </div>
  );

  const urlBar = variant === "browser" && url !== undefined && (
    <span className="mx-auto flex w-full max-w-sm min-w-0 items-center justify-center gap-1.5 rounded-md bg-background px-3 py-1 text-xs text-muted-foreground ring-1 ring-border">
      <Lock className="size-3 shrink-0" aria-hidden="true" />
      <span className="truncate">{url}</span>
    </span>
  );

  return (
    <div
      className={cn(
        "flex w-full flex-col overflow-hidden border bg-background text-foreground shadow-sm",
        crop ? "rounded-t-xl border-b-0" : "rounded-xl",
        className,
      )}
      {...props}
    >
      <div className="flex flex-col gap-2 border-b bg-muted/60 px-3.5 py-2.5">
        <div className="relative flex min-h-6 items-center gap-3">
          <Dots tone={dots} />
          {variant === "app" && title && !tabRow && (
            <span className="pointer-events-none absolute inset-x-16 truncate text-center text-xs font-medium text-muted-foreground">
              {title}
            </span>
          )}
          {variant === "terminal" && title && (
            <span className="truncate font-mono text-xs text-muted-foreground">
              {title}
            </span>
          )}
          {variant === "browser" && title && !tabRow && !urlBar && (
            <span className="truncate text-xs text-muted-foreground">
              {title}
            </span>
          )}
          {tabRow}
          {variant === "browser" && !tabRow && urlBar}
          {actions && (
            <span className="ml-auto flex shrink-0 items-center gap-2 text-muted-foreground">
              {actions}
            </span>
          )}
        </div>
        {tabRow && urlBar}
      </div>
      <div
        className={cn(
          "relative min-h-0 flex-1",
          variant === "terminal" &&
            "bg-muted/30 p-4 font-mono text-[13px] leading-relaxed",
          bodyClassName,
        )}
      >
        {children}
      </div>
    </div>
  );
};
