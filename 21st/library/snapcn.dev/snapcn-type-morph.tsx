import { loadFont as loadInter, loadFont as loadInterFonts } from "@remotion/google-fonts/Inter"
import { createContext, createElement, useContext, useEffect, useLayoutEffect, useRef, useRef as useRefIndex, useState, useState as useStateIndex, type CSSProperties, type ReactElement, type ReactNode } from "react"
import { AbsoluteFill, AbsoluteFill as AbsoluteFillIndex, Easing, Easing as EasingIndex, continueRender, continueRender as continueRenderIndex, delayRender, delayRender as delayRenderIndex, getRemotionEnvironment, getRemotionEnvironment as getRemotionEnvironmentIndex, interpolate, interpolate as interpolateIndex, useCurrentFrame, useCurrentFrame as useCurrentFrameIndex, useCurrentFrame as useCurrentFrameTimeline, useVideoConfig, useVideoConfig as useVideoConfigIndex, useVideoConfig as useVideoConfigTimeline } from "remotion"
import { clampChroma, converter, formatRgb, interpolate as interpolateColor, parse, type Oklch, type Rgb } from "culori"
import { loadFont as loadGeist } from "@remotion/google-fonts/Geist"
import { loadFont as loadInstrumentSerif } from "@remotion/google-fonts/InstrumentSerif"
import { loadFont as loadMontserrat } from "@remotion/google-fonts/Montserrat"
import { loadFont as loadOutfit } from "@remotion/google-fonts/Outfit"
import { loadFont as loadSpaceGrotesk } from "@remotion/google-fonts/SpaceGrotesk"

// ---- inlined from lib/snap-cn-ui/color.ts ----
// snapcn UI Core · snapcn — https://snapcn.dev/docs/components

const toRgb = converter("rgb");
const toOklch = converter("oklch");

const BLACK: Rgb = { mode: "rgb", r: 0, g: 0, b: 0, alpha: 1 };

/**
 * Whether to warn. Read through `globalThis`, never a bare `process`: a Vite
 * project defines no `process`, so the bare name threw a ReferenceError on the
 * very input it meant to warn about — and a stock Remotion project has no Node
 * types, so the bare name was also a type error in every install.
 */
function isDev(): boolean {
  const env = (globalThis as { process?: { env?: { NODE_ENV?: string } } })
    .process?.env;
  return env?.NODE_ENV !== "production";
}

export function parseColor(c: string): Rgb {
  const s = c.trim();

  if (s.startsWith("var(")) {
    if (isDev()) {
      console.warn(
        `[snap-cn-ui] parseColor cannot resolve CSS variable "${s}" under Remotion's per-frame render. ` +
          "Animated colors must be concrete oklch/hex/rgb values supplied via the theme. " +
          "Falling back to the JS default.",
      );
    }
    return { ...BLACK };
  }

  const rgb = toRgb(parse(s));
  if (!rgb) {
    if (isDev()) {
      console.warn(
        `[snap-cn-ui] parseColor could not parse "${s}"; using black.`,
      );
    }
    return { ...BLACK };
  }

  return { mode: "rgb", r: rgb.r, g: rgb.g, b: rgb.b, alpha: rgb.alpha ?? 1 };
}

export function oklchToRgb(l: number, c: number, h: number): Rgb {
  const mapped = clampChroma({ mode: "oklch", l, c, h }, "oklch", "rgb");
  return toRgb(mapped);
}

export function rgbToOklch(rgb: Rgb): Oklch {
  const { l, c, h } = toOklch(rgb);
  return { mode: "oklch", l, c, h: Number.isFinite(h) ? h : 0 };
}

function resolveColorString(s: string): string {
  const trimmed = s.trim();
  if (trimmed.startsWith("var(")) {
    if (isDev()) {
      console.warn(
        `[snap-cn-ui] mixOklch cannot resolve CSS variable "${trimmed}" under Remotion's per-frame render. ` +
          "Animated colors must be concrete oklch/hex/rgb values supplied via the theme. " +
          "Falling back to the JS default.",
      );
    }
    return "#000";
  }
  if (!parse(trimmed)) {
    if (isDev()) {
      console.warn(
        `[snap-cn-ui] mixOklch could not parse "${trimmed}"; using black.`,
      );
    }
    return "#000";
  }
  return trimmed;
}

// A near-gray still carries a hue (#faf9f6 is h≈91), and oklch interpolation
// sweeps it toward the other colour's hue: off-white → blue passed through
// green (#82d6af at 0.42). Grays have no real hue, so drop it and let culori
// borrow the other end's.
function hueless(color: string): Oklch {
  const o = toOklch(resolveColorString(color)) as Oklch;
  return o.c < 0.02 ? { ...o, h: undefined } : o;
}

export function mixOklch(a: string, b: string, t: number): string {
  const mixed = clampChroma(
    interpolateColor([hueless(a), hueless(b)], "oklch")(t),
    "oklch",
    "rgb",
  );
  return toCss(toRgb(mixed));
}

export function toCss(color: Rgb): string {
  return formatRgb(color);
}

/**
 * A token at partial opacity — for scrims, veils and inner washes.
 *
 * A scrim written as a literal `rgba(0,0,0,0.4)` is lit for a light surface and
 * does nothing on a dark one; `withAlpha(t.foreground, 0.4)` follows the theme
 * and a user's override. Resolves through `parseColor`, so it inherits the same
 * `var()` guard — an unresolvable token degrades to black rather than an
 * invalid colour string mid-render.
 */
export function withAlpha(color: string, alpha: number): string {
  const { r, g, b } = parseColor(color);
  return formatRgb({ mode: "rgb", r, g, b, alpha });
}

// ---- inlined from lib/snap-cn-ui/fonts.ts ----
// snapcn UI Core · snapcn — https://snapcn.dev/docs/components
"use client";

/**
 * The type faces a scene's `fontFamily` may name.
 *
 * ## Why an allowlist and not a free string
 *
 * Every component in this registry loads its face through
 * `@remotion/google-fonts` rather than a CSS variable, for the reason spelled
 * out at the top of each one: a Remotion bundle has none of the app's CSS, so
 * `var(--font-…)` gets you the right face in the Player and a **fallback in the
 * mp4**. A bare family name handed to a component has exactly the same problem
 * — the browser preview finds it, the render does not, and the bug is invisible
 * until someone plays the file.
 *
 * So a name only counts as a font here if this module has loaded it. Values map
 * label → the real CSS family string `loadFont` returns, which is not always the
 * label ("Instrument Serif", not "InstrumentSerif").
 *
 * ## A raw stack still works
 *
 * `resolveFont` passes anything it does not recognise straight through, so a
 * caller who has loaded their own face — a brand font, a local `@font-face` —
 * names it directly and gets it. The allowlist is the safe path, not the only one.
 *
 * ponytail: all six load at module scope, so a render fetches six latin subsets
 * whether or not the video uses them. Move to a lazy per-family `loadFont()` if
 * bundle time ever shows up in a render trace.
 */
export const FONTS: Record<string, string> = {
  Inter: loadInterFonts("normal", {
    weights: ["400", "500", "600", "700"],
    subsets: ["latin"],
  }).fontFamily,
  Geist: loadGeist("normal", {
    weights: ["400", "500", "600", "700"],
    subsets: ["latin"],
  }).fontFamily,
  "Space Grotesk": loadSpaceGrotesk("normal", {
    weights: ["400", "500", "600", "700"],
    subsets: ["latin"],
  }).fontFamily,
  Outfit: loadOutfit("normal", {
    weights: ["400", "500", "600", "700"],
    subsets: ["latin"],
  }).fontFamily,
  Montserrat: loadMontserrat("normal", {
    weights: ["400", "500", "600", "700"],
    subsets: ["latin"],
  }).fontFamily,
  // 400 is the only weight this family ships. Asking for 600 throws.
  "Instrument Serif": loadInstrumentSerif("normal", {
    weights: ["400"],
    subsets: ["latin"],
  }).fontFamily,
};

/**
 * What a select control offers. `DEFAULT_FONT` first: a scene's own face is a
 * design decision, so the knob has to have an "off", and it has to be the
 * value it ships at.
 */
export const DEFAULT_FONT = "Default";
export const FONT_NAMES = [DEFAULT_FONT, ...Object.keys(FONTS)];

