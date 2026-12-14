"use client";

import * as React from "react";

export type VoiceOrbState = "idle" | "listening" | "thinking" | "speaking";
export type VoiceOrbSurface = "solid" | "glass";

export interface VoiceOrbProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** What the assistant is doing right now. */
  state?: VoiceOrbState;
  /** Voice input level, 0–1. Feed it from a mic analyser or TTS output; it is smoothed internally. */
  level?: number;
  /** Three gradient colors flowing inside the sphere. */
  colors?: [string, string, string];
  /** Matte sphere or see-through glass with refraction. */
  surface?: VoiceOrbSurface;
  /** Diameter: px number or any CSS length, e.g. "min(280px, 60vw)". */
  size?: number | string;
  /** Speed of the inner gradient, 1 = default. */
  flowSpeed?: number;
  /** Tempo of breathing, rings and pulse, 1 = default (0.8 s beat). */
  pulse?: number;
  /** Strength of the highlight, 0–1. */
  shine?: number;
  /** Glass only: body opacity, 0 = clear, 1 = solid. */
  opacity?: number;
  /** Glass only: refraction of what is behind the orb, 0–1. Chromium; other browsers get a soft blur. */
  refraction?: number;
  /** Glass only: soft contact shadow under the orb, 0–1. */
  shadow?: number;
  /** Outer glow, 0–1. Defaults to 0.35 in light theme and 0.6 under `.dark`. */
  glow?: number;
  /**
   * Makes the orb a button: click, tap, Enter or Space call it (e.g. start/stop listening).
   * Name it for screen readers with `aria-label`, otherwise it is announced as "Voice assistant".
   */
  onPress?: (event: React.MouseEvent<HTMLDivElement> | React.KeyboardEvent<HTMLDivElement>) => void;
}

const STYLE_ID = "voice-orb-styles";

