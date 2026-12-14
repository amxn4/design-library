import type { CSSProperties } from "react";
import { useId, useMemo } from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";

// ---- inlined from snapcn registry: cut-lockup/data.ts ----
// Cut Lockup · snapcn — https://snapcn.dev/docs/scenes/cut-lockup
/** The snapcn mark + "snapcn" (Poppins 600) as outlines: one path per glyph, so the
 * construction beat can draw each one and put a dot on every anchor. */
export const SNAPCN_LOGO = {
  width: 4637.1,
  height: 861,
  shapes: [
    "M92.2 44.6C66.0 51.0 44.4 67.9 32.7 91.1C23.3 109.8 23.5 104.2 23.5 284.9C23.5 442.1 23.6 450.7 26.4 459.0C34.0 482.0 49.6 494.3 78.2 500.0C93.9 503.1 98.1 505.1 107.3 513.6C115.6 521.2 118.9 530.6 118.9 546.7C119.1 565.7 125.5 577.4 139.7 584.9L147.9 589.1L301.2 589.6C439.4 590.1 455.5 589.8 464.3 587.6C476.0 584.3 485.1 577.1 491.0 565.8L495.3 557.8L495.7 508.6C496.0 481.5 496.0 455.0 495.7 450.0L495.3 440.6L490.4 448.5C484.8 457.7 474.6 466.5 463.8 471.3L456.1 474.9L329.4 475.4C236.9 475.7 200.3 475.4 194.0 474.1C174.0 469.8 153.7 455.2 143.2 437.5C133.0 420.3 132.9 417.5 133.3 308.3L133.8 210.5L137.5 201.4C144.4 184.0 160.5 168.5 179.8 160.9L188.6 157.3L318.4 156.8C445.0 156.5 448.5 156.5 458.5 159.6C471.0 163.5 481.8 171.2 489.5 181.8L495.3 190.0L495.7 137.7C496.2 80.3 495.3 72.3 487.0 60.4C482.3 53.5 471.6 46.2 463.2 43.8C459.7 42.9 391.7 42.2 279.3 42.4C134.9 42.6 99.2 42.9 92.2 44.6ZM594.6 173.2C543.5 203.9 501.0 229.7 500.4 230.7C499.8 231.6 499.3 270.4 499.6 316.7L500.0 401.2L522.6 415.5C535.2 423.3 555.2 435.8 567.2 443.1C579.3 450.5 611.5 470.4 638.7 487.3C666.0 504.2 689.8 517.9 691.5 517.9C693.2 517.9 695.7 516.9 697.0 515.4C699.1 513.3 699.5 493.4 699.5 319.2C699.5 197.0 698.8 123.9 697.9 121.4C696.8 118.3 695.4 117.4 692.1 117.4C689.3 117.5 655.8 136.6 594.6 173.2Z",
    "M915.1 422.0L1056.1 422.0Q1060.1 454.0 1087.6 475.0Q1115.1 496.0 1156.1 496.0Q1196.1 496.0 1218.6 480.0Q1241.1 464.0 1241.1 439.0Q1241.1 412.0 1213.6 398.5Q1186.1 385.0 1126.1 369.0Q1064.1 354.0 1024.6 338.0Q985.1 322.0 956.6 289.0Q928.1 256.0 928.1 200.0Q928.1 154.0 954.6 116.0Q981.1 78.0 1030.6 56.0Q1080.1 34.0 1147.1 34.0Q1246.1 34.0 1305.1 83.5Q1364.1 133.0 1370.1 217.0L1236.1 217.0Q1233.1 184.0 1208.6 164.5Q1184.1 145.0 1143.1 145.0Q1105.1 145.0 1084.6 159.0Q1064.1 173.0 1064.1 198.0Q1064.1 226.0 1092.1 240.5Q1120.1 255.0 1179.1 270.0Q1239.1 285.0 1278.1 301.0Q1317.1 317.0 1345.6 350.5Q1374.1 384.0 1375.1 439.0Q1375.1 487.0 1348.6 525.0Q1322.1 563.0 1272.6 584.5Q1223.1 606.0 1157.1 606.0Q1089.1 606.0 1035.1 581.5Q981.1 557.0 949.6 515.0Q918.1 473.0 915.1 422.0Z",
    "M2018.1 272.0L2018.1 597.0L1878.1 597.0L1878.1 291.0Q1878.1 225.0 1845.1 189.5Q1812.1 154.0 1755.1 154.0Q1697.1 154.0 1663.6 189.5Q1630.1 225.0 1630.1 291.0L1630.1 597.0L1490.1 597.0L1490.1 43.0L1630.1 43.0L1630.1 112.0Q1658.1 76.0 1701.6 55.5Q1745.1 35.0 1797.1 35.0Q1896.1 35.0 1957.1 97.5Q2018.1 160.0 2018.1 272.0Z",
    "M2368.1 34.0Q2430.1 34.0 2476.6 59.0Q2523.1 84.0 2551.1 122.0L2551.1 43.0L2692.1 43.0L2692.1 597.0L2551.1 597.0L2551.1 516.0Q2524.1 555.0 2476.6 580.5Q2429.1 606.0 2367.1 606.0Q2297.1 606.0 2239.6 570.0Q2182.1 534.0 2148.6 468.5Q2115.1 403.0 2115.1 318.0Q2115.1 234.0 2148.6 169.0Q2182.1 104.0 2239.6 69.0Q2297.1 34.0 2368.1 34.0ZM2404.1 157.0Q2365.1 157.0 2332.1 176.0Q2299.1 195.0 2278.6 231.5Q2258.1 268.0 2258.1 318.0Q2258.1 368.0 2278.6 405.5Q2299.1 443.0 2332.6 463.0Q2366.1 483.0 2404.1 483.0Q2443.1 483.0 2477.1 463.5Q2511.1 444.0 2531.1 407.5Q2551.1 371.0 2551.1 320.0Q2551.1 269.0 2531.1 232.5Q2511.1 196.0 2477.1 176.5Q2443.1 157.0 2404.1 157.0Z",
    "M3152.1 34.0Q3223.1 34.0 3280.6 69.0Q3338.1 104.0 3371.6 168.5Q3405.1 233.0 3405.1 318.0Q3405.1 403.0 3371.6 468.5Q3338.1 534.0 3280.6 570.0Q3223.1 606.0 3152.1 606.0Q3091.1 606.0 3044.6 581.0Q2998.1 556.0 2969.1 518.0L2969.1 861.0L2829.1 861.0L2829.1 43.0L2969.1 43.0L2969.1 123.0Q2996.1 85.0 3043.6 59.5Q3091.1 34.0 3152.1 34.0ZM3115.1 157.0Q3077.1 157.0 3043.6 176.5Q3010.1 196.0 2989.6 233.0Q2969.1 270.0 2969.1 320.0Q2969.1 370.0 2989.6 407.0Q3010.1 444.0 3043.6 463.5Q3077.1 483.0 3115.1 483.0Q3154.1 483.0 3187.6 463.0Q3221.1 443.0 3241.6 406.0Q3262.1 369.0 3262.1 318.0Q3262.1 268.0 3241.6 231.5Q3221.1 195.0 3187.6 176.0Q3154.1 157.0 3115.1 157.0Z",
    "M3745.1 34.0Q3848.1 34.0 3915.6 85.5Q3983.1 137.0 4006.1 230.0L3855.1 230.0Q3843.1 194.0 3814.6 173.5Q3786.1 153.0 3744.1 153.0Q3684.1 153.0 3649.1 196.5Q3614.1 240.0 3614.1 320.0Q3614.1 399.0 3649.1 442.5Q3684.1 486.0 3744.1 486.0Q3829.1 486.0 3855.1 410.0L4006.1 410.0Q3983.1 500.0 3915.1 553.0Q3847.1 606.0 3745.1 606.0Q3665.1 606.0 3603.1 570.5Q3541.1 535.0 3506.1 470.5Q3471.1 406.0 3471.1 320.0Q3471.1 234.0 3506.1 169.5Q3541.1 105.0 3603.1 69.5Q3665.1 34.0 3745.1 34.0Z",
    "M4637.1 272.0L4637.1 597.0L4497.1 597.0L4497.1 291.0Q4497.1 225.0 4464.1 189.5Q4431.1 154.0 4374.1 154.0Q4316.1 154.0 4282.6 189.5Q4249.1 225.0 4249.1 291.0L4249.1 597.0L4109.1 597.0L4109.1 43.0L4249.1 43.0L4249.1 112.0Q4277.1 76.0 4320.6 55.5Q4364.1 35.0 4416.1 35.0Q4515.1 35.0 4576.1 97.5Q4637.1 160.0 4637.1 272.0Z",
  ],
};

