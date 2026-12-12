"use client";

import { useEffect, useMemo, useRef, type ReactNode } from "react";

/*
 * The sticker sheet: 22 flat cartoon stickers, each in a 100 × 100 box with a black outline. `sticker()` cuts
 * one out: a white border round its outline and a soft shadow under it, as an SVG data URL, so the browser
 * draws it once and only moves it after that. `outline()` is the same cut-out shape, filled solid, for the
 * back of a sticker as it's peeled.
 */

const O = `stroke="#121212" stroke-width="3.2" stroke-linejoin="round" stroke-linecap="round"`;

const face = (cx: number, cy: number, s = 1) =>
  `<ellipse cx="${cx - 9 * s}" cy="${cy - 4 * s}" rx="${3.2 * s}" ry="${4.6 * s}" fill="#121212"/><ellipse cx="${cx + 9 * s}" cy="${cy - 4 * s}" rx="${3.2 * s}" ry="${4.6 * s}" fill="#121212"/><path d="M${cx - 12 * s} ${cy + 6 * s} Q${cx} ${cy + 17 * s} ${cx + 12 * s} ${cy + 6 * s}" fill="none" ${O}/>`;

export const art: Record<string, string> = {
  lollipop: `<rect x="46.5" y="52" width="7" height="40" rx="3.5" fill="#fff" ${O}/><circle cx="50" cy="36" r="27" fill="#ff4fa3" ${O}/><path d="M50 36c0-3 4-4 6-2 3 3 1 9-4 10-7 1-12-5-10-12 2-8 12-11 19-6 8 6 8 18 0 24-9 6-23 3-26-8" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round"/>`,
  banana: `<path d="M26 22C14 56 38 84 80 78c6-1 6-8 0-9-28 1-44-19-42-45z" fill="#ffd84a" ${O}/><path d="M28 36c0 18 12 32 34 37" fill="none" stroke="#e8a92a" stroke-width="3" stroke-linecap="round"/><path d="M27 23l-3-10 11-1 3 11z" fill="#7a5222" ${O}/><path d="M78 70l6 2" ${O}/>`,
  mushroom: `<path d="M38 56l-3 26c0 7 30 7 30 0l-3-26z" fill="#fff3dc" ${O}/><path d="M12 54c0-34 76-34 76 0 0 5-76 5-76 0z" fill="#ff2d3d" ${O}/><circle cx="32" cy="38" r="6" fill="#fff"/><circle cx="54" cy="30" r="5" fill="#fff"/><circle cx="70" cy="44" r="5.5" fill="#fff"/><circle cx="45" cy="47" r="3.5" fill="#fff"/><ellipse cx="45" cy="68" rx="2" ry="3" fill="#121212"/><ellipse cx="55" cy="68" rx="2" ry="3" fill="#121212"/>`,
  smiley: `<circle cx="50" cy="50" r="38" fill="#ffd400" ${O}/>${face(50, 50, 1.25)}`,
  wink: `<circle cx="50" cy="50" r="38" fill="#3c6bff" ${O}/><path d="M32 44q6-6 12 0" fill="none" ${O}/><ellipse cx="62" cy="44" rx="4" ry="5.6" fill="#121212"/><path d="M34 60q16 16 32 0" fill="#fff" ${O}/>`,
  heart: `<path d="M50 86C20 66 9 47 17 30c8-15 26-14 33 1 7-15 25-16 33-1 8 17-3 36-33 56z" fill="#ff2d55" ${O}/><path d="M28 32c4-5 10-5 13 0" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`,
  bolt: `<path d="M59 8L23 56h22l-8 36 40-52H55l10-32z" fill="#ffe14d" ${O}/>`,
  lips: `<path d="M10 50c12-22 28-22 40-12 12-10 28-10 40 12-12 26-68 26-80 0z" fill="#ff2d3d" ${O}/><path d="M22 50c14-5 42-5 56 0-10 12-46 12-56 0z" fill="#4a0b18"/><path d="M30 49h40v4c-13 2-27 2-40 0z" fill="#fff"/><path d="M42 55c4 14 18 14 20 0" fill="#ff8fb3" ${O}/>`,
  glasses: `<path d="M6 40h88v18c0 8-4 11-11 11H63c-5 0-7-4-9-8l-4-7-4 7c-2 4-4 8-9 8H17c-7 0-11-3-11-11z" fill="#fff" ${O}/><rect x="13" y="45" width="30" height="17" rx="4" fill="#ff2d3d"/><rect x="57" y="45" width="30" height="17" rx="4" fill="#2f6bff"/>`,
  pill: `<g transform="rotate(-38 50 50)"><path d="M50 35H33a15 15 0 0 0 0 30h17z" fill="#3c6bff"/><path d="M50 35h17a15 15 0 0 1 0 30H50z" fill="#ff2d3d"/><rect x="18" y="35" width="64" height="30" rx="15" fill="none" ${O}/><path d="M50 35v30" ${O}/><path d="M28 43h12" stroke="#fff" stroke-width="4" stroke-linecap="round"/></g>`,
  eightball: `<circle cx="50" cy="50" r="38" fill="#161616" ${O}/><circle cx="57" cy="41" r="15" fill="#fff"/><circle cx="57" cy="36" r="4" fill="none" stroke="#161616" stroke-width="2.8"/><circle cx="57" cy="45" r="5" fill="none" stroke="#161616" stroke-width="2.8"/><path d="M26 34c3-6 8-10 14-12" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" opacity=".55"/>`,
  daisy: `${[0, 45, 90, 135, 180, 225, 270, 315].map((r) => `<ellipse cx="50" cy="24" rx="11" ry="18" transform="rotate(${r} 50 50)" fill="#fff" ${O}/>`).join("")}<circle cx="50" cy="50" r="17" fill="#ffd400" ${O}/>${face(50, 50, 0.62)}`,
  star: `<path d="M50 8l11 25 27 3-20 18 6 27-24-14-24 14 6-27-20-18 27-3z" fill="#ff7ad9" ${O}/>${face(50, 50, 0.7)}`,
  icepop: `<rect x="44" y="62" width="12" height="30" rx="5" fill="#f2c27b" ${O}/><path d="M28 24a14 14 0 0 1 14-14h16a14 14 0 0 1 14 14v42H28z" fill="#ff3b5c" ${O}/><path d="M37 24v32M50 20v34" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".6"/>`,
  cherry: `<path d="M50 14c-8 18-20 30-26 48M50 14c4 20 12 34 24 46" fill="none" stroke="#2c8a3a" stroke-width="3.5" stroke-linecap="round"/><path d="M50 14c10-6 22-4 28 4-10 6-20 4-28-4z" fill="#3fd06a" ${O}/><circle cx="26" cy="68" r="17" fill="#e8132f" ${O}/><circle cx="72" cy="66" r="17" fill="#e8132f" ${O}/><circle cx="20" cy="62" r="4" fill="#fff" opacity=".8"/><circle cx="66" cy="60" r="4" fill="#fff" opacity=".8"/>`,
  eyes: `<ellipse cx="32" cy="50" rx="19" ry="25" fill="#fff" ${O}/><ellipse cx="68" cy="50" rx="19" ry="25" fill="#fff" ${O}/><circle cx="39" cy="55" r="9" fill="#121212"/><circle cx="75" cy="55" r="9" fill="#121212"/><circle cx="42" cy="52" r="2.6" fill="#fff"/><circle cx="78" cy="52" r="2.6" fill="#fff"/>`,
  bomb: `<path d="M62 28c6-12 16-14 22-8" fill="none" stroke="#8a6a3a" stroke-width="4" stroke-linecap="round"/><circle cx="44" cy="58" r="30" fill="#232323" ${O}/><rect x="52" y="24" width="16" height="12" rx="3" transform="rotate(35 60 30)" fill="#5a5a5a" ${O}/><path d="M86 8l3 8 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1z" fill="#ffd400" ${O}/><path d="M30 46c3-6 8-9 13-10" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".5"/>`,
  planet: `<circle cx="50" cy="50" r="26" fill="#a35bff" ${O}/><path d="M12 62c-6-8 18-22 40-28s46-6 48 4c1 6-9 13-24 19" fill="none" stroke="#121212" stroke-width="10" stroke-linecap="round"/><path d="M12 62c-6-8 18-22 40-28s46-6 48 4c1 6-9 13-24 19" fill="none" stroke="#ff9d2e" stroke-width="5" stroke-linecap="round"/><path d="M76 57c-14 6-40 12-56 9" fill="none" stroke="#121212" stroke-width="10" stroke-linecap="round"/><path d="M76 57c-14 6-40 12-56 9" fill="none" stroke="#ff9d2e" stroke-width="5" stroke-linecap="round"/><circle cx="40" cy="40" r="4" fill="#fff" opacity=".7"/>`,
  donut: `<circle cx="50" cy="50" r="38" fill="#d99a5b" ${O}/><path d="M16 46c4-20 20-30 34-30 20 0 34 14 34 32-4 6-8 2-12 6s-8 8-14 4-10-2-14 0-10 4-14 0-8-6-14-12z" fill="#ff6fb5" ${O}/><circle cx="50" cy="50" r="11" fill="#d99a5b" ${O}/><path d="M30 30l5 3M64 26l-2 6M72 44l6-2M38 62l-5 3M26 46l6-1M56 66l2 6" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/><path d="M44 24l4 2M76 56l-4 3" stroke="#3fd0ff" stroke-width="3.5" stroke-linecap="round"/>`,
  rainbow: `<path d="M11.5 74a38.5 38.5 0 0 1 77 0" fill="none" stroke="#ff2d3d" stroke-width="7"/><path d="M18.5 74a31.5 31.5 0 0 1 63 0" fill="none" stroke="#ff9d2e" stroke-width="7"/><path d="M25.5 74a24.5 24.5 0 0 1 49 0" fill="none" stroke="#ffd400" stroke-width="7"/><path d="M32.5 74a17.5 17.5 0 0 1 35 0" fill="none" stroke="#2fd27a" stroke-width="7"/><path d="M8 74A42 42 0 0 1 92 74H64A14 14 0 0 0 36 74Z" fill="none" ${O}/><path d="M4 78c0-8 8-12 14-8 2-6 12-6 14 2 6 0 8 8 2 10H8c-3 0-4-2-4-4zM62 78c0-8 8-12 14-8 2-6 12-6 14 2 6 0 8 8 2 10H66c-3 0-4-2-4-4z" fill="#fff" ${O}/>`,
  sparkle: `<path d="M50 6c4 26 18 40 44 44-26 4-40 18-44 44-4-26-18-40-44-44 26-4 40-18 44-44z" fill="#3fd0ff" ${O}/><path d="M50 30c2 10 8 16 18 18" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".7"/>`,
  ghost: `<path d="M22 86V44c0-18 12-30 28-30s28 12 28 30v42l-9-7-9 7-10-7-10 7-9-7z" fill="#e9e2ff" ${O}/><ellipse cx="40" cy="46" rx="5" ry="7" fill="#121212"/><ellipse cx="60" cy="46" rx="5" ry="7" fill="#121212"/><ellipse cx="50" cy="62" rx="5" ry="6" fill="#121212"/>`,
};

