"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

export type StripItem = {
  src: string;
  alt?: string;
  /** Play `src` as a muted, looping video instead of an image. */
  video?: boolean;
  poster?: string;
  /** Shown under the tile on hover. */
  title?: string;
  meta?: string;
  href?: string;
};

type Props = {
  /** The pictures in the row. It hangs from the top edge. */
  items: StripItem[];
  /** How far the row travels per pixel of wheel, trackpad or page scroll. */
  speed?: number;
  /** A slow, steady glide when nothing moves it, in pixels per second, in the direction it last went. */
  drift?: number;
  /** How far the bottom of each picture trails behind its top when the row moves fast, in pixels. */
  lean?: number;
  /** Move the row with the wheel and trackpad (the wheel then stays inside it). Dragging always works. */
  wheel?: boolean;
  /** Each tile's width, any CSS length. */
  tileWidth?: string;
  /**
   * A tile's height, as a share of its width, at the left edge of the screen and at the right. In between
   * it's set by where the tile is, so the row's bottom edge climbs like a staircase and each picture grows
   * as it travels right and shrinks as it travels left.
   */
  heights?: [left: number, right: number];
  /** Space above the row, in pixels. */
  inset?: number;
  /** What sits under the row. */
  children?: ReactNode;
  className?: string;
};

const mod = (a: number, n: number) => ((a % n) + n) % n;

/* Each picture is a plane cut into thin rows. Its top stays where the tile is and lower rows trail
   behind, almost in a straight line, so the tile leans into a parallelogram with slanted sides. */
const VERTEX = `#version 300 es
in vec2 a_uv;
uniform vec4 u_rect;   // x, y, width, height in CSS pixels
uniform vec2 u_view;   // canvas size in CSS pixels
uniform float u_lean;  // how far the bottom trails, in pixels
out vec2 v_uv;
void main() {
  vec2 p = u_rect.xy + a_uv * u_rect.zw;
  p.x += u_lean * mix(a_uv.y, a_uv.y * a_uv.y, 0.2);
  vec2 clip = p / u_view * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
  v_uv = a_uv;
}`;

const FRAGMENT = `#version 300 es
precision mediump float;
in vec2 v_uv;
uniform sampler2D u_image;
uniform vec4 u_cover; // scale.xy, offset.xy into the picture
out vec4 color;
void main() {
  color = texture(u_image, v_uv * u_cover.xy + u_cover.zw);
}`;

const ROWS = 24;

type Shown = { x: number; y: number; w: number; h: number; full: number; src: string };

type Drawer = {
  draw: (tiles: Shown[], lean: number) => void;
  resize: (w: number, h: number) => void;
  dispose: () => void;
};

/** The WebGL side: one shader, one sliced plane, a texture per picture. Null without WebGL2. */
function createDrawer(
  canvas: HTMLCanvasElement,
  sources: Map<string, HTMLImageElement | HTMLVideoElement>,
): Drawer | null {
  const gl = canvas.getContext("webgl2", {
    antialias: true,
    premultipliedAlpha: true,
    alpha: true,
  });
  if (!gl) return null;
  const shader = (type: number, code: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, code);
    gl.compileShader(s);
    return s;
  };
  const program = gl.createProgram()!;
  gl.attachShader(program, shader(gl.VERTEX_SHADER, VERTEX));
  gl.attachShader(program, shader(gl.FRAGMENT_SHADER, FRAGMENT));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  // A strip of thin rows from top (y 0) to bottom (y 1).
  const uv: number[] = [];
  for (let i = 0; i <= ROWS; i++) uv.push(0, i / ROWS, 1, i / ROWS);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(uv), gl.STATIC_DRAW);
  const at = gl.getAttribLocation(program, "a_uv");
  gl.enableVertexAttribArray(at);
  gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);

  const u = (name: string) => gl.getUniformLocation(program, name);
  const uRect = u("u_rect");
  const uView = u("u_view");
  const uLean = u("u_lean");
  const uCover = u("u_cover");
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const textures = new Map<string, { tex: WebGLTexture; w: number; h: number }>();
  const texture = (src: string) => {
    const el = sources.get(src);
    if (!el) return null;
    const video = el instanceof HTMLVideoElement;
    const w = video ? el.videoWidth : el.naturalWidth;
    const h = video ? el.videoHeight : el.naturalHeight;
    if (!w || !h || (!video && !el.complete)) return null;
    let t = textures.get(src);
    if (!t) {
      const tex = gl.createTexture()!;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, el);
      t = { tex, w, h };
      textures.set(src, t);
    } else {
      gl.bindTexture(gl.TEXTURE_2D, t.tex);
      // Videos change every frame.
      if (video) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, el);
    }
    return t;
  };

  let view = { w: 1, h: 1 };
  return {
    resize(w, h) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      view = { w, h };
      gl.viewport(0, 0, canvas.width, canvas.height);
    },
    draw(tiles, lean) {
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(uView, view.w, view.h);
      gl.uniform1f(uLean, lean);
      for (const t of tiles) {
        const tex = texture(t.src);
        if (!tex) continue;
        // The picture covers the tile at its tallest and stays that size; a shorter tile shows less of
        // its bottom instead of rescaling it.
        const box = t.w / t.full;
        const image = tex.w / tex.h;
        const sx = image > box ? box / image : 1;
        const sy = image > box ? 1 : image / box;
        gl.uniform4f(uCover, sx, sy * (t.h / t.full), (1 - sx) / 2, (1 - sy) / 2);
        gl.uniform4f(uRect, t.x, t.y, t.w, t.h);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, (ROWS + 1) * 2);
      }
    },
    dispose() {
      textures.forEach((t) => gl.deleteTexture(t.tex));
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}

