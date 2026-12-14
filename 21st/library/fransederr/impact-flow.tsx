"use client";

/**
 * Impact Flow — one slider, and you watch the change travel through everything it affects.
 *
 * You describe the metrics as data; the component lays them out as a left-to-right diagram
 * (columns by dependency, symmetric fans), draws weighted wires between them and, when the slider
 * moves, sends a soft light from the slider thumb along the wires. Each number changes at the
 * moment the light reaches it.
 *
 *   const input = { id: "coverage", label: "Automation coverage", min: 0, max: 100, defaultValue: 60,
 *                   format: (v) => `${Math.round(v)}%` };
 *   const nodes = [
 *     { id: "automated", label: "Tasks automated", from: ["coverage"], calc: (v) => 500 * v.coverage / 100 },
 *     { id: "hours", label: "Hours saved", from: ["automated"], calc: (v) => v.automated * 0.25,
 *       format: (n) => `${n.toFixed(1)} h` },
 *     { id: "savings", label: "Monthly savings", from: ["hours", "automated"], minus: ["automated"], primary: true,
 *       calc: (v) => v.hours * 30 - v.automated * 0.5, format: (n) => `$${Math.round(n).toLocaleString()}` },
 *   ];
 *   <div style={{ height: 560 }}><ImpactFlow input={input} nodes={nodes} /></div>
 *
 * - `calc` gets every value computed so far (the input and all nodes it depends on) and returns a number.
 *   A node may depend on any earlier node or on the input; the order in the array does not matter.
 * - `minus` marks wires that take something away (drawn dashed).
 * - `primary` makes one node the headline result (large number).
 * - A formula that returns NaN / Infinity or throws shows "—" instead of breaking the drawing.
 *   Data mistakes (unknown id in `from`, a circular dependency, duplicate ids) throw a clear
 *   "[ImpactFlow] …" error.
 * - The diagram is one horizontal layout. When the box is narrower than `designWidth` the whole
 *   diagram scales down like a picture. For a phone-first vertical layout, swap the x/y axes in
 *   `layout()` and `routeEdges()` — data, formulas, light and themes stay the same.
 * - The component fills its parent: give the parent a height (min-height 360px).
 *
 * Theming: theme="auto" (default) is transparent and follows shadcn's --foreground / --background /
 * --muted-foreground and a `.dark` ancestor. theme="light" / "dark" use the built-in palette and paint
 * their own background. Font: Geist by default (falls back to the system font if it is not loaded).
 *
 * Accessibility: the slider is a native range input (mouse, touch, keyboard), with a visible focus ring
 * and aria-valuetext; the headline result is announced when the slider is released;
 * prefers-reduced-motion turns the light off and shows values at once.
 *
 * Dependencies: none besides React.
 */

import * as React from "react";

/* ───────────────────────── types ───────────────────────── */

export type ImpactFlowValues = Record<string, number>;

export interface ImpactFlowInput {
  /** Key of the input in `calc` values, e.g. "coverage" → `v.coverage`. */
  id: string;
  label: string;
  min: number;
  max: number;
  /** Slider step. Default 1. */
  step?: number;
  /** Starting value when `value` is not controlled. Default: the middle of the range. */
  defaultValue?: number;
  /** How the input value is printed. Default: rounded number. */
  format?: (value: number) => string;
}

export interface ImpactFlowNode {
  id: string;
  label: string;
  /** Ids this metric is computed from: the input id and/or other node ids. */
  from: string[];
  /** Computes the metric from the values computed so far. */
  calc: (values: ImpactFlowValues) => number;
  /** How the value is printed. Default: rounded number with thousands separators. */
  format?: (value: number) => string;
  /** The headline result: large number. */
  primary?: boolean;
  /** Ids from `from` whose wire means "subtracts" — drawn dashed. */
  minus?: string[];
}

export type ImpactFlowTheme = "light" | "dark" | "auto";

export interface ImpactFlowProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children" | "defaultValue" | "onChange"> {
  input: ImpactFlowInput;
  nodes: ImpactFlowNode[];
  /** Sets the slider from outside (e.g. a Reset button). The slider still moves freely by hand. */
  value?: number;
  /** Called on every slider move with the new input value. */
  onValueChange?: (value: number, values: ImpactFlowValues) => void;
  /** Called when the slider is released (or a key press ends). */
  onValueCommit?: (value: number, values: ImpactFlowValues) => void;
  /** "auto" follows the shadcn theme and is transparent; "light" / "dark" paint their own background. */
  theme?: ImpactFlowTheme;
  /** Speed of the light, 1 = 150 ms per column. */
  speed?: number;
  /** Below this width (px) the whole diagram scales down. Default 1100. */
  designWidth?: number;
  /** Send one wave of light shortly after mount. Default true. */
  intro?: boolean;
  /** Change it to send a wave of light again. */
  replayKey?: number;
  /** Font stack for labels and numbers. */
  fontFamily?: string;
  /** Accessible name of the diagram. */
  label?: string;
}

/* ───────────────────────── styles ───────────────────────── */

const STYLE_ID = "impact-flow-styles";
const LIGHT = "--if-bg:#fafafa;--if-fg:#0a0a0a;--if-muted:#71717a;--if-faint:#a1a1aa;--if-line:#c4c4c9;";
const DARK = "--if-bg:#09090b;--if-fg:#fafafa;--if-muted:#a1a1aa;--if-faint:#71717a;--if-line:#3f3f46;";
// theme="auto": shadcn variables, hsl(var(--…)); the fallbacks are the built-in palette (no shadcn theme on the page).
// Tailwind 4 themes store full colors (oklch) in these variables — applyAutoTheme() below reads those and sets them directly.
const themeTokens = (fg: string, bg: string, muted: string) => {
  const F = `hsl(var(--foreground, ${fg}))`, B = `hsl(var(--background, ${bg}))`;
  return `--if-fg:${F};--if-bg:${B};--if-muted:hsl(var(--muted-foreground, ${muted}));` +
    `--if-faint:color-mix(in srgb, ${F} 40%, ${B});--if-line:color-mix(in srgb, ${F} 22%, ${B});`;
};
const THUMB = "-webkit-appearance:none;appearance:none;width:16px;height:16px;border:0;border-radius:50%;background:transparent;";