export const stickerNames = Object.keys(art);

/** One sticker, cut out with a white border and a shadow, as a data URL for an <img>. lift is how far it
 * stands off the page: 1 floats, 0.5 is stuck down. */
export function sticker(name: string, lift = 1) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-12 -12 124 124" width="248" height="248"><defs><filter id="cut" x="-25%" y="-25%" width="150%" height="150%"><feMorphology in="SourceAlpha" operator="dilate" radius="5.5" result="edge"/><feFlood flood-color="#ffffff"/><feComposite in2="edge" operator="in" result="border"/><feGaussianBlur in="edge" stdDeviation="${3.5 * lift}"/><feOffset dy="${4 * lift}" result="blur"/><feFlood flood-color="#000000" flood-opacity="${0.45 * lift}"/><feComposite in2="blur" operator="in" result="shadow"/><feMerge><feMergeNode in="shadow"/><feMergeNode in="border"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs><g filter="url(#cut)">${art[name]}</g></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

/** A sticker's cut-out shape, border included, filled solid: a mask for its back. */
export function outline(name: string) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-12 -12 124 124" width="248" height="248"><defs><filter id="cut" x="-25%" y="-25%" width="150%" height="150%"><feMorphology in="SourceAlpha" operator="dilate" radius="5.5" result="edge"/><feFlood flood-color="#000000"/><feComposite in2="edge" operator="in"/></filter></defs><g filter="url(#cut)">${art[name]}</g></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