/**
 * An endless row of pictures hanging just under the top of the section. Each tile's height comes from
 * where it is: short at the left, tall at the right, so the bottom edge climbs like a staircase and a
 * picture grows as it travels right. Scroll, swipe or drag and the row slides without end, every tile
 * leaning back the faster it goes, then standing straight as it glides to rest.
 */
export function LeanStrip({
  items,
  speed = 0.7,
  drift = 24,
  lean = 44,
  wheel = true,
  tileWidth = "clamp(10rem, 29vw, 28rem)",
  heights = [0.76, 1.18],
  inset = 10,
  children,
  className,
}: Props) {
  const root = useRef<HTMLDivElement>(null);
  const settings = useRef({ speed, drift, lean, wheel, heights });
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    settings.current = { speed, drift, lean, wheel, heights };
  });

  useEffect(() => {
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const track = el.querySelector<HTMLElement>("[data-track]")!;
    const state = {
      offset: 0, // where the row is, in pixels
      target: 0, // where it's heading
      dir: 1,
      swing: 0, // how far the bottoms trail, in pixels, signed
      lastScroll: window.scrollY,
      drag: null as null | { x: number; start: number; moved: boolean },
      visible: true,
    };

    // The pictures to draw from: one image per source (videos use the tile's own element).
    const sources = new Map<string, HTMLImageElement | HTMLVideoElement>();
    for (const it of items) {
      if (sources.has(it.src) || it.video) continue;
      const img = new Image();
      img.crossOrigin = "anonymous"; // so WebGL may read pictures from another server that allows it
      img.decoding = "async";
      img.src = it.src;
      sources.set(it.src, img);
    }
    // A fresh canvas each time: a canvas whose context was released can't make another.
    const canvas = document.createElement("canvas");
    canvas.setAttribute("aria-hidden", "true");
    canvas.style.cssText =
      "position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:10";
    const drawer = reduced ? null : createDrawer(canvas, sources);
    if (drawer) el.prepend(canvas);
    // With WebGL drawing the pictures, the tiles' own pictures hide (they stay for layout and hover).
    if (drawer) el.setAttribute("data-gl", "");

    // Each tile's place in the row, measured once per resize, so the loop never reads layout.
    let tiles: { el: HTMLElement; left: number; width: number; src: string; h: number }[] = [];
    let setWidth = 0;
    let width = el.clientWidth;
    let top = 0;
    const measure = () => {
      width = el.clientWidth;
      // Real, fractional sizes: offsetLeft and offsetWidth round to whole pixels, which would open
      // hairline gaps between tiles. Measured against the track, so its own slide doesn't count.
      const base = track.getBoundingClientRect();
      setWidth =
        (track.firstElementChild as HTMLElement | null)?.getBoundingClientRect().width ?? 0;
      top = base.top - el.getBoundingClientRect().top;
      tiles = [...track.querySelectorAll<HTMLElement>("[data-tile]")].map((t) => {
        const video = t.querySelector("video");
        const src = t.dataset.src ?? "";
        if (video && !sources.has(src)) sources.set(src, video);
        const r = t.getBoundingClientRect();
        return { el: t, left: r.left - base.left, width: r.width, src, h: -1 };
      });
      drawer?.resize(el.clientWidth, el.clientHeight);
      dirty = true;
    };
    let dirty = true;
    measure();

    // The drift follows the way you last moved it, but only turns round on a deliberate move back: a
    // few pixels the other way (a trackpad's momentum tailing off) don't count.
    let against = 0;
    const push = (px: number) => {
      if (!px) return;
      state.target += px;
      if (Math.sign(px) === state.dir) against = 0;
      else if ((against += Math.abs(px)) > 40) {
        state.dir = Math.sign(px);
        against = 0;
      }
    };

    let lastX = NaN;
    let lastSwing = NaN;
    const hasVideo = items.some((it) => it.video);
    let then = performance.now();
    let frame = 0;
    // Only run while on screen and, with reduced motion, only for a moment after an input, so nothing spins idle.
    const watched = el;
    let running = false;
    let onScreen = true;
    let quiet = performance.now() + 1500;
    const wake = () => {
      quiet = performance.now() + 1500;
      if (running || !onScreen) return;
      running = true;
      frame = requestAnimationFrame(tick);
    };
    const watch = new IntersectionObserver(
      ([e]) => {
        onScreen = e.isIntersecting;
        wake();
      },
      { rootMargin: "100px" },
    );
    watch.observe(watched);
    watched.addEventListener("pointermove", wake, { passive: true });
    watched.addEventListener("pointerdown", wake, { passive: true });
    watched.addEventListener("wheel", wake, { passive: true });
    addEventListener("scroll", wake, { passive: true });
    addEventListener("resize", wake);
    const tick = (now: number) => {
      if (!onScreen || (reduced && now > quiet)) {
        running = false;
        return;
      }
      frame = requestAnimationFrame(tick);
      const dt = Math.min((now - then) / 1000, 0.1);
      then = now;
      // Page scroll moves it too, while it's on screen.
      const scrolled = window.scrollY - state.lastScroll;
      state.lastScroll = window.scrollY;
      if (!state.visible || !setWidth) return;
      const { speed, drift, lean, heights } = settings.current;
      push(scrolled * speed);
      if (!state.drag && !reduced) state.target += drift * state.dir * dt;

      const before = state.offset;
      state.offset += (state.target - state.offset) * (reduced ? 1 : 1 - Math.pow(0.9, dt * 60));
      const v = dt ? (state.offset - before) / dt : 0;

      // The faster it goes, the further each tile's bottom trails behind its top. The drift alone
      // doesn't count, so the tiles rest upright.
      const fast = Math.max(0, Math.abs(v) - drift * 2);
      const goal = reduced ? 0 : Math.sign(v) * Math.min(1, fast / 2000) * lean;
      state.swing += (goal - state.swing) * (1 - Math.pow(0.86, dt * 60));
      if (Math.abs(state.swing) < 0.05) state.swing = 0;

      const x = -mod(state.offset, setWidth);
      if (!dirty && x === lastX && state.swing === lastSwing && !hasVideo) return;
      track.style.transform = `translate3d(${x}px, 0, 0)`;

      // Heights by place: the tile's middle, from the left edge (0) to the right (1).
      const shown: Shown[] = [];
      for (const t of tiles) {
        const left = t.left + x;
        const full = t.width * heights[1];
        const along = Math.min(1, Math.max(0, (left + t.width / 2) / width));
        const h = t.width * (heights[0] + (heights[1] - heights[0]) * along);
        // The tile itself follows, for hover and the label (skipped when the change can't be seen).
        if (Math.abs(h - t.h) > 0.5) {
          t.h = h;
          t.el.style.setProperty("--h", `${h}px`);
        }
        if (
          drawer &&
          left + t.width > -Math.abs(state.swing) &&
          left < width + Math.abs(state.swing)
        ) {
          // Half a pixel wider, so neighbours overlap and no seam shows between them.
          shown.push({ x: left - 0.25, y: top, w: t.width + 0.5, h, full, src: t.src });
        }
      }
      drawer?.draw(shown, state.swing);
      lastX = x;
      lastSwing = state.swing;
      dirty = false;
    };
    wake();
    // Redraw once each picture arrives.
    sources.forEach(
      (s) =>
        s instanceof HTMLImageElement &&
        s.addEventListener("load", () => (dirty = true), { once: true }),
    );

    const onWheel = (e: WheelEvent) => {
      if (!settings.current.wheel) return;
      e.preventDefault();
      const unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? el.clientHeight : 1;
      // Down and right both move it forward. Both amounts count on every event, rather than whichever is
      // larger, so a trackpad's small sideways wobble can't flip the direction for a moment.
      const d = e.deltaY + e.deltaX;
      push(d * unit * settings.current.speed);
    };
    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      state.drag = { x: e.clientX, start: state.target, moved: false };
    };
    const onMove = (e: PointerEvent) => {
      const d = state.drag;
      if (!d) return;
      const dx = e.clientX - d.x;
      if (!d.moved && Math.abs(dx) > 6) {
        d.moved = true;
        el.setPointerCapture(e.pointerId);
      }
      if (d.moved) push(d.start - dx - state.target);
    };
    const onUp = (e: PointerEvent) => {
      const d = state.drag;
      state.drag = null;
      if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
      // A drag isn't a click on the tile under it.
      if (d?.moved)
        el.addEventListener("click", (c) => c.preventDefault(), { capture: true, once: true });
    };

    const ro = new ResizeObserver(measure);
    ro.observe(el);
    ro.observe(track);
    const io = new IntersectionObserver(([entry]) => {
      state.visible = entry.isIntersecting;
      for (const v of el.querySelectorAll("video")) {
        if (entry.isIntersecting) v.play().catch(() => {});
        else v.pause();
      }
    });
    io.observe(el);
    el.addEventListener("wheel", onWheel, { passive: false });
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onUp);
    return () => {
      cancelAnimationFrame(frame);
      watch.disconnect();
      watched.removeEventListener("pointermove", wake);
      watched.removeEventListener("pointerdown", wake);
      watched.removeEventListener("wheel", wake);
      removeEventListener("scroll", wake);
      removeEventListener("resize", wake);
      ro.disconnect();
      io.disconnect();
      drawer?.dispose();
      canvas.remove();
      el.removeAttribute("data-gl");
      el.removeEventListener("wheel", onWheel);
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);
    };
  }, [reduced, items]);

  return (
    <div
      ref={root}
      data-lenis-prevent
      className={`relative isolate flex touch-pan-y flex-col justify-between overflow-hidden select-none ${className ?? ""}`}
    >
      <Row items={items} tileWidth={tileWidth} tallest={heights[1]} inset={inset} />
      <div className="relative z-0 flex min-h-0 flex-1 flex-col justify-end">{children}</div>
    </div>
  );
}

