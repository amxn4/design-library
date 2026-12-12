"use client";

import { useEffect, useRef, useState } from "react";

export type ExposureItem = { src: string; alt: string; title?: string; caption?: string };

export type ExposureCarouselProps = {
  items: ExposureItem[];
  /** How far the photos streak at full speed, 0 to 1. */
  streak?: number;
  /** Space between photos, as a share of a photo's width. */
  gap?: number;
  /** Corner radius of each photo, in CSS pixels. */
  radius?: number;
  /** Plays the entry when the carousel first comes into view; false shows the row straight away. */
  intro?: boolean;
  /** Seconds between automatic moves to the next photo; leave out to move only on request. */
  autoplay?: number;
  className?: string;
};

const vertex = `#version 300 es
in vec2 aPos;
uniform vec2 uView;
uniform vec2 uCard;
uniform vec2 uCenter;
out vec2 vUv;
out vec2 vLocal;
void main() {
  vec2 local = (aPos - 0.5) * uCard;
  vec2 p = uCenter + local;
  gl_Position = vec4(p.x / (uView.x * 0.5), -p.y / (uView.y * 0.5), 0.0, 1.0);
  vUv = aPos;
  vLocal = local;
}`;

/* A photo, framed like object-cover, with rounded corners. While it moves it is exposed like a slow
   shutter: each pixel gathers what passed over it, older light fainter, so features trail behind their
   direction of travel. Bright parts keep some of their brightest along the streak, the way highlights
   burn into a long exposure, and the picture brightens a little as the shutter opens. Each of the 14
   taps reads a mip level as soft as the gap between taps, so they blend into one streak. */
const fragment = `#version 300 es
precision highp float;
in vec2 vUv;
in vec2 vLocal;
uniform sampler2D uImage;
uniform vec2 uImageSize;
uniform vec2 uCard;
uniform float uStreak;
uniform float uDir;
uniform float uShow;
uniform float uRadius;
uniform float uPx;
out vec4 outColor;

vec2 cover(vec2 uv, vec2 box, vec2 img) {
  float rb = box.x / box.y;
  float ri = img.x / img.y;
  vec2 s = rb > ri ? vec2(1.0, ri / rb) : vec2(rb / ri, 1.0);
  return (uv - 0.5) * s + 0.5;
}

void main() {
  vec2 uv = cover(vUv, uCard, uImageSize);
  // Screen derivatives are only defined outside branches; inside one they leave a seam.
  vec2 dx = dFdx(uv);
  vec2 dy = dFdy(uv);
  float autoLod = max(0.0, log2(max(length(dx * uImageSize), length(dy * uImageSize))));
  vec3 c;
  if (uStreak > 0.0005) {
    float jitter = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
    float lod = max(autoLod, log2(uStreak * uImageSize.x / 14.0) - 0.5);
    vec3 sum = vec3(0.0);
    vec3 peak = vec3(0.0);
    float total = 0.0;
    for (int k = 0; k < 14; k++) {
      float f = max(0.0, (float(k) + jitter + 0.5) / 14.0);
      vec3 s = textureLod(uImage, uv + vec2(uDir * f * uStreak, 0.0), lod).rgb;
      float w = exp(-2.5 * f);
      sum += s * w;
      total += w;
      peak = max(peak, s * (1.0 - 0.6 * f));
    }
    c = mix(sum / total, peak, 0.25) * (1.0 + uStreak * 0.7);
  } else {
    c = textureGrad(uImage, uv, dx, dy).rgb;
  }
  vec2 q = abs(vLocal) - (uCard * 0.5 - uRadius);
  float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uRadius;
  float a = clamp(0.5 - d * uPx, 0.0, 1.0) * uShow;
  outColor = vec4(c * a, a);
}`;

type Photo = { tex: WebGLTexture; w: number; h: number; ready: boolean; img: HTMLImageElement };
type Engine = { step: (dir: number) => void; go: (index: number) => void };

