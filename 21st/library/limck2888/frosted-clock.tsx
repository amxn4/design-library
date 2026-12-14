"use client";

import * as React from "react";

/* -------------------------------------------------------------------------- */
/*  Frosted Clock                                                              */
/*  A wall clock behind milky frosted glass. The hands sit at different        */
/*  depths, so they dissolve into the fog near the centre and come into focus */
/*  at the tips, closest to the glass. Hover (or tap) to clear the frost.      */
/* -------------------------------------------------------------------------- */

export interface FrostedClockProps {
  /** Maximum diameter in px. The clock shrinks to fit smaller screens. */
  size?: number;
  /** Glass face. */
  faceColor?: string;
  /** Outer ring. */
  rimColor?: string;
  /** Hour and minute hands. */
  handColor?: string;
  /** Second hand (when shown). */
  secondHandColor?: string;
  /** How milky the glass is. 0 is clear, 1 matches the reference, 2 is very foggy. */
  frost?: number;
  /** Show a thin second hand. */
  showSeconds?: boolean;
  /** Sweep the second hand smoothly instead of ticking. */
  smoothSeconds?: boolean;
  /** Clear the frost while the pointer is over the clock (tap on touch screens). */
  clearOnHover?: boolean;
  /** Soft contact shadow under the clock. */
  shadow?: boolean;
  /** IANA time zone such as "Europe/London". Leave empty for the visitor's local time. */
  timeZone?: string;
  /** Background behind the clock. Leave it unset to follow the theme (bg-background); "transparent" drops it. */
  backgroundColor?: string;
  className?: string;
  /** Rendered under the clock. */
  children?: React.ReactNode;
}

type RGB = [number, number, number];

function parseColor(input: string | undefined, fallback: RGB): RGB {
  if (!input) return fallback;
  const c = input.trim();
  const hex = c.match(/^#([0-9a-f]{3,8})$/i);
  if (hex) {
    let h = hex[1];
    if (h.length === 3 || h.length === 4) h = h.split("").map((x) => x + x).join("");
    if (h.length >= 6) return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
  }
  const rgb = c.match(/^rgba?\(([^)]+)\)$/i);
  if (rgb) {
    const p = rgb[1].split(/[\s,\/]+/).filter(Boolean).map(parseFloat);
    if (p.length >= 3 && p.slice(0, 3).every((n) => Number.isFinite(n))) return [p[0], p[1], p[2]];
  }
  return fallback;
}
const mixRGB = (a: RGB, b: RGB, t: number): RGB =>
  [0, 1, 2].map((i) => Math.round(a[i] + (b[i] - a[i]) * Math.min(1, Math.max(0, t)))) as RGB;
const css = (c: RGB) => `rgb(${c[0]},${c[1]},${c[2]})`;
const mix = (a: RGB, b: RGB, t: number) => css(mixRGB(a, b, t));
const alpha = (c: RGB, o: number) => `rgba(${c[0]},${c[1]},${c[2]},${o})`;
const WHITE: RGB = [255, 255, 255];
const BLACK: RGB = [0, 0, 0];
const clamp = (n: number, lo: number, hi: number) => (Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : lo);

const GRAIN = (() => {
  const svg =
    "<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'>" +
    "<filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' seed='3' stitchTiles='stitch'/>" +
    "<feColorMatrix values='0 0 0 0 0.5 0 0 0 0 0.5 0 0 0 0 0.5 0 0 0 0.09 0'/></filter>" +
    "<rect width='100%' height='100%' filter='url(%23n)'/></svg>";
  return `url("data:image/svg+xml,${encodeURIComponent(svg).replace(/%2523/g, "%23")}")`;
})();

/* --------------------------------- time ---------------------------------- */

type Parts = { h: number; m: number; s: number };

function makeReader(timeZone?: string) {
  let fmt: Intl.DateTimeFormat | null = null;
  if (timeZone) {
    try {
      fmt = new Intl.DateTimeFormat("en-US", { timeZone, hourCycle: "h23", hour: "numeric", minute: "numeric", second: "numeric" });
    } catch {
      fmt = null;
    }
  }
  let lastSec = -1;
  let cached: Parts = { h: 0, m: 0, s: 0 };
  return (now: Date): Parts => {
    if (!fmt) return { h: now.getHours(), m: now.getMinutes(), s: now.getSeconds() };
    const sec = Math.floor(now.getTime() / 1000);
    if (sec !== lastSec) {
      lastSec = sec;
      const p: Record<string, number> = {};
      for (const x of fmt.formatToParts(now)) if (x.type !== "literal") p[x.type] = parseInt(x.value, 10);
      cached = { h: (p.hour ?? 0) % 24, m: p.minute ?? 0, s: p.second ?? 0 };
    }
    return cached;
  };
}

