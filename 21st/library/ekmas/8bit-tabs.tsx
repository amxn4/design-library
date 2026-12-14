"use client";

import { Tabs as TabsPrimitive } from "@base-ui/react/tabs";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/**
 * 8bit/ui Tabs — https://8bit.cnlibs.com/docs/tabs
 *
 * The 8-bit look (pixel-notched corners, pixel borders and focus rings) lives
 * in the 8bit/ui global stylesheet. The rules this component needs are
 * inlined below and injected once at load, so this file is self-contained.
 * Pixel size is controlled with --pixel-size. Headings use `font-heading`,
 * which falls back to --font-heading, then --font-pixel, then the inherited
 * font.
 */

const PIXEL_STYLES = `
:where(.px-rounded-sm) {
  --px: var(--pixel-size, 3px);
  --px-shape: polygon(
    0 var(--px),
    var(--px) var(--px),
    var(--px) 0,
    calc(100% - var(--px)) 0,
    calc(100% - var(--px)) var(--px),
    100% var(--px),
    100% calc(100% - var(--px)),
    calc(100% - var(--px)) calc(100% - var(--px)),
    calc(100% - var(--px)) 100%,
    var(--px) 100%,
    var(--px) calc(100% - var(--px)),
    0 calc(100% - var(--px))
  );
  border-radius: 0;
  clip-path: var(--px-shape);
}
:where(.px-rounded-md) {
  --px: var(--pixel-size, 3px);
  --px2: calc(var(--pixel-size, 3px) * 2);
  --px-shape: polygon(
    0 var(--px2),
    var(--px) var(--px2),
    var(--px) var(--px),
    var(--px2) var(--px),
    var(--px2) 0,
    calc(100% - var(--px2)) 0,
    calc(100% - var(--px2)) var(--px),
    calc(100% - var(--px)) var(--px),
    calc(100% - var(--px)) var(--px2),
    100% var(--px2),
    100% calc(100% - var(--px2)),
    calc(100% - var(--px)) calc(100% - var(--px2)),
    calc(100% - var(--px)) calc(100% - var(--px)),
    calc(100% - var(--px2)) calc(100% - var(--px)),
    calc(100% - var(--px2)) 100%,
    var(--px2) 100%,
    var(--px2) calc(100% - var(--px)),
    var(--px) calc(100% - var(--px)),
    var(--px) calc(100% - var(--px2)),
    0 calc(100% - var(--px2))
  );
  border-radius: 0;
  clip-path: var(--px-shape);
}
:where(.px-rounded-tl-md) {
  --px: var(--pixel-size, 3px);
  --px2: calc(var(--pixel-size, 3px) * 2);
  --px-shape: polygon(
    0 var(--px2),
    var(--px) var(--px2),
    var(--px) var(--px),
    var(--px2) var(--px),
    var(--px2) 0,
    100% 0,
    100% 100%,
    0 100%
  );
  border-radius: 0;
  clip-path: var(--px-shape);
}
:where(.px-rounded-tr-md) {
  --px: var(--pixel-size, 3px);
  --px2: calc(var(--pixel-size, 3px) * 2);
  --px-shape: polygon(
    0 0,
    calc(100% - var(--px2)) 0,
    calc(100% - var(--px2)) var(--px),
    calc(100% - var(--px)) var(--px),
    calc(100% - var(--px)) var(--px2),
    100% var(--px2),
    100% 100%,
    0 100%
  );
  border-radius: 0;
  clip-path: var(--px-shape);
}
:where(.px-ring) {
  position: relative;
  isolation: isolate;
  &:focus-visible {
    background-color: var(--px-ring-color, var(--ring));
  }
  &::after {
    position: absolute;
    inset: var(--px-face-offset, var(--px-ring-width, 2px));
    z-index: -2;
    pointer-events: none;
    content: "";
    background: var(--px-bg, transparent);
    clip-path: var(--px-shape, none);
  }
}
:where(.group\\/tabs-list)[data-variant="default"] .group-data-\\[variant\\=default\\]\\/tabs-list\\:px-rounded-md {
  --px: var(--pixel-size, 3px);
  --px2: calc(var(--pixel-size, 3px) * 2);
  --px-shape: polygon(
    0 var(--px2),
    var(--px) var(--px2),
    var(--px) var(--px),
    var(--px2) var(--px),
    var(--px2) 0,
    calc(100% - var(--px2)) 0,
    calc(100% - var(--px2)) var(--px),
    calc(100% - var(--px)) var(--px),
    calc(100% - var(--px)) var(--px2),
    100% var(--px2),
    100% calc(100% - var(--px2)),
    calc(100% - var(--px)) calc(100% - var(--px2)),
    calc(100% - var(--px)) calc(100% - var(--px)),
    calc(100% - var(--px2)) calc(100% - var(--px)),
    calc(100% - var(--px2)) 100%,
    var(--px2) 100%,
    var(--px2) calc(100% - var(--px)),
    var(--px) calc(100% - var(--px)),
    var(--px) calc(100% - var(--px2)),
    0 calc(100% - var(--px2))
  );
  border-radius: 0;
  clip-path: var(--px-shape);
}
:where(.group\\/tabs-list)[data-variant="line"] .group-data-\\[variant\\=line\\]\\/tabs-list\\:first\\:px-rounded-tl-md:first-child {
  --px: var(--pixel-size, 3px);
  --px2: calc(var(--pixel-size, 3px) * 2);
  --px-shape: polygon(
    0 var(--px2),
    var(--px) var(--px2),
    var(--px) var(--px),
    var(--px2) var(--px),
    var(--px2) 0,
    100% 0,
    100% 100%,
    0 100%
  );
  border-radius: 0;
  clip-path: var(--px-shape);
}
:where(.group\\/tabs-list)[data-variant="line"] .group-data-\\[variant\\=line\\]\\/tabs-list\\:last\\:px-rounded-tr-md:last-child {
  --px: var(--pixel-size, 3px);
  --px2: calc(var(--pixel-size, 3px) * 2);
  --px-shape: polygon(
    0 0,
    calc(100% - var(--px2)) 0,
    calc(100% - var(--px2)) var(--px),
    calc(100% - var(--px)) var(--px),
    calc(100% - var(--px)) var(--px2),
    100% var(--px2),
    100% 100%,
    0 100%
  );
  border-radius: 0;
  clip-path: var(--px-shape);
}
`;

