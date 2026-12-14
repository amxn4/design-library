"use client";

import {
  useCallback, useEffect, useId, useRef, useState,
  type CSSProperties, type KeyboardEvent, type MouseEvent, type ReactNode, type RefObject,
} from "react";

/**
 * Liquid Glass Contour Navigation. MIT. Troy Lorents / AutomateFlows.
 *
 * A section bar for long pages. One continuous line runs along the bottom of the
 * glass and rises into a rounded dome around the current item. The dome is
 * measured from the item itself, so it always fits its icon and label. On change
 * the leading edge moves first and the trailing edge follows, so the dome
 * stretches toward its destination. Keep labels to one short word: the dome is
 * roundest then. Icons are optional; without them the bar is a slim text bar.
 *
 * - Controlled: pass `activeId`. `useSectionSpy` (exported below) derives it from scroll.
 * - Items are real links. Long sets scroll sideways and keep the current label in view.
 * - The glass is clear by default: the page bends and fringes at the rim, and
 *   labels carry a soft halo instead of sitting on a scrim. Chromium renders the
 *   refraction; other browsers get frost.
 * - Colors come from the host theme. No runtime dependencies besides React.
 */

type ContourItem = {
  id: string;
  label: string;
  href: string;
  /** Optional icon shown above the label, for example a lucide-react icon. */
  icon?: ReactNode;
  /** Shown as a dot and read aloud, for example "updated this week". */
  badge?: string;
};

type ContourGlass = {
  /** Backdrop blur in px. 0 to 40. Default 8: light frost that keeps labels readable over text. Lower it for clearer glass. */
  blur?: number;
  /** How much of the card color fills the glass. 0 to 0.95. Default 0.58. */
  opacity?: number;
  /** Backdrop saturation. 0.5 to 2. Default 1.4. */
  saturation?: number;
  /** Any CSS color. Defaults to the host card color. */
  tint?: string;
  /** Specular rim strength. 0 to 1. Default 1. */
  edge?: number;
  /** Edge refraction in px, Chromium only. 0 to 60. Default 16. */
  distortion?: number;
};

type LiquidGlassContourNavigationProps = {
  items: ContourItem[];
  /** The section in view. Omit it and the line stays flat. */
  activeId?: string;
  /** Accessible name of the navigation landmark. */
  label?: string;
  /** How far the contour rises. 0 to 1. Default 1 wraps the whole label. */
  contourHeight?: number;
  /** Alias of `contourHeight`, kept for earlier versions. */
  effectIntensity?: number;
  glass?: ContourGlass;
  /** Force a scheme. Omit to follow the host theme. */
  theme?: "light" | "dark";
  /** Line color. Defaults to the host primary color. */
  accent?: string;
  /** Set false to disable the travel animation. Reduced-motion users never get it. */
  motion?: boolean;
  effects?: {
    /** Travel speed multiplier. 0.5 to 2. */
    speed?: number;
    /** How far the trailing edge lags the leading one. 0 to 1. Default 0.5. */
    stretch?: number;
  };
  /** For client routers and scroll handling. Call event.preventDefault() to take over. */
  onNavigate?: (item: ContourItem, event: MouseEvent<HTMLAnchorElement>) => void;
  className?: string;
  style?: CSSProperties;
};

const SHOULDER = 16;
const CROWN = 36;
const REACH = 8;

const clamp = (value: number | undefined, fallback: number, min: number, max: number) =>
  typeof value === "number" && Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback;

/** The line: flat along the floor, then one rounded dome over the current item. */
function contour(width: number, left: number, right: number, crest: number, FLOOR: number) {
  // A short handle at the foot and a long one at the crown: the line flares out of
  // the floor and rolls over the item. Short items close into a full dome.
  const crown = Math.min(CROWN, (right - left) / 2);
  const run = SHOULDER + crown;
  const foot = run * .42;
  const roll = run * .62;
  return `M0 ${FLOOR}H${left - SHOULDER}` +
    `C${left - SHOULDER + foot} ${FLOOR} ${left + crown - roll} ${crest} ${left + crown} ${crest}` +
    `H${right - crown}` +
    `C${right - crown + roll} ${crest} ${right + SHOULDER - foot} ${FLOOR} ${right + SHOULDER} ${FLOOR}H${width}`;
}

