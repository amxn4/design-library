"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";

/*
 * The morph: a picture carried from one rectangle on screen to another as a WebGL plane cut into a
 * fine grid. Each point of the plane sets off later the further it is from a leading corner, then eases
 * in and out, so the corners arrive on different beats and the edges bend on the way. The
 * same delayed progress turns the picture from a duotone in one colour to full colour, leading side first.
 * Shared by Reel Reveal and Morph Gallery.
 */

export type Rect = { x: number; y: number; w: number; h: number };
export type Media = HTMLImageElement | HTMLVideoElement;

export type MorphStyle = {
  /** Which corner leads, as x and y each -1 or 1 (1, -1 is the top right). */
  lead?: [number, number];
  /** How far behind the leading corner the far corner sets off, as a share of the whole move. */
  spread?: number;
  /** Corner radius in CSS pixels, at both ends of the move. */
  radius?: number;
  /** The duotone colour, as a CSS hex colour. */
  tint?: string;
  /** How much of the duotone is left at the far end of the move, 0 (full colour) to 1. */
  tintAtEnd?: number;
  /** How much of the duotone shows at the start, 0 to 1. */
  tintAtStart?: number;
  /**
   * "bright" (the default): shadows in the tint, highlights a pale wash of it. "screen": exactly what CSS
   * draws for a greyscale picture with the tint screened over it, so a plane can hand over to (or take over
   * from) such a picture without a change; with black, plain black and white.
   */
  duotone?: "bright" | "screen";
};

export type Morph = {
  /** Sizes the canvas to its box (in CSS pixels). */
  resize: (width: number, height: number) => void;
  clear: () => void;
  /** Draws `media` part way (progress 0 to 1) from `from` to `to`, both in the canvas's CSS pixels. */
  draw: (media: Media, from: Rect, to: Rect, progress: number, style?: MorphStyle) => void;
  dispose: () => void;
};

const VERTEX = `#version 300 es
in vec2 a_uv;
uniform vec4 u_from;
uniform vec4 u_to;
uniform vec2 u_view;
uniform float u_progress;
uniform vec2 u_lead;
uniform float u_spread;
out vec2 v_uv;
out float v_t;

float ease(float t) { return t < 0.5 ? 4.0 * t * t * t : 1.0 - pow(-2.0 * t + 2.0, 3.0) / 2.0; }

void main() {
  // 0 at the leading corner, 1 at the far one.
  vec2 c = a_uv * 2.0 - 1.0;
  float reach = abs(u_lead.x) + abs(u_lead.y);
  float behind = reach > 0.0 ? clamp(0.5 - 0.5 * dot(u_lead, c) / reach, 0.0, 1.0) : 0.0;
  float t = ease(clamp(u_progress * (1.0 + u_spread) - behind * u_spread, 0.0, 1.0));
  vec2 a = u_from.xy + a_uv * u_from.zw;
  vec2 b = u_to.xy + a_uv * u_to.zw;
  vec2 p = mix(a, b, t);
  vec2 clip = p / u_view * 2.0 - 1.0;
  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
  v_uv = a_uv;
  v_t = t;
}`;

