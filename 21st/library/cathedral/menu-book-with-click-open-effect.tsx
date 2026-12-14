"use client";

import * as React from "react";

export type MenuBookItem = {
  id: string;
  label: string;
  current?: boolean;
} & (
  | { href: string; target?: React.HTMLAttributeAnchorTarget; onSelect?: () => void }
  | { href?: undefined; onSelect: () => void }
);

export type MenuBookProps = {
  items: readonly MenuBookItem[];
  /** Optional self-hosted copies of the two registered square paintings. */
  artwork?: { closed: string; open: string };
  /** CSS length for the square artboard. Numeric values are pixels. */
  size?: React.CSSProperties["width"];
  className?: string;
  openOnHover?: boolean;
  navigationLabel?: string;
  openLabel?: string;
  closeLabel?: string;
  onOpenChange?: (open: boolean) => void;
};

const defaultArtwork = {
  closed: "https://cdn.21st.dev/assets/mirror/a5/a55c619706a18d02cae9c19c9133f981c0f72da63624e7ad4f3a2486f7c96a75.webp",
  open: "https://cdn.21st.dev/assets/mirror/89/89768e28ad979aeea0d627801b57692bf43a51d030377f96abda59a1f6a1e3b6.webp",
};

const styles = `
.mb-book {
  --mb-default-paper: hsl(43 31% 96%);
  --mb-default-ink: hsl(358 23% 22%);
  --mb-default-line: hsl(32 25% 68%);
  --mb-ink: var(--color-foreground,var(--mb-default-ink));
  --mb-paper: var(--color-background,var(--mb-default-paper));
  --mb-line: var(--color-border,var(--mb-default-line));
  position: relative;
  isolation: isolate;
  width: var(--mb-size,16rem);
  max-width: 100%;
  color: var(--mb-ink);
  font-family: inherit;
  touch-action: manipulation;
}

.dark .mb-book,.mb-book.dark,[data-theme="dark"] .mb-book {
  --mb-default-paper: hsl(28 10% 13%);
  --mb-default-ink: hsl(40 36% 90%);
  --mb-default-line: hsl(32 16% 45%);
}

@media(prefers-color-scheme:dark) {
  .mb-book {
    --mb-default-paper: hsl(28 10% 13%);
    --mb-default-ink: hsl(40 36% 90%);
    --mb-default-line: hsl(32 16% 45%);
  }
}

.light .mb-book,[data-theme="light"] .mb-book {
  --mb-default-paper: hsl(43 31% 96%);
  --mb-default-ink: hsl(358 23% 22%);
  --mb-default-line: hsl(32 25% 68%);
}

.mb-book,.mb-book * {
  box-sizing: border-box;
}

.mb-toggle {
  display: grid;
  place-items: center;
  position: relative;
  width: 100%;
  aspect-ratio: 1;
  min-width: 44px;
  min-height: 44px;
  margin: 0;
  padding: 0;
  appearance: none;
  border: 0;
  border-radius: 4px;
  background: none;
  color: inherit;
  cursor: pointer;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
}

.mb-art {
  position: absolute;
  inset: 0;
  pointer-events: none;
  filter: drop-shadow(0 6px 4px rgb(44 22 14/.13)) drop-shadow(0 1px 1px rgb(44 22 14/.14));
}

.mb-art img {
  position: absolute;
  inset: 0;
  display: block;
  width: 100%;
  height: 100%;
  max-width: none;
  transform-origin: 0 0;
  user-select: none;
  -webkit-user-drag: none;
}

.mb-art img[hidden] {
  display: none;
}

.mb-right {
  clip-path: inset(0 0 0 50%);
}

.mb-left {
  clip-path: inset(0 50% 0 0);
}

.mb-board {
  clip-path: polygon(0 22%,25.8% 19.6%,28.4% 19.1%,72% 14.35%,100% 14.35%,100% 100%,0 100%);
}

.mb-leaves {
  clip-path: polygon(0 0,100% 0,100% 14.55%,72% 14.55%,28.4% 19.3%,25.8% 19.8%,0 22.2%);
}

.mb-rest {
  transform: translate(9.371%,3.784%) scale(.87);
}

.mb-error {
  display: none;
}

.mb-book[data-art-error] .mb-art {
  visibility: hidden;
}

.mb-book[data-art-error] .mb-error {
  display: block;
  padding: 1.3em 1em;
  border: 1px solid currentColor;
  color: inherit;
  font: inherit;
}

.mb-links {
  position: absolute;
  inset: 0;
  z-index: 1;
  pointer-events: none;
}

.mb-word {
  position: absolute;
  top: 0;
  left: 50%;
  display: grid;
  place-items: center;
  isolation: isolate;
  min-height: 44px;
  min-width: 44px;
  width: max-content;
  max-width: min(82vw,24em);
  margin: 0;
  padding: 0 17px;
  appearance: none;
  visibility: hidden;
  border: 0;
  border-radius: 99px;
  background: none;
  color: inherit;
  text-decoration: none;
  text-align: center;
  font: 500 .75rem/1.25 ui-sans-serif,system-ui,sans-serif;
  letter-spacing: .15em;
  text-transform: uppercase;
  cursor: pointer;
  pointer-events: none;
  -webkit-tap-highlight-color: transparent;
  overflow-wrap: anywhere;
}

.mb-word::before {
  content: "";
  position: absolute;
  inset: 3px 0;
  z-index: -1;
  border: 1px solid var(--mb-line);
  border-radius: inherit;
  background: var(--mb-paper);
  opacity: var(--mb-pill,0);
}

.mb-links:not([inert]) .mb-word {
  pointer-events: auto;
}

.mb-word:focus-visible {
  outline: 2px solid var(--color-ring,var(--mb-ink));
  outline-offset: 2px;
}

.mb-toggle:focus-visible {
  outline: 0;
}

.mb-toggle:focus-visible .mb-art {
  filter: drop-shadow(2px 0 0 var(--color-ring,var(--mb-ink))) drop-shadow(-2px 0 0 var(--color-ring,var(--mb-ink))) drop-shadow(0 2px 0 var(--color-ring,var(--mb-ink))) drop-shadow(0 -2px 0 var(--color-ring,var(--mb-ink)));
}

@media(forced-colors:active) {
  .mb-toggle:focus-visible {
    outline: 2px solid Highlight;
    outline-offset: 0;
  }
}

.mb-word[aria-current=page] {
  text-decoration: underline;
  text-underline-offset: 3px;
}

@media(hover:hover) {
  .mb-word:hover {
    text-decoration: underline;
    text-underline-offset: 3px;
  }
}
`;

