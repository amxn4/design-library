"use client";

import * as React from "react";

export type LoaderMessage = {
  at: number;
  text: string;
};

export type ChristmasTreeLoaderProps = Omit<React.ComponentProps<"div">, "children"> & {
  value?: number;
  size?: "full" | "compact";
  tube: string;
  tubeLit: string;
  capRatio?: number;
  star?: string;
  rows?: number;
  messages?: LoaderMessage[];
  showLabel?: boolean;
  tone?: "mixed" | "gold" | "ruby";
  snow?: boolean;
  onComplete?: () => void;
};

export type ChristmasSnowfallProps = Omit<React.ComponentProps<"div">, "children"> & {
  active?: boolean;
  count?: number;
};

const DEFAULT_MESSAGES: LoaderMessage[] = [
  { at: 0, text: "Gathering your gifts" },
  { at: 34, text: "Wrapping with care" },
  { at: 68, text: "Tying the ribbon" },
  { at: 100, text: "Ready. Happy holidays" },
];

const STYLE = `
.ctl-root{--ctl-out:cubic-bezier(.16,1,.3,1);position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;color:oklch(0.96 0.02 88)}
.ctl-tree{position:relative;display:flex;flex-direction:column;align-items:center;gap:calc(var(--h) * .4)}
.ctl-row{position:relative;height:var(--h);width:calc(var(--h) * var(--w))}
.ctl-skin{position:absolute;inset:0;box-sizing:border-box;border-style:solid;border-color:transparent;border-width:0 calc(var(--h) * var(--cap));border-image-repeat:stretch}
.ctl-lit{position:absolute;inset:0;clip-path:inset(-40% calc((1 - var(--f,0)) * 50%))}
.ctl-glow{position:absolute;left:4%;right:4%;top:-55%;bottom:-55%;border-radius:999px;pointer-events:none;opacity:calc(var(--f,0) * .9);transform:scaleX(var(--f,0));
background:radial-gradient(closest-side,rgb(255 196 104 / .5),rgb(255 170 70 / .16) 60%,transparent 100%)}
.ctl-glass{position:absolute;top:14%;bottom:14%;left:calc(var(--h) * var(--cap));right:calc(var(--h) * var(--cap));overflow:hidden;pointer-events:none}
.ctl-shine{position:absolute;top:0;bottom:0;left:0;width:30%;pointer-events:none;
background:linear-gradient(90deg,transparent,rgb(255 252 240 / .5) 50%,transparent);animation:ctl-shine 2.9s linear infinite;animation-delay:var(--sd,0s)}
@keyframes ctl-shine{0%{transform:translateX(-110%)}60%,100%{transform:translateX(400%)}}
.ctl-edge{position:absolute;top:-22%;bottom:-22%;width:calc(var(--h) * .7);margin-left:calc(var(--h) * -.35);border-radius:50%;pointer-events:none;opacity:var(--e,0);
background:radial-gradient(closest-side,rgb(255 250 232 / .95),rgb(255 214 140 / .5) 45%,transparent 100%)}
.ctl-ruby{--ctl-m:linear-gradient(90deg,transparent calc(var(--h) * var(--cap) * .96),rgb(0 0 0) calc(var(--h) * var(--cap) * 1.3),rgb(0 0 0) calc(100% - var(--h) * var(--cap) * 1.3),transparent calc(100% - var(--h) * var(--cap) * .96));position:absolute;inset:0;filter:brightness(.74) contrast(1.34) hue-rotate(-45deg) saturate(3.2);-webkit-mask-image:var(--ctl-m);mask-image:var(--ctl-m)}
.ctl-row[data-tone="ruby"] .ctl-glow{background:radial-gradient(closest-side,rgb(255 62 52 / .5),rgb(228 30 36 / .17) 60%,transparent 100%)}
.ctl-row[data-tone="ruby"] .ctl-edge{background:radial-gradient(closest-side,rgb(255 246 238 / .95),rgb(255 128 106 / .5) 45%,transparent 100%)}
.ctl-star{position:relative;width:calc(var(--h) * 2.5);height:calc(var(--h) * 2.5);margin-bottom:calc(var(--h) * -.12)}
.ctl-star img{position:relative;display:block;width:100%;height:100%;max-width:none;object-fit:contain;filter:brightness(.4) saturate(.35);transition:filter .7s var(--ctl-out),transform .9s var(--ctl-out)}
.ctl-star::before{content:"";position:absolute;left:50%;top:50%;width:420%;height:420%;margin:-210% 0 0 -210%;border-radius:50%;opacity:0;transform:scale(.5);
background:radial-gradient(closest-side,rgb(255 220 150 / .55),rgb(255 190 100 / .16) 42%,transparent 70%);transition:opacity .8s var(--ctl-out),transform 1.1s var(--ctl-out)}
.ctl-root[data-done="1"] .ctl-star img{filter:brightness(1.12) saturate(1.05) drop-shadow(0 0 calc(var(--h) * .5) rgb(255 214 140 / .8));transform:scale(1.08) rotate(-6deg)}
.ctl-root[data-done="1"] .ctl-star::before{opacity:1;transform:none;animation:ctl-pulse 3.6s ease-in-out 1s infinite}
@keyframes ctl-pulse{0%,100%{opacity:.7;transform:scale(.95)}50%{opacity:1;transform:scale(1.05)}}
.ctl-spark{position:absolute;left:50%;top:50%;width:calc(var(--h) * .5);height:calc(var(--h) * .5);margin:calc(var(--h) * -.25);opacity:0;pointer-events:none;
background:radial-gradient(closest-side,rgb(255 255 255),rgb(255 222 150 / .7) 40%,transparent 100%);border-radius:50%}
.ctl-root[data-done="1"] .ctl-spark{animation:ctl-spark 1.15s var(--ctl-out) both;animation-delay:var(--kd)}
@keyframes ctl-spark{0%{opacity:0;transform:translate(0,0) scale(.4)}18%{opacity:1}100%{opacity:0;transform:translate(var(--kx),var(--ky)) scale(1.5)}}
.ctl-root[data-done="1"] .ctl-row .ctl-lit{animation:ctl-wave .9s ease-out both;animation-delay:var(--wd)}
@keyframes ctl-wave{0%{filter:brightness(1)}35%{filter:brightness(1.5)}100%{filter:brightness(1)}}
.ctl-label{display:flex;flex-direction:column;align-items:center;margin-top:calc(var(--h) * 1.3);text-align:center}
.ctl-percent{font-size:calc(var(--h) * 2.5);line-height:1;letter-spacing:-.02em;font-variant-numeric:tabular-nums}
.ctl-percent small{font-size:.5em;margin-left:.08em;opacity:.7}
.ctl-message{position:relative;height:1.5em;margin-top:.55em;font-size:max(11px,calc(var(--h) * .62));letter-spacing:.04em;color:oklch(0.92 0.02 160 / .72);white-space:nowrap}
.ctl-message span{display:block;animation:ctl-msg .5s var(--ctl-out) both}
@keyframes ctl-msg{from{opacity:0;transform:translateY(.5em)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.ctl-root *,.ctl-root *::before{animation:none !important;transition:none !important}}
`;