const FLOW_CSS = `
.iflow{${LIGHT}position:relative;width:100%;height:100%;min-height:360px;overflow:hidden;color:var(--if-fg);font-family:var(--if-font);font-size:14px;line-height:normal;-webkit-font-smoothing:antialiased;text-align:left}
.iflow[data-theme=dark]{${DARK}}
.iflow[data-theme=auto]{${themeTokens("0 0% 3.9%", "0 0% 98%", "240 3.8% 46.1%")}}
.dark .iflow[data-theme=auto]{${themeTokens("0 0% 98%", "240 10% 3.9%", "240 5% 64.9%")}}
.iflow[data-theme=light],.iflow[data-theme=dark]{background:var(--if-bg)}
.iflow-canvas{position:absolute;left:0;top:0;transform-origin:0 0}
.iflow-canvas>svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none;display:block;max-width:none}
.iflow .if-edge{fill:none;stroke:var(--if-line);stroke-linecap:round;transition:stroke .3s}
.iflow .if-edge.is-solid{stroke:none}
.iflow .if-edge.is-minus{stroke-dasharray:2 5}
.iflow .if-edge.is-lit{stroke:var(--if-faint)}
.iflow .if-wire{fill:var(--if-line);stroke:none;transition:fill .3s}
.iflow .if-wire.is-lit{fill:var(--if-faint)}
.iflow .if-comet path{fill:var(--if-fg);stroke:none}
.iflow .if-dot{fill:var(--if-bg);stroke:var(--if-fg);stroke-width:1.25}
.iflow .if-trk{fill:none;stroke-width:2;stroke-linecap:butt}
.iflow .if-trk.is-bg{stroke:var(--if-line)}
.iflow .if-trk.is-fg{stroke:var(--if-fg);stroke-linecap:round}
.iflow .if-knob-ring{fill:var(--if-bg);stroke:var(--if-fg);stroke-width:1}
.iflow .if-knob{fill:var(--if-fg)}
.iflow .if-knob-focus{fill:none;stroke:var(--if-fg);stroke-width:2;opacity:0}
.iflow svg.is-focus .if-knob-focus{opacity:1}
.iflow .if-node{position:absolute;left:0;top:0;display:flex;flex-direction:column;gap:3px;margin:0;padding:0;white-space:nowrap;box-sizing:content-box}
.iflow .if-lbl{font-size:12px;color:var(--if-muted);letter-spacing:-.005em;transition:color .2s}
.iflow .if-val{align-self:flex-start;font-size:26px;font-weight:400;letter-spacing:-.035em;line-height:1.05;font-variant-numeric:tabular-nums}
.iflow .if-node.is-hot .if-lbl{color:var(--if-fg)}
.iflow .if-node.is-primary .if-val{font-size:60px;font-weight:300;letter-spacing:-.055em}
.iflow .if-node.is-primary .if-lbl{font-size:13px}
.iflow .if-node.is-input{width:200px;gap:6px}
.iflow .if-node.is-input .if-val{font-size:40px;font-weight:300;letter-spacing:-.05em}
.iflow input.if-range{${THUMB.replace("width:16px;height:16px;", "")}display:block;width:100%;height:22px;margin:2px;padding:0;background:transparent;cursor:pointer;opacity:0;outline:none;touch-action:pan-y}
.iflow input.if-range::-webkit-slider-runnable-track{height:2px;background:transparent;border:0}
.iflow input.if-range::-webkit-slider-thumb{${THUMB}margin-top:-7px}
.iflow input.if-range::-moz-range-track{height:2px;background:transparent;border:0}
.iflow input.if-range::-moz-range-thumb{${THUMB}}
.iflow .if-error{position:absolute;inset:0;display:grid;place-items:center;padding:24px;font:13px/1.5 ui-monospace,SFMono-Regular,Menlo,monospace;color:var(--if-muted)}
.iflow .if-sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
`;

function useFlowStyles() {
  React.useInsertionEffect(() => {
    if (typeof document === "undefined" || document.getElementById(STYLE_ID)) return;
    const el = document.createElement("style");
    el.id = STYLE_ID;
    el.textContent = FLOW_CSS;
    document.head.appendChild(el);
  }, []);
}

/* ───────────────────────── data checks ───────────────────────── */

function validate(input: ImpactFlowInput, list: ImpactFlowNode[]) {
  const fail = (m: string): never => { throw new Error("[ImpactFlow] " + m); };
  if (!input || !Array.isArray(list)) fail("expected an `input` object and a `nodes` array");
  if (!(input.max > input.min)) fail(`input "${input.id}": max must be greater than min`);
  if (!list.length) fail("`nodes` is empty");
  const ids = new Set([input.id]);
  for (const n of list) {
    if (!n.id) fail("every node needs an id");
    if (ids.has(n.id)) fail(`duplicate id "${n.id}"`);
    ids.add(n.id);
  }
  for (const n of list) {
    if (!Array.isArray(n.from) || !n.from.length) fail(`node "${n.id}": "from" must list at least one id`);
    for (const f of n.from) if (!ids.has(f)) fail(`node "${n.id}" depends on unknown id "${f}"`);
    if (typeof n.calc !== "function") fail(`node "${n.id}": "calc" must be a function`);
    for (const m of n.minus || []) if (!n.from.includes(m)) fail(`node "${n.id}": minus "${m}" is not in its "from"`);
  }
  const map: Record<string, ImpactFlowNode> = Object.fromEntries(list.map(n => [n.id, n]));
  const state: Record<string, number> = {};
  const visit = (id: string, path: string[]) => {
    if (state[id] === 2 || !map[id]) return;
    if (state[id] === 1) fail("circular dependency: " + [...path, id].join(" → "));
    state[id] = 1;
    for (const f of map[id].from) visit(f, [...path, id]);
    state[id] = 2;
  };
  list.forEach(n => visit(n.id, []));
}

/* ───────────────────────── engine ─────────────────────────
   Plain DOM + SVG, driven from React effects. All geometry is computed here:
   columns by dependency depth, rows on a half-step grid, wires as filled ribbons that share their
   width where they fork, and the light ("comet") that runs along them. */

const NS = "http://www.w3.org/2000/svg";
const COMET_N = 12;
const nf = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
const defaultFormat = (n: number) => nf.format(Math.round(n));
const fin = (x: number) => Number.isFinite(x);
const smooth = (x: number) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };

interface Cfg {
  input: ImpactFlowInput;
  nodes: ImpactFlowNode[];
  speed: number;
  designWidth: number;
  onInput: (v: number, all: ImpactFlowValues) => void;
  onCommit: (v: number, all: ImpactFlowValues) => void;
}

interface FNode {
  id: string;
  label: string;
  from: string[];
  calc: (v: ImpactFlowValues) => number;
  format: (v: number) => string;
  primary?: boolean;
  minus?: string[];
  isInput?: boolean;
  range?: { min: number; max: number };
}
interface Smp { t: number; x: number; y: number; nx: number; ny: number }
interface Group { list: Edge[]; R: number }
interface Tile { w: number; off: number }
interface Edge {
  from: string;
  to: string;
  minus: boolean;
  path: SVGPathElement;
  rib?: SVGPathElement;
  pulse: SVGPathElement;
  comet: SVGGElement;
  slices: SVGPathElement[];
  len: number;
  seg: number;
  smp: Smp[] | null;
  g0: Group | { R: number } | null;
  g1: Group | { R: number } | null;
  tl?: { w: number; a?: Tile; b?: Tile };
}
interface Geo { k: number; x: number; y: number; h: number; ay: number; w: number; vw: number }
interface Els { node: HTMLDivElement; val: HTMLSpanElement; dot?: SVGCircleElement; odot?: SVGCircleElement }

export interface FlowEngine {
  setValue: (v: number) => void;
  replay: () => void;
  relayout: () => void;
  destroy: () => void;
}

