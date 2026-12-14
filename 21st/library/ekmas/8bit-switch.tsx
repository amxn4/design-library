"use client";

import { Switch as SwitchPrimitive } from "@base-ui/react/switch";
import { cn } from "@/lib/utils";
import * as React from "react";

/**
 * 8bit/ui Switch — https://8bit.cnlibs.com/docs/switch
 *
 * The 8-bit look (pixel-notched corners, pixel borders and focus rings) lives
 * in the 8bit/ui global stylesheet. The rules this component needs are
 * inlined below and injected once at load, so this file is self-contained.
 * Pixel size is controlled with --pixel-size. Headings use `font-heading`,
 * which falls back to --font-heading, then --font-pixel, then the inherited
 * font.
 *
 * Bundled with: label.tsx.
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
:where(.px-border-sm) {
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
:where(.font-heading) {
  font-family: var(--font-heading, var(--font-pixel, inherit));
}
`;

const PIXEL_STYLE_ID = "8bit-switch-styles";

function ensurePixelStyles() {
  if (typeof document === "undefined") return;
  if (document.getElementById(PIXEL_STYLE_ID)) return;
  const style = document.createElement("style");
  style.id = PIXEL_STYLE_ID;
  style.textContent = PIXEL_STYLES;
  document.head.appendChild(style);
}

ensurePixelStyles();

function Switch({
  className,
  size = "default",
  ...props
}: SwitchPrimitive.Root.Props & {
  size?: "sm" | "default";
}) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      data-size={size}
      className={cn(
        "peer group/switch relative inline-flex shrink-0 items-center px-rounded-sm px-border-sm [--pixel-size:2px] [--px-border-color:transparent] shadow-xs transition-all outline-none after:absolute after:-inset-x-3 after:-inset-y-2 focus-visible:[--px-border-color:var(--ring)] focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:[--px-border-color:var(--destructive)] aria-invalid:ring-3 aria-invalid:ring-destructive/20 data-[size=default]:h-[18.4px] data-[size=default]:w-[32px] data-[size=sm]:h-[14px] data-[size=sm]:w-[24px] data-[size=sm]:[--pixel-size:1px] dark:aria-invalid:[--px-border-color:color-mix(in_oklab,var(--destructive)_50%,transparent)] dark:aria-invalid:ring-destructive/40 data-checked:bg-primary data-unchecked:bg-input dark:data-unchecked:bg-input/80 data-disabled:cursor-not-allowed data-disabled:opacity-50",
        className
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className="pointer-events-none block px-rounded-sm bg-background ring-0 transition-transform group-data-[size=default]/switch:size-4 group-data-[size=default]/switch:[--pixel-size:2px] group-data-[size=sm]/switch:size-3 group-data-[size=sm]/switch:[--pixel-size:1px] group-data-[size=default]/switch:data-checked:translate-x-[calc(100%-2px)] group-data-[size=sm]/switch:data-checked:translate-x-[calc(100%-2px)] dark:data-checked:bg-primary-foreground group-data-[size=default]/switch:data-unchecked:translate-x-[2px] group-data-[size=sm]/switch:data-unchecked:translate-x-[2px] dark:data-unchecked:bg-foreground"
      />
    </SwitchPrimitive.Root>
  );
}

export { Switch };

function Label({ className, ...props }: React.ComponentProps<"label">) {
  return (
    <label
      data-slot="label"
      className={cn(
        "flex items-center gap-2 text-sm leading-none font-heading select-none group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-50 peer-disabled:cursor-not-allowed peer-disabled:opacity-50",
        className
      )}
      {...props}
    />
  );
}

export { Label };