const FRAGMENT = `#version 300 es
precision highp float;
in vec2 v_uv;
in float v_t;
uniform sampler2D u_image;
uniform vec2 u_imageSize;
uniform vec4 u_from;
uniform vec4 u_to;
uniform float u_radius;
uniform vec3 u_tint;
uniform vec2 u_tintRange; // duotone at the start, at the end
uniform float u_screen;
out vec4 color;

// object-fit: cover for a box of the given aspect ratio.
vec2 cover(vec2 uv, float box) {
  float image = u_imageSize.x / u_imageSize.y;
  vec2 scale = image > box ? vec2(box / image, 1.0) : vec2(1.0, image / box);
  return uv * scale + (1.0 - scale) * 0.5;
}

void main() {
  vec2 size = mix(u_from.zw, u_to.zw, v_t);
  // Rounded corners, measured in pixels of the plane's current size.
  vec2 q = abs(v_uv - 0.5) * size - (size * 0.5 - u_radius);
  float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - u_radius;
  float alpha = 1.0 - smoothstep(-0.75, 0.75, d);
  if (alpha <= 0.0) discard;

  float box = mix(u_from.z / u_from.w, u_to.z / u_to.w, v_t);
  vec3 c = texture(u_image, cover(v_uv, box)).rgb;
  float lum = dot(c, vec3(0.299, 0.587, 0.114));
  // Shadows in the tint itself, highlights a pale wash of it: a bright duotone, not a dark one. Or, matching
  // CSS grayscale() under a screened tint: tint + grey - tint * grey.
  vec3 bright = mix(u_tint, mix(u_tint, vec3(1.0), 0.82), smoothstep(0.08, 0.9, lum));
  vec3 screen = mix(u_tint, vec3(1.0), dot(c, vec3(0.2126, 0.7152, 0.0722)));
  vec3 duo = u_screen > 0.5 ? screen : bright;
  // Colour comes in late, once the plane is most of the way there.
  float tinted = mix(u_tintRange.x, u_tintRange.y, smoothstep(0.62, 1.0, v_t));
  color = vec4(mix(c, duo, tinted) * alpha, alpha);
}`;

const ROWS = 40;
const COLS = 40;

const hex = (value: string): [number, number, number] => {
  const n = parseInt(value.replace("#", "").padEnd(6, "0").slice(0, 6), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};

/** The renderer, or null without WebGL2. */
export function createMorph(canvas: HTMLCanvasElement): Morph | null {
  const gl = canvas.getContext("webgl2", {
    antialias: true,
    alpha: true,
    premultipliedAlpha: true,
  });
  if (!gl) return null;
  const compile = (type: number, code: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, code);
    gl.compileShader(s);
    return s;
  };
  const program = gl.createProgram()!;
  gl.attachShader(program, compile(gl.VERTEX_SHADER, VERTEX));
  gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAGMENT));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  // A grid of COLS × ROWS cells, as triangles.
  const points: number[] = [];
  for (let j = 0; j < ROWS; j++) {
    for (let i = 0; i < COLS; i++) {
      const [x0, x1, y0, y1] = [i / COLS, (i + 1) / COLS, j / ROWS, (j + 1) / ROWS];
      points.push(x0, y0, x1, y0, x0, y1, x0, y1, x1, y0, x1, y1);
    }
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(points), gl.STATIC_DRAW);
  const at = gl.getAttribLocation(program, "a_uv");
  gl.enableVertexAttribArray(at);
  gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
  const count = points.length / 2;

  const u = (name: string) => gl.getUniformLocation(program, name);
  const uni = {
    from: u("u_from"),
    to: u("u_to"),
    view: u("u_view"),
    progress: u("u_progress"),
    lead: u("u_lead"),
    spread: u("u_spread"),
    imageSize: u("u_imageSize"),
    radius: u("u_radius"),
    tint: u("u_tint"),
    tintRange: u("u_tintRange"),
    screen: u("u_screen"),
  };
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

  const textures = new Map<Media, WebGLTexture>();
  const texture = (media: Media) => {
    const video = media instanceof HTMLVideoElement;
    const w = video ? media.videoWidth : media.naturalWidth;
    const h = video ? media.videoHeight : media.naturalHeight;
    if (!w || !h) return null;
    let tex = textures.get(media);
    const fresh = !tex;
    if (!tex) {
      tex = gl.createTexture()!;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      textures.set(media, tex);
    } else gl.bindTexture(gl.TEXTURE_2D, tex);
    // Videos change every frame; pictures are uploaded once.
    if (fresh || video) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, media);
    return { w, h };
  };

  let view = { w: 1, h: 1 };
  return {
    resize(width, height) {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      view = { w: width, h: height };
      gl.viewport(0, 0, canvas.width, canvas.height);
    },
    clear() {
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
    },
    draw(media, from, to, progress, style = {}) {
      const size = texture(media);
      if (!size) return;
      const {
        lead = [1, -1],
        spread = 0.55,
        radius = 10,
        tint = "#3a3df0",
        tintAtStart = 1,
        tintAtEnd = 0,
        duotone = "bright",
      } = style;
      gl.uniform4f(uni.from, from.x, from.y, from.w, from.h);
      gl.uniform4f(uni.to, to.x, to.y, to.w, to.h);
      gl.uniform2f(uni.view, view.w, view.h);
      gl.uniform1f(uni.progress, progress);
      gl.uniform2f(uni.lead, lead[0], lead[1]);
      gl.uniform1f(uni.spread, spread);
      gl.uniform2f(uni.imageSize, size.w, size.h);
      gl.uniform1f(uni.radius, radius);
      gl.uniform3f(uni.tint, ...hex(tint));
      gl.uniform2f(uni.tintRange, tintAtStart, tintAtEnd);
      gl.uniform1f(uni.screen, duotone === "screen" ? 1 : 0);
      gl.drawArrays(gl.TRIANGLES, 0, count);
    },
    dispose() {
      // The context stays with the canvas (React may mount the same canvas again); its contents go.
      textures.forEach((t) => gl.deleteTexture(t));
      textures.clear();
      gl.deleteProgram(program);
    },
  };
}

