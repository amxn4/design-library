"use client";

import * as React from "react";

/**
 * ChromaSenseHero
 * Soft, grainy colour fields that glow on and off one by one.
 * Each colour sits inside a pair of wide brackets with a word (art, sense, imagine…).
 * When a colour fades out, its brackets stay behind, empty — a quiet "( )".
 * Landscape screens get a horizontal wave; portrait screens get a vertical zigzag.
 */

export interface ChromaSenseHeroProps {
  color1?: string;
  color2?: string;
  color3?: string;
  color4?: string;
  color5?: string;
  paperColor?: string;
  textColor?: string;
  /** Comma-separated, one word per colour (max 5 used). */
  words?: string;
  /** Small caption in the top-left corner. Empty string hides it. */
  caption?: string;
  /** Animation speed multiplier (0 = frozen). */
  speed?: number;
  /** Seconds for one full on → off → on cycle of a colour (at speed 1). */
  cycleSeconds?: number;
  /** Lowest opacity a colour reaches when it is "off" (0–1). */
  minOpacity?: number;
  /** Colour strength when fully "on" (0–1). */
  intensity?: number;
  /** Blob size multiplier. */
  blobSize?: number;
  /** Edge softness / blur multiplier. */
  softness?: number;
  /** Film grain amount (0–1). */
  grain?: number;
  /** Gentle drift of the colour fields. */
  drift?: number;
  /** false = all colours stay on. */
  animate?: boolean;
  showWords?: boolean;
  showBrackets?: boolean;
  showIndex?: boolean;
  className?: string;
  children?: React.ReactNode;
}

type Layout = { pos: [number, number][]; hw: number; hh: number };

// Positions are fractions of the hero box; hw/hh are blob half-sizes as a fraction of the smaller side.
const LANDSCAPE: Layout = {
  pos: [
    [0.13, 0.42],
    [0.31, 0.6],
    [0.5, 0.4],
    [0.69, 0.6],
    [0.87, 0.42],
  ],
  hw: 0.14,
  hh: 0.25,
};

const PORTRAIT: Layout = {
  pos: [
    [0.29, 0.18],
    [0.71, 0.34],
    [0.29, 0.5],
    [0.71, 0.66],
    [0.29, 0.82],
  ],
  hw: 0.2,
  hh: 0.31,
};

const clamp = (v: number, lo: number, hi: number) =>
  Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : lo;

