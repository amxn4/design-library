"use client"

import { cn } from "@/lib/utils"
import React, { createContext, useContext } from "react"

// ---- inlined from src/components/custom/ui/liquid-glass.tsx ----
export interface LiquidGlassSvgFilterProps {
  id?: string;
  baseFrequency?: string;
  scale?: number;
  bgImage?: string;
}

export function LiquidGlassSvgFilter({
  id = "glass-blur-ai",
  baseFrequency = "0.003 0.007",
  scale = 200,
  bgImage = "https://cdn.21st.dev/assets/mirror/97/97f7fae3389916d6320adf65f13179ee1638358f163ee61cecedc7dc63b2f631.webp",
}: LiquidGlassSvgFilterProps) {
  return (
    <>
      {bgImage && (
        <img
          src={bgImage}
          alt=""
          aria-hidden="true"
          style={{
            position: "fixed",
            top: "-9999px",
            left: "-9999px",
            width: "1px",
            height: "1px",
            opacity: 0,
            pointerEvents: "none",
          }}
        />
      )}
      <svg
        style={{
          position: "fixed",
          top: "-9999px",
          left: "-9999px",
          width: 0,
          height: 0,
          pointerEvents: "none",
        }}
        aria-hidden="true"
      >
        <defs>
          <filter
            id={id}
            x="-20%"
            y="-20%"
            width="140%"
            height="140%"
            filterUnits="objectBoundingBox"
          >
            <feTurbulence
              type="fractalNoise"
              baseFrequency={baseFrequency}
              numOctaves="1"
              result="turbulence"
            />
            <feDisplacementMap
              in="SourceGraphic"
              in2="turbulence"
              scale={scale}
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>
    </>
  );
}

export function formatRadius(radius?: string | number | boolean): string | undefined {
  if (radius === undefined || radius === null) return undefined;
  if (radius === false || radius === 0 || radius === "0" || radius === "0px") return "0px";
  if (typeof radius === "number") return `${radius}px`;
  if (typeof radius === "string") {
    if (
      radius.endsWith("px") ||
      radius.endsWith("rem") ||
      radius.endsWith("em") ||
      radius.endsWith("%") ||
      radius.includes("var(") ||
      radius.includes("calc(")
    ) {
      return radius;
    }
    const parsed = parseFloat(radius);
    if (!isNaN(parsed)) {
      return `${parsed}px`;
    }
  }
  return undefined;
}

export interface LiquidGlassBackgroundProps {
  className?: string;
  style?: React.CSSProperties;
  /**
   * Dynamic rounding radius. Can be a number (in px), a CSS length string ("16px", "1.5rem"),
   * or omitted to inherit the border-radius set on the parent/wrapper component.
   */
  radius?: string | number | boolean;
  bgImage?: string;
  filterId?: string;
  showSpecularHighlight?: boolean;
  contrastOverlayClassName?: string;
  bgPosition?: string;
  showOuterShadow?: boolean;
  shadowStyle?: React.CSSProperties;
}

