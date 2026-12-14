/**
 * Gulp — Animated Delete Button with Undo, a free piece by Code and Chill.
 * Full version: 3 more skins, a server-refusal state and an HTML/CSS/JS build: https://codeandchill.store/components/gulp?utm_source=21st&utm_medium=code
 */
import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type AnimationEvent,
  type CSSProperties,
} from "react";

/**
 * Gulp — a delete button whose bin eats its own label.
 *
 * Press it: the lid lifts, the bin tips toward the word and the letters drop
 * in one by one, nearest first. Each letter that lands raises the level in
 * the bin. The pill then furls into a disc, its border draws itself round
 * while the (simulated) request runs, and seals into a full ring when it is
 * done. The pill opens back up and the line above it offers a real Undo.
 *
 * State machine: idle → eat → furl → pending → done → return → idle
 * The only continuous value is --gp-p, the level in the bin (0..1), a
 * registered custom property so it glides without a rAF loop.
 */

type GulpState = "idle" | "eat" | "furl" | "pending" | "done" | "return";
type FileMode = "item" | "gone" | "empty";

export type GulpDeleteButtonProps = {
  /** The word the bin eats. */
  label?: string;
  /** Name of the item being deleted, shown above the button. */
  fileName?: string;
  /** Small meta text next to the name. */
  fileSize?: string;
  /** Face colour. Lighter and deeper shades are mixed from it. */
  accent?: string;
  /** Page look the button sits on. */
  theme?: "light" | "dark";
  /** Simulated request time in ms (used when no onDelete is given). */
  latency?: number;
  /** How long Undo stays available, in ms. */
  undoMs?: number;
  /** The real work. Resolve when the item is gone. Defaults to a simulated delay. */
  onDelete?: () => Promise<void> | void;
  /** Called when Undo is pressed. */
  onUndo?: () => void;
  className?: string;
};

/* Shortest visible wait: a ring that appears and vanishes at once reads as a flicker. */
const MIN_TURN = 520;
/* Clocks in ms, mirrored in the CSS below. */
const T = { fly0: 380, gap: 100, fly: 480, p: 260, furl: 440, done: 660 };

const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const BIN = "M14.5 17H33.5L31.6 38.2A3 3 0 0 1 28.6 41H19.4A3 3 0 0 1 16.4 38.2Z";

