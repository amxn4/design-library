"use client";

// Quick Panel by Louis Studios.
// 220 more hand-made React components at https://studios.lou15.com/?ref=21st-code

import * as React from "react";

/* ==========================================================================================
   Quick Panel: a control centre module on a deep blue glow. Four round toggles (airplane,
   cellular, wifi, focus), a tall volume slider and a brightness slider whose white knob turns
   into a clear glass lens while you drag it. Round toggles swell into lit glass under your
   finger and lean towards it. Drawn as one SVG on a 1280 unit grid, so it stays crisp at any
   size and DPR. An optional tour plays a looping walkthrough with a drawn pointer.
   ========================================================================================== */

/** On or off state of the four round toggles. */
export interface QuickPanelToggles {
  /** Airplane mode. */
  airplane: boolean;
  /** Cellular data. */
  cellular: boolean;
  /** Wifi. */
  wifi: boolean;
  /** Focus (do not disturb). */
  focus: boolean;
}

export interface QuickPanelProps {
  /** Controlled toggle state. Keys you leave out fall back to the internal state. Pair with onTogglesChange. */
  toggles?: Partial<QuickPanelToggles>;
  /** Starting toggle state when uncontrolled. Defaults to cellular and wifi on, airplane and focus off. */
  defaultToggles?: Partial<QuickPanelToggles>;
  /** Called with the full toggle state whenever a toggle is switched by click, tap or keyboard. */
  onTogglesChange?: (next: QuickPanelToggles) => void;
  /** Controlled volume from 0 to 1. Pair with onVolumeChange. */
  volume?: number;
  /** Starting volume from 0 to 1 when uncontrolled. */
  defaultVolume?: number;
  /** Called with the new volume (0 to 1) while the tall slider is dragged or stepped with the keyboard. */
  onVolumeChange?: (value: number) => void;
  /** Controlled brightness from 0 to 1. Pair with onBrightnessChange. */
  brightness?: number;
  /** Starting brightness from 0 to 1 when uncontrolled. */
  defaultBrightness?: number;
  /** Called with the new brightness (0 to 1) while the knob is dragged or stepped with the keyboard. */
  onBrightnessChange?: (value: number) => void;
  /** Plays a looping 10.4 s walkthrough with a drawn pointer: drag brightness up and back, then press and slide off the focus toggle. Pauses while a real pointer is over the panel. */
  tour?: boolean;
  /** Freezes the tour at this time in seconds (for posters, tests and video renders). Only used with tour. */
  time?: number;
  /** Paint the blue backdrop behind the panel. Turn off to place the panel on your own surface. */
  showBackground?: boolean;
  /** Deep colour at the top of the backdrop. */
  background?: string;
  /** Blue light rising from the bottom of the backdrop and its lower corners. */
  glow?: string;
  /** Fill of the toggles when off and of the empty part of the volume slider (keep it translucent so the glow shows through). */
  tile?: string;
  /** Lower stop of the tile fill, slightly darker than tile. */
  tileShade?: string;
  /** Fill of the cellular toggle when on. */
  cellularColor?: string;
  /** Fill of the wifi toggle when on. */
  wifiColor?: string;
  /** Fill of the airplane toggle when on. */
  airplaneColor?: string;
  /** Fill of the focus toggle when on. */
  focusColor?: string;
  /** Accent for the brightness fill and the speaker icon. */
  accent?: string;
  /** Colour of the brightness knob and the filled part of the volume slider. */
  knob?: string;
  /** Colour of the glyphs on the toggles. */
  iconColor?: string;
  /** Colour of the two sun icons beside the brightness slider. */
  sunColor?: string;
  /** Accessible name of the whole panel. */
  ariaLabel?: string;
  /** Extra class on the root element. */
  className?: string;
  /** Extra inline style on the root element. */
  style?: React.CSSProperties;
}

/* ------------------------------------------------------------------------------------------
   Geometry, in the 1280 unit grid of the reference.
   ------------------------------------------------------------------------------------------ */
const R = 141.5;
type ToggleKey = keyof QuickPanelToggles;
const BTN: Record<ToggleKey, [number, number]> = {
  airplane: [293, 363],
  cellular: [636, 363],
  wifi: [293, 706.5],
  focus: [636, 706.5],
};
const ORDER: ToggleKey[] = ["airplane", "cellular", "wifi", "focus"];
const LABEL: Record<ToggleKey, string> = { airplane: "Airplane mode", cellular: "Cellular data", wifi: "Wifi", focus: "Focus" };
const VOL = { x: 838, y: 222, w: 282, h: 626 };
const TR = { x0: 273, x1: 978, y: 979.5, h: 30 };
const KNOB = { w: 136, h: 91, lw: 174, lh: 116 };
const KMIN = TR.x0 + KNOB.w / 2;
const KMAX = TR.x1 - KNOB.w / 2;