/**
 * Label → loaded CSS family. Anything unrecognised passes through unchanged, so
 * a caller's own stack is never swallowed. `undefined` in, `undefined` out —
 * that is the signal for "keep the component's own face".
 */
export const resolveFont = (name?: string): string | undefined =>
  !name || name === DEFAULT_FONT ? undefined : (FONTS[name] ?? name);

// ---- inlined from lib/snap-cn-ui/item.tsx ----
// snapcn UI Core · snapcn — https://snapcn.dev/docs/components

/**
 * One object in a scene — a card, a step, a message, a photo — handed to
 * whoever is editing the scene.
 *
 * A scene draws its objects itself: it knows where each one is on every frame.
 * Remotion Studio wants each one as something it can select, outline and edit
 * on its own. `Item` is the seam between the two. The scene wraps the root
 * element of each object in it:
 *
 *   <Item key={i} index={k}>
 *     <div style={…}>…</div>
 *   </Item>
 *
 * With nothing above it — which is every `shadcn add` install and every render
 * on the site — it returns that element untouched: no wrapper, no extra DOM, no
 * behaviour. Inside a Studio Element, an `ItemHost` above it gets the element
 * and the object's index, and can put it inside the object's own `<Sequence>`
 * with the selection outline on that exact node, so the outline moves with the
 * object for its whole animation.
 */
export type ItemHost = (index: number, node: ReactElement) => ReactNode;

const ItemHostContext = createContext<ItemHost | null>(null);

export const ItemHostProvider = ItemHostContext.Provider;

export function Item({
  index,
  primary = true,
  children,
}: {
  /** Which of the scene's objects this is, in the order its props list them. */
  index: number;
  /**
   * False on every copy but one, for a scene that draws the same object more
   * than once (a looping rail): an object has one outline.
   */
  primary?: boolean;
  children: ReactElement;
}): ReactNode {
  const host = useContext(ItemHostContext);
  return host && primary ? host(index, children) : children;
}

// ---- inlined from lib/snap-cn-ui/motion.ts ----
// snapcn UI Core · snapcn — https://snapcn.dev/docs/components
export const easings = {
  linear: (t: number): number => t,
  out: (t: number): number => 1 - (1 - t) ** 3,
  in: (t: number): number => t * t * t,
  inOut: (t: number): number =>
    t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2,
} as const;

export type EasingName = keyof typeof easings;

export const springs = {
  snappy: { damping: 18, stiffness: 220, mass: 0.7 },
  soft: { damping: 14, stiffness: 120, mass: 0.9 },
  bouncy: { damping: 10, stiffness: 180, mass: 0.8 },
} as const;

export type SpringName = keyof typeof springs;

// ---- inlined from lib/snap-cn-ui/theme.ts ----
// snapcn UI Core · snapcn — https://snapcn.dev/docs/components
"use client";

export interface SnapCnTheme {
  background: string;
  foreground: string;
  card: string;
  cardForeground: string;
  popover: string;
  popoverForeground: string;
  primary: string;
  primaryForeground: string;
  secondary: string;
  secondaryForeground: string;
  muted: string;
  mutedForeground: string;
  accent: string;
  accentForeground: string;
  destructive: string;
  destructiveForeground: string;
  border: string;
  input: string;
  ring: string;
  radius: number;
  /**
   * The face every text component paints with, as a label from `fonts.ts` or a
   * CSS family the caller has loaded themselves.
   *
   * Optional and defaulted to nothing on purpose: unset, each component keeps
   * the face it was designed around, so adding this token changed no existing
   * render. Set it on `SnapCnUIProvider` and one value re-skins a whole
   * timeline — which is the only reason it lives on the theme rather than
   * staying a per-component prop.
   */
  fontFamily?: string;
}

/**
 * The shadcn token set, as concrete values.
 *
 * ## These are a mirror of `app/globals.css`, and that is the whole point
 *
 * A component we ship lands next to somebody's `Button` and `Input`, and those
 * paint from the CSS custom properties in `globals.css`. A scene that paints
 * from a *different* set of greys is a scene that clashes with the app it was
 * installed into — which is exactly what happened here: this file was written
 * first, `globals.css` was later re-skinned warm, and for a while the site and
 * the videos it sells were two different products.
 *
 * So every value below is the **literal string** from the corresponding
 * `--token` in `app/globals.css` (`:root` for light, `.dark` for dark). Hex, not
 * oklch, purely so that drift is a string comparison — if the two files ever
 * disagree again, `pnpm run check:tokens` says so and prints the pairs.
 *
 * ## Why not just read `var(--token)`?
 *
 * Because a Remotion bundle has none of the app's CSS, so `var()` resolves to
 * nothing under the headless renderer and cannot be interpolated by `mixOklch`
 * at all (see the guard in `color.ts`). Concrete values are not a shortcut here,
 * they are the only thing that survives a render. Users on a different palette
 * override via `SnapCnUIProvider` or a component's `theme` prop.
 *
 * ## `radius` is the one value that flows the other way
 *
 * `globals.css` sets `--radius: 0.28rem` *so that* its `--radius-3xl` step lands
 * on this 10 — see the note beside it there. It is not drift; do not "fix" it.
 */
export const defaultLightTheme: SnapCnTheme = {
  background: "#faf9f6", // page — warm off-white
  foreground: "#141414", // text
  card: "#ffffff", // surface on the page
  cardForeground: "#141414",
  popover: "#ffffff",
  popoverForeground: "#141414",
  primary: "#1d6bff", // accent blue
  primaryForeground: "#ffffff",
  secondary: "#f2f0eb", // subtle fill
  secondaryForeground: "#141414",
  muted: "#f2f0eb",
  mutedForeground: "#6e6a63", // secondary text, leading icons
  accent: "#f2f0eb", // hover wash
  accentForeground: "#141414",
  destructive: "#d92d20",
  // `globals.css` defines no --destructive-foreground; white is the only thing
  // that reads on #d92d20, and shadcn's own default agrees.
  destructiveForeground: "#ffffff",
  border: "#d9d9d9", // hairline
  input: "#d9d9d9",
  ring: "#1d6bff",
  radius: 10,
};

export const defaultDarkTheme: SnapCnTheme = {
  background: "#0a0a0b", // page — near-black
  foreground: "#fafafa", // text
  card: "#141417", // surface, a shade above the page
  cardForeground: "#fafafa",
  popover: "#141417",
  popoverForeground: "#fafafa",
  primary: "#1d6bff", // the same accent blue in both modes
  primaryForeground: "#ffffff",
  secondary: "#1d1d21", // subtle fill
  secondaryForeground: "#fafafa",
  muted: "#1b1b1f",
  mutedForeground: "#a1a1aa", // secondary text, leading icons
  accent: "#1d1d21", // hover wash
  accentForeground: "#fafafa",
  destructive: "#f97066",
  destructiveForeground: "#fafafa",
  border: "#26272b", // hairline — separation is borders, not shadows
  input: "#26272b",
  ring: "#1d6bff",
  radius: 10,
};

interface SnapCnThemeContextValue {
  theme?: Partial<SnapCnTheme>;
  mode?: "light" | "dark";
}

const SnapCnThemeContext = createContext<SnapCnThemeContextValue>({});

export interface SnapCnUIProviderProps {
  theme?: Partial<SnapCnTheme>;
  mode?: "light" | "dark";
  children: ReactNode;
}

export function SnapCnUIProvider({
  theme,
  mode,
  children,
}: SnapCnUIProviderProps) {
  return createElement(
    SnapCnThemeContext.Provider,
    { value: { theme, mode } },
    children,
  );
}

export function useSnapCnTheme(
  override?: Partial<SnapCnTheme>,
  modeOverride?: "light" | "dark",
): SnapCnTheme {
  const ctx = useContext(SnapCnThemeContext);
  const mode = modeOverride ?? ctx.mode ?? "light";
  const base = mode === "dark" ? defaultDarkTheme : defaultLightTheme;
  return { ...base, ...ctx.theme, ...override };
}

// ---- inlined from lib/snap-cn-ui/types.ts ----
// snapcn UI Core · snapcn — https://snapcn.dev/docs/components
export interface Step<S extends string = string> {
  at: number;
  state: S;
  duration?: number;
}

