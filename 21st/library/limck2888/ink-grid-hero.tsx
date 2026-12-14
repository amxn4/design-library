"use client";

import * as React from "react";

/* -------------------------------------------------------------------------- */
/*  InkGridHero                                                               */
/*  Watercolour-ink hero section. A WebGL shader paints a slowly drifting     */
/*  ink bloom on textured paper, with a pixel grid in the top-left corner     */
/*  whose cells flicker on and off independently.                             */
/*  Zero dependencies beyond React + Tailwind.                                */
/* -------------------------------------------------------------------------- */

export interface InkGridHeroProps {
  /** Optional content layered over the artwork (headline, buttons, etc.) */
  children?: React.ReactNode;
  /* colours (any CSS colour) */
  paperColor?: string;
  inkColor?: string;
  inkMidColor?: string;
  inkLightColor?: string;
  blushColor?: string;
  gridColor?: string;
  /* ink */
  /** Size of the bloom. 1 = default, 0.6 small, 1.5 large */
  inkSpread?: number;
  /** Drift speed multiplier. 0 freezes the ink */
  inkSpeed?: number;
  /** Strength of the pink bleed, 0 to 1 */
  blushAmount?: number;
  /** Paper + pigment grain, 0 to 2 */
  grain?: number;
  /* grid */
  showGrid?: boolean;
  /** Average ms between each cell's on/off flicker */
  gridInterval?: number;
  /** Share of cells lit at any moment, 0 to 1 */
  gridDensity?: number;
  className?: string;
}

/* Colours sampled from the reference artwork */
const PALETTE = {
  paper: "#F9F8F3",
  inkCore: "#1E2448",
  inkMid: "#3C4E80",
  inkLight: "#A9B8CE",
  blush: "#D3A3AB",
};

const VERT = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

