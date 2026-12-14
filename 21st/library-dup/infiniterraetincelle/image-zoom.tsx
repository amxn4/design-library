"use client";

/**
 * PrequelUI Animate — MIT — https://prequeluianimate.terravidhal.me
 */

import * as React from "react";
import { motion, useReducedMotion } from "motion/react";

type ClassValue = string | number | null | false | undefined;

function cn(...inputs: ClassValue[]): string {
  return inputs.filter(Boolean).join(" ");
}

const subscribe = () => () => {};

function useHydratedReducedMotion() {
  const reduce = useReducedMotion() ?? false;
  const mounted = React.useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  return mounted ? reduce : false;
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function BrokenImageIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="size-6"
    >
      <rect
        x="3"
        y="4"
        width="18"
        height="16"
        rx="2.5"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="m4 17 5-5 4 4 2-2 5 4"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="9" cy="9" r="1.4" fill="currentColor" />
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="size-3.5">
      <path
        d="M8 3v10M3 8h10"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function MinusIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="size-3.5">
      <path
        d="M3 8h10"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function ResetIcon() {
  return (
    <svg viewBox="0 0 16 16" fill="none" aria-hidden="true" className="size-3.5">
      <path
        d="M13 8a5 5 0 1 1-1.6-3.7"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M13 2.8V5h-2.2"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export type ImageZoomVariant = "zoom" | "lens" | "preview" | "compare";

export type ImageZoomLensShape = "circle" | "square";

export type ImageZoomPreviewPosition =
  | "top-left"
  | "top-right"
  | "bottom-left"
  | "bottom-right";

export type ImageZoomPoint = { x: number; y: number };

export interface ImageZoomProps
  extends Omit<
    React.ComponentProps<"div">,
    "children" | "onLoad" | "onError"
  > {
  /** Image source URL. */
  src: string;
  /** Alternative text describing the image. Use an empty string only when the
   * surrounding content already describes it. */
  alt: string;
  /**
   * Interaction style: `zoom` scales the whole frame toward the pointer,
   * `lens` shows a circular magnifier that follows the pointer, `preview`
   * shows a picture-in-picture panel with a magnified crop, and `compare`
   * splits the frame with a draggable divider between the original and a
   * magnified copy.
   * @default "zoom"
   */
  variant?: ImageZoomVariant;
  /** How much the frame grows in `zoom` mode. @default 2.5 */
  zoomScale?: number;
  /**
   * Diameter of the magnifier in `lens` mode, in pixels. It shrinks to fit
   * frames smaller than this value. @default 180
   */
  lensSize?: number;
  /** Magnification factor of the lens, preview panel or compare view. @default 3 */
  lensZoom?: number;
  /** Lower bound reachable with wheel zoom or the controls. @default 1 */
  minZoom?: number;
  /** Upper bound reachable with wheel zoom or the controls. @default 4 */
  maxZoom?: number;
  /** Amount added or removed by a wheel notch or a control press. @default 0.4 */
  zoomStep?: number;
  /** Zoom with the wheel or trackpad. @default false */
  scrollZoom?: boolean;
  /** Render zoom-in, zoom-out and reset buttons over the image. @default false */
  showControls?: boolean;
  /** Corner used by the controls. @default "bottom-right" */
  controlsPosition?: ImageZoomPreviewPosition;
  /** Accessible name of the zoom-in button. @default "Zoom in" */
  zoomInLabel?: string;
  /** Accessible name of the zoom-out button. @default "Zoom out" */
  zoomOutLabel?: string;
  /** Accessible name of the reset button. @default "Reset zoom" */
  resetLabel?: string;
  /** Outline of the magnifier in `lens` mode. @default "circle" */
  lensShape?: ImageZoomLensShape;
  /** Preferred width of the `preview` panel in pixels. @default 200 */
  previewSize?: number;
  /** Corner used by the `preview` panel. @default "bottom-right" */
  previewPosition?: ImageZoomPreviewPosition;
  /** Initial divider position in `compare` mode, as a percentage. @default 50 */
  defaultSplit?: number;
  /** Called with the new divider percentage whenever it moves in `compare` mode. */
  onSplitChange?: (split: number) => void;
  /**
   * Render a magnification badge (`2.5×`) inside the lens or preview panel.
   * Defaults to `true` for `lens` and `preview`, `false` for `zoom`.
   */
  showZoomBadge?: boolean;
  /** Zoom while the pointer is over the frame (`zoom` mode). @default true */
  zoomOnHover?: boolean;
  /** Toggle zoom by clicking, tapping, or pressing Enter/Space. @default true */
  zoomOnClick?: boolean;
  /** Enable the zoom or magnifier while the frame has keyboard focus. @default true */
  zoomOnFocus?: boolean;
  /** Drag, or use the arrow keys, to pan around while zoomed. @default true */
  panOnZoom?: boolean;
  /** Reset the zoom, pan and lens on a double click. @default true */
  doubleClickToReset?: boolean;
  /** Start locked in the zoomed state. @default false */
  defaultZoomed?: boolean;
  /** Initial zoom origin in percentages, e.g. `{ x: 50, y: 35 }`. @default center */
  defaultOrigin?: ImageZoomPoint;
  /** Show the magnifier at a fixed point (percentages) before any interaction. */
  defaultLensAt?: ImageZoomPoint;
  /** Disable every interaction. @default false */
  disabled?: boolean;
  /** How the image fills its frame. @default "cover" */
  fit?: React.CSSProperties["objectFit"];
  /** Native browser loading strategy. @default "lazy" */
  loading?: "eager" | "lazy";
  /** Extra classes applied to the underlying image. */
  imageClassName?: string;
  /** Content rendered when the image fails to load. */
  fallback?: React.ReactNode;
  /** Text shown under the broken-image icon. @default "Image unavailable" */
  errorLabel?: string;
  /** Called whenever the zoomed state changes (`zoom` mode). */
  onZoomChange?: (zoomed: boolean) => void;
  /** Called after the image has loaded. */
  onLoad?: React.ReactEventHandler<HTMLImageElement>;
  /** Called if the image fails to load. */
  onError?: React.ReactEventHandler<HTMLImageElement>;
}

/**
 * An accessible image viewer with four modes: a pointer-following zoom, a
 * circular magnifier lens, a picture-in-picture preview panel, and a
 * before/after compare divider. In `zoom` mode the locked image can be panned
 * by dragging or with the arrow keys. Optional wheel zoom and on-image controls
 * adjust the magnification between `minZoom` and `maxZoom`. Keyboard users can
 * move the lens or preview with the arrow keys, move the compare divider or the
 * zoomed frame, toggle the zoom with Enter/Space and reset it with Escape.
 * Loading and error states are handled in place.
 *
 * @requires react, motion/react
 */
export function ImageZoom({
  src,
  alt,
  variant = "zoom",
  zoomScale = 2.5,
  lensSize = 180,
  lensZoom = 3,
  minZoom = 1,
  maxZoom = 4,
  zoomStep = 0.4,
  scrollZoom = false,
  showControls = false,
  controlsPosition = "bottom-right",
  zoomInLabel = "Zoom in",
  zoomOutLabel = "Zoom out",
  resetLabel = "Reset zoom",
  lensShape = "circle",
  previewSize = 200,
  previewPosition = "bottom-right",
  defaultSplit = 50,
  onSplitChange,
  showZoomBadge,
  zoomOnHover = true,
  zoomOnClick = true,
  zoomOnFocus = true,
  panOnZoom = true,
  doubleClickToReset = true,
  defaultZoomed = false,
  defaultOrigin,
  defaultLensAt,
  disabled = false,
  fit = "cover",
  loading = "lazy",
  imageClassName,
  fallback,
  errorLabel = "Image unavailable",
  onZoomChange,
  onLoad,
  onError,
  className,
  style,
  onClick,
  onDoubleClick,
  onKeyDown,
  onFocus,
  onBlur,
  onPointerEnter,
  onPointerLeave,
  onPointerMove,
  onPointerDown,
  onPointerUp,
  onPointerCancel,
  "aria-label": ariaLabel,
  "aria-describedby": ariaDescribedBy,
  ...props
}: ImageZoomProps) {
  const rootRef = React.useRef<HTMLDivElement>(null);
  const layerRef = React.useRef<HTMLDivElement>(null);
  const imgRef = React.useRef<HTMLImageElement>(null);
  const pointerInside = React.useRef(false);
  const frameRef = React.useRef<number | null>(null);
  const pendingRef = React.useRef<{ x: number; y: number } | null>(null);
  const originRef = React.useRef<ImageZoomPoint>({
    x: defaultOrigin?.x ?? 50,
    y: defaultOrigin?.y ?? 50,
  });
  const dragRef = React.useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    baseX: number;
    baseY: number;
    moved: boolean;
  } | null>(null);
  const dividerRef = React.useRef<number | null>(null);
  const suppressClickRef = React.useRef(false);

  const safeMin = Math.max(1, Math.min(minZoom, maxZoom));
  const safeMax = Math.max(safeMin, Math.max(minZoom, maxZoom));

  const [hovered, setHovered] = React.useState(false);
  const [focused, setFocused] = React.useState(false);
  const [keyboardZoom, setKeyboardZoom] = React.useState(false);
  const [locked, setLocked] = React.useState(defaultZoomed);
  const [lensOn, setLensOn] = React.useState(Boolean(defaultLensAt));
  const [lens, setLens] = React.useState<ImageZoomPoint | null>(null);
  const [pan, setPan] = React.useState<ImageZoomPoint>({ x: 0, y: 0 });
  const [panning, setPanning] = React.useState(false);
  const [split, setSplit] = React.useState(() => clamp(defaultSplit, 6, 94));
  const [compareOrigin, setCompareOrigin] = React.useState<ImageZoomPoint>(() => ({
    x: defaultOrigin?.x ?? 50,
    y: defaultOrigin?.y ?? 50,
  }));
  const [size, setSize] = React.useState({ width: 0, height: 0 });
  const [status, setStatus] = React.useState<"loading" | "loaded" | "error">(
    "loading",
  );
  const [scale, setScale] = React.useState(() =>
    clamp(
      variant === "lens" || variant === "preview" || variant === "compare"
        ? lensZoom
        : zoomScale,
      safeMin,
      safeMax,
    ),
  );

  const reduce = useHydratedReducedMotion();
  const safeZoom = clamp(scale, safeMin, safeMax);
  const safeLens = Math.max(48, lensSize);
  const safeStep = Math.max(0.05, zoomStep);
  const lensDiameter = Math.max(
    48,
    Math.min(safeLens, size.width || safeLens, size.height || safeLens),
  );

  const showsLens = variant === "lens" || variant === "preview";
  const isCompare = variant === "compare";
  const magnifies = showsLens || isCompare;
  const canClick = variant === "zoom" && !disabled && zoomOnClick;
  const canHover = variant === "zoom" && !disabled && zoomOnHover;
  const canFocus = variant === "zoom" && !disabled && zoomOnFocus;
  const interactive = magnifies ? !disabled : canClick || canHover || canFocus;
  const zoomed =
    !disabled &&
    (locked ||
      (canHover && hovered) ||
      (focused && canFocus && keyboardZoom));
  const activeScale = zoomed ? safeZoom : 1;
  const withBadge = showZoomBadge ?? magnifies;

  React.useEffect(() => {
    setScale(
      clamp(magnifies ? lensZoom : zoomScale, safeMin, safeMax),
    );
  }, [lensZoom, magnifies, safeMax, safeMin, zoomScale]);

  const adjustScale = React.useCallback(
    (delta: number) => {
      if (disabled) return;
      setScale((current) => clamp(current + delta, safeMin, safeMax));
      if (showsLens) {
        setLensOn(true);
      } else if (variant === "zoom") {
        setLocked(true);
        setKeyboardZoom(true);
      }
    },
    [disabled, showsLens, safeMax, safeMin, variant],
  );

  const resetScale = React.useCallback(() => {
    setScale(
      clamp(magnifies ? lensZoom : zoomScale, safeMin, safeMax),
    );
  }, [lensZoom, magnifies, safeMax, safeMin, zoomScale]);

  const resetView = React.useCallback(() => {
    setLocked(false);
    setKeyboardZoom(false);
    setPan({ x: 0, y: 0 });
    if (showsLens) setLensOn(false);
    setSplit(clamp(defaultSplit, 6, 94));
    const next = { x: defaultOrigin?.x ?? 50, y: defaultOrigin?.y ?? 50 };
    originRef.current = next;
    if (layerRef.current) {
      layerRef.current.style.transformOrigin = `${next.x}% ${next.y}%`;
    }
    setCompareOrigin(next);
    resetScale();
  }, [
    defaultOrigin?.x,
    defaultOrigin?.y,
    defaultSplit,
    resetScale,
    showsLens,
  ]);

  React.useEffect(() => {
    const root = rootRef.current;
    if (!root || !scrollZoom || disabled || !interactive) return;
    const handleWheel = (event: WheelEvent) => {
      if (event.deltaY === 0) return;
      event.preventDefault();
      adjustScale(event.deltaY < 0 ? safeStep : -safeStep);
    };
    root.addEventListener("wheel", handleWheel, { passive: false });
    return () => root.removeEventListener("wheel", handleWheel);
  }, [adjustScale, disabled, interactive, safeStep, scrollZoom]);

  const instructionsId = React.useId();
  const resetHint = doubleClickToReset ? " Double click to reset." : "";
  const wheelHint = scrollZoom ? " Scroll to adjust the zoom." : "";
  const instructions = isCompare
    ? `Drag the divider or use the left and right arrow keys to compare the original and magnified image. Use the up and down arrow keys to move the focus, Home to recentre and Escape to reset.${resetHint}${wheelHint}`
    : variant === "lens"
      ? `Use the arrow keys to move the magnifier. Press Escape to dismiss it.${wheelHint}`
      : variant === "preview"
        ? `Use the arrow keys to move the preview. Press Escape to dismiss it.${wheelHint}`
        : canClick
          ? panOnZoom
            ? `Press Enter or Space to toggle the zoom. While zoomed, drag or use the arrow keys to pan. Press Escape to reset.${resetHint}${wheelHint}`
            : `Press Enter or Space to toggle the zoom. Press Escape to reset it.${resetHint}${wheelHint}`
          : `Move the pointer over the image or focus it to zoom.${resetHint}${wheelHint}`;

  const previousSrc = React.useRef(src);
  React.useEffect(() => {
    if (previousSrc.current === src) return;
    previousSrc.current = src;
    setStatus("loading");
  }, [src]);

  React.useEffect(() => {
    const image = imgRef.current;
    if (!image) return;
    if (image.complete) {
      setStatus(image.naturalWidth > 0 ? "loaded" : "error");
    }
  }, [src]);

  React.useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const update = () => {
      const rect = root.getBoundingClientRect();
      setSize({ width: rect.width, height: rect.height });
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(root);
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
    };
  }, []);

  React.useEffect(() => {
    return () => {
      if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
    };
  }, []);

  const placeLens = React.useCallback(
    (clientX: number, clientY: number) => {
      const root = rootRef.current;
      if (!root) return;
      const rect = root.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const radius =
        variant === "lens"
          ? Math.min(safeLens, rect.width, rect.height) / 2
          : 0;
      setLens({
        x: clamp(clientX - rect.left, radius, rect.width - radius),
        y: clamp(clientY - rect.top, radius, rect.height - radius),
      });
    },
    [safeLens, variant],
  );

  const scheduleLens = React.useCallback(
    (clientX: number, clientY: number) => {
      pendingRef.current = { x: clientX, y: clientY };
      if (frameRef.current !== null) return;
      frameRef.current = requestAnimationFrame(() => {
        frameRef.current = null;
        const point = pendingRef.current;
        if (!point) return;
        placeLens(point.x, point.y);
      });
    },
    [placeLens],
  );

  const moveCompare = React.useCallback(
    (clientX: number, clientY: number) => {
      const root = rootRef.current;
      if (!root) return;
      const rect = root.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const x = clamp(((clientX - rect.left) / rect.width) * 100, 0, 100);
      const y = clamp(((clientY - rect.top) / rect.height) * 100, 0, 100);
      originRef.current = { x, y };
      setCompareOrigin({ x, y });
      setSplit(clamp(x, 6, 94));
    },
    [],
  );

  React.useEffect(() => {
    if (!showsLens || size.width === 0 || size.height === 0) return;
    const radius =
      variant === "lens" ? Math.min(safeLens, size.width, size.height) / 2 : 0;

    if (defaultLensAt) {
      setLens({
        x: clamp((defaultLensAt.x / 100) * size.width, radius, size.width - radius),
        y: clamp(
          (defaultLensAt.y / 100) * size.height,
          radius,
          size.height - radius,
        ),
      });
      setLensOn(true);
      return;
    }

    setLens((current) =>
      current ?? { x: size.width / 2, y: size.height / 2 },
    );
  }, [
    defaultLensAt?.x,
    defaultLensAt?.y,
    showsLens,
    safeLens,
    size.height,
    size.width,
    variant,
  ]);

  const setOrigin = React.useCallback((clientX: number, clientY: number) => {
    const root = rootRef.current;
    const layer = layerRef.current;
    if (!root || !layer) return;
    const rect = root.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const x = clamp(((clientX - rect.left) / rect.width) * 100, 0, 100);
    const y = clamp(((clientY - rect.top) / rect.height) * 100, 0, 100);
    originRef.current = { x, y };
    layer.style.transformOrigin = `${x}% ${y}%`;
  }, []);

  const setOriginPercent = React.useCallback((x: number, y: number) => {
    const next = { x: clamp(x, 0, 100), y: clamp(y, 0, 100) };
    originRef.current = next;
    if (layerRef.current) {
      layerRef.current.style.transformOrigin = `${next.x}% ${next.y}%`;
    }
  }, []);

  const clampPan = React.useCallback(
    (x: number, y: number): ImageZoomPoint => {
      const spanX = size.width * (safeZoom - 1);
      const spanY = size.height * (safeZoom - 1);
      const originX = originRef.current.x / 100;
      const originY = originRef.current.y / 100;
      return {
        x: clamp(x, -spanX * (1 - originX), spanX * originX),
        y: clamp(y, -spanY * (1 - originY), spanY * originY),
      };
    },
    [safeZoom, size.height, size.width],
  );

  React.useEffect(() => {
    if (variant !== "zoom") return;
    setOriginPercent(defaultOrigin?.x ?? 50, defaultOrigin?.y ?? 50);
  }, [defaultOrigin?.x, defaultOrigin?.y, setOriginPercent, variant]);

  React.useEffect(() => {
    if (!isCompare) return;
    setSplit(clamp(defaultSplit, 6, 94));
  }, [defaultSplit, isCompare]);

  React.useEffect(() => {
    if (!isCompare) return;
    setCompareOrigin({
      x: defaultOrigin?.x ?? 50,
      y: defaultOrigin?.y ?? 50,
    });
  }, [defaultOrigin?.x, defaultOrigin?.y, isCompare]);

  React.useEffect(() => {
    if (!zoomed) return;
    setPan((current) => {
      const next = clampPan(current.x, current.y);
      return next.x === current.x && next.y === current.y ? current : next;
    });
  }, [clampPan, zoomed]);

  React.useEffect(() => {
    if (zoomed) return;
    dragRef.current = null;
    setPanning(false);
    setPan((current) =>
      current.x === 0 && current.y === 0 ? current : { x: 0, y: 0 },
    );
  }, [zoomed]);

  React.useEffect(() => {
    if (!disabled) return;
    setHovered(false);
    setFocused(false);
    setKeyboardZoom(false);
    setLocked(false);
    setLensOn(false);
  }, [disabled]);

  const changeRef = React.useRef(onZoomChange);
  React.useEffect(() => {
    changeRef.current = onZoomChange;
  }, [onZoomChange]);

  const previousZoomed = React.useRef(zoomed);
  React.useEffect(() => {
    if (previousZoomed.current === zoomed) return;
    previousZoomed.current = zoomed;
    changeRef.current?.(zoomed);
  }, [zoomed]);

  const splitChangeRef = React.useRef(onSplitChange);
  React.useEffect(() => {
    splitChangeRef.current = onSplitChange;
  }, [onSplitChange]);

  const previousSplit = React.useRef(split);
  React.useEffect(() => {
    if (previousSplit.current === split) return;
    previousSplit.current = split;
    splitChangeRef.current?.(split);
  }, [split]);

  const moveLens = React.useCallback(
    (deltaX: number, deltaY: number) => {
      if (size.width === 0 || size.height === 0) return;
      const radius =
        variant === "lens" ? Math.min(safeLens, size.width, size.height) / 2 : 0;
      const base = lens ?? { x: size.width / 2, y: size.height / 2 };
      setLens({
        x: clamp(base.x + deltaX, radius, size.width - radius),
        y: clamp(base.y + deltaY, radius, size.height - radius),
      });
      setLensOn(true);
    },
    [lens, safeLens, size.height, size.width, variant],
  );

  const canPan = variant === "zoom" && panOnZoom && zoomed && !disabled;
  const cursor = disabled
    ? "default"
    : isCompare
      ? "col-resize"
      : magnifies
        ? "crosshair"
        : interactive
          ? canPan
            ? panning
              ? "grabbing"
              : "grab"
            : zoomed
              ? "zoom-out"
              : "zoom-in"
          : "default";

  const showLens = variant === "lens" && lens !== null && size.width > 0;
  const previewWidth = Math.max(
    120,
    Math.min(previewSize, Math.round(size.width * 0.55) || previewSize),
  );
  const previewHeight = Math.round(previewWidth * 0.7);
  const showPreview =
    variant === "preview" && lens !== null && size.width > 0;
  const previewCorner =
    previewPosition === "top-left"
      ? "left-3 top-3"
      : previewPosition === "top-right"
        ? "right-3 top-3"
        : previewPosition === "bottom-left"
          ? "bottom-3 left-3"
          : "bottom-3 right-3";
  const controlsCorner =
    controlsPosition === "top-left"
      ? "left-3 top-3"
      : controlsPosition === "top-right"
        ? "right-3 top-3"
        : controlsPosition === "bottom-left"
          ? "bottom-3 left-3"
          : "bottom-3 right-3";
  const controlsVisible =
    showControls && interactive && status !== "error";

  return (
    <div
      {...props}
      ref={rootRef}
      data-slot="image-zoom"
      data-variant={variant}
      data-panning={panning || undefined}
      data-state={
        status === "error"
          ? "error"
          : status === "loading"
            ? "loading"
            : isCompare
              ? "compare"
              : zoomed
                ? "zoomed"
                : "idle"
      }
      role={
        disabled
          ? undefined
          : isCompare
            ? "slider"
            : canClick
              ? "button"
              : interactive
                ? "group"
                : undefined
      }
      tabIndex={interactive ? 0 : undefined}
      aria-pressed={canClick ? locked : undefined}
      aria-valuemin={isCompare && !disabled ? 0 : undefined}
      aria-valuemax={isCompare && !disabled ? 100 : undefined}
      aria-valuenow={isCompare && !disabled ? Math.round(split) : undefined}
      aria-valuetext={
        isCompare && !disabled
          ? `${Math.round(split)}% of the original image visible`
          : undefined
      }
      aria-orientation={
        isCompare && !disabled ? "horizontal" : undefined
      }
      aria-label={
        interactive
          ? (ariaLabel ??
            (isCompare
              ? `Compare image${alt ? `: ${alt}` : ""}`
              : magnifies
                ? `${variant === "lens" ? "Magnify" : "Inspect"} image${alt ? `: ${alt}` : ""}`
                : `Zoom image${alt ? `: ${alt}` : ""}`))
          : ariaLabel
      }
      aria-describedby={cn(
        interactive ? instructionsId : undefined,
        ariaDescribedBy,
      ) || undefined}
      aria-busy={status === "loading" || undefined}
      className={cn(
        "relative select-none overflow-hidden bg-muted outline-none",
        interactive &&
          "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        disabled && "opacity-60",
        className,
      )}
      style={{
        touchAction: canPan || isCompare ? "none" : "manipulation",
        cursor,
        ...style,
      }}
      onFocus={(event) => {
        onFocus?.(event);
        setFocused(true);
        if (showsLens && !disabled) setLensOn(true);
        if (canFocus && event.currentTarget.matches(":focus-visible")) {
          setKeyboardZoom(true);
        }
      }}
      onBlur={(event) => {
        onBlur?.(event);
        setFocused(false);
        setKeyboardZoom(false);
        if (!pointerInside.current) setLensOn(false);
      }}
      onPointerEnter={(event) => {
        onPointerEnter?.(event);
        if (disabled) return;
        pointerInside.current = true;
        if (isCompare) return;
        if (showsLens) {
          scheduleLens(event.clientX, event.clientY);
          setLensOn(true);
          return;
        }
        if (!canHover || event.pointerType === "touch") return;
        setOrigin(event.clientX, event.clientY);
        setHovered(true);
      }}
      onPointerLeave={(event) => {
        onPointerLeave?.(event);
        pointerInside.current = false;
        if (dragRef.current) return;
        if (isCompare) return;
        if (showsLens) {
          if (!focused) setLensOn(false);
          return;
        }
        if (event.pointerType === "touch") return;
        setHovered(false);
      }}
      onPointerMove={(event) => {
        onPointerMove?.(event);
        if (disabled) return;
        if (isCompare) {
          if (
            dividerRef.current !== null &&
            dividerRef.current === event.pointerId
          ) {
            moveCompare(event.clientX, event.clientY);
          }
          return;
        }
        const drag = dragRef.current;
        if (drag && drag.pointerId === event.pointerId) {
          const deltaX = event.clientX - drag.startX;
          const deltaY = event.clientY - drag.startY;
          if (!drag.moved && Math.hypot(deltaX, deltaY) > 2) {
            drag.moved = true;
          }
          if (drag.moved) {
            setPan(clampPan(drag.baseX + deltaX, drag.baseY + deltaY));
            return;
          }
        }
        if (showsLens) {
          if (event.pointerType === "touch" && event.buttons === 0) return;
          scheduleLens(event.clientX, event.clientY);
          setLensOn(true);
          return;
        }
        if (!canHover || event.pointerType === "touch") return;
        setOrigin(event.clientX, event.clientY);
      }}
      onPointerDown={(event) => {
        onPointerDown?.(event);
        if (disabled) return;
        if (isCompare) {
          pointerInside.current = true;
          dividerRef.current = event.pointerId;
          event.currentTarget.setPointerCapture?.(event.pointerId);
          moveCompare(event.clientX, event.clientY);
          return;
        }
        if (showsLens) {
          pointerInside.current = true;
          placeLens(event.clientX, event.clientY);
          setLensOn(true);
          return;
        }
        if (canPan) {
          dragRef.current = {
            pointerId: event.pointerId,
            startX: event.clientX,
            startY: event.clientY,
            baseX: pan.x,
            baseY: pan.y,
            moved: false,
          };
          event.currentTarget.setPointerCapture?.(event.pointerId);
          setPanning(true);
        }
      }}
      onPointerUp={(event) => {
        onPointerUp?.(event);
        const drag = dragRef.current;
        if (drag && drag.pointerId === event.pointerId) {
          if (drag.moved) suppressClickRef.current = true;
          dragRef.current = null;
          setPanning(false);
          if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
            event.currentTarget.releasePointerCapture?.(event.pointerId);
          }
        }
        if (dividerRef.current === event.pointerId) {
          dividerRef.current = null;
          if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
            event.currentTarget.releasePointerCapture?.(event.pointerId);
          }
        }
        if (showsLens && event.pointerType === "touch" && !focused) {
          setLensOn(false);
        }
      }}
      onPointerCancel={(event) => {
        onPointerCancel?.(event);
        const drag = dragRef.current;
        if (drag && drag.pointerId === event.pointerId) {
          dragRef.current = null;
          setPanning(false);
        }
        if (dividerRef.current === event.pointerId) {
          dividerRef.current = null;
        }
      }}
      onClick={(event) => {
        onClick?.(event);
        if (suppressClickRef.current) {
          suppressClickRef.current = false;
          return;
        }
        if (!canClick) return;
        if (event.detail === 0) {
          setOriginPercent(50, 50);
        } else {
          setOrigin(event.clientX, event.clientY);
        }
        setLocked((value) => !value);
      }}
      onDoubleClick={(event) => {
        onDoubleClick?.(event);
        if (disabled || !doubleClickToReset) return;
        resetView();
      }}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (disabled) return;

        if (isCompare) {
          if (event.key === "Escape") {
            event.preventDefault();
            resetView();
            return;
          }
          if (event.key === "Home") {
            event.preventDefault();
            setSplit(clamp(defaultSplit, 6, 94));
            return;
          }
          const step = event.shiftKey ? 10 : 4;
          if (event.key === "ArrowLeft") {
            event.preventDefault();
            setSplit((current) => clamp(current - step, 6, 94));
            return;
          }
          if (event.key === "ArrowRight") {
            event.preventDefault();
            setSplit((current) => clamp(current + step, 6, 94));
            return;
          }
          if (event.key === "ArrowUp") {
            event.preventDefault();
            setCompareOrigin((current) => ({
              ...current,
              y: clamp(current.y - step, 0, 100),
            }));
            return;
          }
          if (event.key === "ArrowDown") {
            event.preventDefault();
            setCompareOrigin((current) => ({
              ...current,
              y: clamp(current.y + step, 0, 100),
            }));
            return;
          }
          return;
        }

        if (showsLens) {
          if (event.key === "Escape") {
            event.preventDefault();
            setLensOn(false);
            return;
          }
          if (event.key === "Home") {
            event.preventDefault();
            if (size.width === 0 || size.height === 0) return;
            const radius =
              variant === "lens"
                ? Math.min(safeLens, size.width, size.height) / 2
                : 0;
            setLens({
              x: Math.max(radius, size.width / 2),
              y: Math.max(radius, size.height / 2),
            });
            setLensOn(true);
            return;
          }
          const step = Math.max(
            12,
            Math.min(size.width, size.height) * 0.06,
          );
          const moves: Record<string, [number, number]> = {
            ArrowLeft: [-step, 0],
            ArrowRight: [step, 0],
            ArrowUp: [0, -step],
            ArrowDown: [0, step],
          };
          const move = moves[event.key];
          if (move) {
            event.preventDefault();
            moveLens(move[0], move[1]);
          }
          return;
        }

        if (variant === "zoom" && zoomed && panOnZoom) {
          if (event.key === "Home") {
            event.preventDefault();
            setPan({ x: 0, y: 0 });
            return;
          }
          const step = Math.max(16, Math.min(size.width, size.height) * 0.08);
          const moves: Record<string, [number, number]> = {
            ArrowLeft: [-step, 0],
            ArrowRight: [step, 0],
            ArrowUp: [0, -step],
            ArrowDown: [0, step],
          };
          const move = moves[event.key];
          if (move) {
            event.preventDefault();
            setPan((current) =>
              clampPan(current.x + move[0], current.y + move[1]),
            );
            return;
          }
        }

        if (event.key === "Escape" && (locked || keyboardZoom)) {
          event.preventDefault();
          setLocked(false);
          setKeyboardZoom(false);
          return;
        }
        if (!canClick) return;
        if (
          event.key === "Enter" ||
          event.key === " " ||
          event.key === "Spacebar"
        ) {
          event.preventDefault();
          if (zoomed) {
            setLocked(false);
            setKeyboardZoom(false);
          } else {
            setKeyboardZoom(true);
          }
        }
      }}
    >
      <span id={instructionsId} className="sr-only">
        {instructions}
      </span>

      <motion.div
        ref={layerRef}
        initial={false}
        animate={{
          scale: activeScale,
          x: zoomed ? pan.x : 0,
          y: zoomed ? pan.y : 0,
        }}
        transition={
          reduce
            ? { duration: 0 }
            : panning
              ? { duration: 0 }
              : { type: "spring", stiffness: 260, damping: 30 }
        }
        className={cn(
          "h-full w-full origin-center will-change-transform",
          status === "error" && "invisible",
        )}
      >
        <img
          ref={imgRef}
          src={src}
          alt={interactive ? "" : alt}
          loading={loading}
          decoding="async"
          draggable={false}
          onLoad={(event) => {
            setStatus("loaded");
            onLoad?.(event);
          }}
          onError={(event) => {
            setStatus("error");
            onError?.(event);
          }}
          className={cn(
            "block h-full w-full select-none",
            imageClassName,
          )}
          style={{ objectFit: fit }}
        />
      </motion.div>

      {status === "loading" ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 animate-pulse bg-gradient-to-r from-muted/50 via-muted/10 to-muted/50 motion-reduce:animate-none"
        />
      ) : null}

      {status === "error" ? (
        <span className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-muted px-4 text-center text-muted-foreground">
          {fallback ?? (
            <>
              <BrokenImageIcon />
              <span className="text-xs font-medium">{errorLabel}</span>
            </>
          )}
        </span>
      ) : null}

      {isCompare && status !== "error" ? (
        <>
          <div
            aria-hidden="true"
            className="absolute inset-0 z-10 overflow-hidden"
            style={{ clipPath: `inset(0 0 0 ${split}%)` }}
          >
            <div
              className="h-full w-full transition-transform duration-300 ease-out will-change-transform motion-reduce:transition-none"
              style={{
                transform: `scale(${safeZoom})`,
                transformOrigin: `${compareOrigin.x}% ${compareOrigin.y}%`,
              }}
            >
              <img
                src={src}
                alt=""
                aria-hidden="true"
                loading={loading}
                decoding="async"
                draggable={false}
                className={cn(
                  "block h-full w-full select-none",
                  imageClassName,
                )}
                style={{ objectFit: fit }}
              />
            </div>
            {withBadge ? (
              <span className="absolute right-3 top-3 rounded-full bg-foreground/80 px-2 py-0.5 text-[10px] font-medium tabular-nums text-background">
                {safeZoom.toFixed(1)}×
              </span>
            ) : null}
          </div>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 z-20 w-0.5 -translate-x-1/2 bg-background/95 ring-1 ring-foreground/20"
            style={{ left: `${split}%` }}
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 z-20 flex size-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-background text-foreground shadow-lg"
            style={{ left: `${split}%` }}
          >
            <svg viewBox="0 0 24 24" fill="none" className="size-4">
              <path
                d="m9 7-4 5 4 5M15 7l4 5-4 5"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
        </>
      ) : null}

      {showLens && lens ? (
        <span
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute z-10 overflow-hidden border border-background/80 shadow-2xl ring-1 ring-foreground/10 transition-opacity duration-200 motion-reduce:transition-none",
            lensShape === "circle" ? "rounded-full" : "rounded-xl",
          )}
          style={{
            width: lensDiameter,
            height: lensDiameter,
            left: lens.x - lensDiameter / 2,
            top: lens.y - lensDiameter / 2,
            opacity: lensOn && status !== "error" ? 1 : 0,
          }}
        >
          <img
            src={src}
            alt=""
            aria-hidden="true"
            draggable={false}
            className="absolute select-none"
            style={{
              width: size.width,
              height: size.height,
              maxWidth: "none",
              left: lensDiameter / 2 - lens.x,
              top: lensDiameter / 2 - lens.y,
              objectFit: fit,
              transform: `scale(${safeZoom})`,
              transformOrigin: `${lens.x}px ${lens.y}px`,
            }}
          />
          {withBadge ? (
            <span className="absolute bottom-1.5 left-1/2 -translate-x-1/2 rounded-full bg-foreground/80 px-1.5 py-0.5 text-[10px] font-medium tabular-nums text-background">
              {safeZoom.toFixed(1)}×
            </span>
          ) : null}
        </span>
      ) : null}

      {showPreview && lens ? (
        <span
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute z-10 overflow-hidden rounded-2xl border border-background/80 bg-muted shadow-2xl ring-1 ring-foreground/10 transition-opacity duration-200 motion-reduce:transition-none",
            previewCorner,
          )}
          style={{
            width: previewWidth,
            height: previewHeight,
            opacity: lensOn && status !== "error" ? 1 : 0,
          }}
        >
          <img
            src={src}
            alt=""
            aria-hidden="true"
            draggable={false}
            className="absolute select-none"
            style={{
              width: size.width,
              height: size.height,
              maxWidth: "none",
              left: previewWidth / 2 - lens.x,
              top: previewHeight / 2 - lens.y,
              objectFit: fit,
              transform: `scale(${safeZoom})`,
              transformOrigin: `${lens.x}px ${lens.y}px`,
            }}
          />
          {withBadge ? (
            <span className="absolute bottom-2 right-2 rounded-full bg-foreground/80 px-2 py-0.5 text-[10px] font-medium tabular-nums text-background">
              {safeZoom.toFixed(1)}×
            </span>
          ) : null}
        </span>
      ) : null}

      {controlsVisible ? (
        <span
          className={cn(
            "absolute z-30 flex items-center gap-0.5 rounded-full border border-border bg-background/85 p-1 text-foreground shadow-sm backdrop-blur",
            controlsCorner,
          )}
        >
          <button
            type="button"
            aria-label={zoomOutLabel}
            disabled={safeZoom <= safeMin}
            onPointerDown={(event) => event.stopPropagation()}
            onClick={(event) => {
              event.stopPropagation();
              adjustScale(-safeStep);
            }}
            onDoubleClick={(event) => event.stopPropagation()}
            onKeyDown={(event) => event.stopPropagation()}
            className="flex size-7 items-center justify-center rounded-full transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-40"
          >
            <MinusIcon />
          </button>
          <button
            type="button"
            aria-label={zoomInLabel}
            disabled={safeZoom >= safeMax}
            onPointerDown={(event) => event.stopPropagation()}
            onClick={(event) => {
              event.stopPropagation();
              adjustScale(safeStep);
            }}
            onDoubleClick={(event) => event.stopPropagation()}
            onKeyDown={(event) => event.stopPropagation()}
            className="flex size-7 items-center justify-center rounded-full transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-40"
          >
            <PlusIcon />
          </button>
          <button
            type="button"
            aria-label={resetLabel}
            onPointerDown={(event) => event.stopPropagation()}
            onClick={(event) => {
              event.stopPropagation();
              resetView();
            }}
            onDoubleClick={(event) => event.stopPropagation()}
            onKeyDown={(event) => event.stopPropagation()}
            className="flex size-7 items-center justify-center rounded-full transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <ResetIcon />
          </button>
          <span
            aria-hidden="true"
            className="px-1.5 text-[10px] font-medium tabular-nums text-muted-foreground"
          >
            {safeZoom.toFixed(1)}×
          </span>
        </span>
      ) : null}
    </div>
  );
}

export default ImageZoom;