const styles = `
.lgc {
  --lgc-card: var(--color-card, Canvas);
  --lgc-ink: var(--color-card-foreground, var(--color-foreground, CanvasText));
  --lgc-accent: var(--color-primary, Highlight);
  --lgc-focus: color-mix(in srgb, var(--color-ring, Highlight) 35%, var(--lgc-ink));
  --lgc-tint: var(--lgc-card);
  --lgc-halo: color-mix(in srgb, var(--lgc-card) 92%, transparent);
  /* Without the refraction filter, clear glass is only a hole, so it falls back to frost. */
  --lgc-frost: max(var(--lgc-blur), 14px);
  --lgc-fill: max(var(--lgc-opacity), .66);
  --lgc-light: light-dark(Canvas, CanvasText);
  --lgc-shade: light-dark(CanvasText, Canvas);
  box-sizing: border-box;
  inline-size: 100%;
  min-inline-size: 0;
  color: var(--lgc-ink);
  font: inherit;
}
.lgc[data-theme="light"] { color-scheme: light; }
.lgc[data-theme="dark"] { color-scheme: dark; }
.lgc[data-theme] { --lgc-card: Canvas; --lgc-ink: CanvasText; }
.lgc[data-lensed] { --lgc-frost: var(--lgc-blur); --lgc-fill: var(--lgc-opacity); }
.lgc *, .lgc *::before, .lgc *::after { box-sizing: border-box; }

.lgc-bar {
  position: relative;
  inline-size: fit-content;
  max-inline-size: 100%;
  block-size: var(--lgc-height);
  margin-inline: auto;
  border-radius: calc(var(--lgc-height) / 2);
}
.lgc-surface {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background:
    linear-gradient(to bottom, color-mix(in srgb, var(--lgc-light) 14%, transparent), transparent 70%),
    color-mix(in srgb, var(--lgc-tint) calc(var(--lgc-fill) * 100%), transparent);
  -webkit-backdrop-filter: blur(var(--lgc-frost)) saturate(var(--lgc-saturation)) brightness(1.04);
  backdrop-filter: blur(var(--lgc-frost)) saturate(var(--lgc-saturation)) brightness(1.04);
  box-shadow:
    inset 1px 1px 0 color-mix(in srgb, var(--lgc-light) calc(var(--lgc-edge) * 90%), transparent),
    inset -1px -1px 0 color-mix(in srgb, var(--lgc-light) calc(var(--lgc-edge) * 60%), transparent),
    inset 0 0 0 1px color-mix(in srgb, var(--lgc-light) calc(var(--lgc-edge) * 24%), transparent),
    inset 0 6px 10px -6px color-mix(in srgb, var(--lgc-light) calc(var(--lgc-edge) * 55%), transparent),
    0 0 0 1px color-mix(in srgb, var(--lgc-shade) 9%, transparent),
    0 14px 28px -18px color-mix(in srgb, var(--lgc-shade) 55%, transparent);
  pointer-events: none;
}
.lgc[data-lensed] .lgc-surface {
  backdrop-filter: var(--lgc-lens, blur(0px)) blur(var(--lgc-frost)) saturate(var(--lgc-saturation)) brightness(1.04);
}
.lgc-scroll {
  position: relative;
  block-size: 100%;
  overflow: auto hidden;
  border-radius: inherit;
  scrollbar-width: none;
  overscroll-behavior-x: contain;
  mask-image: linear-gradient(to right, transparent, black var(--lgc-fade-start, 0px), black calc(100% - var(--lgc-fade-end, 0px)), transparent);
}
.lgc-scroll::-webkit-scrollbar { display: none; }
.lgc-scroll[data-more~="start"] { --lgc-fade-start: 28px; }
.lgc-scroll[data-more~="end"] { --lgc-fade-end: 28px; }
.lgc-track {
  position: relative;
  display: flex;
  inline-size: max-content;
  block-size: 100%;
  padding-inline: 22px;
}
.lgc-line { position: absolute; inset: 0 auto auto 0; overflow: visible; pointer-events: none; }
.lgc-line path { fill: none; stroke-linecap: round; stroke-linejoin: round; }
.lgc-line .lgc-area { stroke: none; }
.lgc-line .lgc-halo { stroke: var(--lgc-accent); stroke-width: 5; opacity: .2; filter: blur(3px); }
.lgc-line .lgc-stroke { stroke: color-mix(in srgb, var(--lgc-accent) 72%, var(--lgc-light)); stroke-width: 1.5; }
.lgc-bar:not([data-ready]) .lgc-line { visibility: hidden; }

.lgc-link {
  position: relative;
  display: grid;
  place-items: center;
  min-inline-size: 44px;
  padding-inline: 15px;
  border-radius: calc(var(--lgc-height) / 2);
  color: color-mix(in srgb, var(--lgc-ink) 78%, transparent);
  text-shadow: 0 0 2px var(--lgc-halo), 0 0 5px var(--lgc-halo), 0 0 10px var(--lgc-halo), 0 0 16px var(--lgc-halo);
  font-size: .875rem;
  font-weight: 550;
  line-height: 1;
  letter-spacing: -.005em;
  text-decoration: none;
  white-space: nowrap;
  transition: color .2s;
  -webkit-tap-highlight-color: transparent;
  touch-action: manipulation;
}
/* Reserve the heavier active width so labels never shift when the selection changes. */
.lgc-label { display: grid; justify-items: center; padding-block-end: 3px; }
.lgc-label::after {
  content: attr(data-label);
  block-size: 0;
  overflow: hidden;
  font-weight: 680;
  visibility: hidden;
}
.lgc-body { display: grid; justify-items: center; }
.lgc-icon { display: none; }
.lgc-bar[data-icons] .lgc-link { min-inline-size: 74px; padding-inline: 12px; font-size: .75rem; font-weight: 600; }
.lgc-bar[data-icons] .lgc-body { gap: 6px; padding-block-end: 4px; }
.lgc-bar[data-icons] .lgc-label { padding-block-end: 0; }
.lgc-bar[data-icons] .lgc-icon {
  display: grid;
  place-items: center;
  inline-size: 22px;
  block-size: 22px;
  filter: drop-shadow(0 0 4px var(--lgc-halo)) drop-shadow(0 0 1px var(--lgc-halo));
}
.lgc-icon > svg { inline-size: 100%; block-size: 100%; stroke-width: 1.75; }
.lgc-bar[data-icons] .lgc-link:focus-visible::before { inset: 6px 6px 11px; border-radius: 18px; }
.lgc-bar[data-icons] .lgc-badge { inset-block-start: 10px; inset-inline: calc(50% + 9px) auto; }
.lgc-link:hover { color: var(--lgc-ink); }
.lgc-link[aria-current="location"] { color: var(--lgc-ink); font-weight: 680; }
.lgc-link:focus-visible { outline: none; }
.lgc-link:focus-visible::before {
  content: "";
  position: absolute;
  inset: 7px 4px 10px;
  border-radius: inherit;
  outline: 2px solid var(--lgc-focus);
}
.lgc-badge {
  position: absolute;
  inset-block-start: 13px;
  inset-inline-end: 7px;
  inline-size: 6px;
  block-size: 6px;
  border-radius: 50%;
  background: var(--lgc-accent);
}

@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  .lgc-surface { background: var(--lgc-card); }
}
@media (prefers-reduced-transparency: reduce), (prefers-contrast: more) {
  .lgc-surface { background: var(--lgc-card); -webkit-backdrop-filter: none; backdrop-filter: none; }
  .lgc-link { color: var(--lgc-ink); }
}
@media (prefers-reduced-motion: reduce) { .lgc-link { transition: none; } }
@media (forced-colors: active) {
  .lgc-surface { background: Canvas; border: 1px solid CanvasText; box-shadow: none; -webkit-backdrop-filter: none; backdrop-filter: none; }
  .lgc-line .lgc-stroke { stroke: Highlight; }
  .lgc-line :is(.lgc-halo, .lgc-area) { display: none; }
  .lgc-link { color: LinkText; }
  .lgc-link:focus-visible::before { outline-color: Highlight; }
}
`;

