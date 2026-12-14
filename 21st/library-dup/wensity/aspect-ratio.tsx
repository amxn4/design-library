"use client";

import * as React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/* ─── Types ─────────────────────────────────────────────────── */

export type AspectRatioVariant = "video" | "portrait" | "square" | "cinema" | "photo";

export interface AspectRatioProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Preset media ratio. Ignored when `ratio` is set. */
  variant?: AspectRatioVariant;
  /** Custom ratio (width / height), e.g. 16 / 9. Overrides `variant`. */
  ratio?: number;
}

export interface AspectRatioImageProps
  extends Omit<React.ImgHTMLAttributes<HTMLImageElement>, "onLoad"> {
  /** Shown behind the image until it finishes loading. Default: shimmer placeholder. */
  fallback?: React.ReactNode;
}

/* ─── Easing ────────────────────────────────────────────────── */

const EASE_OUT: [number, number, number, number] = [0.23, 1, 0.32, 1];

/* ─── Ratio Presets ─────────────────────────────────────────── */

const ratioPresets: Record<AspectRatioVariant, number> = {
  video: 16 / 9,
  portrait: 9 / 16,
  square: 1,
  cinema: 21 / 9,
  photo: 4 / 3,
};

/* ─── <AspectRatio> ─────────────────────────────────────────── */

export const AspectRatio = React.forwardRef<HTMLDivElement, AspectRatioProps>(
  ({ variant = "video", ratio, className, style, children, ...props }, ref) => {
    const resolvedRatio = ratio ?? ratioPresets[variant];

    return (
      <div
        ref={ref}
        data-slot="aspect-ratio"
        data-variant={ratio ? undefined : variant}
        style={{ aspectRatio: resolvedRatio, ...style }}
        className={cn(
          "relative w-full overflow-hidden rounded-[var(--primitive-radius-surface,1rem)]",
          "bg-[color-mix(in_srgb,var(--foreground)_4%,var(--background))]",
          "[&>img]:absolute [&>img]:inset-0 [&>img]:size-full [&>img]:object-cover",
          "[&>video]:absolute [&>video]:inset-0 [&>video]:size-full [&>video]:object-cover",
          className,
        )}
        {...props}
      >
        {children}
      </div>
    );
  },
);
AspectRatio.displayName = "AspectRatio";

/* ─── <AspectRatioImage> ────────────────────────────────────── */

export const AspectRatioImage = React.forwardRef<HTMLImageElement, AspectRatioImageProps>(
  ({ className, fallback, ...props }, ref) => {
    const [loadedSrc, setLoadedSrc] = React.useState<string | Blob | null>(null);
    const srcKey = props.src ?? "";
    const loaded = loadedSrc === srcKey;
    const prefersReducedMotion = useReducedMotion();
    const imgRef = React.useRef<HTMLImageElement | null>(null);

    useAspectRatioShimmerStyles();

    // Cached images can already be complete by the time we attach the onLoad
    // listener, so check again whenever the source changes.
    React.useEffect(() => {
      if (imgRef.current?.complete) setLoadedSrc(srcKey);
    }, [srcKey]);

    const setRefs = React.useCallback(
      (node: HTMLImageElement | null) => {
        imgRef.current = node;
        if (typeof ref === "function") ref(node);
        else if (ref) ref.current = node;
      },
      [ref],
    );

    // Destructure HTML-only event handlers that conflict with Framer Motion's
    // drag types to prevent TS2322 when spreading onto motion.img.
    const {
      onDrag: _onDrag,
      onDragStart: _onDragStart,
      onDragEnd: _onDragEnd,
      onAnimationStart: _onAnimationStart,
      ...safeProps
    } = props;

    return (
      <>
        {!loaded && (
          <div aria-hidden="true" data-slot="aspect-ratio-fallback" className="absolute inset-0">
            {fallback ?? <ShimmerFallback />}
          </div>
        )}
        <motion.img
          ref={setRefs}
          data-slot="aspect-ratio-image"
          data-loaded={loaded}
          initial={false}
          animate={{ opacity: loaded ? 1 : 0 }}
          transition={{ duration: prefersReducedMotion ? 0.15 : 0.25, ease: EASE_OUT }}
          onLoad={() => setLoadedSrc(srcKey)}
          className={cn("absolute inset-0 size-full object-cover", className)}
          {...safeProps}
        />
      </>
    );
  },
);
AspectRatioImage.displayName = "AspectRatioImage";

function ShimmerFallback() {
  return (
    <div
      className={cn(
        "relative size-full overflow-hidden",
        "bg-[color-mix(in_srgb,var(--foreground)_6%,var(--background))]",
        "[--wensity-aspect-ratio-glint:color-mix(in_srgb,var(--foreground)_14%,var(--background))]",
      )}
    >
      <div className="wensity-aspect-ratio-shimmer motion-safe:block hidden absolute inset-0" />
    </div>
  );
}

function useAspectRatioShimmerStyles() {
  React.useEffect(() => {
    ensureAspectRatioShimmerStyles();
  }, []);
}

function ensureAspectRatioShimmerStyles() {
  if (typeof document === "undefined") return;
  if (document.getElementById("wensity-aspect-ratio-styles")) return;

  const style = document.createElement("style");
  style.id = "wensity-aspect-ratio-styles";
  style.textContent = `
.wensity-aspect-ratio-shimmer {
  transform: translateX(-145%);
  background: linear-gradient(
    90deg,
    transparent 0%,
    transparent 32%,
    var(--wensity-aspect-ratio-glint) 50%,
    transparent 68%,
    transparent 100%
  );
  animation: wensity-aspect-ratio-shimmer 1.65s linear infinite;
  will-change: transform;
}

@keyframes wensity-aspect-ratio-shimmer {
  from { transform: translateX(-145%); }
  to { transform: translateX(145%); }
}
`;
  document.head.appendChild(style);
}