const CSS = `
.vo-orb{--vo-glow:.35;--vo-speed:1;--vo-amp:.6;position:relative;flex:none;width:var(--vo-size);height:var(--vo-size)}
.dark .vo-orb{--vo-glow:.6}
.vo-orb[data-glow]{--vo-glow:var(--vo-glow-set)}
.vo-orb .vo-ring{position:absolute;inset:0;border-radius:50%;border:1.5px solid var(--vo-rim);opacity:0;pointer-events:none}
.vo-orb[data-state=listening] .vo-ring{animation:vo-ring-in calc(2.4s / var(--vo-tempo)) linear infinite}
.vo-orb[data-state=listening] .vo-ring:nth-of-type(2){animation-delay:calc(-.8s / var(--vo-tempo))}
.vo-orb[data-state=listening] .vo-ring:nth-of-type(3){animation-delay:calc(-1.6s / var(--vo-tempo))}
@keyframes vo-ring-in{0%{opacity:0;transform:scale(1.55)}45%{opacity:.1}88%{opacity:.6;transform:scale(1.06)}100%{opacity:0;transform:scale(1)}}
.vo-orb[data-state=speaking] .vo-ring{animation:vo-ring-out calc(2.4s / var(--vo-tempo)) cubic-bezier(.2,.6,.3,1) infinite}
.vo-orb[data-state=speaking] .vo-ring:nth-of-type(2){animation-delay:calc(.8s / var(--vo-tempo))}
.vo-orb[data-state=speaking] .vo-ring:nth-of-type(3){animation-delay:calc(1.6s / var(--vo-tempo))}
@keyframes vo-ring-out{0%{opacity:.8;transform:scale(1)}100%{opacity:0;transform:scale(1.5)}}
.vo-orb .vo-body{position:absolute;inset:0;border-radius:50%;will-change:transform;z-index:1}
.vo-orb[data-state=idle] .vo-body{animation:vo-breathe calc(5s / var(--vo-tempo)) ease-in-out infinite}
@keyframes vo-breathe{0%,100%{transform:scale(1)}50%{transform:scale(1.025)}}
.vo-orb[data-state=listening] .vo-body{animation:vo-absorb calc(.8s / var(--vo-tempo)) cubic-bezier(.42,0,.58,1) infinite;animation-delay:calc(-.32s / var(--vo-tempo))}
@keyframes vo-absorb{0%{transform:scale(1)}32%{transform:scale(calc(1 + .035 * var(--vo-amp)))}62%{transform:scale(calc(1 - .006 * var(--vo-amp)))}100%{transform:scale(1)}}
.vo-orb[data-state=speaking] .vo-body{animation:vo-push calc(.8s / var(--vo-tempo)) cubic-bezier(.42,0,.58,1) infinite;animation-delay:calc(-.12s / var(--vo-tempo))}
@keyframes vo-push{0%{transform:scale(calc(1 + .035 * var(--vo-amp)))}38%{transform:scale(calc(1 - .006 * var(--vo-amp)))}68%{transform:scale(calc(1 + .012 * var(--vo-amp)))}100%{transform:scale(calc(1 + .035 * var(--vo-amp)))}}
.vo-orb[data-state=thinking]{--vo-speed:3}
.vo-orb[data-state=speaking]{--vo-speed:2.2}
.vo-orb .vo-lens{position:absolute;inset:1%;border-radius:50%;overflow:hidden;z-index:0;-webkit-backdrop-filter:blur(1.5px) saturate(1.15);backdrop-filter:blur(1.5px) saturate(1.15)}
.vo-orb .vo-core{position:absolute;inset:0;border-radius:50%;overflow:hidden;isolation:isolate;background:color-mix(in srgb,var(--vo-c2) calc(var(--vo-alpha) * 60%),transparent);transition:background .35s}
.vo-orb .vo-blob{position:absolute;width:70%;height:70%;border-radius:50%;filter:blur(calc(var(--vo-size) * .05));will-change:transform;transition:background .35s;opacity:calc(.25 + var(--vo-alpha) * .7)}
.vo-orb .vo-b1{background:var(--vo-c1);left:-5%;top:-10%;animation:vo-d1 calc(9s / var(--vo-speed) / var(--vo-flow)) ease-in-out infinite}
.vo-orb .vo-b2{background:var(--vo-c2);right:-10%;top:10%;animation:vo-d2 calc(11s / var(--vo-speed) / var(--vo-flow)) ease-in-out infinite}
.vo-orb .vo-b3{background:var(--vo-c3);left:15%;bottom:-15%;animation:vo-d3 calc(8s / var(--vo-speed) / var(--vo-flow)) ease-in-out infinite}
.vo-orb .vo-b4{background:#fff;width:36%;height:36%;left:28%;top:26%;opacity:calc(.05 + var(--vo-alpha) * .09);animation:vo-d4 calc(7s / var(--vo-speed) / var(--vo-flow)) ease-in-out infinite}
@keyframes vo-d1{0%,100%{transform:translate(0,0) scale(1)}33%{transform:translate(30%,25%) scale(1.2)}66%{transform:translate(10%,45%) scale(.9)}}
@keyframes vo-d2{0%,100%{transform:translate(0,0) scale(1)}33%{transform:translate(-35%,30%) scale(1.1)}66%{transform:translate(-15%,-10%) scale(1.3)}}
@keyframes vo-d3{0%,100%{transform:translate(0,0) scale(1)}33%{transform:translate(25%,-40%) scale(1.15)}66%{transform:translate(-20%,-20%) scale(.95)}}
@keyframes vo-d4{0%,100%{transform:translate(0,0)}50%{transform:translate(-25%,-30%) scale(1.3)}}
.vo-orb .vo-glass{position:absolute;inset:0;border-radius:50%;pointer-events:none;background:radial-gradient(circle at 32% 26%,rgba(255,255,255,.42) 0,rgba(255,255,255,0) 30%);box-shadow:inset -14px -20px 36px rgba(0,0,0,.38),inset 8px 12px 24px rgba(255,255,255,.18),0 24px 50px -18px rgba(0,0,0,.5),0 0 calc(70px * var(--vo-glow)) calc(4px * var(--vo-glow)) color-mix(in srgb,var(--vo-c1) 40%,transparent)}
.vo-orb .vo-fresnel{position:absolute;inset:0;border-radius:50%;pointer-events:none;background:radial-gradient(circle at 50% 50%,rgba(255,255,255,0) 62%,rgba(255,255,255,.03) 80%,rgba(255,255,255,.10) 94%,rgba(255,255,255,.22) 100%);box-shadow:inset 0 -14px 30px rgba(0,0,0,.10),inset 0 10px 24px rgba(255,255,255,.06),inset 0 0 24px color-mix(in srgb,var(--vo-c1) 35%,transparent)}
.vo-orb .vo-fringe{position:absolute;inset:0;border-radius:50%;pointer-events:none;mix-blend-mode:screen;opacity:.5;background:conic-gradient(from 200deg,rgba(255,80,120,0) 0 40%,rgba(255,80,120,.35) 50%,rgba(80,160,255,.35) 60%,rgba(80,160,255,0) 70%);-webkit-mask:radial-gradient(circle,transparent 91%,#000 95%,#000 100%);mask:radial-gradient(circle,transparent 91%,#000 95%,#000 100%)}
.vo-orb .vo-contact{position:absolute;left:8%;right:8%;bottom:-13%;height:18%;border-radius:50%;pointer-events:none;opacity:var(--vo-shadow);background:radial-gradient(ellipse at 50% 50%,color-mix(in srgb,var(--vo-c3) 40%,#fff) 0,color-mix(in srgb,var(--vo-c3) 22%,transparent) 12%,rgba(0,0,0,.28) 28%,rgba(0,0,0,0) 68%);filter:blur(8px);z-index:-1}
.vo-orb .vo-spec{position:absolute;left:21%;top:8.5%;width:20%;height:15%;border-radius:50%;transform:rotate(-30deg);pointer-events:none;opacity:calc(.6 + .4 * var(--vo-gloss));background:radial-gradient(ellipse at 50% 50%,#fff 0%,rgba(255,255,255,.979) 5%,rgba(255,255,255,.917) 10%,rgba(255,255,255,.823) 15%,rgba(255,255,255,.707) 20%,rgba(255,255,255,.582) 25%,rgba(255,255,255,.459) 30%,rgba(255,255,255,.347) 35%,rgba(255,255,255,.251) 40%,rgba(255,255,255,.173) 45%,rgba(255,255,255,.115) 50%,rgba(255,255,255,.073) 55%,rgba(255,255,255,.044) 60%,rgba(255,255,255,.026) 65%,rgba(255,255,255,.014) 70%,rgba(255,255,255,.008) 75%,rgba(255,255,255,.004) 80%,rgba(255,255,255,.002) 85%,rgba(255,255,255,.001) 90%,rgba(255,255,255,0) 95%)}
.vo-orb .vo-spec2{position:absolute;inset:0;border-radius:50%;pointer-events:none;transform:rotate(-28deg);overflow:hidden;box-shadow:inset 0 -7px 10px -3px rgba(255,255,255,.85);filter:blur(calc(1.2px - .8px * var(--vo-gloss)));opacity:calc(.35 + .55 * var(--vo-gloss));-webkit-mask:conic-gradient(from 120deg at 50% 50%,transparent 0deg,transparent 20deg,#000 55deg,#000 95deg,transparent 130deg,transparent 360deg);mask:conic-gradient(from 120deg at 50% 50%,transparent 0deg,transparent 20deg,#000 55deg,#000 95deg,transparent 130deg,transparent 360deg)}
.vo-orb .vo-shine{position:absolute;left:18%;top:9%;width:40%;height:26%;border-radius:50%;transform:rotate(-20deg);pointer-events:none;filter:blur(calc(12px - 5px * var(--vo-gloss)));opacity:calc(.08 + .22 * var(--vo-gloss));background:radial-gradient(ellipse at 50% 35%,rgba(255,255,255,.8) 0,rgba(255,255,255,.2) 50%,rgba(255,255,255,0) 75%)}
.vo-orb[data-surface=solid] .vo-lens,.vo-orb[data-surface=solid] .vo-fresnel,.vo-orb[data-surface=solid] .vo-fringe,.vo-orb[data-surface=solid] .vo-spec,.vo-orb[data-surface=solid] .vo-spec2,.vo-orb[data-surface=solid] .vo-contact{display:none}
.vo-orb[data-surface=solid] .vo-shine{filter:blur(calc(6px - 5px * var(--vo-gloss)));opacity:calc(.35 + .65 * var(--vo-gloss))}
.vo-orb[data-press]{cursor:pointer;border-radius:50%;outline:none;-webkit-tap-highlight-color:transparent;transition:transform .3s cubic-bezier(.3,.7,.4,1)}
.vo-orb[data-press]:hover{transform:scale(1.03)}
.vo-orb[data-press]:active{transform:scale(.96);transition-duration:.12s}
.vo-orb[data-press]:focus-visible{outline:2px solid color-mix(in srgb,var(--vo-c1) 75%,transparent);outline-offset:calc(var(--vo-size) * .08)}
.vo-orb[data-paused] *{animation-play-state:paused!important}
.vo-orb .vo-sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
@media (prefers-reduced-motion:reduce){.vo-orb *{animation:none!important}}
`;