// ---- inlined from lib/snap-cn-ui/timeline.ts ----
// snapcn UI Core · snapcn — https://snapcn.dev/docs/components

export function framesFor(
  d: number | { seconds: number },
  fps: number,
): number {
  return typeof d === "number" ? d : Math.round(d.seconds * fps);
}

export function revealCount(
  localFrame: number,
  fps: number,
  len: number,
  cps: number,
): number {
  const over = (len / cps) * fps;
  if (over <= 0) return len;
  return Math.max(0, Math.min(len, Math.floor((localFrame / over) * len)));
}

export function clamp01(t: number): number {
  return Math.max(0, Math.min(1, t));
}

export function revealedText(full: string, count: number): string {
  const c = Math.max(0, Math.min(full.length, Math.floor(count)));
  return full.slice(0, c);
}

export interface TypewriterOptions {
  cps?: number;
  speed?: number;
  startFrame?: number;
}

export interface TypewriterState {
  text: string;
  count: number;
  done: boolean;
  typing: boolean;
}

export function useTypewriter(
  full: string,
  options: TypewriterOptions = {},
): TypewriterState {
  const { cps = 20, speed = 1, startFrame = 0 } = options;
  const frame = useCurrentFrameTimeline();
  const { fps } = useVideoConfigTimeline();
  const local = frame * speed - startFrame;
  const count = local <= 0 ? 0 : revealCount(local, fps, full.length, cps);
  return {
    text: revealedText(full, count),
    count,
    done: count >= full.length,
    typing: count > 0 && count < full.length,
  };
}

export function useCurrentState<S extends string>(
  steps: Step<S>[],
  defaultState: S,
  speed = 1,
): S {
  const effectiveFrame = useCurrentFrameTimeline() * speed;
  let current = defaultState;
  let bestAt = -Infinity;
  steps.forEach((step) => {
    if (step.at <= effectiveFrame && step.at >= bestAt) {
      bestAt = step.at;
      current = step.state;
    }
  });
  return current;
}

export function useStateTransition<S extends string>(
  steps: Step<S>[],
  defaultState: S,
  speed = 1,
  defaultDuration = 8,
): { from: S; to: S; progress: number } {
  const effectiveFrame = useCurrentFrameTimeline() * speed;
  const started = steps
    .map((step, index) => ({ step, index }))
    .sort((a, b) => a.step.at - b.step.at || a.index - b.index)
    .filter((e) => e.step.at <= effectiveFrame)
    // Same-`at` ties: the later array entry wins and the earlier tied
    // entries never display, so they can never act as a `from` state.
    .filter(
      (e, i, arr) => i === arr.length - 1 || arr[i + 1].step.at !== e.step.at,
    );
  if (started.length === 0)
    return { from: defaultState, to: defaultState, progress: 1 };
  const to = started[started.length - 1].step;
  const from = started.length >= 2 ? started[started.length - 2].step : null;
  const dur = to.duration ?? defaultDuration;
  const progress = dur > 0 ? clamp01((effectiveFrame - to.at) / dur) : 1;
  return { from: from ? from.state : defaultState, to: to.state, progress };
}

// ---- inlined from lib/snap-cn-ui/index.ts ----
// snapcn UI Core · snapcn — https://snapcn.dev/docs/components

// ---- inlined from components/snap-cn/text-reveal/index.tsx ----
// Text Reveal · snapcn — https://snapcn.dev/docs/text/text-reveal
"use client";

/**
 * Pure animation math for TextReveal. Everything in this file is
 * frame-deterministic and side-effect free so it can be unit tested.
 */

export type TextRevealUnit = "character" | "word" | "line" | "block";

export type TextRevealEffect =
  | "fade"
  | "slide"
  | "blur"
  | "scale"
  | "mask"
  | "tracking";

export type TextRevealDirection = "up" | "down" | "left" | "right";

export type TextRevealEasing =
  | "smooth"
  | "snappy"
  | "overshoot"
  | "linear"
  | "spring"
  | [number, number, number, number];

export type TextRevealExit = "none" | "mirror";

export type TextRevealPreset =
  | "soft-blur-in"
  | "per-character-rise"
  | "bottom-up-letters"
  | "top-down-letters"
  | "spring-scale-in"
  | "micro-scale-fade"
  | "scale-down-fade"
  | "blur-out-up"
  | "focus-blur-resolve"
  | "line-by-line-slide"
  | "mask-reveal-up"
  | "tracking-in"
  | "short-slide-right"
  | "staggered-fade-up";

export interface TextRevealSettings {
  unit: TextRevealUnit;
  effects: TextRevealEffect[];
  direction: TextRevealDirection;
  distance: number;
  blurAmount: number;
  scaleFrom: number;
  /** Starting letter-spacing for the `tracking` effect, in em. */
  trackingFrom: number;
  stagger: number;
  enterDuration: number;
  easing: TextRevealEasing;
  exit: TextRevealExit;
  exitDirection: TextRevealDirection;
  exitDistance: number;
  exitBlur: number;
  exitDuration: number;
  exitStagger: number;
  align: "left" | "center" | "right";
  fontSize: number;
  color: string;
  fontWeight: number | string;
  letterSpacing: string;
  speed: number;
}

export const TEXT_REVEAL_DEFAULTS: TextRevealSettings = {
  unit: "word",
  effects: ["fade", "slide"],
  direction: "up",
  distance: 24,
  blurAmount: 8,
  scaleFrom: 0.9,
  trackingFrom: 0.5,
  stagger: 2,
  enterDuration: 18,
  easing: "smooth",
  exit: "none",
  exitDirection: "up",
  exitDistance: 14,
  exitBlur: 8,
  exitDuration: 14,
  exitStagger: 1,
  align: "center",
  fontSize: 72,
  // A settings preset has no hook to resolve against, so it takes the token's
  // value directly rather than a hex — the component itself still prefers the
  // live theme, and this keeps the customizer's default in step with it.
  color: defaultLightTheme.foreground,
  fontWeight: 600,
  letterSpacing: "-0.03em",
  speed: 1,
};

/**
 * The 14 legacy one-off looks, expressed as motion-prop bundles.
 * A preset overrides the motion props it defines; typography props
 * (text, fontSize, color, fontWeight, align) stay caller-controlled
 * unless the bundle lists them.
 */
export const TEXT_REVEAL_PRESETS: Record<
  TextRevealPreset,
  Partial<TextRevealSettings>
