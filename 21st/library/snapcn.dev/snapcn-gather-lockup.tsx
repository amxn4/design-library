import { loadFont as loadInterTight } from "@remotion/google-fonts/InterTight";
import { AbsoluteFill, Img, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont as loadGeist } from "@remotion/google-fonts/Geist";
import { loadFont as loadInstrumentSerif } from "@remotion/google-fonts/InstrumentSerif";
import { loadFont as loadInter } from "@remotion/google-fonts/Inter";
import { loadFont as loadMontserrat } from "@remotion/google-fonts/Montserrat";
import { loadFont as loadOutfit } from "@remotion/google-fonts/Outfit";
import { loadFont as loadSpaceGrotesk } from "@remotion/google-fonts/SpaceGrotesk";
import type { ReactNode } from "react";
import { createContext, createElement, useContext } from "react";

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

// ---- inlined from snapcn registry: gather-lockup/data.ts ----
// Gather Lockup · snapcn — https://snapcn.dev/docs/scenes/gather-lockup
/**
 * Measured frame by frame off a 45-frame, 24fps screen recording, on a 1920x1080
 * stage. Nothing here eases: the source cuts between held poses, so every table is
 * a list of poses keyed by the frame each one starts on.
 */

/** The source's clock. Poses are frames of it. */
export const RATE = 24;
/** Frames in the clip; the last pose is the lockup and it holds. */
export const FRAMES = 45;

export interface TileTrack {
  /** from, picture, x, y, w, h, then the box the picture is laid into: x, y, w, h. */
  keys: readonly (readonly number[])[];
  /** Last frame on screen. */
  until: number;
  opacity: number;
}