// ---- cut-lockup ----
// Cut Lockup · snapcn — https://snapcn.dev/docs/scenes/cut-lockup


/**
 * Cut Lockup — a logo in hard cuts. It lands huge on grid paper and steps down
 * in three cuts, pushes in, cuts to night where its construction lines draw
 * themselves, then a paper panel wipes up onto the resting lockup.
 *
 * Every default is measured frame by frame off a 714x390 screen recording at
 * 30fps ("ref px"); the stage maps that box onto the composition by width.
 */

export const REF_W = 714;
export const REF_H = 390;

export interface LogoArt {
  /** viewBox width/height of `shapes`. */
  width: number;
  height: number;
  /** SVG path data, one entry per shape. Each subpath is drawn as its own construction line. */
  shapes: string[];
}

export interface CutStep {
  /** Frame the cut lands on. */
  from: number;
  /** Logo width, as a multiple of the resting width (`size`). */
  scale: number;
  /** Centre offset in logo widths (the huge first cut sits off-centre). */
  x?: number;
  y?: number;
  /** Horizontal drift, logo widths per frame. */
  drift?: number;
}

/** Piecewise-linear lookup over [frame, value] pairs, held at the ends. */
export const track = (
  pts: readonly (readonly [number, number])[],
  t: number,
) => {
  if (t <= pts[0]![0]) return pts[0]![1];
  for (let i = 1; i < pts.length; i++) {
    const [t1, v1] = pts[i]!;
    const [t0, v0] = pts[i - 1]!;
    if (t <= t1) return v0 + ((v1 - v0) * (t - t0)) / (t1 - t0);
  }
  return pts[pts.length - 1]![1];
};