> = {
  "soft-blur-in": {
    unit: "character",
    effects: ["fade", "slide", "blur"],
    direction: "up",
    distance: 16,
    blurAmount: 12,
    stagger: 1,
    enterDuration: 27,
    easing: "smooth",
    exit: "none",
    letterSpacing: "-0.05em",
  },
  "per-character-rise": {
    unit: "character",
    effects: ["fade", "slide"],
    direction: "up",
    distance: 32,
    stagger: 1,
    enterDuration: 21,
    easing: "snappy",
    exit: "none",
    letterSpacing: "-0.05em",
  },
  "bottom-up-letters": {
    unit: "character",
    effects: ["fade", "slide"],
    direction: "up",
    distance: 46,
    stagger: 3,
    enterDuration: 12,
    easing: [0.18, 1, 0.32, 1],
    exit: "none",
    letterSpacing: "-0.05em",
  },
  "top-down-letters": {
    unit: "character",
    effects: ["fade", "slide"],
    direction: "down",
    distance: 46,
    stagger: 3,
    enterDuration: 12,
    easing: [0.18, 1, 0.32, 1],
    exit: "none",
    letterSpacing: "-0.05em",
  },
  "spring-scale-in": {
    unit: "word",
    effects: ["fade", "scale"],
    scaleFrom: 0.7,
    stagger: 3,
    enterDuration: 11,
    easing: "overshoot",
    exit: "none",
  },
  "micro-scale-fade": {
    unit: "block",
    effects: ["fade", "scale"],
    scaleFrom: 0.96,
    enterDuration: 18,
    easing: [0.32, 0.72, 0, 1],
    exit: "none",
  },
  "scale-down-fade": {
    unit: "block",
    effects: ["fade", "slide", "scale"],
    direction: "up",
    distance: 8,
    scaleFrom: 1.04,
    enterDuration: 16,
    easing: "smooth",
    exit: "mirror",
    exitDirection: "up",
    exitDistance: 8,
    exitDuration: 11,
  },
  "blur-out-up": {
    unit: "word",
    effects: ["fade", "slide", "blur"],
    direction: "up",
    distance: 10,
    blurAmount: 6,
    stagger: 1,
    enterDuration: 17,
    easing: "smooth",
    exit: "mirror",
    exitDirection: "up",
    exitDistance: 14,
    exitBlur: 8,
    exitDuration: 14,
    exitStagger: 1,
  },
  "focus-blur-resolve": {
    unit: "block",
    effects: ["fade", "slide", "blur", "scale"],
    direction: "up",
    distance: 14,
    blurAmount: 14,
    scaleFrom: 1.01,
    enterDuration: 23,
    easing: "smooth",
    exit: "mirror",
    exitDirection: "up",
    exitDistance: 10,
    exitBlur: 10,
    exitDuration: 16,
  },
  "line-by-line-slide": {
    unit: "line",
    effects: ["fade", "slide"],
    direction: "right",
    distance: 48,
    stagger: 4,
    enterDuration: 27,
    easing: "smooth",
    exit: "mirror",
    exitDirection: "right",
    exitDistance: 48,
    exitDuration: 18,
    exitStagger: 2,
    align: "left",
  },
  "mask-reveal-up": {
    unit: "line",
    effects: ["slide", "mask"],
    direction: "up",
    distance: 30,
    stagger: 3,
    enterDuration: 23,
    easing: "smooth",
    exit: "mirror",
    exitDirection: "up",
    exitDistance: 22,
    exitDuration: 16,
    exitStagger: 2,
  },
  "tracking-in": {
    unit: "block",
    effects: ["fade", "blur", "tracking"],
    blurAmount: 12,
    trackingFrom: 0.5,
    enterDuration: 30,
    easing: "spring",
    exit: "none",
  },
  "short-slide-right": {
    unit: "word",
    effects: ["fade", "slide"],
    direction: "right",
    distance: 24,
    stagger: 3,
    enterDuration: 16,
    easing: "snappy",
    exit: "none",
  },
  "staggered-fade-up": {
    unit: "word",
    effects: ["fade", "slide"],
    direction: "up",
    distance: 20,
    stagger: 4,
    enterDuration: 12,
    easing: "linear",
    exit: "none",
  },
};

const VALID_EFFECTS: TextRevealEffect[] = [
  "fade",
  "slide",
  "blur",
  "scale",
  "mask",
  "tracking",
];

/** Accepts an array or a comma-separated string ("fade,slide"). */
export function normalizeEffects(
  effects: TextRevealEffect[] | string | undefined,
): TextRevealEffect[] {
  if (effects === undefined) return [...TEXT_REVEAL_DEFAULTS.effects];
  const list = Array.isArray(effects)
    ? effects
    : (effects.split(",").map((e) => e.trim()) as TextRevealEffect[]);
  const out = list.filter(
    (e): e is TextRevealEffect => VALID_EFFECTS.indexOf(e) !== -1,
  );
  return out.length > 0 ? out : [...TEXT_REVEAL_DEFAULTS.effects];
}

/** Splits text into animation units. `block` keeps the whole string as one unit. */
export function splitText(text: string, unit: TextRevealUnit): string[] {
  switch (unit) {
    case "character":
      return Array.from(text);
    case "word":
      return text.split(" ").filter((w) => w.length > 0);
    case "line":
      return text.split("\n");
    case "block":
      return [text];
  }
}

/**
 * Analytic damped-spring progress curve (deterministic, no simulation).
 * Starts at 0, settles at 1 with a small (~1%) high-damping overshoot.
 */
export function springEase(t: number): number {
  return 1 - Math.exp(-7 * t) * Math.cos(4.5 * t);
}

export function resolveEasing(easing: TextRevealEasing): (t: number) => number {
  if (Array.isArray(easing)) {
    return EasingIndex.bezier(easing[0], easing[1], easing[2], easing[3]);
  }
  switch (easing) {
    case "smooth":
      return EasingIndex.bezier(0.22, 1, 0.36, 1);
    case "snappy":
      return EasingIndex.bezier(0.2, 0.8, 0.2, 1);
    case "overshoot":
      return EasingIndex.bezier(0.34, 1.56, 0.64, 1);
    case "spring":
      return springEase;
    case "linear":
      return (t: number) => t;
  }
}

/** Accelerating ease used for all mirror exits (matches the legacy exits). */
export const EXIT_EASING = EasingIndex.bezier(0.64, 0, 0.78, 0);

/**
 * Offset a unit starts from so it travels in `direction` during enter.
 * "up" rises from below, "right" arrives from the left, etc.
 */
export function enterOffset(
  direction: TextRevealDirection,
  distance: number,
): { x: number; y: number } {
  switch (direction) {
    case "up":
      return { x: 0, y: distance };
    case "down":
      return { x: 0, y: -distance };
    case "left":
      return { x: distance, y: 0 };
    case "right":
      return { x: -distance, y: 0 };
  }
}

/** Offset a unit travels to during a mirror exit (keeps moving in `direction`). */
export function exitOffset(
  direction: TextRevealDirection,
  distance: number,
): { x: number; y: number } {
  const from = enterOffset(direction, distance);
  // `+ 0` normalizes -0 to 0 for clean equality and CSS output.
  return { x: -from.x + 0, y: -from.y + 0 };
}

export interface ExitScheduleInput {
  unitCount: number;
  enterDuration: number;
  stagger: number;
  exitDuration: number;
  exitStagger: number;
  /** Total frames available (durationInFrames * speed). */
  totalFrames: number;
}

/**
 * Auto-schedules the mirror exit: it starts as late as possible so the last
 * unit finishes exactly at the end of the composition, but never before the
 * enter animation (including its stagger tail) has completed.
 */
export function scheduleExit(input: ExitScheduleInput): {
  enterEnd: number;
  exitStart: number;
} {
  const tail = Math.max(0, input.unitCount - 1);
  const enterEnd = input.enterDuration + tail * input.stagger;
  const exitStart = Math.max(
    enterEnd,
    input.totalFrames - input.exitDuration - tail * input.exitStagger,
  );
  return { enterEnd, exitStart };
}

export interface TextRevealPropsInput
  extends Partial<Omit<TextRevealSettings, "effects" | "exitDirection">> {
  text?: string;
  effects?: TextRevealEffect[] | string;
  exitDirection?: TextRevealDirection;
  preset?: TextRevealPreset | "none";
  className?: string;
}

/**
 * Merges defaults, caller props and the preset bundle into concrete settings.
 * Precedence: defaults < props < preset — a preset is a locked, documented
 * look; set `preset` to "none" (or omit it) to drive the motion props
 * yourself. `exitDirection` inherits `direction` when unset.
 */
export function resolveTextRevealSettings(
  props: TextRevealPropsInput,
): TextRevealSettings {
  const explicit: Record<string, unknown> = {};
  // `keys`, not `Object.entries` (ES2017): stock Remotion types ES2015.
  for (const key of Object.keys(props)) {
    const value = (props as Record<string, unknown>)[key];
    if (value !== undefined && key !== "preset") explicit[key] = value;
  }
  const preset =
    props.preset && props.preset !== "none"
      ? TEXT_REVEAL_PRESETS[props.preset]
      : undefined;
  const merged = {
    ...TEXT_REVEAL_DEFAULTS,
    ...explicit,
    ...preset,
  } as TextRevealSettings & { effects: TextRevealEffect[] | string };
  const exitDirection = (preset?.exitDirection ??
    props.exitDirection ??
    preset?.direction ??
    props.direction ??
    TEXT_REVEAL_DEFAULTS.direction) as TextRevealDirection;
  return {
    ...merged,
    effects: normalizeEffects(merged.effects),
    exitDirection,
  };
}

