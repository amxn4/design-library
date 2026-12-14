"use client";

import * as React from "react";

function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export interface HandPullRefreshHandle {
  /** Plays the whole sequence without a gesture (handy for a refresh button on desktop) */
  refresh: () => void;
}

export interface HandPullRefreshLabels {
  pull: string;
  release: string;
  loading: string;
}

export interface HandPullRefreshProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "onRefresh"> {
  /** Runs when the pull is released past the threshold; the hand waits until the promise settles */
  onRefresh?: () => void | Promise<unknown>;
  /** Pull distance (px) that arms the refresh */
  threshold?: number;
  /** How far the page stays open while loading (px) */
  hold?: number;
  /** Hard limit of the pull (px) */
  maxPull?: number;
  /** The hand keeps swinging at least this long (ms) */
  minDuration?: number;
  /** Skin color of the hand */
  handColor?: string;
  /** Width of the hand in px */
  handSize?: number;
  /** Small text under the hand; pass `false` to hide it */
  labels?: Partial<HandPullRefreshLabels> | false;
  /** Pull with the mouse wheel / trackpad when scrolled to the top */
  wheel?: boolean;
  /** Pull by dragging with the mouse */
  mouseDrag?: boolean;
  disabled?: boolean;
}

type Phase = "idle" | "pull" | "loading" | "grab" | "yank" | "settle";

const DEFAULT_LABELS: HandPullRefreshLabels = {
  pull: "Pull to refresh",
  release: "Release to refresh",
  loading: "Refreshing…",
};

// Creases that spread from the fist: [angle in degrees (0 = right, 90 = down), length 0–1, bend]
const CREASES: Array<[number, number, number]> = [
  [14, 0.96, 0.1],
  [43, 0.8, -0.08],
  [68, 0.58, 0.07],
  [101, 0.52, -0.06],
  [129, 0.78, 0.09],
  [158, 1, -0.1],
  [193, 0.9, 0.08],
  [222, 0.7, -0.07],
  [318, 0.72, 0.07],
  [345, 0.88, -0.09],
];