/** Seven tiles. Pictures 0-6 are the wall, 7-10 the row, 11-14 the swaps. */
export const TILES: readonly TileTrack[] = [
  {
    keys: [
      [0, 0, 620.0, 50.0, 221.1, 228.7, 582.25, 12.25, 296.6, 304.21],
      [13, 0, 612.04, 50.11, 221.1, 228.7, 574.29, 12.36, 296.6, 304.21],
      [17, 0, 1132.37, 3.37, 221.1, 228.7, 1094.62, -34.38, 296.6, 304.21],
    ],
    until: 17,
    opacity: 0.4,
  },
  {
    keys: [
      [0, 1, 1180.0, 50.0, 211.5, 261.63, 1141.83, 11.68, 288.03, 338.3],
      [10, 1, 1169.91, 50.0, 211.2, 261.6, 1131.54, 11.68, 288.0, 338.26],
      [14, 1, 1098.4, 50.32, 211.58, 261.68, 1060.64, 12.57, 287.08, 337.19],
      [15, 1, 977.07, 254.0, 198.96, 245.93, 940.71, 216.94, 272.19, 319.69],
      [18, 9, 980.68, 378.42, 194.59, 195.24, 942.93, 340.67, 270.09, 270.74],
      [21, 9, 980.68, 441.2, 194.64, 194.83, 942.81, 403.94, 270.07, 270.71],
      [24, 9, 979.71, 447.99, 181.94, 181.46, 944.61, 413.16, 252.04, 252.65],
      [26, 13, 979.5, 447.78, 182.62, 181.32, 941.74, 410.02, 258.12, 256.83],
      [27, 13, 977.47, 470.4, 136.37, 135.91, 949.24, 442.55, 192.66, 191.69],
    ],
    until: 28,
    opacity: 1,
  },
  {
    keys: [
      [0, 2, 120.0, 110.0, 179.43, 237.28, 82.82, 73.05, 256.38, 333.63],
      [14, 2, 228.19, 110.02, 179.38, 237.22, 190.86, 73.07, 256.42, 333.68],
      [15, 2, 414.74, 243.29, 182.27, 259.93, 376.99, 205.54, 257.77, 335.43],
      [18, 7, 520.99, 425.53, 195.69, 193.59, 483.24, 387.78, 271.2, 269.1],
      [20, 7, 520.88, 439.79, 195.72, 193.4, 483.46, 402.39, 270.67, 268.57],
      [22, 11, 522.04, 438.98, 195.07, 194.27, 484.29, 401.23, 270.58, 269.77],
      [24, 11, 552.3, 445.51, 182.02, 181.75, 517.65, 410.94, 251.38, 250.63],
    ],
    until: 24,
    opacity: 1,
  },
  {
    keys: [
      [0, 3, 90.0, 560.0, 214.95, 234.82, 52.25, 522.25, 290.45, 310.33],
      [14, 3, 102.35, 560.02, 214.95, 234.82, 64.6, 522.27, 290.45, 310.33],
      [16, 3, 12.13, 479.16, 214.95, 234.82, -25.62, 441.41, 290.45, 310.33],
    ],
    until: 18,
    opacity: 0.42,
  },
  {
    keys: [
      [0, 4, 1600.0, 190.0, 259.74, 223.69, 1562.24, 152.25, 335.24, 299.19],
      [
        10, 4, 1571.61, 172.42000000000002, 259.74, 223.69, 1533.85, 134.67,
        335.24, 299.19,
      ],
      [13, 4, 1563.54, 172.34, 259.74, 223.69, 1525.78, 134.59, 335.24, 299.19],
      [16, 4, 1639.07, 564.4, 259.74, 223.69, 1601.31, 526.65, 335.24, 299.19],
    ],
    until: 17,
    opacity: 0.42,
  },
  {
    keys: [
      [0, 5, 520.0, 800.0, 163.01, 182.72, 486.4, 766.22, 229.61, 249.59],
      [5, 5, 525.99, 800.0, 162.61, 182.72, 492.35, 766.22, 229.58, 249.56],
      [6, 5, 526.47, 800.05, 162.09, 182.7, 492.35, 766.2, 229.64, 249.62],
      [7, 5, 614.11, 799.97, 161.8, 182.75, 579.53, 766.16, 229.76, 249.75],
      [10, 5, 622.31, 799.97, 160.72, 182.72, 588.6, 766.27, 229.36, 249.31],
      [12, 5, 622.34, 779.56, 162.9, 182.8, 588.86, 746.31, 228.66, 248.55],
      [15, 5, 752.31, 543.86, 182.02, 204.43, 714.55, 506.1, 257.53, 279.94],
      [17, 8, 749.31, 496.69, 185.26, 185.26, 713.91, 460.99, 256.89, 257.12],
      [19, 8, 749.91, 447.83, 193.75, 193.94, 712.28, 409.87, 269.18, 269.42],
      [21, 8, 749.93, 441.63, 193.75, 194.0, 712.18, 403.87, 269.26, 269.5],
      [24, 12, 762.93, 448.77, 181.48, 180.62, 725.18, 411.02, 256.99, 256.13],
    ],
    until: 26,
    opacity: 1,
  },
  {
    keys: [
      [0, 6, 1330.0, 780.0, 192.35, 206.45, 1292.25, 742.24, 267.86, 281.96],
      [11, 6, 1309.75, 779.87, 192.35, 206.45, 1272.0, 742.11, 267.86, 281.96],
      [13, 6, 1187.38, 779.9, 192.35, 206.45, 1149.63, 742.14, 267.86, 281.96],
      [15, 6, 1239.45, 638.43, 192.35, 206.45, 1201.7, 600.67, 267.86, 281.96],
      [16, 6, 1239.42, 589.64, 191.97, 206.53, 1201.23, 551.57, 268.79, 282.95],
      [18, 10, 1208.58, 463.2, 195.56, 193.59, 1170.82, 425.45, 271.07, 269.1],
      [22, 10, 1208.63, 440.14, 195.51, 193.16, 1170.82, 402.2, 271.14, 269.17],
      [
        24, 10, 1192.69, 446.97, 183.67, 179.95, 1157.02, 411.29, 253.57,
        251.73,
      ],
      [27, 14, 1136.2, 470.21, 135.32, 134.7, 1098.44, 432.46, 210.82, 210.2],
    ],
    until: 30,
    opacity: 1,
  },
];

export interface WordTrack {
  anchor: "start" | "middle" | "end";
  /** from, x, baseline, font size. */
  keys: readonly (readonly number[])[];
  until: number;
}

/** Title words as they appear in `lines`, read left to right, top to bottom. */
export const WORDS: readonly WordTrack[] = [
  {
    anchor: "middle",
    until: 14,
    keys: [
      [0, 972.67, 471.26, 123.07],
      [10, 911.35, 471.32, 123.07],
      [13, 913.46, 474.42, 117.25],
    ],
  },
  {
    anchor: "end",
    until: 13,
    keys: [
      [0, 916.29, 581.72, 122.94],
      [12, 875.76, 581.12, 122.7],
      [13, 880.4, 579.8, 117.38],
    ],
  },
  {
    anchor: "start",
    until: 14,
    keys: [
      [0, 938.37, 581.02, 126.12],
      [13, 934.49, 578.99, 120.05],
    ],
  },
  {
    anchor: "end",
    until: 14,
    keys: [
      [0, 1250.86, 690.01, 123.48],
      [7, 1128.38, 690.12, 122.97],
      [9, 1125.03, 690.31, 124.15],
      [13, 1117.91, 682.68, 118.09],
    ],
  },
  {
    anchor: "start",
    until: 13,
    keys: [
      [0, 1276.93, 689.91, 124.31],
      [12, 1235.65, 689.8, 124.26],
      [13, 1223.68, 683.76, 118.87],
    ],
  },
];