export interface TextRevealProps {
  /** The sentence to assemble. Its first word leads the reveal. */
  text?: string;
  /** Final font size in px (the size the line settles at). */
  fontSize?: number;
  /** Overrides the design system's `foreground`. */
  color?: string;
  fontWeight?: number | string;
  /** Design-system token overrides. */
  theme?: Partial<SnapCnTheme>;
  mode?: "light" | "dark";
  /**
   * The face this scene paints its words in — a label from `fonts.ts`
   * ("Inter", "Space Grotesk", "Instrument Serif") or a CSS family you have
   * loaded yourself. Unset, the scene keeps the face it was designed around.
   *
   * Overrides `theme.fontFamily`, which is how a brand kit re-skins a whole
   * timeline from one value.
   */
  fontFamily?: string;
  /** How much larger the lead word starts (2 = twice the final size). */
  initialScale?: number;
  /** Frames the lead word fades in over at the very start. */
  introDuration?: number;
  /**
   * Frames the lead word spends big and centred, drifting toward the viewer,
   * before it falls back.
   */
  holdDuration?: number;
  /** How far toward the viewer the lead word drifts during the hold (1.06 = 6% larger). */
  pushScale?: number;
  /** Frames the lead word takes to fall back from its peak to its final size. */
  recedeDuration?: number;
  /**
   * Frames the line takes to slide left into its resting place. Starts with the
   * recede but runs well past it, so the line barely moves while the lead word
   * is still falling back and only travels once it has landed.
   */
  assembleDuration?: number;
  /** Frames after the recede begins before the second word pushes in. */
  wordDelay?: number;
  /** Frames between each trailing word pushing in. */
  wordStagger?: number;
  /** Frames a trailing word takes to push into its slot. */
  wordDuration?: number;
  /** How far right of its slot a trailing word starts, in em. */
  wordPush?: number;
  /**
   * Frames a trailing word fades in over. Deliberately tiny — the word should
   * read as _pushed_ into place, not faded in. Raise it for a softer arrival.
   */
  wordFade?: number;
  /** Resting letter-spacing (CSS value, em recommended). */
  letterSpacing?: string;
  speed?: number;
  className?: string;
}

/**
 * The lead word's drift toward the viewer: decelerating, so it hangs at the
 * peak for a beat before it falls back.
 */
const PUSH_EASE = EasingIndex.bezier(0.25, 1, 0.5, 1);

/**
 * Shared curve for the recede and the slide-left. Heavily eased in — barely 10%
 * travelled at a third of the way through — so a long `assembleDuration` keeps
 * the line practically still while the lead word falls back, then carries it
 * left and decelerates to a dead stop. No bounce.
 */
const ZOOM_EASE = EasingIndex.bezier(0.5, 0, 0.05, 1);

/** A trailing word's push into its slot: quick off the mark, long soft landing. */
const WORD_EASE = EasingIndex.bezier(0.22, 0.8, 0.36, 1);

/**
 * Cinematic "zoom-out from the lead word" reveal, in four beats:
 *
 * 1. The lead word fades in large and centred — close to the viewer.
 * 2. It drifts a little _closer_ still, hanging at the peak.
 * 3. It falls back to its final size, roughly in place.
 * 4. Only once it has landed does the line travel left, while the trailing words
 *    push in one by one from the right and settle.
 *
 * Beats 3 and 4 start on the same frame but run on very different clocks: the
 * recede is short, the slide is long and heavily eased in, which is what makes
 * the word read as going _back_ first and moving left second rather than doing
 * both at once. The trailing words stay invisible until `wordDelay` frames into
 * the recede — so none of them show up mid-flight while the lead word is still
 * travelling — then cut in a push-distance right of their slot and slide home.
 *
 * Only `scale`, `translate` and `opacity` animate — nothing reflows — so it
 * stays GPU-cheap with a constant baseline and no layout shift.
 */
export function TextReveal({
  text = "Meet Acme Billing",
  fontSize = 72,
  color,
  fontWeight = 600,
  theme,
  mode,
  fontFamily,
  initialScale = 2.3,
  introDuration = 6,
  holdDuration = 12,
  pushScale = 1.06,
  recedeDuration = 14,
  assembleDuration = 30,
  wordDelay = 7,
  wordStagger = 4,
  wordDuration = 14,
  wordPush = 0.5,
  wordFade = 2,
  letterSpacing = "-0.03em",
  speed = 1,
  className,
}: TextRevealProps) {
  const frame = useCurrentFrameIndex() * speed;
  const { width } = useVideoConfigIndex();
  const t = useSnapCnTheme(theme, mode);
  const face =
    resolveFont(fontFamily ?? t.fontFamily) ??
    "-apple-system, BlinkMacSystemFont, sans-serif";
  const fill = color ?? t.foreground;

  // The lead word is centred in the frame while big, then lands at its natural
  // spot in the line. That needs the line's rendered width and where the lead
  // word's centre sits inside it — both constant across frames, so measure once
  // and hold the render until they're known.
  const lineRef = useRefIndex<HTMLSpanElement>(null);
  const leadRef = useRefIndex<HTMLSpanElement>(null);
  const [handle] = useStateIndex(() => delayRenderIndex("text-reveal: measure line"));
  const baselineRef = useRefIndex<HTMLSpanElement>(null);
  const [metrics, setMetrics] = useStateIndex<{
    lineWidth: number;
    leadRatio: number;
    /** Distance from the top of the line box down to the text baseline. */
    baseline: number;
  } | null>(null);

  // Measure the natural line geometry. offsetWidth / offsetLeft are layout px,
  // unaffected by the animated transform or the Player's display scaling, so they
  // give the unscaled line width and the lead word's centre directly.
  useEffect(() => {
    const line = lineRef.current;
    const lead = leadRef.current;
    if (!line || !lead) {
      continueRenderIndex(handle);
      return;
    }
    const lineWidth = line.offsetWidth;
    const leadCenter = lead.offsetLeft + lead.offsetWidth / 2;
    // An empty, zero-sized inline-block sits with its bottom edge on the text
    // baseline, so its offsetTop *is* the baseline — read from the font's real
    // metrics rather than guessed from a line-height ratio.
    const baseline = baselineRef.current?.offsetTop ?? line.offsetHeight * 0.8;
    setMetrics({ lineWidth, leadRatio: leadCenter / lineWidth, baseline });
  }, [handle]);

  // Release the render only after the measurement has re-rendered, so the very
  // first captured frame already carries the correct geometry (no blank frame).
  useEffect(() => {
    if (metrics) continueRenderIndex(handle);
  }, [metrics, handle]);

  const words = text.split(" ").filter(Boolean);

  /**
   * Two things make a browser's scaled text look stuck and shaky, and both are
   * the type being quantised rather than the animation being wrong.
   *
   * **The stick.** The glyph rasteriser snaps each glyph's origin to the pixel
   * grid — quarter-pixel precision horizontally, and none at all vertically. So a
   * scale that moves the baseline makes the type climb the grid in whole-pixel
   * steps: during the slow ends of an eased curve the baseline drifts a fraction
   * of a pixel per frame, which rounds to nothing for several frames and then to a
   * whole pixel at once. Pivoting the scale *on the baseline* means the baseline's
   * device Y never changes, so there is nothing to snap.
   *
   * **The shake.** Hinting distorts each glyph's outline so its stems land on
   * whole pixels. As the size slides, every stem re-snaps to a different grid and
   * the letterforms visibly change shape frame to frame — they boil.
   * `text-rendering: geometricPrecision` turns hinting off and renders the outline
   * as it actually is.
   *
   * Measured on the sibling component: vertical judder 0.296px → 0.005px, and the
   * shape invariant steadied from 3.41% drift to 0.22%.
   */

  const ready = metrics !== null;
  const leadRatio = metrics?.leadRatio ?? 0.14;
  const lineWidth = metrics?.lineWidth ?? width * 0.5;
  // Distance from the top of the line box down to the text baseline — the one
  // point the scale must not move.
  const baseline = metrics?.baseline ?? fontSize * 0.88;

  // The lead word falls back and the line starts sliding on the same frame.
  const zoomStart = holdDuration;
  // How far the line has to travel to carry the lead word's centre from the
  // frame centre to its natural spot in the sentence.
  const slideDistance = lineWidth * (0.5 - leadRatio);

  return (
    <AbsoluteFillIndex
      style={{
        alignItems: "center",
        justifyContent: "center",
        background: "transparent",
      }}
    >
      <span
        ref={lineRef}
        className={className}
        style={{
          position: "relative",
          display: "inline-block",
          fontSize,
          fontWeight,
          color: fill,
          letterSpacing,
          lineHeight: 1.1,
          whiteSpace: "nowrap",
          fontFamily: face,
          // Pivot on the lead word's centre horizontally — so the line scales out
          // from that word and it stays planted — and on the baseline vertically,
          // which is the point that must not move. See above.
          transformOrigin: `${leadRatio * 100}% ${baseline}px`,
          // Drift toward the viewer, then the fall back. The two curves never
          // overlap — the first clamps at the peak once the recede starts, the
          // second is 0 until then — so they sum into one continuous scale
          // running initialScale → peak → 1.
          scale:
            interpolateIndex(
              frame,
              [0, holdDuration],
              [initialScale, initialScale * pushScale],
              {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                easing: PUSH_EASE,
              },
            ) +
            interpolateIndex(
              frame,
              [zoomStart, zoomStart + recedeDuration],
              [0, 1 - initialScale * pushScale],
              {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
                easing: ZOOM_EASE,
              },
            ),
          // The slide left: same start frame as the recede, but it runs about
          // twice as long on a heavily eased-in curve, so the line holds its
          // ground while the lead word falls back and only travels once it has
          // landed.
          translate: `${interpolateIndex(
            frame,
            [zoomStart, zoomStart + assembleDuration],
            [slideDistance, 0],
            {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
              easing: ZOOM_EASE,
            },
          )}px`,
          opacity: ready ? 1 : 0,
          // Hinting off: renders each outline as it actually is, so the
          // letterforms stop re-snapping to the pixel grid as the size slides.
          // Also forces sub-pixel glyph positioning, which Blink otherwise only
          // enables above a device scale factor of 1 — and a render is exactly 1.
          textRendering: "geometricPrecision",
          // Rendering and live playback want opposite things here, so give each
          // what it needs.
          //
          // A render has no time budget: the browser re-shapes and re-rasterises
          // every glyph at every new size, which is why the type stays genuinely
          // crisp, and the two fixes above are what make that smooth. Compositing
          // it would only replace real type with a rescaled texture — and worse,
          // a render is spread across parallel browser tabs, each of which
          // inherits a stale raster from whatever scale it drew last, so the same
          // frame comes out differently depending on which tab drew it.
          //
          // The Player is the opposite: one continuous tab, and roughly eight
          // milliseconds a frame on a 120Hz screen. Re-shaping a line of type at
          // a brand-new size every frame is the most expensive way to draw text,
          // and a frame that misses the budget is simply shown for the wrong
          // length of time — stutter that no amount of CSS can fix. So for live
          // playback, hand the scale to the compositor: measured on a single
          // continuous tab it is smooth (0.016px of judder) with no loss of
          // sharpness at all.
          ...(getRemotionEnvironmentIndex().isRendering
            ? null
            : { willChange: "transform" as const }),
        }}
      >
        {words.map((word, i) => {
          const isLead = i === 0;
          // Each trailing word sits out most of the recede, then pushes in from
          // the right into its slot. The lead word is the anchor: it never
          // pushes, and it is the only word visible until `wordDelay`.
          const pushStart = zoomStart + wordDelay + (i - 1) * wordStagger;
          const opacity = isLead
            ? interpolateIndex(frame, [0, introDuration], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              })
            : interpolateIndex(frame, [pushStart, pushStart + wordFade], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              });
          return (
            <span
              // biome-ignore lint/suspicious/noArrayIndexKey: words are positional and never reorder
              key={i}
              ref={isLead ? leadRef : undefined}
              style={{
                display: "inline-block",
                opacity,
                translate: isLead
                  ? undefined
                  : `${interpolateIndex(
                      frame,
                      [pushStart, pushStart + wordDuration],
                      [wordPush * fontSize, 0],
                      {
                        extrapolateLeft: "clamp",
                        extrapolateRight: "clamp",
                        easing: WORD_EASE,
                      },
                    )}px`,
              }}
            >
              {word}
              {i < words.length - 1 ? " " : ""}
            </span>
          );
        })}
        {/* Baseline ruler. An empty, zero-sized inline-block aligns its bottom
            edge to the text baseline, so `offsetTop` reads the baseline straight
            off the font's real metrics. Zero-sized, so it changes no layout. */}
        <span
          ref={baselineRef}
          style={{ display: "inline-block", width: 0, height: 0 }}
        />
      </span>
    </AbsoluteFillIndex>
  );
}

