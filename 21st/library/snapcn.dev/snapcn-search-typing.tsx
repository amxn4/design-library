import { loadFont, loadFont as loadOutfit } from "@remotion/google-fonts/Outfit"
import { createContext, createElement, useContext, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type CSSProperties as CSSPropertiesIndex, type ReactElement, type ReactNode } from "react"
import { Easing, continueRender, delayRender, getRemotionEnvironment, interpolate, random, useCurrentFrame, useCurrentFrame as useCurrentFrameIndex, useCurrentFrame as useCurrentFrameTimeline, useVideoConfig, useVideoConfig as useVideoConfigIndex, useVideoConfig as useVideoConfigTimeline } from "remotion"
import { cva } from "class-variance-authority"
import { cn } from "@/lib/utils"
import { clampChroma, converter, formatRgb, interpolate as interpolateColor, parse, type Oklch, type Rgb } from "culori"
import { loadFont as loadGeist } from "@remotion/google-fonts/Geist"
import { loadFont as loadInstrumentSerif } from "@remotion/google-fonts/InstrumentSerif"
import { loadFont as loadInter } from "@remotion/google-fonts/Inter"
import { loadFont as loadMontserrat } from "@remotion/google-fonts/Montserrat"
import { loadFont as loadSpaceGrotesk } from "@remotion/google-fonts/SpaceGrotesk"

// ---- inlined from components/snap-cn/caret/index.tsx ----
// UI Caret · snapcn — https://snapcn.dev/docs/components
"use client";

export interface CaretProps {
  color?: string;
  width?: number;
  height?: number;
  radius?: number;
  opacity?: number;
  blink?: boolean;
  blinkPerSecond?: number;
  speed?: number;
  marginLeft?: number;
  className?: string;
  style?: CSSPropertiesIndex;
}

export function caretBlinkOpacity(
  frame: number,
  opts: { fps: number; blinkPerSecond: number; speed: number },
): number {
  const cycles = opts.blinkPerSecond <= 0 ? 1 : opts.blinkPerSecond;
  const halfPeriod = opts.fps / cycles / 2;
  if (halfPeriod <= 0) return 1;
  return Math.floor((frame * opts.speed) / halfPeriod) % 2 === 0 ? 1 : 0;
}