const useClientLayoutEffect = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect;

/** A disclosure for links or actions. Position the book inside the layout of your choice. */
export function MenuBook({
  items, artwork = defaultArtwork, size, className = "", openOnHover = false,
  navigationLabel = "Site navigation", openLabel = "Open menu", closeLabel = "Close menu",
  onOpenChange,
}: MenuBookProps) {
  const id = React.useId();
  const root = React.useRef<HTMLDivElement>(null);
  const toggle = React.useRef<HTMLButtonElement>(null);
  const controls = React.useRef<ReturnType<typeof mountBook> | null>(null);
  const latestOnChange = React.useRef(onOpenChange);
  const expanded = React.useRef(false);
  const [open, setOpen] = React.useState(false);
  const itemKeys = JSON.stringify(items.map(item => item.id));

  useClientLayoutEffect(() => { latestOnChange.current = onOpenChange; }, [onOpenChange]);
  useClientLayoutEffect(() => {
    if (!root.current) return;
    const mounted = mountBook(root.current, openOnHover, expanded.current, next => {
      expanded.current = next;
      setOpen(next);
      latestOnChange.current?.(next);
    });
    controls.current = mounted;
    return () => { mounted.destroy(); controls.current = null; };
  }, [artwork.closed, artwork.open, itemKeys, openOnHover]);

  function choose(item: MenuBookItem) {
    controls.current?.close();
    toggle.current?.focus({ preventScroll: true });
    item.onSelect?.();
  }

  const style = size == null ? undefined : { "--mb-size": typeof size === "number" ? size + "px" : size } as React.CSSProperties;
  return (
    <div className={`mb-book ${className}`.trim()} ref={root} style={style}>
      <style>{styles}</style>
      <button ref={toggle} className="mb-toggle" type="button" aria-label={open ? closeLabel : openLabel}
        aria-expanded={open} aria-controls={id}>
        <span className="mb-art" aria-hidden="true">
          <img className="mb-right" src={artwork.open} alt="" width="1254" height="1254" hidden draggable={false} />
          <img className="mb-leaves" src={artwork.closed} alt="" width="1254" height="1254" hidden draggable={false} />
          <img className="mb-left" src={artwork.open} alt="" width="1254" height="1254" hidden draggable={false} />
          <img className="mb-board" src={artwork.closed} alt="" width="1254" height="1254" hidden draggable={false} />
          <img className="mb-rest" src={artwork.closed} alt="" width="1254" height="1254" draggable={false} />
        </span>
        <span className="mb-error" aria-hidden="true">{open ? closeLabel : openLabel}</span>
      </button>
      <nav className="mb-links" id={id} aria-label={navigationLabel}>
        {items.map(item => item.href !== undefined
          ? <a className="mb-word" key={item.id} href={item.href} target={item.target}
              rel={item.target === "_blank" ? "noopener noreferrer" : undefined}
              aria-current={item.current ? "page" : undefined}
              onClick={() => choose(item)}>{item.label}</a>
          : <button className="mb-word" key={item.id} type="button" onClick={() => choose(item)}>{item.label}</button>)}
      </nav>
    </div>
  );
}