export function LiquidGlassBackground({
  className,
  style,
  radius,
  bgImage = "https://cdn.21st.dev/assets/mirror/97/97f7fae3389916d6320adf65f13179ee1638358f163ee61cecedc7dc63b2f631.webp",
  filterId = "glass-blur-ai",
  showSpecularHighlight = true,
  contrastOverlayClassName = "bg-black/30 dark:bg-black/45 backdrop-blur-[2px]",
  bgPosition = "center",
  showOuterShadow = true,
  shadowStyle,
}: LiquidGlassBackgroundProps) {
  const formattedRadius = formatRadius(radius);

  const bgStyle: React.CSSProperties = {
    ...(formattedRadius ? { borderRadius: formattedRadius } : {}),
    ...style,
  };

  return (
    <div
      style={bgStyle}
      className={cn(
        "absolute inset-0 pointer-events-none z-0 rounded-[inherit] overflow-hidden isolate [contain:paint] [transform:translateZ(0)]",
        className
      )}
    >
      {/* Inner Clipping Container for Liquid Background Stack */}
      <div
        className="absolute inset-0 overflow-hidden rounded-[inherit] pointer-events-none z-0 [mask-image:linear-gradient(white,white)] [-webkit-mask-image:-webkit-radial-gradient(white,white)]"
        style={formattedRadius ? { borderRadius: formattedRadius } : undefined}
      >
        {/* Layer 0: Liquid SVG Displaced Wave Background */}
        <div
          className="absolute -inset-10"
          style={{
            backgroundImage: `url("${bgImage}")`,
            backgroundSize: "cover",
            backgroundPosition: bgPosition,
            filter: `url(#${filterId})`,
            transform: "scale(1.1)",
          }}
        />

        {/* Layer 1: Contrast overlay & soft backdrop blur */}
        <div className={cn("absolute inset-0", contrastOverlayClassName)} />

        {/* Layer 2: Ambient Drop Shadow & Subtle Glow */}
        {showOuterShadow && (
          <div
            className="absolute inset-0 rounded-[inherit]"
            style={{
              boxShadow:
                "0 0 40px rgba(0, 0, 0, 0.35), 0 0 20px rgba(255, 255, 255, 0.08)",
              ...(formattedRadius ? { borderRadius: formattedRadius } : {}),
              ...shadowStyle,
            }}
          />
        )}
      </div>

      {/* Layer 3: Specular Inner Border Highlight */}
      {showSpecularHighlight && (
        <div
          className="absolute inset-0 z-40 pointer-events-none rounded-[inherit] border border-white/40 dark:border-white/15"
          style={{
            boxShadow:
              "inset 2px 2px 2px 0 rgba(255, 255, 255, 0.45), inset -2px -2px 2px 0 rgba(255, 255, 255, 0.3)",
            ...(formattedRadius ? { borderRadius: formattedRadius } : {}),
          }}
        />
      )}
    </div>
  );
}

export interface LiquidGlassWrapperProps
  extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode;
  className?: string;
  radius?: string | number | boolean;
  bgImage?: string;
  filterId?: string;
  showSpecularHighlight?: boolean;
  contrastOverlayClassName?: string;
  bgPosition?: string;
  showOuterShadow?: boolean;
  shadowStyle?: React.CSSProperties;
}

export const LiquidGlassWrapper = React.forwardRef<
  HTMLDivElement,
  LiquidGlassWrapperProps
>(
  (
    {
      children,
      className,
      style,
      radius,
      bgImage,
      filterId,
      showSpecularHighlight = true,
      contrastOverlayClassName,
      bgPosition,
      showOuterShadow,
      shadowStyle,
      ...props
    },
    ref
  ) => {
    const formattedRadius = formatRadius(radius);

    const wrapperStyle: React.CSSProperties = {
      ...(formattedRadius ? { borderRadius: formattedRadius } : {}),
      ...style,
    };

    return (
      <div
        ref={ref}
        style={wrapperStyle}
        className={cn(
          "relative overflow-hidden isolate [contain:paint] [transform:translateZ(0)]",
          className
        )}
        {...props}
      >
        <LiquidGlassBackground
          radius={radius}
          bgImage={bgImage}
          filterId={filterId}
          showSpecularHighlight={showSpecularHighlight}
          contrastOverlayClassName={contrastOverlayClassName}
          bgPosition={bgPosition}
          showOuterShadow={showOuterShadow}
          shadowStyle={shadowStyle}
        />
        <div
          className="relative z-10 w-full h-full flex flex-col rounded-[inherit]"
          style={formattedRadius ? { borderRadius: formattedRadius } : undefined}
        >
          {children}
        </div>
      </div>
    );
  }
);

LiquidGlassWrapper.displayName = "LiquidGlassWrapper";

// ---- inlined from src/components/custom/blocks/glass-panel-context.ts ----
/**
 * The page's surface treatment. `glass` is frosted panels over an aurora;
 * `solid` is plain theme cards with an ordinary shadow on a flat ground.
 */
export type SurfaceVariant = "glass" | "solid" | "liquid-glass";

/** Set by `GlassBackdrop` for every `GlassPanel` inside it. */
export const SurfaceContext = createContext<SurfaceVariant>("glass");

/** The surface variant of the enclosing `GlassBackdrop`. */
export const useSurface = () => useContext(SurfaceContext);

// The surface context and its hook, `useSurface`, live in glass-panel-context.ts.

// ==========================================
// 1. GLASS BACKDROP — aurora ground + bento grid
// ==========================================
// The surface the panels sit on. Profile Page, Book Appointment and Booking
// Card all build on this pair; it has no opinion about what the page is.

