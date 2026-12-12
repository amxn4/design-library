"use client";

import { useEffect, useRef, useState } from "react";

export type ReelItem = {
  src: string;
  alt: string;
  title?: string;
  caption?: string;
  href?: string;
};

export type FilmReelProps = {
  items: ReelItem[];
  /** Printed along the film's edge on every third frame, like a film stock's name. */
  label?: string;
  /** How fast the reel drifts on its own, in pixels a second; 0 keeps it still until dragged. */
  drift?: number;
  /** How far the film arcs away, waves and twists, 0 (flat) to 1. */
  bend?: number;
  /** Called with the item's index when a frame is clicked (or chosen from the keyboard). */
  onSelect?: (index: number) => void;
  className?: string;
};

/** Frame proportions, as shares of the strip's height. Each cell is a whole number of sprocket holes. */
const CELL = 0.98;
const FRAME_H = 0.6;
const FRAME_W = FRAME_H * 1.5;
const HOLES = 8;
/** Half the camera's vertical field of view is 15°: one unit is one CSS pixel where the film is flat. */
const FOCAL = 1 / Math.tan((15 * Math.PI) / 180);

/* Every frame of film is a flat plane; this bends them all along one curve, so the strip runs off both
   edges of the screen arcing gently away, flows in a slow wave and twists a little like a loose length of
   film. Dragging fast bends it harder. `place` below runs the same curve in JavaScript, so clicks and
   hovers land on the frame you see. */
const vertex = `#version 300 es
in vec2 aPos;
uniform float uS;
uniform float uW;
uniform float uCanvasH;
uniform float uH;
uniform float uU;
uniform float uTime;
uniform float uVel;
uniform float uBend;
uniform float uHoverS;
uniform float uHover;
out vec2 vUv;
out float vShade;
out float vS;
void main() {
  vUv = vec2(aPos.x + 0.5, 0.5 - aPos.y);
  float S = uS + aPos.x * uU;
  float ly = aPos.y * uH;
  vS = S;
  float n = S / (uW * 0.5);
  float a = uBend * (0.2 * n * abs(n) + 0.07 * sin(uTime * 0.45 + S * 0.0032)) + uVel * 0.006 * n;
  float wave = uBend * (0.13 + abs(uVel) * 0.007) * sin(S * 0.0038 - uTime * 0.6) * uH;
  // Hover: the film rises toward you in one smooth bump centred on the frame under the pointer, as if lifted
  // from underneath, and the light gathers there while the rest of the roll dims a little.
  float g = exp(-pow((S - uHoverS) / (uU * 0.85), 2.0));
  vec3 p = vec3(S, ly * cos(a) + wave + uHover * 0.05 * uH * g, ly * sin(a) - uBend * 0.07 * n * n * uW + uHover * 46.0 * g);
  vShade = (0.8 + 0.2 * cos(a)) * clamp(1.0 + p.z / (uW * 0.75), 0.55, 1.0) * (1.0 + uHover * (0.05 * g - 0.16 * (1.0 - g)));
  float f = ${FOCAL.toFixed(6)};
  gl_Position = vec4(f * p.x * uCanvasH / uW, f * p.y, 0.0, uCanvasH * 0.5 * f - p.z);
}`;

/* The film (base, holes, edge printing and photo, drawn into one texture per item), shaded by how far
   it turns from the light; the holes are cut right through. */
const fragment = `#version 300 es
precision highp float;
in vec2 vUv;
in float vShade;
in float vS;
uniform sampler2D uTex;
uniform float uHead;
out vec4 outColor;
void main() {
  // Nothing ahead of the film's head while it's being fed in.
  if (vS < uHead) discard;
  vec4 c = texture(uTex, vUv);
  if (c.a < 0.5) discard;
  outColor = vec4(c.rgb * vShade, 1.0);
}`;

const mod = (n: number, m: number) => ((n % m) + m) % m;

type Engine = {
  goTo: (index: number) => void;
  focus: (index: number) => void;
  select: (index: number) => void;
};

/**
 * A roll of 35mm film running across the page: sprocket holes, edge printing and a photo in every
 * frame. It runs off both edges and loops forever, arcing away and waving gently; drag it (or swipe
 * sideways on a trackpad) and it coasts to a stop, bending harder the faster it goes. Left alone it
 * drifts. It arrives flowing in from the right edge, head first. Under the cursor the
 * film rises in a smooth bump and the light gathers on that frame; the one in the middle (or under the
 * cursor) is captioned underneath. Without WebGL, or with reduced motion, it's a plain scrolling row.
 */