/**
 * Split SVG path data into absolute subpaths and collect each one's anchor points
 * (segment end points) — the dots of the construction view.
 */
export const splitPath = (d: string) => {
  const toks = d.match(/[a-zA-Z]|-?(?:\d*\.\d+|\d+)(?:e-?\d+)?/g) ?? [];
  const subs: { d: string; dots: [number, number][]; minX: number }[] = [];
  let i = 0;
  let cmd = "";
  let x = 0;
  let y = 0;
  let sx = 0;
  let sy = 0;
  let cur: { d: string[]; dots: [number, number][] } | null = null;
  const n = () => Number(toks[i++]);
  const flush = () => {
    if (cur)
      subs.push({
        d: cur.d.join(""),
        dots: cur.dots,
        minX: Math.min(...cur.dots.map((p) => p[0])),
      });
    cur = null;
  };
  const f = (v: number) => +v.toFixed(2);
  while (i < toks.length) {
    if (/[a-zA-Z]/.test(toks[i]!)) cmd = toks[i++]!;
    const rel = cmd === cmd.toLowerCase();
    const C = cmd.toUpperCase();
    const ox = rel ? x : 0;
    const oy = rel ? y : 0;
    if (C === "Z") {
      cur?.d.push("Z");
      x = sx;
      y = sy;
      flush();
      continue;
    }
    if (C === "M") {
      flush();
      x = ox + n();
      y = oy + n();
      sx = x;
      sy = y;
      cur = { d: [`M${f(x)} ${f(y)}`], dots: [[x, y]] };
      cmd = rel ? "l" : "L";
      continue;
    }
    if (!cur) cur = { d: [`M${f(x)} ${f(y)}`], dots: [[x, y]] };
    if (C === "L" || C === "T") {
      x = ox + n();
      y = oy + n();
      cur.d.push(`L${f(x)} ${f(y)}`);
    } else if (C === "H") {
      x = ox + n();
      cur.d.push(`L${f(x)} ${f(y)}`);
    } else if (C === "V") {
      y = oy + n();
      cur.d.push(`L${f(x)} ${f(y)}`);
    } else if (C === "C") {
      const p = [ox + n(), oy + n(), ox + n(), oy + n(), ox + n(), oy + n()];
      [x, y] = [p[4]!, p[5]!];
      cur.d.push(`C${p.map(f).join(" ")}`);
    } else if (C === "S" || C === "Q") {
      const p = [ox + n(), oy + n(), ox + n(), oy + n()];
      [x, y] = [p[2]!, p[3]!];
      cur.d.push(`${C}${p.map(f).join(" ")}`);
    } else if (C === "A") {
      const p = [n(), n(), n(), n(), n(), ox + n(), oy + n()];
      [x, y] = [p[5]!, p[6]!];
      cur.d.push(`A${p.join(" ")}`);
    } else {
      i++;
      continue;
    }
    // a closing segment that lands back on the start is not a new anchor
    if (Math.hypot(x - sx, y - sy) > 1e-6) cur.dots.push([x, y]);
  }
  flush();
  return subs;
};

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

