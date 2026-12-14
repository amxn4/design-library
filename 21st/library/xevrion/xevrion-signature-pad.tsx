"use client";

import { useEffect, useImperativeHandle, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useSyncExternalStore } from "react";
import { createContext, useContext } from "react";
import { cn } from "@/lib/utils";

// Inlined from xevrion/ui-lab src/lib/signature.ts
// Yash's handwritten "xevrion", one stroke plus the dot of the i. The same
// path the footer-signature component draws; kept here too because that
// component stays self-contained.
const SIGNATURE_VIEWBOX = "12 30 282 86";

const SIGNATURE =
  "M 24 60 C 31 50 47 50 46 60 C 46 70 40 80 30 80 C 22 80 22 72 28 72 C 38 70 54 60 70 54 " +
  "C 62 52 50 60 50 70 C 50 80 60 82 68 78 C 77 74 89 66 90 60 C 92 54 84 54 80 62 " +
  "C 76 72 80 82 92 78 C 100 72 104 60 108 54 C 108 64 107 74 110 80 C 116 72 124 60 130 54 " +
  "C 133 50 127 50 126 56 C 126 60 132 60 139 58 C 141 56 143 52 145 47 C 146 52 146 56 150 55 " +
  "C 153 54 154 52 157 52 C 153 62 151 72 151 80 C 156 74 163 62 167 54 C 164 64 160 76 165 80 " +
  "C 173 76 191 58 202 54 C 193 50 182 62 182 72 C 182 82 194 82 200 72 C 205 64 204 54 200 54 " +
  "C 205 58 211 58 217 56 C 222 54 220 64 214 80 C 221 66 232 54 237 56 C 243 58 238 72 238 80 " +
  "C 241 86 254 80 264 70 C 286 52 268 100 206 100 C 156 100 105 102 54 108 " +
  "M 171 41 C 172 40 174 39 175 39";

// Inlined from xevrion/ui-lab src/lab/preview-play.ts

// Lets a demo know whether it's showing in an index card, and whether that
// card is hovered or focused. Demos use it to act themselves out on hover:
// a star button stars itself, a checkbox scribbles, and so on.
//
// null: not in a preview (the component's own page, or real use).
// false: in a preview, at rest.
// true: in a preview, being hovered or focused: play the show.
const PreviewPlayContext = createContext<boolean | null>(null);

function usePreviewPlay() {
  return useContext(PreviewPlayContext);
}

// Inlined from xevrion/ui-lab src/lib/use-reduced-motion.ts

// Motion's useReducedMotion reads the media query on the very first client
// render, but the server can't know it, so every component that renders
// differently under reduced motion broke hydration for those users. This
// reports false during hydration, matching the server HTML, then the real
// preference straight after, and follows it if it changes.
const query = "(prefers-reduced-motion: reduce)";

function subscribe(onChange: () => void) {
  const media = window.matchMedia(query);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

function useReducedMotion() {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false,
  );
}

type Point = { x: number; y: number; w: number };

const EASE_OUT = [0.23, 1, 0.32, 1] as const;
// Ink width in px: fast strokes thin out to MIN, slow ones swell to MAX,
// the way a pen leaves more ink where it lingers.
const MIN = 1.1;
const MAX = 3.6;

export type PadActions = {
  begin: (x: number, y: number) => void;
  move: (x: number, y: number, t: number, pressure?: number) => void;
  end: () => void;
  clear: () => void;
};