const SVG = "http://www.w3.org/2000/svg";

/**
 * Chromium only: bends the backdrop along the rounded edge of the bar and lets each
 * colour bend by a slightly different amount, which fringes the rim the way thick
 * glass does. The map depends on size alone, so it is rebuilt only on resize.
 * Other browsers, and reduced-transparency settings, keep plain frost.
 */
function useEdgeLens(surface: RefObject<HTMLElement | null>, strength: number, id: string) {
  useEffect(() => {
    const node = surface.current;
    const host = node?.closest<HTMLElement>(".lgc");
    const chromium = /Chrome|Chromium|Edg/.test(navigator.userAgent) && !/CriOS/.test(navigator.userAgent);
    if (!node || !host || strength === 0 || !chromium || !CSS.supports("backdrop-filter", "url(#lens)")) return;

    const calm = window.matchMedia("(prefers-reduced-transparency: reduce), (prefers-contrast: more), (forced-colors: active)");
    const svg = document.createElementNS(SVG, "svg");
    svg.setAttribute("width", "0");
    svg.setAttribute("height", "0");
    svg.setAttribute("aria-hidden", "true");
    svg.style.position = "absolute";
    host.append(svg);
    let frame = 0, signature = "";

    const clear = () => {
      node.style.removeProperty("--lgc-lens");
      node.style.removeProperty("mask-image");
      delete host.dataset.lensed;
      svg.replaceChildren();
      signature = "";
    };
    const set = (element: SVGElement, values: Record<string, string>) => {
      for (const [key, value] of Object.entries(values)) element.setAttribute(key, value);
      return element;
    };

    const build = () => {
      frame = 0;
      const width = node.offsetWidth, height = node.offsetHeight;
      if (calm.matches || !width || !height) return clear();
      const radius = Math.min(parseFloat(getComputedStyle(node).borderTopLeftRadius) || 0, width / 2, height / 2);
      const next = `${width}:${height}:${radius}`;
      if (next === signature) return;

      // Signed distance to the rounded edge, negative inside.
      const distance = (x: number, y: number) => {
        const dx = Math.abs(x - width / 2) - width / 2 + radius, dy = Math.abs(y - height / 2) - height / 2 + radius;
        return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - radius;
      };
      const scale = Math.min(.5, 280 / width, 320 / height);
      const map = document.createElement("canvas");
      map.width = Math.ceil(width * scale);
      map.height = Math.ceil(height * scale);
      const context = map.getContext("2d");
      if (!context) return;
      const image = context.createImageData(map.width, map.height);
      const bevel = Math.min(12, height / 4);
      for (let row = 0; row < map.height; row++) {
        for (let column = 0; column < map.width; column++) {
          const x = (column + .5) * width / map.width, y = (row + .5) * height / map.height;
          const d = distance(x, y);
          // Strongest at the rim and gone by the bevel depth.
          const bend = d < 0 ? (1 - Math.min(1, -d / bevel)) ** 2 : 0;
          const gx = distance(x + 1, y) - distance(x - 1, y), gy = distance(x, y + 1) - distance(x, y - 1);
          const length = Math.hypot(gx, gy) || 1;
          const pixel = (row * map.width + column) * 4;
          image.data[pixel] = 128 + gx / length * bend * 110;
          image.data[pixel + 1] = 128 + gy / length * bend * 110;
          image.data[pixel + 2] = 128;
          image.data[pixel + 3] = 255;
        }
      }
      context.putImageData(image, 0, 0);

      const filter = set(document.createElementNS(SVG, "filter"), {
        id: `lgc-lens-${id}`, x: "0", y: "0", width: "100%", height: "100%", "color-interpolation-filters": "sRGB",
      });
      filter.append(set(document.createElementNS(SVG, "feImage"), {
        href: map.toDataURL(), width: "100%", height: "100%", preserveAspectRatio: "none", result: "map",
      }));
      const channels = [
        ["1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0", 1],
        ["0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 1 0", .94],
        ["0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 1 0", .88],
      ] as const;
      channels.forEach(([matrix, amount], channel) => {
        filter.append(
          set(document.createElementNS(SVG, "feDisplacementMap"), {
            in: "SourceGraphic", in2: "map", scale: String(strength * amount), xChannelSelector: "R", yChannelSelector: "G",
          }),
          set(document.createElementNS(SVG, "feColorMatrix"), { type: "matrix", values: matrix, result: `c${channel}` }),
        );
        if (channel === 0) return;
        filter.append(set(document.createElementNS(SVG, "feBlend"), {
          in: channel === 1 ? "c0" : "c01", in2: `c${channel}`, mode: "screen", ...(channel === 1 ? { result: "c01" } : {}),
        }));
      });
      // Displaced pixels can escape a rounded corner in Chromium, so the surface is masked by its own outline.
      const mask = set(document.createElementNS(SVG, "mask"), {
        id: `lgc-mask-${id}`, maskUnits: "userSpaceOnUse", maskContentUnits: "userSpaceOnUse",
        x: "0", y: "0", width: String(width), height: String(height),
      });
      mask.append(set(document.createElementNS(SVG, "rect"), { width: String(width), height: String(height), rx: String(radius), fill: "white" }));
      svg.replaceChildren(filter, mask);
      node.style.setProperty("--lgc-lens", `url(#lgc-lens-${id})`);
      node.style.setProperty("mask-image", `url(#lgc-mask-${id})`);
      host.dataset.lensed = "true";
      signature = next;
    };

    const schedule = () => { if (!frame) frame = requestAnimationFrame(build); };
    const observer = new ResizeObserver(schedule);
    observer.observe(node);
    calm.addEventListener("change", schedule);
    schedule();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      calm.removeEventListener("change", schedule);
      clear();
      svg.remove();
    };
  }, [surface, strength, id]);
}

