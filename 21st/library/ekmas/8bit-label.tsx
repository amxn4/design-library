"use client";

import * as React from "react";
import { cn } from "@/lib/utils";
import { Input as InputPrimitive } from "@base-ui/react/input";

/**
 * 8bit/ui Label — https://8bit.cnlibs.com/docs/label
 *
 * The 8-bit look (pixel-notched corners, pixel borders and focus rings) lives
 * in the 8bit/ui global stylesheet. The rules this component needs are
 * inlined below and injected once at load, so this file is self-contained.
 * Pixel size is controlled with --pixel-size. Headings use `font-heading`,
 * which falls back to --font-heading, then --font-pixel, then the inherited
 * font.
 *
 * Bundled with: input.tsx.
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

const PIXEL_STYLE_ID = "8bit-label-styles";

function ensurePixelStyles() {
  if (typeof document === "undefined") return;
  if (document.getElementById(PIXEL_STYLE_ID)) return;
  const style = document.createElement("style");
  style.id = PIXEL_STYLE_ID;
  style.textContent = PIXEL_STYLES;
  document.head.appendChild(style);
}

ensurePixelStyles();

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

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <div
      data-slot="input-wrapper"
      className={cn(
        "px-rounded-sm px-border-sm [--pixel-size:3px] [--px-border-color:var(--input)] has-[input:focus-visible]:[--px-border-color:var(--ring)] has-[input:disabled]:opacity-50 has-[input[aria-invalid=true]]:[--px-border-color:var(--destructive)]",
        className
      )}
    >
      <InputPrimitive
        type={type}
        data-slot="input"
        className="h-9 w-full min-w-0 bg-transparent px-2.5 py-1 text-base transition-[color] outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:text-foreground placeholder:text-muted-foreground disabled:pointer-events-none disabled:cursor-not-allowed md:text-sm"
        {...props}
      />
    </div>
  );
}

export { Input };