// ---- inlined from registry/snap-cn/type-morph/type-morph-timeline.ts ----
// Type Morph · snapcn — https://snapcn.dev/docs/text/type-morph
/**
 * Every number here was measured off the reference recording, frame by frame.
 *
 * Source: a 30fps screen recording, 89 frames, 1400x762. Frames were cut at
 * 30fps and each reduced to signals — the bounding box of ink (a green-channel
 * threshold isolates glyph cores and rejects the violet bloom, which a mean-RGB
 * threshold does not), the centroid and count of chromatic pixels, and mean
 * luminance. Curves were then fitted against exponential, polynomial and
 * cubic-bezier families and the residuals compared, rather than a shape being
 * assumed.
 *
 * Frame numbers below are 0-based composition frames. The source's `g001.png` is
 * frame 0.
 */

export const FPS = 30;

// ── The opening ──────────────────────────────────────────────────────────────

/**
 * Frames 0 to `CUT_AT` belong to `text-reveal`, which this component mounts
 * rather than reimplements — so its schedule lives there, not here.
 *
 * What the reference does in those frames is a *typewriter*: a constant
 * 1.5467 frames per character with the final full stop held back five frames,
 * each glyph landing at 1.178x and settling over five, arriving near-black with
 * a violet cast (#292541) rather than at the caret's own light violet. That is
 * documented because it was measured and is worth keeping, not because anything
 * below consumes it — `text-reveal` assembles word by word instead, which is a
 * different animation and a deliberate choice.
 */

// ── The slide ────────────────────────────────────────────────────────────────

/**
 * The re-centring move is ONE continuous curve, and it starts before the cut.
 *
 * This is the correction that mattered most. The obvious reading is "the lead is
 * cut, then what is left slides back to centre", which makes the motion start at
 * the cut. It does not. The line is already moving five frames earlier, and one
 * 16-frame cubic-bezier fits all 17 frames of it — through the cut — to a mean
 * error of 0.067px, max 0.23px.
 *
 * Alternatives on the same data: exponential decay 8.76px, a Remotion spring
 * with five free parameters 2.07px, degree-6 polynomial 1.60px, cubic 6.94px.
 * The bezier is better by two orders of magnitude, so this is not a close call.
 *
 * The consequence for the implementation: **the cut is a visibility change, not
 * a position change.** Residuals across it are +0.080 (before) and -0.108
 * (after) — nothing jumps. Earlier versions modelled a "pre-cut drift" and a
 * separate slide, which is the same curve described as two and fitted twice.
 */
export const SLIDE_FROM = 39;
export const SLIDE_TO = 55;
export const SLIDE_BEZIER = [0.3438, 0.0294, 0.032, 0.9269] as const;

/** The lead stops being drawn here. Position is unaffected — see `SLIDE_BEZIER`. */
export const CUT_AT = 44;

// ── The morph ────────────────────────────────────────────────────────────────

export const MORPH_FROM = 56;
export const MORPH_TO = 67;

// ── The exit ─────────────────────────────────────────────────────────────────

/**
 * The exit drift: geometric per-frame velocity, i.e. an exponential ease-in.
 *
 * Starts at frame 72 — the frames before it are static to within 0.005px, and
 * frame 73 is the first displaced one at 0.73px. Sub-pixel displacements are
 * 0.73, 1.99, 3.70, 6.05, 9.76, 16.28, 30.03, 54.2; the integer bounding box
 * reads those as 1,2,3,7,9,16,29,54 because motion blur erodes a thresholded
 * edge, which is why an earlier hand-fit had both the start frame and the first
 * step wrong.
 *
 * Fit: 0.36px mean error. Quadratic is 8.60px, cubic 3.42px, easeInQuart 1.72px.
 */
export const EXIT_FROM = 72;
export const EXIT_RATIO = 1.76456;
export const EXIT_COEFF = 1.3194;

/** The cut to the final phrase. */
export const CUT2_AT = 81;

