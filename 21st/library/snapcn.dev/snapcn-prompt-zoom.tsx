import { loadFont as loadInter, loadFont as loadSans } from "@remotion/google-fonts/Inter"
import { loadFont as loadSerif } from "@remotion/google-fonts/SourceSerif4"
import { AbsoluteFill, getRemotionEnvironment, useCurrentFrame, useCurrentFrame as useCurrentFrameIndex, useCurrentFrame as useCurrentFrameTimeline, useVideoConfig, useVideoConfig as useVideoConfigIndex, useVideoConfig as useVideoConfigTimeline } from "remotion"
import { cva } from "class-variance-authority"
import { cn } from "@/lib/utils"
import { createContext, createElement, useContext, type CSSProperties, type ReactElement, type ReactNode } from "react"
import { clampChroma, converter, formatRgb, interpolate, parse, type Oklch, type Rgb } from "culori"
import { loadFont as loadGeist } from "@remotion/google-fonts/Geist"
import { loadFont as loadInstrumentSerif } from "@remotion/google-fonts/InstrumentSerif"
import { loadFont as loadMontserrat } from "@remotion/google-fonts/Montserrat"
import { loadFont as loadOutfit } from "@remotion/google-fonts/Outfit"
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
  style?: CSSProperties;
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
    interpolate([hueless(a), hueless(b)], "oklch")(t),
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

// Prompt Zoom · snapcn — https://snapcn.dev/docs/ai-input/prompt-zoom
"use client";

// Loaded through @remotion/google-fonts, never a CSS variable — a Remotion
// bundle has none of the app's CSS, so a `var(--font-…)` gets you the right face
// in the Player and a fallback in the mp4 (design-system rule 4).
const { fontFamily: SERIF } = loadSerif("normal", {
  weights: ["400"],
  subsets: ["latin"],
});
const { fontFamily: SANS } = loadSans("normal", {
  weights: ["400", "500"],
  subsets: ["latin"],
});

export interface PromptZoomProps {
  /** The greeting above the field. */
  greeting?: string;
  /** Field placeholder, shown until the first character is typed. */
  placeholder?: string;
  /** The prompt that types itself once the cut has landed. */
  text?: string;
  /** Suggestion pills under the field. Empty by default — pass some to show
   *  them. They are static: the shot belongs to the typing and the cut. */
  chips?: string[];
  /** Model label in the field's footer, and the effort beside it. */
  model?: string;
  effort?: string;
  /** Seconds at which typing begins. */
  typeStart?: number;
  /** Seconds at which the view cuts. Not a transition — one frame. It lands
   *  *while the prompt is still being typed*, which is the whole gag. */
  cutAt?: number;
  /** Typing speed. 18 is what the reference measures. */
  charsPerSecond?: number;
  /** How far the cut pushes in. 2.547 is what the reference measures. */
  zoom?: number;
  /** Focal point of the cut, as a fraction of the frame. */
  focusX?: number;
  focusY?: number;
  /** The starburst mark. Defaults to `theme.primary`. */
  accentColor?: string;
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
  speed?: number;
}

// --- Pure helpers (unit-tested) -------------------------------------------

/** Characters revealed by effective frame `fc`, clamped to `total`. */
export function typedCount(
  fc: number,
  startF: number,
  perFrame: number,
  total: number,
): number {
  if (fc <= startF) return 0;
  if (perFrame <= 0) return total;
  return Math.min(total, Math.floor((fc - startF) * perFrame));
}

/**
 * The cut, as a hard boolean. There is no ramp and no easing on purpose.
 *
 * Measured on the reference: the wide view is intact on one frame and fully
 * pushed in on the very next (frames 39 → 40, 803ms → 824ms). Nothing in
 * between. Interpolating this — even over two or three frames — turns a cut into
 * a zoom, and the whole read of the shot is that it *snaps*.
 */
export function isZoomed(fc: number, cutF: number): boolean {
  return fc >= cutF;
}

/**
 * Caret visibility. Solid whenever a character is actively landing, blinking on
 * a 1.06s cycle when it is not — which is what a real text caret does, and what
 * stops the shot looking frozen while the prompt waits to start.
 */
export function caretOn(fc: number, fps: number, typing: boolean): boolean {
  if (typing) return true;
  const halfCycle = 0.53 * fps;
  return Math.floor(fc / halfCycle) % 2 === 0;
}

// --- Icons -----------------------------------------------------------------

function Glyph({
  d,
  size,
  color,
  fill,
}: {
  d: string;
  size: number;
  color: string;
  fill?: boolean;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill={fill ? color : "none"}
      stroke={fill ? "none" : color}
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ display: "block", flexShrink: 0 }}
    >
      <title>icon</title>
      <path d={d} />
    </svg>
  );
}

