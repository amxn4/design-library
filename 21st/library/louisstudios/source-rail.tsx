"use client";


// Source Rail by Louis Studios.
// 260 more hand-made React components at https://studios.lou15.com/?ref=21st-code
import * as React from "react";

/*
 * Source Rail, Louis Studios.
 *
 * An AI answer that shows its work. Read it as a plain chat thread, then press Overview:
 * the answer narrows to the left of a hairline, and a rail of source cards and tool-call
 * cards slides in beside it on a faint grid. Every cited phrase is underlined and tied to
 * its card by a connector. Scroll the answer and the rail scrolls with it, pinning the card
 * for the phrase you are reading at that phrase and stacking the others around it, while
 * the live connector runs from the phrase, across the hairline and into the card.
 *
 * Hover or focus a citation and its card lights up; hover or focus a card and its phrase
 * lights up. Tab walks the citations and cards, Enter on a citation opens the rail on it,
 * Enter on a card calls onSourceClick, Escape closes the rail.
 */

/** One run of answer text. A string is plain text; an object cites a source or tool card by id. */
export type SourceRailSegment = string | { text: string; source: string };

/** One message in the thread. */
export type SourceRailMessage =
  | { role: "user"; text: string }
  | { role: "assistant"; paragraphs: SourceRailSegment[][] };

/** One card in the rail. A "source" card is numbered in order of first citation; a "tool" card shows a call the assistant made. */
export interface SourceRailSource {
  id: string;
  kind: "source" | "tool";
  /** Short site or origin label shown beside the number (source cards). */
  site?: string;
  /** Card heading. */
  title: string;
  /** Quoted excerpt under the heading (source cards), clamped to four lines. */
  snippet?: string;
  /** Grey line under the heading (tool cards). */
  detail?: string;
  /** Outcome line with an arrow (tool cards). */
  result?: string;
  /** Optional link, handed back to onSourceClick. */
  href?: string;
}

export interface SourceRailProps {
  /** The conversation: user questions and assistant answers. Assistant paragraphs are lists of segments; a segment `{ text, source }` cites the card with that id (empty text anchors a card at that spot without underlining anything). */
  thread?: SourceRailMessage[];
  /** The cards for the rail, in rail order. Ids are referenced by the thread segments. */
  sources?: SourceRailSource[];
  /** Controlled rail state: true shows the split view with the source rail. */
  overview?: boolean;
  /** Initial rail state when uncontrolled. */
  defaultOverview?: boolean;
  /** Called when the Overview button, a citation or Escape opens or closes the rail. */
  onOverviewChange?: (open: boolean) => void;
  /** Controlled id of the card the rail is pinned to. Leave undefined to let scrolling choose it. */
  active?: string | null;
  /** Initial pinned card id when uncontrolled. */
  defaultActive?: string | null;
  /** Called when the pinned card changes (scroll, keyboard, click). */
  onActiveChange?: (id: string | null) => void;
  /** Called when a card is clicked or activated with Enter or Space. */
  onSourceClick?: (source: SourceRailSource) => void;
  /** Called when the composer is submitted. The thread itself stays controlled by your props. */
  onSend?: (text: string) => void;
  /** Called when the round menu button is pressed. */
  onMenu?: () => void;
  /** Placeholder of the composer shown in the plain chat view. */
  placeholder?: string;
  /** Label of the button that opens and closes the rail. */
  label?: string;
  /** Plays a short guided tour (opens the rail, scrolls through every citation, closes it, loops). Stops for good on the first pointer, wheel or key input. */
  autoplay?: boolean;
  /** Page colour behind the whole piece. */
  background?: string;
  /** Fill of the rail cards. */
  surface?: string;
  /** Fill of the question bubbles, the menu button and the idle Overview button. */
  bubble?: string;
  /** Main text colour. */
  color?: string;
  /** Secondary text colour (sites, snippets, tool details, placeholder). */
  muted?: string;
  /** Accent for the active citation, its connector and the open Overview button. */
  accent?: string;
  /** Soft wash behind the active phrase. */
  highlight?: string;
  /** Colour of the centre hairline and the active card border. */
  line?: string;
  /** Colour of idle card borders, idle underlines and idle connectors. */
  border?: string;
  /** Colour of the underline under idle cited phrases. */
  underline?: string;
  /** Colour of the faint grid behind the rail. */
  grid?: string;
  /** Font stack for all text. */
  font?: string;
  /** Minimum height in px when the parent gives no height. */
  minHeight?: number;
  /** Extra class name on the root. */
  className?: string;
  /** Extra inline style on the root. */
  style?: React.CSSProperties;
}

const DEFAULT_SOURCES: SourceRailSource[] = [
  { id: "t-web", kind: "tool", title: "Searched the web", detail: "for \"when to feed a sourdough starter\"", result: "Found 5 articles" },
  { id: "s-cycle", kind: "source", site: "crumb.notes", title: "The starter cycle, explained", snippet: "A starter is ready for flour once it has risen to its peak and begun to sink back, often six to eight hours after a feed." },
  { id: "t-test", kind: "tool", title: "Ran a quick test", detail: "Fed one jar twice in a single warm day", result: "Peak came three hours later" },
  { id: "s-warm", kind: "source", site: "bakehouse.wiki", title: "Warm feeds vs. cold feeds", snippet: "A small feed in warm water wakes a sluggish starter and brings it to its peak within a few hours of mixing it." },
  { id: "s-pace", kind: "source", site: "levain.lab", title: "What sets the pace", snippet: "Room heat, hydration and the share of fresh whole grain flour all change how fast a starter rises and falls." },
  { id: "t-notes", kind: "tool", title: "Searched your notes", detail: "for feeds logged in the last month", result: "Found Rye, White, Spelt and the fridge jar" },
  { id: "s-build", kind: "source", site: "levain.lab", title: "Starter and levain", snippet: "A levain is built from a spoon of starter the night before and is used up entirely in the dough you mix next." },
  { id: "s-style", kind: "source", site: "crumb.notes", title: "Levain styles to try", snippet: "Stiff builds taste milder and keep longer, liquid ones ferment faster and bring a brighter, tangier crumb to the loaf." },
  { id: "t-read", kind: "tool", title: "Read Sunday loaf", detail: "Looked at its levain and bake steps", result: "Uses the whole levain on every bake" },
];