// ── The ending ───────────────────────────────────────────────────────────────

/** Frames the final phrase is held when there is no flood. */
export const FINAL_HOLD = 12;
/** Each flood stage. Both are single-frame cuts to a flat colour, not ramps. */
export const FLOOD_STAGE_FRAMES = 4;

/**
 * The reference's own palette. Component defaults come from the design system;
 * these are here so the doc and the preview can quote what was measured.
 *
 * The page is #f7f7f7 for the whole non-flood run and never changes — the
 * per-channel median is exactly 247 on 79 of 82 frames, reading 249 only where
 * a grain overlay peaks.
 */
export const REFERENCE = {
  page: "#f7f7f7",
  ink: "#1f1f1f",
  caret: "#b3a9f9",
  floodA: "#8575fa",
  floodB: "#4931f2",
} as const;

/** Total frames, end to end. */
export function totalFrames(hasFlood = false): number {
  return CUT2_AT + 1 + (hasFlood ? FLOOD_STAGE_FRAMES * 2 : FINAL_HOLD);
}

// Type Morph · snapcn — https://snapcn.dev/docs/text/type-morph
"use client";

const { fontFamily: SANS } = loadInter("normal", {
  weights: ["400", "700"],
  subsets: ["latin"],
});

export interface TypeMorphProps {
  /**
   * The line as it is typed. Everything up to and including `lead` is cut away
   * once typing finishes, which is what leaves the emphasis alone on screen.
   */
  lead?: string;
  /** The emphasised tail of the typed line — this is what survives the cut. */
  emphasis?: string;
  /** What the emphasis morphs into, letter by letter. */
  morphTo?: string;
  /**
   * What is left after the second cut. Empty ends the beat on the bare flood.
   */
  finally_?: string;
  /**
   * Whether the final phrase survives into the flood.
   *
   * The reference carries it across; off is the cleaner ending, and it is the
   * default because a word sitting on a full-bleed colour for four frames reads
   * as a leftover rather than as a beat.
   */
  wordOnFlood?: boolean;
  /** Accepted, not drawn: the caret and fresh glyphs take the ink colour. */
  accent?: string;
  /**
   * Two flat colours to flood the frame with at the end, or `false` to end on
   * paper — the default.
   *
   * The reference floods; off is the quieter ending and the one that composes,
   * because a beat that hands the next scene a full-bleed colour has decided
   * what that scene opens on.
   *
   * Two flat colours rather than a ramp: the reference arrives at 99% frame
   * coverage inside a single frame and then steps once. A crossfade between them
   * would put a half-transparent wash over the type for several frames, and
   * there is no reading of that except the screen dimming.
   */
  flood?: [string, string] | false;
  /**
   * The page.
   *
   * Defaults to the theme's background so the component belongs in whatever
   * project installs it. The reference's paper is a plain near-white (#f7f7f7 to
   * #fafafa across the beat), not the warm off-white the token carries, so the
   * preview passes its own.
   */
  background?: string;
  /** The type. Defaults to the theme's foreground. */
  ink?: string;
  /**
   * The opening line is rendered by `text-reveal` itself.
   *
   * Not a reimplementation of it, and not its helper functions rebuilt into a
   * second animator — the component, mounted. Everything in `reveal` is passed
   * to it untouched, so its lead-word push, its recede and its assemble are
   * exactly what that component does anywhere else, and there is nothing here
   * that can drift away from it.
   */
  reveal?: Omit<
    React.ComponentProps<typeof TextReveal>,
    "text" | "theme" | "mode" | "color" | "fontSize"
  >;
  /**
   * Cap-to-descender height as a fraction of the frame height.
   *
   * 0.1256, not the 0.139 the reference's raw ink height suggests: measured back
   * from the rendered line width against the reference's at the same frame, mine
   * came out 12.7% wide at 0.139 and 4% narrow at 0.1233, because ink height
   * includes the descender and the face's
   * own metrics differ from the reference's.
   */
  size?: number;
  theme?: Partial<SnapCnTheme>;
  mode?: "light" | "dark";
  /**
   * The face this scene paints its words in — a label from `fonts.ts`
   * ("Inter", "Space Grotesk", "Instrument Serif") or a CSS family you have
   * loaded yourself. Unset, the scene keeps the face it was designed around.
   *
   * Overrides `theme.fontFamily`, which is how a brand kit re-skins a whole
   * timeline from one value.
   */
  fontFamily?: string;
}

/**
 * `will-change` is right for the Player and wrong for the render — a render
 * draws each frame in a different tab, and a promoted layer hands that tab a
 * stale raster from whatever scale it last drew.
 */
const promoted = getRemotionEnvironment().isRendering
  ? null
  : ({ willChange: "transform" } as const);

/**
 * Hinting bends each glyph so its stems land on whole pixels, so as anything
 * moves the letterforms re-snap and boil. This also forces sub-pixel glyph
 * positioning, which Blink otherwise only enables above a device scale factor of
 * 1 — and a render is exactly 1, so without it every glyph in the morph would
 * land on a whole pixel and the travel would stutter.
 */
const CRISP: CSSProperties = {
  textRendering: "geometricPrecision",
  WebkitFontSmoothing: "antialiased",
};

/** Moderate decelerate. Quint/expo spend frames below half a pixel, which rasterise identically. */
const EASE = Easing.bezier(0.2, 0.6, 0.35, 1);

/**
 * Pair each glyph of `to` with a glyph of `from` that can travel to it.
 *
 * Greedy nearest-unused match on the character itself. It is not the optimal
 * assignment and does not need to be — what the eye reads is *continuity*, that
 * some letters persisted rather than the whole line being replaced, and a
 * nearest match delivers that while an optimal one costs a matrix and looks the
 * same. Unmatched targets fade up in place; unmatched sources fade out in place.
 */
function pairGlyphs(from: string, to: string): (number | null)[] {
  const used = new Set<number>();
  return [...to].map((ch, ti) => {
    let best: number | null = null;
    let bestDist = Infinity;
    for (let fi = 0; fi < from.length; fi += 1) {
      if (used.has(fi) || from[fi] !== ch) continue;
      const dist = Math.abs(fi - ti);
      if (dist < bestDist) {
        bestDist = dist;
        best = fi;
      }
    }
    if (best !== null) used.add(best);
    return best;
  });
}

/** Per-glyph x offsets of a string, measured in the real face at the real size. */
function useGlyphOffsets(strings: string[], fontSize: number, face: string) {
  const ref = useRef<HTMLDivElement>(null);
  const [offsets, setOffsets] = useState<number[][] | null>(null);
  // Every frame of a render is a fresh mount, so a plain effect + state lets the
  // frame be captured *before* the measurement has re-rendered — the glyphs are
  // then placed with no offsets at all and the frame comes out blank or short.
  // `delayRender` holds the capture until the second render has happened.
  const [handle] = useState(() => delayRender("type-morph: measuring glyphs"));

  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    // `offsetLeft` is layout px and unaffected by transforms — which is exactly
    // why it is the right tool for measuring a line that is about to be
    // transformed, which is exactly why it is the right tool for measuring a
    // line that is about to be transformed.
    setOffsets(
      [...root.children].map((line) =>
        [...(line as HTMLElement).children].map(
          (g) => (g as HTMLElement).offsetLeft,
        ),
      ),
    );
  }, []);

  // Only once the measured offsets are actually in the tree.
  useLayoutEffect(() => {
    if (offsets) continueRender(handle);
  }, [offsets, handle]);

  const probe = (
    <div
      ref={ref}
      aria-hidden
      style={{
        position: "absolute",
        visibility: "hidden",
        pointerEvents: "none",
        whiteSpace: "pre",
        fontFamily: face,
        fontSize,
        letterSpacing: "-0.035em",
        ...CRISP,
      }}
    >
      {strings.map((s) => (
        <div key={s} style={{ whiteSpace: "pre" }}>
          {[...s].map((ch, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: glyph position is the identity here
            <span key={i} style={{ display: "inline-block" }}>
              {ch === " " ? " " : ch}
            </span>
          ))}
        </div>
      ))}
    </div>
  );

  return { probe, offsets };
}