const mod = (n: number, m: number) => ((n % m) + m) % m;
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const easeInOutQuart = (t: number) => (t < 0.5 ? 8 * t ** 4 : 1 - (-2 * t + 2) ** 4 / 2);
const easeInOutQuartSlope = (t: number) => (t < 0.5 ? 32 * t ** 3 : 4 * (-2 * t + 2) ** 3);

/* The entry, in seconds: the on-screen photos cut in one at a time in a half-size frame in the middle
   (the middle photo last, on top), the frame grows to full size, and the photos spread out to their
   places, streaking as they go. */
const INTRO = { stagger: 0.22, dwell: 0.5, hold: 0.15, grow: 0.9, rest: 0.1, spread: 1.2 };

/**
 * A row of photos shot like a long exposure. At rest they sit still and sharp; drag, throw or swipe the
 * row and each photo streaks inside its frame as if the shutter were open, more the faster it goes,
 * sharpening again as it slows. It glides to a stop wherever friction leaves it; clicking a photo or the
 * arrow keys bring one to the middle, and its title rises in underneath. Without WebGL, or with reduced
 * motion, it's a plain scrolling row.
 */
export function ExposureCarousel({
  items,
  streak = 0.7,
  gap = 0.08,
  radius = 4,
  intro = true,
  autoplay,
  className = "",
}: ExposureCarouselProps) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const engine = useRef<Engine | null>(null);
  const wakeRef = useRef<(() => void) | null>(null);
  const [active, setActive] = useState(0);
  const [entered, setEntered] = useState(!intro);
  const [plain, setPlain] = useState(false);
  const [restored, setRestored] = useState(0);
  const settings = useRef({ streak, gap, radius });
  useEffect(() => {
    settings.current = { streak, gap, radius };
    wakeRef.current?.();
  }, [streak, gap, radius]);

  useEffect(() => {
    const el = canvas.current;
    const host = box.current;
    if (!el || !host || !items.length) return;
    const gl = el.getContext("webgl2", {
      antialias: true,
      alpha: true,
      premultipliedAlpha: true,
      powerPreference: "high-performance",
    });
    if (!gl || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPlain(true);
      return;
    }
    // If the browser takes the GPU away and gives it back, start over with a fresh context.
    const onLost = (e: Event) => e.preventDefault();
    const onRestored = () => setRestored((r) => r + 1);
    el.addEventListener("webglcontextlost", onLost);
    el.addEventListener("webglcontextrestored", onRestored);

    const shader = (type: number, source: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, source);
      gl.compileShader(s);
      return s;
    };
    const program = gl.createProgram()!;
    gl.attachShader(program, shader(gl.VERTEX_SHADER, vertex));
    gl.attachShader(program, shader(gl.FRAGMENT_SHADER, fragment));
    gl.linkProgram(program);
    const uniforms = new Map<string, WebGLUniformLocation | null>();
    const u = (name: string) => {
      if (!uniforms.has(name)) uniforms.set(name, gl.getUniformLocation(program, name));
      return uniforms.get(name)!;
    };
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([0, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1, 1]),
      gl.STATIC_DRAW,
    );
    const aPos = gl.getAttribLocation(program, "aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
    gl.bindVertexArray(null);

    const n = items.length;
    // The row loops, so short lists repeat to fill the screen on both sides.
    const slots = n * Math.ceil(11 / n);
    let wake = () => {};

    // Each photo is decoded off the main thread, uploaded with mipmaps, then drawn once into a single
    // pixel, so its first real draw mid-throw doesn't stall a frame while the browser hands it to the GPU.
    const photos: Photo[] = items.map((it) => {
      const tex = gl.createTexture()!;
      const photo: Photo = { tex, w: 1, h: 1, ready: false, img: new Image() };
      photo.img.crossOrigin = "anonymous";
      photo.img.decoding = "async";
      photo.img.onload = async () => {
        await photo.img.decode().catch(() => {});
        if (gl.isContextLost() || !photo.img.onload) return;
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, photo.img);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        Object.assign(photo, {
          w: photo.img.naturalWidth,
          h: photo.img.naturalHeight,
          ready: true,
        });
        gl.useProgram(program);
        gl.bindVertexArray(vao);
        gl.viewport(0, 0, 1, 1);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        gl.bindVertexArray(null);
        wake();
      };
      photo.img.src = it.src;
      return photo;
    });

    // The row's position in photos (fractional while moving), where it's heading, and its speed.
    const row = { pos: 0, target: 0, vel: 0 };
    let drag: { x: number; t: number; moved: number; id: number } | null = null;
    // Clicks, arrow keys and the wheel head for a target; a throw just glides until friction stops it.
    let seeking = false;
    let view = { w: 1, h: 1, dpr: 1 };
    let shown = 0;
    let speed = 0;
    let quiet = 0;
    let dir = -1;
    let lastPos = 0;

    // The entry waits until a third of the carousel is in view and every photo is ready (one arriving
    // mid-entry would stall a frame), then plays; input waits until it's over.
    let entry: { start: number; order: Map<number, number>; count: number } | null = null;
    let entryWanted = 0;
    let entryDone = !intro;
    let entryTime = 0;
    let allReadyAt = 0;
    const growAt = () => (entry ? (entry.count - 1) * INTRO.stagger + INTRO.dwell + INTRO.hold : 0);
    const spreadAt = () => growAt() + INTRO.grow + INTRO.rest;
    const entryEnd = () => spreadAt() + INTRO.spread;

    const measure = () => {
      // Phones give the photo 78% of the width; wider screens a little less, so the neighbours show.
      const cardH = Math.min(view.h * 0.62, view.w * (view.w < 600 ? 0.78 : 0.6) * 1.25);
      const cardW = cardH * 0.8;
      // The photo and the text under it are centred together: the row sits above the middle by half
      // the text's height (1.25rem gap, the title at clamp(2rem, 4.2cqw, 4.25rem), and its caption).
      const title = Math.min(68, Math.max(32, view.w * 0.042));
      return {
        cardW,
        cardH,
        pitch: cardW * (1 + settings.current.gap),
        y: -(52 + 0.95 * title) / 2,
      };
    };
    const streakFor = (pxPerSecond: number) =>
      Math.min(1, Math.abs(pxPerSecond) / 3000) * (0.05 + settings.current.streak * 0.28);

    // Where a photo is drawn: its place in the row, or, during the entry, where the entry has it.
    const place = (off: number, x: number) => {
      const resting = { x, scale: 1, show: 1, streak: streakFor(speed), dir, order: -1 };
      if (entryDone) return resting;
      if (!entry) return { ...resting, show: 0 };
      const seq = entry.order.get(Math.round(off));
      // Photos outside the stack start off screen and are simply there once the entry ends.
      if (seq === undefined) return { ...resting, show: entryTime >= entryEnd() ? 1 : 0 };
      const grow = easeInOutCubic(clamp01((entryTime - growAt()) / INTRO.grow));
      const p = clamp01((entryTime - spreadAt()) / INTRO.spread);
      return {
        x: x * easeInOutQuart(p),
        scale: 0.5 + 0.5 * grow,
        show: entryTime >= seq * INTRO.stagger ? 1 : 0,
        streak: streakFor((x * easeInOutQuartSlope(p)) / INTRO.spread),
        dir: Math.sign(x) || 1,
        order: seq,
      };
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      el.width = Math.max(1, Math.round(el.clientWidth * dpr));
      el.height = Math.max(1, Math.round(el.clientHeight * dpr));
      view = { w: el.clientWidth, h: el.clientHeight, dpr: el.width / Math.max(1, el.clientWidth) };
      wake();
    };
    const ro = new ResizeObserver(resize);
    ro.observe(el);

    const draw = () => {
      const m = measure();
      gl.viewport(0, 0, el.width, el.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(program);
      gl.bindVertexArray(vao);
      gl.uniform2f(u("uView"), view.w, view.h);
      gl.uniform1f(u("uRadius"), settings.current.radius);
      gl.uniform1f(u("uPx"), view.dpr);
      gl.uniform1i(u("uImage"), 0);
      gl.activeTexture(gl.TEXTURE0);
      const list = [];
      for (let k = 0; k < slots; k++) {
        const off = mod(k - row.pos + slots / 2, slots) - slots / 2;
        const x = off * m.pitch;
        const photo = photos[k % n];
        if (Math.abs(x) > view.w / 2 + m.cardW || !photo.ready) continue;
        const at = place(off, x);
        if (at.show > 0) list.push({ photo, ...at });
      }
      // Later arrivals on top.
      for (const c of list.sort((a, b) => a.order - b.order)) {
        gl.uniform2f(u("uCenter"), c.x, m.y);
        gl.uniform2f(u("uCard"), m.cardW * c.scale, m.cardH * c.scale);
        gl.uniform2f(u("uImageSize"), c.photo.w, c.photo.h);
        gl.uniform1f(u("uShow"), c.show);
        gl.uniform1f(u("uStreak"), c.streak);
        gl.uniform1f(u("uDir"), c.dir);
        gl.bindTexture(gl.TEXTURE_2D, c.photo.tex);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
      }
      gl.bindVertexArray(null);
    };

    const frame = (dt: number, now: number) => {
      if (!entryDone && !entry && entryWanted) {
        if (!allReadyAt && photos.every((p) => p.ready)) allReadyAt = now;
        if ((allReadyAt && now - allReadyAt > 150) || now - entryWanted > 2500) {
          // The stack: every photo that will be on screen, outermost first, the middle one last.
          const m = measure();
          const reach = Math.min(
            Math.floor((slots - 1) / 2),
            Math.ceil((view.w / 2 + m.cardW / 2) / m.pitch),
          );
          const order = new Map<number, number>();
          for (let d = reach; d >= 1; d--) order.set(d, order.size).set(-d, order.size);
          order.set(0, order.size);
          entry = { start: now, order, count: order.size };
          row.pos = row.target = lastPos = row.vel = 0;
          seeking = false;
        }
      }
      if (entry) {
        entryTime = (now - entry.start) / 1000;
        if (entryTime > entryEnd()) {
          setEntered(true);
          entry = null;
          entryDone = true;
        }
      }

      if (entry) {
        // The row holds still; the entry moves the photos.
      } else if (!drag && seeking) {
        // A critically damped spring: quick, no overshoot.
        const k = 60;
        row.vel += (k * (row.target - row.pos) - 2 * Math.sqrt(k) * row.vel) * dt;
        row.pos += row.vel * dt;
      } else if (!drag) {
        // Momentum, eased out by friction; the row rests wherever it stops.
        row.pos += row.vel * dt;
        row.vel *= Math.exp(-dt * 3.2);
      }
      // Which way the photos are travelling across the screen (left while the position grows), and how fast.
      if (Math.abs(row.pos - lastPos) > 1e-5) dir = row.pos > lastPos ? -1 : 1;
      speed +=
        ((Math.abs(row.pos - lastPos) * measure().pitch) / dt - speed) * (1 - Math.exp(-dt * 10));
      lastPos = row.pos;

      const settled =
        !drag &&
        (seeking
          ? Math.abs(row.target - row.pos) < 0.0004 && Math.abs(row.vel) < 0.002
          : Math.abs(row.vel) < 0.004);
      if (settled) {
        if (seeking) row.pos = row.target;
        row.vel = 0;
        seeking = false;
      }
      quiet = settled && speed < 2 ? quiet + dt : 0;

      const index = mod(Math.round(row.pos), slots) % n;
      if (index !== shown) {
        shown = index;
        setActive(index);
      }
      draw();
      // Runs until the streaks have settled, and through the entry.
      return quiet < 0.3 || (!!entryWanted && !entryDone);
    };

    // Runs `frame` each animation frame while the carousel is on screen and the tab is visible; it sleeps
    // once `frame` says nothing is moving, until something wakes it.
    let raf = 0;
    let last = 0;
    let onScreen = true;
    const tick = (now: number) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
      last = now;
      raf = frame(dt, now) && onScreen && !document.hidden ? requestAnimationFrame(tick) : 0;
      if (!raf) last = 0;
    };
    wake = () => {
      if (!raf && onScreen && !document.hidden) raf = requestAnimationFrame(tick);
    };
    wakeRef.current = wake;
    const io = new IntersectionObserver(
      ([e]) => {
        onScreen = e.isIntersecting;
        if (e.intersectionRatio >= 0.3 && !entryWanted) entryWanted = performance.now();
        wake();
      },
      { threshold: [0, 0.3] },
    );
    io.observe(host);
    document.addEventListener("visibilitychange", wake);

    engine.current = {
      step: (d) => {
        if (entry) return;
        row.target = Math.round(seeking ? row.target : row.pos) + d;
        seeking = true;
        wake();
      },
      // The shortest way round to a copy of that photo.
      go: (index) => {
        if (entry) return;
        const here = Math.round(seeking ? row.target : row.pos);
        let best = Infinity;
        for (let k = 0; k < slots; k++) {
          if (k % n !== index) continue;
          const off = mod(k - here + slots / 2, slots) - slots / 2;
          if (Math.abs(off) < Math.abs(best)) best = off;
        }
        row.target = here + best;
        seeking = true;
        wake();
      },
    };

    const onDown = (e: PointerEvent) => {
      if (e.button !== 0 || entry) return;
      // Keeps the drag when the pointer leaves the canvas; a pointer that's already gone drags without it.
      try {
        el.setPointerCapture(e.pointerId);
      } catch {}
      drag = { x: e.clientX, t: performance.now(), moved: 0, id: e.pointerId };
      row.vel = 0;
      seeking = false;
      wake();
    };
    const onMove = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      const now = performance.now();
      const dt = Math.max(1, now - drag.t) / 1000;
      const dx = e.clientX - drag.x;
      const d = -dx / measure().pitch;
      row.pos += d;
      row.vel = row.vel * 0.5 + (d / dt) * 0.5;
      drag.moved += Math.abs(dx);
      Object.assign(drag, { x: e.clientX, t: now });
      wake();
    };
    const onUp = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      const click = drag.moved < 6;
      // A pause before letting go means no throw.
      if (performance.now() - drag.t > 90) row.vel = 0;
      drag = null;
      if (click) {
        // The photo under the pointer comes to the middle.
        const m = measure();
        const b = el.getBoundingClientRect();
        const x = e.clientX - b.left - view.w / 2;
        const y = e.clientY - b.top - view.h / 2 - m.y;
        const frac = row.pos - Math.round(row.pos);
        const off = Math.round(x / m.pitch + frac);
        if (Math.abs(x - (off - frac) * m.pitch) <= m.cardW / 2 && Math.abs(y) <= m.cardH / 2) {
          row.target = Math.round(row.pos) + off;
          seeking = true;
        }
      } else {
        // A throw glides on, capped so a flick can't spin the row through dozens of photos.
        row.vel = Math.max(-20, Math.min(20, row.vel));
      }
      wake();
    };
    // Sideways scrolling (a trackpad swipe, or Shift with a mouse wheel) moves the row; up and down
    // scrolling is left to the page, so the carousel never traps it.
    const onWheel = (e: WheelEvent) => {
      const delta =
        e.shiftKey && !e.deltaX ? e.deltaY : Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : 0;
      if (!delta) return;
      e.preventDefault();
      if (entry) return;
      if (!seeking) row.target = row.pos;
      row.target += (delta * (e.deltaMode === 1 ? 16 : 1)) / measure().pitch;
      seeking = true;
      wake();
    };
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onUp);
    el.addEventListener("wheel", onWheel, { passive: false });

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", wake);
      engine.current = null;
      wakeRef.current = null;
      el.removeEventListener("webglcontextlost", onLost);
      el.removeEventListener("webglcontextrestored", onRestored);
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);
      el.removeEventListener("wheel", onWheel);
      // Photos still loading must not upload into textures that are gone.
      photos.forEach((p) => {
        p.img.onload = null;
        gl.deleteTexture(p.tex);
      });
      gl.deleteBuffer(buffer);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(program);
    };
  }, [items, intro, restored]);

  // Moves on by itself every `autoplay` seconds, paused while hovered or focused.
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    if (!autoplay || paused) return;
    const id = window.setInterval(() => engine.current?.step(1), autoplay * 1000);
    return () => window.clearInterval(id);
  }, [autoplay, paused]);

  const item = items[active];
  if (!item) return null;

  if (plain) {
    return (
      <div
        className={`flex snap-x snap-mandatory items-center gap-4 overflow-x-auto px-[16vw] ${className}`}
      >
        {items.map((it) => (
          <figure key={it.src} className="w-[min(68vw,22rem)] shrink-0 snap-center">
            {/* eslint-disable-next-line @next/next/no-img-element -- any picture source */}
            <img
              src={it.src}
              alt={it.alt}
              className="aspect-[4/5] w-full object-cover"
              style={{ borderRadius: radius }}
            />
            {it.title && <figcaption className="mt-3 text-lg font-medium">{it.title}</figcaption>}
          </figure>
        ))}
      </div>
    );
  }

  return (
    <div
      ref={box}
      role="region"
      aria-roledescription="carousel"
      aria-label="Photos"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") engine.current?.step(1);
        if (e.key === "ArrowLeft") engine.current?.step(-1);
      }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      style={{ containerType: "size" }}
      className={`relative overflow-hidden outline-none select-none ${className}`}
    >
      <canvas
        ref={canvas}
        aria-hidden="true"
        className="absolute inset-0 h-full w-full cursor-grab touch-pan-y active:cursor-grabbing"
      />

      <ul className="sr-only">
        {items.map((it, i) => (
          <li key={it.src}>
            <button type="button" onClick={() => engine.current?.go(i)}>
              Show {it.title ?? it.alt}
            </button>
          </li>
        ))}
      </ul>

      {/* The middle photo's title and caption, centred under the row. The row is min(62% of the height,
          97.5% of the width; 75% from 600px) tall and sits above the middle by half the text's height
          (see measure). Both rise in from behind an overflow edge. */}
      <div
        aria-live="polite"
        className={`pointer-events-none absolute inset-x-0 top-[calc(50cqh-(3.25rem+0.95*clamp(2rem,4.2cqw,4.25rem))/2+min(31cqh,48.75cqw)+1.25rem)] flex flex-col items-center px-6 text-center @min-[600px]:top-[calc(50cqh-(3.25rem+0.95*clamp(2rem,4.2cqw,4.25rem))/2+min(31cqh,37.5cqw)+1.25rem)] ${entered ? "" : "invisible"}`}
      >
        <p className="sr-only">{`${item.alt}, ${active + 1} of ${items.length}`}</p>
        <p
          aria-hidden="true"
          className="overflow-hidden pb-[0.08em] text-[clamp(2rem,4.2cqw,4.25rem)] leading-[0.95] font-medium tracking-[-0.03em]"
        >
          <span
            key={`${active}-${entered}`}
            className="block animate-[exposure-rise_0.8s_cubic-bezier(0.22,1,0.36,1)_both]"
          >
            {item.title ?? item.alt}
          </span>
        </p>
        {item.caption && (
          <p aria-hidden="true" className="mt-2 overflow-hidden text-sm md:text-base">
            <span
              key={`c-${active}-${entered}`}
              className="block animate-[exposure-rise_0.8s_cubic-bezier(0.22,1,0.36,1)_0.12s_both] opacity-60"
            >
              {item.caption}
            </span>
          </p>
        )}
      </div>
      <style>{`@keyframes exposure-rise{from{transform:translateY(100%)}}`}</style>
    </div>
  );
}