function useReducedMotion(motion: boolean) {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);
  return reduced || !motion;
}

/**
 * Derives the section in view from scroll position. Returns the active id and a
 * `goTo(id)` that scrolls there and holds the selection until the scroll lands,
 * so the contour travels once instead of visiting every section on the way.
 */
function useSectionSpy(
  ids: string[],
  { root, offset = 96 }: { root?: RefObject<HTMLElement | null>; offset?: number } = {},
) {
  const [active, setActive] = useState<string | undefined>(ids[0]);
  const heldUntil = useRef(0);
  const key = ids.join("|");

  useEffect(() => {
    const list = key.split("|");
    const scroller = root?.current ?? null;
    const target: HTMLElement | Window = scroller ?? window;
    let frame = 0;
    const read = () => {
      frame = 0;
      if (performance.now() < heldUntil.current) return;
      const viewport = scroller ?? document.documentElement;
      const top = scroller ? scroller.getBoundingClientRect().top : 0;
      const atEnd = viewport.scrollTop + viewport.clientHeight >= viewport.scrollHeight - 2;
      let current = list[0];
      for (const id of list) {
        const section = document.getElementById(id);
        if (section && section.getBoundingClientRect().top - top <= offset) current = id;
      }
      setActive(atEnd && viewport.scrollTop > 0 ? list[list.length - 1] : current);
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(read); };
    target.addEventListener("scroll", onScroll, { passive: true });
    read();
    return () => {
      cancelAnimationFrame(frame);
      target.removeEventListener("scroll", onScroll);
    };
  }, [key, root, offset]);

  const goTo = useCallback((id: string) => {
    const section = document.getElementById(id);
    if (!section) return;
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    heldUntil.current = performance.now() + (smooth ? 900 : 0);
    setActive(id);
    section.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "start" });
  }, []);

  return [active, goTo] as const;
}

