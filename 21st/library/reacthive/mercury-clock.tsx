"use client";

import { useEffect, useRef, useState } from "react";

type Props = {
  /** Count down to this moment. Without it, it's a clock showing the time here. */
  to?: string | Date;
  /** Seconds a digit takes to melt into the next. */
  melt?: number;
  /** The metal's tint, mixed into the reflections. */
  tint?: string;
  /** The digits' font weight; the family is the canvas's own font. */
  weight?: number;
  className?: string;
};

const GW = 150;
const GH = 210;
const R = 22;
const CHARS = "0123456789:";
const MAX = 12;

const VERT = `#version 300 es
in vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }`;

const FRAG = `#version 300 es
precision highp float;
uniform vec2 uRes;
uniform sampler2D uAtlas;
uniform int uCount;
uniform float uX[${MAX}];
uniform float uW[${MAX}];
uniform float uY[${MAX}];
uniform float uFrom[${MAX}];
uniform float uTo[${MAX}];
uniform float uMix[${MAX}];
uniform float uWidth;
uniform float uHeight;
uniform float uTime;
uniform vec2 uPointer;
uniform float uHeat;
uniform vec3 uSplash;
uniform vec3 uTint;
out vec4 outColor;

float hash(vec2 p) { vec3 q = fract(vec3(p.xyx) * 0.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}

// Distance into a glyph in glyph pixels, positive inside.
float glyph(float g, vec2 p) {
  if (p.x < 0.0 || p.x > ${GW}.0 || p.y < 0.0 || p.y > ${GH}.0) return -${R}.0;
  float v = texture(uAtlas, vec2((g * ${GW}.0 + p.x) / ${GW * CHARS.length}.0, p.y / ${GH}.0)).r;
  return (v - 0.5) * 2.0 * ${R}.0;
}

// The surface at a point in layout space: the slot it falls in, its two digits blended by the melt.
float field(vec2 q) {
  for (int i = 0; i < ${MAX}; i++) {
    if (i >= uCount) break;
    if (q.x >= uX[i] && q.x < uX[i] + uW[i] && q.y >= uY[i] && q.y < uY[i] + ${GH}.0) {
      vec2 p = vec2(q.x - uX[i] - (uW[i] - ${GW}.0) * 0.5, q.y - uY[i]);
      float m = uMix[i];
      float e = m * m * (3.0 - 2.0 * m);
      // Mid-melt the metal swells, sags and wobbles like a drop.
      float melt = sin(3.14159 * m);
      p.y -= melt * 7.0;
      float a = glyph(uFrom[i], p);
      float b = glyph(uTo[i], p);
      return mix(a, b, e) + melt * (5.0 + (noise(p * 0.024 + uTime * 1.2) - 0.5) * 17.0);
    }
  }
  return -${R}.0;
}

float height(vec2 q) {
  float d = field(q);
  float t = clamp(d / 19.0, 0.0, 1.0);
  float h = sqrt(1.0 - (1.0 - t) * (1.0 - t));
  // Ripples from the pointer's warmth, and from a click.
  float r = length(q - uPointer);
  h += uHeat * 0.5 * sin(r * 0.09 - uTime * 6.0) * exp(-r / 170.0) * t;
  float rs = length(q - uSplash.xy);
  float age = uSplash.z;
  h += 0.35 * sin(rs * 0.07 - age * 14.0) * exp(-abs(rs - age * 380.0) / 60.0) * exp(-age * 1.6) * t * step(0.0, age);
  return h;
}

// A studio around the metal: a bright softbox above, a dark band at the horizon, a floor that glows faintly.
vec3 env(vec3 r) {
  float y = r.y;
  vec3 sky = mix(vec3(0.05), vec3(0.95), smoothstep(0.05, 0.75, y));
  sky += vec3(1.4) * smoothstep(0.82, 0.9, y) * (1.0 - smoothstep(0.96, 1.0, y));
  vec3 floor_ = mix(vec3(0.02), uTint * 0.55, smoothstep(-0.2, -0.9, y));
  vec3 c = y > 0.0 ? sky : floor_;
  c *= mix(vec3(1.0), 0.6 + uTint, 0.55);
  // A tall strip light to one side.
  c += vec3(0.9) * smoothstep(0.7, 0.78, r.x) * (1.0 - smoothstep(0.86, 0.92, r.x)) * smoothstep(-0.4, 0.2, y);
  c += uTint * 0.5 * smoothstep(0.6, 0.95, -r.x);
  return c;
}

void main() {
  vec2 fc = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  float s = min(uRes.x * 0.92 / uWidth, uRes.y * 0.8 / uHeight);
  vec2 origin = (uRes - vec2(uWidth, uHeight) * s) * 0.5;
  vec2 q = (fc - origin) / s;
  float d = field(q);
  float aa = 1.2 / s;
  float cover = smoothstep(-aa, aa, d);
  if (cover <= 0.0) { outColor = vec4(0.0); return; }
  float e = 1.5;
  float hx = height(q + vec2(e, 0.0)) - height(q - vec2(e, 0.0));
  float hy = height(q + vec2(0.0, e)) - height(q - vec2(0.0, e));
  vec3 n = normalize(vec3(-hx * 7.0, hy * 7.0, 1.0));
  vec3 view = normalize(vec3((fc / uRes - 0.5) * vec2(0.5, -0.3), -1.0));
  vec3 r = reflect(view, n);
  vec3 col = env(r);
  float fres = pow(1.0 - max(0.0, n.z), 2.0);
  col = mix(col * 0.85, col * 1.2 + uTint * 0.15, fres);
  // Darker right at the rim, where the surface turns away.
  col *= 0.55 + 0.45 * smoothstep(0.0, 6.0, d);
  outColor = vec4(col * cover, cover);
}`;