const CSS = `
@property --gp-p { syntax: '<number>'; inherits: true; initial-value: 0; }

.gp-root{
  --gp-paper-ink:#14161d; --gp-muted:rgba(20,22,29,.68);
  --gp-ring-c:var(--gp-accent); --gp-focus-c:color-mix(in srgb, var(--gp-accent), #000 40%);
  display:grid; justify-items:center; gap:16px;
  font-family:"Nunito", ui-rounded, system-ui, -apple-system, "Segoe UI", sans-serif;
  -webkit-font-smoothing:antialiased;
}
.gp-root[data-theme="dark"]{
  --gp-paper-ink:#f3f4f7; --gp-muted:rgba(243,244,247,.66);
  --gp-ring-c:color-mix(in srgb, var(--gp-accent), #fff 30%);
  --gp-focus-c:color-mix(in srgb, var(--gp-accent), #fff 45%);
}
.gp-sr{ position:absolute; width:1px; height:1px; overflow:hidden; clip-path:inset(50%); white-space:nowrap; }

/* the item the button is for */
.gp-file{
  display:flex; align-items:baseline; justify-content:center; flex-wrap:wrap; gap:.6em;
  min-height:1.6em; max-width:min(100%, 22rem); text-align:center;
  font-size:.9rem; font-weight:700; color:var(--gp-muted);
}
.gp-file__name{ color:var(--gp-paper-ink); overflow-wrap:anywhere; }
.gp-file[data-mode="gone"] .gp-file__name,
.gp-file[data-mode="empty"] .gp-file__name{ color:var(--gp-muted); }
.gp-file__meta{ font-variant-numeric:tabular-nums; font-weight:600; }
.gp-file__btn{
  font:inherit; font-weight:800; color:var(--gp-ring-c);
  background:none; border:0; padding:.35em .3em; margin:-.35em -.3em; cursor:pointer;
  text-decoration:underline; text-underline-offset:.18em; text-decoration-thickness:.09em;
  border-radius:6px; min-height:32px;
}
.gp-file__btn:focus-visible{ outline:2px solid var(--gp-ring-c); outline-offset:2px; }

.gp{
  --h: clamp(60px, 4vw + 42px, 78px);
  --u: calc(var(--h) * .58);
  --pad-l: calc(var(--h) * .26);
  --pad-r: calc(var(--h) * .40);
  --gap: calc(var(--h) * .10);
  --rr: calc(var(--h) / 2);
  --w: calc(var(--h) * 2.9);
  --cx: calc((var(--w) - var(--h)) / 2);
  --ix: calc(var(--w) / 2 - var(--pad-l) - var(--u) / 2);
  --fx: 0px; --sx: 0px;

  --face:   var(--gp-accent);
  --face-2: color-mix(in srgb, var(--gp-accent), #fff 16%);
  --face-3: color-mix(in srgb, var(--gp-accent), #000 42%);
  --face-lit: color-mix(in srgb, var(--gp-accent), #fff 7%);
  --fg: #ffffff;
  --shadow: color-mix(in srgb, var(--face-3) 38%, transparent);
  --glow: color-mix(in srgb, var(--face-2) 44%, transparent);
  --ambient: 0 16px 34px -12px var(--shadow), 0 3px 9px -4px var(--shadow);
  --light:
    linear-gradient(180deg, rgba(255,255,255,.44) 0 1.5px, rgba(255,255,255,0) 1.5px),
    linear-gradient(180deg, rgba(0,0,0,0) calc(100% - 1.5px), rgba(0,0,0,.20) calc(100% - 1.5px)),
    radial-gradient(118% 86% at 18% -14%, rgba(255,255,255,.20), rgba(255,255,255,0) 58%),
    radial-gradient(88% 62% at 50% 116%, rgba(255,255,255,.10), rgba(255,255,255,0) 62%);

  --e-out: cubic-bezier(.22,1,.36,1);
  --t-p: .26s;

  position:relative; display:inline-block;
  transition: --gp-p var(--t-p) var(--e-out), opacity .25s linear;
}
.gp[data-state="done"]{ --t-p: .38s; }
.gp[data-disabled="true"]{ opacity:.55; }

.gp__body{ position:relative; display:inline-block; transition:scale .16s var(--e-out); }
.gp[data-state="idle"]:not([data-disabled="true"]):has(.gp__btn:active) .gp__body{ scale:.97; }
.gp:has(.gp__btn:focus-visible) .gp__body{
  outline:3px solid var(--gp-focus-c); outline-offset:5px; border-radius:var(--rr);
}

.gp__face{
  position:absolute; inset:0; z-index:2;
  background: var(--light), linear-gradient(135deg, var(--face-2) 0%, var(--face) 52%, var(--face-3) 100%);
  clip-path:inset(0 var(--fx) round var(--rr));
  transition:clip-path .44s var(--e-out);
}
.gp__face::after{
  content:""; position:absolute; inset:0; opacity:0; transition:opacity .2s linear;
  background: var(--light), linear-gradient(135deg, var(--face-2) 0%, var(--face-lit) 52%, var(--face-3) 100%);
}
.gp[data-state="idle"]:not([data-disabled="true"]):hover .gp__face::after{ opacity:1; }

.gp__shade{ position:absolute; z-index:1; pointer-events:none; box-shadow:var(--ambient); transition:opacity .44s linear; }
.gp__shade--pill{ inset:0; border-radius:var(--rr); }
.gp__shade--pill::after{
  content:""; position:absolute; inset:0; border-radius:inherit;
  box-shadow:0 22px 48px -14px var(--glow); opacity:0; transition:opacity .22s linear;
}
.gp[data-state="idle"]:not([data-disabled="true"]):hover .gp__shade--pill::after{ opacity:1; }
.gp__shade--disc{
  left:50%; top:50%; width:var(--h); height:var(--h);
  translate:-50% -50%; border-radius:50%; opacity:0;
}

.gp__btn{
  position:relative; z-index:3;
  display:flex; align-items:center; gap:var(--gap);
  height:var(--h); padding:0 var(--pad-r) 0 var(--pad-l);
  border:0; background:transparent; color:var(--fg);
  font:inherit; font-weight:800; font-size:calc(var(--h) * .34); letter-spacing:.01em;
  line-height:1; white-space:nowrap;
  cursor:pointer; user-select:none; -webkit-user-select:none;
  -webkit-tap-highlight-color:transparent; touch-action:manipulation;
  clip-path:inset(0 var(--fx) round var(--rr));
  transition:clip-path .44s var(--e-out);
}
.gp__btn:focus{ outline:none; }
.gp[data-disabled="true"] .gp__btn,
.gp:not([data-state="idle"]) .gp__btn{ cursor:default; }

.gp__seat{
  position:relative; flex:none; width:var(--u); height:var(--u);
  translate:var(--sx) 0; transition:translate .44s var(--e-out);
}
.gp__icon{
  position:absolute; inset:0; width:100%; height:100%;
  fill:none; stroke:var(--fg); stroke-width:2.6; stroke-linecap:round; stroke-linejoin:round;
  overflow:visible;
}
.gp__can{ transform-box:view-box; transform-origin:24px 41px; transition:rotate .42s var(--e-out); }
.gp__lid{ transform-box:view-box; transform-origin:11.5px 13px; transition:rotate .42s var(--e-out); }
.gp[data-state="eat"] .gp__can{ rotate:14deg; }
.gp[data-state="eat"] .gp__lid{ rotate:-54deg; }
.gp__fill{ fill:var(--fg); stroke:none; translate:0 calc(46px - var(--gp-p) * 29px); }

/* the letters: the outer flies, the inner lifts a little as the lid opens */
.gp__label{ display:inline-block; }
.gp__ch{ display:inline-block; }
.gp__g{ display:inline-block; transition:translate .34s var(--e-out), opacity .2s linear; }
.gp[data-state="eat"] .gp__g{ translate:0 -7%; transition-delay:calc(var(--i) * 30ms); }
.gp[data-state="eat"] .gp__ch{
  will-change:transform;
  animation:gp-fly .48s calc(.38s + var(--i) * .1s) both;
}
@keyframes gp-fly{
  0%  { translate:0 0; scale:1; animation-timing-function:cubic-bezier(.3,.7,.45,1); }
  46% { translate:calc(var(--dx) * .76px) calc(var(--dy) * 1px - var(--u) * .62); scale:.78;
        animation-timing-function:cubic-bezier(.5,0,.8,.45); }
  80% { translate:calc(var(--dx) * 1px) calc(var(--dy) * 1px); scale:.5; animation-timing-function:ease-out; }
  100%{ translate:calc(var(--dx) * 1px - var(--u) * .04) calc(var(--dy) * 1px + var(--u) * .3); scale:.36; }
}
.gp[data-state="furl"] .gp__ch,
.gp[data-state="pending"] .gp__ch,
.gp[data-state="done"] .gp__ch{ opacity:0; }

/* the furl: pill -> disc, one clip on face and button together */
.gp[data-state="furl"], .gp[data-state="pending"], .gp[data-state="done"]{ --fx:var(--cx); --sx:var(--ix); }
.gp[data-state="furl"] .gp__shade--pill,
.gp[data-state="pending"] .gp__shade--pill,
.gp[data-state="done"] .gp__shade--pill{ opacity:0; transition-duration:.13s; }
.gp[data-state="furl"] .gp__shade--disc,
.gp[data-state="pending"] .gp__shade--disc,
.gp[data-state="done"] .gp__shade--disc{ opacity:1; }
.gp[data-state="return"] .gp__shade--disc{ transition-duration:.13s; }

/* the ring: the button's own border drawing itself round, then sealing */
.gp__ring{
  position:absolute; z-index:4; pointer-events:none;
  left:50%; top:50%; width:calc(var(--h) * 1.28); height:calc(var(--h) * 1.28);
  translate:-50% -50%; rotate:-90deg;
  fill:none; stroke:var(--gp-ring-c); stroke-width:2.4; stroke-linecap:round;
  opacity:0; transition:opacity .22s linear;
}
.gp__ring circle{ stroke-dasharray:0 100; }
.gp[data-state="pending"] .gp__ring, .gp[data-state="done"] .gp__ring{ opacity:1; }
.gp[data-state="pending"] .gp__ring circle{ animation:gp-draw .5s var(--e-out) forwards; }
.gp[data-state="done"] .gp__ring circle{ animation:gp-seal .34s var(--e-out) both; }
.gp[data-state="return"] .gp__ring circle{ stroke-dasharray:100 100; }
@keyframes gp-draw{ from{ stroke-dasharray:0 100 } to{ stroke-dasharray:92 100 } }
@keyframes gp-seal{ from{ stroke-dasharray:92 100 } to{ stroke-dasharray:100 100 } }

/* the return: the same furl run backwards, letters fade back in */
.gp[data-state="return"] .gp__ch{ animation:gp-back .26s var(--e-out) .2s both; }
@keyframes gp-back{ from{ opacity:0 } to{ opacity:1 } }

@media (prefers-reduced-motion: reduce){
  .gp, .gp *, .gp *::before, .gp *::after{
    animation-duration:.01ms !important; animation-iteration-count:1 !important;
    animation-delay:0s !important; transition-duration:.01ms !important; transition-delay:0s !important;
  }
  .gp[data-state="eat"] .gp__ch{ opacity:0; }
}
`;