function createFlow(host: HTMLDivElement, getCfg: () => Cfg): FlowEngine {
  const reduced = typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const cfg0 = getCfg();
  // read live, so speed and designWidth can change without rebuilding the diagram
  const STEP = () => 150 / Math.max(0.1, getCfg().speed || 1);
  const IN = cfg0.input;
  const inMin = IN.min, inMax = IN.max;

  // live functions (formulas and formats may be re-created on every render; the latest ones are used)
  const fnOf = (id: string) => getCfg().nodes.find(n => n.id === id);
  const fmtIn = (v: number) => (getCfg().input.format || defaultFormat)(v);

  const canvas = document.createElement("div");
  canvas.className = "iflow-canvas";
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("aria-hidden", "true");
  canvas.append(svg);
  const live = document.createElement("div");
  live.className = "if-sr";
  live.setAttribute("aria-live", "polite");
  host.append(canvas, live);

  const topo = (list: ImpactFlowNode[]) => {
    const out: ImpactFlowNode[] = [], seen = new Set<string>(), map = Object.fromEntries(list.map(n => [n.id, n]));
    const visit = (n: ImpactFlowNode) => { if (seen.has(n.id)) return; seen.add(n.id); for (const f of n.from) if (map[f]) visit(map[f]); out.push(n); };
    list.forEach(visit);
    return out;
  };

  const nodes: FNode[] = topo(cfg0.nodes).map(n => ({
    id: n.id, label: n.label, from: n.from, primary: n.primary, minus: n.minus,
    calc: v => (fnOf(n.id) || n).calc(v),
    format: x => ((fnOf(n.id) || n).format || defaultFormat)(x),
  }));
  const inputNode: FNode = { id: IN.id, label: IN.label, from: [], isInput: true, calc: () => 0, format: fmtIn };
  const byId: Record<string, FNode> = { [IN.id]: inputNode };
  nodes.forEach(n => (byId[n.id] = n));

  const evaluate = (x: number): ImpactFlowValues => {
    const v: ImpactFlowValues = { [IN.id]: x };
    for (const n of nodes) { let r: number; try { r = +n.calc(v); } catch { r = NaN; } v[n.id] = r; }
    return v;
  };
  const fmt = (n: FNode, x: number) => { if (!fin(x)) return "—"; try { return n.format(x); } catch { return "—"; } };

  const depth: Record<string, number> = { [IN.id]: 0 };
  for (const n of nodes) depth[n.id] = 1 + Math.max(...n.from.map(f => depth[f]));
  const maxDepth = Math.max(...Object.values(depth));
  const edges: Edge[] = [];
  const mk = <T extends SVGElement>(tag: string, cls: string) => { const e = document.createElementNS(NS, tag) as T; e.setAttribute("class", cls); svg.append(e); return e; };
  for (const n of nodes) for (const f of n.from) {
    const minus = (n.minus || []).includes(f);
    edges.push({ from: f, to: n.id, minus, path: null!, pulse: null!, comet: null!, slices: [], len: 0, seg: 0, smp: null, g0: null, g1: null });
  }
  // value ranges over the whole slider, for wire thickness
  const range: Record<string, { min: number; max: number }> = {};
  for (let i = 0; i <= 40; i++) {
    const v = evaluate(inMin + ((inMax - inMin) * i) / 40);
    for (const id in v) {
      const r = range[id] || (range[id] = { min: Infinity, max: -Infinity });
      if (!fin(v[id])) continue;
      r.min = Math.min(r.min, v[id]);
      r.max = Math.max(r.max, v[id]);
    }
  }
  for (const id in byId) byId[id].range = range[id];
  const norm = (id: string, x: number) => { const r = byId[id].range; return !r || !fin(x) || !(r.max - r.min > 1e-9) ? 0 : (x - r.min) / (r.max - r.min); };

  const clampIn = (x: number) => Math.min(inMax, Math.max(inMin, x));
  let inputVal = clampIn(IN.defaultValue ?? (inMin + inMax) / 2);
  const v0 = evaluate(inputVal);
  const shown: ImpactFlowValues = { ...v0 }, target: ImpactFlowValues = { ...v0 }, arrived: Record<string, number> = {};
  const pulses: number[] = [], pending: { at: number; id: string; val: number }[] = [];
  let raf = 0, last = 0, lastEmit = -1e9, hoverId: string | null = null, dead = false;

  // ---------- DOM ----------
  const el: Record<string, Els> = {};
  for (const e of edges) { e.path = mk<SVGPathElement>("path", "if-edge" + (e.minus ? " is-minus" : " is-solid")); if (!e.minus) e.rib = mk<SVGPathElement>("path", "if-wire"); }
  for (const e of edges) { e.pulse = mk<SVGPathElement>("path", "if-edge"); e.pulse.style.display = "none"; }
  for (const e of edges) {
    e.comet = mk<SVGGElement>("g", "if-comet");
    e.slices = Array.from({ length: COMET_N }, () => { const p = document.createElementNS(NS, "path"); e.comet.append(p); return p; });
  }
  const TRK = {
    bg: mk<SVGLineElement>("line", "if-trk is-bg"), fg: mk<SVGLineElement>("line", "if-trk is-fg"),
    focus: mk<SVGCircleElement>("circle", "if-knob-focus"), ring: mk<SVGCircleElement>("circle", "if-knob-ring"), knob: mk<SVGCircleElement>("circle", "if-knob"),
  };
  let slider: HTMLInputElement = null!;
  for (const n of [inputNode, ...nodes]) {
    const node = document.createElement("div");
    node.className = "if-node" + (n.isInput ? " is-input" : "") + (n.primary ? " is-primary" : "");
    const lbl = document.createElement("span");
    lbl.className = "if-lbl";
    lbl.textContent = n.label;
    const val = document.createElement("span");
    val.className = "if-val";
    node.append(lbl, val);
    if (n.isInput) {
      slider = document.createElement("input");
      slider.type = "range";
      slider.className = "if-range";
      slider.min = String(inMin);
      slider.max = String(inMax);
      slider.step = String(IN.step ?? 1);
      slider.value = String(inputVal);
      slider.setAttribute("aria-label", n.label);
      node.append(slider);
      val.setAttribute("aria-hidden", "true");
    } else {
      node.addEventListener("pointerenter", () => { hoverId = n.id; paint(performance.now()); });
      node.addEventListener("pointerleave", () => { hoverId = null; paint(performance.now()); });
    }
    canvas.append(node);
    el[n.id] = { node, val };
    if (!n.isInput) {
      const dot = mk<SVGCircleElement>("circle", "if-dot");
      dot.setAttribute("r", "3.5");
      el[n.id].dot = dot;
      // an exit point, mirroring the entry point: wires leave from it instead of growing out of empty space
      if (edges.some(e => e.from === n.id)) { const o = mk<SVGCircleElement>("circle", "if-dot"); o.setAttribute("r", "3.5"); el[n.id].odot = o; }
    }
  }
  const setValueText = () => slider.setAttribute("aria-valuetext", fmt(inputNode, inputVal));
  setValueText();

  // ---------- layout: columns by dependency depth; rows follow the parents ----------
  let G: Record<string, Geo> = {}, colOut: number[] = [];
  let LAY: { scale: number; colX: number[]; H: number; thumbX: number; trunk: number; trackEnd: () => number } = { scale: 1, colX: [], H: 0, thumbX: 0, trunk: 0, trackEnd: () => 0 };
  let RES: Record<string, number> = {};
  let FLAT: Record<string, number> = {};
  const DOT = 16; // dot + gap before text

  function layout() {
    const PAD = 24; // breathing room on the left and right of the diagram
    const SW = host.clientWidth - PAD * 2, SH = host.clientHeight;
    if (SW <= 0 || !SH) return;
    canvas.style.left = PAD + "px";
    const scale = Math.min(1, SW / (getCfg().designWidth || 1100));
    const W = SW / scale, H = SH / scale;
    canvas.style.width = W + "px";
    canvas.style.height = H + "px";
    canvas.style.transform = scale < 1 ? `scale(${scale})` : "";
    LAY.scale = scale;
    const all = [inputNode, ...nodes];
    // every number gets the width of its widest value over the whole range, so wires never jump
    for (const n of all) {
      const v = el[n.id].val;
      if (!n.isInput && !RES[n.id]) {
        v.style.minWidth = "";
        // digits are tabular (all the same width), so only the distinct shapes of the strings are measured
        const shapes = new Set<string>();
        for (let i = 0; i <= 60; i++) shapes.add(fmt(n, evaluate(inMin + ((inMax - inMin) * i) / 60)[n.id]).replace(/\d/g, "0"));
        let widest = 0;
        for (const t of shapes) {
          v.textContent = t;
          widest = Math.max(widest, v.getBoundingClientRect().width / (LAY.scale || 1));
        }
        RES[n.id] = Math.ceil(widest);
      }
      if (RES[n.id]) v.style.minWidth = RES[n.id] + "px";
      v.textContent = fmt(n, shown[n.id]);
    }
    const cols: FNode[][] = Array.from({ length: maxDepth + 1 }, () => []);
    all.forEach(n => cols[depth[n.id]].push(n));
    const colW = cols.map((c, k) => Math.max(...c.map(n => el[n.id].node.offsetWidth)) + (k ? DOT : 0));
    const Wc = Math.min(W - 24, 1240), ox = (W - 24 - Wc) / 2;
    const gap = (Wc - colW.reduce((a, b) => a + b, 0)) / maxDepth;
    let x = ox;
    const colX = colW.map(w => { const r = x; x += w + gap; return r; });
    colOut = colX.map((cx, k) => cx + colW[k] + (k ? 16 : 28)); // one shared start line per column
    const top = 18, bottom = H - 18, mid = top + (bottom - top) * 0.5;
    // every node has one anchor height: the slider track for the input, the middle of the number for the rest
    const anchorOf = (n: FNode) => {
      const e = el[n.id];
      if (n.isInput) return slider.offsetTop + slider.offsetHeight / 2;
      const v = e.val, fs = parseFloat(getComputedStyle(v).fontSize);
      return v.offsetTop + v.offsetHeight / 2 + fs * 0.04; // optical centre of the digits
    };
    // rows on a half-step grid: a parent's children in the next column fan out symmetrically around it
    // (2 children → ±1, 3 → −2, 0, +2); a node with no fanning parent takes the mean row of its parents.
    // Sibling order is the only free choice: it starts from the data order and is then improved by
    // swapping nodes inside a column while that removes wire crossings.
    const pri: Record<string, number> = {};
    all.forEach((n, i) => (pri[n.id] = i));
    const rowsFor = () => {
      const row: Record<string, number> = { [IN.id]: 0 };
      for (let k = 1; k <= maxDepth; k++) {
        const col = cols[k], cand: Record<string, number[]> = {};
        const meanParents = (n: FNode) => n.from.reduce((s, f) => s + row[f], 0) / n.from.length;
        for (const p of cols[k - 1]) {
          const kids = col.filter(n => n.from.includes(p.id));
          if (kids.length < 2) continue;
          kids.sort((a, b) => meanParents(a) - meanParents(b) || pri[a.id] - pri[b.id]);
          kids.forEach((n, i) => (cand[n.id] = cand[n.id] || []).push(row[p.id] + (2 * i - (kids.length - 1))));
        }
        for (const n of col) row[n.id] = cand[n.id] ? cand[n.id].reduce((a, b) => a + b, 0) / cand[n.id].length : Math.round(meanParents(n));
        const sorted = [...col].sort((a, b) => row[a.id] - row[b.id] || pri[a.id] - pri[b.id]);
        for (let i = 1; i < sorted.length; i++) row[sorted[i].id] = Math.max(row[sorted[i].id], row[sorted[i - 1].id] + 2);
      }
      return row;
    };
    const crossings = (row: Record<string, number>) => {
      const seg = edges.map(e => [depth[e.from], row[e.from], depth[e.to], row[e.to], e.from, e.to] as const);
      const side = (ax: number, ay: number, bx: number, by: number, cx: number, cy: number) => Math.sign((bx - ax) * (cy - ay) - (by - ay) * (cx - ax));
      let c = 0;
      for (let i = 0; i < seg.length; i++) for (let j = i + 1; j < seg.length; j++) {
        const a = seg[i], b = seg[j];
        if (a[4] === b[4] || a[5] === b[5] || a[5] === b[4] || a[4] === b[5]) continue;
        if (Math.max(a[0], b[0]) >= Math.min(a[2], b[2])) continue;
        if (side(a[0], a[1], a[2], a[3], b[0], b[1]) * side(a[0], a[1], a[2], a[3], b[2], b[3]) < 0 &&
          side(b[0], b[1], b[2], b[3], a[0], a[1]) * side(b[0], b[1], b[2], b[3], a[2], a[3]) < 0) c++;
      }
      return c;
    };
    let row = rowsFor(), best = crossings(row);
    for (let pass = 0; pass < 6 && best > 0; pass++) {
      let improved = false;
      for (const col of cols) for (let i = 0; i < col.length; i++) for (let j = i + 1; j < col.length; j++) {
        const a = col[i].id, b = col[j].id;
        [pri[a], pri[b]] = [pri[b], pri[a]];
        const r = rowsFor(), c = crossings(r);
        if (c < best) { best = c; row = r; improved = true; } else [pri[a], pri[b]] = [pri[b], pri[a]];
      }
      if (!improved) break;
    }
    const rows = Object.values(row), span = Math.max(1, Math.max(...rows) - Math.min(...rows));
    const unit = Math.min(170, ((bottom - top) * 0.82) / span);
    G = {};
    for (const n of all) {
      const k = depth[n.id], h = el[n.id].node.offsetHeight, ay = mid + row[n.id] * unit, off = anchorOf(n);
      G[n.id] = { k, x: colX[k], y: ay - off, h, ay, w: el[n.id].node.offsetWidth, vw: el[n.id].val.offsetWidth };
    }
    // centre the whole diagram vertically
    const ys = Object.values(G), y0 = Math.min(...ys.map(g => g.y)), y1 = Math.max(...ys.map(g => g.y + g.h));
    const dy = mid - (y0 + y1) / 2;
    for (const g of ys) { g.y += dy; g.ay += dy; }
    for (const n of all) {
      const g = G[n.id];
      el[n.id].node.style.transform = `translate(${g.x + (g.k ? DOT : 0)}px, ${g.y}px)`;
      const d = el[n.id].dot;
      if (d) { d.setAttribute("cx", String(g.x)); d.setAttribute("cy", String(g.ay)); }
    }
    LAY = { ...LAY, colX, H };
    routeEdges();
    for (const n of nodes) {
      const o = el[n.id].odot;
      if (o) { const g = G[n.id]; o.setAttribute("cx", String(g.x + 16 + g.vw + 16)); o.setAttribute("cy", String(g.ay)); }
    }
  }

  // polyline approximation of a path made of cubic (8 numbers) and straight (4 numbers) segments, with lookup by arc length
  function flatten(segs: number[][]) {
    const xs: number[] = [], ys: number[] = [], ls: number[] = [];
    let len = 0;
    const push = (x: number, y: number) => { if (xs.length) len += Math.hypot(x - xs[xs.length - 1], y - ys[ys.length - 1]); xs.push(x); ys.push(y); ls.push(len); };
    segs.forEach((c, i) => {
      if (i === 0) push(c[0], c[1]);
      if (c.length === 4) { push(c[2], c[3]); return; }
      const N = 160;
      for (let k = 1; k <= N; k++) {
        const t = k / N, u = 1 - t;
        push(u * u * u * c[0] + 3 * u * u * t * c[2] + 3 * u * t * t * c[4] + t * t * t * c[6], u * u * u * c[1] + 3 * u * u * t * c[3] + 3 * u * t * t * c[5] + t * t * t * c[7]);
      }
    });
    const at = (d: number) => {
      d = Math.max(0, Math.min(len, d));
      let lo = 0, hi = ls.length - 1;
      while (hi - lo > 1) { const m = (lo + hi) >> 1; if (ls[m] < d) lo = m; else hi = m; }
      const f = (d - ls[lo]) / (ls[hi] - ls[lo] || 1);
      return { x: xs[lo] + (xs[hi] - xs[lo]) * f, y: ys[lo] + (ys[hi] - ys[lo]) * f };
    };
    return { len, at };
  }

  function directIsClear(x0: number, y0: number, x1: number, y1: number, e: Edge) {
    // sample the plain curve; true when it touches no node other than its own two ends
    const dx = (x1 - x0) * 0.5;
    for (let i = 1; i < 40; i++) {
      const t = i / 40, u = 1 - t;
      const x = u * u * u * x0 + 3 * u * u * t * (x0 + dx) + 3 * u * t * t * (x1 - dx) + t * t * t * x1;
      const y = u * u * u * y0 + 3 * u * u * t * y0 + 3 * u * t * t * y1 + t * t * t * y1;
      for (const id in G) {
        if (id === e.from || id === e.to) continue;
        const g = G[id], left = g.x - 10, right = g.x + (g.k ? 16 : 0) + g.w + 10;
        if (x > left && x < right && y > g.y - 12 && y < g.y + g.h + 12) return false;
      }
    }
    return true;
  }

  function commonGap(cols: number[], want: number, H: number) {
    let inter = [[0, H]];
    for (const k of cols) {
      const rects = Object.values(G).filter(g => g.k === k).map(g => [g.y - 12, g.y + g.h + 12]).sort((a, b) => a[0] - b[0]);
      const free: number[][] = [];
      let cur = 0;
      for (const [s0, s1] of rects) { if (s0 > cur) free.push([cur, s0]); cur = Math.max(cur, s1); }
      free.push([cur, H]);
      const next: number[][] = [];
      for (const [a0, a1] of inter) for (const [b0, b1] of free) { const lo = Math.max(a0, b0), hi = Math.min(a1, b1); if (hi - lo >= 6) next.push([lo, hi]); }
      inter = next;
    }
    let best = want, bd = Infinity;
    for (const [f0, f1] of inter) { const c = Math.min(Math.max(want, f0 + 3), f1 - 3), dd = Math.abs(c - want); if (dd < bd) { bd = dd; best = c; } }
    return best;
  }

  // wires leave each number from its exit dot; a wire that skips a column passes through that column's free gap
  function routeEdges() {
    const { colX, H } = LAY;
    const startX = (g: Geo, k: number) => (k === 0 ? g.x + slider.offsetLeft + slider.offsetWidth : g.x + DOT + g.vw + 16);
    LAY.trackEnd = () => startX(G[IN.id], 0);
    // first-segment geometry of a wire; flat (0..1) keeps it level for longer right after the exit dot
    const firstSeg = (e: Edge, flat: number) => {
      const a = G[e.from], b = G[e.to], sx = startX(a, a.k);
      let qx = b.x - 4, qy = b.ay;
      const mids: number[] = [];
      for (let k = a.k + 1; k < b.k; k++) mids.push(k);
      if (mids.length && !directIsClear(sx, a.ay, b.x - 4, b.ay, e)) { qx = colX[mids[0]] - 10; qy = commonGap(mids, (a.ay + b.ay) / 2, H); }
      const dx = Math.max(20, (qx - sx) * 0.5), sl = 0.12 * (qy - a.ay);
      return [sx, a.ay, sx + dx * (1 + 0.5 * flat), a.ay + sl * (1 - flat), qx - dx, qy - sl, qx, qy];
    };
    const bez = (c: number[], t: number) => { const u = 1 - t; return [u * u * u * c[0] + 3 * u * u * t * c[2] + 3 * u * t * t * c[4] + t * t * t * c[6], u * u * u * c[1] + 3 * u * u * t * c[3] + 3 * u * t * t * c[5] + t * t * t * c[7]]; };
    const yAtX = (c: number[], X: number) => { let lo = 0, hi = 1; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (bez(c, m)[0] < X) lo = m; else hi = m; } return bez(c, (lo + hi) / 2)[1]; };
    // a label wider than its number must never be crossed by a wire rising out of that node:
    // all wires of the node flatten together (the fork stays mirror-symmetric) just enough to pass under the label
    FLAT = {};
    for (const n of nodes) {
      const a = G[n.id], lbl = el[n.id].node.querySelector<HTMLElement>(".if-lbl");
      FLAT[n.id] = 0;
      if (!lbl) continue;
      const lr = a.x + DOT + a.w + 8, lb = a.y + lbl.offsetTop + lbl.offsetHeight + 6;
      const up = edges.filter(e => e.from === n.id && G[e.to].ay < a.ay - 1);
      if (!up.length || lr <= startX(a, a.k)) continue;
      let f = 0;
      while (f < 1 && up.some(e => yAtX(firstSeg(e, f), lr) < lb)) f += 0.05;
      FLAT[n.id] = Math.min(1, f);
    }
    for (const e of edges) {
      const a = G[e.from], b = G[e.to];
      const sx = startX(a, a.k);
      const pts: { x: number; y: number; straight?: boolean }[] = [{ x: sx, y: a.ay }];
      const mids: number[] = [];
      for (let k = a.k + 1; k < b.k; k++) mids.push(k);
      if (mids.length && directIsClear(sx, a.ay, b.x - 4, b.ay, e)) mids.length = 0;
      if (mids.length) {
        const y = commonGap(mids, (a.ay + b.ay) / 2, H);
        for (const k of mids) pts.push({ x: colX[k] - 10, y }, { x: colOut[k], y, straight: true });
      }
      pts.push({ x: b.x - 4, y: b.ay });
      // the wire as segments: cubic curves between nodes, straight runs through skipped columns
      const segs: number[][] = [];
      let d = `M${pts[0].x},${pts[0].y}`;
      for (let i = 1; i < pts.length; i++) {
        const p = pts[i - 1], q = pts[i];
        if (q.straight) { d += ` L${q.x},${q.y}`; segs.push([p.x, p.y, q.x, q.y]); continue; }
        const dx = Math.max(20, (q.x - p.x) * 0.5);
        const sl = 0.12 * (q.y - p.y), fl = i === 1 ? FLAT[e.from] || 0 : 0;
        const c = [p.x, p.y, p.x + dx * (1 + 0.5 * fl), p.y + sl * (1 - fl), q.x - dx, q.y - sl, q.x, q.y];
        d += ` C${c[2]},${c[3]} ${c[4]},${c[5]} ${c[6]},${c[7]}`;
        segs.push(c);
      }
      e.path.setAttribute("d", d);
      e.pulse.setAttribute("d", d);
      const P = flatten(segs), L = P.len, at = P.at, seg = Math.max(18, Math.min(70, L * 0.3));
      e.len = L;
      e.seg = seg;
      e.pulse.style.strokeDasharray = `${seg} ${L + seg + 10}`;
      // sample the centre line once per layout: dense near both ends, where forks are
      const ds: number[] = [], edge = Math.min(110, L / 2);
      for (let t = 0; t < edge; t += 1.5) ds.push(t);
      for (let t = edge; t < L - edge; t += 6) ds.push(t);
      for (let t = Math.max(edge, L - edge); t < L; t += 1.5) ds.push(t);
      ds.push(L);
      e.smp = ds.map(t => {
        const p = at(t), q = at(Math.min(L, t + 0.6)), r = at(Math.max(0, t - 0.6));
        const tx = q.x - r.x, ty = q.y - r.y, m = Math.hypot(tx, ty) || 1;
        return { t, x: p.x, y: p.y, nx: -ty / m, ny: tx / m };
      });
    }
    groupForks();
  }

  // strands that leave one point (or meet at one point) share the width there instead of piling up on top of each other
  function groupForks() {
    const solid = edges.filter(e => !e.minus);
    const at = (e: Edge, t: number) => { const s = e.smp!; let i = 0; while (i < s.length - 1 && s[i + 1].t < t) i++; return s[i]; };
    const wMax = (e: Edge) => (e.from === IN.id ? 2 : 5);
    for (const e of solid) { e.g0 = null; e.g1 = null; }
    const make = (list: Edge[], end: boolean) => {
      if (list.length < 2) return;
      list.sort((a, b) => (end ? G[a.from].ay - G[b.from].ay : G[a.to].ay - G[b.to].ay));
      let R = 0; // distance after which neighbouring strands no longer touch at full width
      for (let i = 0; i < list.length - 1; i++) {
        const A = list[i], B = list[i + 1];
        for (let x = 0; x < 140; x += 1) {
          const pa = at(A, end ? A.len - x : x), pb = at(B, end ? B.len - x : x);
          if (Math.hypot(pa.x - pb.x, pa.y - pb.y) >= (wMax(A) + wMax(B)) / 2 + 0.5) { R = Math.max(R, x); break; }
          if (x === 139) R = Math.max(R, 139);
        }
      }
      const grp: Group = { list, R: Math.max(8, R) };
      list.forEach(e => { if (end) e.g1 = grp; else e.g0 = grp; });
    };
    const bySrc: Record<string, Edge[]> = {}, byDst: Record<string, Edge[]> = {};
    for (const e of solid) { (bySrc[e.from] = bySrc[e.from] || []).push(e); (byDst[e.to] = byDst[e.to] || []).push(e); }
    Object.values(bySrc).forEach(l => make(l, false));
    Object.values(byDst).forEach(l => make(l, true));
    // a dashed wire leaving or entering the same point keeps its light off that fork too
    for (const e of edges) if (e.minus) {
      const s0 = solid.find(x => x.from === e.from && x.g0), s1 = solid.find(x => x.to === e.to && x.g1);
      e.g0 = s0 ? { R: s0.g0!.R } : null;
      e.g1 = s1 ? { R: s1.g1!.R } : null;
    }
  }

  function tile(grp: Group, widths: Map<Edge, number>) {
    // start widths and centre offsets so the strands sit side by side inside the widest one
    const ws = grp.list.map(e => widths.get(e)!), max = Math.max(...ws), sum = ws.reduce((a, b) => a + b, 0), f = max / sum;
    let acc = -max / 2;
    const out = new Map<Edge, Tile>();
    grp.list.forEach((e, i) => { const w = ws[i] * f; out.set(e, { w, off: acc + w / 2 }); acc += w; });
    return out;
  }

  function drawRibbons(widths: Map<Edge, number>) {
    const t0 = new Map<Edge, Tile>(), t1 = new Map<Edge, Tile>();
    for (const e of edges) {
      if (e.minus) continue;
      if (e.g0 && "list" in e.g0 && !t0.has(e)) tile(e.g0, widths).forEach((v, k) => t0.set(k, v));
      if (e.g1 && "list" in e.g1 && !t1.has(e)) tile(e.g1, widths).forEach((v, k) => t1.set(k, v));
    }
    for (const e of edges) {
      if (e.minus || !e.smp || !e.rib) continue;
      e.tl = { w: widths.get(e)!, a: t0.get(e), b: t1.get(e) };
      e.rib.setAttribute("d", band(e, 0, e.len, 1));
    }
  }

  // width and centre offset of a wire at distance t (strands share the width at forks)
  function shapeAt(e: Edge, t: number) {
    const { w, a, b } = e.tl || { w: 2 };
    const k0 = a && e.g0 ? 1 - smooth(t / e.g0.R) : 0, k1 = b && e.g1 ? 1 - smooth((e.len - t) / e.g1.R) : 0;
    return { ww: w + (a ? (a.w - w) * k0 : 0) + (b ? (b.w - w) * k1 : 0), off: (a ? a.off * k0 : 0) + (b ? b.off * k1 : 0) };
  }

  // filled band along the wire between distances t0..t1; `extra` makes the light a hair wider than the wire
  function band(e: Edge, t0: number, t1: number, widthScale: number, extra = 0) {
    const s = e.smp!, L: string[] = [], R: string[] = [];
    const at = (t: number): Smp => {
      let i = 0;
      while (i < s.length - 2 && s[i + 1].t < t) i++;
      const p = s[i], q = s[i + 1] || p, f = Math.max(0, Math.min(1, (t - p.t) / (q.t - p.t || 1)));
      return { t, x: p.x + (q.x - p.x) * f, y: p.y + (q.y - p.y) * f, nx: p.nx + (q.nx - p.nx) * f, ny: p.ny + (q.ny - p.ny) * f };
    };
    const pts = [at(t0), ...s.filter(p => p.t > t0 && p.t < t1), at(t1)];
    for (const p of pts) {
      const { ww, off } = shapeAt(e, p.t), w2 = (ww * widthScale + extra) / 2;
      L.push(`${(p.x + p.nx * (off - w2)).toFixed(2)},${(p.y + p.ny * (off - w2)).toFixed(2)}`);
      R.push(`${(p.x + p.nx * (off + w2)).toFixed(2)},${(p.y + p.ny * (off + w2)).toFixed(2)}`);
    }
    return "M" + L.join("L") + "L" + R.reverse().join("L") + "Z";
  }

  // the light: a soft comet (bright head, fading tail). From the slider it is born at the thumb,
  // runs along the rest of the track as one light and divides at the fork together with the wires.
  const firstIn = edges.find(x => x.from === IN.id);
  function drawComet(e: Edge, now: number, fromInput: boolean) {
    let p = -1;
    for (const st of pulses) { const q = (now - st - depth[e.from] * STEP()) / ((depth[e.to] - depth[e.from]) * STEP()); if (q > 0 && q < 1) { p = q; break; } }
    if (p < 0 || !e.smp) { e.comet.style.display = "none"; return; }
    e.comet.style.display = "";
    const ease = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
    const T = fromInput ? LAY.trunk : 0, total = T + e.len, seg = Math.max(24, Math.min(90, total * 0.32));
    const head = ease * (total + seg);
    e.slices.forEach((path, i) => {
      const a = head - (seg * (i + 1)) / COMET_N, b = head - (seg * i) / COMET_N;
      const lo = Math.max(0, a), hi = Math.min(total, b);
      path.setAttribute("fill-opacity", Math.pow(1 - i / COMET_N, 1.6).toFixed(3));
      if (hi - lo < 0.2) { path.setAttribute("d", ""); return; }
      let d = "";
      if (lo < T && e === firstIn) { // along the track: a plain 2px bar, drawn once for all branches
        const x0 = LAY.thumbX + lo, x1 = LAY.thumbX + Math.min(hi, T), y = G[IN.id].ay;
        d += `M${x0.toFixed(2)},${(y - 1.3).toFixed(2)}H${x1.toFixed(2)}V${(y + 1.3).toFixed(2)}H${x0.toFixed(2)}Z`;
      }
      if (hi > T) d += band(e, Math.max(0, lo - T), hi - T, 1, 0.6);
      path.setAttribute("d", d);
    });
  }

  // ---------- cascade ----------
  function change(x: number) {
    const now = performance.now();
    inputVal = x;
    setValueText();
    const v = evaluate(x);
    for (const id in v) pending.push({ at: now + (reduced ? 0 : depth[id] * STEP()), id, val: v[id] });
    if (!reduced && now - lastEmit > STEP() * (maxDepth + 1)) { pulses.push(now); lastEmit = now; }
    wake();
    return v;
  }
  function release() { // when the hand lets go, one final wave shows where things settled
    const now = performance.now();
    if (!reduced && now - lastEmit > STEP() * 2) { pulses.push(now); lastEmit = now; wake(); }
    const v = evaluate(inputVal);
    const head = nodes.find(n => n.primary) || nodes[nodes.length - 1];
    live.textContent = `${head.label}: ${fmt(head, v[head.id])}`;
    return v;
  }
  function wake() { if (!raf && !dead) { last = performance.now(); raf = requestAnimationFrame(tick); } }
  function tick(now: number) {
    raf = 0;
    const dt = Math.min(64, now - last);
    last = now;
    for (let i = pending.length - 1; i >= 0; i--) if (pending[i].at <= now) { const p = pending[i]; target[p.id] = p.val; arrived[p.id] = now; pending.splice(i, 1); }
    const k = reduced ? 1 : 1 - Math.exp(-dt / 70);
    let moving = pending.length > 0;
    for (const id in target) {
      if (!fin(target[id]) || !fin(shown[id])) { shown[id] = target[id]; continue; }
      const d = target[id] - shown[id];
      if (Math.abs(d) > 1e-4 * Math.max(1, Math.abs(target[id]))) { shown[id] += d * k; moving = true; } else shown[id] = target[id];
      if (now - (arrived[id] ?? -1e9) < 500) moving = true;
    }
    while (pulses.length && now - pulses[0] > STEP() * (maxDepth + 1) + 500) pulses.shift();
    if (pulses.length) moving = true;
    paint(now);
    if (moving) raf = requestAnimationFrame(tick);
  }

  function paint(now: number) {
    if (!G[IN.id]) return;
    const focus = hoverId;
    let reroute = false;
    for (const n of [inputNode, ...nodes]) {
      const e = el[n.id];
      const t = fmt(n, shown[n.id]);
      if (e.val.textContent !== t) {
        e.val.textContent = t;
        const w = e.node.offsetWidth;
        if (G[n.id] && Math.abs(G[n.id].w - w) > 0.5) { G[n.id].w = w; reroute = true; }
      }
      e.node.classList.toggle("is-hot", n.id === focus);
      if (e.dot) {
        let hit = -1e9;
        for (const st of pulses) { const tt = st + depth[n.id] * STEP(); if (tt <= now && tt > hit) hit = tt; }
        const f = Math.max(0, 1 - (now - hit) / 450);
        for (const d of [e.dot, e.odot]) {
          if (!d) continue;
          d.setAttribute("r", String(3.5 + f * 2.5));
          d.style.fill = f > 0.05 ? `color-mix(in srgb, var(--if-fg) ${Math.round(f * 100)}%, var(--if-bg))` : "";
        }
      }
    }
    if (reroute) routeEdges();
    const widths = new Map<Edge, number>();
    for (const e of edges) widths.set(e, e.from === IN.id ? 2 : 0.75 + norm(e.from, shown[e.from]) * 4.25);
    drawRibbons(widths);
    { // where the thumb is now: the light starts there
      const g = G[IN.id], f = (inputVal - inMin) / (inMax - inMin), thumb = 16;
      LAY.thumbX = g.x + slider.offsetLeft + thumb / 2 + f * (slider.offsetWidth - thumb);
      LAY.trunk = Math.max(0, LAY.trackEnd() - LAY.thumbX);
      // the visible track and thumb, on exactly the same height as the wires
      const x0 = g.x + slider.offsetLeft, x1 = LAY.trackEnd(), y = g.ay;
      const set = (n: SVGElement, a: Record<string, number>) => { for (const k in a) n.setAttribute(k, String(a[k])); };
      set(TRK.bg, { x1: x0, x2: x1, y1: y, y2: y });
      set(TRK.fg, { x1: x0 + 1, x2: LAY.thumbX, y1: y, y2: y });
      for (const [c, r] of [[TRK.focus, 12], [TRK.ring, 8], [TRK.knob, 4.5]] as const) set(c, { cx: LAY.thumbX, cy: y, r });
      let fv = false;
      try { fv = document.activeElement === slider && slider.matches(":focus-visible"); } catch { fv = document.activeElement === slider; }
      svg.classList.toggle("is-focus", fv);
    }
    for (const e of edges) {
      const fromInput = e.from === IN.id;
      e.path.style.strokeWidth = e.minus ? "1.5" : "0";
      e.rib?.classList.toggle("is-lit", e.to === focus || e.from === focus);
      e.path.classList.toggle("is-lit", e.to === focus || e.from === focus);
      drawComet(e, now, fromInput);
    }
  }

  // ---------- wiring ----------
  const onInput = () => { const x = +slider.value; getCfg().onInput(x, change(x)); };
  const onChange = () => { getCfg().onCommit(inputVal, release()); };
  const onFocus = () => paint(performance.now());
  slider.addEventListener("input", onInput);
  slider.addEventListener("change", onChange);
  slider.addEventListener("focus", onFocus);
  slider.addEventListener("blur", onFocus);
  slider.addEventListener("keyup", onFocus);

  const relayout = () => { if (dead) return; layout(); paint(performance.now()); };
  const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(relayout) : null;
  ro?.observe(host);
  // web fonts change text widths: measure again once they are in
  const fonts = (document as Document & { fonts?: FontFaceSet }).fonts;
  const onFonts = () => { RES = {}; relayout(); };
  fonts?.addEventListener?.("loadingdone", onFonts);
  relayout();
  fonts?.ready?.then(() => { if (!dead) onFonts(); });

  return {
    setValue(x: number) {
      x = clampIn(x);
      if (x === inputVal) return;
      slider.value = String(x);
      change(x);
      release();
    },
    replay() { if (!reduced) { pulses.push(performance.now()); lastEmit = performance.now(); wake(); } },
    relayout,
    destroy() {
      dead = true;
      cancelAnimationFrame(raf);
      ro?.disconnect();
      fonts?.removeEventListener?.("loadingdone", onFonts);
      slider.removeEventListener("input", onInput);
      slider.removeEventListener("change", onChange);
      slider.removeEventListener("focus", onFocus);
      slider.removeEventListener("blur", onFocus);
      slider.removeEventListener("keyup", onFocus);
      canvas.remove();
      live.remove();
    },
  };
}