/* Tour: the reference walkthrough, 312 frames at 30 fps. Pointer tip path every 2 frames from frame 58. */
const LOOP = 312;
const PATH =
  "814,1164 814,1164 806,1160 786,1144 750,1113 704,1074 664,1040 642,1022 633,1015 630,1012 630,1012 630,1012 630,1012 631,1012 645,1012 672,1012 701,1012 726,1012 749,1012 768,1012 787,1012 806,1012 822,1012 835,1012 848,1012 859,1012 870,1012 878,1012 886,1012 894,1012 899,1012 903,1012 907,1012 910,1012 911,1012 914,1012 914,1012 914,1012 914,1012 914,1012 914,1012 914,1012 914,1012 914,1012 914,1012 914,1012 914,1012 909,1012 897,1012 875,1012 839,1012 784,1012 723,1012 680,1012 654,1012 639,1012 632,1012 630,1012 630,1012 630,1012 630,1012 630,1012 630,1012 630,1012 630,1011 630,1003 633,977 634,922 637,846 639,780 640,739 642,719 642,712 642,712 642,712 642,712 642,712 642,712 642,712 642,712 642,706 642,695 642,681 642,668 644,656 650,648 657,640 667,636 682,636 698,640 720,656 737,681 745,713 741,750 728,781 710,802 690,815 676,821 665,826 654,828 648,829 645,832 642,832 642,832 642,832 643,832 650,837 672,852 707,876 759,912 821,956 874,992 913,1018 934,1033 944,1039 949,1043 950,1044 950,1044 950,1044 950,1044 950,1044 950,1044 950,1044"
    .split(" ")
    .map((s) => s.split(",").map(Number) as [number, number]);

const HL = "#ffffff"; // ls:keep
const MASK_ON = "#ffffff"; // ls:keep
const MASK_OFF = "#000000"; // ls:keep
const CURSOR_INK = "#000000"; // ls:keep
const CURSOR_EDGE = "#ffffff"; // ls:keep
const CURSOR_SHADOW = "#000000"; // ls:keep
/* Brightness fill end (grid x) during the tour drag, every 2 frames from frame 84 to 170. */
const FILL = [626,636,666,696,722,744,762,782,800,816,830,845,852,864,872,882,903,920,932,946,956,964,969,974,976,978,978,978,978,978,978,978,978,976,962,920,872,836,778,710,672,645,630,624];
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

function tourPointer(f: number): [number, number] {
  const u = clamp((f - 58) / 2, 0, PATH.length - 1);
  const i = Math.floor(u);
  const t = u - i;
  const p0 = PATH[Math.max(0, i - 1)], p1 = PATH[i], p2 = PATH[Math.min(PATH.length - 1, i + 1)], p3 = PATH[Math.min(PATH.length - 1, i + 2)];
  const cr = (a: number, b: number, c: number, d: number) =>
    0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (-a + 3 * b - 3 * c + d) * t * t * t);
  return [cr(p0[0], p1[0], p2[0], p3[0]), cr(p0[1], p1[1], p2[1], p3[1])];
}

/* Colour helpers so the backdrop is described by two named colours and mixed in code. */
function parseColor(c: string): [number, number, number, number] {
  const s = c.trim();
  if (s[0] === "#") {
    let h = s.slice(1);
    if (h.length === 3 || h.length === 4) h = h.split("").map((x) => x + x).join("");
    const n = parseInt(h.slice(0, 6), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255, h.length === 8 ? parseInt(h.slice(6), 16) / 255 : 1];
  }
  const m = s.match(/[\d.]+/g);
  if (m && m.length >= 3) return [+m[0], +m[1], +m[2], m.length > 3 ? +m[3] : 1];
  return [0, 0, 0, 1]; // ls:keep
}
function mix(a: string, b: string, t: number, alpha = 1): string {
  const x = parseColor(a), y = parseColor(b);
  const c = [0, 1, 2].map((i) => Math.round(lerp(x[i], y[i], t)));
  return `rgba(${c[0]}, ${c[1]}, ${c[2]}, ${alpha})`;
}

function useReducedMotion() {
  const [r, setR] = React.useState(false);
  React.useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const m = window.matchMedia("(prefers-reduced-motion: reduce)");
    const on = () => setR(m.matches);
    on();
    m.addEventListener?.("change", on);
    return () => m.removeEventListener?.("change", on);
  }, []);
  return r;
}

/* ------------------------------------------------------------------------------------------
   Glyphs
   ------------------------------------------------------------------------------------------ */
const PLANE =
  "M48,-14.5 Q64,-14.5 70,-5 Q73,0 70,5 Q64,14.5 48,14.5 L31,15 Q27,15.5 26,18 L4,59 Q2,62.5 -2,62.5 L-8,62.5 Q-12,62 -11.5,58 L-10,20 Q-10,15.5 -15,15 L-21,15 L-47,23.5 Q-52,24.5 -51,20 L-43,0 L-51,-20 Q-52,-24.5 -47,-23.5 L-21,-15 L-15,-15 Q-10,-15.5 -10,-20 L-11.5,-58 Q-12,-62 -8,-62.5 L-2,-62.5 Q2,-62.5 4,-59 L26,-18 Q27,-15.5 31,-15 Z";