const pad = (n: number) => String(n).padStart(2, "0");

/* -------------------------------------------------------------------------- */

export function FrostedClock({
  size = 520,
  faceColor = "#D0D0D0",
  rimColor = "#141414",
  handColor = "#2A2A2A",
  secondHandColor = "#E8692C",
  frost = 1,
  showSeconds = false,
  smoothSeconds = true,
  clearOnHover = true,
  shadow = true,
  timeZone,
  backgroundColor,
  className,
  children,
}: FrostedClockProps) {
  const face = parseColor(faceColor, [208, 208, 208]);
  const rim = parseColor(rimColor, [20, 20, 20]);
  const hand = parseColor(handColor, [42, 42, 42]);
  const second = parseColor(secondHandColor, [232, 105, 44]);
  const maxSize = clamp(size, 160, 1400);
  const fog = clamp(frost, 0, 3);

  const wrapRef = React.useRef<HTMLDivElement>(null);
  const hourRef = React.useRef<HTMLDivElement>(null);
  const minRef = React.useRef<HTMLDivElement>(null);
  const secRef = React.useRef<HTMLDivElement>(null);
  const [d, setD] = React.useState(maxSize);
  const [clear, setClear] = React.useState(false);
  const [reduced, setReduced] = React.useState(false);
  const [label, setLabel] = React.useState("");
  const touchTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const live = React.useRef({ smoothSeconds, reduced, timeZone });
  live.current = { smoothSeconds, reduced, timeZone };

  React.useEffect(() => {
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(!!mq?.matches);
    update();
    mq?.addEventListener?.("change", update);
    return () => mq?.removeEventListener?.("change", update);
  }, []);

  React.useEffect(() => {
    const el = wrapRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(([e]) => setD(Math.max(1, e.contentRect.width)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // hands are driven straight from requestAnimationFrame, so React never re-renders per frame
  React.useEffect(() => {
    const read = makeReader(timeZone);
    let raf: number | null = null;
    let tid: ReturnType<typeof setTimeout> | null = null;
    let visible = true;
    let lastLabel = "";

    const paint = () => {
      const now = new Date();
      const { h, m, s } = read(now);
      const ms = now.getMilliseconds();
      const { smoothSeconds: smooth, reduced: still } = live.current;
      const secF = s + (smooth && !still ? ms / 1000 : 0);
      const minF = m + secF / 60;
      const hourF = (h % 12) + minF / 60;
      if (hourRef.current) hourRef.current.style.transform = `translateX(-50%) rotate(${hourF * 30}deg)`;
      if (minRef.current) minRef.current.style.transform = `translateX(-50%) rotate(${minF * 6}deg)`;
      if (secRef.current) secRef.current.style.transform = `translateX(-50%) rotate(${secF * 6}deg)`;
      const next = `${pad(h)}:${pad(m)}`;
      if (next !== lastLabel) {
        lastLabel = next;
        setLabel(next);
      }
    };

    const loop = () => {
      paint();
      if (!visible || document.hidden) {
        raf = null;
        return;
      }
      const { smoothSeconds: smooth, reduced: still } = live.current;
      if (still || !smooth) {
        // tick once per second, on the second
        tid = setTimeout(() => (raf = requestAnimationFrame(loop)), 1000 - (Date.now() % 1000) + 5);
      } else raf = requestAnimationFrame(loop);
    };
    const start = () => {
      if (raf == null && tid == null) loop();
    };
    const stop = () => {
      if (raf != null) cancelAnimationFrame(raf);
      if (tid != null) clearTimeout(tid);
      raf = null;
      tid = null;
    };

    paint();
    start();
    const io =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(([e]) => {
            visible = e.isIntersecting;
            if (visible) {
              stop();
              start();
            }
          })
        : null;
    if (wrapRef.current) io?.observe(wrapRef.current);
    const onVis = () => {
      if (!document.hidden) {
        stop();
        start();
      }
    };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      stop();
      io?.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [timeZone, smoothSeconds, reduced]);

  React.useEffect(() => () => {
    if (touchTimer.current) clearTimeout(touchTimer.current);
  }, []);

  /* ------------------------------ geometry ------------------------------ */
  const R = d / 2;
  const rimW = Math.max(3, d * 0.021);
  const k = (clear && clearOnHover ? 0.18 : 1) * fog;
  const ease = reduced ? "none" : "filter .7s cubic-bezier(.2,.7,.2,1), opacity .7s cubic-bezier(.2,.7,.2,1)";

  // each hand is drawn twice: a deep, very soft body and a sharper tip near the glass
  const handLayers = (opts: {
    length: number;
    width: number;
    bodyBlur: number;
    tipBlur: number;
    bodyOpacity: number;
    tipOpacity: number;
    tipStart: number;
    color: RGB;
  }) => {
    // the blur sits on the outer layer and the fade mask on the inner shape,
    // so the soft halo is free to spread past the hand's own box
    const layer = (blur: number, opacity: number, mask: string) => (
      <div
        style={{
          position: "absolute",
          inset: 0,
          filter: `blur(${(blur * k).toFixed(2)}px)`,
          opacity,
          transition: ease,
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: opts.width,
            background: css(opts.color),
            WebkitMaskImage: mask,
            maskImage: mask,
          }}
        />
      </div>
    );
    const clearMix = 1 - Math.min(1, k);
    return (
      <>
        {layer(
          opts.bodyBlur,
          opts.bodyOpacity + (1 - opts.bodyOpacity) * clearMix,
          `linear-gradient(to top, transparent ${8 * (1 - clearMix)}%, #000 ${60 - 30 * clearMix}%)`
        )}
        {layer(
          opts.tipBlur,
          opts.tipOpacity,
          `linear-gradient(to top, transparent ${opts.tipStart}%, #000 ${Math.min(97, opts.tipStart + 30)}%)`
        )}
      </>
    );
  };

  const handBox = (len: number, w: number): React.CSSProperties => ({
    position: "absolute",
    left: "50%",
    bottom: "50%",
    width: w,
    height: len,
    marginBottom: -w * 0.5,
    transformOrigin: `50% calc(100% - ${w * 0.5}px)`,
    transform: "translateX(-50%) rotate(0deg)",
    pointerEvents: "none",
  });

  const minuteLen = R * 0.74;
  const minuteW = Math.max(3, d * 0.026);
  const hourLen = R * 0.5;
  const hourW = Math.max(3, d * 0.03);
  const secLen = R * 0.82;
  const secW = Math.max(1.2, d * 0.006);

  return (
    <section
      className={["relative w-full overflow-hidden", backgroundColor ? "" : "bg-background", className].filter(Boolean).join(" ")}
      style={{
        background: backgroundColor || undefined,
        position: "relative",
        width: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "clamp(32px, 7vw, 96px) 20px",
        boxSizing: "border-box",
        overflow: "hidden",
      }}
    >
      <div
        ref={wrapRef}
        role="img"
        aria-label={label ? `Clock showing ${label}` : "Clock"}
        data-clear={clear ? "true" : "false"}
        onPointerEnter={(e) => {
          if (e.pointerType === "mouse") setClear(true);
        }}
        onPointerLeave={(e) => {
          if (e.pointerType === "mouse") setClear(false);
        }}
        onPointerDown={(e) => {
          if (e.pointerType === "mouse") return;
          setClear(true);
          if (touchTimer.current) clearTimeout(touchTimer.current);
          touchTimer.current = setTimeout(() => setClear(false), 2600);
        }}
        style={{
          position: "relative",
          width: `min(${maxSize}px, 100%)`,
          aspectRatio: "1 / 1",
          cursor: clearOnHover ? "default" : undefined,
          WebkitTapHighlightColor: "transparent",
        }}
      >
        {/* contact shadow */}
        {shadow ? (
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              left: "14%",
              right: "14%",
              bottom: -d * 0.035,
              height: d * 0.07,
              borderRadius: "50%",
              background: "radial-gradient(ellipse at center, rgba(0,0,0,.32) 0%, rgba(0,0,0,.12) 45%, rgba(0,0,0,0) 72%)",
              filter: `blur(${(d * 0.012).toFixed(1)}px)`,
              pointerEvents: "none",
            }}
          />
        ) : null}

        {/* rim */}
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: "50%",
            background: `linear-gradient(160deg, ${mix(rim, WHITE, 0.18)} 0%, ${css(rim)} 35%, ${mix(rim, BLACK, 0.4)} 100%)`,
            boxShadow: `0 ${d * 0.004}px ${d * 0.01}px rgba(0,0,0,.25), 0 ${d * 0.02}px ${d * 0.05}px -${d * 0.02}px rgba(0,0,0,.35)`,
          }}
        />

        {/* face */}
        <div
          style={{
            position: "absolute",
            inset: rimW,
            borderRadius: "50%",
            overflow: "hidden",
            background: `radial-gradient(circle at 50% 50%, ${mix(face, BLACK, 0.035)} 0%, ${css(face)} 22%, ${css(face)} 78%, ${mix(face, BLACK, 0.035)} 88%, ${mix(face, BLACK, 0.11)} 95%, ${mix(face, BLACK, 0.42)} 100%)`,
            isolation: "isolate",
          }}
        >
          {/* hands live behind the glass */}
          <div ref={hourRef} aria-hidden="true" style={handBox(hourLen, hourW)}>
            {handLayers({
              length: hourLen,
              width: hourW,
              bodyBlur: d * 0.034,
              tipBlur: d * 0.019,
              bodyOpacity: 0.5,
              tipOpacity: 0.5,
              tipStart: 45,
              color: hand,
            })}
          </div>
          <div ref={minRef} aria-hidden="true" style={handBox(minuteLen, minuteW)}>
            {handLayers({
              length: minuteLen,
              width: minuteW,
              bodyBlur: d * 0.026,
              tipBlur: d * 0.0035,
              bodyOpacity: 0.5,
              tipOpacity: 0.95,
              tipStart: 60,
              color: hand,
            })}
          </div>
          {showSeconds ? (
            <div ref={secRef} aria-hidden="true" style={handBox(secLen, secW)}>
              {handLayers({
                length: secLen,
                width: secW,
                bodyBlur: d * 0.012,
                tipBlur: d * 0.004,
                bodyOpacity: 0.55,
                tipOpacity: 0.9,
                tipStart: 50,
                color: second,
              })}
            </div>
          ) : null}

          {/* the hub, deep in the fog */}
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              left: "50%",
              top: "50%",
              width: d * 0.06,
              height: d * 0.06,
              marginLeft: -d * 0.03,
              marginTop: -d * 0.03,
              borderRadius: "50%",
              background: alpha(hand, 0.5),
              filter: `blur(${(d * 0.03 * k).toFixed(2)}px)`,
              opacity: 0.35 + 0.4 * (1 - Math.min(1, k)),
              transition: ease,
            }}
          />

          {/* frost: milky haze, darker toward the rim, plus grain */}
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: "50%",
              background: `radial-gradient(circle at 50% 45%, ${alpha(mixRGB(face, WHITE, 0.25), 0.16)} 0%, ${alpha(face, 0)} 60%)`,
              boxShadow: `inset 0 0 ${d * 0.045}px ${alpha(mixRGB(face, BLACK, 0.35), 0.35)}, inset 0 ${d * 0.006}px ${d * 0.012}px ${alpha(BLACK, 0.18)}`,
              opacity: 0.4 + 0.6 * Math.min(1, k),
              transition: ease,
              pointerEvents: "none",
            }}
          />
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              inset: 0,
              backgroundImage: GRAIN,
              backgroundSize: "220px 220px",
              opacity: 0.5 * Math.min(1, fog),
              mixBlendMode: "multiply",
              pointerEvents: "none",
            }}
          />
          {/* a faint sheen on the glass */}
          <div
            aria-hidden="true"
            style={{
              position: "absolute",
              inset: 0,
              borderRadius: "50%",
              background: "linear-gradient(150deg, rgba(255,255,255,.22) 0%, rgba(255,255,255,0) 38%, rgba(255,255,255,0) 70%, rgba(255,255,255,.06) 100%)",
              pointerEvents: "none",
            }}
          />
        </div>

        {/* inner edge of the rim catches a little light */}
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: rimW - 1,
            borderRadius: "50%",
            boxShadow: `0 0 0 1px ${alpha(WHITE, 0.08)}`,
            pointerEvents: "none",
          }}
        />
      </div>
      {children}
    </section>
  );
}

export default FrostedClock;
