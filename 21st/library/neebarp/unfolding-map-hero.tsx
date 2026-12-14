"use client";
import * as React from "react";

/**
 * UnfoldingMapHero: a photo folded like a paper map.
 *
 * On load the folded map swings half open. Scroll and it unfolds panel by panel
 * while growing until it fills the screen; then a route draws itself across it,
 * its stops appear, and a legend card slides in. Clicking the folded map (or
 * pressing Enter on it) scrolls straight to the unfolded state.
 *
 * The section is tall (`scrollLength` screens) with a sticky stage inside, so it
 * belongs at the top of a page with content after it.
 *
 * Route points are percentages of the photo itself (x, y in 0..100), so they stay on
 * the same spot however the photo is cropped on a wide or a narrow screen.
 * Colours come from the Tailwind v4 theme variables (--color-background,
 * --color-card, --color-foreground, --color-muted-foreground, --color-border,
 * --color-primary). Reduced motion: no swing on load and no easing, the fold
 * follows the scroll position directly.
 */
export type MapStop = { x: number; y: number; label: string; detail?: string };

export type UnfoldingMapHeroProps = Omit<React.HTMLAttributes<HTMLElement>, "title"> & {
  src: string;
  alt: string;
  eyebrow?: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  actions?: React.ReactNode;
  /** Card shown once the map is open (trip length, price, call to action). */
  legend?: React.ReactNode;
  /** Stops along the route, in order. */
  route?: MapStop[];
  /** Printed along the bottom margin of the folded map. */
  sheetLabel?: string;
  /** Number of fold panels. Default 6. */
  panels?: number;
  /** Height of the scroll track in screens. Default 2.6. */
  scrollLength?: number;
};

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const span = (p: number, a: number, b: number) => clamp((p - a) / (b - a), 0, 1);