const STYLES = `
.hpr-root { --hpr-gap: 0px; --hpr-lean: 0deg; }
.hpr-move, .hpr-arm, .hpr-origin, .hpr-label { will-change: transform; }
.hpr-move { transform: translateY(var(--hpr-gap)); }
.hpr-arm { transform: translate(-50%, calc(var(--hpr-gap) * .8 - 100% - 6px)); }
.hpr-label { transform: translate(-50%, calc(var(--hpr-gap) - 27px)); }
.hpr-root:not([data-phase="pull"]) :is(.hpr-move, .hpr-arm, .hpr-origin, .hpr-label) {
  transition: transform .5s cubic-bezier(.22, 1.25, .36, 1);
}
.hpr-root[data-phase="grab"] :is(.hpr-move, .hpr-arm, .hpr-origin, .hpr-label) {
  transition: transform .4s cubic-bezier(.3, 1.7, .5, 1);
}
.hpr-root[data-phase="yank"] :is(.hpr-move, .hpr-arm, .hpr-origin, .hpr-label) {
  transition: transform .46s cubic-bezier(.6, -.38, .3, 1);
}
.hpr-root[data-phase="yank"] .hpr-arm { transform: translate(-50%, calc(var(--hpr-gap) * .8 - 100% - 70px)); }
.hpr-root[data-phase="pull"] { user-select: none; -webkit-user-select: none; cursor: grabbing; }

.hpr-content { transform-origin: 50% 0; }
.hpr-root[data-phase="yank"] .hpr-content { animation: hpr-stretch .46s ease-in both; }
.hpr-root[data-phase="settle"] .hpr-content { animation: hpr-settle .42s cubic-bezier(.3, 1.4, .5, 1) both; }
@keyframes hpr-stretch { 0% { transform: scaleY(1); } 60% { transform: scaleY(1.05); } 100% { transform: scaleY(1.03); } }
@keyframes hpr-settle { 0% { transform: scaleY(1.03); } 45% { transform: scaleY(.99) translateY(-6px); } 100% { transform: none; } }

.hpr-swing { transform-origin: 50% 0; transform: rotate(var(--hpr-lean)); transition: transform .35s ease-out; }
.hpr-root[data-phase="loading"] .hpr-swing { animation: hpr-swing-in .45s ease-out both, hpr-swing 1.05s .45s ease-in-out infinite alternate; }
@keyframes hpr-swing-in { from { transform: rotate(var(--hpr-lean)); } to { transform: rotate(8deg); } }
@keyframes hpr-swing { from { transform: rotate(8deg); } to { transform: rotate(-8deg); } }
.hpr-wrist { transform-origin: 60px 250px; transition: transform .3s ease-out; }
.hpr-root[data-phase="loading"] .hpr-wrist { animation: hpr-wrist 1.05s .62s ease-in-out infinite alternate; }
@keyframes hpr-wrist { from { transform: rotate(-7deg); } to { transform: rotate(7deg); } }

.hpr-finger, .hpr-thumb, .hpr-palm, .hpr-knuckles { transform-box: fill-box; transition: transform .24s cubic-bezier(.4, 0, .2, 1), opacity .2s ease; }
.hpr-finger { transform-origin: 50% 0; transform: rotate(var(--r)); }
.hpr-thumb { transform-origin: 50% 8%; transform: rotate(24deg); }
.hpr-palm { transform-origin: 50% 40%; }
.hpr-knuckles { opacity: 0; }
.hpr-root[data-armed="true"] .hpr-finger { animation: hpr-wiggle .5s ease-in-out infinite alternate; animation-delay: var(--d); }
@keyframes hpr-wiggle { from { transform: rotate(calc(var(--r) - 5deg)); } to { transform: rotate(calc(var(--r) + 5deg)); } }
.hpr-root:is([data-phase="grab"], [data-phase="yank"]) .hpr-finger { transform: rotate(0deg) scaleY(.5); }
.hpr-root:is([data-phase="grab"], [data-phase="yank"]) .hpr-thumb { transform: translate(34px, 46px) rotate(-74deg) scaleY(.88); }
.hpr-root:is([data-phase="grab"], [data-phase="yank"]) .hpr-palm { transform: scale(1.03, .97); }
.hpr-root:is([data-phase="grab"], [data-phase="yank"]) .hpr-knuckles { opacity: 1; }

.hpr-shade { opacity: 0; transition: opacity .35s ease; }
.hpr-root:not([data-phase="idle"], [data-phase="settle"]) .hpr-shade { opacity: 1; }
.hpr-creases { opacity: 0; transition: opacity .2s ease; }
.hpr-root[data-phase="grab"] .hpr-creases { opacity: 1; }
.hpr-root[data-phase="yank"] .hpr-creases { opacity: 0; transition: opacity .5s cubic-bezier(.7, 0, .9, .4); }
.hpr-crease { stroke-dasharray: 1; stroke-dashoffset: 1; }
.hpr-root:is([data-phase="grab"], [data-phase="yank"]) .hpr-crease { stroke-dashoffset: 0; transition: stroke-dashoffset .38s cubic-bezier(.2, .8, .2, 1) var(--d); }
.hpr-pinch { opacity: 0; transform: scale(.4); transition: opacity .3s ease, transform .4s cubic-bezier(.2, .8, .2, 1); }
.hpr-root[data-phase="grab"] .hpr-pinch { opacity: 1; transform: scale(1); }

@media (prefers-reduced-motion: reduce) {
  .hpr-root *, .hpr-root *::before { animation: none !important; transition-duration: .01ms !important; }
}
`;

/* ------------------------------------------- hand ------------------------------------------ */

const FINGERS = [
  { x: 22, len: 62, r: -7 },
  { x: 41, len: 76, r: -2 },
  { x: 60, len: 72, r: 3 },
  { x: 79, len: 56, r: 8 },
];

