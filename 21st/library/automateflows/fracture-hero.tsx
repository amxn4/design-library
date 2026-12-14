"use client";

/**
 * Fracture Hero
 * A hero whose backdrop is one poster cut into tiles. The tiles fly in from
 * scattered 3D space and lock together in a centre-out ripple, then scroll
 * drives them back apart and off screen.
 *
 * MIT License. Troy Lorents / AutomateFlows.
 * No dependencies beyond React. Colours follow the host theme tokens.
 */

import * as React from "react";

export interface FractureNavItem {
  label: string;
  href: string;
}

export interface FractureAction {
  label: string;
  href: string;
}

export interface FractureHeroProps {
  /** Brand name shown top left. */
  brand?: string;
  /** Where the brand links to. */
  brandHref?: string;
  /** Header links. Hidden on narrow screens. */
  nav?: FractureNavItem[];
  /** Small line above the title. */
  eyebrow?: string;
  /** Main heading. */
  title?: string;
  /** Supporting line under the title. */
  subtitle?: string;
  /** Main call to action. */
  primaryAction?: FractureAction;
  /** Second, quieter call to action. */
  secondaryAction?: FractureAction;
  /** Optional poster image. Without it the poster is drawn from the accent colour. */
  image?: string;
  /** Any CSS colour. Tints the poster and the arc. */
  accent?: string;
  /** Tile rows (2 to 10). */
  rows?: number;
  /** Tile columns (2 to 10). */
  cols?: number;
  /** How far the tiles start from home. 1 is the default look. */
  spread?: number;
  /** Seconds between ripple rings as the tiles land. */
  rippleDelay?: number;
  /** Seconds each tile takes to land. */
  tileDuration?: number;
  /** Height of the scroll track in viewport heights. 100 turns the scroll scatter off. */
  scrollLength?: number;
  /** Label for the replay button. Empty string hides it. */
  replayLabel?: string;
  /** Hint shown at the bottom. Empty string hides it. */
  scrollHint?: string;
  /** Font for the heading and body. Defaults to the page font. */
  fontFamily?: string;
  className?: string;
}

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const rand = (seed: number) => {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};
const span = (seed: number, amount: number) => (rand(seed) * 2 - 1) * amount;

/** cubic-bezier(0.42, 0, 0.3, 1): quick start, long glide into place. */
function easeLand(t: number) {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  const x1 = 0.42, y1 = 0, x2 = 0.3, y2 = 1;
  let u = t;
  for (let i = 0; i < 6; i++) {
    const x = 3 * (1 - u) * (1 - u) * u * x1 + 3 * (1 - u) * u * u * x2 + u * u * u - t;
    const dx = 3 * (1 - u) * (1 - u) * x1 + 6 * (1 - u) * u * (x2 - x1) + 3 * u * u * (1 - x2);
    if (Math.abs(dx) < 1e-5) break;
    u = clamp(u - x / dx);
  }
  return 3 * (1 - u) * (1 - u) * u * y1 + 3 * (1 - u) * u * u * y2 + u * u * u;
}

interface Tile {
  r: number;
  c: number;
  ring: number;
  sx: number; sy: number; sz: number;
  srx: number; sry: number; srz: number;
  ex: number; ey: number; ez: number;
  erx: number; ery: number; erz: number;
}

function buildTiles(rows: number, cols: number): Tile[] {
  const tiles: Tile[] = [];
  const mr = (rows - 1) / 2;
  const mc = (cols - 1) / 2;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const s = r * 31 + c * 17 + 1;
      const dy = r - mr;
      const dx = c - mc;
      const centre = Math.abs(dx) < 0.01 && Math.abs(dy) < 0.01;
      const angle = (centre ? rand(s + 9) * Math.PI * 2 : Math.atan2(dy, dx)) + span(s + 10, 0.8);
      const dist = 0.72 + rand(s + 11) * 0.3;
      tiles.push({
        r, c,
        ring: Math.abs(dy) + Math.abs(dx),
        sx: span(s + 1, 0.36), sy: span(s + 2, 0.36), sz: -210 + rand(s + 3) * 700,
        srx: span(s + 4, 180), sry: span(s + 5, 180), srz: span(s + 6, 180),
        ex: Math.cos(angle) * dist, ey: Math.sin(angle) * dist, ez: 80 + rand(s + 12) * 260,
        erx: span(s + 13, 150), ery: span(s + 14, 150), erz: span(s + 15, 150),
      });
    }
  }
  return tiles;
}

