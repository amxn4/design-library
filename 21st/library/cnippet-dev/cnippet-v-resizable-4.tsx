"use client"

import { GripVerticalIcon, InboxIcon, SendIcon, StarIcon } from "lucide-react"
import * as ResizablePrimitive from "react-resizable-panels"
import { useDefaultLayout } from "react-resizable-panels"
import * as React from "react"
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

// ---- inlined from registry/default/lib/utils.ts ----
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

// ---- inlined from registry/default/ui/resizable.tsx ----
export function ResizablePanelGroup({
  className,
  style,
  ...props
}: ResizablePrimitive.GroupProps): React.ReactElement {
  return (
    <ResizablePrimitive.Group
      className={cn("flex h-full w-full", className)}
      data-slot="resizable-panel-group"
      // The library sets an inline 100% height and width; clear them so size classes like h-80 apply.
      style={{ height: undefined, width: undefined, ...style }}
      {...props}
    />
  );
}

export function ResizablePanel(
  props: ResizablePrimitive.PanelProps,
): React.ReactElement {
  return <ResizablePrimitive.Panel data-slot="resizable-panel" {...props} />;
}

export function ResizableHandle({
  withHandle,
  className,
  ...props
}: ResizablePrimitive.SeparatorProps & {
  /** Show a grip on the handle so it reads as draggable. */
  withHandle?: boolean;
}): React.ReactElement {
  return (
    <ResizablePrimitive.Separator
      className={cn(
        // aria-orientation is "vertical" for a side-by-side group's handle and "horizontal" for a stacked one.
        "relative flex w-px shrink-0 items-center justify-center bg-border outline-none transition-colors after:absolute after:inset-y-0 after:left-1/2 after:w-2 after:-translate-x-1/2 focus-visible:bg-ring aria-[orientation=horizontal]:h-px aria-[orientation=horizontal]:w-full aria-[orientation=horizontal]:after:inset-x-0 aria-[orientation=horizontal]:after:inset-y-auto aria-[orientation=horizontal]:after:top-1/2 aria-[orientation=horizontal]:after:left-0 aria-[orientation=horizontal]:after:h-2 aria-[orientation=horizontal]:after:w-full aria-[orientation=horizontal]:after:translate-x-0 aria-[orientation=horizontal]:after:-translate-y-1/2 data-[separator=active]:bg-ring data-[separator=hover]:bg-muted-foreground/48 [&[aria-orientation=horizontal]>div]:rotate-90",
        className,
      )}
      data-slot="resizable-handle"
      {...props}
    >
      {withHandle && (
        <div className="z-10 flex h-4 w-3 items-center justify-center rounded-sm border bg-background shadow-xs/5">
          <GripVerticalIcon aria-hidden="true" className="size-2.5" />
        </div>
      )}
    </ResizablePrimitive.Separator>
  );
}

export { ResizablePrimitive };

// title: Mail layout with collapsible nav and saved sizes
"use client";

const NAV = [
  { icon: InboxIcon, label: "Inbox" },
  { icon: StarIcon, label: "Starred" },
  { icon: SendIcon, label: "Sent" },
];

const MAIL = [
  { from: "Stripe", subject: "Your October invoice" },
  { from: "Maya Patel", subject: "Re: retry backoff" },
  { from: "GitHub", subject: "[cnippet/ui] PR #482 merged" },
];

export default function Particle() {
  // Saves the sizes to localStorage, so a reload keeps the layout.
  const { defaultLayout, onLayoutChanged } = useDefaultLayout({
    id: "v-resizable-4",
    storage: typeof window === "undefined" ? undefined : localStorage,
  });

  return (
    <ResizablePanelGroup
      className="h-72 w-full max-w-2xl overflow-hidden rounded-xl border text-sm"
      defaultLayout={defaultLayout}
      onLayoutChanged={onLayoutChanged}
    >
      <ResizablePanel
        collapsedSize="52px"
        collapsible
        defaultSize="24%"
        id="nav"
        minSize="18%"
      >
        <nav className="flex h-full flex-col gap-0.5 overflow-hidden p-2">
          {NAV.map((item, i) => (
            <span
              className={`flex items-center gap-2 rounded-md px-2.5 py-1.5 ${i === 0 ? "bg-accent text-accent-foreground" : "text-muted-foreground"}`}
              key={item.label}
            >
              <item.icon aria-hidden="true" className="size-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </span>
          ))}
        </nav>
      </ResizablePanel>
      <ResizableHandle withHandle />
      <ResizablePanel defaultSize="36%" id="list" minSize="24%">
        <ul className="flex h-full flex-col divide-y overflow-auto">
          {MAIL.map((m, i) => (
            <li
              className={`px-3 py-2.5 ${i === 1 ? "bg-muted/60" : ""}`}
              key={m.subject}
            >
              <p className="truncate font-medium">{m.from}</p>
              <p className="truncate text-muted-foreground text-xs">
                {m.subject}
              </p>
            </li>
          ))}
        </ul>
      </ResizablePanel>
      <ResizableHandle withHandle />
      <ResizablePanel id="detail" minSize="30%">
        <div className="flex h-full flex-col gap-2 p-4">
          <p className="font-medium">Re: retry backoff</p>
          <p className="text-muted-foreground">
            Capping at 30s works. Drag the nav past its minimum to collapse it
            to icons; the sizes survive a reload.
          </p>
        </div>
      </ResizablePanel>
    </ResizablePanelGroup>
  );
}