const FRAG = `
precision highp float;

uniform vec2  uRes;     // canvas size in px
uniform vec4  uBox;     // composition box: x, y(bottom, gl space), w, h  (px)
uniform float uTime;
uniform float uClock;   // real seconds (for cell flicker)
uniform float uStep;    // avg seconds between a cell's flickers
uniform float uDpr;
uniform vec3  PAPER, INK_CORE, INK_MID, INK_LIGHT, BLUSH, GRID_COL;
uniform float uSpread, uBlush, uGrain, uShowGrid, uDensity;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x),
             mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}

float fbm(vec2 p) {
  float v = 0.0, a = 0.5;
  mat2 r = mat2(0.8, -0.6, 0.6, 0.8);
  for (int i = 0; i < 5; i++) { v += a * noise(p); p = r * p * 2.03 + 11.7; a *= 0.5; }
  return v;
}

void main() {
  // composition space: p.x 0..1 across box, p.y 0..1 top -> bottom
  vec2 p = (gl_FragCoord.xy - uBox.xy) / uBox.zw;
  p.y = 1.0 - p.y;
  float aspect = uBox.z / uBox.w;          // ~0.75 (portrait)
  vec2 sp = vec2(p.x * aspect, p.y);         // square units (box height = 1)

  float t = uTime;

  // ---------- paper grain (screen-space, stable across resize) ----------
  vec2 px = gl_FragCoord.xy / uDpr;
  float grain  = noise(px * 0.9) * 0.6 + noise(px * 2.3) * 0.4;
  float fibre  = fbm(px * 0.035);
  vec3 col = PAPER * (1.0 - (0.018 * fibre + 0.03 * grain) * uGrain);

  // ---------- ink bloom ----------
  // slow domain warp = liquid drift
  vec2 w1 = vec2(fbm(sp * 2.2 + vec2( 0.05 * t, -0.03 * t)),
                 fbm(sp * 2.2 + vec2(5.2 - 0.04 * t, 1.3 + 0.02 * t)));
  vec2 w2 = vec2(fbm(sp * 4.0 + w1 * 1.6 + vec2(1.7, 9.2) + 0.06 * t),
                 fbm(sp * 4.0 + w1 * 1.6 + vec2(8.3, 2.8) - 0.05 * t));

  vec2 q = sp - vec2(0.285, 0.520);
  q += (w2 - 0.5) * 0.16;
  // breathe
  q *= 1.0 + 0.025 * sin(t * 0.35);

  float a = 0.80;                               // tilt: top-left -> bottom-right
  vec2 dir = vec2(cos(a), sin(a));
  vec2 r = vec2(dot(q, dir), dot(q, vec2(-dir.y, dir.x)));
  float e = length(r / (vec2(0.380, 0.215) * uSpread));
  e += (fbm(sp * 5.0 - w1 * 2.0 + 0.07 * t) - 0.5) * 0.55;   // ragged edge

  float d = 1.0 - smoothstep(0.15, 1.45, e);

  // denser pooling toward upper-left of the bloom
  vec2 cq = sp - vec2(0.215, 0.410) + (w1 - 0.5) * 0.08;
  vec2 cr = vec2(0.19, 0.14) * uSpread;
  float core = exp(-dot(cq / cr, cq / cr));
  float dens = d * (0.55 + 0.55 * core);

  // the hard vertical edge continuing the grid's left side
  float edgeX = 0.0474;
  float clipTop = step(sp.y, 0.47);
  float hardEdge = smoothstep(edgeX - 0.0015, edgeX + 0.0015, sp.x);
  float softEdge = smoothstep(edgeX - 0.02, edgeX + 0.03, sp.x);
  dens *= mix(softEdge, hardEdge, clipTop);

  // granulation: pigment settles into paper tooth
  float speck = hash(floor(px * 0.9));
  float gran = noise(px * 1.4) * 0.45 + noise(px * 0.45) * 0.35 + speck * 0.2;
  dens *= mix(1.0, 0.62 + 0.76 * gran, clamp(uGrain, 0.0, 2.0));
  dens = clamp(dens, 0.0, 1.0);

  // ink colour by density
  vec3 ink = mix(INK_LIGHT, INK_MID, smoothstep(0.08, 0.55, dens));
  ink = mix(ink, INK_CORE, smoothstep(0.50, 1.0, dens));

  // blush bleeding at the lower-right tip
  vec2 bq = sp - vec2(0.535, 0.735) + (w1 - 0.5) * 0.10;
  float blush = exp(-dot(bq / vec2(0.17, 0.10), bq / vec2(0.17, 0.10)));
  blush *= smoothstep(0.0, 0.25, d) * (1.0 - smoothstep(0.35, 0.8, dens));
  ink = mix(ink, BLUSH, blush * uBlush);
  float cover = smoothstep(0.0, 0.35, dens) + blush * 0.5 * uBlush;

  col = mix(col, ink * (1.0 - 0.06 * grain * uGrain), clamp(cover, 0.0, 1.0));

  // ---------- pixel grid ----------
  float cell = 0.0376;
  vec2 go = vec2(edgeX, 0.086);
  vec2 gp = (sp - go) / cell;
  vec2 id = floor(gp);
  if (uShowGrid > 0.5 && gp.x >= 0.0 && gp.y >= 0.0 && id.x < 8.0 && id.y < 7.0) {
    float rnd = hash(id + 3.1);
    float right = pow(1.0 - id.x / 8.0, 1.35);
    float down  = 0.35 + 0.65 * smoothstep(0.0, 4.0, id.y);
    float aCell = clamp(right * down * (0.35 + 1.15 * rnd), 0.0, 0.92);
    if (id.y < 1.0) aCell *= 0.35;
    // faint seams between cells
    vec2 f = fract(gp);
    float seam = 1.0 - 0.12 * (1.0 - smoothstep(0.0, 0.04, min(min(f.x, f.y), min(1.0 - f.x, 1.0 - f.y))));
    vec3 gcol = mix(GRID_COL, INK_CORE, rnd * right * 0.7);
    // each cell flickers on its own random clock
    float rate = mix(0.6, 1.6, hash(id + 7.7)) / uStep;
    float k = floor(uClock * rate + hash(id + 1.3) * 10.0);
    float on = step(1.0 - uDensity, hash(id + vec2(k * 0.137, k * 0.071) + 2.9));
    float ga = aCell * on * (0.75 + 0.5 * gran) * seam;
    col = mix(col, gcol, clamp(ga, 0.0, 1.0));
  }

  gl_FragColor = vec4(col, 1.0);
}
`;

type Settings = Required<Omit<InkGridHeroProps, "children" | "className">>;

const DEFAULTS: Settings = {
  paperColor: PALETTE.paper,
  inkColor: PALETTE.inkCore,
  inkMidColor: "#4A5C87",
  inkLightColor: "#C2CCD8",
  blushColor: PALETTE.blush,
  gridColor: "#546992",
  inkSpread: 1,
  inkSpeed: 1,
  blushAmount: 0.7,
  grain: 1,
  showGrid: true,
  gridInterval: 600,
  gridDensity: 0.65,
};

/** Parse any CSS colour to 0..1 RGB */
let colorCtx: CanvasRenderingContext2D | null = null;
function toRGB(color: string, fallback: string): [number, number, number] {
  if (typeof document === "undefined") return [0, 0, 0];
  colorCtx ??= document.createElement("canvas").getContext("2d");
  if (!colorCtx) return [0, 0, 0];
  colorCtx.fillStyle = fallback;
  colorCtx.fillStyle = color;
  const v = colorCtx.fillStyle; // "#rrggbb" or "rgba(r, g, b, a)"
  if (v.startsWith("#")) {
    const n = parseInt(v.slice(1), 16);
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  }
  const m = v.match(/[\d.]+/g) ?? ["0", "0", "0"];
  return [+m[0] / 255, +m[1] / 255, +m[2] / 255];
}