/** Mark keys are from, x, y; word keys are from, letters, split, x, baseline. */
export const LOGO = {
  size: 78.2,
  wordSize: 91.69,
  gap: 10.79,
  mark: [
    [25, 623.46, 502.79],
    [27, 747.51, 502.79],
    [31, 760.99, 502.79],
    [33, 765.03, 502.79],
  ],
  word: [
    [27, 2, 0, 841.89, 571.55],
    [29, 4, 1, 841.89, 571.55],
    [31, 6, 0, 856.45, 571.55],
    [33, 6, 0, 859.96, 571.55],
  ],
} as const;

/** The snapcn mark. */
export const SNAPCN_MARK = {
  width: 723,
  height: 632,
  shapes: [
    "M92.2 44.6C66.0 51.0 44.4 67.9 32.7 91.1C23.3 109.8 23.5 104.2 23.5 284.9C23.5 442.1 23.6 450.7 26.4 459.0C34.0 482.0 49.6 494.3 78.2 500.0C93.9 503.1 98.1 505.1 107.3 513.6C115.6 521.2 118.9 530.6 118.9 546.7C119.1 565.7 125.5 577.4 139.7 584.9L147.9 589.1L301.2 589.6C439.4 590.1 455.5 589.8 464.3 587.6C476.0 584.3 485.1 577.1 491.0 565.8L495.3 557.8L495.7 508.6C496.0 481.5 496.0 455.0 495.7 450.0L495.3 440.6L490.4 448.5C484.8 457.7 474.6 466.5 463.8 471.3L456.1 474.9L329.4 475.4C236.9 475.7 200.3 475.4 194.0 474.1C174.0 469.8 153.7 455.2 143.2 437.5C133.0 420.3 132.9 417.5 133.3 308.3L133.8 210.5L137.5 201.4C144.4 184.0 160.5 168.5 179.8 160.9L188.6 157.3L318.4 156.8C445.0 156.5 448.5 156.5 458.5 159.6C471.0 163.5 481.8 171.2 489.5 181.8L495.3 190.0L495.7 137.7C496.2 80.3 495.3 72.3 487.0 60.4C482.3 53.5 471.6 46.2 463.2 43.8C459.7 42.9 391.7 42.2 279.3 42.4C134.9 42.6 99.2 42.9 92.2 44.6ZM594.6 173.2C543.5 203.9 501.0 229.7 500.4 230.7C499.8 231.6 499.3 270.4 499.6 316.7L500.0 401.2L522.6 415.5C535.2 423.3 555.2 435.8 567.2 443.1C579.3 450.5 611.5 470.4 638.7 487.3C666.0 504.2 689.8 517.9 691.5 517.9C693.2 517.9 695.7 516.9 697.0 515.4C699.1 513.3 699.5 493.4 699.5 319.2C699.5 197.0 698.8 123.9 697.9 121.4C696.8 118.3 695.4 117.4 692.1 117.4C689.3 117.5 655.8 136.6 594.6 173.2Z",
  ],
} as const;

const SHOWCASE = "https://media.snapcn.dev/demos/showcase";

/** The art from our own showcase: seven on the wall, four in the row, four they swap to. */
export const IMAGES = [
  `${SHOWCASE}/stock-830.webp`,
  `${SHOWCASE}/937438c560ada1c83317f2c11b3454b0.jpg`,
  `${SHOWCASE}/98f89cb9994f5c382ab964062c4039db.jpg`,
  `${SHOWCASE}/stock-716.webp`,
  `${SHOWCASE}/stock-906.webp`,
  `${SHOWCASE}/b25b82db2892efff9be3204e860d30ee.jpg`,
  `${SHOWCASE}/stock-896.webp`,
  `${SHOWCASE}/821d815affa6496c39cbdeeec7a84603.jpg`,
  `${SHOWCASE}/stock-903.webp`,
  `${SHOWCASE}/stock-901.webp`,
  `${SHOWCASE}/stock-564.webp`,
  `${SHOWCASE}/stock-888.webp`,
  `${SHOWCASE}/stock-857.webp`,
  `${SHOWCASE}/stock-402.webp`,
  `${SHOWCASE}/stock-953.webp`,
] as const;

