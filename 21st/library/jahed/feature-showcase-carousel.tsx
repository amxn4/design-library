"use client";

import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { ArrowUpRight, ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

// 1. Local physics & alignment tokens for single-file portability
const COMPONENT_THEME = {
  "--ease-spring": "cubic-bezier(0.175, 0.885, 0.32, 1.275)",
  "--ease-smooth": "cubic-bezier(0.22, 1, 0.36, 1)",
} as React.CSSProperties;

// Shared gutter keeps the heading, first card, and scroll-snap aligned at all widths
const SECTION_INSET =
  "max(clamp(2rem, 5vw, 4rem), calc((100% - 1380px) / 2 + 4rem))";

// 2. WebGL Night Sky Fragment Shader (Single-file portable)
const NIGHT_SKY_VERTEX = `
attribute vec2 corner;
void main() {
  gl_Position = vec4(corner, 0.0, 1.0);
}`;

const NIGHT_SKY_FRAGMENT = `precision highp float;
uniform vec2 u_size;
uniform float u_time;
uniform vec3 u_colour;
#define PX (1.0 / u_size.y)

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
}
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
    f.y
  );
}
float fbm(vec2 p) {
  float value = 0.0;
  float weight = 0.5;
  for (int i = 0; i < 5; i++) {
    value += weight * noise(p);
    p = p * 2.02 + vec2(17.1, 9.2);
    weight *= 0.5;
  }
  return value;
}
float grain() {
  return hash(gl_FragCoord.xy * 0.731 + floor(u_time * 12.0) * 1.37) - 0.5;
}

float streak(vec2 p, vec2 head, vec2 tail) {
  vec2 line = tail - head;
  float along = clamp(dot(p - head, line) / dot(line, line), 0.0, 1.0);
  return smoothstep(0.0035, 0.0, length(p - head - line * along)) * (1.0 - along);
}

vec3 scene(vec2 uv, float aspect, float t, vec3 colour) {
  vec2 p = vec2(uv.x * aspect, uv.y);
  float low = 1.0 - uv.y;
  vec3 c = mix(vec3(0.014, 0.018, 0.045), vec3(0.035, 0.05, 0.12), low * low);
  c += colour * 0.2 * pow(low, 4.0);
  c += colour * 0.09 * smoothstep(0.42, 0.8, fbm(p * 1.5 + vec2(t * 0.012, 0.0)));

  for (int i = 0; i < 3; i++) {
    float depth = float(i);
    vec2 grid = p * (22.0 + depth * 20.0) + depth * 13.0;
    vec2 cell = floor(grid);
    float chance = hash(cell + depth);
    vec2 at = 0.2 + 0.6 * vec2(hash(cell + 1.3), hash(cell + 2.7));
    float size = (0.05 + 0.1 * hash(cell + 5.0)) * (1.0 - depth * 0.2);
    float twinkle = 0.5 + 0.5 * sin(t * (1.0 + 3.0 * hash(cell + 8.0)) + chance * 30.0);
    float star = step(0.7, chance) * smoothstep(size, 0.0, length(fract(grid) - at)) * twinkle;
    c += mix(vec3(0.92, 0.95, 1.0), colour, 0.25) * star * (1.0 - depth * 0.25);
  }

  float turn = floor(t / 6.0);
  float flight = fract(t / 6.0) / 0.16;
  if (flight < 1.0) {
    vec2 start = vec2(aspect * (0.35 + 0.55 * hash(vec2(turn, 1.0))), 0.72 + 0.22 * hash(vec2(turn, 2.0)));
    vec2 way = normalize(vec2(-0.85, -0.38));
    vec2 head = start + way * flight * 0.55;
    c += vec3(1.0) * streak(p, head, head - way * 0.16) * sin(flight * 3.1416);
  }
  return c + grain() * 0.035;
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_size;
  gl_FragColor = vec4(scene(uv, u_size.x / u_size.y, u_time, u_colour), 1.0);
}`;

// 3. Variants via CVA
const carouselSectionVariants = cva("relative w-full overflow-hidden", {
  variants: {
    variant: {
      default: "bg-muted/45 dark:bg-background",
      elevated: "bg-background",
      minimal: "bg-transparent",
    },
    spacing: {
      compact: "py-10 md:py-14",
      default: "py-14 md:py-20",
      spacious: "py-20 md:py-28",
    },
  },
  defaultVariants: {
    variant: "default",
    spacing: "default",
  },
});

const featureCardVariants = cva(
  "group relative flex shrink-0 snap-start flex-col justify-between overflow-hidden rounded-[30px] bg-card text-card-foreground transition-shadow duration-300 [transition-timing-function:var(--ease-smooth)]",
  {
    variants: {
      cardSize: {
        sm: "h-[416px] w-[316px] sm:w-[344px]",
        md: "h-[456px] w-[340px] sm:w-[376px] lg:w-[396px]",
        lg: "h-[492px] w-[364px] sm:w-[408px] lg:w-[432px]",
      },
      elevation: {
        soft: [
          "shadow-[inset_0_1px_0_0_rgba(255,255,255,0.95),inset_0_-1px_0_0_rgba(0,0,0,0.025),0_2px_4px_-1px_rgba(0,0,0,0.03),0_14px_34px_-12px_rgba(0,0,0,0.08),0_28px_56px_-24px_rgba(0,0,0,0.06)]",
          "hover:shadow-[inset_0_1px_0_0_rgba(255,255,255,1),inset_0_-1px_0_0_rgba(0,0,0,0.03),0_4px_10px_-2px_rgba(0,0,0,0.045),0_20px_44px_-14px_rgba(0,0,0,0.11),0_32px_64px_-24px_rgba(0,0,0,0.08)]",
          "dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.09),inset_0_0_24px_0_rgba(255,255,255,0.015),0_16px_36px_-12px_rgba(0,0,0,0.65),0_2px_8px_rgba(0,0,0,0.4)]",
          "dark:hover:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.14),inset_0_0_28px_0_rgba(255,255,255,0.025),0_22px_46px_-12px_rgba(0,0,0,0.78),0_4px_12px_rgba(0,0,0,0.45)]",
        ].join(" "),
        deep: [
          "shadow-[inset_0_1px_0_0_rgba(255,255,255,1),0_6px_14px_-4px_rgba(0,0,0,0.05),0_24px_52px_-16px_rgba(0,0,0,0.12)]",
          "dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.11),0_24px_56px_-14px_rgba(0,0,0,0.8)]",
        ].join(" "),
      },
    },
    defaultVariants: {
      cardSize: "md",
      elevation: "soft",
    },
  }
);

// 4. Data Types
export interface FeatureShowcaseItem {
  id: string;
  category: string;
  title: string;
  visual?: React.ReactNode;
}

export interface PromoCardConfig {
  /** Destination referral URL */
  href?: string;
  /** OG preview image URL for designs.here */
  ogImageUrl?: string;
  /** Optional custom logo URL (falls back to built-in designs.here mark) */
  logoUrl?: string;
  /** Accent colour fed into the WebGL NightSky shader */
  accentColor?: string;
  /** Small sponsored/ad pill text */
  badgeLabel?: string;
  /** Card display headline */
  headline?: string;
  /** Short supporting subtitle */
  subtitle?: string;
}

export interface FeatureShowcaseCarouselProps
  extends Omit<React.HTMLAttributes<HTMLElement>, "title">,
    VariantProps<typeof carouselSectionVariants>,
    VariantProps<typeof featureCardVariants> {
  /** Primary display heading shown above the first card */
  heading?: React.ReactNode;
  /** Array of feature cards rendered inside the horizontal rail */
  items?: FeatureShowcaseItem[];
  /** Optional callback fired when a card's '+' button is clicked */
  onCardAction?: (item: FeatureShowcaseItem) => void;
  /** Toggle visibility of the bottom-right '+' action button */
  showActionButton?: boolean;
  /** Toggle the special NightSky sponsored card at the end of the carousel */
  showPromoCard?: boolean;
  /** Configuration for the final designs.here NightSky card */
  promoCard?: PromoCardConfig;
}

// ============================================================================
// NightSky WebGL Canvas + Special designs.here Sponsored Card
// ============================================================================

export function NightSkyBackground({
  accentColor = "#6f8cff",
  className,
}: {
  accentColor?: string;
  className?: string;
}) {
  const ref = React.useRef<HTMLCanvasElement | null>(null);

  React.useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", { antialias: false });
    if (!gl) return;

    const compile = (type: number, source: string) => {
      const part = gl.createShader(type);
      if (!part) return null;
      gl.shaderSource(part, source);
      gl.compileShader(part);
      return part;
    };

    const vs = compile(gl.VERTEX_SHADER, NIGHT_SKY_VERTEX);
    const fs = compile(gl.FRAGMENT_SHADER, NIGHT_SKY_FRAGMENT);
    const program = gl.createProgram();
    if (!program || !vs || !fs) return;

    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW
    );

    const corner = gl.getAttribLocation(program, "corner");
    gl.enableVertexAttribArray(corner);
    gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);

    const size = gl.getUniformLocation(program, "u_size");
    const time = gl.getUniformLocation(program, "u_time");
    const tone = gl.getUniformLocation(program, "u_colour");

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    let seen = true;

    const draw = (now: number) => {
      frame = 0;
      const css = getComputedStyle(canvas).color;
      const matches = css.match(/[\d.]+/g);
      const parts = matches
        ? matches.slice(0, 3).map(Number)
        : [111, 140, 255];

      gl.uniform3fv(
        tone,
        css.startsWith("color(") ? parts : parts.map((part) => part / 255)
      );
      gl.uniform2f(size, canvas.width, canvas.height);
      gl.uniform1f(time, still ? 8 : now / 1000);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      if (seen && !still) {
        frame = requestAnimationFrame(draw);
      }
    };

    const start = () => {
      if (!frame) frame = requestAnimationFrame(draw);
    };

    const sized = new ResizeObserver(() => {
      const w = Math.max(1, Math.round(canvas.clientWidth));
      const h = Math.max(1, Math.round(canvas.clientHeight));
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
      start();
    });

    const watched = new IntersectionObserver(([entry]) => {
      seen = Boolean(entry?.isIntersecting);
      if (seen) start();
    });

    sized.observe(canvas);
    watched.observe(canvas);

    return () => {
      cancelAnimationFrame(frame);
      sized.disconnect();
      watched.disconnect();
      gl.deleteBuffer(buffer);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteProgram(program);
    };
  }, [accentColor]);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      style={{ color: accentColor }}
      className={cn(
        "pointer-events-none absolute inset-0 size-full",
        className
      )}
    />
  );
}