export function Caret({
  color = "currentColor",
  width = 2,
  height = 18,
  radius = 1,
  opacity,
  blink = false,
  blinkPerSecond = 1,
  speed = 1,
  marginLeft = 0,
  className,
  style,
}: CaretProps) {
  const frame = useCurrentFrameIndex();
  const { fps } = useVideoConfigIndex();

  const resolvedOpacity =
    opacity !== undefined
      ? opacity
      : blink
        ? caretBlinkOpacity(frame, { fps, blinkPerSecond, speed })
        : 1;

  return (
    <span
      className={className}
      style={{
        display: "inline-block",
        flexShrink: 0,
        width,
        height,
        borderRadius: radius,
        background: color,
        opacity: resolvedOpacity,
        marginLeft,
        ...style,
      }}
    />
  );
}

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
  Inter: loadInter("normal", {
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

export function clamp01Timeline(t: number): number {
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
  const progress = dur > 0 ? clamp01Timeline((effectiveFrame - to.at) / dur) : 1;
  return { from: from ? from.state : defaultState, to: to.state, progress };
}

// ---- inlined from lib/snap-cn-ui/index.ts ----
// snapcn UI Core · snapcn — https://snapcn.dev/docs/components

// ---- inlined from components/snap-cn/input/index.tsx ----
// UI Input · snapcn — https://snapcn.dev/docs/components
"use client";

export type InputState =
  | "idle"
  | "hover"
  | "active"
  | "typing"
  | "blur"
  | "invalid";

type InputSize = "sm" | "default" | "lg";

export interface InputProps {
  state?: InputState;
  style?: InputStyle;
  placeholder?: string;
  value?: string;
  size?: InputSize;
  theme?: Partial<SnapCnTheme>;
  primary?: string;
  fullWidth?: boolean;
  className?: string;
}

/**
 * The control, as classes.
 *
 * This is a shadcn field that happens to be driven by a frame clock, so it is
 * built the way shadcn builds one: `cva` for the size scale, `cn` for merging,
 * `data-slot` for targeting. What stays in `style` is *only* what is tweened —
 * see the note on the render below.
 */
const inputVariants = cva(
  "relative flex items-center border border-solid tracking-[-0.01em]",
  {
    variants: {
      size: {
        sm: "h-9 px-3 text-[13px]",
        default: "h-10 px-3.5 text-[15px]",
        lg: "h-12 px-4 text-[17px]",
      },
      fullWidth: { true: "w-full", false: "w-80" },
    },
    defaultVariants: { size: "default", fullWidth: false },
  },
);

/** The placeholder overlays the value, so it needs the field's own inset. */
const placeholderVariants = cva(
  "pointer-events-none absolute whitespace-nowrap",
  {
    variants: { size: { sm: "left-3", default: "left-3.5", lg: "left-4" } },
    defaultVariants: { size: "default" },
  },
);

/** `Caret` takes a pixel height, not a class — so this one number stays a number. */
const CARET_HEIGHT: Record<InputSize, number> = { sm: 14, default: 17, lg: 19 };

export interface InputStyle {
  borderColor: string;
  ringColor: string;
  ringWidth: number;
  background: string;
  caretOpacity: number;
  valueReveal: number;
  placeholderOpacity: number;
}

export interface InputStyleContext {
  idleBorder: string;
  hoverBorder: string;
  activeBorder: string;
  invalidBorder: string;
  ring: string;
  invalidRing: string;
  background: string;
  hoverBackground: string;
  foreground: string;
  mutedForeground: string;
}

export function inputStyleContext(theme: SnapCnTheme): InputStyleContext {
  return {
    idleBorder: theme.input,
    hoverBorder: mixOklch(theme.input, theme.foreground, 0.18),
    activeBorder: theme.ring,
    invalidBorder: theme.destructive,
    ring: mixOklch(theme.background, theme.ring, 0.5),
    invalidRing: mixOklch(theme.background, theme.destructive, 0.4),
    background: theme.background,
    hoverBackground: mixOklch(theme.background, theme.muted, 0.4),
    foreground: theme.foreground,
    mutedForeground: theme.mutedForeground,
  };
}

export function inputStyle(
  state: InputState,
  ctx: InputStyleContext,
): InputStyle {
  switch (state) {
    case "hover":
      return {
        borderColor: ctx.hoverBorder,
        ringColor: ctx.ring,
        ringWidth: 0,
        background: ctx.hoverBackground,
        caretOpacity: 0,
        valueReveal: 0,
        placeholderOpacity: 1,
      };
    case "active":
      return {
        borderColor: ctx.activeBorder,
        ringColor: ctx.ring,
        ringWidth: 3,
        background: ctx.background,
        caretOpacity: 1,
        valueReveal: 0,
        placeholderOpacity: 1,
      };
    case "typing":
      return {
        borderColor: ctx.activeBorder,
        ringColor: ctx.ring,
        ringWidth: 3,
        background: ctx.background,
        caretOpacity: 1,
        valueReveal: 1,
        placeholderOpacity: 0,
      };
    case "blur":
      return {
        borderColor: ctx.idleBorder,
        ringColor: ctx.ring,
        ringWidth: 0,
        background: ctx.background,
        caretOpacity: 0,
        valueReveal: 1,
        placeholderOpacity: 0,
      };
    case "invalid":
      return {
        borderColor: ctx.invalidBorder,
        ringColor: ctx.invalidRing,
        ringWidth: 3,
        background: ctx.background,
        caretOpacity: 0,
        valueReveal: 1,
        placeholderOpacity: 0,
      };
    default:
      return {
        borderColor: ctx.idleBorder,
        ringColor: ctx.ring,
        ringWidth: 0,
        background: ctx.background,
        caretOpacity: 0,
        valueReveal: 0,
        placeholderOpacity: 1,
      };
  }
}

export function Input({
  state = "idle",
  style,
  placeholder = "you@example.com",
  value = "remotion@snapcn.dev",
  size = "default",
  theme: themeOverride,
  primary,
  fullWidth = false,
  className,
}: InputProps) {
  const theme = useSnapCnTheme({
    ...themeOverride,
    ...(primary ? { primary } : {}),
  });

  const ctx = inputStyleContext(theme);
  const v = style ?? inputStyle(state, ctx);
  const revealed = revealedText(
    value,
    Math.round(value.length * v.valueReveal),
  );

  return (
    // No font-family. A shadcn Input does not set one — it inherits, and the
    // hard-coded `var(--font-geist-sans)` that used to be here resolved on the
    // site and to nothing in a render, which is the bug this tier existed to
    // avoid.
    <div className="absolute inset-0 flex items-center justify-center">
      <div
        data-slot="input"
        data-state={state}
        className={cn(inputVariants({ size, fullWidth }), className)}
        // Everything left in `style` is a value being *tweened between shadcn
        // states* by `use-input-transition` — `mixOklch(idleBorder → ring)`, a
        // ring growing 0→3px. A class is a binary state; this component's whole
        // job is the 300ms in between, so these cannot be classes and are not a
        // compromise. `borderRadius` follows the theme token.
        style={{
          background: v.background,
          borderColor: v.borderColor,
          borderRadius: theme.radius,
          boxShadow: `0 0 0 ${v.ringWidth}px ${v.ringColor}`,
        }}
      >
        <span
          data-slot="input-placeholder"
          className={placeholderVariants({ size })}
          style={{
            color: ctx.mutedForeground,
            opacity: v.valueReveal > 0 ? 0 : v.placeholderOpacity,
          }}
        >
          {placeholder}
        </span>

        <div className="flex min-w-0 items-center">
          <span className="whitespace-nowrap" style={{ color: ctx.foreground }}>
            {revealed}
          </span>
          <Caret
            color={ctx.foreground}
            height={CARET_HEIGHT[size]}
            radius={1}
            opacity={v.caretOpacity}
            marginLeft={revealed.length > 0 ? 4 : 0}
          />
        </div>
      </div>
    </div>
  );
}

// Search Typing · snapcn — https://snapcn.dev/docs/ai-input/search-typing
"use client";

// Outfit Light. Identified by measuring the reference's letterforms against a
// field of candidates: its stem/cap ratio is 0.121, and Outfit 300 is the only
// geometric face that hits that exactly (stem 12px at a 99px cap, like for like).
// Loaded through @remotion/google-fonts rather than a CSS variable so the Player,
// the rendered mp4 and a user's own project all get the same face.
const { fontFamily: OUTFIT } = loadFont("normal", {
  weights: ["300", "400"],
  subsets: ["latin"],
});

/**
 * `shadcn` — the field is a shadcn Input: a card surface, a hairline border, and a
 * shadow you have to look for. Correct on a light page, and the default.
 * `glass`  — the field the reference uses: a grey crown falling to white, lit from
 * below. It is measured, and it only works on a DARK backdrop; on a light one the
 * crown reads as dirt and the shadow as a smear.
 */
export type SearchTypingSurface = "shadcn" | "glass";
export type SearchTypingIcon = "search" | "sparkle" | "none";

export interface SearchTypingProps {
  /** The sentence typed into the field, one character at a time. */
  text: string;
  /** Typing speed. 14 is what the reference does. */
  charsPerSecond?: number;
  /**
   * Keystroke-interval variance, 0–1. 0 is a metronome. Deterministic — every
   * interval is drawn from `seed`, never from a clock.
   */
  humanize?: number;
  /** Beat after a space, as a multiple of the base keystroke interval. */
  wordPause?: number;
  /** Beat after `.,!?;:`, as a multiple of the base keystroke interval. */
  punctuationPause?: number;
  /** Seconds the field holds, parked and blinking, before the first keystroke. */
  startDelay?: number;
  /** Seconds the field takes to come forward once typing starts. */
  dollyDuration?: number;
  /** Seconds the field takes to slide from its left half to its right half. */
  panDuration?: number;
  /** Seconds the finished sentence holds at the front before the field goes back. */
  holdAfter?: number;
  /**
   * Seconds the field takes to travel back. It goes back *further* than it
   * started — far enough that the whole field lands in frame, which is the only
   * moment you see it and the finished sentence at once. 0 parks it at the front.
   */
  recedeDuration?: number;
  /**
   * How much bigger the field gets as it comes forward. 1.25 is what the
   * reference measures. `frontVisible × dolly` is how much of the field is in
   * frame at rest — 0.56 × 1.25 = 0.70, roughly the two thirds you see there.
   */
  dolly?: number;
  /**
   * The field's height on screen, as a fraction of the frame's. This is the knob
   * that makes the field look long and slim rather than chunky: it sets the
   * height directly, and the text — which is a fixed ratio of it — comes with it.
   */
  fieldHeight?: number;
  /**
   * How much of the field is in frame once it has come forward. The field is
   * padded out to whatever length that needs, so this and `fieldHeight` are
   * independent — which they are not if the field is only as long as its
   * sentence. (A real search field is longer than what you type into it.)
   */
  frontVisible?: number;
  /** Margin, in px, between the field's visible cap and the edge of the frame. */
  edgeInset?: number;
  /** Blinks per second. 1 is the ~500ms-on/500ms-off of a real text field. */
  caretBlinksPerSecond?: number;
  caret?: boolean;
  surface?: SearchTypingSurface;
  /** Design-system token overrides, same shape every snap-cn-ui component takes. */
  theme?: Partial<SnapCnTheme>;
  mode?: "light" | "dark";
  icon?: SearchTypingIcon;
  fontFamily?: string;
  fontWeight?: number;
  /** Seeds `humanize`. Same seed, same performance, forever. */
  seed?: string;
  /** Global playback multiplier applied to the whole sequence. */
  speed?: number;
  className?: string;
}

/**
 * Every proportion below was measured off the reference frames, as a ratio of the
 * field's height (373px there). They are ratios and not pixels so the whole
 * component scales as one piece.
 *
 *   radius 103/373 = 0.276  — NOT a pill. A pill would be 0.500.
 *   cap height 99/373, and cap ≈ 0.70em, so fontSize/height = 0.379
 *   left cap → text start = 382/373
 *   left cap → icon = 133/373;  icon box 141/373;  icon stroke 12/373
 *   caret 9×162 /373
 */
const R = {
  radius: 0.276,
  fontSize: 0.379,
  /**
   * Left cap → the first glyph's INK. The text box has to start a touch earlier
   * than that, because the "W" carries a side bearing: measured on the render,
   * that bearing is 0.021 × the field's height.
   */
  textInk: 1.024,
  sideBearing: 0.021,
  iconInset: 0.357,
  iconSize: 0.378,
  /**
   * The reference measures 0.62 here — but the reference's field is never seen
   * whole, so nobody ever sees its right padding next to its left. This one IS
   * seen whole at the end, and 0.62 against a 0.357 left inset does not read as
   * padding, it reads as a word missing off the end of the sentence. Balanced
   * against the left instead.
   */
  rightPad: 0.4,
  caretWidth: 0.024,
  caretHeight: 0.434,
  /**
   * Outfit sits its baseline 0.017 × height lower than the reference does once the
   * line box is centred in the field. The line box's height cannot fix that — a
   * centred line box puts the baseline at `H/2 − content/2 + ascent`, which is a
   * property of the face, not of the leading — so the text is nudged instead.
   */
  baselineNudge: 0.017,
} as const;

/**
 * The field's height in layout px. Purely a unit — every other measurement is a
 * ratio of it, and the camera rescales the whole thing to whatever `fieldHeight`
 * asks for. Nothing on screen changes if you change it.
 */
const LAYOUT_UNIT = 240;

/** Where the text box starts, so that its first glyph's ink lands on the mark. */
const R_TEXT_LEFT = R.textInk - R.sideBearing;
/** Left cap → text, minus the icon and its inset, is the gap after the icon. */
const R_GAP = R_TEXT_LEFT - R.iconInset - R.iconSize;

const PUNCTUATION = /[.,!?;:]/;

/** The push runs while the sentence is being typed, so it must not crawl at the end. */
const DOLLY_EASING = Easing.inOut(Easing.sin);
/** The page across is a deliberate move: it leaves and arrives. */
const PAN_EASING = Easing.inOut(Easing.cubic);
const BACK_EASING = Easing.inOut(Easing.cubic);

function clamp01(t: number): number {
  return Math.max(0, Math.min(1, t));
}

function smoothstep(t: number): number {
  const x = clamp01(t);
  return x * x * (3 - 2 * x);
}

export interface TypingScheduleOptions {
  fps: number;
  charsPerSecond: number;
  humanize: number;
  wordPause: number;
  punctuationPause: number;
  seed: string;
}

/**
 * The frame each prefix length lands on: `schedule[n]` is the frame at which the
 * field shows exactly `n` characters. Strictly monotonic by construction, which
 * is what {@link typedCount} relies on and why a scrub can never un-type a letter.
 */
export function buildTypingSchedule(
  text: string,
  opts: TypingScheduleOptions,
): number[] {
  const { fps, charsPerSecond, humanize, wordPause, punctuationPause, seed } =
    opts;
  const base = fps / Math.max(0.1, charsPerSecond);
  const jitter = clamp01(humanize);

  const schedule: number[] = [0];
  let acc = 0;

  for (let i = 0; i < text.length; i++) {
    // The rest belongs to the gap *before* this character — a typist pauses after
    // finishing a word, not before typing the space itself.
    const prev = i > 0 ? text[i - 1] : "";
    let interval = base;
    if (prev === " ") {
      interval *= wordPause;
    } else if (prev !== "" && PUNCTUATION.test(prev)) {
      interval *= punctuationPause;
    }
    if (jitter > 0) {
      const r = random(`${seed}-key-${i}`) * 2 - 1;
      interval *= 1 + r * 0.35 * jitter;
    }
    acc += Math.max(0.001, interval);
    schedule.push(acc);
  }

  return schedule;
}

/** Characters visible at `localFrame`, given a monotonic {@link buildTypingSchedule}. */
export function typedCount(localFrame: number, schedule: number[]): number {
  if (localFrame <= 0 || schedule.length <= 1) return 0;
  let n = 0;
  while (n + 1 < schedule.length && schedule[n + 1] <= localFrame) n++;
  return n;
}

/**
 * The character that starts the page across. Null when the sentence fits in the
 * first half and the field never has to move.
 *
 * `triggerX` is deliberately NOT the frame's edge. The pan eases in, so for its
 * first few frames the field has barely moved while the typing carries the caret
 * on rightwards — fire the pan *at* the edge and the caret spills over it before
 * the field catches up. {@link PAN_TRIGGER} keeps a couple of characters' worth of
 * lead in hand.
 */
export function pageTriggerIndex(
  advances: number[],
  textLeft: number,
  scale: number,
  triggerX: number,
): number | null {
  for (let n = 1; n < advances.length; n++) {
    if ((textLeft + advances[n]) * scale > triggerX) return n;
  }
  return null;
}

/** Fraction of the page at which the caret hands the shot over to the pan. */
const PAN_TRIGGER = 0.88;

export interface CameraMarks {
  typingStart: number;
  dollyEnd: number;
  panStart: number | null;
  panEnd: number;
  holdEnd: number;
  recedeEnd: number;
}

/**
 * 0 = parked back, 1 = fully forward. Rises across the dolly and then holds — it
 * does NOT come back down. The retreat is a separate move to a separate depth.
 */
export function cameraPush(frame: number, m: CameraMarks): number {
  if (m.dollyEnd <= m.typingStart) return frame >= m.typingStart ? 1 : 0;
  return interpolate(frame, [m.typingStart, m.dollyEnd], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: DOLLY_EASING,
  });
}

/**
 * 0 = still at the front, 1 = fully retreated.
 *
 * The field does not go back to where it started. It goes back **further** — far
 * enough that the whole of it lands in frame, which is the only moment in the clip
 * you ever see the complete field and the complete sentence at once. That is the
 * payoff, so it gets its own depth rather than reusing the resting one.
 */
export function cameraRetreat(frame: number, m: CameraMarks): number {
  if (m.recedeEnd <= m.holdEnd) return 0;
  return interpolate(frame, [m.holdEnd, m.recedeEnd], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: BACK_EASING,
  });
}