/**
 * A headline that types itself, sheds its lead, morphs letter by letter, and
 * ends under a colour flood.
 *
 * Four mechanics on one timeline, each measured off a reference frame by frame
 * (see `timeline.ts` for the signals and the numbers they produced):
 *
 * 1. **Typing.** The line is centre-anchored, so it grows in both directions
 *    rather than running to the right. Freshly landed glyphs arrive in the
 *    accent colour and cool to ink over four frames, which is what gives the
 *    typing a moving warm edge instead of a hard cursor.
 * 2. **The cut.** The lead is removed in a single frame, not animated out. What
 *    *is* animated is the slide back to centre that follows it.
 * 3. **The morph.** Glyphs shared between the two phrases travel from where they
 *    were to where they belong; the rest cross-fade in place.
 * 4. **The flood.** Two flat colours, four frames each.
 *
 * Every glyph position is measured in the real face at the real size behind a
 * hidden probe, because a morph built on estimated advance widths lands each
 * letter a pixel or two off and reads as a wobble.
 */
export function TypeMorph({
  lead = "Not just ",
  emphasis = "communicator.",
  morphTo = "something more.",
  finally_ = "more.",
  wordOnFlood = false,
  background,
  ink,
  reveal,
  flood = false,
  size = 0.1256,
  theme,
  mode,
  fontFamily,
}: TypeMorphProps) {
  const frame = useCurrentFrame();
  const { height, width } = useVideoConfig();
  const t = useSnapCnTheme(theme, mode);
  const face = resolveFont(fontFamily ?? t.fontFamily) ?? SANS;
  const paper = background ?? t.background;
  const type = ink ?? t.foreground;
  const fontSize = height * size;

  const typed = lead + emphasis;
  const { probe, offsets } = useGlyphOffsets(
    [typed, emphasis, morphTo, finally_],
    fontSize,
    face,
  );

  // ── the timeline ──────────────────────────────────────────────────────────
  //
  // Absolute frame numbers, measured, not derived from each other. Deriving them
  // meant one wrong constant early shifted everything after it.

  const floodAt = CUT2_AT + 1;
  const floodBAt = floodAt + FLOOD_STAGE_FRAMES;

  const phase =
    flood && frame >= floodAt
      ? "flood"
      : frame >= CUT2_AT
        ? "final"
        : frame >= MORPH_FROM
          ? "morph"
          : frame >= CUT_AT
            ? "slide"
            : "type";

  const floodColor =
    flood && frame >= floodAt
      ? frame >= floodBAt
        ? flood[1]
        : flood[0]
      : null;

  const centre = width / 2;

  /**
   * The line's horizontal offset — ONE continuous function of frame.
   *
   * The reference does not cut and then move; it moves continuously and the cut
   * only changes what is drawn. A single 16-frame cubic-bezier fits all 17
   * frames of the re-centring, straight through the cut, to 0.067px. Modelling
   * it as "drift, cut, slide" fits the same curve twice and puts a seam where
   * the reference has none.
   *
   * The travel is not a fixed distance — it is however far off-centre the
   * emphasis happens to sit inside the typed line, which the measured probe
   * already knows. On the reference that works out to 184.4px right of centre on
   * a 1400px frame; on any other phrase it is whatever that phrase needs.
   */
  const slideProgress = interpolate(frame, [SLIDE_FROM, SLIDE_TO], [0, 1], {
    easing: Easing.bezier(...SLIDE_BEZIER),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  /** The exit: geometric per-frame velocity. Persists past the cut it precedes. */
  //
  // It stops at the cut. The reference carries the drifted position into what
  // the cut leaves behind, but the final phrase here is centred by choice, and a
  // drift still applied to it would drag a centred phrase off to the left — 300px
  // by the last frame.
  const exitDrift =
    frame <= EXIT_FROM || frame >= CUT2_AT
      ? 0
      : (-EXIT_COEFF * (EXIT_RATIO ** (frame - EXIT_FROM) - 1) * width) / 1400;

  /** One glyph, absolutely placed, so nothing reflows as the line changes. */
  const glyph = (
    key: string,
    ch: string,
    x: number,
    lineWidth: number,
    style: CSSProperties,
  ) => (
    <span
      key={key}
      style={{
        position: "absolute",
        left: centre - lineWidth / 2 + x,
        top: 0,
        whiteSpace: "pre",
        ...style,
      }}
    >
      {ch === " " ? " " : ch}
    </span>
  );

  let content: React.ReactNode = null;

  if (offsets) {
    const [typedX, emphX, morphX, finalX] = offsets;
    const widthOf = (xs: number[], str: string) =>
      (xs[str.length - 1] ?? 0) + fontSize * 0.34;

    const wTyped = widthOf(typedX, typed);
    const wEmph = widthOf(emphX, emphasis);
    const wMorph = widthOf(morphX, morphTo);

    // Where the emphasis sits inside the typed line. The slide carries the whole
    // line, so both the typed phase and the post-cut phase read the same offset.
    const emphInTyped = typedX[lead.length] - wTyped / 2 + wEmph / 2;

    if (phase === "type") {
      // `text-reveal` owns these frames entirely — see the render below.
      content = null;
    } else if (phase === "slide") {
      // From the cut to the end of the slide, this component draws the line —
      // `text-reveal` has already delivered it, centred, and the emphasis now
      // slides on the measured bezier.
      const w = widthOf(emphX, emphasis);
      const dx = -emphInTyped * (1 - slideProgress);
      content = [...emphasis].map((ch, i) =>
        glyph(`e${i}`, ch, emphX[i] + dx, w, {
          color: type,
          fontWeight: 700,
        }),
      );
    } else if (phase === "morph") {
      const p = interpolate(frame, [MORPH_FROM, MORPH_TO], [0, 1], {
        easing: EASE,
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      });
      const w = interpolate(p, [0, 1], [wEmph, wMorph]);
      const pairs = pairGlyphs(emphasis, morphTo);
      const matched = new Set(pairs.filter((x): x is number => x !== null));
      content = [
        ...[...emphasis].map((ch, i) =>
          matched.has(i)
            ? null
            : glyph(`x${i}`, ch, emphX[i] + (wEmph - w) / 2, w, {
                color: type,
                fontWeight: 700,
                opacity: interpolate(p, [0, 0.45], [1, 0], {
                  extrapolateRight: "clamp",
                }),
              }),
        ),
        ...[...morphTo].map((ch, i) => {
          const src = pairs[i];
          const to = morphX[i] + (wMorph - w) / 2;
          if (src === null) {
            return glyph(`n${i}`, ch, to, w, {
              color: type,
              fontWeight: 700,
              opacity: interpolate(p, [0.55, 1], [0, 1], {
                extrapolateLeft: "clamp",
                extrapolateRight: "clamp",
              }),
            });
          }
          const fromX = emphX[src] + (wEmph - w) / 2;
          return glyph(`m${i}`, ch, interpolate(p, [0, 1], [fromX, to]), w, {
            color: type,
            fontWeight: 700,
          });
        }),
      ].filter(Boolean);
    } else {
      // The final phrase, CENTRED — it does not inherit the drifted position.
      const w = widthOf(finalX, finally_);
      const hidden = phase === "flood" && !wordOnFlood;
      content = hidden
        ? []
        : [...finally_].map((ch, i) =>
            glyph(`f${i}`, ch, finalX[i], w, {
              fontWeight: 700,
              color: floodColor
                ? mixOklch(floodColor, t.background, 0.92)
                : type,
              opacity: 1,
            }),
          );
    }
  }

  return (
    <AbsoluteFill
      style={{
        background: floodColor ?? paper,
        fontFamily: face,
        ...CRISP,
      }}
    >
      {probe}
      {frame < CUT_AT ? (
        <TextReveal
          text={typed}
          fontSize={fontSize}
          color={type}
          theme={theme}
          mode={mode}
          {...reveal}
        />
      ) : null}
      <div
        style={{
          position: "absolute",
          top: "50%",
          left: 0,
          right: 0,
          height: 0,
          fontSize,
          lineHeight: 1,
          letterSpacing: "-0.035em",
          transform: `translate(${exitDrift.toFixed(2)}px, ${-fontSize * 0.36}px)`,
          ...promoted,
        }}
      >
        {content}
      </div>
    </AbsoluteFill>
  );
}

export default TypeMorph;