const CSS = `
.fxh{--fxh-bg:var(--color-background,#0a0a0a);--fxh-fg:var(--color-foreground,#fafafa);--fxh-muted:var(--color-muted-foreground,#a1a1a1);--fxh-pri:var(--color-primary,#e5e5e5);--fxh-pri-fg:var(--color-primary-foreground,#171717);position:relative;width:100%;color:var(--fxh-fg);font-family:var(--fxh-font,inherit)}
.fxh *{box-sizing:border-box}
.fxh-stage{position:sticky;top:0;height:100vh;height:100svh;width:100%;overflow:hidden;background:var(--fxh-bg);perspective:1100px;perspective-origin:50% 50%}
.fxh-grid{position:absolute;inset:0;transform-style:preserve-3d;will-change:transform}
.fxh-tile{position:absolute;overflow:hidden;opacity:0;will-change:transform,opacity;background:var(--fxh-bg);backface-visibility:visible}
.fxh-art{position:absolute;background-color:var(--fxh-bg);background-repeat:no-repeat;background-position:center;background-size:cover}
.fxh-seam{position:absolute;inset:0;box-shadow:inset 0 0 0 .5px color-mix(in srgb,var(--fxh-fg) 9%,transparent);pointer-events:none}
.fxh-shade{position:absolute;inset:0;background:#000;opacity:0;pointer-events:none}
.fxh-ui{position:absolute;inset:0;display:flex;flex-direction:column;z-index:2;pointer-events:none;will-change:transform,opacity}
.fxh-ui a,.fxh-ui button{pointer-events:auto}
.fxh-head{display:flex;align-items:center;justify-content:space-between;gap:24px;padding:22px clamp(18px,4vw,48px)}
.fxh-brand{font-weight:700;letter-spacing:.14em;font-size:13px;text-transform:uppercase;color:inherit;text-decoration:none}
.fxh-nav{display:flex;gap:clamp(16px,2.4vw,32px);list-style:none;margin:0;padding:0}
.fxh-nav a{color:var(--fxh-muted);text-decoration:none;font-size:14px;transition:color .2s}
.fxh-nav a:hover{color:var(--fxh-fg)}
.fxh-body{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 clamp(18px,5vw,64px);gap:20px}
.fxh-eyebrow{margin:0;font-size:12px;letter-spacing:.34em;text-transform:uppercase;color:var(--fxh-muted)}
.fxh-title{margin:0;font-size:clamp(40px,8.2vw,124px);line-height:.94;letter-spacing:-.035em;font-weight:700;max-width:14ch;text-wrap:balance}
.fxh-sub{margin:0;max-width:52ch;font-size:clamp(15px,1.35vw,19px);line-height:1.5;color:var(--fxh-muted);text-wrap:pretty}
.fxh-actions{display:flex;flex-wrap:wrap;gap:12px;justify-content:center;margin-top:8px}
.fxh-btn{display:inline-flex;align-items:center;justify-content:center;min-height:46px;padding:0 22px;border-radius:999px;font-size:15px;font-weight:600;text-decoration:none;border:1px solid transparent;transition:transform .2s,background-color .2s,border-color .2s}
.fxh-btn:hover{transform:translateY(-1px)}
.fxh-btn-pri{background:var(--fxh-pri);color:var(--fxh-pri-fg)}
.fxh-btn-sec{color:var(--fxh-fg);border-color:color-mix(in srgb,var(--fxh-fg) 24%,transparent);background:color-mix(in srgb,var(--fxh-bg) 40%,transparent);backdrop-filter:blur(6px)}
.fxh-btn-sec:hover{border-color:color-mix(in srgb,var(--fxh-fg) 55%,transparent)}
.fxh-foot{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:20px clamp(18px,4vw,48px);font-size:12px;letter-spacing:.2em;text-transform:uppercase;color:var(--fxh-muted)}
.fxh-replay{font:inherit;letter-spacing:inherit;text-transform:inherit;color:var(--fxh-muted);background:none;border:1px solid color-mix(in srgb,var(--fxh-fg) 20%,transparent);border-radius:999px;min-height:36px;padding:0 14px;cursor:pointer;transition:color .2s,border-color .2s}
.fxh-replay:hover{color:var(--fxh-fg);border-color:color-mix(in srgb,var(--fxh-fg) 50%,transparent)}
.fxh a:focus-visible,.fxh button:focus-visible{outline:2px solid var(--fxh-accent);outline-offset:3px}
@media (max-width:760px){.fxh-nav{display:none}.fxh-foot{font-size:11px;letter-spacing:.16em}.fxh-actions{width:100%}.fxh-btn{flex:1 1 140px}}
`;

