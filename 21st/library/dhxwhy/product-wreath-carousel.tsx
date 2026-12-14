"use client";

import * as React from "react";

export type WreathItem = {
  id: string;
  image: string;
  width: number;
  height: number;
  brand?: string;
  name: string;
  price?: string;
  description?: string;
  href?: string;
  actionLabel?: string;
};

export type ProductWreathCarouselProps = Omit<React.ComponentProps<"section">, "title" | "defaultValue" | "onChange"> & {
  items: WreathItem[];
  wreath?: string;
  background?: string;
  eyebrow?: React.ReactNode;
  title?: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
  value?: string;
  defaultValue?: string;
  onValueChange?: (id: string) => void;
  onItemAction?: (item: WreathItem) => void;
  ringRadius?: number;
  holeRadius?: number;
  itemScale?: number;
  focusScale?: number;
  sway?: boolean;
  entrance?: boolean;
};

const TILT = [-6, 5, -3, 7, -5, 4, -7, 3, -4, 6, -2, 5];
const SHIFT = [0, 0.026, -0.018, 0.022, -0.012, 0.018, 0, 0.026, -0.018, 0.012, -0.008, 0.02];
const LIGHT_X = 0.36;
const LIGHT_Y = 0.93;
const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 .55 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

const STYLE = `
.pwc-root{--pwc-ease:cubic-bezier(.2,.8,.2,1);--pwc-out:cubic-bezier(.16,1,.3,1);--pwc-gold:oklch(0.84 0.095 86);--pwc-cream:oklch(0.955 0.02 86);--pwc-berry:oklch(0.46 0.16 22)}
.pwc-root [data-pwc-serif]{font-family:var(--pwc-serif,"Cormorant Garamond","Playfair Display",Georgia,"Times New Roman",serif);font-weight:500}
.pwc-root img{max-width:none;user-select:none;-webkit-user-drag:none}
.pwc-grain{position:absolute;inset:0;pointer-events:none;opacity:.05;background-image:${GRAIN}}
.pwc-ring{position:absolute;width:0;height:0;transition:opacity .5s var(--pwc-ease)}
.pwc-hit{position:absolute;border-radius:50%;touch-action:none;cursor:grab}
.pwc-root[data-busy="1"] .pwc-hit,.pwc-root[data-busy="1"] .pwc-item{cursor:grabbing}
.pwc-rise,.pwc-sway,.pwc-rot{position:absolute;left:0;top:0;width:0;height:0}
.pwc-enter .pwc-rise{animation:pwc-rise 1.5s var(--pwc-out) both}
@keyframes pwc-rise{from{opacity:0;transform:scale(.94)}40%{opacity:1}to{opacity:1;transform:scale(1)}}
.pwc-sway[data-on="1"]{animation:pwc-sway 13s ease-in-out infinite alternate}
@keyframes pwc-sway{from{transform:rotate(-.7deg)}to{transform:rotate(.7deg)}}
.pwc-ring:hover .pwc-sway,.pwc-root[data-busy="1"] .pwc-sway,.pwc-root[data-turn="1"] .pwc-sway{animation-play-state:paused}
.pwc-root[data-turn="1"] .pwc-rot,.pwc-root[data-busy="1"] .pwc-rot{will-change:transform}
.pwc-wreath,.pwc-bed,.pwc-pool,.pwc-dim,.pwc-cast{position:absolute;display:block;pointer-events:none}
.pwc-bed{border-radius:50%;background:radial-gradient(closest-side,transparent 34%,rgb(0 0 0 / .46) 50%,rgb(0 0 0 / .46) 82%,transparent 100%)}
.pwc-pool{z-index:1;border-radius:50%;background:radial-gradient(closest-side,rgb(255 230 180 / .36),rgb(255 214 150 / .13) 46%,transparent 100%)}
.pwc-cast{z-index:1;will-change:transform,opacity}
.pwc-cast img{display:block;width:100%;height:100%}
.pwc-dim{z-index:4}
.pwc-item{position:absolute;z-index:2;will-change:transform;display:block;padding:0;margin:0;border:0;background:none;border-radius:12px;cursor:pointer;outline:none;touch-action:none;-webkit-tap-highlight-color:transparent}
.pwc-item img{display:block;width:100%;height:100%;pointer-events:none;transition:scale .35s var(--pwc-ease)}
.pwc-item:hover img{scale:1.06}
.pwc-item[data-top="1"] img{animation:pwc-float 6s ease-in-out infinite}
.pwc-item[data-top="1"]:hover img{scale:1.02}
@keyframes pwc-float{0%,100%{translate:0 0}50%{translate:0 -1.4%}}
.pwc-item:focus-visible{outline:2px solid var(--pwc-gold);outline-offset:6px}
.pwc-hole,.pwc-detail,.pwc-foot,.pwc-kicker{position:absolute;color:var(--pwc-cream)}
.pwc-detail{display:grid;pointer-events:none}
.pwc-detail > *{grid-area:1 / 1;align-self:center;min-width:0}
.pwc-detail a,.pwc-detail button{pointer-events:auto}
.pwc-detail .pwc-out a,.pwc-detail .pwc-out button{pointer-events:none}
.pwc-brand{font-style:italic;color:var(--pwc-gold);letter-spacing:.01em}
.pwc-name{margin:.14em 0 0;line-height:.98;letter-spacing:-.012em;text-wrap:balance}
.pwc-word{display:inline-block;overflow:hidden;vertical-align:top;padding:.1em .05em .2em 0;margin:-.1em -.05em -.2em 0}
.pwc-word > span{display:inline-block}
.pwc-desc{line-height:1.55;color:oklch(0.955 0.02 86 / .72);text-wrap:balance}
.pwc-in .pwc-line{animation:pwc-line-in .7s var(--pwc-out) both}
.pwc-in .pwc-word > span{animation:pwc-word-up .78s var(--pwc-out) both}
.pwc-in[data-dir="-1"] .pwc-word > span{animation-name:pwc-word-down}
.pwc-out{animation:pwc-detail-out .2s var(--pwc-ease) both}
@keyframes pwc-line-in{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}
@keyframes pwc-word-up{from{transform:translateY(112%)}to{transform:none}}
@keyframes pwc-word-down{from{transform:translateY(-112%)}to{transform:none}}
@keyframes pwc-detail-out{from{opacity:1}to{opacity:0}}
.pwc-buy{display:inline-flex;align-items:center;justify-content:center;height:3.05em;padding:0 1.7em;border-radius:999px;font-weight:600;letter-spacing:.01em;text-decoration:none;white-space:nowrap;
color:oklch(0.975 0.014 86);background:linear-gradient(180deg,oklch(0.52 0.17 23),oklch(0.41 0.15 21));
box-shadow:0 1px 0 rgb(255 255 255 / .24) inset,0 16px 30px -16px oklch(0.34 0.15 21);transition:transform .25s var(--pwc-ease),filter .25s}
.pwc-buy:hover{transform:translateY(-2px);filter:brightness(1.1)}
.pwc-buy:focus-visible,.pwc-nav:focus-visible,.pwc-next:focus-visible{outline:2px solid var(--pwc-gold);outline-offset:3px}
.pwc-nav{display:grid;place-items:center;width:2.9em;height:2.9em;padding:0;border-radius:999px;border:1px solid oklch(0.84 0.095 86 / .4);background:oklch(0.2 0.04 265 / .5);color:var(--pwc-cream);cursor:pointer;
transition:background .25s,border-color .25s,transform .25s var(--pwc-ease)}
.pwc-nav:hover{background:oklch(0.84 0.095 86 / .16);border-color:oklch(0.84 0.095 86 / .8);transform:translateY(-1px)}
.pwc-next{display:inline-flex;align-items:baseline;gap:.5em;min-width:0;padding:.35em 0;border:0;background:none;color:oklch(0.955 0.02 86 / .62);font:inherit;text-align:left;cursor:pointer;transition:color .25s}
.pwc-next:hover{color:var(--pwc-cream)}
.pwc-next b{font-weight:500;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pwc-wait .pwc-hole,.pwc-wait .pwc-foot,.pwc-wait .pwc-kicker{visibility:hidden}
.pwc-enter .pwc-hole,.pwc-enter .pwc-foot,.pwc-enter .pwc-kicker{animation:pwc-line-in 1.1s var(--pwc-out) .3s both}
@media (prefers-reduced-motion:reduce){
.pwc-root *,.pwc-root *::before,.pwc-root *::after{animation:none !important;transition:none !important}
.pwc-out{display:none}
}
`;