/* ───────────────────────── theme: follow shadcn variables ───────────────────────── */

function readColor(el: Element, name: string): string | null {
  const v = getComputedStyle(el).getPropertyValue(name).trim();
  if (!v || typeof CSS === "undefined" || !CSS.supports) return null;
  if (CSS.supports("color", v)) return v; // Tailwind 4 / shadcn: full colors (oklch, hex…)
  if (CSS.supports("color", `hsl(${v})`)) return `hsl(${v})`; // Tailwind 3 / shadcn: "240 10% 4%"
  return null;
}

function applyAutoTheme(host: HTMLElement) {
  const s = host.style;
  const props = ["--if-fg", "--if-bg", "--if-muted", "--if-faint", "--if-line"];
  props.forEach(p => s.removeProperty(p));
  const fg = readColor(host, "--foreground"), bg = readColor(host, "--background");
  // hsl triplets (Tailwind 3) and no theme at all are handled by the CSS above; only full colors need help
  if (!fg || !bg || fg.startsWith("hsl(")) return;
  const muted = readColor(host, "--muted-foreground");
  s.setProperty("--if-fg", fg);
  s.setProperty("--if-bg", bg);
  s.setProperty("--if-muted", muted || `color-mix(in srgb, ${fg} 55%, ${bg})`);
  s.setProperty("--if-faint", `color-mix(in srgb, ${fg} 40%, ${bg})`);
  s.setProperty("--if-line", `color-mix(in srgb, ${fg} 22%, ${bg})`);
}