export interface CutLockupProps {
  /** Your logo as SVG paths. Defaults to the snapcn mark + wordmark. */
  logo?: LogoArt;
  /** Resting logo width as a fraction of the frame width. */
  size?: number;

  /** Logo ink on paper. */
  ink?: string;
  /** Paper: left edge, middle, right edge. */
  paper?: [string, string, string];
  /** Grid-paper lines on the left of the paper; pitch in ref px. */
  grid?: { color: string; pitch: number; width: number };
  /** Edge roughness of the printed logo, ref px (0 = clean vector edges). */
  roughness?: number;

  /** The hard cuts on paper, in order. */
  steps?: CutStep[];
  /** Push-in before the cut to night: [frame, scale multiplier]. */
  push?: [number, number][];

  /** Night: background, construction line and anchor dot colours. */
  night?: string;
  line?: string;
  dot?: string;
  /** Frame the cut to night lands on, and the logo scale there. */
  nightAt?: number;
  nightScale?: number;
  /** Construction drawing: frames per shape, and the left-to-right spread across the logo. */
  drawFrames?: number;
  drawSpread?: number;

  /** Paper wipe: [frame, top edge as a fraction of the height]. */
  wipe?: [number, number][];
  /** Paper after the wipe, and the logo scale on it. */
  endPaper?: string;
  endScale?: number;

  speed?: number;
}

