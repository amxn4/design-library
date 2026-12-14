"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

/**
 * 8bit/ui Table — https://8bit.cnlibs.com/docs/table
 *
 * The 8-bit look (pixel-notched corners, pixel borders and focus rings) lives
 * in the 8bit/ui global stylesheet. The rules this component needs are
 * inlined below and injected once at load, so this file is self-contained.
 * Pixel size is controlled with --pixel-size. Headings use `font-heading`,
 * which falls back to --font-heading, then --font-pixel, then the inherited
 * font.
 */

const PIXEL_STYLES = `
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
:where(.px-border-md) {
  position: relative;
  isolation: isolate;
  &::before {
    --px: var(--pixel-size, 3px);
    --px2: calc(var(--pixel-size, 3px) * 2);
    --pw: var(--px-border-width, 2px);
    --pxw: calc(var(--px) + var(--pw));
    --px2w: calc(var(--px2) + var(--pw));
    position: absolute;
    inset: var(--px-border-offset, 0px);
    z-index: -1;
    pointer-events: none;
    content: "";
    background: var(--px-border-color, var(--border));
    clip-path: polygon(
      /* outer edge, clockwise */ 0 var(--px2),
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
      0 calc(100% - var(--px2)),
      0 var(--px2),
      /* inner edge, counter-clockwise */ var(--pw) var(--px2w),
      var(--pw) calc(100% - var(--px2w)),
      var(--pxw) calc(100% - var(--px2w)),
      var(--pxw) calc(100% - var(--pxw)),
      var(--px2w) calc(100% - var(--pxw)),
      var(--px2w) calc(100% - var(--pw)),
      calc(100% - var(--px2w)) calc(100% - var(--pw)),
      calc(100% - var(--px2w)) calc(100% - var(--pxw)),
      calc(100% - var(--pxw)) calc(100% - var(--pxw)),
      calc(100% - var(--pxw)) calc(100% - var(--px2w)),
      calc(100% - var(--pw)) calc(100% - var(--px2w)),
      calc(100% - var(--pw)) var(--px2w),
      calc(100% - var(--pxw)) var(--px2w),
      calc(100% - var(--pxw)) var(--pxw),
      calc(100% - var(--px2w)) var(--pxw),
      calc(100% - var(--px2w)) var(--pw),
      var(--px2w) var(--pw),
      var(--px2w) var(--pxw),
      var(--pxw) var(--pxw),
      var(--pxw) var(--px2w),
      var(--pw) var(--px2w)
    );
  }
}
`;

const PIXEL_STYLE_ID = "8bit-table-styles";

function ensurePixelStyles() {
  if (typeof document === "undefined") return;
  if (document.getElementById(PIXEL_STYLE_ID)) return;
  const style = document.createElement("style");
  style.id = PIXEL_STYLE_ID;
  style.textContent = PIXEL_STYLES;
  document.head.appendChild(style);
}

ensurePixelStyles();

function Table({ className, ...props }: React.ComponentProps<"table">) {
  return (
    <div
      data-slot="table-container"
      className="relative w-full overflow-x-auto"
    >
      <table
        data-slot="table"
        className={cn(
          "w-full px-rounded-md px-border-md [--pixel-size:5px] [--px-border-color:color-mix(in_oklab,var(--foreground)_10%,transparent)] caption-bottom text-sm",
          className
        )}
        {...props}
      />
    </div>
  );
}

function TableHeader({ className, ...props }: React.ComponentProps<"thead">) {
  return (
    <thead
      data-slot="table-header"
      className={cn("[&_tr]:border-b", className)}
      {...props}
    />
  );
}

function TableBody({ className, ...props }: React.ComponentProps<"tbody">) {
  return (
    <tbody
      data-slot="table-body"
      className={cn("[&_tr:last-child]:border-0", className)}
      {...props}
    />
  );
}

function TableFooter({ className, ...props }: React.ComponentProps<"tfoot">) {
  return (
    <tfoot
      data-slot="table-footer"
      className={cn("border-t bg-muted/50 [&>tr]:last:border-b-0", className)}
      {...props}
    />
  );
}

function TableRow({ className, ...props }: React.ComponentProps<"tr">) {
  return (
    <tr
      data-slot="table-row"
      className={cn(
        "w-full border-b transition-colors hover:bg-muted/50 has-aria-expanded:bg-muted/50 data-[state=selected]:bg-muted",
        className
      )}
      {...props}
    />
  );
}

function TableHead({ className, ...props }: React.ComponentProps<"th">) {
  return (
    <th
      data-slot="table-head"
      className={cn(
        "h-10 px-4 text-left align-middle whitespace-nowrap text-foreground [&:has([role=checkbox])]:pr-0",
        className
      )}
      {...props}
    />
  );
}

function TableCell({ className, ...props }: React.ComponentProps<"td">) {
  return (
    <td
      data-slot="table-cell"
      className={cn(
        "px-4 py-2 align-middle whitespace-nowrap [&:has([role=checkbox])]:pr-0",
        className
      )}
      {...props}
    />
  );
}

function TableCaption({
  className,
  ...props
}: React.ComponentProps<"caption">) {
  return (
    <caption
      data-slot="table-caption"
      className={cn("my-4 text-sm text-muted-foreground", className)}
      {...props}
    />
  );
}

export {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
};