const SPEAKER =
  "M928,683 H946 L972,663.5 Q983,656 983,669 V746 Q983,759 972,751.5 L946,733 H928 Q921,733 921,726 V690 Q921,683 928,683 Z";
const CURSOR = "M0,0 L26.1,70.9 L36,63.4 L63.6,80.9 L81.1,64.2 L61.1,41.7 L69.5,26.7 Z";

function arc(cx: number, cy: number, r: number, a0: number, a1: number) {
  // angles in degrees, 0 = up, clockwise positive
  const p = (a: number) => [cx + r * Math.sin((a * Math.PI) / 180), cy - r * Math.cos((a * Math.PI) / 180)];
  const [x0, y0] = p(a0), [x1, y1] = p(a1);
  return `M${x0.toFixed(2)},${y0.toFixed(2)} A${r},${r} 0 0 1 ${x1.toFixed(2)},${y1.toFixed(2)}`;
}
function sun(cx: number, cy: number, core: number, r0: number, r1: number, w: number, color: string) {
  const rays = [];
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    rays.push(
      <line key={i} x1={cx + Math.cos(a) * r0} y1={cy + Math.sin(a) * r0} x2={cx + Math.cos(a) * r1} y2={cy + Math.sin(a) * r1} stroke={color} strokeWidth={w} strokeLinecap="round" />,
    );
  }
  return (
    <g>
      <circle cx={cx} cy={cy} r={core} fill={color} />
      {rays}
    </g>
  );
}

/* ------------------------------------------------------------------------------------------
   Component
   ------------------------------------------------------------------------------------------ */
type Press = { amt: number; vel: number; target: number; gx: number; gy: number; flash: number };