/** 0 = the field's left half is in frame, 1 = its right half is. */
export function cameraPan(frame: number, m: CameraMarks): number {
  if (m.panStart === null || m.panEnd <= m.panStart) return 0;
  return interpolate(frame, [m.panStart, m.panEnd], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: PAN_EASING,
  });
}

export interface CaretBlinkOptions {
  fps: number;
  blinksPerSecond: number;
  softness?: number;
}

/**
 * A real caret is a hard square wave. At 60fps a hard edge reads as a strobe, so
 * only the edges are eased — it still spends most of the cycle fully on and fully
 * off, it just doesn't snap between them.
 */
export function caretOpacity(frame: number, opts: CaretBlinkOptions): number {
  const { fps, blinksPerSecond } = opts;
  if (blinksPerSecond <= 0 || fps <= 0) return 1;

  const period = fps / blinksPerSecond;
  if (period <= 0) return 1;

  const t = (((frame % period) + period) % period) / period;
  const edge = Math.min(0.25, Math.max(0, opts.softness ?? 0.12));
  if (edge === 0) return t < 0.5 ? 1 : 0;

  if (t < 0.5 - edge) return 1;
  if (t < 0.5) return 1 - smoothstep((t - (0.5 - edge)) / edge);
  if (t < 1 - edge) return 0;
  return smoothstep((t - (1 - edge)) / edge);
}