/** Paths for the default chip set, in order. */
const CHIP_ICONS = [
  "M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z", // pencil
  "M22 10 12 5 2 10l10 5 10-5ZM6 12v5c3 3 9 3 12 0v-5", // cap
  "m8 6-6 6 6 6M16 6l6 6-6 6", // code
  "M17 8h1a4 4 0 1 1 0 8h-1M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z", // cup
  "M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6 5.6 18.4", // spark
];

/**
 * The starburst that leads the greeting.
 *
 * Twelve rays with a solid hub, measured off the reference: they are roughly a
 * ninth of the mark's diameter and clearly separated, and their overlap at the
 * centre reads as a filled disc.
 *
 * Six bars, not twelve. A bar is centred on the origin so it draws a ray at both
 * ends — the first version stepped twelve bars by 15° and produced *twenty-four*
 * rays, which at a 19px mark is not a starburst, it is a dot.
 */
function Starburst({ size, color }: { size: number; color: string }) {
  const rays = Array.from({ length: 6 }, (_, i) => i * 30);
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      style={{ display: "block", flexShrink: 0 }}
    >
      <title>Assistant</title>
      {rays.map((a) => (
        <rect
          key={a}
          x={10.9}
          y={1.6}
          width={2.2}
          height={20.8}
          rx={1.1}
          fill={color}
          transform={`rotate(${a} 12 12)`}
        />
      ))}
      <circle cx={12} cy={12} r={3.6} fill={color} />
    </svg>
  );
}

// --- Main composition ------------------------------------------------------

/**
 * An assistant's field that types a prompt into itself and, partway through the
 * sentence, **cuts** — hard, in a single frame — into the caret and keeps going.
 *
 * ## The cut is the component
 *
 * Everything here was taken off a frame-by-frame read of the reference, and the
 * one number that matters most is that the push-in happens between two adjacent
 * frames with nothing in between. It is a cut, not a move. The scale is
 * **2.547×** and it is anchored on a point that sits **10% across and 41% down
 * the input field** — which is exactly where the caret is.
 *
 * The typing starts *before* the cut and does not pause for it: the sentence is
 * already running when the frame snaps in, and carries straight on at the new
 * size. That is what stops the cut reading as a scene change — there is one
 * continuous action across it, and the cut just gets you closer to it.
 *
 * That focal point is over-determined by the measurement rather than guessed:
 * fitting the scale and centre to the field's top and left edges then predicts
 * the `+` glyph's centre to within 1.2px and the field's bottom edge to 0.0px.
 *
 * ## Layout is in the reference's own pixels
 *
 * The stage below is literally 810×450 — the recording's frame — scaled to fit
 * whatever composition it is given. Every position in it is a number measured
 * off that recording, so there is no second conversion to get wrong.
 *
 * ## What is not measured
 *
 * The colours and the wording. The reference is a specific product: its coral
 * mark, its model names, its suggestion labels. None of that belongs in a
 * component that ships to strangers and lands next to somebody else's `Input`
 * (design-system rule 5). The paint is the shadcn token set, the field takes its
 * surface from the `Input` primitive's own style context so the two cannot
 * drift, and every label is a prop.
 */