/** A caption under each tile on the wall: what people cut with snapcn. */
export const CAPTIONS = [
  "Launch film",
  "Product demo",
  "Feature drop",
  "Changelog",
  "Pricing reel",
  "Founder intro",
  "Logo outro",
] as const;

// ---- gather-lockup ----
// Gather Lockup · snapcn — https://snapcn.dev/docs/scenes/gather-lockup


const { fontFamily: INTER_TIGHT } = loadInterTight("normal", {
  weights: ["500", "600"],
  subsets: ["latin"],
});

const STAGE_W = 1920;
const STAGE_H = 1080;
/** Layout size of a tile before its transform; big, so percentages snap to nothing. */
const UNIT = 2000;

export interface GatherLockupProps {
  /** The title: lines of words. Five words read best, the wall leaves on them. */
  lines?: readonly (readonly string[])[];
  /** Fifteen pictures: seven on the wall, four in the row, four they swap to. */
  images?: readonly string[];
  /** A caption under each of the seven tiles on the wall. */
  captions?: readonly string[];
  /** The wordmark the row turns into. */
  wordmark?: string;
  /** Your mark as SVG paths, like Cut Lockup's `logo`. Defaults to the snapcn mark. */
  logo?: {
    width: number;
    height: number;
    shapes: readonly string[];
  };
  font?: string;
  /** Wordmark colour. Defaults to the theme's foreground. */
  wordmarkColor?: string;
  /** Letter spacing of the wordmark, in em. */
  wordmarkTracking?: number;
  /** CSS background under everything. Defaults to the theme's page colour. */
  backdrop?: string;
  speed?: number;
  theme?: Partial<SnapCnTheme>;
  mode?: "light" | "dark";
}

/** The pose in force at `frame`: the last key that has started. */
export const pose = <K extends readonly number[]>(
  keys: readonly K[],
  frame: number,
) => {
  let hit: K | undefined;
  for (const k of keys) if ((k[0] ?? 0) <= frame) hit = k;
  return hit;
};

/**
 * Letters of the wordmark at a key: the first `n` scaled from the six-letter
 * source, split before the last one shown when `split` is set.
 */
export const reveal = (word: string, n: number, split: number) => {
  const shown =
    n >= 6
      ? word.length
      : n >= 4
        ? word.length - 1
        : Math.ceil(word.length / 3);
  return split
    ? [word.slice(0, shown - 1), word.slice(shown - 1, shown)]
    : [word.slice(0, shown), ""];
};

const Title: React.FC<{
  frame: number;
  words: readonly string[];
  fill: string;
  font: string;
}> = ({ frame, words, fill, font }) => (
  <>
    {WORDS.map((w, i) => {
      const k = pose(w.keys, frame);
      const word = words[i];
      if (!k || !word || frame > w.until) return null;
      return (
        <text
          key={`${i}-${word}`}
          x={k[1]}
          y={k[2]}
          textAnchor={w.anchor}
          fill={fill}
          style={{
            fontFamily: font,
            fontWeight: 600,
            fontSize: k[3],
            letterSpacing: "-0.02em",
            textRendering: "geometricPrecision",
          }}
        >
          {word}
        </text>
      );
    })}
  </>
);

/**
 * Gather Lockup: a wall of your work under a line of type. The line falls apart
 * word by word, the wall cuts in to a row of four, then each slot swaps its
 * picture and hands over to your mark and wordmark. `t` is seconds into the clip.
 */