type Props = {
  /** Sticker pictures to use (image URLs, transparent PNG or SVG). The built-in sheet if left out. */
  stickers?: string[];
  /** How many are slapped on when the section is first seen. */
  initial?: number;
  /** The most that stay stuck; past it the oldest peels itself off. */
  limit?: number;
  /** Sticker size, 1 being about a quarter of the section's shorter side. */
  size?: number;
  /** Shown over the stickers. Links and buttons in it work as usual. */
  children?: ReactNode;
  className?: string;
};

type P2 = [number, number];

type Stuck = {
  el: HTMLDivElement;
  front: HTMLImageElement;
  flap: HTMLDivElement;
  back: HTMLDivElement;
  // Where it's stuck, as a share of the section, so it stays put when the section resizes.
  fx: number;
  fy: number;
  rot: number;
  k: number;
  born: number;
  tumble: number;
  // The peel, in the sticker's own box: the vector from the lifted edge to where that edge has been pulled.
  d: P2;
  dv: P2;
  // Which way the pointer last sat from the middle, for the hover lift.
  aim: P2;
  // Coming off: when, and how it flies.
  off: null | { at: number; vx: number; vy: number; spin: number; dir: P2 };
};

// The edge of a sticker, as a share of its box, measured from the middle; the pictures are roughly round.
const EDGE = 0.44;
const CONTROL = "a, button, input, textarea, select, label, [data-bomb-ignore]";

