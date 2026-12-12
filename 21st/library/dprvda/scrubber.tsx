"use client";

import {
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
} from "react";
import { Check, Info, TriangleAlert } from "lucide-react";
import { useMessages } from "../../runtime/localization";
import { useControllable } from "../../hooks/use-controllable";
import { useScopeDirection } from "../../hooks/use-scope-direction";
import { useWidthAs } from "../../hooks/use-content-width";
import { useDrag } from "../../hooks/use-drag";
import { useLadder } from "../../hooks/use-ladder";
import { useMotionTokens } from "../../hooks/use-motion-tokens";
import { dodge, fisheye, fitRanked, labelBox, magnification, snap, toStep, unfisheye } from "../../lib/axis";
import { createSpring, settleWithin, type Spring } from "../../lib/spring";
import { DEFAULT_HAND, VelocityTracker, project, readHand, rubberband, type Hand } from "../../lib/gesture";
import { toneInk, toneTint, type Tone } from "../../lib/tone";
import { cn } from "../../lib/utils";
import { focusFromPress } from "../../lib/focus";
import { english } from "./messages";
import styles from "./scrubber.module.css";

export interface ScrubberMark {
  /** Where the labelled tick sits. Required. */
  value: number;
  /** Its label; defaults to the formatted value. */
  label?: ReactNode;
  /** When labels compete for room, a higher priority keeps its words first (the limit and the ends still lead);
   *  equal priorities keep their order. A folded mark keeps its pin. Defaults to 0. */
  priority?: number;
}

export interface ScrubberThreshold {
  /** The limit. Required. */
  value: number;
  /** Words for the distance under the limit; "{delta}" stands for it, else it leads ("of headroom" → "50 ms of headroom");
   *  "{limit}" stands for the limit ("under the {limit} budget"). */
  below?: string;
  /** Words for the distance over the limit ("over the {limit} budget" → "60 ms over the 120 ms budget"). */
  above?: string;
  /** The limit's own label on the scale; defaults to its formatted value. It is the last label to fold. */
  label?: ReactNode;
  /** Meaning of the side under the limit: "neutral" | "accent" | "success" | "warning" | "danger" | "info"; default
   *  success. For a minimum (staying above is good) give belowTone "danger" and aboveTone "success". */
  belowTone?: Tone;
  /** Meaning of the side over the limit (the well past it carries this tone); same names; default danger. */
  aboveTone?: Tone;
}

export type ScrubberClassNames = Partial<
  Record<"root" | "head" | "label" | "readout" | "well" | "tick" | "zone" | "knob" | "marks" | "mark" | "share", string>
>;

export interface ScrubberProps {
  /** Visible label or accessible name. Required. */
  label: ReactNode;
  /** Shows the label visually while keeping its accessible name; defaults to true. */
  showLabel?: boolean;
  /** The chosen value, when controlled. */
  value?: number;
  /** Initial value when uncontrolled; defaults to min. */
  defaultValue?: number;
  /** Every change of the value: each preview while dragging, and the decided value at once on release, a key or a
   *  mark. To save only what was decided, use onValueCommit. */
  onValueChange?: (value: number) => void;
  /** Once per decided change: a release, each key let go, a mark pressed, a screen reader's adjust; never a cancelled
   *  drag. Save here (debounce or confirm in the app if a save is costly). */
  onValueCommit?: (value: number) => void;
  /** A drag was cancelled (Escape, a lost pointer): the value is back to `value` and nothing was committed. */
  onValueCancel?: (value: number) => void;
  /** Lowest value. Defaults to 0. */
  min?: number;
  /** Highest value. Defaults to 100. */
  max?: number;
  /** Increment the value moves by. Defaults to 1. */
  step?: number;
  /** Labelled ticks; numbers, or { value, label, priority }. Page Up/Down jump between them; they pull the value like
   *  detents within 6 px of where they are drawn. When labels crowd, a higher priority keeps its words; every mark keeps
   *  its pin. A mark at the threshold's value is the threshold's own (one label, its `label`, kept before the others). */
  marks?: (number | ScrubberMark)[];
  /** The values the arrows step between instead of `step` (the arrivals on a timeline: one key, one event). */
  stops?: number[];
  /** A limit: the readout says how far under or over it the value is, the well past it carries its tone. */
  threshold?: ScrubberThreshold;
  /** Measured values along the scale (the last day's latencies): the ticks become their distribution and the readout
   *  says how many sit at or under the value. */
  distribution?: number[];
  /** What the distribution counts, for the readout ("requests" → "92 % of requests at or under 90 ms"). */
  distributionLabel?: string;
  /** Shows the share at or under the value under the scale; defaults to true. False keeps the distribution as the scale only. */
  showShare?: boolean;
  /** Turns a value into its text ("70 ms"). Wins over the plain settings below. */
  format?: (value: number) => string;
  /** Plain formatting a server component can pass: Intl options for the number. */
  formatOptions?: Intl.NumberFormatOptions;
  /** Text before the formatted number ("$"). */
  prefix?: string;
  /** Text after the formatted number (" ms"). */
  suffix?: string;
  /** What a screen reader hears for the value; defaults to the value, the distance to the limit and the share. */
  valueText?: (value: number) => string;
  /** How strongly the lens magnifies around the knob while it is held or has keyboard focus (0 off). Default 2.5. */
  lens?: number;
  /** Prevents interaction. */
  disabled?: boolean;
  /** Field name for native form submission (the native range input underneath carries it). */
  name?: string;
  /** Reading direction; inherits the surrounding direction when omitted. */
  dir?: "ltr" | "rtl";
  /** Classes on the documented visual root. */
  className?: string;
  /** Classes for the named visual parts. */
  classNames?: ScrubberClassNames;
  /** Inline styles on the documented visual root. */
  style?: CSSProperties;
  /** Receives the root element. */
  ref?: Ref<HTMLDivElement>;
}