function useOrbStyles() {
  React.useInsertionEffect(() => {
    if (typeof document === "undefined" || document.getElementById(STYLE_ID)) return;
    const el = document.createElement("style");
    el.id = STYLE_ID;
    el.textContent = CSS;
    document.head.appendChild(el);
  }, []);
}

/** Radial lens map: neutral in the centre, bending harder toward the rim. Built once per page. */
let mapUrl: string | null = null;
function getRefractionMap() {
  if (mapUrl) return mapUrl;
  const N = 256;
  const cv = document.createElement("canvas");
  cv.width = cv.height = N;
  const ctx = cv.getContext("2d");
  if (!ctx) return "";
  const img = ctx.createImageData(N, N);
  const d = img.data;
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const nx = ((x + 0.5) / N) * 2 - 1;
      const ny = ((y + 0.5) / N) * 2 - 1;
      const r = Math.sqrt(nx * nx + ny * ny);
      const k = r < 1 ? r * r * r : 0;
      const i = (y * N + x) * 4;
      d[i] = 128 - nx * k * 120;
      d[i + 1] = 128 - ny * k * 120;
      d[i + 2] = 0;
      d[i + 3] = 255;
    }
  ctx.putImageData(img, 0, 0);
  mapUrl = cv.toDataURL();
  return mapUrl;
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