const rand = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

// The part of the box [0, s]² on one side of a line through m with normal n: keep 1 is the side n points to.
const halfBox = (s: number, m: P2, n: P2, keep: 1 | -1) => {
  const box: P2[] = [
    [0, 0],
    [s, 0],
    [s, s],
    [0, s],
  ];
  const side = (p: P2) => ((p[0] - m[0]) * n[0] + (p[1] - m[1]) * n[1]) * keep;
  const out: P2[] = [];
  box.forEach((a, i) => {
    const b = box[(i + 1) % 4];
    const fa = side(a);
    const fb = side(b);
    if (fa >= 0) out.push(a);
    if (fa >= 0 !== fb >= 0) {
      const t = fa / (fa - fb);
      out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
    }
  });
  return out.length < 3
    ? "polygon(0 0, 0 0, 0 0)"
    : `polygon(${out.map((p) => `${p[0].toFixed(1)}px ${p[1].toFixed(1)}px`).join(", ")})`;
};

/**
 * A sticker bomb: click anywhere and a sticker slaps down where you clicked, so the section fills up with a
 * collage of your own making. The next sticker rides along under the pointer. Hover a sticker and its edge
 * lifts; grab it and drag to peel it back, and pull far enough to tear it off: it comes away showing its
 * paper back and drops off the page.
 */
