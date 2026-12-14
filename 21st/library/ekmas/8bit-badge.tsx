"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

/**
 * 8bit/ui Badge — https://8bit.cnlibs.com/docs/badge
 *
 * The 8-bit look (pixel-notched corners, pixel borders and focus rings) lives
 * in the 8bit/ui global stylesheet. The rules this component needs are
 * inlined below and injected once at load, so this file is self-contained.
 * Pixel size is controlled with --pixel-size. Headings use `font-heading`,
 * which falls back to --font-heading, then --font-pixel, then the inherited
 * font.
 */

const PIXEL_STYLES = `
.px-rounded-sm {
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
.px-border-sm {
  position: relative;
  isolation: isolate;
  &::before {
    --px: var(--pixel-size, 3px);
    --pw: var(--px-border-width, 2px);
    --pxw: calc(var(--px) + var(--pw));
    position: absolute;
    inset: var(--px-border-offset, 0px);
    z-index: -1;
    pointer-events: none;
    content: "";
    background: var(--px-border-color, var(--border));
    clip-path: polygon(
      /* outer edge, clockwise */ 0 var(--px),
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
      0 calc(100% - var(--px)),
      0 var(--px),
      /* inner edge, counter-clockwise */ var(--pw) var(--pxw),
      var(--pw) calc(100% - var(--pxw)),
      var(--pxw) calc(100% - var(--pxw)),
      var(--pxw) calc(100% - var(--pw)),
      calc(100% - var(--pxw)) calc(100% - var(--pw)),
      calc(100% - var(--pxw)) calc(100% - var(--pxw)),
      calc(100% - var(--pw)) calc(100% - var(--pxw)),
      calc(100% - var(--pw)) var(--pxw),
      calc(100% - var(--pxw)) var(--pxw),
      calc(100% - var(--pxw)) var(--pw),
      var(--pxw) var(--pw),
      var(--pxw) var(--pxw),
      var(--pw) var(--pxw)
    );
  }
}
.px-ring {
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
`;

const PIXEL_STYLE_ID = "8bit-badge-styles";

function ensurePixelStyles() {
  if (typeof document === "undefined") return;
  if (document.getElementById(PIXEL_STYLE_ID)) return;
  const style = document.createElement("style");
  style.id = PIXEL_STYLE_ID;
  style.textContent = PIXEL_STYLES;
  document.head.appendChild(style);
}

ensurePixelStyles();

const badgeVariants = cva(
  "group/badge px-rounded-sm [--pixel-size:2px] px-ring inline-flex h-5 w-fit shrink-0 items-center justify-center gap-1 overflow-hidden px-2 py-0.5 text-xs whitespace-nowrap transition-all has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 aria-invalid:[--px-ring-color:var(--destructive)] [&>svg]:pointer-events-none [&>svg]:size-3!",
  {
    variants: {
      variant: {
        default:
          "[--px-bg:var(--primary)] text-primary-foreground [a]:hover:[--px-bg:color-mix(in_oklab,var(--primary)_80%,transparent)]",
        secondary:
          "[--px-bg:var(--secondary)] text-secondary-foreground [a]:hover:[--px-bg:color-mix(in_oklch,var(--secondary),var(--foreground)_5%)]",
        destructive:
          "[--px-bg:color-mix(in_oklab,var(--destructive)_10%,transparent)] text-destructive [--px-ring-color:color-mix(in_oklab,var(--destructive)_40%,transparent)] [a]:hover:[--px-bg:color-mix(in_oklab,var(--destructive)_20%,transparent)] dark:[--px-bg:color-mix(in_oklab,var(--destructive)_20%,transparent)] dark:[a]:hover:[--px-bg:color-mix(in_oklab,var(--destructive)_30%,transparent)]",
        outline:
          "px-border-sm [--px-bg:transparent] text-foreground [a]:hover:[--px-bg:var(--muted)] [a]:hover:text-muted-foreground",
        ghost:
          "[--px-bg:transparent] hover:[--px-bg:var(--muted)] hover:text-muted-foreground dark:hover:[--px-bg:color-mix(in_oklab,var(--muted)_50%,transparent)]",
        link: "text-primary underline-offset-4 hover:underline",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

function Badge({
  className,
  variant = "default",
  render,
  ...props
}: useRender.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return useRender({
    defaultTagName: "span",
    props: mergeProps<"span">(
      {
        className: cn(badgeVariants({ variant }), className),
      },
      props
    ),
    render,
    state: {
      slot: "badge",
      variant,
    },
  });
}

export { Badge, badgeVariants };