export const VoiceOrb = React.forwardRef<HTMLDivElement, VoiceOrbProps>(function VoiceOrb(
  {
    state = "idle",
    level = 0,
    colors = ["#4f7cff", "#7c3aed", "#2dd4bf"],
    surface = "glass",
    size = 280,
    flowSpeed = 1,
    pulse = 1,
    shine = 0.7,
    opacity = 0.35,
    refraction = 0.35,
    shadow = 0,
    glow,
    onPress,
    className,
    style,
    onClick,
    onKeyDown,
    ...rest
  },
  ref,
) {
  useOrbStyles();
  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const bodyRef = React.useRef<HTMLDivElement>(null);
  const lensRef = React.useRef<HTMLDivElement>(null);
  const filterId = "vo-refract-" + React.useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const [mapReady, setMapReady] = React.useState<string | null>(null);

  const targetRef = React.useRef(0);
  const active = state === "listening" || state === "speaking";
  targetRef.current = active ? clamp01(level) : 0;

  const surfaceRef = React.useRef(surface);
  surfaceRef.current = surface;

  React.useImperativeHandle(ref, () => rootRef.current as HTMLDivElement);

  // Smooth the voice level and keep the refraction lens matched to the pulsing body.
  // Everything pauses while the orb is off-screen or the tab is hidden.
  React.useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    let raf = 0;
    let last = 0;
    let smooth = 0;
    let lastIns = -1;
    let onScreen = true;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
      last = now;
      smooth += (targetRef.current - smooth) * Math.min(1, dt * 6);
      root.style.setProperty("--vo-amp", (0.6 + smooth).toFixed(3));
      const body = bodyRef.current;
      const lens = lensRef.current;
      if (surfaceRef.current === "glass" && body && lens) {
        const m = getComputedStyle(body).transform.match(/matrix\(([^,]+)/);
        const sc = m ? parseFloat(m[1]) : 1;
        const ins = (1 - sc) * 50 + 1;
        if (Math.abs(ins - lastIns) > 0.02) {
          lens.style.inset = ins.toFixed(2) + "%";
          lastIns = ins;
        }
      }
      raf = requestAnimationFrame(tick);
    };

    const sync = () => {
      const run = onScreen && !document.hidden;
      if (run && !raf) {
        last = 0;
        raf = requestAnimationFrame(tick);
      } else if (!run && raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
      if (run) root.removeAttribute("data-paused");
      else root.setAttribute("data-paused", "");
    };

    const io =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(([e]) => {
            onScreen = e.isIntersecting;
            sync();
          })
        : null;
    io?.observe(root);
    document.addEventListener("visibilitychange", sync);
    sync();

    return () => {
      io?.disconnect();
      document.removeEventListener("visibilitychange", sync);
      cancelAnimationFrame(raf);
    };
  }, []);

  // Build the displacement map first; only then attach the filter (Chromium caches an empty one otherwise).
  React.useEffect(() => {
    if (surface !== "glass") return;
    setMapReady(getRefractionMap() || null);
  }, [surface]);

  React.useEffect(() => {
    const lens = lensRef.current;
    if (!lens || surface !== "glass" || !mapReady) return;
    const raf = requestAnimationFrame(() => {
      const bf = `url(#${filterId}) saturate(1.15)`;
      lens.style.setProperty("backdrop-filter", bf);
      lens.style.setProperty("-webkit-backdrop-filter", bf);
      const got = getComputedStyle(lens).backdropFilter || "";
      if (got.indexOf("url") === -1) {
        lens.style.removeProperty("backdrop-filter");
        lens.style.removeProperty("-webkit-backdrop-filter");
      }
    });
    return () => cancelAnimationFrame(raf);
  }, [mapReady, surface, filterId]);

  const alpha = surface === "solid" ? 1 : clamp01(opacity);
  const vars = {
    "--vo-size": typeof size === "number" ? `${size}px` : size,
    "--vo-c1": colors[0],
    "--vo-c2": colors[1],
    "--vo-c3": colors[2],
    "--vo-rim": `color-mix(in srgb, ${colors[0]} 55%, transparent)`,
    "--vo-flow": Math.max(0.05, flowSpeed),
    "--vo-tempo": Math.max(0.05, pulse),
    "--vo-gloss": clamp01(shine),
    "--vo-alpha": alpha,
    "--vo-shadow": clamp01(shadow),
    ...(glow !== undefined ? { "--vo-glow-set": clamp01(glow) } : null),
  } as React.CSSProperties;

  const label = {
    idle: "Voice assistant: idle",
    listening: "Voice assistant: listening",
    thinking: "Voice assistant: thinking",
    speaking: "Voice assistant: speaking",
  }[state];

  const pressable = typeof onPress === "function";
  const pressProps = pressable
    ? {
        role: "button",
        tabIndex: 0,
        "aria-label": rest["aria-label"] ?? "Voice assistant",
        "data-press": "",
      }
    : null;

  return (
    <div
      ref={rootRef}
      data-state={state}
      data-surface={surface}
      data-glow={glow !== undefined ? "" : undefined}
      className={["vo-orb", className].filter(Boolean).join(" ")}
      style={{ ...vars, ...style }}
      {...rest}
      {...pressProps}
      onClick={(e) => {
        onClick?.(e);
        if (pressable && !e.defaultPrevented) onPress(e);
      }}
      onKeyDown={(e) => {
        onKeyDown?.(e);
        if (!pressable || e.defaultPrevented || e.repeat) return;
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onPress(e);
        }
      }}
    >
      {/* Read out by screen readers whenever the state changes. */}
      <span className="vo-sr" role="status" aria-live="polite">
        {label}
      </span>
      <div className="vo-ring" aria-hidden="true" />
      <div className="vo-ring" aria-hidden="true" />
      <div className="vo-ring" aria-hidden="true" />
      {surface === "glass" && (
        <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
          <filter
            id={filterId}
            filterUnits="objectBoundingBox"
            primitiveUnits="objectBoundingBox"
            x="0"
            y="0"
            width="1"
            height="1"
            colorInterpolationFilters="sRGB"
          >
            {mapReady && (
              <feImage href={mapReady} result="map" preserveAspectRatio="none" x="0" y="0" width="1" height="1" />
            )}
            <feDisplacementMap
              in="SourceGraphic"
              in2="map"
              scale={(clamp01(refraction) * 0.07).toFixed(4)}
              xChannelSelector="R"
              yChannelSelector="G"
              result="d"
            />
            <feGaussianBlur in="d" stdDeviation="0.005" />
          </filter>
        </svg>
      )}
      <div className="vo-contact" aria-hidden="true" />
      <div className="vo-lens" ref={lensRef} aria-hidden="true" />
      <div className="vo-body" ref={bodyRef} aria-hidden="true">
        <div className="vo-core">
          <div className="vo-blob vo-b1" />
          <div className="vo-blob vo-b2" />
          <div className="vo-blob vo-b3" />
          <div className="vo-blob vo-b4" />
        </div>
        <div className="vo-glass" />
        <div className="vo-fresnel" />
        <div className="vo-fringe" />
        <div className="vo-shine" />
        <div className="vo-spec" />
        <div className="vo-spec2" />
      </div>
    </div>
  );
});