export function StickerBomb({
  stickers,
  initial = 8,
  limit = 24,
  size = 1,
  children,
  className = "",
}: Props) {
  const host = useRef<HTMLElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const ghost = useRef<HTMLImageElement>(null);
  const settings = useRef({ limit, size });
  useEffect(() => {
    settings.current = { limit, size };
  });

  // Each picture stuck down (a flatter shadow than when it floats), the shape of its back, and how it
  // looks riding under the pointer.
  const faces = useMemo(
    () =>
      stickers
        ? stickers.map((src) => ({ src, mask: src, held: src }))
        : stickerNames.map((name) => ({
            src: sticker(name, 0.45),
            mask: outline(name),
            held: sticker(name),
          })),
    [stickers],
  );

  useEffect(() => {
    const el = host.current!;
    const root = layer.current!;
    const hand = ghost.current!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const all: Stuck[] = [];

    // A shuffled deck, so the same picture doesn't come up twice running.
    let deck: number[] = [];
    let last = -1;
    const draw = () => {
      if (!deck.length) {
        deck = faces.map((_, i) => i).sort(() => Math.random() - 0.5);
        if (deck[deck.length - 1] === last && deck.length > 1) deck.unshift(deck.pop()!);
      }
      last = deck.pop()!;
      return last;
    };
    let next = draw();
    hand.src = faces[next].held;

    const box = () => el.getBoundingClientRect();
    const sizeFor = (w: number, h: number) =>
      (w < 640 ? clamp(w * 0.27, 72, 170) : clamp(Math.min(w, h) * 0.24, 96, 240)) *
      settings.current.size;

    const make = (face: number, fx: number, fy: number, rot: number, k: number, born: number) => {
      const node = document.createElement("div");
      node.className = "absolute top-0 left-0 will-change-transform";
      node.style.opacity = "0";
      const front = document.createElement("img");
      front.src = faces[face].src;
      front.alt = "";
      front.draggable = false;
      front.className = "absolute inset-0 size-full select-none";
      // The flap: the lifted part, folded over and showing the sticker's paper back, with its own shadow.
      const flap = document.createElement("div");
      flap.className = "absolute inset-0 drop-shadow-[0_10px_12px_rgba(0,0,0,0.38)]";
      flap.style.display = "none";
      const back = document.createElement("div");
      back.className = "absolute inset-0 origin-top-left bg-[#efede6]";
      Object.assign(back.style, {
        maskImage: `url("${faces[face].mask}")`,
        maskSize: "100% 100%",
        WebkitMaskImage: `url("${faces[face].mask}")`,
        WebkitMaskSize: "100% 100%",
      });
      // The picture showing faintly through the paper, mirrored as it would be.
      const through = document.createElement("img");
      through.src = faces[face].src;
      through.alt = "";
      through.className = "absolute inset-0 size-full opacity-[0.1] grayscale";
      back.append(through);
      flap.append(back);
      node.append(front, flap);
      root.append(node);
      const s: Stuck = {
        el: node,
        front,
        flap,
        back,
        fx,
        fy,
        rot,
        k,
        born,
        tumble: Math.random() < 0.5 ? -1 : 1,
        d: [0, 0],
        dv: [0, 0],
        aim: [1, 0],
        off: null,
      };
      all.push(s);
      return s;
    };

    const peelOff = (s: Stuck, vx: number, vy: number, now: number) => {
      const len = Math.hypot(s.d[0], s.d[1]);
      const a = Math.random() * Math.PI * 2;
      s.off = {
        at: now,
        vx: clamp(vx, -1600, 1600),
        vy: clamp(vy, -1600, 1600) - 420,
        spin: (Math.random() - 0.5) * 160,
        dir: len > 1 ? [s.d[0] / len, s.d[1] / len] : [Math.cos(a), Math.sin(a)],
      };
      // Brought to the top of the pile as it comes away.
      root.append(s.el);
    };

    const slap = (x: number, y: number, now: number) => {
      const b = box();
      make(
        next,
        x / b.width,
        y / b.height,
        (Math.random() - 0.5) * 44,
        0.85 + Math.random() * 0.3,
        now,
      );
      next = draw();
      hand.src = faces[next].held;
      handPop = 0;
      // Over the limit, the oldest still stuck peels itself off.
      const stuck = all.filter((s) => !s.off);
      const cap = b.width < 640 ? Math.min(settings.current.limit, 12) : settings.current.limit;
      stuck
        .slice(0, Math.max(0, stuck.length - cap))
        .forEach((s) => peelOff(s, (Math.random() - 0.5) * 300, -80, now));
    };

    // Where a point on the page falls in a sticker's own box, and whether it's on the sticker.
    const local = (s: Stuck, x: number, y: number, w: number, h: number, S: number): P2 => {
      const vx = x - s.fx * w;
      const vy = y - s.fy * h;
      const r = (-s.rot * Math.PI) / 180;
      return [
        (vx * Math.cos(r) - vy * Math.sin(r)) / s.k + S / 2,
        (vx * Math.sin(r) + vy * Math.cos(r)) / s.k + S / 2,
      ];
    };
    const hit = (x: number, y: number) => {
      const b = box();
      const S = sizeFor(b.width, b.height);
      for (let i = all.length - 1; i >= 0; i--) {
        const s = all[i];
        if (s.off) continue;
        const p = local(s, x, y, b.width, b.height, S);
        if (Math.hypot(p[0] - S / 2, p[1] - S / 2) < S * 0.46) return s;
      }
      return null;
    };

    // The pointer, and a drag if one is under way.
    const pointer = { x: 0, y: 0, hx: 0, hy: 0, show: false, over: false, vx: 0, vy: 0, t: 0 };
    let handPop = 1;
    let drag: null | {
      s: Stuck;
      id: number;
      from: P2;
      d0: P2;
      sx: number;
      sy: number;
      moved: number;
    } = null;
    let press: null | { x: number; y: number } = null;
    let hovered: Stuck | null = null;

    const at = (e: PointerEvent): P2 => {
      const b = box();
      return [e.clientX - b.left, e.clientY - b.top];
    };
    const onMove = (e: PointerEvent) => {
      const [x, y] = at(e);
      const now = performance.now();
      const dt = Math.max(1, now - pointer.t) / 1000;
      pointer.vx += ((x - pointer.x) / dt - pointer.vx) * 0.4;
      pointer.vy += ((y - pointer.y) / dt - pointer.vy) * 0.4;
      pointer.x = x;
      pointer.y = y;
      pointer.t = now;
      pointer.show = e.pointerType !== "touch";
      pointer.over = !!(e.target as Element).closest(CONTROL);
      if (drag) drag.moved = Math.max(drag.moved, Math.hypot(x - drag.sx, y - drag.sy));
    };
    const onDown = (e: PointerEvent) => {
      if (e.button !== 0 || (e.target as Element).closest(CONTROL)) return;
      onMove(e);
      const [x, y] = at(e);
      const s = hit(x, y);
      e.preventDefault();
      if (s) {
        const b = box();
        drag = {
          s,
          id: e.pointerId,
          from: local(s, x, y, b.width, b.height, sizeFor(b.width, b.height)),
          d0: [...s.d],
          sx: x,
          sy: y,
          moved: 0,
        };
        el.setPointerCapture(e.pointerId);
        root.append(s.el);
        // Keep its place in the stacking order the same as on the page.
        all.splice(all.indexOf(s), 1);
        all.push(s);
      } else press = { x, y };
    };
    const onUp = (e: PointerEvent) => {
      const now = performance.now();
      if (drag && e.pointerId === drag.id) {
        const { s, moved } = drag;
        drag = null;
        const S = sizeFor(box().width, box().height);
        if (moved < 6) slap(pointer.x, pointer.y, now);
        else if (Math.hypot(s.d[0], s.d[1]) > S * 0.55) peelOff(s, pointer.vx, pointer.vy, now);
      } else if (press && e.type === "pointerup") {
        const [x, y] = at(e);
        if (Math.hypot(x - press.x, y - press.y) < 8) slap(x, y, now);
      }
      press = null;
    };
    const onCancel = () => {
      drag = null;
      press = null;
    };
    const onLeave = () => {
      pointer.show = false;
    };
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onCancel);
    el.addEventListener("pointerleave", onLeave);

    // The first stickers go on, one after another, the first time the section is seen.
    let visible = false;
    let seeded = false;
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (!visible || seeded) return;
      seeded = true;
      const now = performance.now();
      for (let i = 0; i < initial; i++) {
        const a = (i / Math.max(1, initial)) * Math.PI * 2 + (rand(i) - 0.5) * 0.6 - Math.PI / 2;
        const r = 0.8 + rand(i + 40) * 0.32;
        const fx = clamp(0.5 + Math.cos(a) * 0.42 * r, 0.05, 0.95);
        const fy = clamp(0.5 + Math.sin(a) * 0.41 * r, 0.06, 0.94);
        make(
          draw(),
          fx,
          fy,
          (rand(i + 80) - 0.5) * 44,
          0.85 + rand(i + 120) * 0.3,
          now + 300 + i * 130,
        );
      }
      next = draw();
      hand.src = faces[next].held;
    });
    io.observe(el);

    let frame = 0;
    let then = performance.now();
    // Only run while on screen and, with reduced motion, only for a moment after an input, so nothing spins idle.
    const watched = el;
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
      const dt = Math.min(0.05, (now - then) / 1000);
      then = now;
      if (!visible) return;
      const b = box();
      const w = b.width;
      const h = b.height;
      const S = sizeFor(w, h);

      // The next sticker, riding under the pointer, tucked away over a sticker (that's a grab) or a control.
      const showHand = pointer.show && !pointer.over && !hovered && !drag;
      const follow = 1 - Math.exp(-dt * 18);
      pointer.hx += (pointer.x - pointer.hx) * follow;
      pointer.hy += (pointer.y - pointer.hy) * follow;
      handPop += ((showHand ? 1 : 0) - handPop) * (1 - Math.exp(-dt * 12));
      const hs = S * 0.42;
      hand.style.width = `${hs}px`;
      hand.style.opacity = handPop.toFixed(3);
      hand.style.transform = `translate3d(${(pointer.hx + 14).toFixed(1)}px, ${(pointer.hy + 14).toFixed(1)}px, 0) rotate(${(Math.sin(now / 600) * 8).toFixed(2)}deg) scale(${(0.6 + 0.4 * handPop).toFixed(3)})`;

      // Which sticker the pointer's over, for the lift and the grab cursor.
      hovered = drag ? drag.s : pointer.show && !pointer.over ? hit(pointer.x, pointer.y) : null;
      el.style.cursor = drag ? "grabbing" : hovered ? "grab" : "";

      for (let i = all.length - 1; i >= 0; i--) {
        const s = all[i];
        let x = s.fx * w;
        let y = s.fy * h;
        let rot = s.rot;
        let scale = s.k;
        let alpha = 1;

        // Slapped down: a quick fall from above the page, then a squash as it lands.
        const t = (now - s.born) / 1000;
        if (t < 0) {
          s.el.style.opacity = "0";
          continue;
        }
        if (!reduced) {
          if (t < 0.17) {
            const e = (t / 0.17) ** 2;
            scale *= 1.6 - 0.6 * e;
            alpha = Math.min(1, t / 0.05);
            rot += (1 - e) * 16 * s.tumble;
          } else {
            const u = t - 0.17;
            scale *= 1 - 0.13 * Math.exp(-u * 10) * Math.sin(u * 24);
          }
        }

        // The peel: dragged, lifted at the edge by the hover, coming off, or springing back flat.
        if (s.off) {
          const u = (now - s.off.at) / 1000;
          const len = Math.hypot(s.d[0], s.d[1]);
          const grow = Math.min(len + dt * S * (5 + u * 14), S * 2.2);
          s.d = [s.off.dir[0] * grow, s.off.dir[1] * grow];
          if (reduced) {
            alpha = Math.max(0, 1 - u / 0.3);
          } else {
            x += s.off.vx * u;
            // Lifted toward you as it comes away, then dropped.
            y += s.off.vy * u + 1100 * u * u;
            rot += s.off.spin * u;
            scale *= 1 + Math.min(u, 0.4) * 0.8;
            alpha = Math.max(0, 1 - Math.max(0, u - 0.4) / 0.5);
          }
          if (alpha <= 0) {
            s.el.remove();
            all.splice(i, 1);
            continue;
          }
        } else if (drag?.s === s) {
          const p = local(s, pointer.x, pointer.y, w, h, S);
          s.d = [drag.d0[0] + p[0] - drag.from[0], drag.d0[1] + p[1] - drag.from[1]];
          s.dv = [0, 0];
          // Pulled far enough, it tears off on its own.
          if (Math.hypot(s.d[0], s.d[1]) > S * 1.25) {
            drag = null;
            peelOff(s, pointer.vx, pointer.vy, now);
          }
        } else {
          let aim: P2 = [0, 0];
          if (hovered === s) {
            const p = local(s, pointer.x, pointer.y, w, h, S);
            const ox = p[0] - S / 2;
            const oy = p[1] - S / 2;
            const ol = Math.hypot(ox, oy);
            if (ol > S * 0.1) s.aim = [ox / ol, oy / ol];
            aim = [-s.aim[0] * S * 0.17, -s.aim[1] * S * 0.17];
          }
          for (const k of [0, 1]) {
            s.dv[k] += (-(s.d[k] - aim[k]) * 260 - s.dv[k] * 24) * dt;
            s.d[k] += s.dv[k] * dt;
          }
        }

        s.el.style.width = `${S}px`;
        s.el.style.height = `${S}px`;
        s.el.style.opacity = alpha.toFixed(3);
        s.el.style.transform = `translate3d(${(x - S / 2).toFixed(1)}px, ${(y - S / 2).toFixed(1)}px, 0) rotate(${rot.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
        fold(s, S);
      }
    };

    // Draws the fold. The lifted edge sits opposite the pull; the crease runs square to the pull, halfway
    // along it. The stuck part is the box on the far side of the crease; the flap is the near side, mirrored
    // across the crease, with a highlight along the fold.
    const fold = (s: Stuck, S: number) => {
      const len = Math.hypot(s.d[0], s.d[1]);
      if (len < 0.6) {
        if (s.flap.style.display !== "none") {
          s.flap.style.display = "none";
          s.front.style.clipPath = "";
        }
        return;
      }
      const n: P2 = [s.d[0] / len, s.d[1] / len];
      const c = S / 2;
      const m: P2 = [c - EDGE * S * n[0] + s.d[0] / 2, c - EDGE * S * n[1] + s.d[1] / 2];
      s.front.style.clipPath = halfBox(S, m, n, 1);
      s.flap.style.display = "";
      const mn = m[0] * n[0] + m[1] * n[1];
      s.back.style.transform = `matrix(${1 - 2 * n[0] * n[0]}, ${-2 * n[0] * n[1]}, ${-2 * n[0] * n[1]}, ${1 - 2 * n[1] * n[1]}, ${2 * mn * n[0]}, ${2 * mn * n[1]})`;
      s.back.style.clipPath = halfBox(S, m, n, -1);
      // A gradient across the flap, from the crease out: a bright edge where it bends, then a soft shade.
      const angle = Math.atan2(-n[0], n[1]);
      const span = S * (Math.abs(n[0]) + Math.abs(n[1]));
      const s0 =
        (m[0] - (c + (n[0] * span) / 2)) * -n[0] + (m[1] - (c + (n[1] * span) / 2)) * -n[1];
      s.back.style.backgroundImage = `linear-gradient(${angle.toFixed(4)}rad, rgba(255,255,255,0) ${s0.toFixed(1)}px, rgba(255,255,255,0.85) ${(s0 + 1).toFixed(1)}px, rgba(255,255,255,0) ${(s0 + S * 0.16).toFixed(1)}px, rgba(0,0,0,0.16) ${(s0 + S * 0.75).toFixed(1)}px)`;
    };

    wake();
    return () => {
      cancelAnimationFrame(frame);
      watch.disconnect();
      watched.removeEventListener("pointermove", wake);
      watched.removeEventListener("pointerdown", wake);
      watched.removeEventListener("wheel", wake);
      removeEventListener("scroll", wake);
      removeEventListener("resize", wake);
      io.disconnect();
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onCancel);
      el.removeEventListener("pointerleave", onLeave);
      el.style.cursor = "";
      all.forEach((s) => s.el.remove());
    };
  }, [faces, initial]);

  return (
    <section ref={host} className={`relative touch-pan-y overflow-hidden select-none ${className}`}>
      <div ref={layer} aria-hidden="true" className="pointer-events-none absolute inset-0" />
      <div className="pointer-events-none relative z-10 size-full [&_a,&_button,&_input,&_label,&_select,&_textarea,&_[data-bomb-ignore]]:pointer-events-auto">
        {children}
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element -- generated SVG */}
      <img
        ref={ghost}
        alt=""
        aria-hidden="true"
        draggable={false}
        className="pointer-events-none absolute top-0 left-0 z-20 h-auto opacity-0"
      />
    </section>
  );
}