const SPARKS = [
  [-2.6, -1.4],
  [2.7, -1.2],
  [-1.5, -2.7],
  [1.6, -2.6],
  [-3.1, 0.5],
  [3.2, 0.6],
  [0, -3.3],
  [-1.9, 1.9],
  [2, 1.8],
];

const SNOW_STYLE = `
.cts-layer{position:absolute;inset:0;overflow:hidden;pointer-events:none;opacity:0;transition:opacity .9s ease}
.cts-layer[data-on="1"]{opacity:1}
.cts-lane{position:absolute;top:0;left:var(--x);width:0;height:100%;animation:cts-fall var(--t) linear var(--d) infinite backwards}
@keyframes cts-fall{from{transform:translate3d(0,calc(-2% - 24px),0)}to{transform:translate3d(var(--w),calc(100% + 24px),0)}}
.cts-flake{position:absolute;top:0;left:0;width:var(--s);height:var(--s);margin:calc(var(--s) * -.5);border-radius:50%;opacity:var(--o);animation:cts-sway var(--k) ease-in-out var(--d) infinite alternate;
background:radial-gradient(closest-side,rgb(255 255 255),rgb(255 255 255 / .86) 42%,rgb(255 255 255 / 0) 100%)}
.cts-flake[data-near="1"]{background:radial-gradient(closest-side,rgb(255 255 255 / .9),rgb(255 255 255 / .42) 55%,rgb(255 255 255 / 0) 100%)}
@keyframes cts-sway{from{transform:translateX(calc(var(--a) * -1))}to{transform:translateX(var(--a))}}
@media (prefers-reduced-motion:reduce){.cts-layer{display:none}}
`;