export const CutLockup = ({
  logo = SNAPCN_LOGO,
  size = 0.2335,
  ink = "#1f1f1f",
  paper = ["#f6f6f6", "#f8f8f8", "#fcfcfc"],
  grid = { color: "rgba(0,0,0,0.014)", pitch: 22, width: 1 },
  roughness = 0.35,
  steps = [
    { from: 0, scale: 9.525, x: 0.11536, y: -0.00035, drift: -0.0001655 },
    { from: 8, scale: 4.6105, x: 0.01566, y: 0.00175 },
    { from: 18, scale: 3.0057, x: -0.003 },
    { from: 28, scale: 1, x: -0.0083, y: 0.00126 },
  ],
  push = [
    [36, 1],
    [37, 1.0006],
    [38, 1.0048],
    [39, 1.0087],
    [40, 1.0162],
    [41, 1.0313],
    [42, 1.0703],
  ],
  night = "#242424",
  line = "rgba(255,255,255,0.11)",
  dot = "rgba(255,255,255,0.22)",
  nightAt = 43,
  nightScale = 1.154,
  drawFrames = 7,
  drawSpread = 22,
  wipe = [
    [91, 1],
    [92, 386 / 390],
    [93, 376 / 390],
    [94, 360 / 390],
    [95, 334 / 390],
    [96, 277 / 390],
    [97, 114 / 390],
    [98, 57 / 390],
    [99, 31 / 390],
    [100, 15 / 390],
    [101, 5 / 390],
    [102, 0],
  ],
  endPaper = "#f8f8f8",
  endScale = 1.1894,
  speed = 1,
}: CutLockupProps) => {
  const fr = useCurrentFrame() * speed;
  const { width, height } = useVideoConfig();
  const id = useId().replace(/:/g, "");
  const u = width / REF_W; // px per ref px
  const restW = size * width;

  const subs = useMemo(
    () =>
      logo.shapes.flatMap((d) => splitPath(d)).sort((a, b) => a.minX - b.minX),
    [logo],
  );

  // Logo placement: centre offset (logo widths) and scale (× resting width).
  const place = (scale: number, x = 0, y = 0) => {
    const w = restW * scale;
    const k = w / logo.width;
    const cx = width / 2 + x * w;
    const cy = height / 2 + y * w;
    return {
      k,
      transform: `translate(${cx} ${cy}) scale(${k}) translate(${-logo.width / 2} ${-logo.height / 2})`,
    };
  };

  const rough = (
    <filter
      id={`${id}r`}
      x="-5%"
      y="-5%"
      width="110%"
      height="110%"
      filterUnits="objectBoundingBox"
    >
      <feTurbulence
        type="fractalNoise"
        baseFrequency={0.55 / u}
        numOctaves={1}
        seed={3}
      />
      <feDisplacementMap
        in="SourceGraphic"
        scale={roughness * u * 2}
        xChannelSelector="R"
        yChannelSelector="G"
      />
    </filter>
  );
  const fillLogo = (
    scale: number,
    x: number | undefined,
    y: number | undefined,
    fill: string,
  ) => {
    const p = place(scale, x, y);
    return (
      <svg
        width={width}
        height={height}
        style={{ position: "absolute", inset: 0, overflow: "visible" }}
      >
        <defs>{rough}</defs>
        <g filter={roughness > 0 ? `url(#${id}r)` : undefined}>
          <g transform={p.transform}>
            <path d={logo.shapes.join(" ")} fill={fill} fillRule="evenodd" />
          </g>
        </g>
      </svg>
    );
  };

  const paperBg: CSSProperties = {
    background: `linear-gradient(to right, ${paper[0]}, ${paper[1]} 45%, ${paper[2]})`,
  };
  const gridBg: CSSProperties = {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: 200 * u,
    backgroundImage: `repeating-linear-gradient(to right, ${grid.color} 0 ${grid.width * u}px, transparent ${grid.width * u}px ${grid.pitch * u}px), repeating-linear-gradient(to bottom, ${grid.color} 0 ${grid.width * u}px, transparent ${grid.width * u}px ${grid.pitch * u}px)`,
    maskImage: "linear-gradient(to right, #000 85%, transparent)",
    WebkitMaskImage: "linear-gradient(to right, #000 85%, transparent)",
  };

  // ---- 1. hard cuts on paper
  if (fr < nightAt) {
    let s = steps[0]!;
    for (const st of steps) if (fr >= st.from) s = st;
    const m = track(push, fr);
    const x = (s.x ?? 0) + (s.drift ?? 0) * (fr - s.from);
    return (
      <AbsoluteFill style={paperBg}>
        <div style={gridBg} />
        {fillLogo(s.scale * (fr >= push[0]![0] ? m : 1), x, s.y, ink)}
      </AbsoluteFill>
    );
  }

  // ---- 2. night: construction lines, then the paper wipes up
  const p = place(nightScale, -0.0072, 0.0005);
  const sw = u / p.k;
  const span = Math.max(...subs.map((q) => q.minX)) || 1;
  const top = track(wipe, fr);
  return (
    <AbsoluteFill style={{ background: night }}>
      <svg
        width={width}
        height={height}
        style={{ position: "absolute", inset: 0 }}
      >
        <g transform={p.transform}>
          {subs.map((q) => {
            const a = clamp01(
              (fr - (nightAt + 1 + (q.minX / span) * drawSpread)) / drawFrames,
            );
            if (a <= 0) return null;
            return (
              <g key={q.d}>
                <path
                  d={q.d}
                  pathLength={1}
                  fill="none"
                  stroke={line}
                  strokeWidth={sw}
                  strokeDasharray={`${a} 1`}
                />
                {q.dots.map(([dx, dy], j) =>
                  a * q.dots.length > j ? (
                    <circle key={`${dx},${dy}`} cx={dx} cy={dy} r={1.1 * sw} fill={dot} />
                  ) : null,
                )}
              </g>
            );
          })}
        </g>
      </svg>
      {top < 1 && (
        <AbsoluteFill
          style={{
            background: endPaper,
            clipPath: `inset(${top * 100}% 0 0 0)`,
          }}
        >
          {fillLogo(endScale, -0.0072, 0.0004, ink)}
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

export default CutLockup;