/* ───────────────────────── useAudioLevel ───────────────────────── */

export interface UseAudioLevelOptions {
  /** Multiplier before clamping to 0–1. Raise it for quiet mics, lower it for loud TTS. Default 4. */
  gain?: number;
}

let sharedCtx: AudioContext | null = null;
const elementSources = new WeakMap<HTMLMediaElement, MediaElementAudioSourceNode>();

function getAudioContext() {
  if (!sharedCtx) {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    sharedCtx = new Ctx();
  }
  return sharedCtx;
}

/**
 * Turns live audio into a 0–1 `level` for `<VoiceOrb />`.
 * Pass a microphone `MediaStream` (from getUserMedia) while listening,
 * or the `<audio>` element that plays your TTS reply while speaking. Pass `null` to stop.
 *
 * const level = useAudioLevel(state === "listening" ? micStream : ttsAudioEl);
 * <VoiceOrb state={state} level={level} />
 */
export function useAudioLevel(
  source: MediaStream | HTMLMediaElement | null | undefined,
  { gain = 4 }: UseAudioLevelOptions = {},
) {
  const [level, setLevel] = React.useState(0);
  const gainRef = React.useRef(gain);
  gainRef.current = gain;

  React.useEffect(() => {
    if (!source || typeof window === "undefined") {
      setLevel(0);
      return;
    }
    const ctx = getAudioContext();
    if (ctx.state === "suspended") void ctx.resume();

    let node: AudioNode;
    if (source instanceof HTMLMediaElement) {
      // A media element can be wired into Web Audio only once; keep it audible through the speakers.
      let src = elementSources.get(source);
      if (!src) {
        src = ctx.createMediaElementSource(source);
        src.connect(ctx.destination);
        elementSources.set(source, src);
      }
      node = src;
    } else {
      // Mic input goes to the analyser only, never to the speakers (no echo).
      node = ctx.createMediaStreamSource(source);
    }

    const analyser = ctx.createAnalyser();
    analyser.fftSize = 1024;
    node.connect(analyser);
    const buf = new Float32Array(analyser.fftSize);

    let raf = 0;
    let last = -1;
    const tick = () => {
      analyser.getFloatTimeDomainData(buf);
      let sum = 0;
      for (let i = 0; i < buf.length; i++) sum += buf[i] * buf[i];
      const v = Math.min(1, Math.sqrt(sum / buf.length) * gainRef.current);
      if (Math.abs(v - last) > 0.01) {
        last = v;
        setLevel(Math.round(v * 100) / 100);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      try {
        node.disconnect(analyser);
      } catch {
        /* already disconnected */
      }
      if (!(source instanceof HTMLMediaElement)) node.disconnect();
      setLevel(0);
    };
  }, [source]);

  return level;
}

export default VoiceOrb;