/** Exact distance transform (Felzenszwalb and Huttenlocher), squared, in place along one line. */
function edt1d(f: Float64Array, n: number, d: Float64Array, v: Int32Array, z: Float64Array) {
  let k = 0;
  v[0] = 0;
  z[0] = -Infinity;
  z[1] = Infinity;
  for (let q = 1; q < n; q++) {
    let s = (f[q] + q * q - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
    while (s <= z[k]) {
      k--;
      s = (f[q] + q * q - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
    }
    k++;
    v[k] = q;
    z[k] = s;
    z[k + 1] = Infinity;
  }
  k = 0;
  for (let q = 0; q < n; q++) {
    while (z[k + 1] < q) k++;
    d[q] = (q - v[k]) ** 2 + f[v[k]];
  }
}
function edt(grid: Float64Array, w: number, h: number) {
  const n = Math.max(w, h);
  const f = new Float64Array(n);
  const d = new Float64Array(n);
  const v = new Int32Array(n);
  const z = new Float64Array(n + 1);
  for (let x = 0; x < w; x++) {
    for (let y = 0; y < h; y++) f[y] = grid[y * w + x];
    edt1d(f, h, d, v, z);
    for (let y = 0; y < h; y++) grid[y * w + x] = d[y];
  }
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) f[x] = grid[y * w + x];
    edt1d(f, w, d, v, z);
    for (let x = 0; x < w; x++) grid[y * w + x] = Math.sqrt(d[x]);
  }
}

/** Every character drawn once, then turned into a signed distance field: how far each pixel is from an edge. */
function atlas(family: string, weight: number) {
  const W = GW * CHARS.length;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = GH;
  const g = c.getContext("2d", { willReadFrequently: true })!;
  g.fillStyle = "#fff";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.font = `${weight} ${GH * 0.78}px ${family}`;
  [...CHARS].forEach((ch, i) => g.fillText(ch, i * GW + GW / 2, GH / 2 + GH * 0.03));
  const a = g.getImageData(0, 0, W, GH).data;
  const inside = new Float64Array(W * GH);
  const outside = new Float64Array(W * GH);
  for (let i = 0; i < W * GH; i++) {
    const on = a[i * 4 + 3] > 127;
    inside[i] = on ? 1e20 : 0;
    outside[i] = on ? 0 : 1e20;
  }
  edt(inside, W, GH);
  edt(outside, W, GH);
  const out = new Uint8Array(W * GH);
  for (let i = 0; i < W * GH; i++)
    out[i] = Math.max(
      0,
      Math.min(255, Math.round((0.5 + (inside[i] - outside[i]) / (2 * R)) * 255)),
    );
  return out;
}

