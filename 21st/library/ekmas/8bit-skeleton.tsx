"use client";

import { cn } from "@/lib/utils";

/**
 * 8bit/ui Skeleton — https://8bit.cnlibs.com/docs/skeleton
 *
 * The 8-bit look (pixel-notched corners, pixel borders and focus rings) lives
 * in the 8bit/ui global stylesheet. The rules this component needs are
 * inlined below and injected once at load, so this file is self-contained.
 * Pixel size is controlled with --pixel-size. Headings use `font-heading`,
 * which falls back to --font-heading, then --font-pixel, then the inherited
 * font.
 */

const PIXEL_STYLES = `
:where(.animate-pixel-skeleton) {
  animation: pixel-skeleton 1.2s steps(1) infinite;
}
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
@keyframes pixel-skeleton {
  0% {
    background-color: var(--muted);
  }
  25% {
    background-color: color-mix(in oklab, var(--foreground) 10%, var(--muted));
  }
  50% {
    background-color: color-mix(in oklab, var(--foreground) 20%, var(--muted));
  }
  75% {
    background-color: color-mix(in oklab, var(--foreground) 30%, var(--muted));
  }
}
`;

const PIXEL_STYLE_ID = "8bit-skeleton-styles";

function ensurePixelStyles() {
  if (typeof document === "undefined") return;
  if (document.getElementById(PIXEL_STYLE_ID)) return;
  const style = document.createElement("style");
  style.id = PIXEL_STYLE_ID;
  style.textContent = PIXEL_STYLES;
  document.head.appendChild(style);
}

ensurePixelStyles();

function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      className={cn(
        "animate-pixel-skeleton px-rounded-sm [--pixel-size:5px]",
        className
      )}
      {...props}
    />
  );
}

export { Skeleton };