const SIDE_ICON: Record<Tone, typeof Check> = {
  success: Check,
  accent: Check,
  neutral: Info,
  info: Info,
  warning: TriangleAlert,
  danger: TriangleAlert,
};
/** Narrowest gap between two ticks, px; under it they thin out to round multiples of the step. */
const TICK_GAP = 7;
/** How near (px) a mark pulls the value in: a detent wider than the tick it sits on (Fitts). */
const PULL_PX = 6;
/** Px over which the give past an end spends itself (the look's give decides how much of it shows). */
const GIVE_EXTENT = 120;
/** Pointer speed (px/s) at which the lens has flattened to half its strength (speed-coupled flattening; Gutwin 2002). */
const FLATTEN_AT = 900;
/** The pointer-speed window, ms: speed is measured over it, and a hand that has not moved for that long is resting. */
const VELOCITY_WINDOW = 120;
/** Width of the well's padding at each end, px (the rail inside it is where values run); matches the module. */
const END_PAD = 10;

/**
 * A value on a scale where the neighbourhood matters: a budget, a year, a version, a replay position. Hover shows a
 * hairline where a press would land; while the knob is held or has keyboard focus a lens magnifies the scale around it,
 * the knob being the lens's fixed point so it never moves under it, flattening while the hand moves fast. Marks pull like
 * detents; a release decides the value at once (with a flick, where it would slide to with the look's carry) and only the
 * knob settles; past an end the well itself stretches with the look's give. With a threshold the readout says how far
 * under or over the limit the value is; with a distribution the ticks are the measured values (the lens spreads them,
 * never changes their height) and the readout says how many sit at or under the value. A native range input underneath
 * carries keyboard, screen readers and forms. Design note: research/parts/scrubber.md.
 */