const DEFAULT_THREAD: SourceRailMessage[] = [
  { role: "user", text: "When does a sourdough starter really need a feed?" },
  {
    role: "assistant",
    paragraphs: [
      [
        { text: "", source: "t-web" },
        "Not when the clock says so. ",
        { text: "A starter wants flour once its yeast has eaten through the last feed, usually a while after it peaks and starts to fall", source: "s-cycle" },
        ". You can feed it on a timer, and ",
        { text: "two feeds close together in a warm kitchen just push the peak later", source: "t-test" },
        ".",
      ],
      [
        { text: "If you need it lively right now, say before an early bake, give it a small warm feed", source: "s-warm" },
        ". It wakes the culture fast and doubles in about four hours.",
      ],
      [
        "Your kitchen also sets the pace: ",
        { text: "a warmer room, a wetter mix, more fresh flour or a switch to whole grain all speed it up", source: "s-pace" },
        ". ",
        { text: "Your notes log feeds for three starters and a jar", source: "t-notes" },
        ".",
      ],
    ],
  },
  { role: "user", text: "How is that different from a levain for one bake?" },
  {
    role: "assistant",
    paragraphs: [
      [
        "It is the bread's side of the same culture. ",
        { text: "A levain is a small build taken from the starter the night before and fed only for that one dough", source: "s-build" },
        ", so the main jar stays untouched and its own schedule is settled by then.",
      ],
      [
        { text: "It can be built many ways: stiff, liquid, with rye, even with a spoon of honey", source: "s-style" },
        ", so keep the recipe simple and repeatable. ",
        { text: "Your Sunday loaf note adds the whole levain to the dough every time", source: "t-read" },
        ". Keep a spoonful back and only feed that jar from now on.",
      ],
    ],
  },
];

type CitedSeg = { key: string; source: string; msg: number; par: number; idx: number };

// Measured layout (px at a 393 px wide stage, the reference phone width).
const PAD = 20;
const HEAD_Y = 15.5; // card heading line, where connectors enter
const GAP = 11;

/* Scroll flick shape measured from the reference (velocity per frame at 30 fps). */
const FLICK = [4, 32, 44, 48, 44, 36, 28, 24, 20, 16, 12, 8, 4, 4, 4, 4];
const FLICK_CUM = (() => { const s = FLICK.reduce((a, b) => a + b, 0); let c = 0; return [0, ...FLICK.map((v) => (c += v) / s)]; })();
function flickAt(f: number) {
  if (f <= 0) return 0;
  if (f >= FLICK.length) return 1;
  const i = Math.floor(f), t = f - i;
  return FLICK_CUM[i] + (FLICK_CUM[i + 1] - FLICK_CUM[i]) * t;
}

/* Tour timeline in frames at 30 fps: matches the reference cadence. */
const TOUR = {
  on: 62,
  flicks: [110, 148, 186, 224, 262, 300, 338, 376],
  dist: [148, 60, 55, 130, 39, 180, 92, 114],
  off: 472,
  back: 545,
  end: 600,
};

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