export interface GlassBackdropProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Frosted glass over an aurora, solid cards with a shadow, or liquid-glass refraction. */
  variant?: SurfaceVariant;
  /**
   * Three colours washed behind the glass, top-left / top-right / bottom.
   * Any CSS colour. The defaults are violet, sky and peach. Ignored by `solid`.
   */
  aurora?: [string, string, string];
  /**
   * Background image URL. `liquid-glass` refracts it; `glass` shows it full-bleed
   * behind the panels instead of the aurora. Fades in once loaded.
   */
  bgImage?: string;
  /** Classes for the inner grid — row heights, gaps, a max width. */
  gridClassName?: string;
  /** Classes for the inner LiquidGlassWrapper — controls width ratio on large screens. */
  wrapperClassName?: string;
  /** Dynamic rounding radius for the wrapper/backdrop. Can be a string ("1.5rem", "var(--radius-3xl)") or number (px). */
  radius?: string | number;
}

// Fades the photo in on load so it never pops. Cached images that finish before
// hydration are caught by the `complete` check.
function BackdropImage({
  src,
  className,
  style,
}: {
  src: string;
  className?: string;
  style?: React.CSSProperties;
}) {
  const ref = React.useRef<HTMLImageElement>(null);
  const [loaded, setLoaded] = React.useState(false);
  React.useEffect(() => {
    const img = ref.current;
    if (img?.complete && img.naturalWidth > 0) setLoaded(true);
  }, [src]);
  return (
    <img
      ref={ref}
      src={src}
      alt=""
      aria-hidden="true"
      decoding="async"
      onLoad={() => setLoaded(true)}
      style={style}
      className={cn(
        "absolute inset-0 size-full object-cover select-none pointer-events-none rounded-[inherit] transition-opacity duration-700 ease-out motion-reduce:transition-none",
        loaded ? "opacity-100" : "opacity-0",
        className,
      )}
    />
  );
}

export function GlassBackdrop({
  className,
  gridClassName,
  wrapperClassName,
  radius,
  children,
  variant = "glass",
  aurora = ["#a78bfa", "#7dd3fc", "#fdba74"],
  bgImage,
  ...props
}: GlassBackdropProps) {
  if (variant === "liquid-glass") {
    const liquidBg =
      bgImage ||
      "https://cdn.21st.dev/assets/mirror/97/97f7fae3389916d6320adf65f13179ee1638358f163ee61cecedc7dc63b2f631.webp";
    const filterId = "glass-blur-profile";

    return (
      <SurfaceContext.Provider value={variant}>
        <div
          data-liquid-glass=""
          className={cn(
            "relative isolate w-full h-auto min-h-0 lg:h-full lg:min-h-[560px] flex flex-col justify-center overflow-hidden rounded-[var(--radius-3xl,2rem)] text-white p-4 sm:p-6",
            className,
          )}
          {...props}
        >
          {/* Full-bleed background image - spans 100% width and height of outer container, completely unwrapped */}
          <LiquidGlassSvgFilter id={filterId} bgImage={liquidBg} />
          <BackdropImage
            src={liquidBg}
            style={radius ? { borderRadius: formatRadius(radius) } : undefined}
            className="z-0"
          />

          {/* LiquidGlassWrapper wraps ONLY the component grid area */}
          <LiquidGlassWrapper
            radius={radius ?? "var(--radius-3xl, 1.75rem)"}
            bgImage={liquidBg}
            filterId={filterId}
            contrastOverlayClassName="bg-black/15 backdrop-blur-[1px]"
            className={cn(
              "relative z-10 w-full lg:w-[40%] lg:max-w-[40%] mx-auto text-white transition-all duration-300 p-1 sm:p-2 [--foreground:#ffffff] [--muted-foreground:rgba(255,255,255,0.85)]",
              wrapperClassName,
            )}
          >
            <div
              className={cn(
                "grid grid-cols-1 gap-4 md:grid-cols-6 lg:grid-cols-12 text-white",
                gridClassName,
              )}
            >
              {children}
            </div>
          </LiquidGlassWrapper>
        </div>
      </SurfaceContext.Provider>
    );
  }

  return (
    <SurfaceContext.Provider value={variant}>
      <div
        className={cn(
          "relative isolate w-full overflow-hidden bg-background text-foreground",
          className,
        )}
        {...props}
      >
        {/* The blobs are what the glass blurs. They sit still — the only thing
          that moves on this page is the live marker on the dial. */}
        {variant === "glass" && bgImage && (
          <>
            <BackdropImage src={bgImage} className="-z-10" />
            <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-black/10 dark:bg-black/45" />
          </>
        )}
        {variant === "glass" && !bgImage && (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 -z-10"
          >
            <span
              style={{ background: aurora[0] }}
              className="absolute -left-32 -top-32 size-[32rem] rounded-full opacity-80 blur-3xl dark:opacity-35"
            />
            <span
              style={{ background: aurora[1] }}
              className="absolute -right-24 top-16 size-[28rem] rounded-full opacity-80 blur-3xl dark:opacity-35"
            />
            <span
              style={{ background: aurora[2] }}
              className="absolute -bottom-40 left-1/3 size-[32rem] rounded-full opacity-70 blur-3xl dark:opacity-30"
            />
          </div>
        )}

        <div className={cn("grid grid-cols-1 gap-4 p-4 sm:p-6 md:grid-cols-6 lg:grid-cols-12", gridClassName)}>
          {children}
        </div>
      </div>
    </SurfaceContext.Provider>
  );
}