export function Scrubber({
  label,
  showLabel = true,
  value: valueProp,
  defaultValue,
  onValueChange,
  onValueCommit,
  onValueCancel,
  min = 0,
  max = 100,
  step = 1,
  marks,
  stops,
  threshold,
  distribution,
  distributionLabel,
  showShare = true,
  format: formatProp,
  formatOptions,
  prefix = "",
  suffix = "",
  valueText,
  lens = 2.5,
  disabled = false,
  name,
  dir: dirProp,
  className,
  classNames,
  style,
  ref,
}: ScrubberProps) {
  // ── props become values ──
  const i18n = useMessages("scrubber", english);
  const format = formatProp ?? ((v: number) => `${prefix}${i18n.number(v, formatOptions)}${suffix}`);
  const [value, setValue] = useControllable(valueProp, defaultValue ?? min, onValueChange);
  const [rootRef, dir] = useScopeDirection(ref, dirProp);
  const rtl = dir === "rtl";
  const labelId = useId();

  // ── elements ──
  const root = useRef<HTMLDivElement | null>(null);
  const track = useRef<HTMLDivElement>(null);
  const well = useRef<HTMLDivElement>(null);
  const surface = useRef<HTMLDivElement>(null);
  const clip = useRef<HTMLDivElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const knob = useRef<HTMLDivElement>(null);
  const zone = useRef<HTMLDivElement>(null);
  const probe = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const marksRef = useRef<HTMLDivElement>(null);

  // ── room and state ──
  const form = useLadder(root, [
    ["stacked", 0],
    ["inline", 280],
  ]);
  const width = useWidthAs(rail, (w) => Math.round(w), 0);
  const motion = useMotionTokens(well);
  const [keyboard, setKeyboard] = useState(false);
  const [holding, setHolding] = useState(false);
  const [lensing, setLensing] = useState(false);

  // ── derived ──
  const span = max - min || 1;
  const clamp = (v: number) => Math.min(max, Math.max(min, v));
  const pct = (v: number) => ((v - min) / span) * 100;
  const markList = useMemo(() => {
    const list = (marks ?? []).map((m) =>
      typeof m === "number" ? { value: m, label: undefined as ReactNode } : { ...m },
    );
    // the limit is always on the scale, as the label that folds last
    if (threshold && !list.some((m) => m.value === threshold.value))
      list.push({ value: threshold.value, label: threshold.label });
    else if (threshold?.label) for (const m of list) if (m.value === threshold.value) m.label = threshold.label;
    return list.sort((a, b) => a.value - b.value);
  }, [marks, threshold]);
  const markValues = useMemo(() => markList.map((m) => m.value), [markList]);
  // one tick per step while they keep TICK_GAP apart, otherwise every k-th step; marks are always ticks
  const tickValues = useMemo(() => {
    const steps = Math.round(span / step);
    const room = width ? Math.max(2, Math.floor(width / TICK_GAP)) : 40;
    const every = Math.max(1, Math.ceil(steps / room));
    const out = new Set<number>(markValues);
    for (let i = 0; i <= steps; i += every) out.add(toStep(min + i * step, step, min));
    out.add(max);
    return [...out].filter((v) => v >= min && v <= max).sort((a, b) => a - b);
  }, [span, step, width, min, max, markValues]);
  // with a distribution each tick's height is how many measured values sit near it (a triangular kernel two ticks wide
  // each side, so a burst of sparse arrivals reads as a taller group, not a row of equal spikes); only a tick with a
  // value of its own rises, so four arrivals draw four ticks, never a smear across their neighbours (rule 8)
  const density = useMemo(() => {
    if (!distribution?.length) return null;
    const counts = tickValues.map(() => 0);
    const own = tickValues.map(() => false);
    for (const sample of distribution) {
      if (sample < min || sample > max) continue;
      let lo = 0;
      let hi = tickValues.length - 1;
      while (hi - lo > 1) {
        const mid = (lo + hi) >> 1;
        if (tickValues[mid] <= sample) lo = mid;
        else hi = mid;
      }
      const at = sample - tickValues[lo] <= tickValues[hi] - sample ? lo : hi;
      own[at] = true;
      for (let k = -2; k <= 2; k++) if (counts[at + k] !== undefined) counts[at + k] += 3 - Math.abs(k);
    }
    const shown = counts.map((c, i) => (own[i] ? c : 0));
    const top = Math.max(...shown, 1);
    return shown.map((c) => c / top);
  }, [distribution, tickValues, min, max]);
  const share = useMemo(
    () => (distribution?.length ? distribution.filter((d) => d <= value).length / distribution.length : null),
    [distribution, value],
  );
  const side: "below" | "above" | "at" | null = threshold
    ? value > threshold.value
      ? "above"
      : value < threshold.value
        ? "below"
        : "at"
    : null;
  const sideTone: Tone | null = threshold
    ? side === "above"
      ? (threshold.aboveTone ?? "danger")
      : (threshold.belowTone ?? "success")
    : null;
  const sideWords = (() => {
    if (!threshold || !side) return "";
    const limit = format(threshold.value);
    if (side === "at") return i18n("atLimit", { limit });
    const delta = format(Math.abs(value - threshold.value));
    const words = side === "above" ? threshold.above : threshold.below;
    if (!words) return i18n(side, { delta, limit });
    const filled = words.replaceAll("{limit}", limit);
    return filled.includes("{delta}") ? filled.replace("{delta}", delta) : `${delta} ${filled}`;
  })();
  const shareWords =
    share === null || !showShare
      ? ""
      : i18n("share", {
          // rounded down, so "100 %" only when every measured value is inside
          share: i18n.number(Math.floor(share * 100) / 100, { style: "percent", maximumFractionDigits: 0 }),
          what: distributionLabel ?? i18n("samples"),
          value: format(value),
        });
  const spoken = valueText ? valueText(value) : [format(value), sideWords, shareWords].filter(Boolean).join(", ");
  const SideIcon = sideTone ? SIDE_ICON[sideTone] : null;

  // ── the moving model, outside React: the lens, the knob as drawn, the hand ──
  const model = useRef({
    distortion: 0,
    drawn: value,
    /** A glide was under way when the scale changed: the value's effect sends it on from the knob's carried place. */
    reglide: false,
    hand: DEFAULT_HAND as Hand,
    over: false,
    start: value,
    raw: value,
    // where the press landed: the pointer's px and the undistorted px it selected; a drag moves the knob by the
    // pointer's travel from there, so the knob never jumps away from what was pressed
    anchorX: 0,
    anchorU: 0,
    probe: null as number | null,
    left: 0,
    width: 0,
    scale: 1,
    ticks: [] as HTMLElement[],
    marks: [] as HTMLElement[],
    labels: [] as number[],
    shown: [] as boolean[],
    // the labels shown the last time the scale was at rest: under the lens these stay (and dodge), no others
    restShown: [] as boolean[],
  });
  const lensSpring = useRef<Spring | null>(null);
  const knobSpring = useRef<Spring | null>(null);
  const speed = useRef(new VelocityTracker(VELOCITY_WINDOW));
  const restTimer = useRef(0);
  const committed = useRef(value);
  const keyDirty = useRef(false);
  const dragActive = useRef(false);
  const keyboardRef = useRef(false);
  const pressed = useRef(false);

  /** Px from the rail's start edge for a value (mirrored in RTL); past the ends it keeps counting. */
  const xOf = (v: number) => {
    const x = ((v - min) / span) * model.current.width;
    return rtl ? model.current.width - x : x;
  };
  /** The value under a px position on the rail (not clamped). */
  const valueAt = (x: number) => {
    const w = model.current.width || 1;
    return min + ((rtl ? w - x : x) / w) * span;
  };
  /** The pointer's px on the rail, in layout px, so a scaled ancestor (a zoomed canvas) does not skew it. */
  const local = (clientX: number) => (clientX - model.current.left) * model.current.scale;
  /** The lens's centre: always the knob as drawn, so the knob is its fixed point and never moves under the lens. */
  const focusX = () => Math.min(Math.max(xOf(clamp(model.current.drawn)), 0), model.current.width);
  /** The undistorted px drawn at `x` under the lens as it is now: what a press there selects. */
  const underPointer = (x: number) => {
    const m = model.current;
    return m.distortion > 0.01 ? unfisheye(x, focusX(), m.distortion, 0, m.width) : x;
  };
  /** The mark pull in value units, so a detent catches within PULL_PX of where marks are drawn under the lens. */
  const pull = () => {
    const m = model.current;
    const mag = m.distortion > 0.01 ? magnification(focusX(), focusX(), m.distortion, 0, m.width) : 1;
    return (PULL_PX / mag / (m.width || 1)) * span;
  };
  /** Half a pixel in the value's units: what counts as at rest for the knob's spring, whatever the scale (a replay track
   *  in milliseconds would otherwise count as moving long after it looks still). */
  const halfPx = () => (span / (model.current.width || 1)) * 0.5;
  /** Measures the rail and caches what draw() touches; never called in a frame that has written styles. */
  const measure = () => {
    const el = rail.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const m = model.current;
    m.left = r.left;
    m.width = el.offsetWidth;
    m.scale = r.width ? el.offsetWidth / r.width : 1;
    m.ticks = [...(clip.current?.querySelectorAll<HTMLElement>("[data-slot=scrubber-tick]") ?? [])];
    m.marks = [...(marksRef.current?.querySelectorAll<HTMLElement>("[data-slot=scrubber-mark]") ?? [])];
    m.labels = m.marks.map((mark) => (mark.firstElementChild as HTMLElement | null)?.offsetWidth ?? 0);
  };

  /** Draws lens, knob, give, the hover hairline and folded labels from the model: transforms and attributes only. */
  const draw = () => {
    const m = model.current;
    const d = m.distortion > 0.01 ? m.distortion : 0;
    const w = m.width;
    const focus = focusX();
    const lensed = (x: number) => (d ? fisheye(x, focus, d, 0, w) : x);
    const grow = (x: number, k: number, cap: number) =>
      d ? Math.min(cap, 1 + (magnification(x, focus, d, 0, w) - 1) * k) : 1;
    // past an end the well stretches with the look's give; the knob rides its stretched end and the labels move with it
    const drawnX = xOf(m.drawn);
    const over = drawnX < 0 ? drawnX : drawnX > w ? drawnX - w : 0;
    const full = w + END_PAD * 2;
    const stretch = over ? (full + Math.abs(over)) / full : 1;
    const stretched = (x: number) =>
      stretch === 1 ? 0 : over > 0 ? (x + END_PAD) * (stretch - 1) : -(w + END_PAD - x) * (stretch - 1);
    for (const layer of [surface.current, clip.current]) {
      if (!layer) continue;
      layer.style.transformOrigin = over < 0 ? "right center" : "left center";
      layer.style.scale = stretch > 1.0005 ? `${stretch} 1` : "";
    }
    // the lens spreads the ticks; it grows plain ticks a little, but measured bars keep their height (rule 8)
    for (const tick of m.ticks) {
      const x = xOf(Number(tick.dataset.value));
      const g = density ? 1 : grow(x, 0.45, 2.4);
      tick.style.translate = d ? `${lensed(x) - x}px 0` : "";
      tick.style.scale = g > 1.001 ? `1 ${g}` : "";
    }
    // labels fold by rank against where they are drawn at rest: the limit first, then the ends, then the rest in order;
    // under the lens the labels shown at rest slide aside for each other, each staying nearest its own pin
    const nudges: number[] = [];
    const lifts: number[] = [];
    // each mark's pin (where its label must stay nearest) and which way its label hangs (1 start, -1 end, 0 centred)
    const pins: number[] = [];
    const inwards: number[] = [];
    const boxes = m.marks.map((mark, i) => {
      const x = xOf(Number(mark.dataset.value));
      const lift = grow(x, 0.06, 1.16);
      const shift = lensed(x) - x + stretched(x);
      mark.style.translate = Math.abs(shift) > 0.01 ? `${shift}px 0` : "";
      mark.style.scale = lift > 1.001 ? String(lift) : "";
      const edge = mark.dataset.edge as "start" | "end" | undefined;
      const anchor = x + shift;
      const width = (m.labels[i] ?? 0) * lift;
      const box = labelBox(anchor, width, w, edge, rtl);
      // the words stay inside the scale: a label the lens carries past an end is drawn in its clamped box (the pin
      // stays on the mark); the label is scaled with the mark from its anchor, so the nudge is in its own pixels
      const inward = edge === "start" ? (rtl ? -1 : 1) : edge === "end" ? (rtl ? 1 : -1) : 0;
      const drawnStart = inward === 1 ? anchor : inward === -1 ? anchor - width : anchor - width / 2;
      nudges[i] = box[0] - drawnStart;
      lifts[i] = lift;
      pins[i] = anchor;
      inwards[i] = inward;
      return box;
    });
    if (boxes.length) {
      const rank = (i: number) => {
        const mark = m.marks[i];
        if (mark.dataset.limit !== undefined) return -2;
        if (mark.dataset.edge) return -1;
        return d ? Math.abs((boxes[i][0] + boxes[i][1]) / 2 - focus) : i;
      };
      // at rest a mark's priority leads its order; under the lens nearness to the knob does
      const priority = (i: number) => (d ? 0 : -Number(m.marks[i].dataset.priority ?? 0));
      const order = boxes
        .map((_, i) => i)
        .sort((a, b) => Math.min(0, rank(a)) - Math.min(0, rank(b)) || priority(a) - priority(b) || rank(a) - rank(b));
      // at rest labels fold by rank; under the lens the labels shown at rest stay and slide aside for each other
      // (dodge), but a label never drifts nearer another mark's pin than its own (rule 8: it names that moment): where
      // the lens packs them too tight, the least important of those that would drift folds, and comes back once its
      // own pin has room to spare (a margin inside its reach, wider for a label coming back), so a label at the edge of fitting does not flicker
      let keep: boolean[] | null = null;
      if (d && m.restShown.length === boxes.length) {
        const byPin = pins.map((_, i) => i).sort((a, b) => pins[a] - pins[b]);
        const reach = new Map<number, [number, number]>();
        byPin.forEach((i, k) => {
          const prev = k > 0 ? (pins[byPin[k - 1]] + pins[i]) / 2 : -Infinity;
          const next = k < byPin.length - 1 ? (pins[byPin[k + 1]] + pins[i]) / 2 : Infinity;
          reach.set(i, [prev, next]);
        });
        let kept = order
          .filter((i) => m.restShown[i])
          .sort((a, b) => boxes[a][0] + boxes[a][1] - boxes[b][0] - boxes[b][1]);
        let starts: number[] | null = null;
        while (kept.length) {
          starts = dodge(
            kept.map((i) => ({ centre: (boxes[i][0] + boxes[i][1]) / 2, width: boxes[i][1] - boxes[i][0] })),
            8,
            w,
          );
          if (!starts) break;
          // where each label meets its pin: the start of one hung from the start edge, the end of one from the end
          const drifting = kept.filter((i, k) => {
            const width = boxes[i][1] - boxes[i][0];
            const at = inwards[i] === 1 ? starts![k] : inwards[i] === -1 ? starts![k] + width : starts![k] + width / 2;
            const [lo, hi] = reach.get(i)!;
            const share = m.shown[i] ? 0.9 : 0.7;
            return at < pins[i] - (pins[i] - lo) * share || at > pins[i] + (hi - pins[i]) * share;
          });
          if (!drifting.length) break;
          // a label drifts because its run is packed too tight: the least important label of that run folds (latest in
          // rank order), which may be a neighbour that is still in reach, so the limit is never the one to go; then the
          // rest are packed again
          const run: number[] = [];
          kept.forEach((_i, k) => {
            const prev = kept[k - 1];
            run[k] =
              k === 0
                ? 0
                : run[k - 1] + (starts![k - 1] + boxes[prev][1] - boxes[prev][0] + 8 < starts![k] - 0.5 ? 1 : 0);
          });
          const crowded = new Set(drifting.map((i) => run[kept.indexOf(i)]));
          const fold = kept
            .filter((_, k) => crowded.has(run[k]))
            .reduce((a, b) => (order.indexOf(a) > order.indexOf(b) ? a : b));
          kept = kept.filter((i) => i !== fold);
        }
        if (starts) {
          kept.forEach((i, k) => (nudges[i] += starts![k] - boxes[i][0]));
          keep = boxes.map((_, i) => kept.includes(i));
        }
      }
      if (!keep) {
        keep = fitRanked(boxes, order, 8, m.shown);
        if (!d) m.restShown = keep;
      }
      m.shown = keep;
      m.marks.forEach((mark, i) => {
        const label = mark.firstElementChild as HTMLElement | null;
        if (label) label.style.translate = Math.abs(nudges[i]) > 0.25 ? `${nudges[i] / lifts[i]}px 0` : "";
      });
      m.marks.forEach((mark, i) => {
        if (keep[i]) delete mark.dataset.folded;
        else mark.dataset.folded = "";
      });
    }
    if (zone.current && threshold) {
      const x = xOf(clamp(threshold.value));
      zone.current.style.translate = d ? `${lensed(x) - x}px 0` : "";
    }
    if (probe.current && m.probe !== null) probe.current.style.translate = `${lensed(xOf(m.probe))}px 0`;
    if (knob.current) {
      // the knob is the lens's centre, so it is drawn exactly at its value: the lens never moves it
      const base = xOf(clamp(latestValue.current));
      knob.current.style.translate = Math.abs(drawnX - base) > 0.01 ? `${drawnX - base}px 0` : "";
    }
  };
  // the knob's CSS place (its value) for draw() between renders
  const latestValue = useRef(value);
  latestValue.current = value;

  /** Brings the lens up around the knob at `strength` (1 full), or puts it away. */
  const aim = (on: boolean, strength = 1) => {
    const m = model.current;
    const target = !on || m.hand.reduced || disabled || lens <= 0 ? 0 : lens * strength;
    if (target > 0.01) setLensing(true);
    const response =
      (target > m.distortion ? motion.spring.snappy.visualDuration : motion.duration.fast) * m.hand.weight;
    lensSpring.current?.to([target], { feel: { response: Math.max(response, 0.04) } });
    if (!lensSpring.current?.moving) draw();
  };
  /** The lens flattens while the hand moves fast (Gutwin 2002) and is back to full when it rests. */
  const flatten = () => {
    const [vx] = speed.current.velocity();
    return 1 / (1 + (Math.abs(vx) / FLATTEN_AT) ** 2);
  };
  /** Where a press at `clientX` would set the value, as the value: what is drawn there, pulled by marks, on a step. */
  const pressValue = (clientX: number) =>
    toStep(clamp(snap(valueAt(underPointer(local(clientX))), markValues, pull())), step, min);

  // ── the hand: a press selects what is drawn under it, a drag previews, a release decides, only the knob settles ──
  const begin = (clientX: number) => {
    const m = model.current;
    m.hand = readHand(well.current);
    measure();
    knobSpring.current?.stop();
    m.start = value;
    m.anchorX = local(clientX);
    m.anchorU = underPointer(m.anchorX);
    m.drawn = valueAt(m.anchorU);
    speed.current.reset();
    pressed.current = true;
    setProbe(null);
    setHolding(true);
  };
  const preview = (clientX: number) => {
    const m = model.current;
    const x = local(clientX);
    speed.current.add(performance.now(), x, 0);
    const u = m.anchorU + (x - m.anchorX);
    const caught = snap(valueAt(Math.min(Math.max(u, 0), m.width)), markValues, pull());
    m.raw = caught;
    // the drawn knob follows the hand 1:1 inside the scale and with the look's give past an end
    const past = u - Math.min(Math.max(u, 0), m.width);
    const next = toStep(clamp(caught), step, min);
    // the knob shows the value release would decide (on its step), and past an end the look's give
    m.drawn = past ? valueAt(xOf(next) + rubberband(past, GIVE_EXTENT, m.hand.give)) : next;
    if (next !== latestValue.current) setValue(next);
    aim(true, flatten());
    draw();
    // a hand that stops is resting: the lens comes back to full strength once the speed window holds no movement
    window.clearTimeout(restTimer.current);
    restTimer.current = window.setTimeout(() => {
      if (dragActive.current) latest.current.aim(true, 1);
    }, VELOCITY_WINDOW);
  };
  /** Decides `to` at once (the readout and the callbacks have it now) and lets the knob settle there from where it is. */
  const decide = (to: number, { velocity = 0, held = false, commit = true } = {}) => {
    const m = model.current;
    if (to !== latestValue.current) setValue(to);
    if (commit) {
      committed.current = to;
      onValueCommit?.(to);
    }
    const spring = knobSpring.current;
    if (m.hand.reduced || !spring) {
      m.drawn = to;
      setHolding(false);
      draw();
      return;
    }
    spring.set([m.drawn]);
    spring.to([to], {
      velocity: [velocity],
      // only what the hand held and threw may overshoot and carry; a tap, a key or a mark settles critically damped on
      // the snappy spring, so a keyboard jump lands within the fast duration (rubric item 6)
      feel: held
        ? { response: motion.spring.held.visualDuration * m.hand.weight, bounce: m.hand.bounce }
        : { response: motion.spring.snappy.visualDuration * m.hand.weight, bounce: 0 },
      restDelta: halfPx(),
    });
  };
  /** After a release the lens stays only for a keyboard user. */
  const release = () => {
    pressed.current = false;
    window.clearTimeout(restTimer.current);
    aim(keyboardRef.current);
  };
  const { dragging } = useDrag(
    well,
    {
      onPress: (p, e) => {
        if (disabled) return false;
        // the press hands focus to the range input without the keyboard's ring, and keeps it there after the click
        focusFromPress(input.current, e);
        // a hand's focus is never the keyboard's: a finger's press otherwise opened the keyboard lens until its drag
        // began, and the drag anchored through the half-open lens and trailed the finger
        setKeyboard(false);
        // a mouse press is acknowledged at once (the knob jumps to what was drawn under it); a finger may be scrolling
        // the page, so it waits for a tap or a sideways drag
        if (e.pointerType === "mouse") {
          begin(p.x);
          setKeyboard(false);
          preview(p.x);
        }
      },
      onStart: (p) => {
        if (p.pointerType !== "mouse") begin(p.x);
        setKeyboard(false);
        preview(p.x);
      },
      onMove: (p) => preview(p.x),
      onEnd: (p) => {
        const m = model.current;
        const units = ((rtl ? -p.vx : p.vx) * m.scale * span) / (m.width || 1);
        const glide = project(units, m.hand.carry);
        const landing = toStep(clamp(snap(m.raw + glide, markValues, pull())), step, min);
        decide(landing, { velocity: units, held: true });
        release();
      },
      onTap: (p) => {
        if (p.pointerType !== "mouse") begin(p.x);
        setKeyboard(false);
        decide(toStep(clamp(snap(valueAt(model.current.anchorU), markValues, pull())), step, min));
        release();
      },
      onCancel: () => {
        decide(model.current.start, { commit: false });
        release();
        onValueCancel?.(model.current.start);
      },
      onAbandon: () => {
        pressed.current = false;
        setHolding(false);
      },
    },
    { axis: "x", disabled },
  );
  dragActive.current = dragging;
  keyboardRef.current = keyboard;

  /** Shows the hover hairline at the value a press would set, or hides it; attributes and transforms only. */
  const setProbe = (v: number | null) => {
    const m = model.current;
    m.probe = v;
    const el = root.current;
    if (!el) return;
    if (v === null) delete el.dataset.probe;
    else {
      el.dataset.probe = "";
      draw();
    }
  };

  // ── keyboard, on the native range input: the value changes at once, the knob glides over the fast duration ──
  const glideTo = (to: number) => {
    const m = model.current;
    m.hand = readHand(well.current);
    if (m.hand.reduced || !knobSpring.current) {
      m.drawn = to;
      draw();
      return;
    }
    // the knob lands within the fast duration however far the key sent it (Home to End as fast as one step)
    const response = settleWithin(motion.duration.fast * m.hand.weight, to - m.drawn, halfPx());
    knobSpring.current.to([to], { feel: { response }, restDelta: halfPx() });
  };
  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (disabled) return;
    const forward = rtl ? -1 : 1;
    const up = markValues.find((v) => v > value);
    const down = [...markValues].reverse().find((v) => v < value);
    // with stops the arrows go to the next or previous stop (one event), else one step
    const next = stops?.length ? (stops.find((v) => v > value) ?? max) : value + step;
    const prev = stops?.length ? ([...stops].reverse().find((v) => v < value) ?? min) : value - step;
    const moves: Record<string, number> = {
      ArrowRight: forward > 0 ? next : prev,
      ArrowLeft: forward > 0 ? prev : next,
      ArrowUp: next,
      ArrowDown: prev,
      PageUp: markValues.length ? (up ?? max) : value + step * 10,
      PageDown: markValues.length ? (down ?? min) : value - step * 10,
      Home: min,
      End: max,
    };
    if (!(e.key in moves)) return;
    e.preventDefault();
    if (!keyboard) setKeyboard(true);
    const v =
      stops?.length && !/Page|Home|End/.test(e.key) ? clamp(moves[e.key]) : toStep(clamp(moves[e.key]), step, min);
    if (v === value) return;
    keyDirty.current = true;
    setValue(v);
    glideTo(v);
  };
  const onKeyUp = () => {
    if (!keyDirty.current) return;
    keyDirty.current = false;
    if (committed.current === value) return;
    committed.current = value;
    onValueCommit?.(value);
  };
  // a screen reader's adjust gesture changes the native input directly
  const onNativeChange = (e: ChangeEvent<HTMLInputElement>) => {
    const raw = Number(e.currentTarget.value);
    // with stops, an adjust goes to the next or previous stop in its direction (one event), like the arrows
    const v = stops?.length
      ? raw > value
        ? clamp(stops.find((x) => x > value) ?? max)
        : clamp([...stops].reverse().find((x) => x < value) ?? min)
      : toStep(clamp(raw), step, min);
    if (v === value) return;
    setValue(v);
    glideTo(v);
    committed.current = v;
    onValueCommit?.(v);
  };

  const latest = useRef({ draw, aim, local, pressValue, setProbe, setHolding, setLensing });
  latest.current = { draw, aim, local, pressValue, setProbe, setHolding, setLensing };

  // ── effects ──
  // springs are made once; they reach this render's props through `latest`
  useEffect(() => {
    const view = root.current?.ownerDocument.defaultView ?? null;
    lensSpring.current = createSpring([0], {
      feel: { response: 0.2 },
      onFrame: ([d]) => {
        model.current.distortion = d;
        latest.current.draw();
      },
      onRest: ([d]) => latest.current.setLensing(d > 0.01),
      view,
    });
    knobSpring.current = createSpring([model.current.drawn], {
      feel: { response: 0.32 },
      onFrame: ([v]) => {
        model.current.drawn = v;
        latest.current.draw();
      },
      onRest: () => latest.current.setHolding(false),
      view,
    });
    const timer = restTimer;
    return () => {
      lensSpring.current?.stop();
      knobSpring.current?.stop();
      window.clearTimeout(timer.current);
    };
  }, []);

  // the room: measured when it changes (never on a value change, so a value from outside costs no layout read); the
  // labels' rest fold is computed here, before the first paint
  useLayoutEffect(() => {
    measure();
    draw();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- remeasure when the room or the scale changes
  }, [width, dir, tickValues, markList]);
  // a value set from outside (a controlled change, a replay head moving per event) glides the knob there over the fast
  // duration, the part's own spring between discrete values (BUILDING §7); the first value is placed at once
  const placed = useRef(false);
  // a new scale (a live recording that grew) keeps the knob where it is on screen: what it drew is carried to the same
  // place on the new scale, so a glide starts from there, never from the old value's new place, which threw a live knob
  // back for a frame at every arrival (rule 8). Runs before the value's effect below, in the same commit.
  const scaleWas = useRef({ min, max });
  useLayoutEffect(() => {
    const was = scaleWas.current;
    scaleWas.current = { min, max };
    if ((was.min === min && was.max === max) || !placed.current) return;
    const m = model.current;
    if (knobSpring.current?.moving) m.reglide = true;
    m.drawn = min + ((m.drawn - was.min) / (was.max - was.min || 1)) * (max - min);
    knobSpring.current?.set([m.drawn]);
  }, [min, max]);
  // A value arriving mid-glide retargets the glide (never dropped), and every value change redraws against the knob's new
  // CSS place, since a draw made before this render measured against the old one (reduced motion, a drag, a key).
  useLayoutEffect(() => {
    const m = model.current;
    if (!placed.current || !m.width) {
      placed.current = true;
      m.drawn = value;
      draw();
      return;
    }
    // a hand owns the knob: only redraw it where the hand has it
    if (dragActive.current || pressed.current || (holding && !m.reglide)) return draw();
    const reglide = m.reglide;
    m.reglide = false;
    if (m.drawn === value && !knobSpring.current?.moving && !reglide) return draw();
    glideTo(value);
    draw();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- follow the value, and a glide the scale's change carried
  }, [value, min, max]);

  // the readout only grows while the room stays the same: its words change length with the value ("30 ms of headroom"
  // → "5 ms over"), and a box that shrank back would move the value sideways at every step
  const readout = useRef<HTMLSpanElement>(null);
  const widest = useRef({ width: 0, room: -1 });
  useLayoutEffect(() => {
    const el = readout.current;
    if (!el) return;
    const room = el.parentElement?.clientWidth ?? 0;
    if (room !== widest.current.room) {
      widest.current = { width: 0, room };
      el.style.minWidth = "";
    }
    const width = el.getBoundingClientRect().width;
    if (width > widest.current.width + 0.5) {
      widest.current.width = width;
      el.style.minWidth = `${Math.ceil(width)}px`;
    }
  });

  // hover over the scale and its labels: a hairline shows where a mouse or pen press would land
  useEffect(() => {
    const el = track.current;
    if (!el || disabled) return;
    const enter = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      model.current.over = true;
      measure();
    };
    const move = (e: PointerEvent) => {
      // pressed or dragging, the knob is the answer: no hairline
      if (e.pointerType === "touch" || !model.current.over || pressed.current || dragActive.current) return;
      // over a label a press picks its mark, so the hairline stands on the mark, not under the pointer (rule 8)
      const mark = (e.target as Element).closest<HTMLElement>("[data-slot=scrubber-mark]:not([data-folded])");
      latest.current.setProbe(mark ? Number(mark.dataset.value) : latest.current.pressValue(e.clientX));
    };
    const leave = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      model.current.over = false;
      latest.current.setProbe(null);
    };
    el.addEventListener("pointerenter", enter);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      el.removeEventListener("pointerenter", enter);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, [disabled, lens]);

  // keyboard focus: the lens sits on the knob (its centre follows the knob's glide every frame)
  useLayoutEffect(() => {
    model.current.hand = readHand(well.current);
    if (keyboard) measure();
    if (!pressed.current) aim(keyboard);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- on focus change only
  }, [keyboard]);

  /** `press`: the mouse's pointerdown that picked it; a finger picks on its click, after the browser's focus step. */
  const pickMark = (v: number, press?: PointerEvent) => {
    const m = model.current;
    m.hand = readHand(well.current);
    knobSpring.current?.stop();
    setHolding(true);
    if (press) focusFromPress(input.current, press);
    else input.current?.focus({ preventScroll: true, focusVisible: false } as FocusOptions); // as in focusFromPress
    setKeyboard(false);
    decide(v);
  };

  // ── markup ──
  const zoneStart = threshold ? pct(clamp(threshold.value)) : 0;
  return (
    <div
      ref={(node) => {
        root.current = node;
        rootRef(node);
      }}
      dir={dirProp}
      data-slot="scrubber"
      data-form={form}
      data-state={dragging ? "dragging" : holding ? "settling" : "idle"}
      data-side={side ?? undefined}
      data-over-tone={threshold ? (threshold.aboveTone ?? "danger") : undefined}
      data-lens={lensing ? "" : undefined}
      data-distribution={density ? "" : undefined}
      data-disabled={disabled ? "" : undefined}
      style={style}
      className={cn(styles.root, classNames?.root, className)}
    >
      <div data-slot="scrubber-head" className={cn(styles.head, !showLabel && styles.headless, classNames?.head)}>
        <span id={labelId} className={cn(styles.label, !showLabel && "sr-only", classNames?.label)}>
          {label}
        </span>
        <span
          ref={readout}
          data-slot="scrubber-readout"
          data-tone={sideTone ?? undefined}
          className={cn(styles.readout, classNames?.readout)}
        >
          <span dir="auto" className={styles.value}>
            {format(value)}
          </span>
          {threshold && SideIcon && (
            <span dir="auto" className={cn(styles.side, sideTone && toneInk[sideTone])}>
              <SideIcon aria-hidden className={styles.sideIcon} />
              {sideWords}
            </span>
          )}
        </span>
      </div>
      <div ref={track} className={styles.track}>
        <div ref={well} data-slot="scrubber-well" className={cn(styles.well, classNames?.well)}>
          <div ref={surface} aria-hidden className={cn(styles.surface, "m-inset")} />
          <div ref={clip} aria-hidden className={styles.clip}>
            <div className={styles.inner}>
              {threshold && (
                <div
                  ref={zone}
                  data-slot="scrubber-zone"
                  data-tone={threshold.aboveTone ?? "danger"}
                  className={cn(styles.zone, toneTint[threshold.aboveTone ?? "danger"], classNames?.zone)}
                  style={{ insetInlineStart: `${zoneStart}%` }}
                />
              )}
              {tickValues.map((v, i) => (
                <span
                  key={v}
                  data-slot="scrubber-tick"
                  data-value={v}
                  data-major={!density && markValues.includes(v) ? "" : undefined}
                  data-over={threshold && v > threshold.value ? "" : undefined}
                  className={cn(
                    styles.tick,
                    threshold && v > threshold.value && toneInk[threshold.aboveTone ?? "danger"],
                    classNames?.tick,
                  )}
                  style={{
                    insetInlineStart: `${pct(v)}%`,
                    ...(density ? ({ "--pui-scrubber-density": density[i] } as CSSProperties) : null),
                  }}
                />
              ))}
            </div>
          </div>
          <div ref={rail} className={styles.rail}>
            <input
              ref={input}
              type="range"
              min={min}
              max={max}
              step={step}
              value={value}
              name={name}
              disabled={disabled}
              aria-labelledby={labelId}
              aria-valuetext={spoken}
              data-slot="scrubber-input"
              className={styles.native}
              onChange={onNativeChange}
              onKeyDown={onKeyDown}
              onKeyUp={onKeyUp}
              onFocus={(e) => setKeyboard(e.currentTarget.matches(":focus-visible"))}
              onBlur={() => setKeyboard(false)}
            />
            <div ref={probe} aria-hidden data-slot="scrubber-probe" className={styles.probe} />
            <div
              ref={knob}
              aria-hidden
              data-slot="scrubber-knob"
              data-live={holding || dragging ? "" : undefined}
              className={cn(styles.knob, "m-knob", classNames?.knob)}
              style={{ insetInlineStart: `${pct(clamp(value))}%` }}
            />
          </div>
        </div>
        {markList.length > 0 && (
          // the keyboard has Page Up/Down for the marks; the labels are a pointer shortcut and stay out of the tree
          <div ref={marksRef} aria-hidden data-slot="scrubber-marks" className={cn(styles.marks, classNames?.marks)}>
            {markList.map((m) => (
              <span
                key={m.value}
                data-slot="scrubber-mark"
                data-value={m.value}
                data-limit={threshold && m.value === threshold.value ? "" : undefined}
                data-priority={m.priority || undefined}
                data-edge={m.value <= min ? "start" : m.value >= max ? "end" : undefined}
                className={cn(styles.mark, classNames?.mark)}
                style={{ insetInlineStart: `${pct(m.value)}%` }}
                // a mouse press picks the mark at once; a finger picks it on a tap, never while scrolling the page
                // the pointerdown keeps its default: cancelling it made the browser read the focus that follows as the
                // keyboard's (a focus ring and the keyboard lens after a click); focusFromPress cancels only the mouse's
                // focus step, which would otherwise leave focus on the page
                onPointerDown={(e) => {
                  if (disabled || e.button !== 0 || e.pointerType !== "mouse") return;
                  pickMark(m.value, e.nativeEvent);
                }}
                onClick={(e) => {
                  if (disabled || e.detail === 0 || (e.nativeEvent as PointerEvent).pointerType === "mouse") return;
                  pickMark(m.value);
                }}
              >
                <span data-slot="scrubber-mark-label" dir="auto" className={styles.markLabel}>
                  {m.label ?? format(m.value)}
                </span>
              </span>
            ))}
          </div>
        )}
      </div>
      {shareWords && (
        <span data-slot="scrubber-share" dir="auto" className={cn(styles.share, classNames?.share)}>
          {shareWords}
        </span>
      )}
    </div>
  );
}

export default Scrubber;