/**
 * The magnifier's INK fills the viewBox exactly — circle at (9, 9) r=7.98 with a
 * 2.03 stroke reaches x=0, and the round-capped handle reaches x=24. That matters:
 * `iconSize` is the reference's measured ink extent (0.378 × the field's height),
 * so if the glyph sat inside its box with air around it, it would come out
 * noticeably smaller than the reference's. It did, the first time.
 */
function SearchGlyph({ size, color }: { size: number; color: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      style={{ display: "block", flexShrink: 0, overflow: "visible" }}
    >
      <circle cx="9" cy="9" r="7.98" stroke={color} strokeWidth={2.03} />
      <path
        d="M14.65 14.65 L22.98 22.98"
        stroke={color}
        strokeWidth={2.03}
        strokeLinecap="round"
      />
    </svg>
  );
}

function SparkleGlyph({ size, color }: { size: number; color: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      style={{ display: "block", flexShrink: 0, overflow: "visible" }}
    >
      <path
        d="M12 2.6 L13.9 9.1 L20.4 11 L13.9 12.9 L12 19.4 L10.1 12.9 L3.6 11 L10.1 9.1 Z"
        fill={color}
      />
      <path
        d="M18.9 16.4 L19.7 19.1 L22.4 19.9 L19.7 20.7 L18.9 23.4 L18.1 20.7 L15.4 19.9 L18.1 19.1 Z"
        fill={color}
        opacity={0.55}
      />
    </svg>
  );
}