const pad = (n: number) => String(Math.max(0, Math.floor(n))).padStart(2, "0");
const read = (to?: string | Date) => {
  const now = new Date();
  if (!to) return `${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
  const left = Math.max(0, (new Date(to).getTime() - now.getTime()) / 1000);
  return `${pad(left / 86400)}:${pad((left / 3600) % 24)}:${pad((left / 60) % 60)}:${pad(left % 60)}`;
};

/**
 * A clock, or a countdown, cast in liquid mercury. Each digit melts into the next as it changes, swelling and
 * wobbling like a drop on its way, while a studio of soft lights slides across the metal. The pointer warms the
 * surface into ripples; a click sends a splash ring out across every digit.
 */
export function MercuryClock({
  to,
  melt = 0.9,
  tint = "#7fb2ff",
  weight = 600,
  className = "",
}: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [label, setLabel] = useState("");
  const settings = useRef({ to, melt, tint });
  useEffect(() => {
    settings.current = { to, melt, tint };
  });

  useEffect(() => {
    const el = canvas.current!;
    const gl = el.getContext("webgl2", { premultipliedAlpha: true });
    if (!gl) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "aPos");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const where = new Map<string, WebGLUniformLocation | null>();
    const u = (name: string) => {
      if (!where.has(name)) where.set(name, gl.getUniformLocation(prog, name));
      return where.get(name)!;
    };
    const tex = gl.createTexture();
    let ready = false;
    // React's dev double mount frees this texture before the fonts are ready, so the late callback checks first.
    let disposed = false;
    document.fonts.ready.then(() => {
      if (disposed) return;
      const data = atlas(getComputedStyle(el).fontFamily || "sans-serif", weight);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.R8,
        GW * CHARS.length,
        GH,
        0,
        gl.RED,
        gl.UNSIGNED_BYTE,
        data,
      );
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      ready = true;
      wake();
    });
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      el.width = Math.round(el.clientWidth * dpr);
      el.height = Math.round(el.clientHeight * dpr);
      gl.viewport(0, 0, el.width, el.height);
      // Resizing clears the canvas, so draw again, even when nothing's moving.
      if (!ready) return;
      if (reduced) render();
      else wake();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);

    // Each slot holds the character it's melting from, the one it's melting to, and how far along it is.
    let slots: { from: number; to: number; mix: number }[] = [];
    let shown = "";
    const sync = () => {
      const text = read(settings.current.to);
      if (text === shown) return;
      if (text.length !== shown.length) {
        slots = [...text].map((ch) => ({ from: CHARS.indexOf(ch), to: CHARS.indexOf(ch), mix: 1 }));
      } else {
        [...text].forEach((ch, i) => {
          const c = CHARS.indexOf(ch);
          const s = slots[i];
          if (c !== s.to) {
            s.from = s.mix > 0.5 ? s.to : s.from;
            s.to = c;
            s.mix = reduced ? 1 : 0;
          }
        });
      }
      shown = text;
      setLabel(text);
    };

    const pointer = { x: -1e4, y: -1e4 };
    const at = { x: -1e4, y: -1e4 };
    let heat = 0;
    let splash = { x: 0, y: 0, t: -1 };
    let time = 0;
    let then = performance.now();
    let raf = 0;
    let seen = true;
    // Where a point on the canvas falls in layout space, the shader's own coordinates.
    // Slots in one row, or two on a tall screen, split at the colon nearest the middle.
    const layout = () => {
      const widths = slots.map((s) => (s.to === 10 ? GW * 0.36 : GW * 0.74));
      const colons = slots.map((s, i) => (s.to === 10 ? i : -1)).filter((i) => i > 0);
      const tall = el.clientHeight > el.clientWidth * 1.1 && colons.length > 0;
      const split = tall
        ? colons.reduce((best, i) =>
            Math.abs(i - slots.length / 2) < Math.abs(best - slots.length / 2) ? i : best,
          )
        : -1;
      const rows = tall
        ? [
            slots.map((_, i) => i).filter((i) => i < split),
            slots.map((_, i) => i).filter((i) => i > split),
          ]
        : [slots.map((_, i) => i)];
      const rowWidth = rows.map((r) => r.reduce((a, i) => a + widths[i], 0));
      const total = Math.max(...rowWidth);
      const height = GH * (rows.length === 2 ? 1.85 : 1);
      const xs = slots.map(() => -1e5);
      const ys = slots.map(() => 0);
      rows.forEach((r, k) => {
        let x = (total - rowWidth[k]) / 2;
        r.forEach((i) => {
          xs[i] = x;
          ys[i] = k * GH * 0.85;
          x += widths[i];
        });
      });
      const scale = Math.min((el.clientWidth * 0.92) / total, (el.clientHeight * 0.8) / height);
      return {
        widths,
        xs,
        ys,
        total,
        height,
        scale,
        ox: (el.clientWidth - total * scale) / 2,
        oy: (el.clientHeight - height * scale) / 2,
      };
    };
    const toLayout = (x: number, y: number) => {
      const l = layout();
      return { x: (x - l.ox) / l.scale, y: (y - l.oy) / l.scale };
    };
    const onMove = (e: PointerEvent) => {
      const b = el.getBoundingClientRect();
      const p = toLayout(e.clientX - b.left, e.clientY - b.top);
      pointer.x = p.x;
      pointer.y = p.y;
      if (at.x < -9000) Object.assign(at, p);
      if (!reduced) wake();
    };
    const onLeave = () => {
      pointer.x = -1e4;
      wake();
    };
    const onDown = (e: PointerEvent) => {
      const b = el.getBoundingClientRect();
      const p = toLayout(e.clientX - b.left, e.clientY - b.top);
      splash = { x: p.x, y: p.y, t: 0 };
      if (!reduced) wake();
    };
    const host = el.parentElement ?? el;
    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerleave", onLeave);
    host.addEventListener("pointerdown", onDown);

    const xs = new Float32Array(MAX);
    const ys = new Float32Array(MAX);
    const ws = new Float32Array(MAX);
    const fr = new Float32Array(MAX);
    const tt = new Float32Array(MAX);
    const mx = new Float32Array(MAX);
    // Advances the melt, the warmth and the splash; says whether anything is still moving.
    const advance = (dt: number) => {
      time += dt;
      slots.forEach(
        (s) => (s.mix = Math.min(1, s.mix + dt / Math.max(0.05, settings.current.melt))),
      );
      const has = pointer.x > -9000;
      if (has) {
        const k = 1 - Math.exp(-dt * 8);
        at.x += (pointer.x - at.x) * k;
        at.y += (pointer.y - at.y) * k;
      }
      heat += ((has && !reduced ? 1 : 0) - heat) * (1 - Math.exp(-dt * 3));
      if (heat < 0.002 && !has) heat = 0;
      if (splash.t >= 0) splash.t += dt;
      // The splash ring has faded to nothing after about three seconds.
      if (splash.t > 3) splash.t = -1;
      return slots.some((s) => s.mix < 1) || heat > 0 || splash.t >= 0;
    };
    const render = () => {
      if (!ready || disposed) return;
      const l = layout();
      slots.forEach((s, i) => {
        xs[i] = l.xs[i];
        ys[i] = l.ys[i];
        ws[i] = l.widths[i];
        fr[i] = s.from;
        tt[i] = s.to;
        mx[i] = s.mix;
      });
      const n = (h: string) => {
        const v = parseInt(h.replace("#", ""), 16);
        return [((v >> 16) & 255) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255];
      };
      gl.uniform2f(u("uRes"), el.width, el.height);
      gl.uniform1i(u("uCount"), slots.length);
      gl.uniform1fv(u("uX"), xs);
      gl.uniform1fv(u("uW"), ws);
      gl.uniform1fv(u("uY"), ys);
      gl.uniform1fv(u("uFrom"), fr);
      gl.uniform1fv(u("uTo"), tt);
      gl.uniform1fv(u("uMix"), mx);
      gl.uniform1f(u("uWidth"), l.total);
      gl.uniform1f(u("uHeight"), l.height);
      gl.uniform1f(u("uTime"), reduced ? 0 : time);
      gl.uniform2f(u("uPointer"), at.x, at.y);
      gl.uniform1f(u("uHeat"), heat);
      gl.uniform3f(u("uSplash"), splash.x, splash.y, reduced ? -1 : splash.t);
      gl.uniform3fv(u("uTint"), n(settings.current.tint));
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    // Frames run only while the metal is on screen and moving: a melt, the pointer's warmth or a splash. Between
    // ticks it rests, and a timer wakes it as the next second turns. With reduced motion there are no frames at
    // all: the digits change in place, drawn once a second by the timer.
    let running = false;
    let tick = 0;
    const frame = () => {
      if (!seen || disposed) {
        running = false;
        return;
      }
      const now = performance.now();
      const dt = Math.min(0.1, (now - then) / 1000);
      then = now;
      sync();
      const moving = advance(dt);
      render();
      if (moving) raf = requestAnimationFrame(frame);
      else running = false;
    };
    function wake() {
      if (running || !seen || !ready || disposed) return;
      if (reduced) {
        sync();
        render();
        return;
      }
      running = true;
      then = performance.now();
      raf = requestAnimationFrame(frame);
    }
    // Wakes just after each second turns, so a changed digit starts melting on time.
    const schedule = () => {
      clearTimeout(tick);
      if (!seen || disposed) return;
      tick = window.setTimeout(
        () => {
          const before = shown;
          sync();
          if (shown !== before) wake();
          schedule();
        },
        1000 - (Date.now() % 1000) + 15,
      );
    };
    const io = new IntersectionObserver(([e]) => {
      seen = e.isIntersecting;
      if (seen) {
        sync();
        wake();
        schedule();
      } else clearTimeout(tick);
    });
    io.observe(el);
    sync();
    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      clearTimeout(tick);
      ro.disconnect();
      io.disconnect();
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
      host.removeEventListener("pointerdown", onDown);
      gl.deleteTexture(tex);
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
    };
  }, [weight]);

  return (
    <div className={`relative size-full ${className}`}>
      <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 size-full" />
      <span role="timer" aria-live="off" className="sr-only">
        {label}
      </span>
    </div>
  );
}