function wrap180(value: number) {
  return ((((value + 180) % 360) + 360) % 360) - 180;
}

function clamp(value: number, low: number, high: number) {
  return Math.max(low, Math.min(high, value));
}

function layoutFor(w: number, h: number, count: number, maxW: number, maxH: number, ringRadius: number, holeRadius: number, itemScale: number, focusScale: number) {
  const empty = {
    ok: false,
    side: true,
    r: 0,
    ring: 0,
    out: 0,
    unit: 0,
    cx: 0,
    cy: 0,
    colLeft: 0,
    colTop: 0,
    colWidth: 0,
    nameSize: 0,
    foot: 0,
    holeLeft: 0,
    holeTop: 0,
    holeWidth: 0,
    holeShow: false,
    titleSize: 0,
  };
  if (w <= 0 || h <= 0 || count === 0 || maxH <= 0) return empty;
  const side = w >= 620 && w / h >= 1.05;
  const r = side ? Math.min(h * 0.66, w * 0.45) : Math.min(w * 0.8, h * 0.44);
  const ring = r * ringRadius;
  const spacing = (ring * 2 * Math.PI) / count;
  const unit = (Math.min(spacing * 0.9, r * 0.5) / maxH) * itemScale;
  const hole = r * holeRadius;
  if (side) {
    const out = r * 0.19;
    const cx = Math.min(w * 0.34 - ring, w * 0.045);
    const cy = h / 2;
    const heroHalf = (maxW * unit * focusScale) / 2;
    const colLeft = cx + ring + out + heroHalf + Math.max(20, w * 0.038);
    const colWidth = clamp(w - colLeft - Math.max(18, w * 0.05), 150, 560);
    const holeLeft = Math.max(20, w * 0.034);
    const holeWidth = cx + hole * 0.92 - holeLeft;
    return {
      ok: true,
      side,
      r,
      ring,
      out,
      unit,
      cx,
      cy,
      colLeft,
      colTop: cy,
      colWidth,
      nameSize: clamp(Math.min(colWidth * 0.118, h * 0.086), 24, 70),
      foot: Math.max(18, h * 0.07),
      holeLeft,
      holeTop: cy,
      holeWidth,
      holeShow: holeWidth >= 150,
      titleSize: clamp(holeWidth * 0.235, 24, 60),
    };
  }
  const out = r * 0.17;
  const cx = w / 2;
  const cy = Math.min(h * clamp(0.385 + (h / w - 1.4) * 0.07, 0.385, 0.44) - ring, h * 0.16);
  const heroHalf = (maxH * unit * focusScale) / 2;
  const colLeft = Math.max(18, w * 0.07);
  const holeWidth = Math.min(w - 40, hole * 1.72);
  return {
    ok: true,
    side,
    r,
    ring,
    out,
    unit,
    cx,
    cy,
    colLeft,
    colTop: cy + ring + out + heroHalf + Math.max(12, h * 0.02),
    colWidth: w - colLeft * 2,
    nameSize: clamp(Math.min(w * 0.076, h * 0.05), 22, 40),
    foot: Math.max(14, h * 0.028),
    holeLeft: (w - holeWidth) / 2,
    holeTop: Math.max(cy, 74),
    holeWidth,
    holeShow: holeWidth >= 150,
    titleSize: clamp(holeWidth * 0.15, 22, 40),
  };
}