function Hand({ color, size, uid }: { color: string; size: number; uid: string }) {
  const light = `color-mix(in srgb, ${color} 58%, #fff)`;
  const dark = `color-mix(in srgb, ${color} 80%, #5a1d2b)`;
  const skin = `hpr-skin-${uid}`;
  const palm = `hpr-palm-${uid}`;
  return (
    <svg
      viewBox="0 0 120 400"
      width={size}
      height={(size * 400) / 120}
      className="block overflow-visible"
      style={{ filter: "drop-shadow(0 10px 10px rgba(15,23,42,.18))" }}
      aria-hidden
    >
      <defs>
        <linearGradient id={skin} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" style={{ stopColor: dark }} />
          <stop offset=".32" style={{ stopColor: light }} />
          <stop offset=".7" style={{ stopColor: color }} />
          <stop offset="1" style={{ stopColor: dark }} />
        </linearGradient>
        <radialGradient id={palm} cx="38%" cy="30%" r="80%">
          <stop offset="0" style={{ stopColor: light }} />
          <stop offset=".55" style={{ stopColor: color }} />
          <stop offset="1" style={{ stopColor: dark }} />
        </radialGradient>
      </defs>
      <rect x="38" y="-60" width="44" height="332" rx="22" fill={`url(#${skin})`} />
      <g className="hpr-wrist">
        {FINGERS.map((f, i) => (
          <rect
            key={i}
            className="hpr-finger"
            x={f.x}
            y="306"
            width="19"
            height={f.len}
            rx="9.5"
            fill={`url(#${skin})`}
            style={{ ["--r" as string]: `${f.r}deg`, ["--d" as string]: `${i * 0.07}s` }}
          />
        ))}
        <rect className="hpr-palm" x="19" y="250" width="82" height="88" rx="36" fill={`url(#${palm})`} />
        <rect className="hpr-thumb" x="3" y="266" width="25" height="60" rx="12.5" fill={`url(#${skin})`} />
        <g className="hpr-knuckles" fill="none" strokeWidth="2.4" strokeLinecap="round" style={{ stroke: dark }}>
          <path d="M40 330q0-9 0-14" opacity=".55" />
          <path d="M60 333q0-10 0-16" opacity=".55" />
          <path d="M80 330q0-9 0-14" opacity=".55" />
        </g>
      </g>
    </svg>
  );
}

/* ---------------------------------------- component ---------------------------------------- */