/** Loads a picture so WebGL can read it. */
export function loadImage(src: string) {
  const img = new Image();
  img.crossOrigin = "anonymous";
  img.decoding = "async";
  img.src = src;
  return img;
}

type Props = {
  /** The showreel: a video, played muted in the card and with sound once it's open. */
  src: string;
  poster?: string;
  /** What the reel shows, for screen readers. */
  alt: string;
  /** The words on the card. */
  label?: string;
  /** The duotone colour of the card at rest. */
  tint?: string;
  /** The colour behind the open reel (and round it, where the screen isn't its shape). */
  backdrop?: string;
  /** Seconds the reel takes to open, and to close. */
  duration?: number;
  /** Where the card sits in the hero and how big it is (classes on the card). */
  cardClassName?: string;
  /** The hero the card sits in. */
  children?: ReactNode;
  className?: string;
};

type Phase = "rest" | "opening" | "open" | "closing";

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/**
 * A hero with a small showreel card in its corner, playing muted in duotone. Click it and the reel morphs
 * out to fill the screen, corners arriving on their own beats (the flight of Morph Gallery), then plays
 * with sound and controls. Close it (the button or Escape) and it morphs back into the card.
 */
export function ReelReveal({
  src,
  poster,
  alt,
  label = "Play Reel",
  tint = "#3a3df0",
  backdrop = "#000000",
  duration = 1.1,
  cardClassName = "right-[4vw] bottom-[5vh] w-[clamp(13rem,26vw,26rem)]",
  children,
  className = "",
}: Props) {
  const card = useRef<HTMLButtonElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const film = useRef<HTMLVideoElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const shade = useRef<HTMLDivElement>(null);
  const anim = useRef({ p: 0, from: 0, target: 0, start: 0, hover: 0, hovering: false });
  const [phase, setPhase] = useState<Phase>("rest");
  const phaseRef = useRef<Phase>("rest");
  const [gl, setGl] = useState(true);
  const settings = useRef({ tint, duration });
  useEffect(() => {
    settings.current = { tint, duration };
  });
  const go = useCallback((next: Phase) => {
    phaseRef.current = next;
    setPhase(next);
  }, []);

  // One canvas over the screen draws the card at rest and the reel in flight.
  useEffect(() => {
    const s: Morph | null = createMorph(canvas.current!);
    if (!s) setGl(false);
    const resize = () => s?.resize(window.innerWidth, window.innerHeight);
    resize();
    window.addEventListener("resize", resize);
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    film.current?.play().catch(() => {});

    let frame = 0;
    let near = true;
    // Only run while on screen and, with reduced motion, only for a moment after an input, so nothing spins idle.
    const watched = card.current!;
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
      const a = anim.current;
      const phase = phaseRef.current;
      const { tint, duration } = settings.current;
      // The flight: progress runs to its target over `duration`; the shader eases each point of it.
      if (phase === "opening" || phase === "closing") {
        const span = duration * 1000;
        const t = reduced ? 1 : clamp01((now - a.start) / span);
        a.p = a.from + (a.target - a.from) * t;
        if (t === 1) go(phase === "opening" ? "open" : "rest");
      }
      // The hover colour is held through the flight (the card stops being under the pointer the moment it
      // flies), so the reel doesn't flash back to duotone; at rest it eases to wherever the pointer is.
      if (phase === "rest") a.hover += ((a.hovering ? 1 : 0) - a.hover) * (reduced ? 1 : 0.12);
      // The dark backdrop comes in with the flight, so the screen around the film is black when it lands.
      if (shade.current)
        shade.current.style.opacity = String(phase === "rest" ? 0 : phase === "open" ? 1 : a.p);
      if (!s || !film.current) return;
      s.clear();
      if (phase === "open" || (!near && phase === "rest")) return;
      const b = card.current!.getBoundingClientRect();
      const from: Rect = { x: b.left, y: b.top, w: b.width, h: b.height };
      // It lands on the film's own shape, as big as fits the screen and centred: nearly the whole screen on a
      // laptop, a band across the middle of a phone. Nothing of the film is cropped away.
      const v = film.current;
      const aspect = v.videoWidth && v.videoHeight ? v.videoWidth / v.videoHeight : 16 / 9;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const w = Math.min(vw, vh * aspect);
      const h = w / aspect;
      const to: Rect = { x: (vw - w) / 2, y: (vh - h) / 2, w, h };
      // As in Morph Gallery: the corner nearest the middle of the screen leads the way out, and the one
      // nearest the card leads the way back. Hovering lifts the duotone off the card.
      const lead: [number, number] = [
        b.left + b.width / 2 < window.innerWidth / 2 ? 1 : -1,
        b.top + b.height / 2 < window.innerHeight / 2 ? 1 : -1,
      ];
      s.draw(film.current, from, to, a.p, {
        tint,
        lead,
        spread: 0.6,
        radius: 12 * (1 - a.p),
        tintAtStart: 1 - a.hover,
        tintAtEnd: 0,
      });
    };
    wake();
    const io = new IntersectionObserver(([e]) => (near = e.isIntersecting));
    io.observe(card.current!);
    return () => {
      cancelAnimationFrame(frame);
      watch.disconnect();
      watched.removeEventListener("pointermove", wake);
      watched.removeEventListener("pointerdown", wake);
      watched.removeEventListener("wheel", wake);
      removeEventListener("scroll", wake);
      removeEventListener("resize", wake);
      io.disconnect();
      window.removeEventListener("resize", resize);
      s?.dispose();
    };
  }, [go]);

  const open = () => {
    if (phaseRef.current !== "rest") return;
    Object.assign(anim.current, { from: anim.current.p, target: 1, start: performance.now() });
    go("opening");
  };
  const shut = useCallback(() => {
    const phase = phaseRef.current;
    if (phase !== "open" && phase !== "opening") return;
    if (film.current) film.current.muted = true;
    // The pointer is wherever the Close button was, not on the card: back at rest, the card eases back to
    // its duotone (and lights up again as soon as the pointer moves over it).
    anim.current.hovering = false;
    Object.assign(anim.current, { from: anim.current.p, target: 0, start: performance.now() });
    go("closing");
  }, [go]);

  // Open: the film itself takes the screen, with sound if the browser allows it (it does after a click).
  useEffect(() => {
    const v = film.current;
    if (phase === "open" && v) {
      v.muted = false;
      v.play().catch(() => {
        v.muted = true;
        v.play().catch(() => {});
      });
      close.current?.focus({ preventScroll: true });
    }
    document.documentElement.style.overflow = phase === "rest" ? "" : "hidden";
  }, [phase]);
  useEffect(() => {
    if (phase === "rest") return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && shut();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, shut]);
  // Back at rest after a close: focus returns to the card. Leaving the page restores scrolling.
  const wasOpen = useRef(false);
  useEffect(() => {
    if (phase === "open") wasOpen.current = true;
    if (phase === "rest" && wasOpen.current) {
      wasOpen.current = false;
      card.current?.focus({ preventScroll: true });
    }
  }, [phase]);
  useEffect(
    () => () => {
      document.documentElement.style.overflow = "";
    },
    [],
  );

  const lit = () => {
    anim.current.hovering = true;
  };
  const unlit = () => {
    anim.current.hovering = false;
  };
  return (
    <section className={`relative overflow-hidden ${className}`}>
      {children}
      <button
        ref={card}
        type="button"
        onClick={open}
        onPointerEnter={lit}
        onPointerMove={lit}
        onPointerLeave={unlit}
        aria-label={`${label}: ${alt}`}
        aria-haspopup="dialog"
        style={{ "--tint": tint } as CSSProperties}
        className={`group absolute z-20 aspect-video rounded-xl ${cardClassName} transition-transform duration-700 ease-[cubic-bezier(0.19,1,0.22,1)] hover:scale-[1.03] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--tint)] ${phase === "rest" ? "" : "invisible"}`}
      >
        {!gl && (
          // eslint-disable-next-line @next/next/no-img-element -- shown as is without WebGL
          <img src={poster} alt="" className="absolute inset-0 size-full rounded-xl object-cover" />
        )}
        <span className="pointer-events-none absolute bottom-3 left-3 flex items-center gap-2 rounded-full bg-white px-3 py-1.5 text-[13px] leading-none font-medium text-black transition-transform duration-500 ease-[cubic-bezier(0.19,1,0.22,1)] group-hover:translate-x-1">
          <svg viewBox="0 0 24 24" aria-hidden="true" className="size-3 fill-current">
            <path d="M7 4.5v15l13-7.5z" />
          </svg>
          {label}
        </span>
      </button>

      {/* Black behind the film while it flies and plays. */}
      <div
        ref={shade}
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 z-[99] ${phase === "rest" ? "hidden" : ""}`}
        style={{ opacity: 0, background: backdrop }}
      />

      {/* The card at rest and the reel in flight; over everything while it flies. */}
      <canvas
        ref={canvas}
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 size-full ${phase === "rest" ? "z-10" : "z-[100]"}`}
      />

      {/* The film: drawn by the canvas until it's open, then shown as itself with controls. */}
      <div
        role="dialog"
        aria-modal="true"
        aria-label={alt}
        aria-hidden={phase !== "open"}
        className={phase === "open" ? "fixed inset-0 z-[110]" : "contents"}
        style={phase === "open" ? { background: backdrop } : undefined}
      >
        <video
          ref={film}
          src={src}
          poster={poster}
          muted
          loop
          playsInline
          autoPlay
          crossOrigin="anonymous"
          controls={phase === "open"}
          className={phase === "open" ? "size-full object-contain" : "hidden"}
        />
        <button
          ref={close}
          type="button"
          onClick={shut}
          tabIndex={phase === "open" ? 0 : -1}
          className={`fixed top-5 right-5 z-[120] h-10 rounded-full bg-white px-4 text-[14px] font-medium text-black transition-opacity duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${phase === "open" ? "opacity-100" : "pointer-events-none opacity-0"}`}
        >
          Close
        </button>
      </div>
    </section>
  );
}