export default function GulpDeleteButton({
  label = "Delete",
  fileName = "IMG_0231.jpg",
  fileSize = "2.4 MB",
  accent = "#a81330",
  theme = "light",
  latency = 560,
  undoMs = 6000,
  onDelete,
  onUndo,
  className = "",
}: GulpDeleteButtonProps) {
  const rawId = useId();
  const clipId = `gp-clip-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;

  const [state, setState] = useState<GulpState>("idle");
  const [level, setLevel] = useState(0);
  const [mode, setMode] = useState<FileMode>("item");
  const [message, setMessage] = useState("");

  const rootRef = useRef<HTMLSpanElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const seatRef = useRef<HTMLSpanElement>(null);
  const undoRef = useRef<HTMLButtonElement>(null);
  const resetRef = useRef<HTMLButtonElement>(null);
  const charRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const stateRef = useRef<GulpState>("idle");
  const landedRef = useRef(0);
  const allInRef = useRef<(() => void) | null>(null);
  const aliveRef = useRef(true);
  const undoTimer = useRef<number | undefined>(undefined);
  const focusUndo = useRef(false);

  const chars = [...label];

  const say = useCallback((text: string) => {
    setMessage("");
    window.setTimeout(() => aliveRef.current && setMessage(text), 40);
  }, []);

  const go = (next: GulpState) => {
    stateRef.current = next;
    setState(next);
  };

  useEffect(() => {
    aliveRef.current = true;
    return () => {
      aliveRef.current = false;
      window.clearTimeout(undoTimer.current);
    };
  }, []);

  /* --w is the pill's real width; all of the furl geometry is CSS off it. */
  useLayoutEffect(() => {
    const btn = btnRef.current;
    const root = rootRef.current;
    if (!btn || !root) return;
    const measure = () => {
      if (stateRef.current === "idle") root.style.setProperty("--w", `${btn.getBoundingClientRect().width}px`);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(btn);
    return () => ro.disconnect();
  }, [label]);

  /* A new item name resets the demo. */
  useEffect(() => {
    if (stateRef.current !== "idle") return;
    window.clearTimeout(undoTimer.current);
    setMode("item");
  }, [fileName]);

  useEffect(() => {
    if (!focusUndo.current) return;
    focusUndo.current = false;
    if (mode === "gone") undoRef.current?.focus({ preventScroll: true });
    if (mode === "empty") resetRef.current?.focus({ preventScroll: true });
  }, [mode]);

  /* Aim each letter at the bin's mouth, read a little right of centre
     because the bin tips toward the word. */
  const aim = () => {
    const seat = seatRef.current;
    if (!seat) return;
    const s = seat.getBoundingClientRect();
    const mx = s.left + s.width * 0.63;
    const my = s.top + s.height * 0.36;
    charRefs.current.forEach((ch) => {
      if (!ch) return;
      const r = ch.getBoundingClientRect();
      ch.style.setProperty("--dx", (mx - (r.left + r.width / 2)).toFixed(1));
      ch.style.setProperty("--dy", (my - (r.top + r.height / 2)).toFixed(1));
    });
  };

  /* Each landing is its own animationend; the level is the count. */
  const onLand = (e: AnimationEvent<HTMLSpanElement>) => {
    if (stateRef.current !== "eat" || e.animationName !== "gp-fly") return;
    landedRef.current += 1;
    setLevel(Math.min(1, landedRef.current / chars.length));
    if (landedRef.current >= chars.length) allInRef.current?.();
  };

  const press = async () => {
    if (stateRef.current !== "idle" || mode !== "item") return;
    const rm = reducedMotion();
    const name = fileName;
    landedRef.current = 0;
    setLevel(0);
    aim();
    say(`Deleting ${name}…`);

    /* The request leaves with the press; the eat is what the button does while it waits. */
    const request = Promise.resolve()
      .then(() => (onDelete ? onDelete() : sleep(latency)))
      .then(() => true, () => true);

    go("eat");
    const eatMs = T.fly0 + chars.length * T.gap + T.fly;
    await new Promise<void>((r) => {
      allInRef.current = r;
      window.setTimeout(r, rm ? 40 : eatMs + 240);
    });
    allInRef.current = null;
    if (!aliveRef.current) return;
    setLevel(1);
    await sleep(rm ? 0 : T.p);

    go("furl");
    await sleep(rm ? 0 : T.furl);

    go("pending");
    const t0 = performance.now();
    await request;
    await sleep(Math.max(0, (rm ? 0 : MIN_TURN) - (performance.now() - t0)));
    if (!aliveRef.current) return;

    go("done");
    setLevel(0);
    focusUndo.current = btnRef.current === document.activeElement;
    setMode("gone");
    say(`Deleted ${name}. Undo available.`);
    window.clearTimeout(undoTimer.current);
    undoTimer.current = window.setTimeout(() => {
      if (!aliveRef.current) return;
      /* keep keyboard users in place when Undo turns into Reset */
      focusUndo.current = undoRef.current === document.activeElement;
      setMode("empty");
      say(`Undo window closed. ${name} is gone.`);
    }, undoMs);
    await sleep(rm ? 0 : T.done);

    go("return");
    await sleep(rm ? 0 : T.furl);
    if (aliveRef.current) go("idle");
  };

  const restore = (announce: string) => {
    window.clearTimeout(undoTimer.current);
    setMode("item");
    onUndo?.();
    say(announce);
    btnRef.current?.focus({ preventScroll: true });
  };

  const disabled = mode !== "item";
  const busy = state !== "idle";

  const rootStyle = { "--gp-accent": accent } as CSSProperties;
  const gulpStyle = { "--gp-p": level } as CSSProperties;

  return (
    <div className={`gp-root ${className}`} data-theme={theme} style={rootStyle}>
      <style>{CSS}</style>

      <p className="gp-file" data-mode={mode}>
        {mode === "item" && (
          <>
            <span className="gp-file__name">{fileName}</span>
            <span className="gp-file__meta">{fileSize}</span>
          </>
        )}
        {mode === "gone" && (
          <>
            <span className="gp-file__name">Deleted {fileName}</span>
            <button ref={undoRef} type="button" className="gp-file__btn" onClick={() => restore(`Restored ${fileName}.`)}>
              Undo
            </button>
          </>
        )}
        {mode === "empty" && (
          <>
            <span className="gp-file__name">{fileName} is gone</span>
            <button ref={resetRef} type="button" className="gp-file__btn" onClick={() => restore(`${fileName} is back.`)}>
              Reset
            </button>
          </>
        )}
      </p>

      <span ref={rootRef} className="gp" data-state={state} data-disabled={disabled && !busy} style={gulpStyle}>
        <span className="gp__body">
          <span className="gp__shade gp__shade--pill" aria-hidden="true" />
          <span className="gp__shade gp__shade--disc" aria-hidden="true" />
          <span className="gp__face" aria-hidden="true" />

          <button
            ref={btnRef}
            type="button"
            className="gp__btn"
            aria-busy={busy || undefined}
            aria-disabled={disabled && !busy ? true : undefined}
            onClick={press}
          >
            <span ref={seatRef} className="gp__seat" aria-hidden="true">
              <svg className="gp__icon" viewBox="0 0 48 48" focusable="false">
                <g className="gp__can">
                  <clipPath id={clipId}>
                    <path d={BIN} />
                  </clipPath>
                  <g clipPath={`url(#${clipId})`}>
                    <path className="gp__fill" d="M-14 0Q-2 -4 10 0T34 0T58 0V64H-14Z" />
                  </g>
                  <path d={BIN} />
                  <g className="gp__lid">
                    <path d="M11.5 13H36.5" />
                    <path d="M19.5 13a4.5 4.5 0 0 1 9 0" />
                  </g>
                </g>
              </svg>
            </span>
            <span className="gp__label" aria-hidden="true" onAnimationEnd={onLand}>
              {chars.map((c, i) => (
                <span
                  key={`${i}-${c}`}
                  ref={(el) => {
                    charRefs.current[i] = el;
                  }}
                  className="gp__ch"
                  style={{ "--i": i } as CSSProperties}
                >
                  <span className="gp__g">{c === " " ? " " : c}</span>
                </span>
              ))}
            </span>
            <span className="gp-sr">{`${label} ${fileName}`}</span>
          </button>

          <svg className="gp__ring" viewBox="0 0 48 48" focusable="false" aria-hidden="true">
            <circle cx="24" cy="24" r="22" pathLength={100} />
          </svg>
        </span>
      </span>

      <p className="gp-sr" role="status" aria-live="polite">
        {message}
      </p>
    </div>
  );
}