export function ProductWreathCarousel({
  items,
  wreath,
  background,
  eyebrow,
  title,
  description,
  action,
  value,
  defaultValue,
  onValueChange,
  onItemAction,
  ringRadius = 0.72,
  holeRadius = 0.4,
  itemScale = 1,
  focusScale = 1.8,
  sway = true,
  entrance = true,
  className,
  style,
  ref,
  ...rest
}: ProductWreathCarouselProps) {
  const rootRef = React.useRef(null as HTMLElement | null);
  const wreathRot = React.useRef(null as HTMLDivElement | null);
  const wreathImg = React.useRef(null as HTMLImageElement | null);
  const itemRefs = React.useRef([] as (HTMLButtonElement | null)[]);
  const nearRefs = React.useRef([] as (HTMLDivElement | null)[]);
  const farRefs = React.useRef([] as (HTMLDivElement | null)[]);
  const lifts = React.useRef([] as { v: number; s: number }[]);
  const suppressClick = React.useRef(false);
  const reduced = React.useRef(false);
  const motion = React.useRef({ rot: 0, vel: 0, target: 0, mode: "idle" as string, raf: 0, last: 0, ready: false });
  const geo = React.useRef({ count: 0, step: 0, r: 0, ring: 0, out: 0, rest: 1, focus: 0, ux: 1, uy: 0, cast: 0 });
  const [size, setSize] = React.useState({ w: 0, h: 0 });
  const [inner, setInner] = React.useState(defaultValue ?? (items[0] ? items[0].id : ""));
  const [shown, setShown] = React.useState(!wreath);

  const currentId = value !== undefined ? value : inner;
  const count = items.length;
  const found = items.findIndex((item) => item.id === currentId);
  const index = found >= 0 ? found : 0;
  const indexRef = React.useRef(index);
  indexRef.current = index;
  const [trail, setTrail] = React.useState({ cur: index, prev: -1, dir: 1 });
  if (trail.cur !== index) {
    const hop = count > 0 ? ((((index - trail.cur) % count) + count + count / 2) % count) - count / 2 : 0;
    setTrail({ cur: index, prev: trail.cur, dir: hop < 0 ? -1 : 1 });
  }

  let maxW = 0;
  let maxH = 0;
  for (const item of items) {
    maxW = Math.max(maxW, item.width);
    maxH = Math.max(maxH, item.height);
  }
  const lay = layoutFor(size.w, size.h, count, maxW, maxH, ringRadius, holeRadius, itemScale, focusScale);
  const step = count > 0 ? 360 / count : 0;
  const grown = lay.unit * focusScale;
  const g0 = geo.current;
  g0.count = count;
  g0.step = step;
  g0.r = lay.r;
  g0.ring = lay.ring;
  g0.out = lay.out;
  g0.rest = focusScale > 0 ? 1 / focusScale : 1;
  g0.focus = lay.side ? 0 : 90;
  g0.ux = lay.side ? 1 : 0;
  g0.uy = lay.side ? 0 : 1;
  g0.cast = Math.max(3, lay.r * 0.014);
  while (lifts.current.length < count) lifts.current.push({ v: 0, s: 0 });

  const setRefs = React.useCallback(
    (node: HTMLElement | null) => {
      rootRef.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    },
    [ref],
  );

  const select = React.useCallback(
    (next: number) => {
      const total = items.length;
      if (total === 0) return;
      const item = items[((next % total) + total) % total];
      if (!item) return;
      if (value === undefined) setInner(item.id);
      if (onValueChange) onValueChange(item.id);
    },
    [items, value, onValueChange],
  );
  const selectRef = React.useRef(select);
  selectRef.current = select;

  const apply = React.useCallback(() => {
    const m = motion.current;
    const g = geo.current;
    const turn = `rotate(${m.rot.toFixed(3)}deg)`;
    if (wreathRot.current) wreathRot.current.style.transform = turn;
    for (let i = 0; i < g.count; i += 1) {
      const el = itemRefs.current[i];
      const lift = lifts.current[i];
      if (!el || !lift) continue;
      const angle = wrap180(i * g.step + m.rot);
      const e = clamp(lift.v, 0, 1.08);
      const flat = 1 - Math.min(1, e);
      const theta = ((g.focus + angle) * Math.PI) / 180;
      const reach = g.ring + (SHIFT[i % SHIFT.length] ?? 0) * g.r * flat;
      const x = reach * Math.cos(theta) + g.ux * g.out * e;
      const y = reach * Math.sin(theta) + g.uy * g.out * e;
      const spin = (angle + (TILT[i % TILT.length] ?? 0)) * flat;
      const scale = g.rest + (1 - g.rest) * e;
      const pose = `rotate(${spin.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
      el.style.transform = `translate(${x.toFixed(2)}px,${y.toFixed(2)}px) ${pose}`;
      const layer = e > 0.02 ? "6" : Math.abs(angle) < g.step * 1.5 ? "3" : "2";
      if (el.style.zIndex !== layer) el.style.zIndex = layer;
      const top = e > 0.5 ? "1" : "0";
      if (el.dataset.top !== top) el.dataset.top = top;
      const near = nearRefs.current[i];
      if (near) {
        near.style.transform = `translate(${(x + LIGHT_X * g.cast * 0.5).toFixed(2)}px,${(y + LIGHT_Y * g.cast * 0.5).toFixed(2)}px) rotate(${spin.toFixed(2)}deg) scale(${(scale * 2).toFixed(4)})`;
        near.style.opacity = (0.62 * flat).toFixed(3);
      }
      const far = farRefs.current[i];
      if (far) {
        const throwBy = g.cast * (1.15 + 3.4 * e);
        far.style.transform = `translate(${(x + LIGHT_X * throwBy).toFixed(2)}px,${(y + LIGHT_Y * throwBy).toFixed(2)}px) rotate(${spin.toFixed(2)}deg) scale(${(scale * (2 + 0.1 * e)).toFixed(4)})`;
        far.style.opacity = (0.36 + 0.2 * Math.min(1, e)).toFixed(3);
      }
    }
  }, []);

  const nearest = React.useCallback(() => {
    const g = geo.current;
    if (g.count === 0 || g.step === 0) return 0;
    const raw = Math.round(-motion.current.rot / g.step);
    return ((raw % g.count) + g.count) % g.count;
  }, []);

  const liftTarget = React.useCallback((i: number) => {
    const m = motion.current;
    const g = geo.current;
    if (i !== indexRef.current || m.mode === "drag" || Math.abs(m.vel) > 170) return 0;
    return Math.abs(wrap180(i * g.step + m.rot)) < g.step * 0.36 ? 1 : 0;
  }, []);

  const tickRef = React.useRef((_now: number) => {});
  tickRef.current = (now: number) => {
    const m = motion.current;
    const g = geo.current;
    const dt = Math.min(0.05, Math.max(0.001, (now - m.last) / 1000));
    m.last = now;
    if (m.mode === "settle") {
      const pull = Math.max(-1100, Math.min(1100, -21 * (m.rot - m.target) - 9.2 * m.vel));
      m.vel = Math.max(-300, Math.min(300, m.vel + pull * dt));
      m.rot += m.vel * dt;
      if (Math.abs(m.rot - m.target) < 0.03 && Math.abs(m.vel) < 0.6) {
        m.rot = m.target;
        m.vel = 0;
        m.mode = "idle";
      }
    } else if (m.mode === "inertia") {
      m.rot += m.vel * dt;
      m.vel *= Math.exp(-2.4 * dt);
      const near = nearest();
      if (near !== indexRef.current) selectRef.current(near);
      if (Math.abs(m.vel) < 36) {
        m.target = -near * g.step + 360 * Math.round((m.rot + near * g.step) / 360);
        m.mode = "settle";
      }
    }
    let more = m.mode === "settle" || m.mode === "inertia";
    for (let i = 0; i < g.count; i += 1) {
      const lift = lifts.current[i];
      if (!lift) continue;
      const goal = liftTarget(i);
      lift.s += ((goal ? 190 : 260) * (goal - lift.v) - (goal ? 20 : 30) * lift.s) * dt;
      lift.v += lift.s * dt;
      if (Math.abs(goal - lift.v) < 0.0015 && Math.abs(lift.s) < 0.02) {
        lift.v = goal;
        lift.s = 0;
      } else {
        more = true;
      }
    }
    apply();
    m.raf = more ? requestAnimationFrame((time) => tickRef.current(time)) : 0;
    if (!more && rootRef.current) rootRef.current.dataset.turn = "0";
  };

  const start = React.useCallback(() => {
    const m = motion.current;
    if (m.raf) return;
    if (rootRef.current) rootRef.current.dataset.turn = "1";
    m.last = performance.now();
    m.raf = requestAnimationFrame((time) => tickRef.current(time));
  }, []);

  const snapLifts = React.useCallback(() => {
    for (let i = 0; i < geo.current.count; i += 1) {
      const lift = lifts.current[i];
      if (!lift) continue;
      lift.v = liftTarget(i);
      lift.s = 0;
    }
  }, [liftTarget]);

  React.useLayoutEffect(() => {
    const node = rootRef.current;
    if (!node) return;
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const measure = () => setSize({ w: node.clientWidth, h: node.clientHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  React.useEffect(() => {
    const m = motion.current;
    return () => {
      if (m.raf) cancelAnimationFrame(m.raf);
      m.raf = 0;
    };
  }, []);

  React.useEffect(() => {
    if (!wreath) {
      setShown(true);
      return;
    }
    const img = wreathImg.current;
    if (img && img.complete) {
      setShown(true);
      return;
    }
    const timer = window.setTimeout(() => setShown(true), 1600);
    return () => window.clearTimeout(timer);
  }, [wreath, lay.ok]);

  const ready = lay.ok && shown;

  React.useLayoutEffect(() => {
    if (!ready) return;
    const m = motion.current;
    const base = -index * step;
    if (!m.ready) {
      m.ready = true;
      m.target = base;
      if (reduced.current || !entrance) {
        m.rot = base;
        snapLifts();
      } else {
        m.rot = base - 58;
        m.mode = "settle";
        start();
      }
      apply();
      return;
    }
    if (m.mode === "drag" || m.mode === "inertia") {
      apply();
      return;
    }
    m.target = base + 360 * Math.round((m.rot - base) / 360);
    if (reduced.current) {
      m.rot = m.target;
      m.vel = 0;
      m.mode = "idle";
      snapLifts();
    } else {
      if (Math.abs(m.target - m.rot) > 0.01) m.mode = "settle";
      start();
    }
    apply();
  }, [ready, index, step, lay.r, lay.ring, lay.side, entrance, apply, start, snapLifts]);

  const onRingPointerDown = (event: React.PointerEvent) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    const root = rootRef.current;
    if (!root || !ready) return;
    const rect = root.getBoundingClientRect();
    const ox = rect.left + lay.cx;
    const oy = rect.top + lay.cy;
    const angleOf = (x: number, y: number) => (Math.atan2(y - oy, x - ox) * 180) / Math.PI;
    if (Math.hypot(event.clientX - ox, event.clientY - oy) < lay.r * 0.2) return;
    const pointerId = event.pointerId;
    const startX = event.clientX;
    const startY = event.clientY;
    const m = motion.current;
    let moved = false;
    let last = 0;
    let lastTime = 0;
    let speed = 0;
    const move = (e: PointerEvent) => {
      if (e.pointerId !== pointerId) return;
      if (!moved) {
        if (Math.hypot(e.clientX - startX, e.clientY - startY) < 6) return;
        moved = true;
        m.mode = "drag";
        m.vel = 0;
        root.dataset.busy = "1";
        last = angleOf(e.clientX, e.clientY);
        lastTime = performance.now();
        if (reduced.current) snapLifts();
        else start();
        return;
      }
      const angle = angleOf(e.clientX, e.clientY);
      const delta = wrap180(angle - last);
      const now = performance.now();
      const dt = Math.max(0.008, (now - lastTime) / 1000);
      speed = speed * 0.6 + (delta / dt) * 0.4;
      last = angle;
      lastTime = now;
      m.rot += delta;
      apply();
      const near = nearest();
      if (near !== indexRef.current) selectRef.current(near);
    };
    const up = (e: PointerEvent) => {
      if (e.pointerId !== pointerId) return;
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
      if (!moved) return;
      root.dataset.busy = "0";
      suppressClick.current = true;
      window.setTimeout(() => {
        suppressClick.current = false;
      }, 90);
      const g = geo.current;
      const near = nearest();
      if (reduced.current) {
        m.rot = -near * g.step + 360 * Math.round((m.rot + near * g.step) / 360);
        m.target = m.rot;
        m.vel = 0;
        m.mode = "idle";
        if (near !== indexRef.current) selectRef.current(near);
        indexRef.current = near;
        snapLifts();
        apply();
        return;
      }
      m.vel = performance.now() - lastTime > 90 ? 0 : Math.max(-720, Math.min(720, speed));
      m.mode = "inertia";
      start();
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
  };

  const focusItem = (next: number) => {
    const total = items.length;
    if (total === 0) return;
    const el = itemRefs.current[((next % total) + total) % total];
    if (el) el.focus({ preventScroll: true });
  };

  const onRingKeyDown = (event: React.KeyboardEvent) => {
    let next = index;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") next = index + 1;
    else if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = index - 1;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = count - 1;
    else return;
    event.preventDefault();
    select(next);
    focusItem(next);
  };

  const active = items[index];
  const leaving = trail.prev >= 0 ? items[trail.prev] : undefined;
  const upNext = count > 1 ? items[(index + 1) % count] : undefined;
  const r = lay.r;
  const focusX = lay.side ? lay.ring : 0;
  const focusY = lay.side ? 0 : lay.ring;
  const pool = r * 0.56;
  const veil = r * 1.12;
  const textSize = clamp(lay.nameSize * 0.27, 13, 16.5);
  const castBlur = Math.max(2, r * 0.012 * focusScale);

  const buy = (item: WreathItem, live: boolean) => (
    <a
      className="pwc-buy"
      tabIndex={live ? undefined : -1}
      href={item.href ?? "#"}
      style={{ fontSize: clamp(lay.nameSize * 0.25, 13, 15) }}
      onClick={(event) => {
        if (!item.href) event.preventDefault();
        if (onItemAction) onItemAction(item);
      }}
    >
      {item.actionLabel ?? "Add to bag"}
    </a>
  );

  const detail = (item: WreathItem, mode: string) => {
    const words = item.name.split(" ");
    const after = 210 + words.length * 55;
    return (
      <div key={`${mode}-${item.id}`} className={mode === "in" ? "pwc-in" : "pwc-out"} data-dir={trail.dir} aria-hidden={mode === "out" ? true : undefined}>
        {item.brand ? (
          <div className="pwc-brand pwc-line" data-pwc-serif="" style={{ fontSize: clamp(lay.nameSize * 0.37, 15, 25), animationDelay: "120ms" }}>
            {item.brand}
          </div>
        ) : null}
        <h3 className="pwc-name" data-pwc-serif="" style={{ fontSize: lay.nameSize }}>
          {words.map((word, at) => (
            <React.Fragment key={at}>
              <span className="pwc-word">
                <span style={{ animationDelay: `${170 + at * 55}ms` }}>{word}</span>
              </span>{" "}
            </React.Fragment>
          ))}
        </h3>
        {item.description ? (
          <p className="pwc-desc pwc-line" style={{ margin: lay.side ? "1.15em 0 0" : "0.7em auto 0", maxWidth: "30em", fontSize: textSize, animationDelay: `${after}ms` }}>
            {item.description}
          </p>
        ) : null}
        <div
          className="pwc-line"
          style={{
            marginTop: lay.side ? lay.nameSize * 0.46 : 14,
            display: "flex",
            alignItems: "center",
            justifyContent: lay.side ? "flex-start" : "center",
            gap: lay.side ? lay.nameSize * 0.42 : 18,
            animationDelay: `${after + 90}ms`,
          }}
        >
          {item.price ? (
            <span data-pwc-serif="" style={{ fontSize: lay.nameSize * (lay.side ? 0.56 : 0.8), fontStyle: "italic", color: "var(--pwc-gold)", fontVariantNumeric: "lining-nums" }}>
              {item.price}
            </span>
          ) : null}
          {buy(item, mode === "in")}
        </div>
      </div>
    );
  };

  const arrow = (dir: number) => (
    <button type="button" className="pwc-nav" aria-label={dir < 0 ? "Previous product" : "Next product"} onClick={() => select(index + dir)}>
      <svg width="15" height="15" viewBox="0 0 14 14" aria-hidden="true">
        <path
          d={dir < 0 ? "M12 7H3M6.5 3.5L3 7l3.5 3.5" : "M2 7h9M7.5 3.5L11 7l-3.5 3.5"}
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </svg>
    </button>
  );

  const glow = lay.ok
    ? `radial-gradient(${(r * 1.5).toFixed(0)}px ${(r * 1.5).toFixed(0)}px at ${(lay.cx + focusX).toFixed(0)}px ${(lay.cy + focusY).toFixed(0)}px, oklch(0.3 0.07 274 / .75), transparent 72%), `
    : "";

  return (
    <section
      ref={setRefs}
      aria-roledescription="carousel"
      aria-label="Holiday product wreath"
      className={["pwc-root", className].filter(Boolean).join(" ")}
      data-busy="0"
      data-turn="0"
      data-layout={lay.side ? "side" : "top"}
      style={{
        position: "relative",
        isolation: "isolate",
        width: "100%",
        height: "min(100svh, 1200px)",
        minHeight: 460,
        overflow: "clip",
        backgroundColor: "oklch(0.15 0.038 268)",
        backgroundImage: background ? `url(${background})` : `${glow}linear-gradient(180deg, oklch(0.175 0.042 268), oklch(0.12 0.034 266))`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        color: "oklch(0.955 0.02 86)",
        ...style,
      }}
      {...rest}
    >
      <style>{STYLE}</style>
      <div aria-hidden="true" className="pwc-grain" />
      {lay.ok && active ? (
        <div className={shown ? (entrance ? "pwc-enter" : undefined) : "pwc-wait"} style={{ position: "absolute", inset: 0 }}>
          <div
            className="pwc-ring"
            role="group"
            aria-label="Products"
            style={{ left: lay.cx, top: lay.cy, opacity: shown ? 1 : 0 }}
            onPointerDown={onRingPointerDown}
            onKeyDown={onRingKeyDown}
          >
            <div className="pwc-hit" style={{ left: -r * 1.02, top: -r * 1.02, width: r * 2.04, height: r * 2.04 }} />
            <div className="pwc-rise">
              <div className="pwc-sway" data-on={sway ? "1" : "0"}>
                <div aria-hidden="true" className="pwc-bed" style={{ left: -r * 1.1 + r * 0.012, top: -r * 1.1 + r * 0.03, width: r * 2.2, height: r * 2.2 }} />
                <div ref={wreathRot} className="pwc-rot">
                  {wreath ? (
                    <img
                      ref={wreathImg}
                      className="pwc-wreath"
                      src={wreath}
                      alt=""
                      draggable={false}
                      onLoad={() => setShown(true)}
                      onError={() => setShown(true)}
                      style={{ left: -r, top: -r, width: r * 2, height: r * 2 }}
                    />
                  ) : null}
                </div>
                <div
                  aria-hidden="true"
                  className="pwc-pool"
                  style={{ left: focusX + (lay.side ? lay.out * 0.55 : 0) - pool, top: focusY + (lay.side ? 0 : lay.out * 0.55) - pool, width: pool * 2, height: pool * 2 }}
                />
                {items.map((item, i) => (
                  <div
                    key={`far-${item.id}`}
                    ref={(node) => {
                      farRefs.current[i] = node;
                    }}
                    aria-hidden="true"
                    className="pwc-cast"
                    style={{ left: (-item.width * grown) / 4, top: (-item.height * grown) / 4, width: (item.width * grown) / 2, height: (item.height * grown) / 2 }}
                  >
                    <img src={item.image} alt="" draggable={false} style={{ filter: `brightness(0) blur(${(castBlur * 1.15).toFixed(1)}px)` }} />
                  </div>
                ))}
                {items.map((item, i) => (
                  <div
                    key={`near-${item.id}`}
                    ref={(node) => {
                      nearRefs.current[i] = node;
                    }}
                    aria-hidden="true"
                    className="pwc-cast"
                    style={{ left: (-item.width * grown) / 4, top: (-item.height * grown) / 4, width: (item.width * grown) / 2, height: (item.height * grown) / 2 }}
                  >
                    <img src={item.image} alt="" draggable={false} style={{ filter: `brightness(0) blur(${(castBlur * 0.35).toFixed(1)}px)` }} />
                  </div>
                ))}
                {items.map((item, i) => (
                  <button
                    key={item.id}
                    ref={(node) => {
                      itemRefs.current[i] = node;
                    }}
                    type="button"
                    className="pwc-item"
                    data-item={item.id}
                    aria-label={`${item.brand ? `${item.brand} ` : ""}${item.name}`}
                    aria-current={i === index ? "true" : undefined}
                    tabIndex={i === index ? 0 : -1}
                    onClick={() => {
                      if (suppressClick.current) return;
                      select(i);
                    }}
                    style={{ left: (-item.width * grown) / 2, top: (-item.height * grown) / 2, width: item.width * grown, height: item.height * grown }}
                  >
                    <img src={item.image} alt="" draggable={false} />
                  </button>
                ))}
                <div
                  aria-hidden="true"
                  className="pwc-dim"
                  style={{
                    left: -veil,
                    top: -veil,
                    width: veil * 2,
                    height: veil * 2,
                    background: `radial-gradient(circle at ${(veil + focusX).toFixed(0)}px ${(veil + focusY).toFixed(0)}px, transparent ${(r * 0.34).toFixed(0)}px, rgb(5 7 20 / .5) ${(r * 1.02).toFixed(0)}px, rgb(5 7 20 / .66) ${(r * 1.7).toFixed(0)}px)`,
                    maskImage: `radial-gradient(circle at 50% 50%, black ${(r * 0.98).toFixed(0)}px, transparent ${(r * 1.1).toFixed(0)}px)`,
                  }}
                />
              </div>
            </div>
          </div>
          {lay.holeShow && (eyebrow || title) ? (
            <div
              className="pwc-hole"
              style={{
                left: lay.holeLeft,
                top: lay.holeTop,
                width: lay.holeWidth,
                translate: "0 -50%",
                textAlign: lay.side ? "left" : "center",
              }}
            >
              {eyebrow ? (
                <div data-pwc-serif="" style={{ fontSize: clamp(lay.titleSize * 0.4, 14, 22), fontStyle: "italic", color: "var(--pwc-gold)" }}>
                  {eyebrow}
                </div>
              ) : null}
              {title ? (
                <h2 data-pwc-serif="" style={{ margin: "0.12em 0 0", fontSize: lay.titleSize, lineHeight: 0.96, letterSpacing: "-0.012em", textShadow: "0 2px 24px rgb(0 0 0 / .5)" }}>
                  {title}
                </h2>
              ) : null}
              {lay.side && lay.holeWidth >= 190 && description ? (
                <p style={{ margin: "1.1em 0 0", maxWidth: lay.holeWidth * 0.86, fontSize: clamp(lay.titleSize * 0.27, 12.5, 14.5), lineHeight: 1.5, color: "oklch(0.955 0.02 86 / .68)" }}>
                  {description}
                </p>
              ) : null}
              {lay.side && action ? <div style={{ marginTop: lay.titleSize * 0.42 }}>{action}</div> : null}
            </div>
          ) : null}
          {lay.side && !lay.holeShow && eyebrow ? (
            <div className="pwc-kicker" data-pwc-serif="" style={{ left: lay.colLeft, top: Math.max(18, size.h * 0.07), fontSize: 17, fontStyle: "italic", color: "var(--pwc-gold)" }}>
              {eyebrow}
            </div>
          ) : null}
          <div
            className="pwc-detail"
            aria-live="polite"
            style={
              lay.side
                ? { left: lay.colLeft, top: lay.colTop, width: lay.colWidth, translate: "0 -54%" }
                : { left: lay.colLeft, top: lay.colTop, width: lay.colWidth, textAlign: "center" }
            }
          >
            {shown && leaving && leaving.id !== active.id ? detail(leaving, "out") : null}
            {shown ? detail(active, "in") : null}
          </div>
          <div
            className="pwc-foot"
            style={
              lay.side
                ? { left: lay.colLeft, bottom: lay.foot, width: lay.colWidth, display: "flex", alignItems: "center", gap: 10, fontSize: 13.5 }
                : { left: 0, right: 0, bottom: lay.foot, display: "flex", alignItems: "center", justifyContent: "center", gap: 12, fontSize: 13 }
            }
          >
            {arrow(-1)}
            {arrow(1)}
            <span data-pwc-serif="" style={{ margin: "0 0.5em 0 0.6em", fontSize: 19, whiteSpace: "nowrap", fontVariantNumeric: "lining-nums" }}>
              {index + 1}
              <span style={{ margin: "0 0.36em", fontStyle: "italic", opacity: 0.6 }}>of</span>
              {count}
            </span>
            {lay.side && lay.colWidth >= 400 && upNext ? (
              <button type="button" className="pwc-next" style={{ marginLeft: "auto" }} onClick={() => select(index + 1)}>
                <span>Next</span>
                <b>{upNext.name}</b>
              </button>
            ) : null}
          </div>
        </div>
      ) : null}
    </section>
  );
}

export default ProductWreathCarousel;