function seeded(n: number) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

export function ChristmasSnowfall({ active = true, count = 72, className, ...rest }: ChristmasSnowfallProps) {
  const [mounted, setMounted] = React.useState(active);

  React.useEffect(() => {
    if (active) {
      setMounted(true);
      return;
    }
    const timer = window.setTimeout(() => setMounted(false), 1000);
    return () => window.clearTimeout(timer);
  }, [active]);

  const flakes = React.useMemo(
    () =>
      Array.from({ length: Math.max(0, Math.round(count)) }, (_, i) => {
        const pick = (k: number) => seeded(i * 7.31 + k * 13.7 + 1);
        const depth = i % 10 >= 8 ? 2 : i % 10 >= 5 ? 1 : 0;
        const size = depth === 2 ? 11 + pick(1) * 9 : depth === 1 ? 5 + pick(1) * 3 : 2.6 + pick(1) * 2;
        const time = depth === 2 ? 3.4 + pick(2) * 1.4 : depth === 1 ? 4.8 + pick(2) * 2 : 6.5 + pick(2) * 3;
        const opacity = depth === 2 ? 0.3 + pick(4) * 0.2 : depth === 1 ? 0.7 + pick(4) * 0.25 : 0.5 + pick(4) * 0.35;
        return {
          near: depth === 2,
          vars: {
            "--x": `${(((i * 0.6180339887 + 0.13) % 1) * 104 - 2).toFixed(2)}%`,
            "--s": `${size.toFixed(1)}px`,
            "--o": opacity.toFixed(2),
            "--t": `${time.toFixed(2)}s`,
            "--d": `${(pick(5) * 2.6).toFixed(2)}s`,
            "--w": `${Math.round((pick(6) - 0.35) * 90)}px`,
            "--a": `${(4 + pick(7) * (depth === 2 ? 22 : 12)).toFixed(1)}px`,
            "--k": `${(2.2 + pick(8) * 2.6).toFixed(2)}s`,
          } as React.CSSProperties,
        };
      }),
    [count],
  );

  if (!mounted) return null;

  return (
    <div aria-hidden="true" className={["cts-layer", className].filter(Boolean).join(" ")} data-on={active ? "1" : "0"} {...rest}>
      <style>{SNOW_STYLE}</style>
      {flakes.map((flake, i) => (
        <span key={i} className="cts-lane" style={flake.vars}>
          <span className="cts-flake" data-near={flake.near ? "1" : "0"} />
        </span>
      ))}
    </div>
  );
}