/** The endless row: enough copies of the items to cover any screen, slid by the parent's loop. */
function Row({
  items,
  tileWidth,
  tallest,
  inset,
}: {
  items: StripItem[];
  tileWidth: string;
  tallest: number;
  inset: number;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [copies, setCopies] = useState(2);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      const set = el.querySelector<HTMLElement>("[data-track] > *");
      if (!set?.offsetWidth) return;
      setCopies(Math.max(2, Math.ceil(el.offsetWidth / set.offsetWidth) + 1));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  return (
    <div ref={box} style={{ paddingTop: inset }} className="relative z-20">
      <div data-track className="flex w-max items-start will-change-transform">
        {Array.from({ length: copies }, (_, c) => (
          <div key={c} aria-hidden={c > 0 || undefined} className="flex shrink-0 items-start">
            {items.map((it, i) => (
              <Tile key={i} item={it} width={tileWidth} tallest={tallest} hidden={c > 0} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * A tile is as tall as the tallest a tile gets; its visible part (and what you can hover) is the top
 * --h of it, set by the loop from where it is.
 */
function Tile({
  item: it,
  width,
  tallest,
  hidden,
}: {
  item: StripItem;
  width: string;
  tallest: number;
  hidden: boolean;
}) {
  const media = it.video ? (
    <video
      src={it.src}
      poster={it.poster}
      muted
      loop
      playsInline
      autoPlay
      preload="metadata"
      crossOrigin="anonymous"
      className="size-full object-cover"
    />
  ) : (
    // eslint-disable-next-line @next/next/no-img-element -- any source, sized by the tile; loaded up front, since the tiles slide in by transform
    <img
      src={it.src}
      alt={hidden ? "" : (it.alt ?? it.title ?? "")}
      draggable={false}
      decoding="async"
      fetchPriority="low"
      className="size-full object-cover"
    />
  );
  const label = (it.title || it.meta) && (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute top-0 left-3 translate-y-[calc(var(--h,100%)+10px)] opacity-0 transition-opacity duration-300 ease-out peer-hover:opacity-100"
    >
      {it.title && (
        <span className="block text-[14px] leading-[16px] font-bold tracking-[-0.01em] whitespace-nowrap uppercase">
          {it.title}
        </span>
      )}
      {it.meta && (
        <span className="mt-0.5 block text-[10px] leading-[12px] whitespace-nowrap uppercase opacity-60">
          {it.meta}
        </span>
      )}
    </div>
  );
  const visible = (
    <span className="peer absolute inset-x-0 top-0 block h-(--h,100%) overflow-hidden">
      {/* The picture keeps the tallest size and is cropped from the bottom. Hidden while WebGL draws it
          (the root then has data-gl); shown without WebGL. */}
      <span
        style={{ aspectRatio: `1 / ${tallest}` }}
        className="block w-full bg-black/5 [[data-gl]_&]:bg-transparent [[data-gl]_&]:opacity-0"
      >
        {media}
      </span>
    </span>
  );
  const props = {
    "data-tile": "",
    "data-src": it.src,
    style: { width, aspectRatio: `1 / ${tallest}` },
    className: "pointer-events-none relative block shrink-0 [&>.peer]:pointer-events-auto",
  };
  return it.href && !hidden ? (
    <a href={it.href} {...props} draggable={false} aria-label={it.title ?? it.alt}>
      {visible}
      {label}
    </a>
  ) : (
    <div {...props}>
      {visible}
      {label}
    </div>
  );
}