interface Metrics {
  /** Cumulative advance of each character prefix, in layout px. */
  advances: number[];
  /** Y of the text baseline, in layout px from the top of the field. */
  baselineY: number;
  /** The field's full width in layout px — it is sized by its own content. */
  fieldWidth: number;
}

/**
 * A search field that is wider than the shot, on a dolly.
 *
 * Two thirds of it are in frame to begin with, parked back. On the first keystroke
 * it comes forward, and now only its left half fits. The sentence types across that
 * half; when the caret runs out of frame the field slides, and its right half comes
 * in. The sentence finishes there, and the field goes back.
 *
 * The two things that make scaled type look cheap are both handled:
 *
 *  1. **The scale pivots on the text baseline.** A browser gives glyph origins no
 *     vertical sub-pixel precision — it rounds them to a whole device pixel — so a
 *     scale that *moves* the baseline makes the type climb the pixel grid in whole
 *     pixel jumps. Pivot on it and its device Y never changes. Measured, not
 *     guessed from a line-height.
 *  2. **`text-rendering: geometricPrecision`.** Hinting bends each glyph so its
 *     stems land on whole pixels; under a sliding scale they re-snap every frame
 *     and the letterforms boil.
 *
 * The sentence itself is laid out once, in full, and revealed by clipping to a
 * measured character boundary — never re-sliced, so a settled glyph cannot re-kern
 * as the next one lands.
 */