function parseColor(input: string | undefined, fallback: [number, number, number]): [number, number, number] {
  if (!input || typeof input !== "string") return fallback;
  const s = input.trim();
  let m = s.match(/^#([0-9a-f]{3,8})$/i);
  if (m) {
    let h = m[1];
    if (h.length === 3 || h.length === 4) h = h.split("").map((c) => c + c).join("");
    const n = parseInt(h.slice(0, 6), 16);
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  }
  m = s.match(/^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/i);
  if (m) return [+m[1] / 255, +m[2] / 255, +m[3] / 255];
  return fallback;
}

const VERT = `
attribute vec2 a_pos;
void main(){ gl_Position = vec4(a_pos, 0.0, 1.0); }
`;

const FRAG = `
precision highp float;
uniform vec2 u_res;
uniform float u_time;
uniform vec3 u_paper;
uniform vec3 u_col[5];
uniform vec2 u_pos[5];
uniform float u_alpha[5];
uniform vec2 u_half;
uniform float u_soft;
uniform float u_grain;
uniform float u_drift;

float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){
  vec2 i = floor(p); vec2 f = fract(p);
  float a = hash(i), b = hash(i + vec2(1.0, 0.0)), c = hash(i + vec2(0.0, 1.0)), d = hash(i + vec2(1.0, 1.0));
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}
float fbm(vec2 p){ float v = 0.0; float a = 0.5; for (int i = 0; i < 4; i++){ v += a * noise(p); p *= 2.03; a *= 0.5; } return v; }

// signed distance to a rounded (capsule-like) box
float sdRound(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r; }

void main(){
  vec2 frag = gl_FragCoord.xy;
  vec2 uv = vec2(frag.x / u_res.x, 1.0 - frag.y / u_res.y);
  float m = min(u_res.x, u_res.y);
  vec3 col = u_paper;
  float t = u_time;

  for (int i = 0; i < 5; i++){
    float fi = float(i);
    vec2 c = u_pos[i] * u_res;
    c += u_drift * m * 0.018 * vec2(sin(t * 0.21 + fi * 1.7), cos(t * 0.17 + fi * 2.3));
    vec2 p = (vec2(uv.x * u_res.x, uv.y * u_res.y) - c) / m;
    // organic edge: warp by low-frequency noise
    vec2 w = vec2(fbm(p * 2.2 + fi * 7.1 + t * 0.05), fbm(p * 2.2 - fi * 3.3 - t * 0.04)) - 0.5;
    p += w * 0.08 * u_soft;
    float breathe = 1.0 + 0.025 * sin(t * 0.5 + fi);
    vec2 hb = u_half * breathe;
    float r = min(hb.x, hb.y) * 0.95;
    float d = sdRound(p, hb, r);
    float blur = 0.11 * u_soft + 0.001;
    float a = 1.0 - smoothstep(-blur * 0.9, blur * 1.15, d);
    a = a * a * (3.0 - 2.0 * a);
    a *= u_alpha[i];
    // subtle tonal variation inside each field
    vec3 bc = u_col[i] * (0.94 + 0.1 * fbm(p * 3.0 + fi));
    col = mix(col, bc, clamp(a, 0.0, 1.0));
  }

  // film grain
  float g = hash(frag + fract(t * 7.0) * 113.0) - 0.5;
  float g2 = hash(floor(frag / 2.0) + 17.0) - 0.5;
  col += (g * 0.75 + g2 * 0.35) * 0.14 * u_grain;
  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type);
  if (!s) return null;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    console.warn("ChromaSenseHero shader:", gl.getShaderInfoLog(s));
    gl.deleteShader(s);
    return null;
  }
  return s;
}

/** Opacity of colour i at animation time t: holds on, fades, holds off, fades back. */
function pulse(t: number, i: number, cycle: number, minO: number) {
  const phase = (t / cycle + i * 0.2 + i * i * 0.037) % 1;
  const s = 0.5 + 0.5 * Math.cos(phase * Math.PI * 2);
  const k = s * s * (3 - 2 * s); // ease
  const k2 = Math.min(1, Math.max(0, (k - 0.12) / 0.76));
  const eased = k2 * k2 * (3 - 2 * k2);
  return minO + (1 - minO) * eased;
}

export function ChromaSenseHero({
  color1 = "#DDAA58",
  color2 = "#8E956E",
  color3 = "#A9D7E3",
  color4 = "#DB6B3C",
  color5 = "#7080C2",
  paperColor = "#EFECE7",
  textColor = "#3B3A38",
  words = "art, sense, imagine, feel, wonder",
  caption = "a study in colour",
  speed = 1,
  cycleSeconds = 10,
  minOpacity = 0,
  intensity = 0.95,
  blobSize = 1,
  softness = 1,
  grain = 0.5,
  drift = 1,
  animate = true,
  showWords = true,
  showBrackets = true,
  showIndex = true,
  className = "",
  children,
}: ChromaSenseHeroProps) {
  const rootRef = React.useRef<HTMLDivElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const wordRefs = React.useRef<(HTMLSpanElement | null)[]>([]);
  const [dims, setDims] = React.useState({ w: 1440, h: 900 });
  const portrait = dims.h > dims.w * 1.05;

  const wordList = React.useMemo(() => {
    const list = String(words ?? "")
      .split(",")
      .map((w) => w.trim())
      .filter(Boolean)
      .slice(0, 5);
    while (list.length < 5) list.push("");
    return list;
  }, [words]);

  const props = {
    colors: [color1, color2, color3, color4, color5],
    paperColor,
    speed: clamp(speed, 0, 5),
    cycleSeconds: clamp(cycleSeconds, 2, 60),
    minOpacity: clamp(minOpacity, 0, 1),
    intensity: clamp(intensity, 0, 1),
    blobSize: clamp(blobSize, 0.3, 2),
    softness: clamp(softness, 0.1, 3),
    grain: clamp(grain, 0, 1),
    drift: clamp(drift, 0, 3),
    animate,
    portrait,
  };
  const propsRef = React.useRef(props);
  propsRef.current = props;

  // Pick layout from the hero's own aspect ratio (works inside any container).
  React.useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const update = () => {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) setDims({ w: r.width, h: r.height });
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => {
      ro.disconnect();
    };
  }, []);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    const root = rootRef.current;
    if (!canvas || !root) return;

    const reduce =
      typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    const gl = (canvas.getContext("webgl", { antialias: false, premultipliedAlpha: false }) ||
      canvas.getContext("experimental-webgl")) as WebGLRenderingContext | null;

    let raf = 0;
    let visible = true;
    let last = performance.now();
    let animT = 0;

    const applyWords = (alphas: number[]) => {
      for (let i = 0; i < 5; i++) {
        const el = wordRefs.current[i];
        if (el) el.style.opacity = String(0.12 + 0.88 * alphas[i]);
      }
    };

    const alphasAt = (t: number) => {
      const p = propsRef.current;
      return [0, 1, 2, 3, 4].map((i) =>
        p.animate && !reduce ? pulse(t, i, p.cycleSeconds, p.minOpacity) : 1
      );
    };

    if (!gl) {
      // No WebGL: paper background only, words still animate.
      const loopNoGL = (now: number) => {
        const dt = Math.min(0.1, (now - last) / 1000);
        last = now;
        if (visible) animT += dt * propsRef.current.speed;
        applyWords(alphasAt(animT));
        raf = requestAnimationFrame(loopNoGL);
      };
      raf = requestAnimationFrame(loopNoGL);
      return () => {
        cancelAnimationFrame(raf);
      };
    }

    const vs = compile(gl, gl.VERTEX_SHADER, VERT);
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
    const prog = gl.createProgram();
    if (!vs || !fs || !prog) return;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.warn("ChromaSenseHero link:", gl.getProgramInfoLog(prog));
      return;
    }
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "a_pos");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const U = (n: string) => gl.getUniformLocation(prog, n);
    const uRes = U("u_res"), uTime = U("u_time"), uPaper = U("u_paper"), uCol = U("u_col"),
      uPos = U("u_pos"), uAlpha = U("u_alpha"), uHalf = U("u_half"), uSoft = U("u_soft"),
      uGrain = U("u_grain"), uDrift = U("u_drift");

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const r = canvas.getBoundingClientRect();
      const w = Math.max(1, Math.round(r.width * dpr));
      const h = Math.max(1, Math.round(r.height * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);
    };

    const draw = (t: number) => {
      const p = propsRef.current;
      resize();
      const layout = p.portrait ? PORTRAIT : LANDSCAPE;
      const fb: [number, number, number] = [0.8, 0.8, 0.8];
      const cols = new Float32Array(15);
      p.colors.forEach((c, i) => cols.set(parseColor(c, fb), i * 3));
      const pos = new Float32Array(10);
      layout.pos.forEach((xy, i) => pos.set(xy, i * 2));
      const alphas = alphasAt(t);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, t);
      gl.uniform3fv(uPaper, parseColor(p.paperColor, [0.94, 0.93, 0.9]));
      gl.uniform3fv(uCol, cols);
      gl.uniform2fv(uPos, pos);
      gl.uniform1fv(uAlpha, new Float32Array(alphas.map((a) => a * p.intensity)));
      gl.uniform2f(uHalf, layout.hw * p.blobSize, layout.hh * p.blobSize);
      gl.uniform1f(uSoft, p.softness);
      gl.uniform1f(uGrain, p.grain);
      gl.uniform1f(uDrift, reduce ? 0 : p.drift);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      applyWords(alphas);
    };

    const loop = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      if (visible) {
        if (!reduce) animT += dt * propsRef.current.speed;
        draw(animT);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    const io = new IntersectionObserver((entries) => {
      visible = entries[0]?.isIntersecting ?? true;
    });
    io.observe(root);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteBuffer(buf);
    };
  }, []);

  const layout = portrait ? PORTRAIT : LANDSCAPE;
  const bs = clamp(blobSize, 0.3, 2);

  return (
    <section
      ref={rootRef}
      className={`relative w-full overflow-hidden min-h-[100svh] ${className}`}
      style={{ backgroundColor: paperColor, color: textColor }}
    >
      <canvas ref={canvasRef} aria-hidden className="absolute inset-0 h-full w-full" />

      {caption ? (
        <p
          className="pointer-events-none absolute left-5 top-5 z-10 select-none text-[11px] italic tracking-[0.3em] opacity-70 sm:left-10 sm:top-8 sm:text-xs"
          style={{ fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif" }}
        >
          ( {caption} )
        </p>
      ) : null}

      <div aria-hidden={!showWords} className="pointer-events-none absolute inset-0 z-10 select-none">
        {layout.pos.map(([x, y], i) => {
          const word = wordList[i];
          // brackets span roughly the blob width (in px of the smaller side via CSS min())
          const span = `${Math.round(Math.min(dims.w, dims.h) * layout.hw * 2 * bs * 0.92)}px`;
          return (
            <div
              key={i}
              className="absolute flex items-center justify-between"
              style={{
                left: `${x * 100}%`,
                top: `${y * 100}%`,
                width: span,
                transform: "translate(-50%, -50%)",
                fontFamily: "'Helvetica Neue', Helvetica, Arial, sans-serif",
              }}
            >
              <span
                className="text-xl font-light opacity-70 sm:text-2xl"
                style={{ visibility: showBrackets ? "visible" : "hidden" }}
              >
                (
              </span>
              <span className="flex flex-col items-center">
                {showIndex ? (
                  <span className="mb-1 text-[9px] tracking-[0.25em] opacity-50 sm:text-[10px]">
                    0{i + 1}
                  </span>
                ) : null}
                <span
                  ref={(el: HTMLSpanElement | null) => {
                    wordRefs.current[i] = el;
                  }}
                  className="whitespace-nowrap text-xs font-semibold italic lowercase tracking-[0.45em] sm:text-sm"
                  style={{ visibility: showWords ? "visible" : "hidden", paddingLeft: "0.45em" }}
                >
                  {word}
                </span>
              </span>
              <span
                className="text-xl font-light opacity-70 sm:text-2xl"
                style={{ visibility: showBrackets ? "visible" : "hidden" }}
              >
                )
              </span>
            </div>
          );
        })}
      </div>

      {children ? <div className="relative z-20">{children}</div> : null}

    </section>
  );
}

export default ChromaSenseHero;