export function ChristmasTreeLoader({
  value,
  size = "full",
  tube,
  tubeLit,
  capRatio = 0.5,
  star,
  rows = 8,
  messages = DEFAULT_MESSAGES,
  showLabel = true,
  tone = "mixed",
  snow = true,
  onComplete,
  className,
  style,
  ref,
  ...rest
}: ChristmasTreeLoaderProps) {
  const rootRef = React.useRef(null as HTMLDivElement | null);
  const rowRefs = React.useRef([] as (HTMLDivElement | null)[]);
  const percentRef = React.useRef(null as HTMLSpanElement | null);
  const shown = React.useRef(0);
  const goal = React.useRef(0);
  const raf = React.useRef(0);
  const clock = React.useRef(0);
  const completeRef = React.useRef(onComplete);
  const firedRef = React.useRef(false);
  const [unit, setUnit] = React.useState(size === "compact" ? 5 : 22);
  const [stage, setStage] = React.useState(0);
  const [done, setDone] = React.useState(false);
  const indeterminate = value === undefined;
  completeRef.current = onComplete;

  const setRefs = React.useCallback(
    (node: HTMLDivElement | null) => {
      rootRef.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    },
    [ref],
  );

  const plan = React.useMemo(() => {
    const count = Math.max(3, rows);
    const widths: number[] = [1.9];
    for (let i = 0; i < count; i += 1) widths.push(9.57 - (i * (9.57 - 2.5)) / (count - 1));
    const total = widths.reduce((sum, w) => sum + w, 0);
    let acc = 0;
    const spans = widths.map((w) => {
      const from = acc / total;
      acc += w;
      return { w, from, to: acc / total };
    });
    return spans;
  }, [rows]);

  const sorted = React.useMemo(() => messages.slice().sort((a, b) => a.at - b.at), [messages]);

  React.useLayoutEffect(() => {
    if (size === "compact") {
      setUnit(5);
      return;
    }
    const node = rootRef.current;
    if (!node) return;
    const measure = () => {
      const count = plan.length;
      const tall = 2.5 + count * 1.4 + (showLabel ? 6.4 : 0.4);
      const next = Math.max(8, Math.min(node.clientWidth / 10.6, node.clientHeight / tall, 44));
      setUnit(Number(next.toFixed(2)));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [size, plan, showLabel]);

  const paint = React.useCallback(
    (progress: number) => {
      plan.forEach((span, index) => {
        const node = rowRefs.current[index];
        if (!node) return;
        const fill = Math.max(0, Math.min(1, (progress - span.from) / (span.to - span.from)));
        node.style.setProperty("--f", fill.toFixed(4));
        node.style.setProperty("--e", fill > 0.015 && fill < 0.985 ? "1" : "0");
      });
      if (percentRef.current) percentRef.current.textContent = String(Math.round(progress * 100));
    },
    [plan],
  );

  const settle = React.useCallback(
    (progress: number) => {
      const percent = progress * 100;
      let index = 0;
      sorted.forEach((item, i) => {
        if (percent + 0.01 >= item.at) index = i;
      });
      setStage(index);
      const finished = progress >= 0.999;
      setDone(finished);
      if (finished && !firedRef.current) {
        firedRef.current = true;
        if (completeRef.current) completeRef.current();
      }
      if (!finished) firedRef.current = false;
    },
    [sorted],
  );

  React.useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    cancelAnimationFrame(raf.current);
    if (indeterminate) {
      if (reduced) {
        paint(0.6);
        return;
      }
      const started = performance.now();
      const loop = (now: number) => {
        const t = ((now - started) / 1000) % 3.4;
        const progress = t < 2.4 ? 1 - Math.pow(1 - t / 2.4, 2.2) : Math.max(0, 1 - (t - 2.4) / 0.9);
        paint(progress);
        raf.current = requestAnimationFrame(loop);
      };
      raf.current = requestAnimationFrame(loop);
      return () => cancelAnimationFrame(raf.current);
    }
    goal.current = Math.max(0, Math.min(1, (value ?? 0) / 100));
    if (reduced || goal.current < shown.current) {
      shown.current = goal.current;
      paint(shown.current);
      settle(shown.current);
      return;
    }
    clock.current = performance.now();
    const step = (now: number) => {
      const dt = Math.min(0.05, (now - clock.current) / 1000);
      clock.current = now;
      const gap = goal.current - shown.current;
      shown.current = Math.abs(gap) < 0.0015 ? goal.current : shown.current + gap * (1 - Math.exp(-dt * 9));
      paint(shown.current);
      settle(shown.current);
      if (shown.current !== goal.current) raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf.current);
  }, [value, indeterminate, paint, settle]);

  const message = sorted[stage];
  const rounded = Math.round(Math.max(0, Math.min(100, value ?? 0)));
  const ordered = plan.map((span, index) => ({ span, index })).reverse();

  return (
    <div
      ref={setRefs}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={indeterminate ? undefined : rounded}
      aria-valuetext={indeterminate ? "Loading" : `${rounded}%${message ? `, ${message.text}` : ""}`}
      className={["ctl-root", className].filter(Boolean).join(" ")}
      data-done={done ? "1" : "0"}
      data-size={size}
      style={{ "--h": `${unit}px`, "--cap": capRatio, ...(size === "full" ? { width: "100%", height: "100%" } : {}), ...style } as React.CSSProperties}
      {...rest}
    >
      <style>{STYLE}</style>
      <div className="ctl-tree">
        {star ? (
          <div className="ctl-star" aria-hidden="true">
            <img src={star} alt="" draggable={false} />
            {SPARKS.map((spark, i) => (
              <i
                key={i}
                className="ctl-spark"
                style={{ "--kx": `calc(var(--h) * ${spark[0]})`, "--ky": `calc(var(--h) * ${spark[1]})`, "--kd": `${(0.55 + i * 0.06).toFixed(2)}s` } as React.CSSProperties}
              />
            ))}
          </div>
        ) : null}
        {ordered.map(({ span, index }) => {
          const ruby = tone === "ruby" || (tone === "mixed" && index % 2 === 1);
          const lit = { borderImageSource: `url(${tubeLit})`, borderImageSlice: `0 ${Math.round(capRatio * 150)} fill` };
          return (
          <div
            key={index}
            ref={(node) => {
              rowRefs.current[index] = node;
            }}
            className="ctl-row"
            data-tone={ruby ? "ruby" : "gold"}
            aria-hidden="true"
            style={{ "--w": span.w.toFixed(3), "--sd": `${(-index * 0.37).toFixed(2)}s`, "--wd": `${(index * 0.07).toFixed(2)}s` } as React.CSSProperties}
          >
            <span className="ctl-glow" />
            <span className="ctl-skin" style={{ borderImageSource: `url(${tube})`, borderImageSlice: `0 ${Math.round(capRatio * 150)} fill` }} />
            <span className="ctl-lit">
              <span className="ctl-skin" style={lit} />
              {ruby ? (
                <span className="ctl-ruby">
                  <span className="ctl-skin" style={lit} />
                </span>
              ) : null}
              <span className="ctl-glass">
                <span className="ctl-shine" />
              </span>
            </span>
            <span className="ctl-edge" style={{ left: "calc((1 - var(--f,0)) * 50%)" }} />
            <span className="ctl-edge" style={{ left: "calc(100% - (1 - var(--f,0)) * 50%)" }} />
          </div>
          );
        })}
      </div>
      {showLabel && size === "full" ? (
        <div className="ctl-label">
          {indeterminate ? null : (
            <div className="ctl-percent" data-ctl-serif="">
              <span ref={percentRef}>0</span>
              <small>%</small>
            </div>
          )}
          <div className="ctl-message" aria-live="polite">
            {message ? <span key={stage}>{message.text}</span> : null}
          </div>
        </div>
      ) : null}
      {snow && size === "full" ? <ChristmasSnowfall active={done} /> : null}
    </div>
  );
}

export default ChristmasTreeLoader;