export function FractureHero({
  brand = "AUTOMATEFLOWS",
  brandHref = "#",
  nav = [],
  eyebrow = "Introducing",
  title = "From chaos to form",
  subtitle,
  primaryAction,
  secondaryAction,
  image,
  accent = "var(--color-primary, #3b6cff)",
  rows = 5,
  cols = 5,
  spread = 1,
  rippleDelay = 0.13,
  tileDuration = 1.15,
  scrollLength = 220,
  replayLabel = "Replay",
  scrollHint = "Scroll to scatter",
  fontFamily,
  className,
}: FractureHeroProps) {
  const R = Math.round(clamp(rows, 2, 10));
  const C = Math.round(clamp(cols, 2, 10));
  const tiles = React.useMemo(() => buildTiles(R, C), [R, C]);

  const rootRef = React.useRef<HTMLElement>(null);
  const stageRef = React.useRef<HTMLDivElement>(null);
  const gridRef = React.useRef<HTMLDivElement>(null);
  const uiRef = React.useRef<HTMLDivElement>(null);
  const tileRefs = React.useRef<(HTMLDivElement | null)[]>([]);
  const shadeRefs = React.useRef<(HTMLDivElement | null)[]>([]);
  const [run, setRun] = React.useState(0);
  const [reduced, setReduced] = React.useState(false);

  const live = React.useRef({ spread, rippleDelay, tileDuration });
  live.current = { spread, rippleDelay, tileDuration };

  React.useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  const scatterOn = !reduced && scrollLength > 100;

  React.useEffect(() => {
    const root = rootRef.current;
    const stage = stageRef.current;
    const grid = gridRef.current;
    const ui = uiRef.current;
    if (!root || !stage || !grid || !ui) return;

    let raf = 0;
    let visible = true;
    let smooth = -1;
    const start = performance.now();
    const maxRing = tiles.reduce((m, t) => Math.max(m, t.ring), 0);

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(frame);
    });
    io.observe(root);

    function frame(now: number) {
      raf = 0;
      const { spread: sp, rippleDelay: rd, tileDuration: td } = live.current;
      const dur = Math.max(0.2, td);
      const t = (now - start) / 1000;
      const W = stage!.clientWidth;
      const H = stage!.clientHeight;

      const rect = root!.getBoundingClientRect();
      const travel = rect.height - H;
      const target = scatterOn && travel > 1 ? clamp(-rect.top / travel) : 0;
      smooth = smooth < 0 ? target : smooth + (target - smooth) * 0.14;
      if (Math.abs(target - smooth) < 0.0004) smooth = target;
      const p = smooth;

      const far = Math.hypot(W, H);
      for (let i = 0; i < tiles.length; i++) {
        const el = tileRefs.current[i];
        if (!el) continue;
        const tile = tiles[i];
        const delay = tile.ring * rd;
        const lin = reduced ? 1 : clamp((t - delay) / dur);
        const tin = easeLand(lin);
        const rest = 1 - tin;

        // Small damped rock as the tile clicks into its slot.
        const since = t - delay - dur * 0.82;
        const rock = reduced || since < 0 ? 0 : 2.5 * Math.exp(-since * 5.5) * Math.sin(since * 17);

        // Scroll scatter: centre leaves first, accelerating outward.
        const lead = maxRing ? (tile.ring / maxRing) * 0.2 : 0;
        const eLin = clamp((p - 0.14 - lead) / 0.5);
        const e = eLin * eLin * eLin;

        const x = tile.sx * W * sp * rest + tile.ex * far * e;
        const y = tile.sy * H * sp * rest + tile.ey * far * e;
        const z = tile.sz * sp * rest + tile.ez * e;
        const rx = tile.srx * rest + tile.erx * e + rock;
        const ry = tile.sry * rest + tile.ery * e;
        const rz = tile.srz * rest + tile.erz * e;

        el.style.opacity = String(Math.min(1, lin * 2.5));
        el.style.transform =
          `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,${z.toFixed(1)}px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg)`;

        const shade = shadeRefs.current[i];
        if (shade) {
          const tilt = Math.abs(Math.sin((rx * Math.PI) / 180)) + Math.abs(Math.sin((ry * Math.PI) / 180));
          shade.style.opacity = (Math.min(1, tilt) * 0.42).toFixed(3);
        }
      }

      grid!.style.transform = `scale(${(1 + 0.03 * clamp(p / 0.14)).toFixed(4)})`;

      const landed = maxRing * rd + dur;
      const cIn = reduced ? 1 : clamp((t - landed * 0.62) / 0.7);
      const cOut = clamp(p / 0.13);
      const show = cIn * cIn * (3 - 2 * cIn);
      ui!.style.opacity = (show * (1 - cOut)).toFixed(3);
      ui!.style.transform = `translate3d(0,${((1 - show) * 18 - cOut * 44).toFixed(1)}px,0)`;
      ui!.style.visibility = cOut >= 1 ? "hidden" : "visible";

      const settling = t < landed + 1.6 || Math.abs(target - smooth) > 0;
      if (visible && settling) raf = requestAnimationFrame(frame);
    }

    const kick = () => {
      if (!raf && visible) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", kick);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("scroll", kick);
      window.removeEventListener("resize", kick);
    };
  }, [tiles, run, reduced, scatterOn]);

  const poster = [
    `radial-gradient(125% 150% at 62% 168%, color-mix(in oklab, var(--fxh-accent) 26%, transparent) 0%, color-mix(in oklab, var(--fxh-accent) 12%, transparent) 55%, color-mix(in oklab, var(--fxh-accent) 34%, transparent) 63.4%, color-mix(in oklab, var(--fxh-accent) 62%, var(--fxh-fg)) 64.5%, color-mix(in oklab, var(--fxh-accent) 30%, transparent) 65.6%, color-mix(in oklab, var(--fxh-accent) 10%, transparent) 72%, transparent 88%)`,
    `radial-gradient(70% 70% at 12% 0%, color-mix(in oklab, var(--fxh-fg) 9%, transparent), transparent 70%)`,
    image
      ? `linear-gradient(color-mix(in srgb, var(--fxh-bg) 62%, transparent), color-mix(in srgb, var(--fxh-bg) 62%, transparent))`
      : `linear-gradient(165deg, color-mix(in oklab, var(--fxh-accent) 20%, var(--fxh-bg)), color-mix(in oklab, var(--fxh-accent) 5%, var(--fxh-bg)) 70%)`,
    ...(image ? [`url("${image}")`] : []),
  ].join(",");

  const style = {
    "--fxh-accent": accent,
    ...(fontFamily ? { "--fxh-font": fontFamily } : {}),
    height: scatterOn ? `${Math.max(100, scrollLength)}vh` : undefined,
  } as React.CSSProperties;

  return (
    <section ref={rootRef} className={`fxh${className ? ` ${className}` : ""}`} style={style}>
      <style>{CSS}</style>
      <div ref={stageRef} className="fxh-stage">
        <div ref={gridRef} className="fxh-grid" aria-hidden="true">
          {tiles.map((tile, i) => (
            <div
              key={`${R}x${C}-${i}`}
              ref={(el) => { tileRefs.current[i] = el; }}
              className="fxh-tile"
              style={{
                left: `${(tile.c / C) * 100}%`,
                top: `${(tile.r / R) * 100}%`,
                width: `calc(${100 / C}% + .6px)`,
                height: `calc(${100 / R}% + .6px)`,
              }}
            >
              <div
                className="fxh-art"
                style={{
                  width: `${C * 100}%`,
                  height: `${R * 100}%`,
                  left: `${-tile.c * 100}%`,
                  top: `${-tile.r * 100}%`,
                  backgroundImage: poster,
                }}
              />
              <div className="fxh-seam" />
              <div ref={(el) => { shadeRefs.current[i] = el; }} className="fxh-shade" />
            </div>
          ))}
        </div>

        <div ref={uiRef} className="fxh-ui" style={{ opacity: 0 }}>
          <header className="fxh-head">
            <a className="fxh-brand" href={brandHref}>{brand}</a>
            {nav.length > 0 && (
              <nav aria-label="Primary">
                <ul className="fxh-nav">
                  {nav.map((item) => (
                    <li key={item.label}><a href={item.href}>{item.label}</a></li>
                  ))}
                </ul>
              </nav>
            )}
          </header>

          <div className="fxh-body">
            {eyebrow && <p className="fxh-eyebrow">{eyebrow}</p>}
            <h1 className="fxh-title">{title}</h1>
            {subtitle && <p className="fxh-sub">{subtitle}</p>}
            {(primaryAction || secondaryAction) && (
              <div className="fxh-actions">
                {primaryAction && <a className="fxh-btn fxh-btn-pri" href={primaryAction.href}>{primaryAction.label}</a>}
                {secondaryAction && <a className="fxh-btn fxh-btn-sec" href={secondaryAction.href}>{secondaryAction.label}</a>}
              </div>
            )}
          </div>

          <div className="fxh-foot">
            <span>{scatterOn ? scrollHint : ""}</span>
            {replayLabel && !reduced && (
              <button type="button" className="fxh-replay" onClick={() => setRun((n) => n + 1)}>
                {replayLabel}
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

export default FractureHero;