export function PromptZoom({
  greeting = "Up late?",
  placeholder = "How can I help you today?",
  text = "Get me a plan for tomorrow",
  chips = [],
  model = "Auto",
  effort = "Medium",
  typeStart = 0.35,
  cutAt = 1.0,
  charsPerSecond = 18,
  zoom = 2.547,
  focusX = 0.27,
  focusY = 0.516,
  accentColor,
  theme,
  mode,
  fontFamily,
  speed = 1,
}: PromptZoomProps) {
  const frame = useCurrentFrame();
  const { width, height, fps } = useVideoConfig();
  const t = useSnapCnTheme(theme, mode);
  const face = resolveFont(fontFamily ?? t.fontFamily) ?? SANS;
  const ui = inputStyleContext(t);
  const accent = accentColor ?? t.primary;

  const fc = frame * speed;

  // The reference's own frame. Laying out in these units means every number
  // below is one that was measured, not one that was converted.
  const REF_W = 810;
  const REF_H = 450;
  const stageScale = Math.min(width / REF_W, height / REF_H);

  // --- measured layout (recording px) ---
  const BOX = { x: 173, y: 197, w: 461, h: 86, r: 11 };
  const HEAD_Y = 145; // ink top of the greeting
  const HEAD_SIZE = 30; // ~28px ink height including descenders
  const MARK = 19;
  const CHIP_Y = 301;
  const CHIP_H = 26;
  const PAD = 20; // field's inner padding

  // A hairline is specified at a 40px control; this field is 86 tall, so the
  // token is walked toward the foreground through the system's own mix rather
  // than by picking a darker grey (design-system rule 3b). No drop shadow —
  // under a control this size a visible one is a grey smear (rule 3).
  const borderColor = mixOklch(ui.idleBorder, t.foreground, 0.18);

  // --- timeline ---
  const cutF = cutAt * fps;
  const zoomed = isZoomed(fc, cutF);
  const typedN = typedCount(
    fc,
    typeStart * fps,
    charsPerSecond / fps,
    text.length,
  );
  const typing = typedN > 0 && typedN < text.length;
  const typed = text.slice(0, typedN);
  const caret = caretOn(fc, fps, typing);

  const isRendering = getRemotionEnvironment().isRendering;
  const willChange = isRendering ? undefined : ("transform" as const);

  const chipRow =
    chips.length === 0 ? null : (
      <div
        style={{
          position: "absolute",
          left: BOX.x,
          top: CHIP_Y,
          width: BOX.w,
          display: "flex",
          justifyContent: "center",
          gap: 9,
        }}
      >
        {chips.map((chip, i) => {
          return (
            <div
              key={chip}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 5,
                height: CHIP_H,
                padding: "0 11px",
                borderRadius: CHIP_H / 2,
                background: t.card,
                border: `1px solid ${borderColor}`,
                color: t.foreground,
                fontFamily: face,
                fontWeight: 500,
                fontSize: 11,
                lineHeight: 1,
                whiteSpace: "nowrap",
                textRendering: "geometricPrecision",
              }}
            >
              <Glyph
                d={CHIP_ICONS[i % CHIP_ICONS.length]}
                size={12}
                color={t.mutedForeground}
              />
              {chip}
            </div>
          );
        })}
      </div>
    );

  return (
    <AbsoluteFill style={{ background: t.background }}>
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: "50%",
          width: REF_W,
          height: REF_H,
          transform: `translate(-50%, -50%) scale(${stageScale})`,
        }}
      >
        {/* The cut. A plain static scale about the caret — no interpolation, so
            there is never a frame of it "zooming". `transformOrigin` is the
            measured focal point, in the same units as everything else. */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            transform: `scale(${zoomed ? zoom : 1})`,
            transformOrigin: `${focusX * REF_W}px ${focusY * REF_H}px`,
            willChange,
          }}
        >
          {/* ---- Greeting */}
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: HEAD_Y - 6,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 12,
              fontFamily: SERIF,
              fontWeight: 400,
              fontSize: HEAD_SIZE,
              lineHeight: 1.1,
              color: t.foreground,
              textRendering: "geometricPrecision",
            }}
          >
            <Starburst size={MARK} color={accent} />
            {greeting}
          </div>

          {/* ---- The field */}
          <div
            style={{
              position: "absolute",
              left: BOX.x,
              top: BOX.y,
              width: BOX.w,
              height: BOX.h,
              borderRadius: BOX.r,
              background: t.card,
              border: `1px solid ${borderColor}`,
              boxShadow: "none",
            }}
          >
            {/* The prompt line, with the caret riding its end. */}
            <div
              style={{
                position: "absolute",
                left: PAD,
                top: PAD - 4,
                right: PAD,
                display: "flex",
                alignItems: "center",
                fontFamily: face,
                fontWeight: 400,
                fontSize: 12,
                lineHeight: 1.4,
                color: typedN > 0 ? t.foreground : t.mutedForeground,
                whiteSpace: "pre",
                textRendering: "geometricPrecision",
              }}
            >
              {typedN > 0 ? typed : placeholder}
              <span
                style={{
                  display: "inline-block",
                  width: 1.4,
                  height: 15,
                  marginLeft: 1,
                  background: t.foreground,
                  opacity: caret ? 1 : 0,
                }}
              />
            </div>

            {/* Footer: the add affordance, and the model readout. */}
            <div
              style={{
                position: "absolute",
                left: PAD,
                right: PAD,
                bottom: 12,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                fontFamily: face,
                fontSize: 10,
                color: t.mutedForeground,
              }}
            >
              <Glyph d="M12 5v14M5 12h14" size={13} color={t.mutedForeground} />
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <span style={{ color: t.foreground, fontWeight: 500 }}>
                  {model}
                </span>
                <span>{effort}</span>
              </div>
            </div>
          </div>

          {chipRow}
        </div>
      </div>
    </AbsoluteFill>
  );
}

export default PromptZoom