function useInkCanvas(
  canvasRef: React.RefObject<HTMLCanvasElement | null>,
  settings: Settings,
) {
  // live settings: read every frame, so changing props never restarts WebGL
  const live = React.useRef(settings);
  live.current = settings;
  const redraw = React.useRef<() => void>(() => {});

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext("webgl", { antialias: false, premultipliedAlpha: false });
    if (!gl) return; // CSS fallback background stays visible

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        console.error(gl.getShaderInfoLog(s));
      }
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "aPos");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const U = (n: string) => gl.getUniformLocation(prog, n);
    const u = {
      res: U("uRes"), box: U("uBox"), time: U("uTime"), clock: U("uClock"),
      step: U("uStep"), dpr: U("uDpr"), spread: U("uSpread"), blush: U("uBlush"),
      grain: U("uGrain"), showGrid: U("uShowGrid"), density: U("uDensity"),
      paper: U("PAPER"), core: U("INK_CORE"), mid: U("INK_MID"),
      light: U("INK_LIGHT"), blushCol: U("BLUSH"), grid: U("GRID_COL"),
    };

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let visible = true;
    let last = performance.now();
    let inkT = 12; // accumulated so changing speed never jumps
    const start = last;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);

      // composition box keeps the artwork's portrait ratio (500 x 665),
      // shifted so the grid + ink edge sits flush on the left
      const ratio = 500 / 665;
      const bw = w >= 768 ? h * ratio : w * 1.05;
      const bh = bw / ratio;
      const bx = -0.0474 * bh;
      gl.uniform2f(u.res, canvas.width, canvas.height);
      gl.uniform4f(u.box, bx * dpr, (h - bh) * dpr, bw * dpr, bh * dpr);
      gl.uniform1f(u.dpr, dpr);
    };

    const draw = (now: number) => {
      const s = live.current;
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      if (!reduced) inkT += dt * s.inkSpeed;
      gl.uniform1f(u.time, inkT);
      gl.uniform1f(u.clock, reduced ? 0 : (now - start) / 1000);
      gl.uniform1f(u.step, Math.max(s.gridInterval, 60) / 1000);
      gl.uniform1f(u.spread, Math.max(s.inkSpread, 0.2));
      gl.uniform1f(u.blush, s.blushAmount);
      gl.uniform1f(u.grain, s.grain);
      gl.uniform1f(u.showGrid, s.showGrid ? 1 : 0);
      gl.uniform1f(u.density, Math.min(Math.max(s.gridDensity, 0), 1));
      gl.uniform3fv(u.paper, toRGB(s.paperColor, DEFAULTS.paperColor));
      gl.uniform3fv(u.core, toRGB(s.inkColor, DEFAULTS.inkColor));
      gl.uniform3fv(u.mid, toRGB(s.inkMidColor, DEFAULTS.inkMidColor));
      gl.uniform3fv(u.light, toRGB(s.inkLightColor, DEFAULTS.inkLightColor));
      gl.uniform3fv(u.blushCol, toRGB(s.blushColor, DEFAULTS.blushColor));
      gl.uniform3fv(u.grid, toRGB(s.gridColor, DEFAULTS.gridColor));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const loop = (now: number) => {
      draw(now);
      if (visible) raf = requestAnimationFrame(loop);
    };
    const kick = () => {
      cancelAnimationFrame(raf);
      if (reduced) draw(performance.now());
      else if (visible) raf = requestAnimationFrame(loop);
    };
    redraw.current = () => {
      if (reduced) draw(performance.now());
    };

    const ro = new ResizeObserver(() => {
      resize();
      if (reduced) draw(performance.now());
    });
    ro.observe(canvas);

    // pause when off-screen
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      last = performance.now();
      kick();
    });
    io.observe(canvas);

    resize();
    kick();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      gl.deleteProgram(prog);
      gl.deleteBuffer(buf);
    };
  }, [canvasRef]);

  // still frame (reduced motion) still reflects prop changes
  React.useEffect(() => {
    redraw.current();
  });
}

export function InkGridHero({ children, className = "", ...props }: InkGridHeroProps) {
  const settings = { ...DEFAULTS } as Settings;
  for (const k of Object.keys(props) as (keyof Settings)[]) {
    if (props[k] !== undefined) (settings as Record<string, unknown>)[k] = props[k];
  }
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  useInkCanvas(canvasRef, settings);

  return (
    <section
      className={`relative isolate min-h-[100svh] w-full overflow-hidden ${className}`}
      style={{ backgroundColor: settings.paperColor }}
    >
      <canvas
        ref={canvasRef}
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 h-full w-full"
      />
      {children}
    </section>
  );
}

export { PALETTE as inkGridHeroPalette };
export default InkGridHero;