// ==========================================
// 2. GLASS PANEL — one recipe, four shapes
// ==========================================
export type GlassShape = "slab" | "tile" | "disc" | "capsule";

const SHAPES: Record<GlassShape, string> = {
  /** Hero-level surface. */
  slab: "rounded-[var(--radius-3xl,2rem)]",
  /** Everyday content tile. */
  tile: "rounded-[var(--radius-2xl,1.5rem)]",
  /** A circle — for a single number or an icon. */
  disc: "aspect-square rounded-full",
  /** Chips, action bars, anything one line tall. */
  capsule: "rounded-full",
};

export interface GlassPanelProps extends React.HTMLAttributes<HTMLDivElement> {
  shape?: GlassShape;
  /** Lifts on hover and shows a pointer — for panels that open something. */
  interactive?: boolean;
  /** Override the surface set by the enclosing `GlassBackdrop`. */
  variant?: SurfaceVariant;
  /** Optional custom rounding radius override. */
  radius?: string | number;
}

// No strokes: each surface is lit by an inset top highlight and a long, soft,
// negative-spread drop, so edges come from light and tone, not a border.
const SURFACES: Record<SurfaceVariant, { base: string; hover: string }> = {
  glass: {
    base:
      "bg-card/40 backdrop-blur-md backdrop-saturate-150 shadow-[inset_0_1px_0_rgba(255,255,255,0.8),inset_0_-1px_0_rgba(255,255,255,0.15),0_1px_2px_rgba(0,0,0,0.04),0_12px_32px_-16px_rgba(0,0,0,0.18)] " +
      "dark:bg-foreground/[0.06] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_1px_2px_rgba(0,0,0,0.3),0_24px_48px_-28px_rgba(0,0,0,0.9)]",
    hover:
      "hover:bg-card/55 hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_24px_48px_-24px_rgb(0_0_0/0.28)] dark:hover:bg-foreground/[0.09]",
  },
  solid: {
    base:
      "bg-card shadow-[0_1px_2px_rgba(0,0,0,0.04),0_12px_32px_-16px_rgba(0,0,0,0.18)] " +
      "dark:shadow-[0_1px_2px_rgba(0,0,0,0.4),0_16px_40px_-20px_rgba(0,0,0,0.9)]",
    hover: "hover:shadow-[0_24px_48px_-24px_rgb(0_0_0/0.28)]",
  },
  "liquid-glass": {
    base:
      "bg-white/15 text-white backdrop-saturate-150 shadow-[0_8px_32px_rgba(0,0,0,0.15),inset_0_1px_1px_rgba(255,255,255,0.5),inset_0_0_0_1px_rgba(255,255,255,0.1)]",
    hover: "hover:bg-white/25",
  },
};

export function GlassPanel({
  shape = "tile",
  interactive = false,
  variant,
  radius,
  className,
  style,
  children,
  ...props
}: GlassPanelProps) {
  const inherited = useSurface();
  const surface = SURFACES[variant ?? inherited];
  const formattedRadius = formatRadius(radius);
  return (
    <div
      style={formattedRadius ? { borderRadius: formattedRadius, ...style } : style}
      className={cn(
        "relative",
        surface.base,
        SHAPES[shape],
        interactive &&
          cn(
            "cursor-pointer transition-[transform,background-color,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 active:scale-[0.98] active:duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100",
            surface.hover,
          ),
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export default GlassBackdrop