const PIXEL_STYLE_ID = "8bit-tabs-styles";

function ensurePixelStyles() {
  if (typeof document === "undefined") return;
  if (document.getElementById(PIXEL_STYLE_ID)) return;
  const style = document.createElement("style");
  style.id = PIXEL_STYLE_ID;
  style.textContent = PIXEL_STYLES;
  document.head.appendChild(style);
}

ensurePixelStyles();

function Tabs({
  className,
  orientation = "horizontal",
  ...props
}: TabsPrimitive.Root.Props) {
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      data-orientation={orientation}
      className={cn(
        "group/tabs flex gap-2 data-[orientation=horizontal]:flex-col has-[[data-slot=tabs-list][data-variant=line]]:gap-0",
        className
      )}
      {...props}
    />
  );
}

const tabsListVariants = cva(
  "group/tabs-list items-center justify-center text-muted-foreground group-data-[orientation=horizontal]/tabs:grid group-data-[orientation=horizontal]/tabs:h-9 group-data-[orientation=horizontal]/tabs:w-fit group-data-[orientation=horizontal]/tabs:auto-cols-fr group-data-[orientation=horizontal]/tabs:grid-flow-col group-data-[orientation=vertical]/tabs:flex group-data-[orientation=vertical]/tabs:h-fit group-data-[orientation=vertical]/tabs:w-fit group-data-[orientation=vertical]/tabs:flex-col",
  {
    variants: {
      variant: {
        default: "px-rounded-sm [--pixel-size:3px] gap-1 bg-muted p-[3px]",
        line: "group-data-[orientation=horizontal]/tabs:w-full bg-transparent",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

function TabsList({
  className,
  variant = "default",
  ...props
}: TabsPrimitive.List.Props & VariantProps<typeof tabsListVariants>) {
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      data-variant={variant}
      className={cn(tabsListVariants({ variant }), className)}
      {...props}
    />
  );
}

function TabsTrigger({
  className,
  unrounded,
  ...props
}: TabsPrimitive.Tab.Props & {
  /** Force this trigger to have no px-rounded corners, regardless of its
   * position in the list. For the "line" variant, the first/last triggers
   * round their outer top corner automatically via :first-child/:last-child
   * CSS — this prop is an explicit, JS-driven escape hatch for triggers in
   * between, so "is this the middle one" never depends on the CSS cascade. */
  unrounded?: boolean;
}) {
  return (
    <TabsPrimitive.Tab
      data-slot="tabs-trigger"
      className={cn(
        "relative inline-flex h-[calc(100%-1px)] flex-1 items-center justify-center gap-1.5 px-ring [--px-bg:transparent] px-2 py-1 text-sm whitespace-nowrap text-foreground/60 [transition-property:color]! focus-visible:z-10 group-data-[orientation=vertical]/tabs:w-full group-data-[orientation=vertical]/tabs:justify-start hover:text-foreground disabled:pointer-events-none disabled:opacity-50 has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 aria-disabled:pointer-events-none aria-disabled:opacity-50 dark:text-muted-foreground dark:hover:text-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        // Default variant: a rounded pill that fills with the page background when active.
        "group-data-[variant=default]/tabs-list:px-rounded-md group-data-[variant=default]/tabs-list:[--pixel-size:3px] group-data-[variant=default]/tabs-list:data-active:[--px-bg:var(--background)] group-data-[variant=default]/tabs-list:data-active:text-foreground dark:group-data-[variant=default]/tabs-list:data-active:[--px-bg:color-mix(in_oklab,var(--input)_30%,transparent)]",
        // Line variant: a flush, equal-width tab strip — only the outer edges round off, active fills with secondary.
        // Inactive tabs blend the focus ring's face into the page background, so
        // focus only ever shows as the thin ring border, not a solid fill.
        "group-data-[variant=line]/tabs-list:first:px-rounded-tl-md group-data-[variant=line]/tabs-list:last:px-rounded-tr-md group-data-[variant=line]/tabs-list:[--pixel-size:5px] group-data-[variant=line]/tabs-list:py-2 group-data-[variant=line]/tabs-list:text-base group-data-[variant=line]/tabs-list:data-active:[--px-bg:var(--secondary)] group-data-[variant=line]/tabs-list:data-active:text-secondary-foreground group-data-[variant=line]/tabs-list:not-data-active:focus-visible:[--px-bg:var(--background)]",
        unrounded && "[--px-shape:none]!",
        className
      )}
      {...props}
    />
  );
}

function TabsContent({ className, ...props }: TabsPrimitive.Panel.Props) {
  return (
    <TabsPrimitive.Panel
      data-slot="tabs-content"
      className={cn("flex-1 text-sm outline-none", className)}
      {...props}
    />
  );
}

export { Tabs, TabsContent, TabsList, TabsTrigger, tabsListVariants };