export const HandPullRefresh = React.forwardRef<HandPullRefreshHandle, HandPullRefreshProps>(function HandPullRefresh(
  {
    onRefresh,
    threshold = 88,
    hold = 136,
    maxPull = 230,
    minDuration = 1500,
    handColor = "#f3ab9c",
    handSize = 72,
    labels,
    wheel = true,
    mouseDrag = true,
    disabled = false,
    className,
    children,
    ...props
  },
  ref,
) {
  const root = React.useRef<HTMLDivElement>(null);
  const scroller = React.useRef<HTMLDivElement>(null);
  const uid = React.useId().replace(/:/g, "");
  const [phase, setPhaseState] = React.useState<Phase>("idle");
  const [armed, setArmed] = React.useState(false);
  const [labelOn, setLabelOn] = React.useState(false);
  const [width, setWidth] = React.useState(360);

  const live = React.useRef({ phase: "idle" as Phase, gap: 0, armed: false, labelOn: false, mounted: true });
  const onRefreshRef = React.useRef(onRefresh);
  onRefreshRef.current = onRefresh;
  const text = labels === false ? null : { ...DEFAULT_LABELS, ...labels };

  const setPhase = (next: Phase) => {
    live.current.phase = next;
    setPhaseState(next);
  };
  const setGap = (gap: number) => {
    live.current.gap = gap;
    root.current?.style.setProperty("--hpr-gap", `${gap.toFixed(1)}px`);
  };
  const setLean = (deg: number) => root.current?.style.setProperty("--hpr-lean", `${deg.toFixed(1)}deg`);
  const flag = (key: "armed" | "labelOn", value: boolean, set: (v: boolean) => void) => {
    if (live.current[key] !== value) {
      live.current[key] = value;
      set(value);
    }
  };

  const run = React.useCallback(async () => {
    const wait = (ms: number) => new Promise<void>((done) => window.setTimeout(done, ms));
    if (live.current.phase !== "idle" && live.current.phase !== "pull") return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    scroller.current?.scrollTo({ top: 0 });
    setPhase("loading");
    flag("armed", false, setArmed);
    flag("labelOn", true, setLabelOn);
    setLean(0);
    setGap(hold);
    const started = performance.now();
    try {
      await onRefreshRef.current?.();
    } catch {
      // the hand lets go either way
    }
    const rest = minDuration - (performance.now() - started);
    if (rest > 0) await wait(rest);
    if (!live.current.mounted) return;
    flag("labelOn", false, setLabelOn);
    setPhase("grab");
    setGap(hold + 12);
    await wait(calm ? 0 : 560);
    if (!live.current.mounted) return;
    setPhase("yank");
    setGap(0);
    await wait(calm ? 150 : 470);
    if (!live.current.mounted) return;
    setPhase("settle");
    await wait(calm ? 0 : 420);
    if (live.current.mounted) setPhase("idle");
  }, [hold, minDuration]);

  React.useImperativeHandle(ref, () => ({ refresh: () => void run() }), [run]);

  React.useEffect(() => {
    live.current.mounted = true;
    return () => {
      live.current.mounted = false;
    };
  }, []);

  React.useEffect(() => {
    const el = root.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Gestures: touch, mouse drag and wheel all feed the same "pull distance".
  React.useEffect(() => {
    const el = scroller.current;
    const box = root.current;
    if (!el || !box || disabled) return;

    const free = () => live.current.phase === "idle" || live.current.phase === "pull";
    const pullTo = (distance: number, clientX?: number) => {
      const gap = maxPull * (1 - Math.exp(-Math.max(0, distance) / (maxPull * 1.1)));
      if (live.current.phase !== "pull") setPhase("pull");
      setGap(gap);
      flag("armed", gap >= threshold, setArmed);
      flag("labelOn", gap > 62, setLabelOn);
      if (clientX !== undefined) {
        const rect = box.getBoundingClientRect();
        setLean(((clientX - rect.left) / Math.max(1, rect.width) - 0.5) * -16);
      }
    };
    const release = () => {
      if (live.current.phase !== "pull") return;
      if (live.current.gap >= threshold) {
        void run();
        return;
      }
      setPhase("idle");
      setGap(0);
      setLean(0);
      flag("armed", false, setArmed);
      flag("labelOn", false, setLabelOn);
    };

    let startY = 0;
    let tracking = false;
    let pulling = false;

    const onTouchStart = (e: TouchEvent) => {
      tracking = free() && el.scrollTop <= 0;
      pulling = false;
      startY = e.touches[0].clientY;
    };
    const onTouchMove = (e: TouchEvent) => {
      if (!tracking) return;
      const dy = e.touches[0].clientY - startY;
      if (!pulling) {
        if (dy < -4 || el.scrollTop > 0) tracking = false;
        if (!tracking || dy <= 4) return;
        pulling = true;
      }
      if (e.cancelable) e.preventDefault();
      pullTo(dy - 4, e.touches[0].clientX);
    };
    const onTouchEnd = () => {
      if (pulling) release();
      tracking = pulling = false;
    };

    const onMouseMove = (e: MouseEvent) => {
      const dy = e.clientY - startY;
      if (!pulling) {
        if (dy <= 5) return;
        pulling = true;
      }
      e.preventDefault();
      pullTo(dy - 5, e.clientX);
    };
    const onMouseUp = () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
      if (pulling) release();
      pulling = false;
    };
    const onMouseDown = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (e.button !== 0 || !free() || el.scrollTop > 0) return;
      if (target?.closest("a, button, input, textarea, select, [role='slider'], [contenteditable='true']")) return;
      startY = e.clientY;
      pulling = false;
      window.addEventListener("mousemove", onMouseMove);
      window.addEventListener("mouseup", onMouseUp);
    };

    let wheelDistance = 0;
    let wheelTimer = 0;
    const onWheel = (e: WheelEvent) => {
      if (el.scrollTop > 0) return;
      if (!free()) {
        if (e.deltaY < 0) e.preventDefault();
        return;
      }
      if (e.deltaY >= 0 && wheelDistance <= 0) return;
      e.preventDefault();
      wheelDistance = Math.min(420, Math.max(0, wheelDistance - e.deltaY * 0.6));
      pullTo(wheelDistance);
      window.clearTimeout(wheelTimer);
      wheelTimer = window.setTimeout(() => {
        wheelDistance = 0;
        release();
      }, 180);
    };

    el.addEventListener("touchstart", onTouchStart, { passive: true });
    el.addEventListener("touchmove", onTouchMove, { passive: false });
    el.addEventListener("touchend", onTouchEnd);
    el.addEventListener("touchcancel", onTouchEnd);
    if (mouseDrag) el.addEventListener("mousedown", onMouseDown);
    if (wheel) el.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      el.removeEventListener("touchstart", onTouchStart);
      el.removeEventListener("touchmove", onTouchMove);
      el.removeEventListener("touchend", onTouchEnd);
      el.removeEventListener("touchcancel", onTouchEnd);
      el.removeEventListener("mousedown", onMouseDown);
      el.removeEventListener("wheel", onWheel);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
      window.clearTimeout(wheelTimer);
    };
  }, [disabled, maxPull, mouseDrag, run, threshold, wheel]);

  // Crease geometry around the fist, sized to the container.
  const reach = Math.min(300, Math.max(130, width * 0.5));
  const creases = React.useMemo(
    () =>
      CREASES.map(([deg, length, bend]) => {
        const a = (deg * Math.PI) / 180;
        const [cx, cy] = [Math.cos(a), Math.sin(a)];
        const r0 = handSize * 0.42;
        const r1 = r0 + (reach - r0) * length;
        const mid = (r0 + r1) / 2;
        const k = (r1 - r0) * bend;
        const point = (r: number, off = 0) => `${(cx * r - cy * off).toFixed(1)} ${(cy * r + cx * off).toFixed(1)}`;
        return {
          shade: `M${point(r0)}Q${point(mid, k)} ${point(r1)}`,
          shine: `M${point(r0, 4)}Q${point(mid, k + 4)} ${point(r1, 4)}`,
        };
      }),
    [handSize, reach],
  );

  const busy = phase !== "idle" && phase !== "pull";
  const message = !text ? "" : busy ? text.loading : armed ? text.release : text.pull;

  return (
    <div
      ref={root}
      data-phase={phase}
      data-armed={armed && phase === "pull"}
      aria-busy={busy}
      className={cn("hpr-root relative h-full w-full overflow-hidden bg-muted text-foreground", className)}
      {...props}
    >
      <style>{STYLES}</style>

      {/* soft shading where the "sheet" leaves the top edge */}
      <div
        aria-hidden
        className="hpr-shade pointer-events-none absolute inset-x-0 top-0 h-28"
        style={{ background: "linear-gradient(to bottom, color-mix(in srgb, currentColor 9%, transparent), transparent)" }}
      />

      <div className="hpr-move relative h-full w-full">
        <div ref={scroller} className="h-full w-full overflow-y-auto overscroll-contain">
          <div className="hpr-content min-h-full">{children}</div>
        </div>
      </div>

      {/* creases that appear when the hand grabs the page */}
      <div
        aria-hidden
        className="hpr-origin pointer-events-none absolute left-1/2 top-0"
        style={{ transform: `translate(-50%, calc(var(--hpr-gap) * .8 - ${Math.round(handSize * 0.9)}px))` }}
      >
        <svg
          width={reach * 2}
          height={reach * 2}
          viewBox={`${-reach} ${-reach} ${reach * 2} ${reach * 2}`}
          className="hpr-creases absolute left-0 top-0 overflow-visible"
          style={{
            transform: "translate(-50%, -50%)",
            WebkitMaskImage: "radial-gradient(circle, #000 18%, transparent 70%)",
            maskImage: "radial-gradient(circle, #000 18%, transparent 70%)",
          }}
          fill="none"
          strokeLinecap="round"
        >
          <circle
            className="hpr-pinch text-foreground"
            r={handSize * 0.95}
            fill="currentColor"
            fillOpacity=".07"
            style={{ filter: "blur(12px)", transformOrigin: "0 0" }}
          />
          <g className="text-foreground" stroke="currentColor" strokeOpacity=".13" strokeWidth="4.5" style={{ filter: "blur(2.2px)" }}>
            {creases.map((c, i) => (
              <path key={i} className="hpr-crease" pathLength={1} d={c.shade} style={{ ["--d" as string]: `${i * 18}ms` }} />
            ))}
          </g>
          <g className="text-background" stroke="currentColor" strokeOpacity=".85" strokeWidth="3" style={{ filter: "blur(1.4px)" }}>
            {creases.map((c, i) => (
              <path key={i} className="hpr-crease" pathLength={1} d={c.shine} style={{ ["--d" as string]: `${i * 18}ms` }} />
            ))}
          </g>
        </svg>
      </div>

      {/* the hand */}
      <div aria-hidden className="hpr-arm pointer-events-none absolute left-1/2 top-0">
        <div className="hpr-swing">
          <Hand color={handColor} size={handSize} uid={uid} />
        </div>
      </div>

      {text && (
        <div
          role="status"
          className="hpr-label pointer-events-none absolute left-1/2 top-0 whitespace-nowrap text-[12px] font-medium text-muted-foreground"
          style={{ opacity: labelOn ? 1 : 0, transition: "opacity .25s ease" }}
        >
          {message}
        </div>
      )}
    </div>
  );
});

export default HandPullRefresh;