export function QuickPanel({
  toggles,
  defaultToggles,
  onTogglesChange,
  volume,
  defaultVolume = 0.6,
  onVolumeChange,
  brightness,
  defaultBrightness = 0.5,
  onBrightnessChange,
  tour = false,
  time,
  showBackground = true,
  background = "#080c1a",
  glow = "#0548e4",
  tile = "rgba(82, 88, 98, 0.6)",
  tileShade = "rgba(61, 64, 77, 0.6)",
  cellularColor = "#32cc4d",
  wifiColor = "#1474ea",
  airplaneColor = "#ff9f0a",
  focusColor = "#5e5ce6",
  accent = "#167bf8",
  knob = "#ffffff",
  iconColor = "#ffffff",
  sunColor = "#92a5ca",
  ariaLabel = "Quick settings",
  className,
  style,
}: QuickPanelProps) {
  const uid = React.useId().replace(/[^a-zA-Z0-9]/g, "");
  const reduced = useReducedMotion();

  const [innerToggles, setInnerToggles] = React.useState<QuickPanelToggles>({
    airplane: false,
    cellular: true,
    wifi: true,
    focus: false,
    ...defaultToggles,
  });
  const tg: QuickPanelToggles = { ...innerToggles, ...toggles };
  const [innerVol, setInnerVol] = React.useState(defaultVolume);
  const [innerBri, setInnerBri] = React.useState(defaultBrightness);
  const vol = clamp(volume ?? innerVol);
  const bri = clamp(brightness ?? innerBri);

  const setToggle = (k: ToggleKey) => {
    const next = { ...tg, [k]: !tg[k] };
    setInnerToggles(next);
    onTogglesChange?.(next);
  };
  const setVol = (v: number) => {
    v = clamp(v);
    setInnerVol(v);
    onVolumeChange?.(v);
  };
  const setBri = (v: number) => {
    v = clamp(v);
    setInnerBri(v);
    onBrightnessChange?.(v);
  };

  /* Live animation state (refs), redrawn through a frame counter. */
  const [, setFrame] = React.useState(0);
  const press = React.useRef({} as Record<string, Press>);
  const getPress = (k: string) => (press.current[k] ??= { amt: 0, vel: 0, target: 0, gx: 0, gy: 0, flash: 0 });
  const drag = React.useRef<null | { kind: string; id: number; grab: number; startY: number; startV: number; x: number; y: number; inside: boolean }>(null);
  const hovering = React.useRef(false);
  const visible = React.useRef(true);
  const raf = React.useRef(0);
  const last = React.useRef(0);
  const tourT = React.useRef(0);
  const rootRef = React.useRef(null as HTMLDivElement | null);
  const svgRef = React.useRef(null as SVGSVGElement | null);
  const [focusKey, setFocusKey] = React.useState<string | null>(null);

  const frozen = tour && typeof time === "number";
  const tourLive = tour && !frozen && !reduced;

  const kick = React.useCallback(() => {
    if (raf.current || typeof window === "undefined") return;
    last.current = performance.now();
    const step = (now: number) => {
      raf.current = 0;
      const dt = Math.min(0.05, (now - last.current) / 1000);
      last.current = now;
      let busy = false;
      for (const p of Object.values(press.current)) {
        if (reduced) {
          p.amt = p.target;
          p.vel = 0;
        } else {
          // light spring: settles in about 0.2 s with a small overshoot, like the reference release
          for (let i = 0; i < 4; i++) {
            const h = dt / 4;
            p.vel += ((p.target - p.amt) * 700 - p.vel * 40) * h;
            p.amt += p.vel * h;
          }
        }
        p.flash *= Math.exp(-dt / 0.06);
        if (Math.abs(p.target - p.amt) > 0.002 || Math.abs(p.vel) > 0.01 || p.flash > 0.002) busy = true;
        else {
          p.amt = p.target;
          p.vel = 0;
        }
      }
      if (tourLive && visible.current && !hovering.current) {
        tourT.current = (tourT.current + dt) % (LOOP / 30);
        busy = true;
      }
      setFrame((n) => (n + 1) % 1e6);
      if (busy && visible.current) raf.current = requestAnimationFrame(step);
    };
    raf.current = requestAnimationFrame(step);
  }, [reduced, tourLive]);

  React.useEffect(() => {
    if (tourLive) kick();
    return () => {
      if (raf.current) cancelAnimationFrame(raf.current);
      raf.current = 0;
    };
  }, [tourLive, kick]);

  React.useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = typeof IntersectionObserver !== "undefined" ? new IntersectionObserver(([e]) => {
      visible.current = e.isIntersecting && !document.hidden;
      if (visible.current) kick();
    }) : null;
    io?.observe(el);
    const vis = () => {
      visible.current = !document.hidden;
      if (visible.current) kick();
    };
    document.addEventListener("visibilitychange", vis);
    return () => {
      io?.disconnect();
      document.removeEventListener("visibilitychange", vis);
    };
  }, [kick]);

  /* ------------------------------ pointer input ------------------------------ */
  const toGrid = (e: { clientX: number; clientY: number }): [number, number] => {
    const svg = svgRef.current;
    const m = svg?.getScreenCTM();
    if (!svg || !m) return [0, 0];
    const p = svg.createSVGPoint();
    p.x = e.clientX;
    p.y = e.clientY;
    const q = p.matrixTransform(m.inverse());
    return [q.x, q.y];
  };
  const hit = (x: number, y: number): string | null => {
    for (const k of ORDER) {
      const [cx, cy] = BTN[k];
      if (Math.hypot(x - cx, y - cy) <= R) return k;
    }
    if (x >= VOL.x && x <= VOL.x + VOL.w && y >= VOL.y && y <= VOL.y + VOL.h) return "volume";
    if (x >= TR.x0 - 20 && x <= TR.x1 + 20 && Math.abs(y - TR.y) <= KNOB.lh / 2 + 10) return "brightness";
    return null;
  };
  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0) return;
    const [x, y] = toGrid(e);
    const kind = hit(x, y);
    if (!kind) return;
    e.preventDefault();
    (e.currentTarget as Element).setPointerCapture?.(e.pointerId);
    let grab = 0;
    if (kind === "brightness") {
      const fe = lerp(TR.x0, TR.x1, bri);
      const kx = clamp(fe, KMIN, KMAX);
      if (Math.abs(x - kx) <= KNOB.w / 2) grab = fe - x;
      else setBri((x - TR.x0) / (TR.x1 - TR.x0));
    }
    drag.current = { kind, id: e.pointerId, grab, startY: y, startV: vol, x, y, inside: true };
    const p = getPress(kind);
    p.target = 1;
    p.gx = x;
    p.gy = y;
    kick();
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const [x, y] = toGrid(e);
    d.x = x;
    d.y = y;
    const p = getPress(d.kind);
    p.gx = x;
    p.gy = y;
    if (d.kind === "brightness") setBri((x + d.grab - TR.x0) / (TR.x1 - TR.x0));
    else if (d.kind === "volume") setVol(d.startV - (y - d.startY) / VOL.h);
    else d.inside = Math.hypot(x - BTN[d.kind as ToggleKey][0], y - BTN[d.kind as ToggleKey][1]) <= R * 1.25;
    kick();
  };
  const endPointer = (e: React.PointerEvent, cancel = false) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    const p = getPress(d.kind);
    p.target = 0;
    if (d.kind in BTN) {
      p.flash = 0.5;
      if (!cancel && d.inside) setToggle(d.kind as ToggleKey);
    }
    kick();
  };

  const onKey = (k: string) => (e: React.KeyboardEvent) => {
    if (k in BTN) {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        setToggle(k as ToggleKey);
        const p = getPress(k);
        const [cx, cy] = BTN[k as ToggleKey];
        p.gx = cx;
        p.gy = cy;
        p.amt = Math.max(p.amt, 0.6);
        p.flash = 0.4;
        kick();
      }
      return;
    }
    const cur = k === "volume" ? vol : bri;
    const set = k === "volume" ? setVol : setBri;
    const step = e.shiftKey ? 0.1 : 0.05;
    let v: number | null = null;
    if (e.key === "ArrowUp" || e.key === "ArrowRight") v = cur + step;
    if (e.key === "ArrowDown" || e.key === "ArrowLeft") v = cur - step;
    if (e.key === "PageUp") v = cur + 0.2;
    if (e.key === "PageDown") v = cur - 0.2;
    if (e.key === "Home") v = 0;
    if (e.key === "End") v = 1;
    if (v !== null) {
      e.preventDefault();
      set(v);
    }
  };

  /* ------------------------------ frame state ------------------------------ */
  // Defaults from live input
  const pressOf = (k: string) => press.current[k] ?? { amt: 0, vel: 0, target: 0, gx: 0, gy: 0, flash: 0 };
  let briDraw = bri;
  let knobP = clamp(pressOf("brightness").amt);
  const btnFx: Record<string, { amt: number; lit: number; gx: number; gy: number; flash: number }> = {};
  for (const k of ORDER) {
    const p = pressOf(k);
    btnFx[k] = { amt: p.amt, lit: clamp(p.amt), gx: p.gx, gy: p.gy, flash: p.flash };
  }
  let cursor: null | { x: number; y: number; s: number; o: number } = null;

  if (tour && !reduced && !(hovering.current && !frozen) && !drag.current) {
    const f = ((frozen ? (time as number) : tourT.current) * 30) % LOOP;
    const [px, py] = tourPointer(f);
    // Brightness drag, frames 77 to 177
    knobP = smooth(76.5, 81.5, f) * (1 - smooth(172.5, 177.5, f));
    if (f >= 84 && f <= 170) {
      const u = (f - 84) / 2, i = Math.min(FILL.length - 2, Math.floor(u));
      briDraw = (lerp(FILL[i], FILL[i + 1], u - i) - TR.x0) / (TR.x1 - TR.x0);
    } else briDraw = 0.5;
    // Focus press, frames 209 to 291, released with the pointer off the toggle
    const settle = f > 291 && f < 297 ? -0.12 * Math.sin(((f - 291) / 6) * Math.PI) : 0;
    const q = smooth(208.5, 215.5, f) * (1 - smooth(288.5, 292, f)) + settle;
    const lit = smooth(208.5, 215.5, f) * (1 - smooth(288, 290, f));
    const flash = f > 288 && f < 293 ? 0.45 * Math.sin(((f - 288) / 5) * Math.PI) : 0;
    btnFx.focus = { amt: q, lit, gx: px, gy: py, flash };
    for (const k of ["airplane", "cellular", "wifi"]) btnFx[k] = { amt: 0, lit: 0, gx: 0, gy: 0, flash: 0 };
    const down = smooth(76.5, 80.5, f) * (1 - smooth(172.5, 178.5, f)) + smooth(208.5, 212.5, f) * (1 - smooth(288.5, 292.5, f));
    const show = smooth(58.5, 63.5, f) * clamp((308.5 - f) / 7);
    if (show > 0.001) cursor = { x: px, y: py, s: 1 - 0.1 * down, o: show };
  }

  /* ------------------------------ drawing ------------------------------ */
  const id = (s: string) => `qp${uid}${s}`;
  const tileFill = `url(#${id("tile")})`;

  const glyph = (k: ToggleKey, on: boolean) => {
    const [cx, cy] = BTN[k];
    if (k === "airplane")
      return <path d={PLANE} transform={`translate(${cx} ${cy}) rotate(-45)`} fill={iconColor} />;
    if (k === "cellular") {
      const tops = [365.5, 352, 334.5, 309.5];
      return (
        <g fill={iconColor} opacity={on ? 1 : 0.92}>
          {tops.map((t, i) => (
            <rect key={i} x={567 + i * 34.67 + (cx - 636)} y={t + (cy - 363)} width={23} height={405.5 - t} rx={11.5} />
          ))}
        </g>
      );
    }
    if (k === "wifi")
      return (
        <g fill="none" stroke={iconColor} strokeWidth={18.5} strokeLinecap="round">
          <path d={arc(cx, cy + 42, 75, -47, 47)} />
          <path d={arc(cx, cy + 42, 40, -47, 47)} />
          <circle cx={cx} cy={cy + 42} r={14.5} fill={iconColor} stroke="none" />
        </g>
      );
    return (
      <g>
        <circle cx={cx} cy={cy} r={70} fill="none" stroke={on ? iconColor : "rgba(255, 255, 255, 0.46)"} strokeWidth={15} />
        <circle cx={cx} cy={cy} r={30} fill={iconColor} />
      </g>
    );
  };

  const fillFor = (k: ToggleKey, on: boolean) => {
    if (!on) return tileFill;
    return k === "cellular" ? cellularColor : k === "wifi" ? wifiColor : k === "airplane" ? airplaneColor : focusColor;
  };

  const button = (k: ToggleKey) => {
    const [cx, cy] = BTN[k];
    const fx = btnFx[k];
    const a = fx.amt;
    let sx = 0, sy = 0;
    if (Math.abs(a) > 0.001) {
      const dx = fx.gx - cx, dy = fx.gy - cy, d = Math.hypot(dx, dy);
      if (d > 0.01) {
        const m = (28 * Math.tanh(d / 330)) / d;
        sx = dx * m * a;
        sy = dy * m * a;
      }
    }
    const s = 1 + 0.11 * a;
    let lx = (fx.gx - cx - sx) / s, ly = (fx.gy - cy - sy) / s;
    const ld = Math.hypot(lx, ly);
    const reach = Math.exp(-Math.max(0, ld * s - R) / 500);
    if (ld > R * 0.8) {
      lx *= (R * 0.8) / ld;
      ly *= (R * 0.8) / ld;
    }
    const on = tg[k];
    const focused = focusKey === k;
    return (
      <g
        key={k}
        role="switch"
        aria-checked={on}
        aria-label={LABEL[k]}
        tabIndex={0}
        onKeyDown={onKey(k)}
        onFocus={(e) => setFocusKey((e.target as Element).matches?.(":focus-visible") ? k : null)}
        onBlur={() => setFocusKey(null)}
        style={{ outline: "none", cursor: "pointer" }}
      >
        <g transform={`translate(${cx + sx} ${cy + sy}) scale(${s})`}>
          <circle r={R} fill={fillFor(k, on)} />
          {fx.lit > 0.001 || fx.flash > 0.001 ? (
            <g>
              <circle r={R} fill={HL} opacity={0.22 * (0.12 * fx.lit + fx.flash)} />
              <circle r={R} fill={`url(#${id("press" + k)})`} opacity={fx.lit * reach} />
              <radialGradient id={id("press" + k)} gradientUnits="userSpaceOnUse" cx={lx} cy={ly} r={400}>
                <stop offset="0" stopColor={HL} stopOpacity={0.300} />
                <stop offset="0.1" stopColor={HL} stopOpacity={0.271} />
                <stop offset="0.2" stopColor={HL} stopOpacity={0.199} />
                <stop offset="0.3" stopColor={HL} stopOpacity={0.119} />
                <stop offset="0.4" stopColor={HL} stopOpacity={0.058} />
                <stop offset="0.5" stopColor={HL} stopOpacity={0.023} />
                <stop offset="0.6" stopColor={HL} stopOpacity={0.008} />
                <stop offset="0.7" stopColor={HL} stopOpacity={0.002} />
                <stop offset="0.8" stopColor={HL} stopOpacity={0.000} />
                <stop offset="1" stopColor={HL} stopOpacity={0.000} />
              </radialGradient>
            </g>
          ) : null}
          <g mask={`url(#${id("rimmask")})`} fill="none" stroke={HL} opacity={1 + 0.6 * a}>
            <circle r={R} stroke="none" />
            <circle r={R - 1.5} strokeWidth={3} strokeOpacity={0.22} />
            <circle r={R - 4} strokeWidth={2} strokeOpacity={0.14} />
            <circle r={R - 6.5} strokeWidth={3} strokeOpacity={0.06} />
          </g>
          <g transform={`translate(${-cx} ${-cy})`}>{glyph(k, on)}</g>
        </g>
        {focused ? <circle cx={cx} cy={cy} r={R + 12} fill="none" stroke={knob} strokeWidth={6} opacity={0.9} /> : null}
      </g>
    );
  };

  // Volume
  const volTop = VOL.y + VOL.h * (1 - vol);
  // Brightness
  const fillEnd = lerp(TR.x0, TR.x1, briDraw);
  const kx = clamp(fillEnd, KMIN, KMAX);
  const kw = lerp(KNOB.w, KNOB.lw, knobP), kh = lerp(KNOB.h, KNOB.lh, knobP);
  const lensW = KNOB.lw * lerp(0.86, 1, knobP), lensH = KNOB.lh * lerp(0.86, 1, knobP);
  const trackRect = (fill: string, x0 = TR.x0, x1 = TR.x1) => (
    <rect x={x0} y={TR.y - TR.h / 2} width={Math.max(0, x1 - x0)} height={TR.h} rx={TR.h / 2} fill={fill} />
  );
  const fillRect = (fill: string) => (
    <rect x={TR.x0} y={TR.y - TR.h / 2} width={Math.max(TR.h, fillEnd - TR.x0)} height={TR.h} rx={TR.h / 2} fill={fill} />
  );

  // Backdrop: two named colours, mixed in code.
  const bg = showBackground
    ? {
        backgroundColor: background,
        backgroundImage: [
          `radial-gradient(ellipse 22% 30% at 0% 100%, ${mix(glow, glow, 0, 0.5)}, ${mix(glow, glow, 0, 0)})`,
          `radial-gradient(ellipse 22% 30% at 100% 100%, ${mix(glow, glow, 0, 0.5)}, ${mix(glow, glow, 0, 0)})`,
          `radial-gradient(ellipse 28% 85% at 0% 75%, ${mix(glow, glow, 0, 0.22)}, ${mix(glow, glow, 0, 0)})`,
          `radial-gradient(ellipse 28% 85% at 100% 75%, ${mix(glow, glow, 0, 0.22)}, ${mix(glow, glow, 0, 0)})`,
          `linear-gradient(180deg, ${[
            [0, 0], [35, 0.03], [45, 0.09], [55, 0.17], [65, 0.26], [72, 0.34], [80, 0.485], [90, 0.64], [100, 0.81],
          ].map(([o, t]) => `${mix(background, glow, t)} ${o}%`).join(", ")})`,
        ].join(", "),
      }
    : {};

  return (
    <div
      ref={rootRef}
      className={className}
      role="group"
      aria-label={ariaLabel}
      onPointerEnter={(e) => {
        if (e.pointerType === "mouse") hovering.current = true;
      }}
      onPointerLeave={() => {
        hovering.current = false;
        kick();
      }}
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        minHeight: 360,
        overflow: "hidden",
        touchAction: "none",
        userSelect: "none",
        WebkitUserSelect: "none",
        WebkitTapHighlightColor: "transparent",
        ...bg,
        ...style,
      }}
    >
      {showBackground ? (
        <svg aria-hidden="true" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block", opacity: 0.05, pointerEvents: "none" }}>
          {/* fine static grain so the deep gradient never bands */}
          <filter id={id("grain")} x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch" />
            <feColorMatrix type="saturate" values="0" />
          </filter>
          <rect width="100%" height="100%" filter={`url(#${id("grain")})`} />
        </svg>
      ) : null}
      <svg
        ref={svgRef}
        viewBox="0 0 1280 1280"
        preserveAspectRatio="xMidYMid meet"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={(e) => endPointer(e)}
        onPointerCancel={(e) => endPointer(e, true)}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block", overflow: "visible" }}
      >
        <defs>
          <linearGradient id={id("tile")} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={tile} />
            <stop offset="1" stopColor={tileShade} />
          </linearGradient>
          <linearGradient id={id("rimfade")} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={MASK_ON} />
            <stop offset="0.15" stopColor={MASK_ON} stopOpacity={0.5} />
            <stop offset="0.5" stopColor={MASK_ON} stopOpacity={0.08} />
            <stop offset="0.85" stopColor={MASK_ON} stopOpacity={0.5} />
            <stop offset="1" stopColor={MASK_ON} />
          </linearGradient>
          <mask id={id("rimmask")} maskContentUnits="objectBoundingBox">
            <rect width="1" height="1" fill={MASK_OFF} />
            <rect width="1" height="1" fill={`url(#${id("rimfade")})`} />
          </mask>
          <linearGradient id={id("lensrim")} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={HL} stopOpacity={0.3} />
            <stop offset="0.3" stopColor={HL} stopOpacity={0.03} />
            <stop offset="0.5" stopColor={HL} stopOpacity={0} />
            <stop offset="0.7" stopColor={HL} stopOpacity={0.03} />
            <stop offset="1" stopColor={HL} stopOpacity={0.26} />
          </linearGradient>
          <linearGradient id={id("lenssheen")} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={HL} stopOpacity={0.14} />
            <stop offset="0.28" stopColor={HL} stopOpacity={0.0} />
            <stop offset="0.75" stopColor={HL} stopOpacity={0.0} />
            <stop offset="1" stopColor={HL} stopOpacity={0.1} />
          </linearGradient>
          <clipPath id={id("vol")}>
            <rect x={VOL.x} y={VOL.y} width={VOL.w} height={VOL.h} rx={VOL.w / 2} />
          </clipPath>
          <clipPath id={id("lens")}>
            <rect x={kx - lensW / 2} y={TR.y - lensH / 2} width={lensW} height={lensH} rx={lensH / 2} />
          </clipPath>
          <filter id={id("soft")} x="-10%" y="-20%" width="120%" height="140%">
            <feGaussianBlur stdDeviation="1.1" />
          </filter>
          <filter id={id("cur")} x="-30%" y="-30%" width="160%" height="160%">
            <feDropShadow dx="0" dy="1.5" stdDeviation="2.4" floodColor={CURSOR_SHADOW} floodOpacity="0.45" />
          </filter>
        </defs>

        {ORDER.map(button)}

        {/* Volume */}
        <g
          role="slider"
          aria-label="Volume"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(vol * 100)}
          aria-orientation="vertical"
          tabIndex={0}
          onKeyDown={onKey("volume")}
          onFocus={(e) => setFocusKey((e.target as Element).matches?.(":focus-visible") ? "volume" : null)}
          onBlur={() => setFocusKey(null)}
          style={{ outline: "none", cursor: "ns-resize" }}
        >
          <g clipPath={`url(#${id("vol")})`}>
            <rect x={VOL.x} y={VOL.y} width={VOL.w} height={VOL.h} fill={tileFill} />
            <rect x={VOL.x} y={volTop} width={VOL.w} height={VOL.y + VOL.h - volTop} fill={knob} opacity={0.912} />
          </g>
          <g mask={`url(#${id("rimmask")})`} fill="none" stroke={HL}>
            <rect x={VOL.x} y={VOL.y} width={VOL.w} height={VOL.h} stroke="none" />
            {[[1.5, 3, 0.22], [4, 2, 0.14], [6.5, 3, 0.06]].map(([i, w, o]) => (
              <rect key={i} x={VOL.x + i} y={VOL.y + i} width={VOL.w - 2 * i} height={VOL.h - 2 * i} rx={(VOL.w - 2 * i) / 2} strokeWidth={w} strokeOpacity={o} />
            ))}
          </g>
          <g fill={accent}>
            <path d={SPEAKER} />
            <path d={arc(983, 707.5, 27, 40, 140)} fill="none" stroke={accent} strokeWidth={13.5} strokeLinecap="round" opacity={0.3 + 0.7 * smooth(0, 0.12, vol)} />
            <path d={arc(968, 707.5, 59.5, 51, 129)} fill="none" stroke={accent} strokeWidth={13.5} strokeLinecap="round" opacity={0.3 + 0.7 * smooth(0.3, 0.45, vol)} />
          </g>
          {focusKey === "volume" ? (
            <rect x={VOL.x - 12} y={VOL.y - 12} width={VOL.w + 24} height={VOL.h + 24} rx={(VOL.w + 24) / 2} fill="none" stroke={knob} strokeWidth={6} opacity={0.9} />
          ) : null}
        </g>

        {/* Brightness */}
        <g
          role="slider"
          aria-label="Brightness"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(bri * 100)}
          tabIndex={0}
          onKeyDown={onKey("brightness")}
          onFocus={(e) => setFocusKey((e.target as Element).matches?.(":focus-visible") ? "brightness" : null)}
          onBlur={() => setFocusKey(null)}
          style={{ outline: "none", cursor: "ew-resize" }}
        >
          {sun(187, 979, 12, 21.75, 27.25, 5.5, sunColor)}
          {sun(1075.5, 979.5, 15.5, 28, 35, 8, sunColor)}
          {trackRect("rgba(255, 255, 255, 0.17)")}
          {fillRect(accent)}
          {knobP < 0.999 ? (
            <rect x={kx - kw / 2} y={TR.y - kh / 2} width={kw} height={kh} rx={kh / 2} fill={knob} opacity={1 - knobP} />
          ) : null}
          {knobP > 0.001 ? (
            <g opacity={knobP}>
              <g clipPath={`url(#${id("lens")})`}>
                <rect x={kx - lensW / 2} y={TR.y - lensH / 2} width={lensW} height={lensH} fill="rgba(14, 110, 251, 0.3)" />
                {trackRect("rgba(255, 255, 255, 0.1)")}
                {fillRect("rgba(48, 200, 255, 0.38)")}
                <rect x={kx - lensW / 2} y={TR.y - lensH / 2} width={lensW} height={lensH} fill={`url(#${id("lenssheen")})`} />
              </g>
              <rect x={kx - lensW / 2 + 1.5} y={TR.y - lensH / 2 + 1.5} width={lensW - 3} height={lensH - 3} rx={(lensH - 3) / 2} fill="none" stroke={`url(#${id("lensrim")})`} strokeWidth={3.5} filter={`url(#${id("soft")})`} />
            </g>
          ) : null}
          {focusKey === "brightness" ? (
            <rect x={kx - KNOB.w / 2 - 10} y={TR.y - KNOB.h / 2 - 10} width={KNOB.w + 20} height={KNOB.h + 20} rx={(KNOB.h + 20) / 2} fill="none" stroke={knob} strokeWidth={6} opacity={0.9} />
          ) : null}
        </g>

        {cursor ? (
          <g transform={`translate(${cursor.x - 3} ${cursor.y - 2}) scale(${cursor.s})`} filter={`url(#${id("cur")})`} opacity={cursor.o} pointerEvents="none">
            <path d={CURSOR} fill={CURSOR_INK} stroke={CURSOR_EDGE} strokeWidth={14.5} strokeLinejoin="round" paintOrder="stroke" />
          </g>
        ) : null}
      </svg>
    </div>
  );
}

export default QuickPanel;
