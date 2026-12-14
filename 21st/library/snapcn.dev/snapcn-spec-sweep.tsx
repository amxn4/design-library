import { loadFont, loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { useEffect, useId, useMemo, useState, createContext, createElement, useContext } from "react";
import { AbsoluteFill, continueRender, delayRender, Easing, getRemotionEnvironment, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { clampChroma, converter, formatRgb, interpolate, type Oklch, parse, type Rgb } from "culori";
import { loadFont as loadGeist } from "@remotion/google-fonts/Geist";
import { loadFont as loadInstrumentSerif } from "@remotion/google-fonts/InstrumentSerif";
import { loadFont as loadMontserrat } from "@remotion/google-fonts/Montserrat";
import { loadFont as loadOutfit } from "@remotion/google-fonts/Outfit";
import { loadFont as loadSpaceGrotesk } from "@remotion/google-fonts/SpaceGrotesk";
import type { ReactNode } from "react";

// ---- inlined from snapcn registry: snap-cn-ui core/color ----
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

// ---- inlined from snapcn registry: snap-cn-ui core/fonts ----
// snapcn UI Core · snapcn — https://snapcn.dev/docs/components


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

// ---- inlined from snapcn registry: snap-cn-ui core/theme ----
// snapcn UI Core · snapcn — https://snapcn.dev/docs/components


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

// ---- inlined from snapcn registry: spec-sweep/data.ts ----
// Spec Sweep · snapcn — https://snapcn.dev/docs/text/spec-sweep
/**
 * Everything below is measured frame by frame off a 1920x1080, 30fps reference.
 * Times are frames, lengths are em unless a comment says otherwise.
 */

/** A word's slide in, as a fraction of `travel`, one entry per frame of its own clock. */
export const ENTRY = [
  1, 0.64, 0.484, 0.374, 0.29, 0.224, 0.172, 0.128, 0.094, 0.066, 0.044, 0.028,
  0.016, 0.008, 0.002, 0,
] as const;

/**
 * Brightness against time, relative to the moment the highlight's centre reaches
 * a point of the line: [frames, level], where 1 is full ink. One curve explains
 * every word of the reference to 0.8% of full scale.
 */
export const SWEEP: readonly (readonly [number, number])[] = [
  [-50, 0.255],
  [-49, 0.271],
  [-45, 0.377],
  [-42, 0.437],
  [-39, 0.467],
  [-31, 0.525],
  [-25, 0.587],
  [-12, 0.806],
  [-5, 0.966],
  [-3, 0.99],
  [0, 1],
  [4, 0.995],
  [6, 0.974],
  [13, 0.81],
  [26, 0.588],
  [33, 0.517],
  [43, 0.462],
  [51, 0.365],
];

/** Default mark: a rounded bolt in a `ICON_BOX` viewBox. */
export const BOLT =
  "M54.13 2.15A5.78 5.78 0 0 1 64.00 7.96L47.41 48.65A1.03 1.03 0 0 0 48.36 50.07L78.20 50.31A4.41 4.41 0 0 1 81.63 57.46L30.83 121.75A5.39 5.39 0 0 1 21.55 116.54L37.50 73.40L6.96 72.69A4.58 4.58 0 0 1 3.50 65.25Z";
export const ICON_BOX: [number, number] = [83.07, 123.79];

// ---- spec-sweep ----
// Spec Sweep · snapcn — https://snapcn.dev/docs/text/spec-sweep


/**
 * Spec Sweep — one centred line that arrives word by word and then gets read
 * out by a highlight. Every word slides in on its own clock, a soft band of
 * brightness travels along the line, and an icon charges up from the bottom.
 *
 * The defaults are measured off a 1920x1080 reference: it is a single curve
 * through time (`SWEEP`), reached at each point of the line by its distance from
 * the start plus that word's entry delay, so copy of any length rides the same
 * band.
 */

const interFace = loadFont("normal", {
  weights: ["500"],
  subsets: ["latin"],
});
const INTER = interFace.fontFamily;

export type SpecSegmentRole = "lead" | "icon" | "accent" | "muted";

export interface SpecSegment {
  /** The words. Split on spaces; each word enters on its own. Unused by `icon`. */
  text?: string;
  /**
   * `lead` rides the highlight and falls back to grey behind it. `accent` stays
   * lit once the highlight has reached it. `muted` never rises past `mutedLevel`.
   * `icon` draws the `icon` path, charged with `accentColor`.
   */
  role?: SpecSegmentRole;
}

export interface SpecSweepProps {
  /**
   * The line, in full control: any order, any roles. When set it wins over the
   * four strings below, which are the customizer's and the Studio's way in.
   */
  segments?: SpecSegment[];
  // Plain strings for the default shape: lead [icon] highlight connector tail.
  // An empty string drops its part.
  /** Rides the highlight, then greys. Before the icon. */
  lead?: string;
  /** Stays lit once the highlight reaches it. */
  highlight?: string;
  /** Capped at `mutedLevel`: the small word between the two lit ones. */
  connector?: string;
  /** Stays lit, like `highlight`. */
  tail?: string;
  /** SVG path data of the icon, drawn in an `iconBox` viewBox. */
  icon?: string;
  /** viewBox width and height of `icon`. */
  iconBox?: [number, number];
  /** Icon height, in em. */
  iconSize?: number;
  /** Icon colour once charged. Defaults to `theme.primary`. */
  accentColor?: string;
  /** Opacity of the icon before the charge reaches it. */
  iconDim?: number;
  /** Lighter inner edge of the icon, px on a 1920 stage. 0 turns it off. */
  iconRim?: number;
  /** Colour of that edge. Defaults to `accentColor` towards white. */
  iconRimColor?: string;
  /** Frames from the icon's entry to the start of its charge, and the charge's length. */
  chargeDelay?: number;
  chargeFrames?: number;
  /** A family from `fonts.ts`, or a CSS family you have loaded yourself. */
  fontFamily?: string;
  /** Type size, px on a 1920 stage. Long copy shrinks from here to fit. */
  fontSize?: number;
  fontWeight?: number;
  /** How far a word slides in, em. */
  travel?: number;
  /** Frames between one word's entry and the next. Compressed on long copy. */
  stagger?: number;
  /** Frames the highlight takes to cross the line. */
  sweepFrames?: number;
  /** Level `muted` words are capped at. */
  mutedLevel?: number;
  theme?: Partial<SnapCnTheme>;
  mode?: "light" | "dark";
  speed?: number;
}

/** Widest the line may get, as a fraction of the stage: a word still sliding in stays on it. */
const MAX_LINE = 0.85;
/** The last word has landed by this frame, however long the copy. */
const LAST_ENTRY = 14;
/** Frame the highlight's centre leaves the start of the line. */
const SWEEP_START = 1.476;
/** Frames a word is ahead of the highlight at the very start of its slide. */
const SWEEP_LEAD = 6.093;
/** The text baseline sits this far below the stage centre, em. */
const BASELINE = 0.258;
/** Spacing of the sampled gradient stops, px on a 1920 stage. */
const STOP_EVERY = 8;

const chargeEase = Easing.bezier(0.166, 0.092, 0.279, 1);

const held = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ENTRY_AT = ENTRY.map((_, i) => i);
const SWEEP_AT = SWEEP.map(([at]) => at);
const SWEEP_LEVEL = SWEEP.map(([, level]) => level);

/** The fraction of `travel` a word has left, `age` frames after it entered. */
export const entryOffset = (age: number) =>
  interpolate(age, ENTRY_AT, [...ENTRY], held);

/** Level of a word at `t` frames past the highlight's centre. */
export const sweepLevel = (
  role: SpecSegmentRole,
  t: number,
  mutedLevel = 0.6,
) => {
  if (role === "accent" && t > 0) return 1;
  const level = interpolate(t, SWEEP_AT, SWEEP_LEVEL, held);
  return role === "muted" ? Math.min(level, mutedLevel) : level;
};

export interface LineItem {
  role: SpecSegmentRole;
  text: string;
  /** Left edge from the start of the line, and advance. px. */
  x: number;
  w: number;
}

/** Splits segments into words and lays them on one line. */
export const layoutLine = (
  segments: SpecSegment[],
  measure: (text: string) => number,
  iconWidth: number,
) => {
  const space = measure(" ");
  const items: LineItem[] = [];
  let x = 0;
  const push = (role: SpecSegmentRole, text: string, w: number) => {
    items.push({ role, text, x, w });
    x += w + space;
  };
  for (const s of segments) {
    if (s.role === "icon") push("icon", "", iconWidth);
    else
      for (const word of (s.text ?? "").split(/\s+/).filter(Boolean))
        push(s.role ?? "lead", word, measure(word));
  }
  return { items, width: Math.max(0, x - space) };
};

const makeMeasure = (font: string, size: number) => {
  const ctx =
    typeof document === "undefined"
      ? null
      : document.createElement("canvas").getContext("2d");
  if (!ctx) return (text: string) => text.length * 0.55 * size;
  ctx.font = font;
  return (text: string) => ctx.measureText(text).width;
};

/** The four strings as segments, in the default line's order and roles. */
export const segmentsFrom = (
  lead: string,
  highlight: string,
  connector: string,
  tail: string,
): SpecSegment[] => [
  { text: lead, role: "lead" },
  { role: "icon" },
  { text: highlight, role: "accent" },
  { text: connector, role: "muted" },
  { text: tail, role: "accent" },
];

export const SpecSweep = ({
  segments: segmentsProp,
  lead = "Ship",
  highlight = "a launch film",
  connector = "in",
  tail = "20 minutes",
  icon = BOLT,
  iconBox = ICON_BOX,
  iconSize = 1.452,
  accentColor,
  iconDim = 0.39,
  iconRim = 1.47,
  iconRimColor,
  chargeDelay = 11.47,
  chargeFrames = 30,
  fontFamily,
  fontSize = 85.15,
  fontWeight = 500,
  travel = 1.466,
  stagger = 2,
  sweepFrames = 54,
  mutedLevel = 0.6,
  theme,
  mode = "dark",
  speed = 1,
}: SpecSweepProps) => {
  const f = useCurrentFrame() * speed;
  const { width, height } = useVideoConfig();
  const t = useSnapCnTheme(theme, mode);
  const id = useId().replace(/:/g, "");
  const family = resolveFont(fontFamily ?? t.fontFamily) ?? INTER;
  const stage = Math.min(width / 1920, height / 1080);
  // Memoised: the layout below re-measures whenever this identity moves.
  const segments = useMemo(
    () => segmentsProp ?? segmentsFrom(lead, highlight, connector, tail),
    [segmentsProp, lead, highlight, connector, tail],
  );

  // A width measured before the face lands is a width for the fallback, so the
  // layout waits on it; a render holds its first frame until that has re-rendered.
  //
  // `document.fonts.load()` alone is not that wait: @remotion/google-fonts only
  // adds the face to `document.fonts` once it has fetched it, so until then
  // there is no "Inter" to load and the promise resolves at once. Every word was
  // then placed with the canvas's serif fallback (~12% narrower than Inter), and
  // the painted words ran into each other. `waitUntilDone()` is the face itself.
  const [fontTick, setFontTick] = useState(0);
  const [handle] = useState(() =>
    getRemotionEnvironment().isRendering
      ? delayRender("spec-sweep: loading the face")
      : null,
  );
  const fontSpec = `${fontWeight} 100px ${family}`;
  useEffect(() => {
    let alive = true;
    interFace
      .waitUntilDone()
      .catch(() => undefined)
      .then(() => document.fonts.load(fontSpec))
      .catch(() => [])
      .then(() => {
        if (alive) setFontTick((n) => n + 1);
      });
    return () => {
      alive = false;
    };
  }, [fontSpec]);
  useEffect(() => {
    if (fontTick > 0 && handle != null) continueRender(handle);
  }, [fontTick, handle]);

  // The face's own width, read every frame: if a face lands later than the wait
  // above knows about (a family from `fonts.ts`, or one of your own), the layout
  // below sees the change and re-measures instead of keeping fallback widths.
  const faceKey = makeMeasure(fontSpec, 100)("Hamburgefonstiv");

  const line = useMemo(() => {
    void fontTick;
    void faceKey;
    const place = (size: number) =>
      layoutLine(
        segments,
        makeMeasure(`${fontWeight} ${size}px ${family}`, size),
        (size * iconSize * iconBox[0]) / iconBox[1],
      );
    const size = fontSize * stage;
    const first = place(size);
    const fit = Math.min(1, (MAX_LINE * width) / Math.max(1, first.width));
    const fitted = fit < 1 ? place(size * fit) : first;
    return { ...fitted, size: size * fit, left: (width - fitted.width) / 2 };
  }, [
    fontTick,
    faceKey,
    segments,
    fontWeight,
    family,
    iconSize,
    iconBox,
    fontSize,
    stage,
    width,
  ]);

  const { items, size, left } = line;
  const step = Math.min(stagger, LAST_ENTRY / Math.max(1, items.length - 1));
  const rate = line.width / sweepFrames; // px per frame
  const baseline = height / 2 + BASELINE * size;
  const accent = accentColor ?? t.primary;
  const rimColor = iconRimColor ?? mixOklch(accent, "#ffffff", 0.3);
  const ink = t.foreground;

  const iconH = size * iconSize;
  const iconScale = iconH / iconBox[1];

  return (
    <AbsoluteFill style={{ background: t.background }}>
      <svg
        width={width}
        height={height}
        style={{ position: "absolute", inset: 0, overflow: "hidden" }}
      >
        {items.map((item, i) => {
          const age = f - step * i;
          if (age < 0) return null;
          const off = entryOffset(age);
          const x = left + item.x + off * travel * size;

          if (item.role === "icon") {
            const charge = chargeEase(
              Math.min(1, Math.max(0, (age - chargeDelay) / chargeFrames)),
            );
            const level = iconBox[1] * (1.006 - 1.018 * charge);
            const clip = `${id}c${i}`;
            const shape = (fill: string, rim: string) => (
              <>
                <path d={icon} fill={fill} />
                {iconRim > 0 && (
                  <path
                    d={icon}
                    fill="none"
                    stroke={rim}
                    strokeWidth={(2 * iconRim * stage) / iconScale}
                    clipPath={`url(#${clip})`}
                  />
                )}
              </>
            );
            return (
              <g
                key={`${item.x}`}
                transform={`translate(${x} ${height / 2 - iconH / 2}) scale(${iconScale})`}
              >
                <clipPath id={clip}>
                  <path d={icon} />
                </clipPath>
                <clipPath id={`${clip}a`}>
                  <rect x={-9e3} y={-9e3} width={18e3} height={9e3 + level} />
                </clipPath>
                <clipPath id={`${clip}b`}>
                  <rect x={-9e3} y={level} width={18e3} height={9e3} />
                </clipPath>
                <g clipPath={`url(#${clip}a)`} opacity={iconDim}>
                  {shape(accent, rimColor)}
                </g>
                <g clipPath={`url(#${clip}b)`}>{shape(accent, rimColor)}</g>
              </g>
            );
          }

          // The highlight reaches each point of the word at its own moment, so the
          // word is painted with a gradient sampled from that one curve.
          const grad = `${id}g${i}`;
          const from = age + SWEEP_LEAD * off - SWEEP_START - item.x / rate;
          const n = Math.max(2, Math.ceil(item.w / (STOP_EVERY * stage)));
          const stops = Array.from({ length: n + 1 }, (_, k) => {
            const u = k / n;
            return (
              <stop
                key={u}
                offset={u}
                stopColor={ink}
                stopOpacity={sweepLevel(
                  item.role,
                  from - (u * item.w) / rate,
                  mutedLevel,
                )}
              />
            );
          });
          return (
            <g key={`${item.x}`}>
              <linearGradient
                id={grad}
                gradientUnits="userSpaceOnUse"
                x1={x}
                x2={x + item.w}
                y1={0}
                y2={0}
              >
                {stops}
              </linearGradient>
              <text
                x={x}
                y={baseline}
                fill={`url(#${grad})`}
                style={{
                  fontFamily: family,
                  fontWeight,
                  fontSize: size,
                  textRendering: "geometricPrecision",
                }}
              >
                {item.text}
              </text>
            </g>
          );
        })}
      </svg>
    </AbsoluteFill>
  );
};

export default SpecSweep;