export function SearchTyping({
  text,
  charsPerSecond = 14,
  humanize = 0.35,
  wordPause = 1.55,
  punctuationPause = 2.2,
  startDelay = 0.5,
  dollyDuration = 0.8,
  panDuration = 0.5,
  holdAfter = 0.9,
  recedeDuration = 1.2,
  dolly = 1.25,
  fieldHeight = 0.27,
  frontVisible = 0.56,
  edgeInset = 40,
  caretBlinksPerSecond = 1,
  caret = true,
  surface = "shadcn",
  theme,
  mode,
  icon = "search",
  fontFamily,
  fontWeight = 300,
  seed = "search-typing",
  speed = 1,
  className,
}: SearchTypingProps) {
  const frame = useCurrentFrame();
  const { fps, width: frameWidth, height: frameHeight } = useVideoConfig();
  const t = useSnapCnTheme(theme, mode);
  const face = resolveFont(fontFamily ?? t.fontFamily) ?? OUTFIT;
  // The very same context the shadcn <Input> paints itself from, so this field and
  // that one cannot drift apart.
  const ui = inputStyleContext(t);
  const resolvedFontFamily = face;

  const H = LAYOUT_UNIT;
  const fontSize = R.fontSize * H;
  const textLeft = R_TEXT_LEFT * H;
  const caretWidth = Math.max(1, R.caretWidth * H);
  const caretHeight = R.caretHeight * H;
  const iconSize = R.iconSize * H;
  const lineHeight = Math.round(fontSize * 1.4);

  const schedule = buildTypingSchedule(text, {
    fps,
    charsPerSecond,
    humanize,
    wordPause,
    punctuationPause,
    seed,
  });

  const clock = frame * speed;
  const typingStart = startDelay * fps;
  const typingEnd = typingStart + (schedule[schedule.length - 1] ?? 0);
  const count = typedCount(clock - typingStart, schedule);

  // ---- measurement -------------------------------------------------------
  const cameraRef = useRef<HTMLDivElement>(null);
  const fieldRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);
  const baselineRef = useRef<HTMLSpanElement>(null);
  const [metrics, setMetrics] = useState<Metrics | null>(null);
  const [handle] = useState(() =>
    delayRender("search-typing: measuring field, baseline and advances"),
  );

  useLayoutEffect(() => {
    const camEl = cameraRef.current;
    const fieldEl = fieldRef.current;
    const textEl = textRef.current;
    const baseEl = baselineRef.current;
    if (!camEl || !fieldEl || !textEl || !baseEl) return;
    let cancelled = false;

    const measure = () => {
      if (cancelled) return;

      // getBoundingClientRect reports *device* px, so it sees the camera's scale
      // and would hand back every advance multiplied by it. Switch the transform
      // off for the read; useLayoutEffect runs before paint, so it never shows.
      const previous = camEl.style.transform;
      camEl.style.transform = "none";

      const fieldRect = fieldEl.getBoundingClientRect();
      const baselineY = baseEl.getBoundingClientRect().top - fieldRect.top;
      const fieldWidth = fieldRect.width;

      const advances: number[] = [0];
      const node = textEl.firstChild;
      if (node) {
        // The run is `white-space: pre` and holds the *whole* sentence, so a range
        // ending on a space is never a trailing space — its advance is real. That
        // is why the caret sits after the space in "the most |".
        const range = document.createRange();
        for (let i = 1; i <= text.length; i++) {
          range.setStart(node, 0);
          range.setEnd(node, i);
          advances.push(range.getBoundingClientRect().width);
        }
      }

      camEl.style.transform = previous;
      setMetrics({ advances, baselineY, fieldWidth });
    };

    // Measuring against a fallback face measures the wrong face: the real one swaps
    // in a frame later and every advance — and the baseline — moves.
    if (typeof document !== "undefined" && document.fonts) {
      if (document.fonts.status === "loaded") measure();
      else void document.fonts.ready.then(measure);
    } else {
      measure();
    }

    return () => {
      cancelled = true;
    };
  }, [text]);

  useEffect(() => {
    if (metrics) continueRender(handle);
  }, [metrics, handle]);

  // ---- camera ------------------------------------------------------------
  const pageWidth = frameWidth - edgeInset * 2;

  // The scale is set by the height we want the field to READ at, not by its
  // length. Length is then whatever the framing needs — the field is padded out
  // to it. Doing this the other way round is what made the field chunky: a field
  // only as long as its sentence has a fixed aspect, so demanding that half of it
  // fill the frame forces its height.
  const frontScale = (fieldHeight * frameHeight) / H;
  const restScale = frontScale / Math.max(1.0001, dolly);

  // The field's natural length: icon + sentence + the reference's padding.
  const naturalWidth = metrics?.fieldWidth ?? frameWidth * 2;
  const framedWidth =
    pageWidth / Math.max(0.05, Math.min(1, frontVisible)) / frontScale;
  // Never shorter than its own content — a long sentence simply makes a long field.
  const fieldWidth = Math.max(naturalWidth, framedWidth);

  const advances = metrics?.advances ?? null;
  const triggerIndex = advances
    ? pageTriggerIndex(advances, textLeft, frontScale, pageWidth * PAN_TRIGGER)
    : null;

  const marks: CameraMarks = {
    typingStart,
    dollyEnd: typingStart + dollyDuration * fps,
    panStart:
      triggerIndex !== null ? typingStart + schedule[triggerIndex] : null,
    panEnd:
      triggerIndex !== null
        ? typingStart + schedule[triggerIndex] + panDuration * fps
        : 0,
    holdEnd: typingEnd + holdAfter * fps,
    recedeEnd: typingEnd + holdAfter * fps + recedeDuration * fps,
  };

  // The depth the field ends at: exactly wide enough that the whole of it fits the
  // page. `edgeInset` then leaves it an equal margin on both sides, so anchoring
  // the retreat on its right cap lands it centred without any special case.
  const endScale = pageWidth / Math.max(1, fieldWidth);

  const push = cameraPush(clock, marks);
  const back = cameraRetreat(clock, marks);
  const pan = cameraPan(clock, marks);

  // rest → front on the push, then front → end on the retreat.
  const forward = restScale + (frontScale - restScale) * push;
  const scale = forward + (endScale - forward) * back;

  // Left cap pinned to the frame's left edge, or right cap pinned to its right —
  // the pan crossfades between the two anchors. Because the right anchor is a
  // function of the *current* scale, the retreat pulls back around the right cap
  // instead of dragging it off screen.
  const leftAnchored = edgeInset;
  const rightAnchored = frameWidth - edgeInset - fieldWidth * scale;
  const originX = leftAnchored + (rightAnchored - leftAnchored) * pan;

  const contentWidth = advances ? advances[advances.length - 1] : 0;
  const caretX = advances ? advances[Math.min(count, advances.length - 1)] : 0;

  const blinkOpacity = caretOpacity(clock, {
    fps,
    blinksPerSecond: caretBlinksPerSecond,
  });

  const baselineY = metrics?.baselineY ?? H / 2;

  // NO drop shadow. shadcn defines a control with a hairline border, not with a
  // shadow doing the border's job — and a shadow big enough to be seen under a
  // field this size is a grey smear on a light page, which is what the first two
  // attempts here looked like. The border carries it, and the field is clean.
  // A hairline is specified for a ~40px control, where 1px is 2.5% of its height.
  // This field is five times that, so the same hairline all but disappears — the
  // border has to be stepped up, in weight AND in contrast, or the field has no
  // edge at all. Both still come from the design system: the width is a ratio of
  // the field's height, and the colour is the hairline walked toward the
  // foreground with the system's own `mixOklch`.
  const border = Math.max(1, 0.009 * H);
  const borderColor = mixOklch(ui.idleBorder, t.foreground, 0.28);
  const shadcnSurface = {
    background: t.card,
    border: `${border}px solid ${borderColor}`,
    boxShadow: "none",
  };
  // The reference's field, measured: a grey crown falling to white, lit from below.
  // It is lit for a DARK backdrop — on a light one the crown reads as an inner
  // shadow and the drop shadow as a smear. Opt in only over something dark.
  const glassSurface = {
    background:
      "linear-gradient(180deg, #C4C4C4 0%, #D6D6D6 15%, #E7E7E7 30%, #F3F3F3 40%, #FDFDFD 50%, #FDFDFD 100%)",
    border: "none",
    boxShadow: `0 ${0.045 * H}px ${0.12 * H}px rgba(9, 9, 12, 0.45)`,
  };
  const field = surface === "glass" ? glassSurface : shadcnSurface;
  const inkColor = surface === "glass" ? "#000000" : ui.foreground;
  const iconColor = surface === "glass" ? "#000000" : ui.mutedForeground;

  const textStyle: CSSProperties = {
    fontSize,
    fontWeight,
    fontFamily: resolvedFontFamily,
    lineHeight: `${lineHeight}px`,
    color: inkColor,
    whiteSpace: "pre",
    // A ligature is one glyph for two characters; clipping through one would paint
    // half an "fi".
    fontVariantLigatures: "none",
    fontKerning: "normal",
    // The type rides a moving scale, so hinting would re-snap every stem to the
    // pixel grid each frame and the letterforms would boil.
    textRendering: "geometricPrecision",
    display: "block",
  };

  // box-shadow takes no percentages, so the offsets are computed from the field's
  // height — the shadow then scales with the field instead of detaching from it.

  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <div
        ref={cameraRef}
        style={{
          position: "absolute",
          left: 0,
          top: (frameHeight - H) / 2,
          transform: `translateX(${originX}px) scale(${scale})`,
          // x=0 is the field's left cap, so translateX places it exactly. y is the
          // baseline, so the type cannot climb the pixel grid as the scale moves.
          transformOrigin: `0px ${baselineY}px`,
          ...(getRemotionEnvironment().isRendering
            ? null
            : { willChange: "transform" as const }),
        }}
      >
        <div
          ref={fieldRef}
          className={className}
          style={{
            display: "flex",
            alignItems: "center",
            // max-content until the content has been measured; then the field is
            // padded out to the length the framing wants.
            width: metrics ? fieldWidth : "max-content",
            height: H,
            paddingLeft: R.iconInset * H,
            paddingRight: R.rightPad * H,
            gap: R_GAP * H,
            borderRadius: R.radius * H,
            background: field.background,
            border: field.border,
            boxShadow: field.boxShadow,
            boxSizing: "border-box",
          }}
        >
          {icon === "search" ? (
            <SearchGlyph size={iconSize} color={iconColor} />
          ) : null}
          {icon === "sparkle" ? (
            <SparkleGlyph size={iconSize} color={iconColor} />
          ) : null}

          <div
            style={{
              position: "relative",
              height: lineHeight,
              flexShrink: 0,
              // Lifts the line onto the reference's baseline. The caret and the
              // measured baselineY ride along with it, so the pivot stays true.
              marginTop: -2 * R.baselineNudge * H,
            }}
          >
            <span
              ref={textRef}
              style={{
                ...textStyle,
                // Negative vertical insets so ascenders and descenders are never
                // clipped; only the right edge does any work.
                clipPath: `inset(-0.5em ${Math.max(0, contentWidth - caretX)}px -0.5em 0)`,
              }}
            >
              {text}
              <span
                ref={baselineRef}
                style={{ display: "inline-block", width: 0, height: 0 }}
              />
            </span>

            {caret ? (
              <Caret
                color={inkColor}
                width={caretWidth}
                height={caretHeight}
                radius={0}
                opacity={blinkOpacity}
                style={{
                  position: "absolute",
                  left: caretX,
                  top: (lineHeight - caretHeight) / 2,
                }}
              />
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}

export interface SearchTypingDurationOptions extends TypingScheduleOptions {
  startDelay: number;
  holdAfter: number;
  recedeDuration: number;
}

/**
 * Frames the whole clip needs: the lead-in, the typing, the hold at the front and
 * the retreat. The camera's dolly and pan both finish inside the typing, so they
 * never extend it.
 */
export function searchTypingDuration(
  text: string,
  opts: SearchTypingDurationOptions,
): number {
  const schedule = buildTypingSchedule(text, opts);
  const typing = schedule[schedule.length - 1] ?? 0;
  return Math.ceil(
    opts.startDelay * opts.fps +
      typing +
      opts.holdAfter * opts.fps +
      opts.recedeDuration * opts.fps,
  );
}

export default SearchTyping