function DesignsHereLogo({ logoUrl }: { logoUrl?: string }) {
  const [logoFailed, setLogoFailed] = React.useState(false);

  return (
    <div className="inline-flex items-center gap-2">
      {logoUrl && !logoFailed ? (
        <img
          src={logoUrl}
          alt="designs.here logo"
          onError={() => setLogoFailed(true)}
          className="h-5 w-auto object-contain"
        />
      ) : (
        <span className="inline-flex size-6 items-center justify-center rounded-[7px] border border-white/20 bg-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.3)] backdrop-blur-md">
          <svg
            width="13"
            height="13"
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
          >
            <rect
              x="2"
              y="2"
              width="5"
              height="12"
              rx="2.5"
              fill="#ffffff"
            />
            <circle cx="11.5" cy="5.2" r="2.3" fill="#6f8cff" />
            <rect
              x="9.2"
              y="9"
              width="4.6"
              height="5"
              rx="2.3"
              fill="#ffffff"
              fillOpacity="0.85"
            />
          </svg>
        </span>
      )}
      <span className="text-[13.5px] font-medium tracking-[-0.02em] text-white">
        designs<span className="text-[#8da6ff]">.here</span>
      </span>
    </div>
  );
}

export function DesignsHerePromoCard({
  cardSize,
  config,
}: {
  cardSize?: VariantProps<typeof featureCardVariants>["cardSize"];
  config?: PromoCardConfig;
}) {
  const {
    href = "https://designs.here/?via=y3n4bdt4cbfq",
    ogImageUrl = "https://cdn.21st.dev/assets/mirror/35/3591e0c4b08279a3fb82ff5385e06f697ea50012b87309a14843213c562dcbdc.png",
    logoUrl,
    accentColor = "#6f8cff",
    badgeLabel = "Sponsored",
    headline = "Curated shaders & craft-ready web design.",
    subtitle = "Explore live interactive backgrounds, components & visual systems.",
  } = config ?? {};

  const [ogLoaded, setOgLoaded] = React.useState(false);
  const [ogError, setOgError] = React.useState(false);

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer sponsored"
      data-carousel-card
      aria-label="Visit designs.here — Sponsored"
      className={cn(
        featureCardVariants({ cardSize }),
        "bg-[#04060e] text-white",
        "shadow-[inset_0_1px_0_0_rgba(255,255,255,0.22),inset_0_-1px_0_0_rgba(111,140,255,0.16),0_18px_42px_-12px_rgba(4,6,14,0.48),0_28px_60px_-20px_rgba(111,140,255,0.24)]",
        "hover:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.32),inset_0_-1px_0_0_rgba(111,140,255,0.28),0_22px_50px_-12px_rgba(4,6,14,0.62),0_32px_68px_-20px_rgba(111,140,255,0.34)]",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6f8cff] focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      )}
    >
      {/* Live WebGL NightSky Shader Canvas */}
      <NightSkyBackground accentColor={accentColor} />

      {/* Top specular light rim + subtle bottom legibility veil */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-10 h-28 bg-gradient-to-b from-white/[0.08] to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-24 bg-gradient-to-t from-[#04060e]/85 via-[#04060e]/35 to-transparent"
      />

      {/* Top Brand Bar + Copy */}
      <div className="relative z-20 px-8 pt-7 pb-2">
        <div className="mb-3.5 flex items-center justify-between gap-3">
          <DesignsHereLogo logoUrl={logoUrl} />
          <span className="rounded-full border border-white/15 bg-white/[0.07] px-2.5 py-0.5 font-mono text-[10px] tracking-wider text-white/75 uppercase backdrop-blur-md">
            {badgeLabel}
          </span>
        </div>

        <h3 className="text-[18px] leading-[1.3] font-medium tracking-[-0.025em] text-white">
          {headline}
        </h3>
      </div>

      {/* Center Showcase: designs.here OG Image Card */}
      <div className="relative z-20 flex flex-1 items-center justify-center px-7 py-2">
        <div className="relative w-full overflow-hidden rounded-[20px] border border-white/15 bg-[#070a18]/75 p-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_20px_40px_-12px_rgba(0,0,0,0.75)] backdrop-blur-md">
          <div className="relative aspect-[1.91/1] w-full overflow-hidden rounded-[14px] bg-[#060916]">
            {/* Built-in atmospheric fallback shown while loading or if remote OG image is blocked */}
            <div
              className={cn(
                "absolute inset-0 flex flex-col justify-between p-4 transition-opacity duration-300",
                ogLoaded && !ogError ? "opacity-0" : "opacity-100"
              )}
              style={{
                background:
                  "radial-gradient(circle at 75% 20%, rgba(111,140,255,0.38), transparent 55%), linear-gradient(155deg, #0b1026 0%, #050712 100%)",
              }}
            >
              <div className="flex items-center justify-between">
                <DesignsHereLogo logoUrl={logoUrl} />
                <span className="rounded-full border border-white/15 bg-white/10 px-2 py-0.5 font-mono text-[8.5px] text-white/80">
                  WEBGL · UI
                </span>
              </div>
              <div>
                <p className="text-[15px] leading-[1.15] font-medium tracking-[-0.03em] text-white">
                  Design craft, ready to ship.
                </p>
                <p className="mt-1 line-clamp-2 text-[10.5px] leading-snug text-white/65">
                  {subtitle}
                </p>
              </div>
            </div>

            {/* Live designs.here OG Image */}
            {!ogError && (
              <img
                src={ogImageUrl}
                alt="designs.here preview"
                loading="lazy"
                onLoad={() => setOgLoaded(true)}
                onError={() => setOgError(true)}
                className={cn(
                  "relative z-10 size-full object-cover transition-all duration-500 group-hover:scale-[1.03]",
                  ogLoaded ? "opacity-100" : "opacity-0"
                )}
              />
            )}

            {/* Glass diagonal sheen */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-tr from-transparent via-white/[0.04] to-white/[0.12]"
            />
          </div>
        </div>
      </div>

      {/* Bottom Footer + Circular Action Button */}
      <div className="relative z-20 flex items-center justify-between px-8 pb-6 pt-1">
        <span className="inline-flex items-center gap-1.5 font-mono text-[11px] tracking-tight text-white/70 transition-colors group-hover:text-white">
          <span className="size-1.5 rounded-full bg-[#6f8cff] shadow-[0_0_8px_#6f8cff]" />
          designs.here
        </span>

        <span
          aria-hidden="true"
          className="inline-flex size-8.5 items-center justify-center rounded-full bg-white text-[#04060e] shadow-[0_8px_20px_-4px_rgba(111,140,255,0.55)] transition-transform duration-200 [transition-timing-function:var(--ease-spring)] group-hover:scale-105"
        >
          <ArrowUpRight className="size-4 stroke-[2.2]" />
        </span>
      </div>
    </a>
  );
}

// ============================================================================
// Built-In Tactile Hardware Visuals (Style-Matched & Theme-Safe)
// ============================================================================

export function AcousticsVisual() {
  return (
    <div className="relative flex h-[242px] w-full items-center justify-center select-none">
      {/* Main Smoked-Glass EQ & Fader Hardware Console */}
      <div className="relative w-[262px] rounded-[24px] border border-white/10 bg-[#17181c] p-4 shadow-[0_22px_42px_-14px_rgba(0,0,0,0.48)]">
        {/* Top OLED Oscilloscope Screen */}
        <div className="relative h-[104px] w-full overflow-hidden rounded-[14px] border border-white/10 bg-[#0d0e11] px-3 py-2">
          <div className="flex items-center justify-between font-mono text-[8.5px] tracking-wider text-zinc-400">
            <span className="flex items-center gap-1.5 text-zinc-200">
              <span className="size-1.5 rounded-full bg-amber-400 shadow-[0_0_6px_#fbbf24]" />
              KOVA EQ
            </span>
            <span className="rounded bg-white/5 px-1.5 py-0.5 text-amber-300">
              440 Hz
            </span>
          </div>

          <svg
            viewBox="0 0 210 66"
            className="mt-1 h-[66px] w-full overflow-visible"
            fill="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="kova-eq-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.42" />
                <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.0" />
              </linearGradient>
              <linearGradient id="kova-eq-line" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.55" />
                <stop offset="48%" stopColor="#f59e0b" />
                <stop offset="100%" stopColor="#fde68a" stopOpacity="0.65" />
              </linearGradient>
            </defs>

            <line x1="0" y1="19" x2="210" y2="19" stroke="rgba(255,255,255,0.06)" strokeDasharray="2 3" />
            <line x1="0" y1="40" x2="210" y2="40" stroke="rgba(255,255,255,0.08)" />
            <line x1="68" y1="4" x2="68" y2="60" stroke="rgba(255,255,255,0.05)" />
            <line x1="140" y1="4" x2="140" y2="60" stroke="rgba(255,255,255,0.05)" />

            <path
              d="M2 47 C28 47, 38 34, 60 29 C82 25, 96 10, 120 13 C142 16, 156 41, 180 38 C192 36, 202 33, 208 33 L208 62 L2 62 Z"
              fill="url(#kova-eq-fill)"
            />
            <path
              d="M2 47 C28 47, 38 34, 60 29 C82 25, 96 10, 120 13 C142 16, 156 41, 180 38 C192 36, 202 33, 208 33"
              stroke="url(#kova-eq-line)"
              strokeWidth="2.1"
              strokeLinecap="round"
            />

            <circle cx="60" cy="29" r="3.2" fill="#0d0e11" stroke="#fbbf24" strokeWidth="1.5" />
            <circle cx="120" cy="13" r="4.2" fill="#f59e0b" className="drop-shadow-[0_0_6px_rgba(245,158,11,0.9)]" />
            <circle cx="120" cy="13" r="8" stroke="#f59e0b" strokeOpacity="0.3" strokeWidth="1" />
            <circle cx="180" cy="38" r="3.2" fill="#0d0e11" stroke="#fde68a" strokeWidth="1.5" />
          </svg>

          <div className="flex justify-between px-0.5 font-mono text-[7.5px] text-zinc-500">
            <span>60Hz</span>
            <span>1kHz</span>
            <span>12kHz</span>
          </div>
        </div>

        {/* Bottom Physical Faders + Machined Warmth Dial */}
        <div className="mt-3.5 flex items-center justify-between gap-4 px-1.5">
          <div className="flex items-end gap-4">
            {[
              { label: "LO", offset: "top-[24px]" },
              { label: "MID", offset: "top-[9px] group-hover:top-[15px]" },
              { label: "HI", offset: "top-[32px] group-hover:top-[22px]" },
            ].map((fader) => (
              <div key={fader.label} className="flex flex-col items-center gap-1.5">
                <div className="relative h-[58px] w-3 rounded-full bg-[#0b0c0f] shadow-inner ring-1 ring-white/5">
                  <div className="absolute inset-x-1 top-1.5 bottom-1.5 rounded-full bg-zinc-800/70" />
                  <div
                    className={cn(
                      "absolute left-1/2 h-4 w-5.5 -translate-x-1/2 rounded-[4px] border border-white/25 bg-gradient-to-b from-zinc-200 to-zinc-400 shadow-[0_2px_6px_rgba(0,0,0,0.6)] transition-all duration-500",
                      fader.offset
                    )}
                  >
                    <div className="mx-auto mt-[6px] h-[1.5px] w-3 rounded-full bg-zinc-900" />
                  </div>
                </div>
                <span className="font-mono text-[7.5px] tracking-wider text-zinc-500">
                  {fader.label}
                </span>
              </div>
            ))}
          </div>

          <div className="flex flex-col items-center gap-1.5 pr-1">
            <div className="relative flex size-[58px] items-center justify-center rounded-full border border-white/10 bg-[#0d0e11] p-1 shadow-inner">
              <div
                className="relative flex size-full items-center justify-center rounded-full border border-white/15 transition-transform duration-500 group-hover:rotate-[28deg]"
                style={{
                  background:
                    "conic-gradient(from 210deg, #3a3b42, #1c1d22, #4b4d55, #18191d, #3a3b42)",
                }}
              >
                <div className="size-7.5 rounded-full border border-white/10 bg-[#191a1f] shadow-inner" />
                <span className="absolute top-1.5 h-2.5 w-[2px] rounded-full bg-amber-400 shadow-[0_0_5px_#fbbf24]" />
              </div>
            </div>
            <span className="font-mono text-[7.5px] tracking-widest text-zinc-400">
              WARMTH
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export function RealtimeVisual() {
  const tracks = [
    {
      name: "VOX_01",
      tag: "SOLO",
      bg: "bg-[#1a1b20] border-white/10 text-zinc-200",
      barColor: "bg-amber-400/90",
      offset: "ml-0 mr-8",
      bars: [12, 22, 16, 28, 34, 18, 24, 30, 14, 20, 26, 15, 22, 18, 26, 11],
    },
    {
      name: "STRINGS",
      tag: "BUS",
      bg: "bg-[#8f8e82] border-black/10 text-zinc-950",
      barColor: "bg-zinc-950/65",
      offset: "ml-6 mr-2",
      bars: [16, 18, 24, 20, 26, 30, 28, 22, 18, 25, 32, 24, 19, 26, 20, 14],
    },
    {
      name: "SYNTH_BUS",
      tag: "LIVE",
      bg: "bg-[#19102d] border-violet-400/20 text-violet-100",
      barColor: "bg-cyan-400/85",
      offset: "ml-2 mr-6",
      bars: [10, 14, 28, 18, 32, 22, 16, 34, 26, 20, 14, 24, 18, 22, 16, 12],
    },
  ];

  return (
    <div className="relative flex h-[242px] w-full items-center justify-center select-none">
      <div className="relative flex w-[274px] flex-col gap-3.5 py-2">
        <div className="pointer-events-none absolute top-0 bottom-0 left-[55%] z-20 flex flex-col items-center transition-transform duration-500 group-hover:translate-x-2.5">
          <div className="size-2.5 rotate-45 rounded-[2px] bg-cyan-400 shadow-[0_0_10px_#22d3ee]" />
          <div className="w-[1.5px] flex-1 bg-gradient-to-b from-cyan-400 via-cyan-300/80 to-cyan-400/20 shadow-[0_0_8px_rgba(34,211,238,0.75)]" />
        </div>

        {tracks.map((track) => (
          <div
            key={track.name}
            className={cn(
              "relative flex h-[58px] items-center justify-between gap-3 rounded-[16px] border px-3.5 shadow-[0_14px_26px_-12px_rgba(0,0,0,0.34)]",
              track.bg,
              track.offset
            )}
          >
            <div className="flex shrink-0 flex-col">
              <span className="font-mono text-[9px] font-semibold tracking-wider">
                {track.name}
              </span>
              <span className="font-mono text-[7.5px] opacity-60">
                {track.tag}
              </span>
            </div>

            <div className="flex h-8 flex-1 items-center justify-end gap-[3px]">
              {track.bars.map((height, idx) => (
                <span
                  key={idx}
                  className={cn("w-[2.5px] rounded-full", track.barColor)}
                  style={{ height: `${Math.round(height * 0.82)}px` }}
                />
              ))}
            </div>
          </div>
        ))}

        <div className="pointer-events-none absolute -top-1 right-6 z-30 flex items-center gap-1 transition-transform duration-500 group-hover:translate-x-1.5">
          <svg width="11" height="11" viewBox="0 0 12 12" fill="none" aria-hidden="true">
            <path d="M1 1L10.5 4.8L6.2 6.2L4.8 10.5L1 1Z" fill="#7c7b72" stroke="white" strokeWidth="1" />
          </svg>
          <span className="rounded-full bg-[#7c7b72] px-2.5 py-0.5 text-[9.5px] font-medium text-white shadow-sm">
            Soren
          </span>
        </div>

        <div className="pointer-events-none absolute -bottom-1 left-5 z-30 flex items-center gap-1 transition-transform duration-500 group-hover:translate-x-2">
          <svg width="11" height="11" viewBox="0 0 12 12" fill="none" aria-hidden="true">
            <path d="M1 1L10.5 4.8L6.2 6.2L4.8 10.5L1 1Z" fill="#a855f7" stroke="white" strokeWidth="1" />
          </svg>
          <span className="rounded-full bg-fuchsia-500 px-2.5 py-0.5 text-[9.5px] font-medium text-white shadow-sm">
            Maya
          </span>
        </div>
      </div>
    </div>
  );
}

export function PrecisionVisual() {
  return (
    <div className="relative flex h-[242px] w-full items-center justify-center select-none">
      <div className="relative w-[268px] rounded-[24px] border border-white/10 bg-[#15161a] p-4 shadow-[0_22px_42px_-14px_rgba(0,0,0,0.48)]">
        <div className="relative h-[94px] w-full overflow-hidden rounded-[14px] border border-black/40 bg-gradient-to-b from-[#f7f0dc] via-[#efe5c9] to-[#dfd2ae] px-3.5 pt-2 shadow-[inset_0_2px_10px_rgba(0,0,0,0.22)]">
          <div className="flex items-center justify-between font-mono text-[8px] font-semibold text-zinc-700/80">
            <span>VU</span>
            <span className="rounded bg-zinc-900/10 px-1.5 py-0.5 text-zinc-900">
              -14.0 LUFS
            </span>
          </div>

          <svg
            viewBox="0 0 180 62"
            className="mx-auto -mt-0.5 h-[66px] w-full"
            fill="none"
            aria-hidden="true"
          >
            <path d="M24 46 A76 76 0 0 1 124 20" stroke="#27272a" strokeWidth="1.5" strokeLinecap="round" />
            <path d="M128 21 A76 76 0 0 1 156 46" stroke="#dc2626" strokeWidth="2.5" strokeLinecap="round" />
            <g stroke="#3f3f46" strokeWidth="1">
              <line x1="34" y1="36" x2="38" y2="41" />
              <line x1="62" y1="22" x2="64" y2="28" />
              <line x1="92" y1="16" x2="92" y2="22" />
              <line x1="122" y1="20" x2="119" y2="26" />
              <line x1="146" y1="34" x2="141" y2="39" stroke="#dc2626" />
            </g>
            <g fill="#52525b" fontSize="6.5" fontFamily="monospace">
              <text x="26" y="32">-20</text>
              <text x="58" y="18">-10</text>
              <text x="89" y="13">-3</text>
              <text x="121" y="16" fill="#dc2626" fontWeight="700">0</text>
              <text x="147" y="30" fill="#dc2626">+3</text>
            </g>

            <g
              className="transition-transform duration-500 group-hover:rotate-[9deg]"
              style={{ transformOrigin: "90px 68px" }}
            >
              <line x1="90" y1="66" x2="118" y2="18" stroke="#18181b" strokeWidth="1.75" strokeLinecap="round" />
            </g>
            <circle cx="90" cy="62" r="7" fill="#18181b" />
            <circle cx="90" cy="62" r="2.5" fill="#71717a" />
          </svg>
        </div>

        <div className="mt-4 flex items-center justify-between gap-4 px-0.5">
          <div className="flex flex-1 flex-col gap-2.5">
            {["L", "R"].map((channel, rowIdx) => (
              <div key={channel} className="flex items-center gap-2">
                <span className="w-3 font-mono text-[8.5px] text-zinc-400">
                  {channel}
                </span>
                <div className="flex flex-1 items-center gap-[3px]">
                  {Array.from({ length: 11 }).map((_, idx) => {
                    const active = rowIdx === 0 ? idx < 9 : idx < 8;
                    const color =
                      idx >= 9
                        ? "bg-rose-500"
                        : idx >= 7
                          ? "bg-amber-400"
                          : "bg-emerald-400";
                    return (
                      <span
                        key={idx}
                        className={cn(
                          "h-2.5 flex-1 rounded-[2px]",
                          active ? color : "bg-zinc-800"
                        )}
                      />
                    );
                  })}
                </div>
              </div>
            ))}
            <div className="mt-0.5 flex items-center justify-between font-mono text-[8px] text-zinc-500">
              <span>LIMITER ON</span>
              <span className="text-amber-300/90">+2.4 dB</span>
            </div>
          </div>

          <div className="relative flex size-[62px] shrink-0 items-center justify-center rounded-full border border-white/10 bg-[#0c0d10] p-1 shadow-inner">
            <div
              className="relative flex size-full items-center justify-center rounded-full border border-amber-200/30 shadow-[0_6px_14px_rgba(0,0,0,0.65)] transition-transform duration-500 group-hover:rotate-[32deg]"
              style={{
                background:
                  "conic-gradient(from 40deg, #b86b3a, #f2b788, #7b401e, #dfa070, #683316, #b86b3a)",
              }}
            >
              <div className="size-8.5 rounded-full border border-black/30 bg-gradient-to-br from-[#9f5c31] to-[#522912] shadow-inner" />
              <span className="absolute top-1.5 size-1.5 rounded-full bg-amber-100 shadow-[0_0_5px_#fef3c7]" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function SpatialVisual() {
  return (
    <div className="relative flex h-[242px] w-full items-center justify-center select-none">
      <div className="relative flex h-[232px] w-[274px] flex-col items-center justify-center">
        <svg
          viewBox="0 0 274 202"
          className="relative z-10 -mt-3 h-[202px] w-[274px] overflow-visible"
          fill="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="kova-spatial-plate" x1="137" y1="98" x2="137" y2="176" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#26272e" />
              <stop offset="55%" stopColor="#17181d" />
              <stop offset="100%" stopColor="#0f1014" />
            </linearGradient>

            <radialGradient id="kova-spatial-sphere" cx="34%" cy="28%" r="72%">
              <stop offset="0%" stopColor="#eeece5" />
              <stop offset="32%" stopColor="#c9c6bc" />
              <stop offset="68%" stopColor="#7b7972" />
              <stop offset="100%" stopColor="#353431" />
            </radialGradient>

            <radialGradient id="kova-spatial-rim" cx="88%" cy="38%" r="48%">
              <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.45" />
              <stop offset="60%" stopColor="#f59e0b" stopOpacity="0.08" />
              <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
            </radialGradient>

            <linearGradient id="kova-spatial-beam" x1="226" y1="68" x2="152" y2="90" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.42" />
              <stop offset="65%" stopColor="#f59e0b" stopOpacity="0.12" />
              <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
            </linearGradient>

            <linearGradient id="kova-spatial-orbit-front" x1="33" y1="90" x2="241" y2="90" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.14" />
              <stop offset="50%" stopColor="#ffffff" stopOpacity="0.48" />
              <stop offset="85%" stopColor="#fbbf24" stopOpacity="0.72" />
              <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.25" />
            </linearGradient>

            <clipPath id="kova-spatial-sphere-clip">
              <circle cx="137" cy="90" r="41.5" />
            </clipPath>
          </defs>

          <g>
            <ellipse cx="137" cy="144" rx="108" ry="38" fill="#000000" fillOpacity="0.34" />
            <ellipse
              cx="137"
              cy="137"
              rx="108"
              ry="37"
              fill="url(#kova-spatial-plate)"
              stroke="rgba(255,255,255,0.12)"
              strokeWidth="1"
            />
            <ellipse cx="137" cy="137" rx="84" ry="28" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
            <ellipse cx="137" cy="137" rx="58" ry="19" stroke="rgba(255,255,255,0.07)" strokeWidth="1" strokeDasharray="2 3" />
            <ellipse cx="137" cy="137" rx="33" ry="11" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
            <line x1="35" y1="137" x2="239" y2="137" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
            <line x1="137" y1="103" x2="137" y2="171" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
            <ellipse cx="137" cy="138" rx="42" ry="13" fill="#000000" fillOpacity="0.58" />
          </g>

          <g transform="rotate(-14 137 90)">
            <path d="M 33 90 A 104 33 0 0 1 241 90" stroke="rgba(255,255,255,0.16)" strokeWidth="1.2" />
          </g>
          <g transform="rotate(20 137 90)">
            <path d="M 55 90 A 82 26 0 0 1 219 90" stroke="rgba(255,255,255,0.13)" strokeWidth="1.1" strokeDasharray="3 4" />
          </g>

          <g className="opacity-90 transition-opacity duration-500 group-hover:opacity-100">
            <path d="M 226 68 L 154 66 L 160 112 Z" fill="url(#kova-spatial-beam)" />
            <path d="M 208 66 A 20 20 0 0 0 209 80" stroke="#fbbf24" strokeOpacity="0.55" strokeWidth="1.1" strokeLinecap="round" />
            <path d="M 194 65 A 32 32 0 0 0 197 88" stroke="#fbbf24" strokeOpacity="0.34" strokeWidth="1.1" strokeLinecap="round" />
            <path d="M 180 65 A 44 44 0 0 0 185 96" stroke="#fbbf24" strokeOpacity="0.18" strokeWidth="1.1" strokeLinecap="round" />
          </g>

          <line x1="226" y1="74" x2="226" y2="132" stroke="#f59e0b" strokeOpacity="0.28" strokeWidth="1" strokeDasharray="2 3" />
          <circle cx="226" cy="133" r="2.2" fill="#f59e0b" fillOpacity="0.7" />

          <g>
            <circle cx="137" cy="90" r="42" fill="url(#kova-spatial-sphere)" />
            <circle cx="137" cy="90" r="42" fill="url(#kova-spatial-rim)" />

            <g clipPath="url(#kova-spatial-sphere-clip)" fill="rgba(20,20,22,0.22)">
              {[72, 79, 86, 93, 100, 107].map((cy) =>
                [110, 117, 124, 131, 138, 145, 152].map((cx) => (
                  <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="0.85" />
                ))
              )}
            </g>

            <ellipse cx="137" cy="90" rx="42" ry="13.5" stroke="rgba(0,0,0,0.28)" strokeWidth="1.4" />
            <ellipse cx="137" cy="91.2" rx="41.5" ry="13.5" stroke="rgba(255,255,255,0.38)" strokeWidth="0.9" />
            <ellipse cx="137" cy="90" rx="15" ry="42" stroke="rgba(255,255,255,0.22)" strokeWidth="0.9" />
            <circle cx="137" cy="90" r="41.6" stroke="rgba(255,255,255,0.28)" strokeWidth="0.8" />
          </g>

          <g transform="rotate(-14 137 90)">
            <path d="M 241 90 A 104 33 0 0 1 33 90" stroke="url(#kova-spatial-orbit-front)" strokeWidth="1.5" strokeLinecap="round" />
          </g>
          <g transform="rotate(20 137 90)">
            <path d="M 219 90 A 82 26 0 0 1 55 90" stroke="rgba(255,255,255,0.22)" strokeWidth="1.15" strokeDasharray="3 4" />
          </g>

          <g className="transition-transform duration-500 group-hover:translate-x-1">
            <circle cx="226" cy="68" r="14" fill="#f59e0b" fillOpacity="0.14" />
            <circle cx="226" cy="68" r="8.5" fill="#18191e" stroke="#fbbf24" strokeOpacity="0.65" strokeWidth="1.2" />
            <circle cx="226" cy="68" r="4.2" fill="#f59e0b" />
            <circle cx="224.8" cy="66.8" r="1.2" fill="#fef3c7" />
            <rect x="205" y="39" width="42" height="15" rx="5" fill="#15161a" stroke="rgba(255,255,255,0.14)" strokeWidth="0.9" />
            <text x="226" y="49" textAnchor="middle" fill="#fbbf24" fontSize="7.5" fontFamily="monospace" fontWeight="600">
              +42° AZ
            </text>
          </g>

          <g className="transition-transform duration-500 group-hover:-translate-x-1">
            <circle cx="44" cy="112" r="8" fill="#15161a" stroke="rgba(255,255,255,0.28)" strokeWidth="1.2" />
            <circle cx="44" cy="112" r="2.6" fill="#22d3ee" />
          </g>

          <g className="transition-transform duration-500 group-hover:translate-x-0.5">
            <circle cx="192" cy="126" r="6.5" fill="#191a20" stroke="rgba(255,255,255,0.24)" strokeWidth="1.1" />
            <circle cx="192" cy="126" r="2" fill="#d4d4d8" />
          </g>
        </svg>

        <div className="relative z-20 -mt-1 flex items-center gap-2.5 rounded-full border border-white/10 bg-[#141519] px-3.5 py-1.5 font-mono text-[8.5px] tracking-wider text-zinc-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_10px_22px_-6px_rgba(0,0,0,0.45)]">
          <span className="flex items-center gap-1.5 text-zinc-100">
            <span className="size-1.5 rounded-full bg-amber-400 shadow-[0_0_6px_#fbbf24]" />
            360° HRTF
          </span>
          <span className="h-2.5 w-px bg-white/10" />
          <span className="text-zinc-400">5TH ORDER</span>
          <span className="h-2.5 w-px bg-white/10" />
          <span className="text-amber-300/90">128 OBJ</span>
        </div>
      </div>
    </div>
  );
}

export function DistributedVisual() {
  const leftNodes = [
    { id: "NYC", latency: "0.8ms", dot: "bg-emerald-400 shadow-[0_0_6px_#34d399]", bars: [6, 10, 12] },
    { id: "TYO", latency: "1.4ms", dot: "bg-amber-400 shadow-[0_0_6px_#fbbf24]", bars: [5, 8, 10] },
  ];

  const rightNodes = [
    { id: "LDN", latency: "1.1ms", dot: "bg-cyan-400 shadow-[0_0_6px_#22d3ee]", bars: [6, 9, 12] },
    { id: "BER", latency: "0.9ms", dot: "bg-emerald-400 shadow-[0_0_6px_#34d399]", bars: [7, 11, 12] },
  ];

  return (
    <div className="relative flex h-[242px] w-full items-center justify-center select-none">
      <div className="relative w-[272px] rounded-[24px] border border-white/10 bg-[#15161a] p-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_22px_42px_-14px_rgba(0,0,0,0.52)]">
        <div className="mb-2.5 flex items-center justify-between px-0.5 font-mono text-[8.5px] tracking-wider">
          <span className="flex items-center gap-1.5 text-zinc-200">
            <span className="size-1.5 rounded-full bg-emerald-400 shadow-[0_0_6px_#34d399]" />
            KOVA MESH
          </span>
          <span className="rounded bg-white/[0.06] px-1.5 py-0.5 text-[7.5px] text-emerald-300">
            38 EDGE POPS
          </span>
        </div>

        <div
          className="relative flex h-[132px] w-full items-center justify-between overflow-hidden rounded-[14px] border border-white/[0.08] bg-[#0c0d10] px-2.5 py-2.5 shadow-inner"
          style={{
            backgroundImage:
              "radial-gradient(rgba(255,255,255,0.07) 1px, transparent 1px)",
            backgroundSize: "12px 12px",
          }}
        >
          <svg
            viewBox="0 0 244 132"
            className="pointer-events-none absolute inset-0 size-full"
            fill="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="kova-mesh-tl" x1="66" y1="34" x2="112" y2="62" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#34d399" stopOpacity="0.9" />
                <stop offset="100%" stopColor="#34d399" stopOpacity="0.25" />
              </linearGradient>
              <linearGradient id="kova-mesh-tr" x1="178" y1="34" x2="132" y2="62" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.9" />
                <stop offset="100%" stopColor="#22d3ee" stopOpacity="0.25" />
              </linearGradient>
              <linearGradient id="kova-mesh-bl" x1="66" y1="98" x2="112" y2="70" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.9" />
                <stop offset="100%" stopColor="#fbbf24" stopOpacity="0.25" />
              </linearGradient>
              <linearGradient id="kova-mesh-br" x1="178" y1="98" x2="132" y2="70" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#34d399" stopOpacity="0.9" />
                <stop offset="100%" stopColor="#34d399" stopOpacity="0.25" />
              </linearGradient>
            </defs>

            <path d="M 66 34 C 90 34, 92 60, 114 62" stroke="#34d399" strokeOpacity="0.16" strokeWidth="5" />
            <path d="M 178 34 C 154 34, 152 60, 130 62" stroke="#22d3ee" strokeOpacity="0.16" strokeWidth="5" />
            <path d="M 66 98 C 90 98, 92 72, 114 70" stroke="#fbbf24" strokeOpacity="0.16" strokeWidth="5" />
            <path d="M 178 98 C 154 98, 152 72, 130 70" stroke="#34d399" strokeOpacity="0.16" strokeWidth="5" />

            <path d="M 66 34 C 90 34, 92 60, 114 62" stroke="url(#kova-mesh-tl)" strokeWidth="1.5" />
            <path d="M 178 34 C 154 34, 152 60, 130 62" stroke="url(#kova-mesh-tr)" strokeWidth="1.5" />
            <path d="M 66 98 C 90 98, 92 72, 114 70" stroke="url(#kova-mesh-bl)" strokeWidth="1.5" />
            <path d="M 178 98 C 154 98, 152 72, 130 70" stroke="url(#kova-mesh-br)" strokeWidth="1.5" />

            <circle cx="88" cy="45" r="2.6" fill="#6ee7b7" />
            <circle cx="156" cy="45" r="2.6" fill="#67e8f9" />
            <circle cx="88" cy="87" r="2.6" fill="#fde68a" />
            <circle cx="156" cy="87" r="2.6" fill="#6ee7b7" />
          </svg>

          <div className="relative z-10 flex h-full flex-col justify-between">
            {leftNodes.map((node) => (
              <div
                key={node.id}
                className="flex w-[64px] flex-col gap-1 rounded-[10px] border border-white/10 bg-[#17181e] px-2 py-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[8.5px] font-semibold text-zinc-100">
                    {node.id}
                  </span>
                  <span className={cn("size-1.5 rounded-full", node.dot)} />
                </div>
                <div className="flex items-end justify-between">
                  <span className="font-mono text-[7.5px] text-zinc-400">
                    {node.latency}
                  </span>
                  <div className="flex items-end gap-[1.5px]">
                    {node.bars.map((h, i) => (
                      <span
                        key={i}
                        className="w-[2px] rounded-full bg-zinc-400/75"
                        style={{ height: `${Math.round(h * 0.65)}px` }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="relative z-20 flex size-[68px] flex-col items-center justify-center rounded-[17px] border border-white/15 bg-gradient-to-b from-[#23252d] to-[#121318] shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_12px_26px_rgba(0,0,0,0.7)] transition-transform duration-500 group-hover:scale-105">
            <span className="absolute top-1.5 left-1.5 size-1 rounded-full bg-white/15" />
            <span className="absolute top-1.5 right-1.5 size-1 rounded-full bg-white/15" />
            <span className="absolute bottom-1.5 left-1.5 size-1 rounded-full bg-white/15" />
            <span className="absolute bottom-1.5 right-1.5 size-1 rounded-full bg-white/15" />

            <div className="mb-1 flex size-4 items-center justify-center rounded-full border border-emerald-400/40 bg-emerald-400/10">
              <span className="size-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
            </div>
            <span className="font-mono text-[9px] font-semibold tracking-widest text-zinc-100">
              KOVA
            </span>
            <span className="font-mono text-[6.5px] tracking-widest text-zinc-400">
              CORE v4
            </span>
          </div>

          <div className="relative z-10 flex h-full flex-col justify-between">
            {rightNodes.map((node) => (
              <div
                key={node.id}
                className="flex w-[64px] flex-col gap-1 rounded-[10px] border border-white/10 bg-[#17181e] px-2 py-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
              >
                <div className="flex items-center justify-between">
                  <span className={cn("size-1.5 rounded-full", node.dot)} />
                  <span className="font-mono text-[8.5px] font-semibold text-zinc-100">
                    {node.id}
                  </span>
                </div>
                <div className="flex items-end justify-between">
                  <div className="flex items-end gap-[1.5px]">
                    {node.bars.map((h, i) => (
                      <span
                        key={i}
                        className="w-[2px] rounded-full bg-zinc-400/75"
                        style={{ height: `${Math.round(h * 0.65)}px` }}
                      />
                    ))}
                  </div>
                  <span className="font-mono text-[7.5px] text-zinc-400">
                    {node.latency}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-2.5 flex items-center justify-between rounded-[11px] border border-white/[0.07] bg-[#0e0f13] px-3 py-1.5 font-mono text-[8px] tracking-wider">
          <span className="flex items-center gap-1.5 text-zinc-300">
            <span className="size-1.5 rounded-full bg-emerald-400" />
            0.9ms MED
          </span>
          <div className="flex items-end gap-[2px]">
            {[4, 7, 10, 6, 9, 5].map((h, i) => (
              <span
                key={i}
                className="w-[2px] rounded-full bg-emerald-400/70"
                style={{ height: `${h}px` }}
              />
            ))}
          </div>
          <span className="text-zinc-400">99.99% SLA</span>
        </div>
      </div>
    </div>
  );
}

export const DEFAULT_AUDIO_FEATURES: FeatureShowcaseItem[] = [
  {
    id: "acoustics",
    category: "Acoustics",
    title: "Shape soundscapes that define your signature.",
    visual: <AcousticsVisual />,
  },
  {
    id: "realtime",
    category: "Realtime",
    title: "Close the gap between studio and live streams.",
    visual: <RealtimeVisual />,
  },
  {
    id: "precision",
    category: "Precision",
    title: "Focus on your sound, Kova masters the rest.",
    visual: <PrecisionVisual />,
  },
  {
    id: "spatial",
    category: "Spatial",
    title: "Build immersive rooms that scale effortlessly.",
    visual: <SpatialVisual />,
  },
  {
    id: "distributed",
    category: "Distributed",
    title: "A managed audio mesh built for global scale.",
    visual: <DistributedVisual />,
  },
];

// ============================================================================
// Main Publishable Component
// ============================================================================

const FeatureShowcaseCarousel = React.forwardRef<
  HTMLElement,
  FeatureShowcaseCarouselProps
>(
  (
    {
      className,
      style,
      variant,
      spacing,
      cardSize,
      elevation,
      heading = (
        <>
          Any Signal, any Space,
          <br />
          Everywhere.
        </>
      ),
      items = DEFAULT_AUDIO_FEATURES,
      onCardAction,
      showActionButton = true,
      showPromoCard = true,
      promoCard,
      ...props
    },
    ref
  ) => {
    const railRef = React.useRef<HTMLDivElement>(null);
    const [canScrollLeft, setCanScrollLeft] = React.useState(false);
    const [canScrollRight, setCanScrollRight] = React.useState(true);

    const updateScrollState = React.useCallback(() => {
      const el = railRef.current;
      if (!el) return;
      const maxScroll = el.scrollWidth - el.clientWidth;
      setCanScrollLeft(el.scrollLeft > 8);
      setCanScrollRight(el.scrollLeft < maxScroll - 8);
    }, []);

    React.useEffect(() => {
      updateScrollState();
      window.addEventListener("resize", updateScrollState);
      return () => window.removeEventListener("resize", updateScrollState);
    }, [updateScrollState, items.length, showPromoCard]);

    const scrollByCard = React.useCallback((direction: "prev" | "next") => {
      const el = railRef.current;
      if (!el) return;
      const firstCard = el.querySelector<HTMLElement>("[data-carousel-card]");
      const step = firstCard ? firstCard.offsetWidth + 24 : 420;
      el.scrollBy({
        left: direction === "next" ? step : -step,
        behavior: "smooth",
      });
    }, []);

    const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        scrollByCard("next");
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        scrollByCard("prev");
      }
    };

    return (
      <section
        ref={ref}
        role="region"
        aria-roledescription="carousel"
        aria-label="Feature showcase"
        tabIndex={0}
        onKeyDown={handleKeyDown}
        className={cn(
          carouselSectionVariants({ variant, spacing }),
          "focus:outline-none",
          className
        )}
        style={{ ...COMPONENT_THEME, ...style }}
        {...props}
      >
        {/* Header Row: Aligned identically with the first card via SECTION_INSET */}
        <div
          className="mb-8 flex w-full items-end justify-between gap-6"
          style={{
            paddingLeft: SECTION_INSET,
            paddingRight: SECTION_INSET,
          }}
        >
          <h2 className="text-[24px] leading-[1.18] font-medium tracking-[-0.03em] text-foreground sm:text-[28px]">
            {heading}
          </h2>

          <div className="flex shrink-0 items-center gap-2.5">
            <button
              type="button"
              onClick={() => scrollByCard("prev")}
              disabled={!canScrollLeft}
              aria-label="Previous features"
              className="inline-flex size-10 items-center justify-center rounded-[12px] bg-card text-foreground shadow-[inset_0_1px_0_0_rgba(255,255,255,0.9),0_2px_6px_-2px_rgba(0,0,0,0.08),0_8px_18px_-8px_rgba(0,0,0,0.1)] transition-all duration-200 hover:bg-card/90 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-35 dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.09),0_8px_18px_-6px_rgba(0,0,0,0.6)]"
            >
              <ChevronLeft className="size-4 stroke-[1.75]" />
            </button>
            <button
              type="button"
              onClick={() => scrollByCard("next")}
              disabled={!canScrollRight}
              aria-label="Next features"
              className="inline-flex size-10 items-center justify-center rounded-[12px] bg-card text-foreground shadow-[inset_0_1px_0_0_rgba(255,255,255,0.9),0_2px_6px_-2px_rgba(0,0,0,0.08),0_8px_18px_-8px_rgba(0,0,0,0.1)] transition-all duration-200 hover:bg-card/90 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-35 dark:shadow-[inset_0_1px_0_0_rgba(255,255,255,0.09),0_8px_18px_-6px_rgba(0,0,0,0.6)]"
            >
              <ChevronRight className="size-4 stroke-[1.75]" />
            </button>
          </div>
        </div>

        {/* Horizontal Card Rail */}
        <div
          ref={railRef}
          onScroll={updateScrollState}
          style={{
            scrollbarWidth: "none",
            paddingLeft: SECTION_INSET,
            paddingRight: SECTION_INSET,
            scrollPaddingLeft: SECTION_INSET,
          }}
          className="flex snap-x snap-mandatory gap-6 overflow-x-auto pt-3 pb-10 [&::-webkit-scrollbar]:hidden"
        >
          {items.map((item) => (
            <article
              key={item.id}
              data-carousel-card
              className={cn(featureCardVariants({ cardSize, elevation }))}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-white/70 to-transparent dark:from-white/[0.04]"
              />

              <div className="relative z-10 px-8 pt-8 pb-2">
                <p className="mb-2 text-[13px] font-medium tracking-[-0.01em] text-muted-foreground/80">
                  {item.category}
                </p>
                <h3 className="text-[18px] leading-[1.32] font-medium tracking-[-0.02em] text-card-foreground">
                  {item.title}
                </h3>
              </div>

              <div className="relative z-10 flex flex-1 items-center justify-center px-5 pb-9 pt-1">
                {item.visual}
              </div>

              {showActionButton && (
                <button
                  type="button"
                  onClick={() => onCardAction?.(item)}
                  aria-label={`Explore ${item.category}`}
                  className="absolute right-6 bottom-6 z-20 inline-flex size-8.5 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-[0_6px_14px_-4px_rgba(0,0,0,0.35)] transition-transform duration-200 [transition-timing-function:var(--ease-spring)] hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card"
                >
                  <Plus className="size-4 stroke-[2.2]" />
                </button>
              )}
            </article>
          ))}

          {/* Special Final Sponsored Card with Live NightSky WebGL Background */}
          {showPromoCard && (
            <DesignsHerePromoCard cardSize={cardSize} config={promoCard} />
          )}
        </div>
      </section>
    );
  }
);

FeatureShowcaseCarousel.displayName = "FeatureShowcaseCarousel";

export { FeatureShowcaseCarousel };