export const GatherLockupScene: React.FC<GatherLockupProps & { t: number }> = ({
  t,
  lines = [["Ship"], ["your", "demo"], ["in", "code"]],
  images = IMAGES,
  captions = CAPTIONS,
  wordmark = "snapcn",
  logo = SNAPCN_MARK,
  font,
  wordmarkColor,
  wordmarkTracking = -0.03,
  backdrop,
  theme,
  mode,
}) => {
  const c = useSnapCnTheme(theme, mode);
  const { width, height } = useVideoConfig();
  const frame = Math.min(FRAMES - 1, Math.floor(t * RATE + 1e-6));
  const family = resolveFont(font) ?? INTER_TIGHT;
  const px = Math.max(width / STAGE_W, height / STAGE_H);
  const words = lines.flat();
  // ponytail: width by letter count, not measured; the source wordmark has six letters
  const lockupShift = -0.28 * LOGO.wordSize * (wordmark.length - 6);
  const mark = pose(LOGO.mark, frame);
  const word = pose(LOGO.word, frame);
  const [head, tail] = word
    ? reveal(wordmark, word[1] ?? 0, word[2] ?? 0)
    : ["", ""];
  const scale = LOGO.size / Math.max(logo.width, logo.height);

  return (
    <AbsoluteFill
      style={{ background: backdrop ?? c.background, overflow: "hidden" }}
    >
      <div
        style={{
          position: "absolute",
          left: (width - STAGE_W * px) / 2,
          top: (height - STAGE_H * px) / 2,
          width: STAGE_W,
          height: STAGE_H,
          transform: `scale(${px})`,
          transformOrigin: "0 0",
        }}
      >
        {TILES.map((tile) => {
          const k = pose(tile.keys, frame);
          if (!k || frame > tile.until) return null;
          const [, pic = 0, x = 0, y = 0, w = 0, h = 0] = k;
          const [bx = 0, by = 0, bw = 0, bh = 0] = k.slice(6);
          return (
            // Unit box scaled up: left/top/width/height would snap to device pixels.
            <div
              key={tile.keys[0]?.[1]}
              style={{
                position: "absolute",
                left: 0,
                top: 0,
                width: UNIT,
                height: (UNIT * h) / w,
                overflow: "hidden",
                opacity: tile.opacity,
                transformOrigin: "0 0",
                transform: `translate(${x}px, ${y}px) scale(${w / UNIT})`,
              }}
            >
              <Img
                src={images[pic % Math.max(1, images.length)] ?? ""}
                style={{
                  position: "absolute",
                  left: `${((bx - x) / w) * 100}%`,
                  top: `${((by - y) / h) * 100}%`,
                  width: `${(bw / w) * 100}%`,
                  height: `${(bh / h) * 100}%`,
                  maxWidth: "none",
                  objectFit: "cover",
                }}
              />
            </div>
          );
        })}

        <svg
          viewBox={`0 0 ${STAGE_W} ${STAGE_H}`}
          width={STAGE_W}
          height={STAGE_H}
          style={{ position: "absolute", inset: 0 }}
          aria-hidden
        >
          {TILES.map((tile, i) => {
            const k = pose(tile.keys, frame);
            if (!k || frame > tile.until || (k[1] ?? 0) > 6) return null;
            const [, , x = 0, y = 0, , h = 0] = k;
            return (
              <g key={tile.keys[0]?.[1]} opacity={tile.opacity}>
                <circle
                  cx={x + 6}
                  cy={y + h + 18}
                  r={4.5}
                  fill={c.foreground}
                  opacity={0.5}
                />
                <text
                  x={x + 19}
                  y={y + h + 23}
                  fill={c.foreground}
                  opacity={0.45}
                  style={{
                    fontFamily: family,
                    fontSize: 15,
                    fontWeight: 500,
                    textRendering: "geometricPrecision",
                  }}
                >
                  {captions[i]}
                </text>
              </g>
            );
          })}
          <Title
            frame={frame}
            words={words}
            fill={c.foreground}
            font={family}
          />
          {mark ? (
            <g
              transform={`translate(${(mark[1] ?? 0) + lockupShift} ${mark[2] ?? 0}) scale(${scale})`}
            >
              <title>{wordmark}</title>
              {logo.shapes.map((d) => (
                <path key={d} d={d} fill={c.primary} fillRule="evenodd" />
              ))}
            </g>
          ) : null}
          {word ? (
            <text
              x={(word[3] ?? 0) + lockupShift}
              y={word[4]}
              fill={wordmarkColor ?? c.foreground}
              style={{
                fontFamily: family,
                fontWeight: 600,
                fontSize: LOGO.wordSize,
                letterSpacing: `${wordmarkTracking}em`,
                textRendering: "geometricPrecision",
              }}
            >
              {head}
              {tail ? <tspan dx={LOGO.gap}>{tail}</tspan> : null}
            </text>
          ) : null}
        </svg>
      </div>
    </AbsoluteFill>
  );
};

export const GatherLockup: React.FC<GatherLockupProps> = ({
  speed = 1,
  ...props
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return <GatherLockupScene {...props} t={(frame * speed) / fps} />;
};

export default GatherLockup;