/* ───────────────────────── component ───────────────────────── */

const DEFAULT_FONT = '"Geist", "Geist Sans", ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif';

/** A stable fingerprint of the data, so inline `nodes={[…]}` does not rebuild the diagram on every render. */
function signature(input: ImpactFlowInput, nodes: ImpactFlowNode[]) {
  return JSON.stringify([
    input.id, input.label, input.min, input.max, input.step, String(input.format ?? ""),
    nodes.map(n => [n.id, n.label, n.from, n.minus, !!n.primary, String(n.calc), String(n.format ?? "")]),
  ]);
}

export const ImpactFlow = React.forwardRef<HTMLDivElement, ImpactFlowProps>(function ImpactFlow(
  {
    input,
    nodes,
    value,
    onValueChange,
    onValueCommit,
    theme = "auto",
    speed = 1,
    designWidth = 1100,
    intro = true,
    replayKey = 0,
    fontFamily = DEFAULT_FONT,
    label = "Cause and effect diagram",
    className,
    style,
    ...rest
  },
  ref,
) {
  useFlowStyles();
  const hostRef = React.useRef<HTMLDivElement | null>(null);
  const engine = React.useRef<FlowEngine | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  React.useImperativeHandle(ref, () => hostRef.current as HTMLDivElement);

  // the engine always reads the latest props through this ref
  const cfg = React.useRef<Cfg>(null!);
  cfg.current = {
    input: value === undefined ? input : { ...input, defaultValue: value },
    nodes,
    speed,
    designWidth,
    onInput: (v, all) => onValueChange?.(v, all),
    onCommit: (v, all) => onValueCommit?.(v, all),
  };

  const sig = signature(input, nodes);
  React.useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    try {
      validate(cfg.current.input, cfg.current.nodes);
      setError(null);
    } catch (e) {
      setError((e as Error).message);
      if (typeof console !== "undefined") console.error(e);
      return;
    }
    const eng = createFlow(host, () => cfg.current);
    engine.current = eng;
    const t = intro ? window.setTimeout(() => eng.replay(), 500) : 0;
    return () => { clearTimeout(t); eng.destroy(); engine.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sig]);
  React.useEffect(() => { engine.current?.relayout(); }, [designWidth]);

  React.useEffect(() => { if (value !== undefined) engine.current?.setValue(value); }, [value]);
  const lastReplay = React.useRef(replayKey);
  React.useEffect(() => {
    if (lastReplay.current === replayKey) return;
    lastReplay.current = replayKey;
    engine.current?.replay();
  }, [replayKey]);

  // theme="auto": take colors from the page's shadcn variables and follow theme switches
  React.useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    if (theme !== "auto") { ["--if-fg", "--if-bg", "--if-muted", "--if-faint", "--if-line"].forEach(p => host.style.removeProperty(p)); return; }
    applyAutoTheme(host);
    const mo = new MutationObserver(() => applyAutoTheme(host));
    for (const n of [document.documentElement, document.body]) mo.observe(n, { attributes: true, attributeFilter: ["class", "style", "data-theme"] });
    return () => mo.disconnect();
  }, [theme]);

  return (
    <div
      ref={hostRef}
      role="group"
      aria-label={label}
      data-theme={theme}
      className={["iflow", className].filter(Boolean).join(" ")}
      style={{ ["--if-font" as string]: fontFamily, ...style } as React.CSSProperties}
      {...rest}
    >
      {error && <div className="if-error" role="alert">{error}</div>}
    </div>
  );
});

export default ImpactFlow;