function moveFocus(event: KeyboardEvent<HTMLDivElement>) {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  const { key, currentTarget } = event;
  if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(key)) return;
  const links = Array.from(currentTarget.querySelectorAll("a"));
  const index = links.findIndex(link => link === document.activeElement);
  if (index < 0) return;
  const forward = getComputedStyle(currentTarget).direction === "rtl" ? "ArrowLeft" : "ArrowRight";
  const next = key === "Home" ? 0 : key === "End" ? links.length - 1
    : (index + (key === forward ? 1 : -1) + links.length) % links.length;
  event.preventDefault();
  links[next]?.focus();
}

function isPlainClick(event: MouseEvent<HTMLAnchorElement>) {
  return !event.defaultPrevented && event.button === 0 &&
    !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey &&
    event.currentTarget.target !== "_blank";
}

type Span = { left: number; right: number };

function LiquidGlassContourNavigation({
  items, activeId, label = "Sections", contourHeight, effectIntensity, glass, theme, accent,
  motion = true, effects, onNavigate, className = "", style,
}: LiquidGlassContourNavigationProps) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const bar = useRef<HTMLElement>(null);
  const surface = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const stroke = useRef<SVGPathElement>(null);
  const halo = useRef<SVGPathElement>(null);
  const area = useRef<SVGPathElement>(null);
  const pose = useRef<(Span & { width: number }) | null>(null);
  const [layout, setLayout] = useState<{ width: number; span: Span | null }>({ width: 0, span: null });

  const reduced = useReducedMotion(motion);
  const index = items.findIndex(item => item.id === activeId);
  const icons = items.some(item => item.icon);
  const HEIGHT = icons ? 64 : 48;
  const FLOOR = HEIGHT - 6.5;
  const crest = FLOOR - (HEIGHT - 13) * clamp(contourHeight ?? effectIntensity, 1, 0, 1);
  const speed = clamp(effects?.speed, 1, .5, 2);
  const stretch = clamp(effects?.stretch, .5, 0, 1);
  useEdgeLens(surface, clamp(glass?.distortion, 16, 0, 60), id);

  // Measure the current item, not its slot, so the dome hugs the icon and label.
  useEffect(() => {
    const node = track.current;
    if (!node) return;
    const measure = () => {
      const text = node.querySelector<HTMLElement>('a[aria-current="location"] .lgc-body');
      const link = text?.parentElement;
      const span = text && link
        ? { left: link.offsetLeft + text.offsetLeft - REACH, right: link.offsetLeft + text.offsetLeft + text.offsetWidth + REACH }
        : null;
      const width = node.scrollWidth;
      setLayout(old => old.width === width && old.span?.left === span?.left && old.span?.right === span?.right ? old : { width, span });
    };
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    measure();
    // Web fonts change label widths after first paint.
    void document.fonts?.ready.then(measure);
    return () => observer.disconnect();
  }, [items, index, icons]);

  // Mark which edges still have labels out of view, and keep the current one visible.
  useEffect(() => {
    const node = scroller.current;
    if (!node) return;
    const mark = () => {
      const more = [
        node.scrollLeft > 2 ? "start" : "",
        node.scrollLeft + node.clientWidth < node.scrollWidth - 2 ? "end" : "",
      ].join(" ").trim();
      if (node.dataset.more !== more) node.dataset.more = more;
    };
    node.addEventListener("scroll", mark, { passive: true });
    const observer = new ResizeObserver(mark);
    observer.observe(node);
    mark();
    return () => { node.removeEventListener("scroll", mark); observer.disconnect(); };
  }, []);
  useEffect(() => {
    const node = scroller.current;
    const span = layout.span;
    if (!node || !span || node.scrollWidth <= node.clientWidth) return;
    node.scrollTo({ left: (span.left + span.right) / 2 - node.clientWidth / 2, behavior: reduced ? "auto" : "smooth" });
  }, [layout.span, reduced]);

  useEffect(() => {
    const node = bar.current;
    const { width, span } = layout;
    if (!node || !width) return;

    const paint = (current: Span | null) => {
      const line = current ? contour(width, current.left, current.right, crest, FLOOR) : `M0 ${FLOOR}H${width}`;
      stroke.current?.setAttribute("d", line);
      halo.current?.setAttribute("d", line);
      area.current?.setAttribute("d", current ? `${line}V${HEIGHT}H0Z` : "");
    };
    const rest = () => {
      pose.current = span ? { ...span, width } : null;
      paint(span);
      node.dataset.ready = "true";
    };

    const from = pose.current;
    if (!span || !from || from.width !== width || reduced ||
        (Math.abs(from.left - span.left) < .5 && Math.abs(from.right - span.right) < .5)) {
      rest();
      return;
    }

    // The edge facing the destination leaves first; the other follows after a beat.
    const origin = { left: from.left, right: from.right };
    const forward = span.left + span.right > origin.left + origin.right;
    const lag = .34 * stretch;
    const ease = (t: number) => t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
    const part = (t: number, delay: number) => ease(Math.min(1, Math.max(0, (t - delay) / (1 - lag))));
    const duration = 560 / speed;
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const lead = part(t, 0), trail = part(t, lag);
      const current = {
        left: origin.left + (span.left - origin.left) * (forward ? trail : lead),
        right: origin.right + (span.right - origin.right) * (forward ? lead : trail),
      };
      pose.current = { ...current, width };
      paint(current);
      if (t < 1) frame = requestAnimationFrame(tick);
      else rest();
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [layout, crest, speed, stretch, reduced, FLOOR, HEIGHT]);

  if (items.length === 0) return null;

  const variables = {
    "--lgc-height": `${HEIGHT}px`,
    "--lgc-blur": `${clamp(glass?.blur, 8, 0, 40)}px`,
    "--lgc-opacity": clamp(glass?.opacity, .58, 0, .95),
    "--lgc-saturation": clamp(glass?.saturation, 1.5, .5, 2),
    "--lgc-edge": clamp(glass?.edge, 1, 0, 1),
    ...(glass?.tint ? { "--lgc-tint": glass.tint } : {}),
    ...(accent ? { "--lgc-accent": accent } : {}),
    ...style,
  } as CSSProperties;

  return (
    <div className={`lgc ${className}`} data-theme={theme} style={variables}>
      <style>{styles}</style>
      <nav ref={bar} className="lgc-bar" aria-label={label} data-icons={icons ? "" : undefined}>
        <div ref={surface} className="lgc-surface" aria-hidden="true" />
        <div ref={scroller} className="lgc-scroll">
          <div ref={track} className="lgc-track" onKeyDown={moveFocus}>
            <svg className="lgc-line" width={layout.width} height={HEIGHT} aria-hidden="true" focusable="false">
              <defs>
                <linearGradient id={`lgc-area-${id}`} gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2={FLOOR}>
                  <stop offset="0" style={{ stopColor: "var(--lgc-accent)", stopOpacity: .16 }} />
                  <stop offset="1" style={{ stopColor: "var(--lgc-accent)", stopOpacity: 0 }} />
                </linearGradient>
              </defs>
              <path ref={area} className="lgc-area" fill={`url(#lgc-area-${id})`} />
              <path ref={halo} className="lgc-halo" />
              <path ref={stroke} className="lgc-stroke" />
            </svg>
            {items.map((item, i) => (
              <a
                key={item.id}
                className="lgc-link"
                href={item.href}
                aria-current={i === index ? "location" : undefined}
                aria-label={item.badge ? `${item.label}, ${item.badge}` : undefined}
                onClick={event => { if (isPlainClick(event)) onNavigate?.(item, event); }}
              >
                <span className="lgc-body">
                  {item.icon && <span className="lgc-icon" aria-hidden="true">{item.icon}</span>}
                  <span className="lgc-label" data-label={item.label}>{item.label}</span>
                </span>
                {item.badge && <span className="lgc-badge" aria-hidden="true" />}
              </a>
            ))}
          </div>
        </div>
      </nav>
    </div>
  );
}

export default LiquidGlassContourNavigation;
export { LiquidGlassContourNavigation, useSectionSpy };
export type {
  LiquidGlassContourNavigationProps,
  ContourItem,
  ContourGlass,
  LiquidGlassContourNavigationProps as GlassNavProps,
  ContourItem as GlassNavItem,
  ContourGlass as GlassSettings,
};