export default function UnfoldingMapHero({
  src,
  alt,
  eyebrow,
  title,
  description,
  actions,
  legend,
  route = [],
  sheetLabel,
  panels = 6,
  scrollLength = 2.6,
  className,
  ...rest
}: UnfoldingMapHeroProps) {
  const n = Math.max(2, Math.round(panels));
  const rootRef = React.useRef(null as HTMLElement | null);
  const stageRef = React.useRef(null as HTMLDivElement | null);
  const mapRef = React.useRef(null as HTMLDivElement | null);
  const panelRefs = React.useRef([] as (HTMLDivElement | null)[]);
  const shadeRefs = React.useRef([] as (HTMLDivElement | null)[]);
  const copyRef = React.useRef(null as HTMLDivElement | null);
  const routeRef = React.useRef(null as SVGPathElement | null);
  const stopsRef = React.useRef(null as HTMLDivElement | null);
  const legendRef = React.useRef(null as HTMLDivElement | null);
  const labelRef = React.useRef(null as HTMLSpanElement | null);
  const [natural, setNatural] = React.useState({ w: 0, h: 0 });
  const [size, setSize] = React.useState({ w: 1440, h: 900 });

  const st = React.useRef({ target: 0, p: 0, intro: 0, introTarget: 0, hover: 0, hoverTarget: 0, raf: 0, reduce: false, len: 0 });

  // Layout of the folded map inside the stage, for the current stage size.
  const layout = React.useCallback((w: number, h: number) => {
    const wide = w >= 900;
    // Phones: a small folded map under the copy. Wide: a large one beside it.
    const fw = wide ? Math.min(w * 0.58, 900) : w * 0.44;
    const fh = fw * (h / w);
    const cx0 = wide ? w * 0.69 : w * 0.5;
    const cy0 = wide ? h * 0.52 : h - fh / 2 - Math.max(28, h * 0.05);
    return { fw, fh, cx0, cy0 };
  }, []);

  // One animation step; returns true while anything is still moving.
  const render = React.useCallback((): boolean => {
    const s = st.current;
    const k = s.reduce ? 1 : 0.14;
    s.p += (s.target - s.p) * k;
    s.intro += (s.introTarget - s.intro) * (s.reduce ? 1 : 0.07);
    s.hover += (s.hoverTarget - s.hover) * (s.reduce ? 1 : 0.15);
    const moving =
      Math.abs(s.target - s.p) > 0.0005 || Math.abs(s.introTarget - s.intro) > 0.001 || Math.abs(s.hoverTarget - s.hover) > 0.001;

    const { w, h } = { w: stageRef.current?.clientWidth ?? 1440, h: stageRef.current?.clientHeight ?? 900 };
    const { fw, cx0, cy0 } = layout(w, h);
    const unfold = ease(span(s.p, 0.0, 0.62)); // 0 folded .. 1 flat
    const grow = ease(span(s.p, 0.18, 0.74)); // 0 small .. 1 full screen
    // Fold angle: closed bundle 88deg, intro opens to 48deg, hover peeks 10deg more.
    const rest = 88 - 40 * s.intro - 10 * s.hover * (1 - unfold);
    const theta = rest * (1 - unfold);
    const rad = (theta * Math.PI) / 180;
    const cos = Math.cos(rad);

    // Map element is always stage-sized; it is scaled and moved as a whole.
    const scale = fw / w + (1 - fw / w) * grow;
    const tx = (cx0 - w / 2) * (1 - grow);
    const ty = (cy0 - h / 2) * (1 - grow);
    const map = mapRef.current;
    if (map) {
      map.style.transform = `translate3d(${tx.toFixed(1)}px,${ty.toFixed(1)}px,0) scale(${scale.toFixed(4)})`;
      map.style.setProperty("--nbum-radius", `${(1 - grow) * 10 / Math.max(scale, 0.01)}px`);
    }
    const pw = w / n;
    const total = w * cos;
    const ox = (w - total) / 2;
    for (let i = 0; i < n; i++) {
      const el = panelRefs.current[i];
      if (!el) continue;
      const even = i % 2 === 0;
      const left = even ? ox + i * pw * cos : ox + (i + 1) * pw * cos - pw;
      el.style.transform = `translate3d(${left.toFixed(2)}px,0,0) rotateY(${(even ? -theta : theta).toFixed(2)}deg)`;
      const sh = shadeRefs.current[i];
      if (sh) sh.style.opacity = ((even ? 0.04 : 0.1) + Math.sin(rad) * (even ? 0.2 : 0.72)).toFixed(3);
    }
    const label = labelRef.current;
    if (label) label.style.opacity = (1 - grow).toFixed(3);

    const copy = copyRef.current;
    if (copy) {
      const out = span(s.p, 0.22, 0.5);
      copy.style.opacity = (1 - out).toFixed(3);
      copy.style.transform = `translate3d(0,${(-out * 60).toFixed(1)}px,0)`;
      copy.style.visibility = out >= 1 ? "hidden" : "visible";
    }
    const draw = span(s.p, 0.72, 0.95);
    const path = routeRef.current;
    if (path && s.len) path.style.strokeDashoffset = (s.len * (1 - draw)).toFixed(1);
    const stops = stopsRef.current;
    if (stops) {
      const kids = stops.children;
      for (let i = 0; i < kids.length; i++) {
        const at = kids.length > 1 ? i / (kids.length - 1) : 0;
        const on = draw >= at - 0.001 && draw > 0;
        const kid = kids[i] as HTMLElement;
        kid.style.opacity = on ? "1" : "0";
        kid.style.scale = on ? "1" : "0.6";
      }
    }
    const lg = legendRef.current;
    if (lg) {
      const show = span(s.p, 0.86, 1);
      lg.style.opacity = show.toFixed(3);
      lg.style.transform = `translate3d(0,${((1 - show) * 24).toFixed(1)}px,0)`;
      lg.style.pointerEvents = show > 0.6 ? "auto" : "none";
    }
    return moving;
  }, [layout, n]);

  const kick = React.useCallback(() => {
    const s = st.current;
    if (s.raf) return;
    const step = () => {
      s.raf = 0;
      if (render()) s.raf = requestAnimationFrame(step);
    };
    s.raf = requestAnimationFrame(step);
  }, [render]);

  React.useEffect(() => {
    const s = st.current;
    s.reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const path = routeRef.current;
    if (path) {
      s.len = path.getTotalLength();
      path.style.strokeDasharray = `${s.len}`;
      path.style.strokeDashoffset = `${s.len}`;
    }
    const root = rootRef.current;
    const stage = stageRef.current;
    if (!root || !stage) return;
    const onScroll = () => {
      const r = root.getBoundingClientRect();
      const track = r.height - window.innerHeight;
      s.target = clamp(-r.top / Math.max(1, track), 0, 1);
      kick();
    };
    const ro = new ResizeObserver(() => {
      setSize({ w: stage.clientWidth, h: stage.clientHeight });
      onScroll();
      kick();
    });
    ro.observe(stage);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    // Swing half open shortly after load.
    const t = window.setTimeout(() => {
      s.introTarget = 1;
      kick();
    }, s.reduce ? 0 : 160);
    return () => {
      window.clearTimeout(t);
      ro.disconnect();
      window.removeEventListener("scroll", onScroll);
      if (s.raf) cancelAnimationFrame(s.raf);
      s.raf = 0;
    };
  }, [kick]);

  // Route length changes with the stage size.
  React.useEffect(() => {
    const path = routeRef.current;
    if (!path) return;
    st.current.len = path.getTotalLength();
    path.style.strokeDasharray = `${st.current.len}`;
    kick();
  }, [size, natural, kick]);

  const unfoldNow = () => {
    const root = rootRef.current;
    if (!root) return;
    const top = root.getBoundingClientRect().top + window.scrollY;
    const end = top + root.offsetHeight - window.innerHeight;
    window.scrollTo({ top: end, behavior: st.current.reduce ? "auto" : "smooth" });
  };

  // Route points are percentages of the photo; place them where object-fit: cover puts them.
  const { w, h } = size;
  const iw = natural.w || w;
  const ih = natural.h || h;
  const fit = Math.max(w / iw, h / ih);
  const offX = (w - iw * fit) / 2;
  const offY = (h - ih * fit) / 2;
  const pts = route.map((r) => ({ ...r, px: offX + (r.x / 100) * iw * fit, py: offY + (r.y / 100) * ih * fit }));
  const d = pts.length
    ? pts
        .map((pt, i) => {
          if (i === 0) return `M${pt.px.toFixed(1)},${pt.py.toFixed(1)}`;
          const prev = pts[i - 1];
          const mx = (prev.px + pt.px) / 2;
          const my = (prev.py + pt.py) / 2 - Math.abs(pt.px - prev.px) * 0.12;
          return `Q${mx.toFixed(1)},${my.toFixed(1)} ${pt.px.toFixed(1)},${pt.py.toFixed(1)}`;
        })
        .join(" ")
    : "";

  const pw = 100 / n;

  return (
    <section
      ref={rootRef}
      className={cx("nbum relative w-full bg-background text-foreground", className)}
      style={{ height: `${scrollLength * 100}svh` }}
      {...rest}
    >
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <div ref={stageRef} className="sticky top-0 h-[100svh] min-h-[560px] w-full overflow-hidden">
        {/* Copy */}
        <div
          ref={copyRef}
          className="absolute inset-x-0 top-0 z-20 mx-auto flex h-full max-w-[1500px] flex-col justify-start gap-5 px-5 pt-12 sm:px-8 min-[900px]:justify-center min-[900px]:px-12 min-[900px]:pt-0"
        >
          <div className="flex max-w-[44rem] flex-col gap-5 min-[900px]:max-w-[40%]">
            {eyebrow ? (
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground">{eyebrow}</p>
            ) : null}
            <h1 className="text-balance text-[clamp(2.8rem,6.6vw,7rem)] font-semibold leading-[0.92] tracking-[-0.045em]">
              {title}
            </h1>
            {description ? (
              <p className="max-w-[32rem] text-pretty text-base leading-relaxed text-muted-foreground sm:text-lg">
                {description}
              </p>
            ) : null}
            {actions ? <div className="flex flex-wrap items-center gap-3 pt-1">{actions}</div> : null}
          </div>
        </div>

        {/* Map */}
        <div className="nbum-persp absolute inset-0 z-10">
          <div
            ref={mapRef}
            role="button"
            tabIndex={0}
            aria-label="Unfold the map"
            onClick={unfoldNow}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                unfoldNow();
              }
            }}
            onPointerEnter={() => {
              st.current.hoverTarget = 1;
              kick();
            }}
            onPointerLeave={() => {
              st.current.hoverTarget = 0;
              kick();
            }}
            className="nbum-map absolute inset-0 cursor-pointer outline-none focus-visible:[&_.nbum-ring]:opacity-100"
            style={{ transformOrigin: "50% 50%" }}
          >
            <div className="nbum-fold absolute inset-0">
              {Array.from({ length: n }, (_, i) => (
                <div
                  key={i}
                  ref={(el) => {
                    panelRefs.current[i] = el;
                  }}
                  className="nbum-panel absolute left-0 top-0 h-full overflow-hidden"
                  style={{ width: `${pw}%`, transformOrigin: i % 2 === 0 ? "0% 50%" : "100% 50%" }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={src}
                    alt={i === 0 ? alt : ""}
                    aria-hidden={i === 0 ? undefined : true}
                    draggable={false}
                    onLoad={
                      i === 0
                        ? (e) => setNatural({ w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight })
                        : undefined
                    }
                    className="absolute top-0 h-full max-w-none object-cover"
                    style={{ left: `${-i * 100}%`, width: `${n * 100}%` }}
                  />
                  {i === 0 && sheetLabel ? (
                    <span
                      ref={labelRef}
                      className="nbum-label absolute bottom-[3%] left-[8%] whitespace-nowrap rounded-[3px] px-1.5 py-0.5 font-mono uppercase"
                      aria-hidden
                    >
                      {sheetLabel}
                    </span>
                  ) : null}
                  {/* Horizontal crease, crease highlight and fold shading */}
                  <div className="nbum-hcrease pointer-events-none absolute inset-x-0 top-1/2 h-px" />
                  <div className={cx("nbum-crease absolute inset-0", i % 2 === 0 ? "nbum-crease-l" : "nbum-crease-r")} />
                  <div
                    ref={(el) => {
                      shadeRefs.current[i] = el;
                    }}
                    className={cx("absolute inset-0", i % 2 === 0 ? "nbum-shade-l" : "nbum-shade-r")}
                  />
                </div>
              ))}
            </div>
            <span className="nbum-ring pointer-events-none absolute -inset-2 rounded-[18px] opacity-0" aria-hidden />
          </div>
        </div>

        {/* Route, drawn after the map is open */}
        {pts.length ? (
          <>
            <svg className="pointer-events-none absolute inset-0 z-20 h-full w-full" aria-hidden>
              <path ref={routeRef} d={d} className="nbum-route" fill="none" />
            </svg>
            <div ref={stopsRef} className="absolute inset-0 z-20" aria-hidden>
              {pts.map((pt, i) => (
                <div
                  key={pt.label + i}
                  className={cx("nbum-stop absolute flex items-center gap-2", pt.px > w * 0.62 && "flex-row-reverse")}
                  style={{
                    left: pt.px,
                    top: pt.py,
                    opacity: 0,
                    // The 24px dot sits exactly on the point, whichever side the label is on.
                    translate: pt.px > w * 0.62 ? "calc(-100% + 12px) -50%" : "-12px -50%",
                    transformOrigin: pt.px > w * 0.62 ? "calc(100% - 12px) 50%" : "12px 50%",
                    scale: "0.6",
                  }}
                >
                  <span className="nbum-dot grid size-6 place-items-center rounded-full font-mono text-[10px] font-semibold">
                    {i + 1}
                  </span>
                  <span className="nbum-tag whitespace-nowrap rounded-md px-2 py-1 text-xs font-medium leading-tight">
                    {pt.label}
                    {pt.detail ? <span className="block font-mono text-[10px] font-normal opacity-75">{pt.detail}</span> : null}
                  </span>
                </div>
              ))}
            </div>
          </>
        ) : null}

        {legend ? (
          <div
            ref={legendRef}
            className="absolute bottom-5 left-5 z-30 sm:bottom-8 sm:left-8 min-[900px]:bottom-12 min-[900px]:left-12"
            style={{ opacity: 0 }}
          >
            {legend}
          </div>
        ) : null}
      </div>
    </section>
  );
}