export { MenuBook as Component };

type Point = [number, number];
type Landmarks = [Point, Point, Point];
type Matrix = [number, number, number, number, number, number];

/** Animate the five masked pieces around the same painted spine in both poses. */
function mountBook(root: HTMLElement, openOnHover: boolean, initiallyOpen: boolean, onChange: (next: boolean) => void) {
  function element<T extends HTMLElement>(parent: HTMLElement, selector: string): T {
    const found = parent.querySelector<T>(selector);
    if (!found) throw new Error(`Missing menu element: ${selector}`);
    return found;
  }
  const button = element<HTMLButtonElement>(root, ".mb-toggle");
  const art = element<HTMLElement>(button, ".mb-art");
  const right = element<HTMLImageElement>(art, ".mb-right");
  const left = element<HTMLImageElement>(art, ".mb-left");
  const leaves = element<HTMLImageElement>(art, ".mb-leaves");
  const board = element<HTMLImageElement>(art, ".mb-board");
  const rest = element<HTMLImageElement>(art, ".mb-rest");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const nav = element<HTMLElement>(root, ".mb-links");
  const words = Array.from(nav.querySelectorAll<HTMLElement>(".mb-word"));

  // Registration points in the two 1254px paintings: head of spine, foot of spine, upper outer corner.
  const jacket: Landmarks = [[321, 246], [306, 1111], [930, 183]];
  const pageBlock: Landmarks = [jacket[0], jacket[1], [868, 131]];
  const innerLeft: Landmarks = [[627, 188], [627, 968], [164, 295]];
  const innerRight: Landmarks = [innerLeft[0], innerLeft[1], [2 * innerLeft[0][0] - innerLeft[2][0], innerLeft[2][1]]];
  const closedPose = (point: Point): Point => [(point[0] - 627) * 0.87 + 663, (point[1] - 627) * 0.87 + 593];
  const mix = (a: number, b: number, t: number) => a + (b - a) * t;
  const between = (a: Point, b: Point, t: number): Point => [mix(a[0], b[0], t), mix(a[1], b[1], t)];
  let size = art.getBoundingClientRect().width;
  let artCenterOffset = 0;
  let progress = 0;
  let velocity = 0;
  let target = 0;
  let frame = 0;
  let lastTime = 0;
  let wordTime = 0;
  // A single continuous release. A little separation keeps the lettering legible in flight.
  const release = (index: number) => 0.33 + Math.min(0.16, Math.max(0, words.length - 1) * 0.042) * index / Math.max(1, words.length - 1);
  const lastRelease = release(Math.max(0, words.length - 1));
  const flight = 0.94;
  const touchdown = 0.72;
  const endTime = lastRelease + flight;
  const lineCenters = [0.428, 0.502, 0.562, 0.637];
  const clamp = (value: number) => Math.min(1, Math.max(0, value));
  const smooth = (t: number) => t * t * (3 - 2 * t);
  let pageMatrix: Matrix | null = null;
  let landings: Point[] = [];

  function measure() {
    const artBox = art.getBoundingClientRect();
    const navBox = nav.getBoundingClientRect();
    size = artBox.width;
    artCenterOffset = artBox.left + artBox.width / 2 - (navBox.left + navBox.width / 2);
  }

  function layoutWords() {
    // The paper ends near y=.84. Measure hit areas so wrapping or zoomed text still fits.
    let top = size * 0.84 + 12;
    landings = words.map(word => {
      const height = Math.max(44, word.offsetHeight);
      const center: Point = [artCenterOffset, top + height / 2];
      top += height + 3;
      return center;
    });
  }

  function wordHeight(start: number, end: number, t: number) {
    const crest = 0.18;
    const reboundPeak = 0.85;
    const lift = Math.min(26, size * 0.056);
    const rebound = Math.min(14, size * 0.032);
    const low = end + rebound * 0.38;
    // Zero vertical velocity at each turning point lets the ink change direction softly.
    if (t < crest) return mix(start, start - lift, smooth(t / crest));
    if (t < touchdown) return mix(start - lift, low, smooth((t - crest) / (touchdown - crest)));
    if (t < reboundPeak) return mix(low, end - rebound, smooth((t - touchdown) / (reboundPeak - touchdown)));
    return mix(end - rebound, end, smooth((t - reboundPeak) / (1 - reboundPeak)));
  }

  function drawWords() {
    // Track the left leaf while the ink is on the page, including during a reversal.
    const [a, b, c, d, tx, ty] = pageMatrix ?? [1, 0, 0, 1, 0, 0];
    const ink = smooth(clamp((wordTime - 0.16) / 0.13));
    const pageVisible = smooth(clamp((progress - 0.65) / 0.21));
    words.forEach((word, i) => {
      const t = clamp((wordTime - release(i)) / flight);
      const move = smooth(clamp(t / 0.83));
      const opacity = ink * mix(pageVisible, 1, move);
      // The cream outline belongs to the settled list, never to the travelling ink.
      word.style.setProperty("--mb-pill", String(smooth(clamp((t - 0.76) / 0.24))));
      word.style.visibility = opacity > 0 ? "visible" : "hidden";
      if (!opacity) return;
      const pageX = 0.348 * size;
      const lineY = words.length === 4 ? lineCenters[i] : 0.428 + 0.209 * i / Math.max(1, words.length - 1);
      const pageY = lineY * size;
      const startX = a * pageX + c * pageY + tx - size / 2 + artCenterOffset;
      const startY = b * pageX + d * pageY + ty;
      const [endX, endY] = landings[i] ?? [0, 0];
      const x = mix(startX, endX, move);
      const y = wordHeight(startY, endY, t);
      word.style.opacity = String(opacity);
      word.style.transform = `translate(-50%,-50%) translate3d(${x}px,${y}px,0) rotate(${mix(-5, 0, move)}deg) scale(${mix(0.52, 1, move)})`;
    });
    nav.inert = !target || wordTime < lastRelease + flight * touchdown;
  }

  // Map the painted spine and outer corner onto their current positions without resampling the asset.
  function register(image: HTMLImageElement, [base, foot, tip]: Landmarks, [origin, bottom, edge]: Landmarks) {
    const x1 = foot[0] - base[0];
    const y1 = foot[1] - base[1];
    const x2 = tip[0] - base[0];
    const y2 = tip[1] - base[1];
    const u1 = bottom[0] - origin[0];
    const v1 = bottom[1] - origin[1];
    const u2 = edge[0] - origin[0];
    const v2 = edge[1] - origin[1];
    const det = x1 * y2 - x2 * y1;
    const a = (u1 * y2 - u2 * y1) / det;
    const b = (v1 * y2 - v2 * y1) / det;
    const c = (x1 * u2 - x2 * u1) / det;
    const d = (x1 * v2 - x2 * v1) / det;
    const k = size / 1254;
    const tx = (origin[0] - a * base[0] - c * base[1]) * k;
    const ty = (origin[1] - b * base[0] - d * base[1]) * k;
    image.style.transform = `matrix(${a},${b},${c},${d},${tx},${ty})`;
    if (image === left) pageMatrix = [a, b, c, d, tx, ty];
  }

  function draw() {
    const t = progress;
    pageMatrix = null;
    const atRest = (t === 0 || t === 1) && !velocity;
    // At both stops show the uncut original, retaining every painted edge.
    rest.hidden = !atRest;
    if (atRest) {
      for (const layer of [board, leaves, left, right]) layer.hidden = true;
      const restingSource = t === 1 ? left.src : board.src;
      if (rest.src !== restingSource) rest.src = restingSource;
      if (t === 0) register(rest, jacket, [closedPose(jacket[0]), closedPose(jacket[1]), closedPose(jacket[2])]);
      else rest.style.transform = "none";
      return;
    }

    const arc = Math.sin(Math.PI * t);
    const head = between(closedPose(jacket[0]), innerLeft[0], t);
    const foot = between(closedPose(jacket[1]), innerLeft[1], t);
    const far = between(closedPose(pageBlock[2]), innerRight[2], t);
    for (const point of [head, foot, far]) point[1] -= 27 * arc;
    const stopAngle = 2.54;
    const cosine = Math.cos(stopAngle * t);
    const outside = cosine >= 0;
    const ratio = outside ? cosine : cosine / Math.cos(stopAngle);
    const start = outside ? closedPose(jacket[0]) : innerLeft[0];
    const end = outside ? closedPose(jacket[2]) : innerLeft[2];
    const edge: Point = [head[0] + (end[0] - start[0]) * ratio, head[1] + (end[1] - start[1]) * ratio + 108 * arc];
    // Match both leaves' height and projection through the open-pose rebound.
    const balance = smooth(clamp((t - 0.94) / 0.06));
    far[0] = mix(far[0], 2 * head[0] - edge[0], balance);
    far[1] = mix(far[1], edge[1], balance);
    right.hidden = false;
    register(right, innerRight, [head, foot, far]);
    // The small gilt page edge visible above the closed cover stays with the back board.
    leaves.hidden = t >= 0.26;
    if (!leaves.hidden) {
      register(leaves, pageBlock, [head, foot, far]);
      leaves.style.opacity = String(Math.min(1, 1 - t / 0.26));
    }
    board.hidden = !outside;
    left.hidden = outside;
    register(outside ? board : left, outside ? jacket : innerLeft, [head, foot, edge]);
  }

  function settle() {
    cancelAnimationFrame(frame);
    frame = 0;
    progress = target;
    velocity = 0;
    wordTime = target ? endTime : 0;
    draw();
    drawWords();
  }

  function animate(now: number) {
    // Exact damped spring step. A second tap reverses the moving cover at its current velocity.
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;
    const wordStop = target ? endTime : 0;
    wordTime = Math.min(endTime, Math.max(0, wordTime + dt * (target ? 1 : -1.85)));
    // Let the words reach the page before the cover hides the lettering on close.
    const coverGoal = target || smooth(clamp((wordTime - 0.16) / 0.27));
    const offset = progress - coverGoal;
    const damping = 10;
    const frequency = 10;
    const phase = frequency * dt;
    const decay = Math.exp(-damping * dt);
    const sineWeight = (velocity + damping * offset) / frequency;
    progress = coverGoal + decay * (offset * Math.cos(phase) + sineWeight * Math.sin(phase));
    velocity = decay * (velocity * Math.cos(phase) - (damping * sineWeight + frequency * offset) * Math.sin(phase));
    if (Math.abs(progress - target) < 0.0004 && Math.abs(velocity) < 0.008 && wordTime === wordStop) return settle();
    draw();
    drawWords();
    frame = requestAnimationFrame(animate);
  }

  let leaveTimer: ReturnType<typeof setTimeout> | undefined;
  let still = false;
  const lifecycle = new AbortController();
  const { signal } = lifecycle;

  function setTarget(open: boolean, instant = false) {
    clearTimeout(leaveTimer);
    if (Boolean(target) !== open) {
      target = Number(open);
      if (!open) nav.inert = true;
      onChange(open);
    }
    if (instant || reducedMotion.matches || still) return settle();
    if (!frame) {
      lastTime = performance.now();
      frame = requestAnimationFrame(animate);
    }
  }

  function layout() {
    measure();
    layoutWords();
    draw();
    drawWords();
  }

  const onResize = new ResizeObserver(layout);
  onResize.observe(art);
  words.forEach(word => onResize.observe(word));
  reducedMotion.addEventListener("change", () => { if (reducedMotion.matches) settle(); }, { signal });

  // A fresh click toggles exactly once, including when optional hover opening is enabled.
  let openedByHover = false;
  button.addEventListener("click", event => {
    if (openOnHover && openedByHover && event.detail && target) {
      openedByHover = false;
      return;
    }
    openedByHover = false;
    setTarget(!target);
  }, { signal });
  if (openOnHover) {
    button.addEventListener("pointerenter", event => {
      if (event.pointerType === "mouse" && !target) {
        openedByHover = true;
        setTarget(true);
      }
    }, { signal });
    root.addEventListener("pointerleave", event => {
      if (event.pointerType !== "mouse" || !target) return;
      clearTimeout(leaveTimer);
      leaveTimer = setTimeout(() => {
        if (!nav.contains(document.activeElement)) setTarget(false);
      }, 3000);
    }, { signal });
    root.addEventListener("pointerenter", () => clearTimeout(leaveTimer), { signal });
  }
  document.addEventListener("pointerdown", event => {
    if (target && event.target instanceof Node && !root.contains(event.target)) setTarget(false);
  }, { signal });
  root.addEventListener("keydown", event => {
    if (event.key === "Escape" && target) {
      event.stopPropagation();
      setTarget(false);
      button.focus({ preventScroll: true });
    } else if (event.key === "Tab" && target && nav.inert) {
      // A keyboard user may move into the list before its entrance finishes.
      settle();
    }
  }, { signal });
  root.addEventListener("focusout", event => {
    if (target && event.relatedTarget instanceof Node && !root.contains(event.relatedTarget)) setTarget(false);
  }, { signal });

  target = Number(initiallyOpen);
  delete root.dataset.artError;
  measure();
  layoutWords();
  settle();
  Promise.all([board.decode(), left.decode()]).catch(() => {
    if (!signal.aborted) {
      still = true;
      root.dataset.artError = "true";
      settle();
    }
  });
  return {
    close: () => { if (target) setTarget(false); },
    destroy() {
      lifecycle.abort();
      clearTimeout(leaveTimer);
      onResize.disconnect();
      cancelAnimationFrame(frame);
    }
  };
}