export function SignaturePad({
  ref,
  onSignedChange,
  className,
}: {
  // Lets a script sign the pad through the same path a hand takes.
  ref?: React.Ref<PadActions>;
  onSignedChange?: (signed: boolean) => void;
  className?: string;
}) {
  const reduceMotion = useReducedMotion();
  const canvas = useRef<HTMLCanvasElement>(null);
  const strokes = useRef<Point[][]>([]);
  const last = useRef<{ x: number; y: number; t: number; w: number } | null>(null);
  const [hasInk, setHasInk] = useState(false);
  const [done, setDone] = useState(false);
  const [wiping, setWiping] = useState(false);

  const ctx = () => canvas.current?.getContext("2d") ?? null;
  const ink = () =>
    canvas.current ? getComputedStyle(canvas.current).color : "#171717";

  // Draws one smoothed piece of a stroke: a curve through the previous
  // point, from midpoint to midpoint, so corners come out round.
  const segment = (c: CanvasRenderingContext2D, a: Point, b: Point, d: Point) => {
    c.beginPath();
    c.moveTo((a.x + b.x) / 2, (a.y + b.y) / 2);
    c.quadraticCurveTo(b.x, b.y, (b.x + d.x) / 2, (b.y + d.y) / 2);
    c.lineWidth = d.w;
    c.stroke();
  };

  const redraw = () => {
    const el = canvas.current;
    const c = ctx();
    if (!el || !c) return;
    c.clearRect(0, 0, el.width, el.height);
    c.strokeStyle = c.fillStyle = ink();
    c.lineCap = c.lineJoin = "round";
    for (const s of strokes.current) {
      if (s.length === 1) {
        c.beginPath();
        c.arc(s[0].x, s[0].y, s[0].w / 2, 0, Math.PI * 2);
        c.fill();
      }
      for (let i = 1; i < s.length; i++) segment(c, s[Math.max(0, i - 2)], s[i - 1], s[i]);
    }
  };

  // Sharp at any pixel density, redrawn from the points on resize and when
  // the theme flips the ink colour.
  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const fit = () => {
      const dpr = window.devicePixelRatio || 1;
      el.width = el.offsetWidth * dpr;
      el.height = el.offsetHeight * dpr;
      el.getContext("2d")?.setTransform(dpr, 0, 0, dpr, 0, 0);
      redraw();
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    const mo = new MutationObserver(redraw);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    const media = matchMedia("(prefers-color-scheme: dark)");
    media.addEventListener("change", redraw);
    return () => {
      ro.disconnect();
      mo.disconnect();
      media.removeEventListener("change", redraw);
    };
    // redraw only reads refs; running this once is enough.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const begin = (x: number, y: number) => {
    if (wiping) return;
    const p = { x, y, w: (MIN + MAX) / 2 };
    strokes.current.push([p]);
    last.current = { x, y, t: performance.now(), w: p.w };
    if (!hasInk) setHasInk(true);
    if (done) {
      setDone(false);
      onSignedChange?.(false);
    }
    const c = ctx();
    if (c) {
      c.fillStyle = ink();
      c.beginPath();
      c.arc(x, y, p.w / 2, 0, Math.PI * 2);
      c.fill();
    }
  };

  const move = (x: number, y: number, t: number, pressure?: number) => {
    const prev = last.current;
    const stroke = strokes.current.at(-1);
    if (!prev || !stroke) return;
    const dist = Math.hypot(x - prev.x, y - prev.y);
    if (dist < 1) return;
    const speed = dist / Math.max(1, t - prev.t); // px per ms
    const target =
      pressure !== undefined && pressure > 0 && pressure !== 0.5
        ? MIN + (MAX - MIN) * Math.min(1, pressure * 1.2)
        : Math.max(MIN, Math.min(MAX, MAX - speed * 1.4));
    // Eases toward the new width, so the line swells and thins smoothly.
    const w = prev.w * 0.72 + target * 0.28;
    const point = { x, y, w };
    stroke.push(point);
    last.current = { x, y, t, w };
    const c = ctx();
    if (c && stroke.length > 1) {
      c.strokeStyle = ink();
      c.lineCap = c.lineJoin = "round";
      segment(c, stroke[Math.max(0, stroke.length - 3)], stroke[stroke.length - 2], point);
    }
  };

  const end = () => {
    last.current = null;
  };

  // Wipes the ink away left to right, the way it was written.
  const clear = () => {
    const el = canvas.current;
    if (!el || !strokes.current.length || wiping) return;
    const finish = () => {
      strokes.current = [];
      redraw();
      setWiping(false);
      setHasInk(false);
      setDone(false);
      onSignedChange?.(false);
    };
    if (reduceMotion) return finish();
    setWiping(true);
    // The browser's own animation, held at its end until the ink is gone,
    // then cancelled so the canvas is left with no clip at all. (A library
    // animation that writes its final value back would leave the canvas
    // clipped away, and new ink would draw invisibly.)
    const wipe = el.animate(
      [{ clipPath: "inset(0 0 0 0%)" }, { clipPath: "inset(0 0 0 100%)" }],
      { duration: 450, easing: "cubic-bezier(0.77, 0, 0.175, 1)", fill: "forwards" },
    );
    wipe.onfinish = () => {
      finish();
      wipe.cancel();
    };
  };

  useImperativeHandle(ref, () => ({ begin, move, end, clear }));

  // Pointer positions in the canvas's own pixels, even inside a scaled card.
  const at = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const el = e.currentTarget;
    const r = el.getBoundingClientRect();
    const scale = r.width / el.offsetWidth || 1;
    return { x: (e.clientX - r.left) / scale, y: (e.clientY - r.top) / scale };
  };
  const pressureOf = (e: React.PointerEvent) =>
    e.pointerType === "pen" ? e.pressure : undefined;

  return (
    <div
      className={cn(
        "w-[min(440px,100%)] rounded-2xl bg-background p-5 shadow-[0_0_0_1px_oklch(0_0_0/0.06),0_1px_2px_oklch(0_0_0/0.06),0_6px_16px_-6px_oklch(0_0_0/0.12)] dark:shadow-[0_0_0_1px_oklch(1_0_0/0.08),0_1px_2px_oklch(0_0_0/0.4),0_6px_16px_-6px_oklch(0_0_0/0.6)]",
        className,
      )}
    >
      <div className="flex items-center justify-between">
        <p className="text-[14px] font-medium text-foreground">Sign below</p>
        <button
          type="button"
          onClick={clear}
          disabled={!hasInk || wiping}
          className="h-8 rounded-full px-3 text-[13px] text-muted-foreground outline-hidden transition-[color,background-color,opacity,scale] duration-150 ease-out hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid active:scale-[0.96] disabled:pointer-events-none disabled:opacity-40"
        >
          Clear
        </button>
      </div>

      <div className="relative mt-3 h-44 overflow-hidden rounded-xl bg-muted shadow-[inset_0_0_0_1px_var(--border)]">
        {/* The line you sign on, with its little cross, like paper. */}
        <div aria-hidden className="pointer-events-none absolute inset-x-6 bottom-10 flex items-end gap-2">
          <span className="-mb-0.5 text-[15px] leading-none text-muted-foreground">×</span>
          <span className="h-px flex-1 border-b border-dashed border-muted-foreground/50" />
        </div>
        {!hasInk && (
          <p className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-6 text-center text-[13px] text-muted-foreground">
            Sign with your mouse, pen or finger
          </p>
        )}
        <canvas
          ref={canvas}
          role="img"
          aria-label={hasInk ? "Your signature" : "Signature area, empty"}
          onPointerDown={(e) => {
            if (e.button !== 0) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            const p = at(e);
            begin(p.x, p.y);
          }}
          onPointerMove={(e) => {
            if (!last.current) return;
            // Coalesced events keep fast strokes smooth instead of angular.
            const events = e.nativeEvent.getCoalescedEvents?.() ?? [e.nativeEvent];
            const r = e.currentTarget.getBoundingClientRect();
            const scale = r.width / e.currentTarget.offsetWidth || 1;
            for (const ev of events.length ? events : [e.nativeEvent]) {
              move(
                (ev.clientX - r.left) / scale,
                (ev.clientY - r.top) / scale,
                ev.timeStamp,
                pressureOf(e),
              );
            }
          }}
          onPointerUp={end}
          onPointerCancel={end}
          className="absolute inset-0 size-full cursor-crosshair touch-none text-foreground"
        />
        <AnimatePresence>
          {done && (
            <motion.p
              initial={{ opacity: 0, y: -4, filter: "blur(4px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, transition: { duration: 0.12 } }}
              transition={{ duration: 0.25, ease: EASE_OUT }}
              className="pointer-events-none absolute top-3 right-3 flex items-center gap-1.5 rounded-full bg-background px-2.5 py-1 text-[12px] font-medium text-foreground shadow-[inset_0_0_0_1px_var(--border)]"
            >
              <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M3.5 8.25l3 3 6-6.5" />
              </svg>
              Signed
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      <div className="mt-4 flex items-center justify-between gap-3">
        <p className="text-[12px] text-muted-foreground">Your signature stays on this page.</p>
        <button
          type="button"
          disabled={!hasInk || done || wiping}
          onClick={() => {
            setDone(true);
            onSignedChange?.(true);
          }}
          className="h-9 shrink-0 rounded-full bg-foreground px-4 text-[13px] font-medium text-background outline-hidden transition-[opacity,scale] duration-150 ease-out hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid active:scale-[0.96] disabled:pointer-events-none disabled:opacity-30"
        >
          Done
        </button>
      </div>
      <span className="sr-only" aria-live="polite">
        {done ? "Signature saved" : ""}
      </span>
    </div>
  );
}

// The card's hover show signs the lab's own name: the path is walked in
// small steps, faster on the straights and slower round the bends, so the
// ink swells and thins as a hand's would.
function useSignatureReplay(actions: React.RefObject<PadActions | null>, play: boolean | null) {
  useEffect(() => {
    if (play !== true) return;
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("style", "position:absolute;width:0;height:0;visibility:hidden");
    document.body.append(svg);
    const [vx, vy, vw, vh] = SIGNATURE_VIEWBOX.split(" ").map(Number);
    const parts = SIGNATURE.split(/(?=M)/).map((d) => {
      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      path.setAttribute("d", d);
      svg.append(path);
      return path;
    });
    // Fits the signature into the pad: 400 by 176, sitting on the line.
    const scale = Math.min(300 / vw, 110 / vh);
    const ox = (400 - vw * scale) / 2 - vx * scale;
    const oy = 24 - vy * scale;

    let raf = 0;
    let timer: ReturnType<typeof setTimeout>;
    let stopped = false;
    const sign = () => {
      let part = 0;
      let dist = 0;
      let clock = performance.now();
      let began = false;
      const step = () => {
        if (stopped) return;
        const path = parts[part];
        const len = path.getTotalLength();
        // Covers ~10px of the path per frame, slower where it curves.
        for (let k = 0; k < 3 && dist <= len; k++) {
          const a = path.getPointAtLength(dist);
          const b = path.getPointAtLength(Math.min(len, dist + 4));
          const bend = Math.abs(Math.atan2(b.y - a.y, b.x - a.x));
          clock += 4 + (bend > 1 ? 5 : 0);
          const x = ox + a.x * scale;
          const y = oy + a.y * scale;
          if (!began) {
            actions.current?.begin(x, y);
            began = true;
          } else actions.current?.move(x, y, clock);
          dist += 3.5;
        }
        if (dist > len) {
          actions.current?.end();
          part++;
          dist = 0;
          began = false;
          if (part >= parts.length) {
            timer = setTimeout(() => {
              actions.current?.clear();
              timer = setTimeout(sign, 1100);
            }, 1400);
            return;
          }
        }
        raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    };
    timer = setTimeout(sign, 300);
    return () => {
      stopped = true;
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      svg.remove();
      // Whichever pad is showing when the show stops gets wiped.
      // eslint-disable-next-line react-hooks/exhaustive-deps
      actions.current?.clear();
    };
  }, [play, actions]);
}

export default function SignaturePadDemo() {
  const play = usePreviewPlay();
  const actions = useRef<PadActions>(null);
  useSignatureReplay(actions, play);
  return <SignaturePad ref={actions} />;
}