export function FilmReel({
  items,
  label = "REACTHIVE 400",
  drift = 20,
  bend = 1,
  onSelect,
  className = "",
}: FilmReelProps) {
  const band = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const engine = useRef<Engine | null>(null);
  const [current, setCurrent] = useState(0);
  const [ready, setReady] = useState(false);
  const [plain, setPlain] = useState(false);
  const [restored, setRestored] = useState(0);
  const settings = useRef({ drift, bend, onSelect });
  useEffect(() => {
    settings.current = { drift, bend, onSelect };
  }, [drift, bend, onSelect]);

  useEffect(() => {
    const host = band.current;
    const el = canvas.current;
    if (!host || !el || !items.length) return;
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

    // One plane, cut into 40 columns so it can bend, shared by every frame.
    const columns = 40;
    const verts: number[] = [];
    for (let c = 0; c < columns; c++) {
      const [x0, x1] = [c / columns - 0.5, (c + 1) / columns - 0.5];
      verts.push(x0, -0.5, x1, -0.5, x0, 0.5, x0, 0.5, x1, -0.5, x1, 0.5);
    }
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(program, "aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
    gl.bindVertexArray(null);

    // One texture per item: blank film until its photo is drawn in.
    const aniso = gl.getExtension("EXT_texture_filter_anisotropic");
    const textures = items.map(() => {
      const tex = gl.createTexture()!;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        1,
        1,
        0,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        new Uint8Array([18, 18, 18, 255]),
      );
      return tex;
    });

    const n = items.length;
    // The roll loops, so short lists repeat until there's enough film to run off both edges.
    const slots = n * Math.ceil(24 / n);
    const along = new Float32Array(slots);
    // The hover bump: where along the film it sits (eased toward the frame under the pointer) and how high.
    let bumpS = 0;
    let bump = 0;
    // The entrance: once the photos are in, the whole roll flows in from the right edge, head first.
    let intro = -1;
    let pull = 0;
    let width = 1;
    let height = 1;
    let stripH = 1;
    let unit = 1;
    let time = 0;
    let vel = 0;
    let hover = -1;
    let focus = -1;
    let shown = -1;

    // The roll's offset in px, and its speed in px per 60th of a second (drags and throws feel the same at any refresh rate).
    let x = 0;
    let v = 0;
    let hovered = false;
    let moved = false;
    let drag: { start: number; x: number; last: number; t: number } | null = null;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = el.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      el.width = Math.round(width * dpr);
      el.height = Math.round(height * dpr);
      // On narrow screens the film is drawn smaller, so several frames show and the bend reads.
      stripH = width < 810 ? host.offsetHeight * 0.78 : host.offsetHeight;
      const first = unit === 1;
      unit = stripH * CELL;
      if (first) x = -unit * 0.4;
    };
    const ro = new ResizeObserver(resize);
    ro.observe(host);

    const centre = (k: number) => {
      const loop = unit * slots;
      return mod(k * unit + x + pull + unit / 2 - width / 2 + loop / 2, loop) - loop / 2;
    };

    // The bent position of a point on the film, projected to px from the canvas's top left (the shader's curve).
    const project = (S: number, ly: number) => {
      const b = settings.current.bend;
      const nn = S / (width * 0.5);
      const a =
        b * (0.2 * nn * Math.abs(nn) + 0.07 * Math.sin(time * 0.45 + S * 0.0032)) +
        vel * 0.006 * nn;
      const wave = b * (0.13 + Math.abs(vel) * 0.007) * Math.sin(S * 0.0038 - time * 0.6) * stripH;
      const px = S;
      const py = ly * Math.cos(a) + wave;
      const pz = ly * Math.sin(a) - b * 0.07 * nn * nn * width;
      const w = height * 0.5 * FOCAL - pz;
      const sx = (FOCAL * px * height) / width / w;
      const sy = (FOCAL * py) / w;
      return { x: ((sx + 1) / 2) * width, y: ((1 - sy) / 2) * height };
    };
    // The frame under a point, nearest the middle when two overlap, or -1.
    const pick = (px: number, py: number) => {
      const fw = stripH * FRAME_W;
      const fh = stripH * FRAME_H;
      let best = -1;
      for (let k = 0; k < slots; k++) {
        const s = along[k];
        if (Math.abs(s) > width * 0.75) continue;
        const poly: { x: number; y: number }[] = [];
        for (const side of [1, -1]) {
          for (let i = 0; i <= 6; i++) {
            const t = side === 1 ? i / 6 : 1 - i / 6;
            poly.push(project(s - fw / 2 + fw * t, (side * fh) / 2));
          }
        }
        let inside = false;
        for (let a = 0, b = poly.length - 1; a < poly.length; b = a++) {
          const [pa, pb] = [poly[a], poly[b]];
          if (pa.y > py !== pb.y > py && px < ((pb.x - pa.x) * (py - pa.y)) / (pb.y - pa.y) + pa.x)
            inside = !inside;
        }
        if (inside && (best < 0 || Math.abs(s) < Math.abs(along[best]))) best = k;
      }
      return best;
    };

    const draw = () => {
      gl.viewport(0, 0, el.width, el.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(program);
      gl.bindVertexArray(vao);
      gl.uniform1f(u("uW"), width);
      gl.uniform1f(u("uCanvasH"), height);
      gl.uniform1f(u("uH"), stripH);
      gl.uniform1f(u("uU"), unit);
      gl.uniform1f(u("uTime"), time);
      gl.uniform1f(u("uVel"), vel);
      gl.uniform1f(u("uBend"), settings.current.bend);
      gl.uniform1f(u("uHoverS"), bumpS);
      gl.uniform1f(u("uHover"), bump);
      gl.uniform1f(u("uHead"), intro >= 0 ? pull - width * 1.2 : -1e9);
      gl.uniform1i(u("uTex"), 0);
      gl.activeTexture(gl.TEXTURE0);
      // Furthest first, so frames curving away sit behind the ones in front.
      const order = Array.from({ length: slots }, (_, k) => k)
        .filter((k) => Math.abs(along[k]) < width * 1.6)
        .sort((a, b) => Math.abs(along[b]) - Math.abs(along[a]));
      for (const k of order) {
        gl.uniform1f(u("uS"), along[k]);
        gl.bindTexture(gl.TEXTURE_2D, textures[k % n]);
        gl.drawArrays(gl.TRIANGLES, 0, verts.length / 2);
      }
      gl.bindVertexArray(null);
    };

    let raf = 0;
    let last = 0;
    let onScreen = true;
    const tick = (now: number) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
      last = now;
      const k = dt * 60;
      if (!drag) {
        x += v * k;
        v *= 0.94 ** k;
        if (Math.abs(v) < 0.02) v = 0;
        if (!hovered && v === 0) x -= settings.current.drift * dt;
      }
      time += dt;
      // The entrance: the film flows in from the right edge, its cut head leading, fast then settling, and its
      // speed feeds the bend so it whips and waves as it comes.
      let pulled = 0;
      if (intro >= 0) {
        intro += dt;
        const t = Math.min(1, intro / 1.8);
        const before = pull;
        pull = width * 1.8 * (1 - t) ** 3;
        pulled = (pull - before) / k;
        if (t >= 1) {
          intro = -1;
          pull = 0;
        }
      }
      vel += (Math.max(-10, Math.min(10, v + pulled)) - vel) * (1 - 0.88 ** k);
      for (let s = 0; s < slots; s++) along[s] = centre(s);
      // The bump glides to the frame under the pointer (or the focused one) and rises; with neither it settles.
      const target = hover >= 0 ? hover : focus;
      if (target >= 0) {
        bumpS = bump < 0.02 ? along[target] : bumpS + (along[target] - bumpS) * (1 - 0.8 ** k);
        bump += (1 - bump) * (1 - 0.9 ** k);
      } else bump += (0 - bump) * (1 - 0.88 ** k);
      draw();
      // The caption follows the frame under the cursor, else the one nearest the middle.
      let middle = 0;
      for (let s = 1; s < slots; s++) if (Math.abs(along[s]) < Math.abs(along[middle])) middle = s;
      const next = (hover >= 0 ? hover : middle) % n;
      if (next !== shown) setCurrent((shown = next));
      raf = onScreen && !document.hidden ? requestAnimationFrame(tick) : 0;
      if (!raf) last = 0;
    };
    const run = () => {
      if (!raf && onScreen && !document.hidden) raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      run();
    });
    io.observe(el);
    document.addEventListener("visibilitychange", run);

    // Draws every item's film (base, holes, edge printing, photo) into its texture, then fades the reel in.
    let stopped = false;
    const build = async () => {
      const probe = document.createElement("span");
      probe.className = "font-mono";
      document.body.append(probe);
      const mono = getComputedStyle(probe).fontFamily || "monospace";
      probe.remove();
      await document.fonts.ready;
      const C = 512;
      const w = Math.round(C * CELL);
      await Promise.all(
        items.map(async (item, i) => {
          const img = await new Promise<HTMLImageElement | null>((resolve) => {
            const im = new Image();
            im.crossOrigin = "anonymous";
            im.decoding = "async";
            im.onload = () => resolve(im);
            im.onerror = () => resolve(null);
            im.src = item.src;
          });
          await img?.decode().catch(() => {});
          if (stopped || gl.isContextLost()) return;
          const c = document.createElement("canvas");
          c.width = w;
          c.height = C;
          const ctx = c.getContext("2d")!;
          ctx.fillStyle = "#121212";
          ctx.fillRect(0, 0, w, C);
          // Sprocket holes, cut right through.
          const pitch = w / HOLES;
          ctx.globalCompositeOperation = "destination-out";
          for (let k = 0; k < HOLES; k++) {
            for (const y of [C * 0.025, C * (1 - 0.025 - 0.055)]) {
              ctx.beginPath();
              ctx.roundRect(k * pitch + pitch * 0.3, y, pitch * 0.4, C * 0.055, 3);
              ctx.fill();
            }
          }
          ctx.globalCompositeOperation = "source-over";
          // Edge printing, grey on the black.
          ctx.fillStyle = "#9d9d99";
          ctx.font = `500 ${Math.round(C * 0.04)}px ${mono}`;
          ctx.textBaseline = "middle";
          const fx = (w - C * FRAME_W) / 2;
          ctx.fillText(`${i + 4}  ▸ ${i + 4}A`, fx + C * 0.02, C * 0.87);
          if (i % 3 === 0 && label) ctx.fillText(label, w * 0.45, C * 0.13);
          // The photo, cover-fitted into a 3:2 frame with softly rounded corners.
          if (img) {
            const fw = C * FRAME_W;
            const fh = C * FRAME_H;
            const scale = Math.max(fw / img.naturalWidth, fh / img.naturalHeight);
            const [sw, sh] = [fw / scale, fh / scale];
            ctx.save();
            ctx.beginPath();
            ctx.roundRect(fx, (C - fh) / 2, fw, fh, 4);
            ctx.clip();
            ctx.drawImage(
              img,
              (img.naturalWidth - sw) / 2,
              (img.naturalHeight - sh) / 2,
              sw,
              sh,
              fx,
              (C - fh) / 2,
              fw,
              fh,
            );
            ctx.restore();
          }
          gl.bindTexture(gl.TEXTURE_2D, textures[i]);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
          gl.generateMipmap(gl.TEXTURE_2D);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
          if (aniso)
            gl.texParameterf(
              gl.TEXTURE_2D,
              aniso.TEXTURE_MAX_ANISOTROPY_EXT,
              Math.min(8, gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)),
            );
        }),
      );
      if (!stopped) {
        intro = 0;
        setReady(true);
      }
    };
    void build();

    const local = (e: PointerEvent | MouseEvent) => {
      const r = el.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const select = (k: number) => {
      const i = k % n;
      settings.current.onSelect?.(i);
      if (items[i].href) window.location.assign(items[i].href!);
    };
    const down = (e: PointerEvent) => {
      if (e.button !== 0) return;
      drag = { start: e.clientX, x, last: e.clientX, t: performance.now() };
      moved = false;
      v = 0;
    };
    const move = (e: PointerEvent) => {
      if (!drag) {
        if (hovered && e.pointerType === "mouse") {
          const p = local(e);
          hover = pick(p.x, p.y);
          if (hover >= 0) host.dataset.over = "";
          else delete host.dataset.over;
        }
        return;
      }
      const dx = e.clientX - drag.start;
      if (Math.abs(dx) > 6 && !moved) {
        moved = true;
        // Keeps the drag when the pointer leaves the reel; a pointer that's already gone drags without it.
        try {
          host.setPointerCapture(e.pointerId);
        } catch {}
        host.dataset.dragging = "";
        hover = -1;
      }
      const now = performance.now();
      v = ((e.clientX - drag.last) / Math.max(now - drag.t, 1)) * 16;
      drag.last = e.clientX;
      drag.t = now;
      x = drag.x + dx;
    };
    const up = () => {
      drag = null;
      delete host.dataset.dragging;
    };
    const click = (e: MouseEvent) => {
      if (moved) return;
      const p = local(e);
      const k = pick(p.x, p.y);
      if (k >= 0) select(k);
    };
    // Sideways swipes only; the page keeps its vertical scroll.
    const wheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      v -= e.deltaX * 0.08;
    };
    const enter = () => (hovered = true);
    const leave = () => {
      hovered = false;
      hover = -1;
      delete host.dataset.over;
    };

    engine.current = {
      // Brings an item's nearest copy to the middle, where the film rises toward you.
      goTo: (i) => {
        let best = -1;
        for (let k = i; k < slots; k += n)
          if (best < 0 || Math.abs(centre(k)) < Math.abs(centre(best))) best = k;
        x -= centre(best);
        v = 0;
        focus = best;
      },
      focus: (i) => (focus = i),
      select: (i) => {
        let best = i;
        for (let k = i; k < slots; k += n)
          if (Math.abs(centre(k)) < Math.abs(centre(best))) best = k;
        select(best);
      },
    };

    host.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    host.addEventListener("click", click);
    host.addEventListener("wheel", wheel, { passive: false });
    host.addEventListener("pointerenter", enter);
    host.addEventListener("pointerleave", leave);
    resize();
    run();

    return () => {
      stopped = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", run);
      engine.current = null;
      el.removeEventListener("webglcontextlost", onLost);
      el.removeEventListener("webglcontextrestored", onRestored);
      host.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      host.removeEventListener("click", click);
      host.removeEventListener("wheel", wheel);
      host.removeEventListener("pointerenter", enter);
      host.removeEventListener("pointerleave", leave);
      textures.forEach((t) => gl.deleteTexture(t));
      gl.deleteBuffer(buffer);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(program);
    };
  }, [items, label, restored]);

  const now = items[current] ?? items[0];
  if (!now) return null;

  if (plain) {
    return (
      <div
        className={`flex snap-x snap-mandatory gap-3 overflow-x-auto bg-[#121212] px-4 py-6 ${className}`}
      >
        {items.map((it, i) => (
          <figure key={it.src} className="w-[min(70vw,24rem)] shrink-0 snap-center">
            <button
              type="button"
              onClick={() => {
                onSelect?.(i);
                if (it.href) window.location.assign(it.href);
              }}
              className="block w-full"
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- any picture source */}
              <img
                src={it.src}
                alt={it.alt}
                className="aspect-[3/2] w-full rounded-[3px] object-cover"
              />
            </button>
            {it.title && (
              <figcaption className="mt-2 text-sm font-medium text-white">{it.title}</figcaption>
            )}
          </figure>
        ))}
      </div>
    );
  }

  return (
    <div className={className}>
      <div
        ref={band}
        className="relative h-[40svh] min-h-56 cursor-grab touch-pan-y select-none data-dragging:cursor-grabbing data-over:cursor-pointer md:h-[33svh]"
      >
        {/* Taller than the strip, so the bends have room. */}
        <canvas
          ref={canvas}
          aria-hidden="true"
          className={`pointer-events-none absolute inset-x-0 -top-[45%] h-[190%] w-full ${ready ? "opacity-100" : "opacity-0"}`}
        />
        <ul className="sr-only">
          {items.map((it, i) => (
            <li key={it.src}>
              <button
                type="button"
                onFocus={() => engine.current?.goTo(i)}
                onBlur={() => engine.current?.focus(-1)}
                onClick={() => engine.current?.select(i)}
              >
                {it.title ?? it.alt}
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* One caption, for the frame in the middle or under the cursor, well clear of the film's wave. It rises
          in once the roll has arrived, and each line rolls up into place when the frame changes. */}
      <div
        aria-live="polite"
        className={`relative mt-[clamp(3.5rem,9svh,6rem)] flex flex-col items-center px-5 text-center transition-[opacity,translate] duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] ${ready ? "translate-y-0 opacity-100 delay-[900ms]" : "translate-y-4 opacity-0"}`}
      >
        <Roll
          k={current}
          className="font-mono text-[12px] tracking-[0.04em] tabular-nums opacity-65"
        >
          {String(current + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
        </Roll>
        <Roll
          k={current}
          delay={60}
          className="mt-2 text-[clamp(1.35rem,2.1vw,1.9rem)] leading-[1.15] font-medium tracking-[-0.03em]"
        >
          {now.title ?? now.alt}
        </Roll>
        {now.caption && (
          <Roll k={current} delay={120} className="mt-1 text-[15px] leading-[22px] opacity-70">
            {now.caption}
          </Roll>
        )}
      </div>
      <style>{`
        @keyframes film-roll { from { transform: translateY(105%); } to { transform: none; } }
        @media (prefers-reduced-motion: reduce) { .film-roll { animation: none !important; } }
      `}</style>
    </div>
  );
}

/** One line of the caption, clipped top and bottom, that rolls up into place whenever k changes. */
function Roll({
  k,
  delay = 0,
  className = "",
  children,
}: {
  k: number;
  delay?: number;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span className={`block overflow-hidden py-[0.08em] ${className}`}>
      <span
        key={k}
        className="film-roll block"
        style={{ animation: `film-roll 0.7s cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms both` }}
      >
        {children}
      </span>
    </span>
  );
}