export { UnfoldingMapHero };

const CSS = `
.nbum{--nbum-paper:var(--color-card,#fbfaf7);--nbum-ink:var(--color-foreground,#16171a)}
.nbum-persp{perspective:1600px;perspective-origin:50% 45%}
.nbum-map{will-change:transform;--nbum-radius:10px}
.nbum-fold{transform-style:preserve-3d;perspective:1250px;perspective-origin:50% 50%;filter:drop-shadow(0 30px 40px rgb(0 0 0/.28)) drop-shadow(0 6px 10px rgb(0 0 0/.18))}
.nbum-panel{backface-visibility:hidden;will-change:transform;background:var(--nbum-paper)}
.nbum-panel:first-child{border-top-left-radius:var(--nbum-radius);border-bottom-left-radius:var(--nbum-radius)}
.nbum-panel:last-child{border-top-right-radius:var(--nbum-radius);border-bottom-right-radius:var(--nbum-radius)}
.nbum-crease-l{background:linear-gradient(90deg,rgb(255 255 255/.16),transparent 6%,transparent 94%,rgb(0 0 0/.10))}
.nbum-crease-r{background:linear-gradient(90deg,rgb(0 0 0/.10),transparent 6%,transparent 94%,rgb(255 255 255/.12))}
.nbum-shade-l{background:linear-gradient(90deg,rgb(255 255 255/.5),rgb(255 255 255/0) 70%);mix-blend-mode:soft-light}
.nbum-shade-r{background:linear-gradient(90deg,rgb(0 0 0/0),rgb(0 0 0/.85));}
.nbum-hcrease{background:linear-gradient(180deg,rgb(0 0 0/.12),rgb(255 255 255/.18));opacity:.6}
.nbum-label{background:var(--nbum-paper);color:var(--nbum-ink);font-size:10px;letter-spacing:.24em}
.nbum-ring{box-shadow:0 0 0 3px var(--color-ring,var(--color-primary,#c8441c))}
.nbum-route{stroke:#fff;stroke-width:3.5;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 1px 2px rgb(0 0 0/.6))}
.nbum-stop{transition:opacity .35s ease,scale .45s cubic-bezier(.2,1.4,.4,1)}
.nbum-dot{background:var(--color-primary,#c8441c);color:var(--color-primary-foreground,#fff);box-shadow:0 0 0 3px #fff,0 4px 10px rgb(0 0 0/.35)}
.nbum-tag{background:var(--nbum-paper);color:var(--nbum-ink);box-shadow:0 6px 16px -6px rgb(0 0 0/.45)}
@media (prefers-reduced-motion:reduce){.nbum-stop{transition:none}}
`;