export function SourceRail({
  thread = DEFAULT_THREAD,
  sources = DEFAULT_SOURCES,
  overview,
  defaultOverview = false,
  onOverviewChange,
  active,
  defaultActive = null,
  onActiveChange,
  onSourceClick,
  onSend,
  onMenu,
  placeholder = "Ask anything...",
  label = "Overview",
  autoplay = false,
  background = "#f5f7fb",
  surface = "#f8fafc",
  bubble = "#e8ebf0",
  color = "#111219",
  muted = "#6b6e75",
  accent = "#0a6cf5",
  highlight = "#e1ecfb",
  line = "#26283a",
  border = "#d6d9de",
  underline = "#c3c8cf",
  grid = "#e9ecf0",
  font = '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Inter", "Segoe UI", system-ui, sans-serif',
  minHeight = 560,
  className,
  style,
}: SourceRailProps) {
  const reduced = useReducedMotion();
  const uid = React.useId().replace(/[^a-zA-Z0-9]/g, "");

  // ---- state (controlled or not) ----
  const [ovInner, setOvInner] = React.useState(defaultOverview);
  const [actInner, setActInner] = React.useState<string | null>(defaultActive);
  const [hover, setHover] = React.useState<string | null>(null);
  const [tourOn, setTourOn] = React.useState(autoplay);
  const tourRef = React.useRef({ ov: false, act: null as string | null });
  const [tourState, setTourState] = React.useState({ ov: false, act: null as string | null });
  const isTour = tourOn && !reduced;
  const reducedRest = autoplay && reduced && overview === undefined;
  const ov = isTour ? tourState.ov : overview !== undefined ? overview : reducedRest ? true : ovInner;
  const cited = React.useMemo(() => {
    const out: CitedSeg[] = [];
    thread.forEach((m, mi) => {
      if (m.role !== "assistant") return;
      m.paragraphs.forEach((p, pi) => p.forEach((s, si) => {
        if (typeof s !== "string") out.push({ key: `${mi}-${pi}-${si}`, source: s.source, msg: mi, par: pi, idx: si });
      }));
    });
    return out;
  }, [thread]);
  const firstId = cited.length ? cited[0].source : null;
  const act = isTour ? tourState.act : active !== undefined ? active : actInner ?? (reducedRest ? cited[1]?.source ?? firstId : null);
  const shown = hover ?? act; // highlighted (blue) id

  const byId = React.useMemo(() => new Map(sources.map((s) => [s.id, s])), [sources]);
  const numbers = React.useMemo(() => {
    const m = new Map<string, number>(); let n = 0;
    for (const c of cited) { const s = byId.get(c.source); if (s && s.kind === "source" && !m.has(s.id)) m.set(s.id, ++n); }
    return m;
  }, [cited, byId]);
  // Rail order: order of first citation, then any uncited cards.
  const railIds = React.useMemo(() => {
    const seen: string[] = [];
    for (const c of cited) if (byId.has(c.source) && !seen.includes(c.source)) seen.push(c.source);
    for (const s of sources) if (!seen.includes(s.id)) seen.push(s.id);
    return seen;
  }, [cited, sources, byId]);

  const setOv = React.useCallback((v: boolean) => {
    if (overview === undefined) setOvInner(v);
    onOverviewChange?.(v);
  }, [overview, onOverviewChange]);
  const actRef = React.useRef(act);
  actRef.current = act;
  const setAct = React.useCallback((id: string | null) => {
    if (id === actRef.current) return;
    if (active === undefined) setActInner(id);
    onActiveChange?.(id);
  }, [active, onActiveChange]);

  // ---- refs ----
  const rootRef = React.useRef<HTMLDivElement>(null);
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const contentRef = React.useRef<HTMLDivElement>(null);
  const svgRef = React.useRef<SVGSVGElement>(null);
  const markerEls = React.useRef(new Map<string, HTMLElement>()); // per cited segment key
  const cardEls = React.useRef(new Map<string, HTMLElement>());
  const segEls = React.useRef(new Map<string, HTMLElement>()); // per cited segment key, always rendered
  const anim = React.useRef({ pos: new Map<string, number>(), target: new Map<string, number>(), anchors: new Map<string, { x: number; y: number; key: string }[]>(), divX: 0, cardX: 0, last: 0, raf: 0, until: 0, w: 0, keep: null as null | { key: string; off: number } });
  const [w, setW] = React.useState(393);

  // ---- measurement + rail layout ----
  const measure = React.useCallback(() => {
    const content = contentRef.current; if (!content) return;
    const cr = content.getBoundingClientRect();
    const a = anim.current;
    const W = content.clientWidth;
    a.divX = W / 2;
    a.cardX = W / 2 + 27.5;
    const anchors = new Map<string, { x: number; y: number; key: string }[]>();
    for (const c of cited) {
      const el = markerEls.current.get(c.key); if (!el) continue;
      const r = el.getBoundingClientRect();
      const empty = el.dataset.empty === "1";
      const y = empty ? r.top - cr.top + r.height * 0.5 : r.bottom - cr.top + 1.5;
      const list = anchors.get(c.source) || [];
      list.push({ x: r.right - cr.left + (empty ? 0 : 1), y, key: c.key });
      anchors.set(c.source, list);
    }
    a.anchors = anchors;
    // Desired top for each card: its first anchor at the heading line.
    const ids = railIds.filter((id) => cardEls.current.has(id));
    const h = ids.map((id) => cardEls.current.get(id)!.offsetHeight);
    const want = ids.map((id, i) => {
      const an = anchors.get(id)?.[0];
      return an ? an.y - HEAD_Y : i > 0 ? -1 : 0;
    });
    const top = want.slice();
    const pin = Math.max(0, ids.indexOf(actRef.current ?? ""));
    // Cards after the pinned one flow down, cards before it flow up.
    for (let i = pin + 1; i < ids.length; i++) top[i] = Math.max(want[i] < 0 ? -Infinity : want[i], top[i - 1] + h[i - 1] + GAP);
    for (let i = pin - 1; i >= 0; i--) top[i] = Math.min(want[i] < 0 ? Infinity : want[i], top[i + 1] - GAP - h[i]);
    ids.forEach((id, i) => a.target.set(id, top[i]));
    const railBottom = ids.length ? top[ids.length - 1] + h[ids.length - 1] + 40 : 0;
    content.style.setProperty("--rail-h", `${Math.max(0, railBottom)}px`);
  }, [cited, railIds]);

  const paint = React.useCallback(() => {
    const a = anim.current; const svg = svgRef.current; if (!svg) return;
    const shownId = shownRef.current;
    let html = "";
    const nodes: string[] = [];
    let activeSeg = "";
    for (const id of railIds) {
      const el = cardEls.current.get(id); if (!el) continue;
      const y = a.pos.get(id) ?? 0;
      el.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0)`;
      const list = a.anchors.get(id); if (!list) continue;
      const hy = y + HEAD_Y;
      for (const an of list.slice(0, 1)) {
        const on = id === shownId;
        const dx = a.cardX - a.divX;
        const d = `M${a.divX} ${an.y.toFixed(2)} C${(a.divX + dx * 0.55).toFixed(2)} ${an.y.toFixed(2)} ${(a.cardX - dx * 0.55).toFixed(2)} ${hy.toFixed(2)} ${a.cardX} ${hy.toFixed(2)}`;
        if (on) {
          activeSeg = `<path d="M${an.x.toFixed(2)} ${an.y.toFixed(2)} L${a.divX} ${an.y.toFixed(2)} ${d.slice(d.indexOf("C"))}" fill="none" stroke="var(--sr-accent)" stroke-width="1.4"/>`;
          activeSeg += `<rect x="${a.cardX - 3}" y="${(hy - 3).toFixed(2)}" width="6" height="6" fill="var(--sr-bg)" stroke="var(--sr-line)" stroke-width="1.1"/>`;
          nodes.push(`<rect x="${a.divX - 3}" y="${(an.y - 3).toFixed(2)}" width="6" height="6" fill="var(--sr-bg)" stroke="var(--sr-line)" stroke-width="1.1"/>`);
        } else {
          html += `<path d="${d}" fill="none" stroke="var(--sr-border)" stroke-width="1"/>`;
          nodes.push(`<rect x="${a.divX - 2.5}" y="${(an.y - 2.5).toFixed(2)}" width="5" height="5" fill="var(--sr-bg)" stroke="var(--sr-muted)" stroke-width="0.9"/>`);
        }
      }
    }
    svg.innerHTML = html + activeSeg + nodes.join("");
  }, [railIds]);

  const shownRef = React.useRef(shown);
  shownRef.current = shown;

  const kick = React.useCallback((ms = 0) => {
    const a = anim.current;
    a.until = Math.max(a.until, performance.now() + ms);
    if (a.raf) return;
    a.last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(64, now - a.last); a.last = now;
      const sc = scrollRef.current;
      // keep the reading position steady while the column reflows
      if (a.keep && sc && now < a.until) {
        const el = segEls.current.get(a.keep.key);
        if (el) { const r = el.getBoundingClientRect(); const sr = sc.getBoundingClientRect(); sc.scrollTop += r.top - sr.top - a.keep.off; }
      }
      measure();
      const k = reducedRef.current ? 1 : 1 - Math.exp(-dt / 85);
      let moving = false;
      a.target.forEach((t, id) => {
        const c = a.pos.has(id) ? a.pos.get(id)! : t;
        const n = Math.abs(t - c) < 0.05 ? t : c + (t - c) * k;
        if (n !== t) moving = true;
        a.pos.set(id, n);
      });
      paint();
      if (moving || now < a.until) a.raf = requestAnimationFrame(tick);
      else { a.raf = 0; a.keep = null; }
    };
    a.raf = requestAnimationFrame(tick);
  }, [measure, paint]);
  const reducedRef = React.useRef(reduced);
  reducedRef.current = reduced;

  React.useLayoutEffect(() => { measure(); if (anim.current.pos.size === 0) anim.current.target.forEach((t, id) => anim.current.pos.set(id, t)); paint(); kick(0); }, [measure, paint, kick, act, shown]);
  React.useEffect(() => () => { cancelAnimationFrame(anim.current.raf); anim.current.raf = 0; }, []);

  // First paint at the real width.
  React.useLayoutEffect(() => { if (rootRef.current) setW(rootRef.current.clientWidth); }, []);

  // Resize + font load
  React.useEffect(() => {
    const root = rootRef.current; if (!root) return;
    const ro = new ResizeObserver(() => { setW(root.clientWidth); kick(60); });
    ro.observe(root);
    if (contentRef.current) ro.observe(contentRef.current);
    (document as any).fonts?.ready?.then(() => kick(60));
    return () => ro.disconnect();
  }, [kick]);

  // Overview change: keep the reading spot steady, animate.
  const prevOv = React.useRef(ov);
  React.useLayoutEffect(() => {
    if (prevOv.current === ov) return;
    prevOv.current = ov;
    const sc = scrollRef.current; const a = anim.current;
    if (sc && sc.scrollTop > 4) {
      const sr = sc.getBoundingClientRect();
      let pick: { key: string; off: number } | null = null;
      const want = act ? cited.find((c) => c.source === act) : null;
      for (const c of want ? [want, ...cited] : cited) {
        const el = segEls.current.get(c.key); if (!el) continue;
        const r = el.getBoundingClientRect();
        if (r.top >= sr.top + 40 && r.top <= sr.bottom - 40) { pick = { key: c.key, off: r.top - sr.top }; break; }
      }
      a.keep = pick;
    } else a.keep = null;
    kick(reduced ? 30 : 520);
  }, [ov, act, cited, kick, reduced]);

  // Scroll chooses the pinned card when uncontrolled.
  const onScroll = React.useCallback(() => {
    if (!ov || active !== undefined || tourLive.current) return;
    const sc = scrollRef.current; if (!sc) return;
    const line = sc.scrollTop + sc.clientHeight * 0.42;
    let best: string | null = null, bd = Infinity;
    anim.current.anchors.forEach((list, id) => { for (const an of list) { const d = Math.abs(an.y - line); if (d < bd) { bd = d; best = id; } } });
    if (best) setAct(best);
  }, [ov, active, setAct]);

  // ---- tour ----
  const tourLive = React.useRef(false);
  tourLive.current = isTour;
  React.useEffect(() => {
    if (!isTour) return;
    const sc = scrollRef.current; if (!sc) return;
    const seq = cited.map((c) => c.source).filter((v, i, arr) => arr.indexOf(v) === i);
    let raf = 0; let t0 = performance.now(); let prev = t0; let seen = true;
    const io = typeof IntersectionObserver !== "undefined" ? new IntersectionObserver((e) => { seen = e[0]?.isIntersecting ?? true; }) : null;
    if (io && rootRef.current) io.observe(rootRef.current);
    let base = 0, lastFlick = -1, backFrom = -1;
    const set = (ovv: boolean, actv: string | null) => {
      const r = tourRef.current;
      if (r.ov !== ovv || r.act !== actv) { tourRef.current = { ov: ovv, act: actv }; setTourState({ ov: ovv, act: actv }); }
    };
    sc.scrollTop = 0;
    const run = (now: number) => {
      // Offscreen: hold the tour where it is.
      if (!seen) t0 += now - prev;
      prev = now;
      if (!seen) { raf = requestAnimationFrame(run); return; }
      const total = TOUR.end;
      const f = (((now - t0) / 1000) * 30) % total;
      if (f < TOUR.on) { set(false, null); if (f < 2) { sc.scrollTop = 0; lastFlick = -1; backFrom = -1; } }
      else if (f < TOUR.off) {
        let fi = -1; for (let i = 0; i < TOUR.flicks.length; i++) if (f >= TOUR.flicks[i]) fi = i;
        set(true, seq[Math.min(seq.length - 1, fi + 1)] ?? null);
        if (fi >= 0) {
          if (fi !== lastFlick) { base = sc.scrollTop; lastFlick = fi; }
          sc.scrollTop = base + TOUR.dist[fi] * flickAt(f - TOUR.flicks[fi]);
        }
      } else if (f < TOUR.back) set(false, seq[seq.length - 1] ?? null);
      else {
        set(false, null);
        if (backFrom < 0) backFrom = sc.scrollTop;
        const p = Math.min(1, (f - TOUR.back) / 40); const e = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
        sc.scrollTop = backFrom * (1 - e);
      }
      raf = requestAnimationFrame(run);
    };
    raf = requestAnimationFrame(run);
    // Hidden tabs stop requestAnimationFrame on their own.
    return () => { cancelAnimationFrame(raf); io?.disconnect(); };
  }, [isTour, cited]);
  const stopTour = React.useCallback(() => {
    if (!tourLive.current) return;
    tourLive.current = false;
    const s = tourRef.current;
    setOvInner(s.ov); setActInner(s.act);
    setTourOn(false);
  }, []);

  // ---- interactions ----
  const scrollToSeg = (id: string) => {
    const list = anim.current.anchors.get(id); const sc = scrollRef.current;
    if (!list || !sc) return;
    const y = list[0].y - sc.clientHeight * 0.42;
    const top = sc.scrollTop;
    if (list[0].y < top + 60 || list[0].y > top + sc.clientHeight - 60) sc.scrollTo({ top: y, behavior: reduced ? "auto" : "smooth" });
  };
  const onCite = (id: string) => {
    stopTour();
    setAct(id);
    if (!ov) setOv(true);
  };
  const onKeyRoot = (e: React.KeyboardEvent) => {
    stopTour();
    if (e.key === "Escape" && ov) { setOv(false); }
  };

  // ---- render helpers ----
  const split = ov;
  const colW = split ? Math.max(120, w / 2 - PAD - 1.5) : Math.max(120, w - PAD * 2);
  const ease = reduced ? "0ms" : split ? "270ms cubic-bezier(.3,.7,.25,1) 60ms" : "150ms cubic-bezier(.4,0,.4,1) 70ms";
  const vars = {
    "--sr-bg": background, "--sr-surface": surface, "--sr-bubble": bubble, "--sr-text": color, "--sr-muted": muted,
    "--sr-accent": accent, "--sr-hl": highlight, "--sr-line": line, "--sr-border": border, "--sr-ul": underline, "--sr-grid": grid,
  } as React.CSSProperties;

  const renderSeg = (s: SourceRailSegment, key: string, carry = "") => {
    if (typeof s === "string") return <React.Fragment key={key}>{s}</React.Fragment>;
    const src = byId.get(s.source);
    const num = numbers.get(s.source);
    const on = shown === s.source;
    const tool = src?.kind === "tool";
    const setEl = (el: HTMLElement | null) => { if (el) markerEls.current.set(key, el); else markerEls.current.delete(key); };
    if (!s.text) return <span key={key} ref={setEl} data-empty="1" aria-hidden="true" style={{ display: "inline-block", width: 0, height: "1em", verticalAlign: "-0.15em" }} />;
    const name = src ? (tool ? `Tool call: ${src.title}` : `Source ${num}: ${src.title}`) : "Source";
    // The last word, the marker and any punctuation after it never wrap apart.
    const cut = s.text.lastIndexOf(" ") + 1;
    const head = s.text.slice(0, cut), tail = s.text.slice(cut);
    return (
      <span
        key={key}
        ref={(el) => { if (el) segEls.current.set(key, el); else segEls.current.delete(key); }}
        className="sr-seg"
        data-on={split && on ? "1" : "0"}
        data-split={split ? "1" : "0"}
        onPointerEnter={() => split && setHover(s.source)}
        onPointerLeave={() => setHover((h) => (h === s.source ? null : h))}
      >{head}<span style={{ whiteSpace: "nowrap" }}>{tail}
        {(!tool || split) && (
          <button
            type="button"
            ref={setEl}
            className={tool ? "sr-mark sr-tool" : "sr-mark"}
            data-on={on && split ? "1" : "0"}
            tabIndex={tool && !split ? -1 : 0}
            aria-label={name}
            aria-pressed={split && act === s.source}
            onClick={() => onCite(s.source)}
            onFocus={() => { if (split) { setHover(s.source); setAct(s.source); } }}
            onBlur={() => setHover((h) => (h === s.source ? null : h))}
          >{tool ? "" : num}</button>
        )}{carry && <span className="sr-carry">{carry}</span>}</span></span>
    );
  };
  const renderPar = (p: SourceRailSegment[], base: string) => {
    const out: React.ReactNode[] = [];
    let skip = "";
    p.forEach((s, si) => {
      if (typeof s === "string") {
        const t = skip ? s.slice(skip.length) : s; skip = "";
        if (t) out.push(renderSeg(t, `${base}-${si}`));
        return;
      }
      const next = p[si + 1];
      const m = typeof next === "string" && s.text ? next.match(/^[.,;:!?)]+/) : null;
      skip = m ? m[0] : "";
      out.push(renderSeg(s, `${base}-${si}`, skip));
    });
    return out;
  };

  const [draft, setDraft] = React.useState("");

  return (
    <div
      ref={rootRef}
      className={className}
      data-sr={uid}
      onPointerDown={stopTour}
      onWheel={stopTour}
      onTouchStart={stopTour}
      onKeyDown={onKeyRoot}
      style={{
        ...vars,
        position: "relative", width: "100%", height: "100%", minHeight, overflow: "hidden",
        background: "var(--sr-bg)", color: "var(--sr-text)", fontFamily: font, boxSizing: "border-box",
        WebkitFontSmoothing: "antialiased", isolation: "isolate", ...style,
      }}
    >
      <style>{`
[data-sr="${uid}"] *{box-sizing:border-box}
[data-sr="${uid}"] button{font:inherit;color:inherit}
[data-sr="${uid}"] .sr-seg{transition:background-color 220ms ease, box-shadow 220ms ease;border-radius:2px;-webkit-box-decoration-break:clone;box-decoration-break:clone}
[data-sr="${uid}"] .sr-seg[data-split="1"]{box-shadow:inset 0 -1.3px 0 var(--sr-ul)}
[data-sr="${uid}"] .sr-seg[data-on="1"]{background:var(--sr-hl);box-shadow:inset 0 -1.4px 0 var(--sr-accent)}
[data-sr="${uid}"] .sr-carry{background:var(--sr-bg)}
[data-sr="${uid}"] .sr-mark{display:inline-flex;align-items:center;justify-content:center;width:0.96em;height:0.96em;margin:0 0 0 0.28em;padding:0;border:0;border-radius:50%;background:#e5e7eb;color:#3f4147;line-height:1;font-weight:600;font-feature-settings:"tnum";cursor:pointer;transition:background-color 200ms ease,color 200ms ease;position:relative}
[data-sr="${uid}"] .sr-mark::after{content:"";position:absolute;inset:-6px}
[data-sr="${uid}"] .sr-mark{font-size:0.56em;width:1.75em;height:1.75em;vertical-align:0.18em}
[data-sr="${uid}"] .sr-mark[data-on="1"]{background:var(--sr-accent);color:#ffffff}
[data-sr="${uid}"] .sr-tool{border-radius:0;width:0.95em;height:0.95em;background:transparent;border:1.3px solid var(--sr-text);vertical-align:0.12em;margin-left:0.45em;font-size:0.56em}
[data-sr="${uid}"] .sr-tool[data-on="1"]{background:var(--sr-accent);border-color:var(--sr-accent)}
[data-sr="${uid}"] .sr-mark:focus-visible,[data-sr="${uid}"] .sr-btn:focus-visible,[data-sr="${uid}"] .sr-card:focus-visible,[data-sr="${uid}"] .sr-send:focus-visible{outline:2px solid var(--sr-accent);outline-offset:2px}
[data-sr="${uid}"] .sr-in:focus-within{box-shadow:0 0 0 2px var(--sr-accent)}
[data-sr="${uid}"] .sr-card{transition:border-color 200ms ease, box-shadow 200ms ease, opacity 260ms ease}
[data-sr="${uid}"] .sr-card[data-on="1"]{border-color:var(--sr-line);box-shadow:0 0 0 0.6px var(--sr-line)}
[data-sr="${uid}"] .sr-card:hover{border-color:var(--sr-muted)}
[data-sr="${uid}"] .sr-card[data-on="1"]:hover{border-color:var(--sr-line)}
[data-sr="${uid}"] .sr-scroll{scrollbar-width:none}
[data-sr="${uid}"] .sr-scroll::-webkit-scrollbar{display:none}
[data-sr="${uid}"] .sr-snip{display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden}
      `}</style>

      {/* header */}
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 64, pointerEvents: "none", zIndex: 3 }}>
        <button type="button" className="sr-btn" aria-label="Menu" onClick={() => onMenu?.()} style={{ position: "absolute", left: 19.5, top: 16.5, width: 31, height: 31, borderRadius: "50%", border: 0, padding: 0, background: "var(--sr-bubble)", display: "grid", placeItems: "center", cursor: "pointer", pointerEvents: "auto" }}>
          <svg width="14" height="10" viewBox="0 0 14 10" aria-hidden="true"><path d="M1 1.2h12M1 5h12M1 8.8h12" stroke="#55575e" strokeWidth="1.35" strokeLinecap="round" /></svg>
        </button>
        <button type="button" className="sr-btn sr-ov" aria-pressed={split} onClick={() => { stopTour(); setOv(!split); }} style={{ position: "absolute", right: 20, top: 18.5, height: 27, padding: "0 11.5px", borderRadius: 14, border: 0, cursor: "pointer", pointerEvents: "auto", fontSize: 11.3, fontWeight: 500, letterSpacing: "0.005em", background: split ? "var(--sr-accent)" : "var(--sr-bubble)", color: split ? "#ffffff" : "var(--sr-text)", transition: reduced ? "none" : "background-color 120ms ease, color 120ms ease" }}>{label}</button>
      </div>

      {/* centre hairline */}
      <div aria-hidden="true" style={{ position: "absolute", top: 0, bottom: 0, left: split ? "50%" : "calc(100% + 2px)", width: 1.2, marginLeft: -0.6, background: "var(--sr-line)", transition: `left ${ease}`, zIndex: 2, pointerEvents: "none" }} />

      {/* scrolling thread */}
      <div
        ref={scrollRef}
        className="sr-scroll"
        onScroll={onScroll}
        style={{
          position: "absolute", inset: 0, overflowY: "auto", overflowX: "hidden", overscrollBehavior: "contain",
          WebkitMaskImage: `linear-gradient(to bottom, transparent 30px, #000 64px, #000 ${split ? "calc(100% - 20px)" : "calc(100% - 92px)"}, transparent ${split ? "100%" : "calc(100% - 62px)"})`,
          maskImage: `linear-gradient(to bottom, transparent 30px, #000 64px, #000 ${split ? "calc(100% - 20px)" : "calc(100% - 92px)"}, transparent ${split ? "100%" : "calc(100% - 62px)"})`,
        }}
      >
        <div ref={contentRef} style={{ position: "relative", minHeight: "max(100%, var(--rail-h, 0px))", padding: `77.5px 0 ${split ? 48 : 110}px` }}>
          {/* connectors */}
          <svg ref={svgRef} aria-hidden="true" style={{ position: "absolute", left: 0, top: 0, width: "100%", height: "100%", overflow: "visible", pointerEvents: "none", zIndex: 1, opacity: split ? 1 : 0, transition: reduced ? "none" : split ? "opacity 240ms ease 200ms" : "opacity 120ms ease" }} />

          {/* messages */}
          <div role="log" aria-label="Conversation" style={{ position: "relative", marginLeft: PAD, width: colW, transition: `width ${ease}, font-size ${ease}`, fontSize: split ? 13.3 : 15.6, lineHeight: split ? 1.585 : 1.655, letterSpacing: "-0.003em" }}>
            {thread.map((m, mi) => m.role === "user" ? (
              <div key={mi} style={{ display: "flex", justifyContent: "flex-end", margin: mi === 0 ? "0 0 26px" : "37px 0 29px" }}>
                <div style={{ maxWidth: split ? "72%" : "80%", background: "var(--sr-bubble)", color: "var(--sr-text)", borderRadius: split ? 15 : 18, padding: split ? "8px 11px" : "9.5px 13.5px", fontSize: split ? "0.98em" : "0.99em", lineHeight: split ? 1.43 : 1.57, transition: `max-width ${ease}, padding ${ease}` }}>{m.text}</div>
              </div>
            ) : (
              <div key={mi}>
                {m.paragraphs.map((p, pi) => (
                  <p key={pi} style={{ margin: pi === 0 ? 0 : "0.72em 0 0" }}>{renderPar(p, `${mi}-${pi}`)}</p>
                ))}
              </div>
            ))}
          </div>
          {/* rail grid + cards */}
          <div aria-hidden={!split} style={{
            position: "absolute", top: 0, bottom: 0, left: "50%", right: 0,
            backgroundImage: "linear-gradient(to right, var(--sr-grid) 1px, transparent 1px), linear-gradient(to bottom, var(--sr-grid) 1px, transparent 1px)",
            backgroundSize: "24.5px 24.5px", backgroundPosition: "11px 6px",
            opacity: split ? 1 : 0, transform: split ? "none" : "translateX(55%)",
            transition: reduced ? "none" : split ? "opacity 240ms ease 110ms, transform 270ms cubic-bezier(.3,.7,.25,1) 60ms" : "opacity 140ms ease 70ms, transform 150ms cubic-bezier(.4,0,.4,1) 70ms",
            pointerEvents: split ? "auto" : "none", visibility: split ? "visible" : undefined,
          }}>
            <div role="list" aria-label="Sources and tool calls">
              {railIds.map((id) => {
                const s = byId.get(id)!;
                const on = shown === id;
                return (
                  <div
                    role="listitem"
                    key={id}
                    style={{ position: "absolute", left: 27.5, right: 12, top: 0, maxWidth: 300 }}
                    ref={(el) => { if (el) cardEls.current.set(id, el); else cardEls.current.delete(id); }}
                  >
                    <button
                      type="button"
                      className="sr-card"
                      data-on={on ? "1" : "0"}
                      tabIndex={split ? 0 : -1}
                      aria-label={s.kind === "tool" ? `Tool call: ${s.title}. ${s.detail ?? ""} ${s.result ?? ""}` : `Source ${numbers.get(id) ?? ""}, ${s.site ?? ""}: ${s.title}`}
                      onClick={() => { stopTour(); setAct(id); scrollToSeg(id); onSourceClick?.(s); }}
                      onFocus={() => { setHover(id); setAct(id); scrollToSeg(id); }}
                      onBlur={() => setHover((h) => (h === id ? null : h))}
                      onPointerEnter={() => setHover(id)}
                      onPointerLeave={() => setHover((h) => (h === id ? null : h))}
                      style={{
                        display: "block", width: "100%", textAlign: "left", cursor: "pointer", margin: 0,
                        background: "var(--sr-surface)", border: "1px solid var(--sr-border)", borderRadius: 10,
                        padding: "9px 11px 11px", color: "var(--sr-text)",
                      }}
                    >
                      {s.kind === "tool" ? (
                        <>
                          <div style={{ display: "flex", alignItems: "flex-start", gap: 7, fontSize: 12.6, lineHeight: "16px", fontWeight: 600, letterSpacing: "-0.005em", paddingTop: 0 }}>
                            <span aria-hidden="true" style={{ flex: "none", width: 7.5, height: 7.5, marginTop: 4.3, border: "1.2px solid var(--sr-text)", background: on ? "var(--sr-accent)" : "transparent", borderColor: on ? "var(--sr-accent)" : "var(--sr-text)", transition: "background-color 200ms ease" }} />
                            <span>{s.title}</span>
                          </div>
                          {s.detail && <div style={{ marginTop: 5, fontSize: 11.3, lineHeight: "15.2px", color: "var(--sr-muted)" }}>{s.detail}</div>}
                          {s.result && <div style={{ marginTop: 4, fontSize: 11.3, lineHeight: "15.2px", fontWeight: 500, color: "var(--sr-text)", opacity: 0.88, display: "flex", gap: 4 }}><span aria-hidden="true">{"→"}</span><span>{s.result}</span></div>}
                        </>
                      ) : (
                        <>
                          <div style={{ display: "flex", alignItems: "center", gap: 6, height: 13, fontSize: 10.4, color: "var(--sr-muted)" }}>
                            <span aria-hidden="true" style={{ flex: "none", width: 12.5, height: 12.5, borderRadius: "50%", display: "grid", placeItems: "center", fontSize: 7.6, fontWeight: 600, background: on ? "var(--sr-accent)" : "#e5e7eb", color: on ? "#ffffff" : "#3f4147", transition: "background-color 200ms ease" }}>{numbers.get(id)}</span>
                            <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{s.site}</span>
                          </div>
                          <div style={{ marginTop: 8, fontSize: 12.6, lineHeight: "16px", fontWeight: 600, letterSpacing: "-0.005em" }}>{s.title}</div>
                          {s.snippet && (
                            <div style={{ marginTop: 7, paddingLeft: 9, borderLeft: `1.4px solid ${on ? "var(--sr-accent)" : "var(--sr-border)"}`, transition: "border-color 200ms ease" }}>
                              <div className="sr-snip" style={{ fontSize: 11.3, lineHeight: "15.2px", color: "var(--sr-muted)" }}>{s.snippet}</div>
                            </div>
                          )}
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* composer */}
      <form
        className="sr-in"
        onSubmit={(e) => { e.preventDefault(); const t = draft.trim(); if (t) { onSend?.(t); setDraft(""); } }}
        aria-hidden={split}
        style={{
          position: "absolute", left: 16, right: 16, bottom: 14, height: 42, borderRadius: 21, zIndex: 3,
          background: "var(--sr-bg)", border: "1px solid #d3d6db", boxShadow: "0 1px 0 rgba(0,0,0,0.02)",
          display: "flex", alignItems: "center", gap: 8, padding: "0 4.5px",
          opacity: split ? 0 : 1, pointerEvents: split ? "none" : "auto",
          transition: reduced ? "none" : "opacity 200ms ease",
        }}
      >
        <button type="button" className="sr-send" tabIndex={split ? -1 : 0} aria-label="Add attachment" style={{ flex: "none", width: 33, height: 33, borderRadius: "50%", border: 0, padding: 0, background: "#dfe7f3", display: "grid", placeItems: "center", cursor: "pointer" }}>
          <svg width="13" height="13" viewBox="0 0 13 13" aria-hidden="true"><path d="M6.5 1v11M1 6.5h11" stroke="#2c3e5c" strokeWidth="1.4" strokeLinecap="round" /></svg>
        </button>
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          tabIndex={split ? -1 : 0}
          placeholder={placeholder}
          aria-label="Message"
          style={{ flex: 1, minWidth: 0, border: 0, outline: "none", background: "transparent", font: "inherit", fontSize: 15.2, color: "var(--sr-text)" }}
          className="sr-input"
        />
        <button type="submit" className="sr-send" tabIndex={split ? -1 : 0} aria-label="Send" disabled={!draft.trim()} style={{ flex: "none", width: 31, height: 31, borderRadius: "50%", border: 0, padding: 0, background: draft.trim() ? "var(--sr-accent)" : "#e4e7ec", display: "grid", placeItems: "center", cursor: draft.trim() ? "pointer" : "default" }}>
          <svg width="12" height="13" viewBox="0 0 12 13" aria-hidden="true"><path d="M6 12V1.5M1.5 5.8 6 1.3l4.5 4.5" fill="none" stroke={draft.trim() ? "#ffffff" : "#f6f7f9"} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </button>
      </form>
      <style>{`[data-sr="${uid}"] .sr-input::placeholder{color:#9a9da4}`}</style>
    </div>
  );
}

export default SourceRail;
