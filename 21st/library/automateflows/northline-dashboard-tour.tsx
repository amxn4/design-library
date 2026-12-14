"use client"

import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode, useId, useEffect, useMemo, type MouseEvent, type RefObject } from "react"
import { LayoutDashboard, ArrowLeftToLine, ArrowRightFromLine, ChevronDown, ChevronRight, PanelsTopLeft, Search, X } from "lucide-react"
import { gsap } from "gsap"
import { Flip } from "gsap/Flip"
import { useGSAP } from "@gsap/react"
import "@fontsource-variable/manrope/wght.css"

/**
 * Liquid Glass Expandable Sidebar. MIT. Troy Lorents / Automate Flows.
 * A glass sidebar that expands from an icon rail into searchable, grouped navigation. The link list scrolls between the header and account so both remain reachable in short frames. Supports nested links, light and dark themes, and reduced motion.
 * Set activeId from your current route. Links work without a client router.
 * Omit theme to use your host's semantic colors. Supply glass and accent to tune the material.
 * CSS glass remains available when SVG backdrop displacement is unavailable.
 */
const navigationStyles = `
:where([data-northline-tour]) .gn-scope {
  --gn-card: var(--color-card, Canvas);
  --gn-ink: var(--color-card-foreground, var(--color-foreground, CanvasText));
  --gn-muted: color-mix(in srgb, var(--gn-ink) 78%, var(--gn-card));
  --gn-accent: var(--color-primary, Highlight);
  --gn-ring: color-mix(in srgb, var(--color-ring, Highlight) 30%, var(--gn-ink));
  --gn-line: var(--color-border, color-mix(in srgb, var(--gn-ink) 25%, var(--gn-card)));
  --gn-tint: var(--gn-card);
  --gn-edge-light: var(--color-glass-highlight, light-dark(Canvas, CanvasText));
  --gn-shadow: var(--color-glass-shadow, light-dark(CanvasText, Canvas));
  --gn-selection: color-mix(in srgb, var(--gn-accent) 15%, var(--gn-card));
  color: var(--gn-ink);
  font: inherit;
  min-inline-size: 0;
  max-inline-size: 100%;
}

:where([data-northline-tour]) .gn-scope[data-gn-theme="light"] { color-scheme: light; }
:where([data-northline-tour]) .gn-scope[data-gn-theme="dark"] { color-scheme: dark; }
:where([data-northline-tour]) .gn-scope[data-gn-theme] { --gn-card: Canvas; --gn-ink: CanvasText; --gn-ring: Highlight; }
:where([data-northline-tour]) .gn-scope *, :where([data-northline-tour]) .gn-scope *::before, :where([data-northline-tour]) .gn-scope *::after { box-sizing: border-box; }
:where([data-northline-tour]) .gn-scope [hidden] { display: none !important; }
:where([data-northline-tour]) .gn-scope a { color: inherit; text-decoration: none; }
:where([data-northline-tour]) .gn-scope button, :where([data-northline-tour]) .gn-scope input { font: inherit; color: inherit; }
:where([data-northline-tour]) .gn-scope button { cursor: pointer; }
:where([data-northline-tour]) .gn-scope :focus-visible {
  outline: 2px solid var(--gn-ring);
  outline-offset: 2px;
  box-shadow: 0 0 0 2px var(--gn-card);
}
:where([data-northline-tour]) .gn-scope ::selection { background: var(--gn-accent); color: var(--color-primary-foreground, HighlightText); }

:where([data-northline-tour]) .gn-material {
  --gn-scrim: 54%;
  --gn-face-light: 7%;
  background:
    linear-gradient(150deg, color-mix(in srgb, var(--gn-edge-light) var(--gn-face-light), transparent), transparent 44%),
    linear-gradient(color-mix(in srgb, var(--gn-card) var(--gn-scrim), transparent), color-mix(in srgb, var(--gn-card) var(--gn-scrim), transparent)),
    color-mix(in srgb, var(--gn-tint) calc(var(--gn-opacity) * 100%), transparent);
  -webkit-backdrop-filter: blur(var(--gn-blur)) saturate(var(--gn-saturation));
  backdrop-filter: blur(var(--gn-blur)) saturate(var(--gn-saturation)) var(--gn-displacement, blur(0px));
  mask-image: var(--gn-lens-mask, none);
  box-shadow:
    inset 0 0 0 .75px color-mix(in srgb, var(--gn-edge-light) calc(var(--gn-edge) * 48%), transparent),
    inset 0 1px 1px color-mix(in srgb, var(--gn-edge-light) calc(var(--gn-edge) * 92%), transparent),
    inset 0 -1px 1px color-mix(in srgb, var(--gn-edge-light) calc(var(--gn-edge) * 60%), transparent),
    inset 0 7px 10px -7px color-mix(in srgb, var(--gn-edge-light) calc(var(--gn-bend) * 60%), transparent),
    inset 0 -7px 10px -7px color-mix(in srgb, CanvasText calc(var(--gn-bend) * 24%), transparent),
    0 12px 24px -15px color-mix(in srgb, var(--gn-shadow) 50%, transparent);
}

:where([data-northline-tour]) .gn-filter-defs { position: absolute; pointer-events: none; }
:where([data-northline-tour]) .gn-sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  padding: 0;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}

@supports not ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px))) {
  :where([data-northline-tour]) .gn-material { background: var(--gn-card); }
}
@media (prefers-reduced-transparency: reduce), (prefers-contrast: more), (forced-colors: active) {
  :where([data-northline-tour]) .gn-material {
    background: var(--gn-card);
    backdrop-filter: none;
    -webkit-backdrop-filter: none;
  }
}
@media (forced-colors: active) {
  :where([data-northline-tour]) .gn-material { border: 1px solid CanvasText; box-shadow: none; }
  :where([data-northline-tour]) .gn-scope :focus-visible { outline-color: Highlight; }
}

:where([data-northline-tour]) .gn-sidebar {
  --gn-muted: color-mix(in srgb, var(--gn-ink) 96%, var(--gn-card));
  --gn-sidebar-limit: max(212px, calc(100svh - var(--gn-sidebar-inset, 56px)));
  position: relative;
  inline-size: 260px;
  max-inline-size: 100%;
  min-block-size: min(480px, var(--gn-sidebar-limit));
  max-block-size: var(--gn-sidebar-limit);
  padding: 12px;
  border-radius: 26px;
  display: flex;
  flex-direction: column;
}
:where([data-northline-tour]) .gn-sidebar-surface {
  --gn-scrim: 66%;
  --gn-face-light: 4%;
  position: absolute;
  inset: 0;
  border-radius: inherit;
  pointer-events: none;
}
:where([data-northline-tour]) .gn-sidebar > :not(.gn-sidebar-surface) { position: relative; }
:where([data-northline-tour]) .gn-sidebar[data-expanded="false"] { inline-size: 68px; padding-inline: 8px; border-radius: 32px; }
:where([data-northline-tour]) .gn-sidebar :is(button, input, a) { min-block-size: 44px; }
:where([data-northline-tour]) .gn-sidebar :is(button, a) { min-inline-size: 44px; touch-action: manipulation; }
:where([data-northline-tour]) .gn-sidebar button {
  display: grid;
  place-items: center;
  background: transparent;
  border: 0;
  border-radius: 12px;
  inline-size: 44px;
  padding: 0;
  flex: 0 0 44px;
}
:where([data-northline-tour]) .gn-sidebar :is(button, a):hover { background: color-mix(in srgb, var(--gn-card) 20%, transparent); }
:where([data-northline-tour]) .gn-sidebar :is(a, button, input):focus-visible { position: relative; z-index: 1; outline-offset: -2px; box-shadow: none; }
:where([data-northline-tour]) .gn-sidebar svg { inline-size: 17px; block-size: 17px; stroke-width: 1.8; flex: none; }

:where([data-northline-tour]) .gn-sidebar-brand {
  display: flex;
  align-items: center;
  gap: 9px;
  padding-block-end: 12px;
}
:where([data-northline-tour]) .gn-sidebar-brand button { margin-inline-start: auto; }
:where([data-northline-tour]) .gn-sidebar[data-expanded="false"] .gn-sidebar-brand { flex-direction: column; gap: 3px; }
:where([data-northline-tour]) .gn-sidebar[data-expanded="false"] .gn-sidebar-brand button { margin: 0; }
:where([data-northline-tour]) .gn-sidebar-mark, :where([data-northline-tour]) .gn-sidebar-avatar {
  display: grid;
  place-items: center;
  flex: none;
  inline-size: 34px;
  block-size: 34px;
  border-radius: 11px;
  background: var(--gn-selection);
  color: var(--gn-ink);
  box-shadow: inset 0 1px 1px color-mix(in srgb, var(--gn-edge-light) 60%, transparent);
}
:where([data-northline-tour]) .gn-sidebar-mark img { inline-size: 26px; block-size: 26px; object-fit: contain; }
:where([data-northline-tour]) .gn-sidebar-brand-copy, :where([data-northline-tour]) .gn-sidebar-label { min-inline-size: 0; }
:where([data-northline-tour]) .gn-sidebar-brand-copy strong, :where([data-northline-tour]) .gn-sidebar-label strong {
  display: block;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  font-size: .875rem;
  font-weight: 700;
}
:where([data-northline-tour]) .gn-sidebar-brand-copy small, :where([data-northline-tour]) .gn-sidebar-account small {
  display: block;
  margin-block-start: 2px;
  color: var(--gn-muted);
  font-size: .6875rem;
  white-space: nowrap;
  text-overflow: ellipsis;
  overflow: hidden;
}
:where([data-northline-tour]) .gn-sidebar-search {
  min-inline-size: 0;
  display: flex;
  align-items: center;
  gap: 7px;
  margin-block-end: 13px;
  padding-inline-start: 10px;
  border: 1px solid var(--gn-line);
  border-radius: 13px;
  background: color-mix(in srgb, var(--gn-card) 24%, transparent);
}
:where([data-northline-tour]) .gn-sidebar-search input {
  inline-size: 100%;
  min-inline-size: 0;
  padding: 0 5px;
  background: transparent;
  border: 0;
  border-radius: 10px;
  font-size: 1rem;
}
:where([data-northline-tour]) .gn-sidebar-search input::placeholder { color: var(--gn-muted); opacity: 1; }
:where([data-northline-tour]) .gn-sidebar-search input::-webkit-search-cancel-button { display: none; }
:where([data-northline-tour]) .gn-sidebar-search button { margin-inline-start: -7px; }

:where([data-northline-tour]) .gn-sidebar-body {
  --gn-list-start-fade: 0px;
  --gn-list-end-fade: 0px;
  position: relative;
  flex: 1 1 auto;
  min-block-size: 0;
  overflow-y: auto;
  overflow-x: hidden;
  scrollbar-width: thin;
  scrollbar-color: color-mix(in srgb, var(--gn-ink) 28%, transparent) transparent;
}
:where([data-northline-tour]) .gn-sidebar-body[data-scrollable="true"] {
  mask-image: linear-gradient(transparent, black var(--gn-list-start-fade),
    black calc(100% - var(--gn-list-end-fade)), transparent);
}
:where([data-northline-tour]) .gn-sidebar-body[data-scroll-start="true"] { --gn-list-start-fade: 12px; }
:where([data-northline-tour]) .gn-sidebar-body[data-scroll-end="true"] { --gn-list-end-fade: 16px; }
:where([data-northline-tour]) .gn-sidebar-body:focus-within { mask-image: none; }
:where([data-northline-tour]) .gn-sidebar[data-expanded="false"] .gn-sidebar-body[data-scrollable="false"] { overflow: visible; }
:where([data-northline-tour]) .gn-sidebar-brand, :where([data-northline-tour]) .gn-sidebar-search, :where([data-northline-tour]) .gn-sidebar-account { flex-shrink: 0; }
:where([data-northline-tour]) .gn-sidebar-selection {
  position: absolute;
  inset: 0 0 auto;
  height: 44px;
  opacity: 0;
  border-radius: 17px;
  pointer-events: none;
  background: color-mix(in srgb, var(--gn-selection) calc(var(--gn-strength) * 68%), transparent);
  box-shadow:
    inset 0 1px 1px color-mix(in srgb, var(--gn-edge-light) calc(var(--gn-strength) * 60%), transparent),
    inset 0 -1px 1px color-mix(in srgb, var(--gn-line) calc(var(--gn-strength) * 60%), transparent);
}
:where([data-northline-tour]) .gn-sidebar-group + .gn-sidebar-group {
  margin-block-start: 9px;
  padding-block-start: 9px;
  border-block-start: 1px solid var(--gn-line);
}
:where([data-northline-tour]) .gn-sidebar-group p { margin: 0 9px 3px; color: var(--gn-muted); font-size: .6875rem; font-weight: 650; }
:where([data-northline-tour]) .gn-sidebar-group ul { list-style: none; margin: 0; padding: 0; }
:where([data-northline-tour]) .gn-sidebar-row { display: flex; align-items: center; }
:where([data-northline-tour]) .gn-sidebar-row a, :where([data-northline-tour]) .gn-sidebar-children a, :where([data-northline-tour]) .gn-sidebar-account {
  display: flex;
  align-items: center;
  position: relative;
  gap: 9px;
  padding-inline: 10px;
  border-radius: 15px;
  min-inline-size: 0;
}
:where([data-northline-tour]) .gn-sidebar-row a { flex: 1; }
:where([data-northline-tour]) .gn-sidebar-icon { display: grid; place-items: center; flex: 0 0 18px; }
:where([data-northline-tour]) .gn-sidebar-label {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: .8125rem;
}
:where([data-northline-tour]) .gn-sidebar a[data-selected="true"] { font-weight: 750; }
:where([data-northline-tour]) .gn-sidebar a[data-selected="true"]::after {
  content: "";
  margin-inline-start: auto;
  flex: 0 0 4px;
  block-size: 4px;
  border-radius: 50%;
  background: var(--gn-ink);
}
:where([data-northline-tour]) .gn-sidebar-disclosure[aria-expanded="false"] svg { transform: rotate(-90deg); }
:where([data-northline-tour]) .gn-sidebar-group .gn-sidebar-children {
  margin-inline-start: 18px;
  border-inline-start: 1px solid var(--gn-line);
  padding-inline-start: 5px;
}
:where([data-northline-tour]) .gn-sidebar-children a { padding-inline-start: 8px; }
:where([data-northline-tour]) .gn-sidebar-children svg { inline-size: 14px; block-size: 14px; }
:where([data-northline-tour]) .gn-sidebar-badge { inline-size: 6px; block-size: 6px; flex: none; border-radius: 50%; background: var(--gn-accent); }
:where([data-northline-tour]) .gn-sidebar-empty { margin: 0; padding: 10px 4px; color: var(--gn-muted); font-size: .8125rem; }
:where([data-northline-tour]) .gn-sidebar-account {
  min-block-size: 54px;
  margin-block-start: 12px;
  padding: 8px 2px 0;
  border-block-start: 1px solid var(--gn-line);
  border-radius: 0 0 14px 14px;
}
:where([data-northline-tour]) .gn-sidebar-account[aria-current] { background: var(--gn-selection); }
:where([data-northline-tour]) .gn-sidebar-avatar { border-radius: 50%; font-size: .6875rem; font-weight: 750; }
:where([data-northline-tour]) .gn-sidebar-account > svg { margin-inline-start: auto; }
:where([data-northline-tour]) .gn-sidebar[data-expanded="false"] :is(.gn-sidebar-row a, .gn-sidebar-account) { justify-content: center; padding-inline: 0; }
:where([data-northline-tour]) .gn-sidebar[data-expanded="false"] .gn-sidebar-row a[data-selected="true"]::after { position: absolute; inset-inline-end: 5px; }
:where([data-northline-tour]) .gn-sidebar[data-expanded="false"] .gn-sidebar-label {
  display: none;
  position: absolute;
  inset-inline-start: calc(100% + 8px);
  z-index: 2;
  inline-size: max-content;
  max-inline-size: 144px;
  padding: 6px 9px;
  background: var(--gn-card);
  border-radius: 7px;
  box-shadow: 0 4px 12px color-mix(in srgb, var(--gn-shadow) 18%, transparent);
}
:where([data-northline-tour]) .gn-sidebar[data-expanded="false"] a:is(:hover, :focus-visible) .gn-sidebar-label { display: block; }

@media (forced-colors: active) {
  :where([data-northline-tour]) .gn-sidebar a { color: LinkText; }
  :where([data-northline-tour]) .gn-sidebar a[data-selected="true"], :where([data-northline-tour]) .gn-sidebar-account[aria-current] { border: 1px solid Highlight; }
  :where([data-northline-tour]) .gn-sidebar-search { border-color: CanvasText; }
}
`;

/** Shared geometry keeps the clipped glass, specular light and refraction aligned. */
const notchGeometry = { top: 24, bottom: 78, middle: 51, radius: 27 };
const clampEffect = (value = 1) => Number.isFinite(value) ? Math.max(0, Math.min(1.5, value)) : 1;
const notchDepth = (intensity = 1) => 26 + clampEffect(intensity) * 6;
function notchScoop(width: number, count: number, center: number) {
  return Math.max(1, Math.min(48, (width - 24) / Math.max(1, count) * 0.72, center - 4, width - center - 4));
}
function notchedPath(width: number, count: number, center: number, depth: number) {
  const { top, bottom, middle, radius } = notchGeometry;
  const scoop = notchScoop(width, count, center);
  const start = Math.min(radius, center - scoop), end = Math.max(width - radius, center + scoop);
  let path = `M${start} ${top} H${center - scoop}`;
  for (let step = 1; step <= 48; step++) {
    const t = step / 24 - 1;
    path += ` L${(center + t * scoop).toFixed(2)} ${(top + depth * (1 - t*t)**2).toFixed(2)}`;
  }
  return `${path} H${end} Q${width} ${top} ${width} ${middle} Q${width} ${bottom} ${width-radius} ${bottom} H${radius} Q0 ${bottom} 0 ${middle} Q0 ${top} ${start} ${top} Z`;
}

const clearNavigationGlass = {
  blur: 2,
  opacity: 0.08,
  saturation: 1.3,
  edge: 0.85,
  distortion: 28,
};

type GlassSettings = {
  blur: number;
  opacity: number;
  saturation: number;
  tint: string;
  edge: number;
  distortion: number;
};

type GlassNavItem = {
  id: string;
  label: string;
  href: string;
  icon: ReactNode;
  /** Spoken as well as shown. For example, "2 unread messages". */
  badge?: string;
};

type NavigationGlassProps = {
  /** Optional material overrides. Defaults are clear glass. */
  glass?: Partial< GlassSettings>;
  /** Omitting this inherits the host's scheme and semantic CSS variables. */
  theme?: "light" | "dark";
  /** A CSS color override for the selection accent. */
  accent?: string;
  /** Motion defaults to on, subject to the visitor's reduced-motion setting. */
  motion?: boolean;
  effects?: { speed?: number };
  className?: string;
  style?: CSSProperties;
};

type GlassNavProps = NavigationGlassProps & {
  items: GlassNavItem[];
  /** The current route ID. Omit it when no link matches the current page. */
  activeId?: string;
  label?: string;
  /** Controls contour lift, beam strength or notch depth for the chosen variant. */
  effectIntensity?: number;
  /** For client routers. Call event.preventDefault() to handle the link yourself. */
  onNavigate?: (item: GlassNavItem, event: MouseEvent< HTMLAnchorElement>) => void;
};

function isPlainNavigation(event: MouseEvent< HTMLAnchorElement>) {
  return !event.defaultPrevented && event.button === 0 &&
    !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey &&
    event.currentTarget.target !== "_blank";
}

const range = (value: number | undefined, fallback: number, min: number, max: number) =>
  typeof value === "number" && Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback;

const navigationSpeed = (speed?: number) => range(speed, 1, 0.5, 2);

function useNavigationReducedMotion(motion: boolean) {
  const [reduced, setReduced] = useState(() =>
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches);
    media.addEventListener("change", update);
    update();
    return () => media.removeEventListener("change", update);
  }, []);
  return reduced || !motion;
}

const svgNamespace = "http://www.w3.org/2000/svg";

function roundedDistance(x: number, y: number, halfWidth: number, halfHeight: number, radius: number) {
  const dx = Math.abs(x) - halfWidth + radius;
  const dy = Math.abs(y) - halfHeight + radius;
  return Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) + Math.min(Math.max(dx, dy), 0) - radius;
}

/**
 * Build an edge displacement map from the measured glass shape. The map is
 * regenerated after resize, a material edit, or a completed notch transition.
 * CSS blur and highlights provide the material when SVG backdrop filters are unavailable.
 */
function useNavigationRefraction(scope: RefObject< HTMLDivElement | null>, distortion: number) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  useEffect(() => {
    const root = scope.current;
    const svgBackdrop = /Chrome|Chromium|Edg/.test(navigator.userAgent) && !/CriOS/.test(navigator.userAgent);
    if (!root || distortion === 0 || !svgBackdrop || !CSS.supports("backdrop-filter", "url(#lens)")) return;

    const preference = window.matchMedia("(prefers-reduced-transparency: reduce), (prefers-contrast: more), (forced-colors: active)");
    const svg = document.createElementNS(svgNamespace, "svg");
    svg.setAttribute("class", "gn-filter-defs");
    svg.setAttribute("width", "0");
    svg.setAttribute("height", "0");
    svg.setAttribute("aria-hidden", "true");
    const definitions = document.createElementNS(svgNamespace, "defs");
    svg.append(definitions);
    root.append(svg);

    let frame = 0;
    const surfaces = Array.from(root.querySelectorAll< HTMLElement>("[data-gn-lens]"));
    const signatures = new Map< HTMLElement, string>();
    const clear = (surface: HTMLElement) => {
      surface.style.removeProperty("--gn-displacement");
      surface.style.removeProperty("--gn-lens-mask");
      signatures.delete(surface);
    };

    function build() {
      frame = 0;
      for (const [index, surface] of surfaces.entries()) {
        if (preference.matches || !surface.offsetWidth || !surface.offsetHeight) {
          clear(surface);
          continue;
        }
        const width = surface.offsetWidth;
        const height = surface.offsetHeight;
        const rail = surface.closest< HTMLElement>('[data-variant="notched"][data-shaped="true"]');
        const notched = rail && surface.dataset.gnLens === "rail";
        const center = Number(rail?.dataset.center ?? width / 2);
        const depth = Number(rail?.dataset.notchDepth ?? 32);
        const scoop = notchScoop(width, rail?.querySelectorAll(".gn-rail-link").length ?? 1, center);
        const radius = Math.min(parseFloat(getComputedStyle(surface).borderTopLeftRadius) || 26, width / 2, height / 2);
        const signature = [width, height, radius, notched ? center : 0, notched ? depth : 0].join(":");
        if (signatures.get(surface) === signature) continue;

        const map = document.createElement("canvas");
        map.width = Math.min(224, Math.ceil(width / 2));
        map.height = Math.min(256, Math.ceil(height / 2));
        const ctx = map.getContext("2d");
        if (!ctx) continue;
        const image = ctx.createImageData(map.width, map.height);
        const bevel = Math.min(18, height / 4);
        const distance = notched
          ? (x: number, y: number) => {
              const offset = Math.min(Math.abs(x - center) / scoop, 1);
              const bowl = (1 - offset * offset) ** 2;
              const { middle, radius: edge, top } = notchGeometry;
              return Math.max(roundedDistance(x - width / 2, y - middle, width / 2, edge, edge), top + depth * bowl - y);
            }
          : (x: number, y: number) => roundedDistance(x - width / 2, y - height / 2, width / 2, height / 2, radius);

        for (let row = 0; row < map.height; row++) {
          for (let column = 0; column < map.width; column++) {
            const x = (column + 0.5) * width / map.width;
            const y = (row + 0.5) * height / map.height;
            const d = distance(x, y);
            const bend = d < 0 ? Math.sin(Math.min(1, -d / bevel) * Math.PI) : 0;
            const dx = distance(x + 1, y) - distance(x - 1, y);
            const dy = distance(x, y + 1) - distance(x, y - 1);
            const length = Math.hypot(dx, dy) || 1;
            const pixel = (row * map.width + column) * 4;
            image.data[pixel] = 128 + dx / length * bend * 110;
            image.data[pixel + 1] = 128 + dy / length * bend * 110;
            image.data[pixel + 2] = 128;
            image.data[pixel + 3] = 255;
          }
        }

        ctx.putImageData(image, 0, 0);
        const filterId = `gn-optics-${id}-${index}`;
        const maskId = `${filterId}-boundary`;
        const filter = document.createElementNS(svgNamespace, "filter");
        const lens = document.createElementNS(svgNamespace, "feImage");
        const displacement = document.createElementNS(svgNamespace, "feDisplacementMap");
        const attributes = (element: SVGElement, values: Record< string, string>) => {
          for (const [key, value] of Object.entries(values)) element.setAttribute(key, value);
        };
        attributes(filter, { id: filterId, x: "0", y: "0", width: "100%", height: "100%", "color-interpolation-filters": "sRGB" });
        attributes(lens, { href: map.toDataURL(), width: "100%", height: "100%", preserveAspectRatio: "none", result: "lens" });
        attributes(displacement, { in: "SourceGraphic", in2: "lens", scale: String(distortion), xChannelSelector: "R", yChannelSelector: "G" });
        filter.append(lens, displacement);
        definitions.querySelector(`#${filterId}`)?.remove();
        definitions.append(filter);

        // Mask the composite result, including pixels displaced past a rounded corner.
        // The animated notch already owns its mask so its glass follows the live path.
        definitions.querySelector(`#${maskId}`)?.remove();
        if (notched) {
          surface.style.removeProperty("--gn-lens-mask");
        } else {
          const bounds = document.createElementNS(svgNamespace, "mask");
          const shape = document.createElementNS(svgNamespace, "rect");
          attributes(bounds, {
            id: maskId, maskUnits: "userSpaceOnUse", maskContentUnits: "userSpaceOnUse",
            x: "0", y: "0", width: String(width), height: String(height),
          });
          attributes(shape, { width: String(width), height: String(height), rx: String(radius), fill: "white" });
          bounds.append(shape);
          definitions.append(bounds);
          surface.style.setProperty("--gn-lens-mask", `url(#${maskId})`);
        }

        surface.style.setProperty("--gn-displacement", `url(#${filterId})`);
        signatures.set(surface, signature);
      }
    }

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(build);
    };
    const observer = new ResizeObserver(schedule);
    surfaces.forEach(surface => observer.observe(surface));
    preference.addEventListener("change", schedule);
    root.addEventListener("glass:settled", schedule);
    schedule();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      preference.removeEventListener("change", schedule);
      root.removeEventListener("glass:settled", schedule);
      surfaces.forEach(clear);
      svg.remove();
    };
  }, [scope, id, distortion]);
}

function NavigationGlass({
  glass, theme, accent, motion = true, className = "", style, children,
}: NavigationGlassProps & { children: ReactNode }) {
  const root = useRef< HTMLDivElement>(null);
  const material = clearNavigationGlass;
  const distortion = range(glass?.distortion, material.distortion, 0, 60);
  useNavigationRefraction(root, distortion);
  const materialStyle = {
    "--gn-blur": `${range(glass?.blur, material.blur, 0, 40)}px`,
    "--gn-opacity": range(glass?.opacity, material.opacity, 0.04, 0.95),
    "--gn-saturation": range(glass?.saturation, material.saturation, 0.5, 2),
    "--gn-edge": range(glass?.edge, material.edge, 0, 1),
    "--gn-bend": distortion / 60,
    ...(glass?.tint ? { "--gn-tint": glass.tint } : {}),
    ...(accent ? { "--gn-accent": accent } : {}),
    ...style,
  } as CSSProperties;
  return (
    <div ref={root} className={`gn-scope ${className}`} data-gn-theme={theme} data-motion={motion ? "on" : "off"} style={materialStyle}>
      <style>{navigationStyles}</style>
      {children}
    </div>
  );
}

gsap.registerPlugin(Flip, useGSAP);

type GlassSidebarItem = GlassNavItem & { children?: GlassNavItem[] };
type GlassNavGroup = { label: string; items: GlassSidebarItem[] };
type ExpandableGlassSidebarProps = NavigationGlassProps & {
  groups: GlassNavGroup[];
  activeId?: string;
  brand?: string;
  brandDetail?: string;
  brandIcon?: ReactNode;
  /** An id opts the account link into active state and onNavigate. */
  account?: { id?: string; name: string; detail: string; initials: string; href: string };
  expanded?: boolean;
  defaultExpanded?: boolean;
  selectionLight?: number;
  onExpandedChange?: (expanded: boolean) => void;
  onNavigate?: (item: GlassNavItem, event: MouseEvent< HTMLAnchorElement>) => void;
};

function LiquidGlassExpandableSidebar({
  groups, activeId, brand = "Workspace", brandDetail, brandIcon, account, expanded: controlled,
  defaultExpanded = true, onExpandedChange, onNavigate, motion = true, selectionLight = 1, effects, ...material
}: ExpandableGlassSidebarProps) {
  const [localExpanded, setLocalExpanded] = useState(defaultExpanded);
  const [search, setSearch] = useState("");
  const [closedGroups, setClosedGroups] = useState< Set< string>>(() => new Set());
  const expanded = controlled ?? localExpanded;
  const query = expanded ? search.trim().toLowerCase() : "";
  const root = useRef< HTMLElement>(null);
  const body = useRef< HTMLDivElement>(null);
  const marker = useRef< HTMLDivElement>(null);
  const input = useRef< HTMLInputElement>(null);
  const toggleButton = useRef< HTMLButtonElement>(null);
  const searchBox = useRef< HTMLDivElement>(null);
  const bodyId = useId();
  const flip = useRef< ReturnType< typeof Flip.getState> | null>(null);
  const reduced = useNavigationReducedMotion(motion);
  const speed = navigationSpeed(effects?.speed);

  const filtered = groups.map(group => ({
    label: group.label,
    items: group.items.filter(item => item.label.toLowerCase().includes(query) ||
      item.children?.some(child => child.label.toLowerCase().includes(query))),
  }));
  const hasResults = filtered.some(group => group.items.length > 0);

  const toggle = () => {
    if (root.current && !reduced) flip.current = Flip.getState(root.current);
    if (controlled === undefined) setLocalExpanded(!expanded);
    onExpandedChange?.(!expanded);
  };
  const clearSearch = () => {
    setSearch("");
    input.current?.focus();
  };
  const toggleGroup = (id: string) => {
    setClosedGroups(current => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };
  const navigate = (item: GlassNavItem, event: MouseEvent< HTMLAnchorElement>) => {
    if (isPlainNavigation(event)) onNavigate?.(item, event);
  };

  useEffect(() => {
    if (expanded) return;
    setSearch("");
    if (searchBox.current?.contains(document.activeElement) || body.current?.contains(document.activeElement) &&
      (document.activeElement instanceof HTMLButtonElement || document.activeElement?.closest(".gn-sidebar-children"))) {
      toggleButton.current?.focus();
    }
  }, [expanded]);

  useGSAP(() => {
    const snapshot = flip.current;
    flip.current = null;
    if (snapshot && root.current && !reduced) {
      Flip.from(snapshot, { targets: root.current, duration: .5 / speed, ease: "power2.inOut", scale: false });
    } else if (reduced && root.current) {
      Flip.killFlipsOf(root.current, true);
    }
  }, { scope: root, dependencies: [expanded, reduced, speed] });

  useGSAP(context => {
    const list = body.current;
    const light = marker.current;
    if (!list || !light) return;
    let tween: gsap.core.Tween | undefined;
    const updateScrollEdges = () => {
      const remaining = list.scrollHeight - list.clientHeight;
      list.dataset.scrollable = String(remaining > 1);
      list.dataset.scrollStart = String(list.scrollTop > 1);
      list.dataset.scrollEnd = String(remaining - list.scrollTop > 1);
    };
    const update = () => {
      updateScrollEdges();
      const selected = list.querySelector< HTMLElement>('[data-selected="true"]');
      tween?.kill();
      if (!selected) {
        light.style.opacity = "0";
        return;
      }
      // Offset coordinates stay in the list's space even while Flip moves the panel.
      let top = 0;
      for (let node: HTMLElement | null = selected; node && node !== list; node = node.offsetParent as HTMLElement | null) {
        top += node.offsetTop;
      }
      const animate = !reduced && light.style.opacity === "1";
      context.ignore(() => {
        tween = gsap.to(light, { y: top, height: selected.offsetHeight, opacity: 1, duration: animate ? .4 / speed : 0, ease: "power2.out" });
      });
    };
    update();
    const resize = new ResizeObserver(entries => {
      if (entries.some(entry => entry.target === list)) update();
    });
    resize.observe(list);
    list.addEventListener("scroll", updateScrollEdges, { passive: true });
    return () => {
      resize.disconnect();
      list.removeEventListener("scroll", updateScrollEdges);
      tween?.kill();
    };
  }, { scope: root, dependencies: [activeId, query, expanded, closedGroups, groups, reduced, speed], revertOnUpdate: true });

  const currentAccount = account?.id !== undefined && account.id === activeId;
  return (
    <NavigationGlass {...material} motion={motion}>
      <nav className="gn-sidebar" ref={root} data-expanded={expanded}
        aria-label={`${brand} navigation`} style={{ "--gn-strength": clampEffect(selectionLight) } as CSSProperties}>
        <div className="gn-sidebar-surface gn-material" data-gn-lens="sidebar" aria-hidden="true" />
        <div className="gn-sidebar-brand">
          <span className="gn-sidebar-mark" aria-hidden="true">{brandIcon ?? <PanelsTopLeft />}</span>
          {expanded && <div className="gn-sidebar-brand-copy"><strong>{brand}</strong>{brandDetail && <small>{brandDetail}</small>}</div>}
          <button type="button" ref={toggleButton} aria-expanded={expanded} aria-controls={bodyId}
            aria-label={expanded ? "Collapse navigation" : "Expand navigation"} onClick={toggle}>
            {expanded ? <ArrowLeftToLine aria-hidden="true" /> : <ArrowRightFromLine aria-hidden="true" />}
          </button>
        </div>
        <div className="gn-sidebar-search" hidden={!expanded} ref={searchBox}>
          <Search aria-hidden="true" />
          <input ref={input} type="search" aria-label="Find a page" placeholder="Find a page" value={search}
            onChange={event => setSearch(event.target.value)}
            onKeyDown={event => {
              if (event.key !== "Escape" || !search) return;
              event.preventDefault();
              event.stopPropagation();
              clearSearch();
            }} />
          {search && <button type="button" aria-label="Clear search" onClick={clearSearch}><X aria-hidden="true" /></button>}
        </div>
        <div className="gn-sidebar-body" ref={body} id={bodyId}>
          <div className="gn-sidebar-selection" ref={marker} aria-hidden="true" />
          {filtered.filter(group => group.items.length > 0).map(group => (
            <div className="gn-sidebar-group" key={group.label}>
              {expanded && <p>{group.label}</p>}
              <ul aria-label={group.label}>
                {group.items.map(item => {
                  const children = item.label.toLowerCase().includes(query) ? item.children :
                    item.children?.filter(child => child.label.toLowerCase().includes(query));
                  const open = expanded && (!!query || !closedGroups.has(item.id));
                  const childIsCurrent = item.children?.some(child => child.id === activeId);
                  const current = item.id === activeId;
                  const currentBranch = childIsCurrent && !open;
                  const panelId = `${bodyId}-${encodeURIComponent(item.id)}`;
                  return (
                    <li key={item.id}>
                      <div className="gn-sidebar-row">
                        <a href={item.href} data-selected={current || !!currentBranch}
                          aria-label={item.badge ? `${item.label}, ${item.badge}` : item.label}
                          aria-current={current ? "page" : currentBranch ? "location" : undefined}
                          onClick={event => navigate(item, event)}>
                          <span className="gn-sidebar-icon" aria-hidden="true">{item.icon}</span>
                          <span className="gn-sidebar-label" aria-hidden="true">{item.label}</span>
                          {expanded && item.badge && <span className="gn-sidebar-badge" aria-hidden="true" />}
                        </a>
                        {expanded && !!children?.length && !query && (
                          <button type="button" className="gn-sidebar-disclosure" aria-label={`${item.label} subpages`}
                            aria-expanded={open} aria-controls={panelId} onClick={() => toggleGroup(item.id)}>
                            <ChevronDown aria-hidden="true" />
                          </button>
                        )}
                      </div>
                      {!!children?.length && (
                        <ul className="gn-sidebar-children" id={panelId} hidden={!open}>
                          {children.map(child => (
                            <li key={child.id}>
                              <a href={child.href} aria-current={child.id === activeId ? "page" : undefined} data-selected={child.id === activeId}
                                onClick={event => navigate(child, event)}>
                                <span className="gn-sidebar-icon" aria-hidden="true">{child.icon}</span>
                                <span className="gn-sidebar-label">{child.label}</span>
                              </a>
                            </li>
                          ))}
                        </ul>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
          <p role="status" className={hasResults ? "gn-sr-only" : "gn-sidebar-empty"}>
            {!hasResults && (query ? "No matching pages. Try another name." : "No pages available.")}
            {hasResults && query && "Matching pages shown."}
          </p>
        </div>
        {account && (
          <a className="gn-sidebar-account" href={account.href} aria-label={expanded ? undefined : account.name}
            aria-current={currentAccount ? "page" : undefined}
            onClick={event => { if (account.id) navigate({ id: account.id, label: account.name, href: account.href, icon: null }, event); }}>
            <span className="gn-sidebar-avatar" aria-hidden="true">{account.initials}</span>
            <span className="gn-sidebar-label" aria-hidden={!expanded || undefined}><strong>{account.name}</strong>{" "}<small>{account.detail}</small></span>
            {expanded && <ChevronRight aria-hidden="true" />}
          </a>
        )}
      </nav>
    </NavigationGlass>
  );
}

function NorthlineBrandMark() {
  return <span className="nl-sidebar-lockup">
    <svg viewBox="0 0 32 32" width="32" height="32" aria-hidden="true">
      <rect width="32" height="32" rx="8" fill="#f8f8f8" />
      <path fill="#1b1b1b" fillRule="evenodd" d="m16 4 10.8 22.2L16 21.5 5.2 26.2Zm0 7.6-6.2 11.2 6.2-3.3Z" />
    </svg>
    <span>Northline</span>
  </span>;
}

function OverviewGlyph() {
  const face = <><LayoutDashboard size={19} /><span className="nl-sidebar-icon-caption">Overview</span></>;
  return <span className="nl-lift nl-sidebar-landmark" data-lift="nav" data-tour-target="nav">
    <span data-shadow="" aria-hidden="true">{face}</span>
    <span data-ink="">{face}</span>
  </span>;
}

function NorthlineSidebar({ overviewId }: { overviewId: string }) {
  const [expanded, setExpanded] = useState(false);
  const slot = useRef<HTMLDivElement>(null);
  const groups = useMemo<GlassNavGroup[]>(() => [{
    label: "Workspace",
    items: [{ id: "overview", label: "Overview", href: "#" + overviewId, icon: <OverviewGlyph /> }],
  }], [overviewId]);

  useEffect(() => {
    if (!expanded) return;
    function closeOnOutsidePress(event: PointerEvent) {
      if (event.target instanceof Node && !slot.current?.contains(event.target)) setExpanded(false);
    }
    document.addEventListener("pointerdown", closeOnOutsidePress);
    return () => document.removeEventListener("pointerdown", closeOnOutsidePress);
  }, [expanded]);

  return <div className="nl-sidebar-slot" data-open={expanded} ref={slot}
    onKeyDown={event => {
      if (event.key === "Escape" && expanded && !event.defaultPrevented) {
        setExpanded(false);
        slot.current?.querySelector<HTMLButtonElement>(".gn-sidebar-brand button")?.focus();
      }
    }}>
    <div className="nl-sidebar-dock">
      <LiquidGlassExpandableSidebar brand="Northline" brandDetail="Freight operations"
        brandIcon={<NorthlineBrandMark />} activeId="overview" groups={groups}
        expanded={expanded} onExpandedChange={setExpanded}
        glass={{ tint: "#141414", blur: 2, opacity: .17, saturation: 1, edge: .95, distortion: 14 }}
        accent="#eeeeee" selectionLight={.8}
        onNavigate={(_item, event) => {
          const heading = document.getElementById(overviewId);
          if (!heading) return;
          event.preventDefault();
          setExpanded(false);
          heading.focus({ preventScroll: true });
        }}
      />
      <div className="nl-sidebar-person" title="Jamie Reyes, Dispatch lead">
        <span className="nl-sidebar-initials" aria-hidden="true">JR</span>
        <span className="nl-sidebar-person-copy"><strong>Jamie Reyes</strong><small>Dispatch lead</small></span>
      </div>
    </div>
  </div>;
}

type Zone = "nav" | "overview" | "chart" | "activity";
type IconName = "calendar" | "trend" | "package" | "route" | "clock";

const icons: Record<IconName, ReactNode> = {
  calendar: <><rect x="3.5" y="5" width="17" height="15" rx="2.5" /><path d="M7.5 3v4m9-4v4m-13 3h17" /></>,
  trend: <path d="m3 16 6-6 4 4 8-8m-6 0h6v6" />,
  package: <path d="m12 2.5 9 5v9l-9 5-9-5v-9l9-5Zm0 10 9-5m-9 5-9-5m9 5v9m-4.5-16 9 5" />,
  route: <><circle cx="5" cy="6" r="2.3"/><circle cx="19" cy="18" r="2.3"/><path d="M9 6h5.5a3 3 0 0 1 0 6h-5a3 3 0 0 0 0 6h5.5"/></>,
  clock: <><circle cx="12" cy="12" r="9"/><path d="M12 6.5V12l3.5 2.5"/></>,
};

function Icon({ name, size = 16 }: { name: IconName; size?: number }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{icons[name]}</svg>;
}

function Raised({ zone, children, target, order = 0 }: { zone: Zone; children: ReactNode; target?: Zone | "shipments"; order?: number }) {
  return <span className="nl-lift" data-lift={zone} data-lift-order={order} data-tour-target={target}>
    <span aria-hidden="true" data-shadow="">{children}</span><span data-ink="">{children}</span>
  </span>;
}

const shipments = [
  { id: "NL-2048", origin: "Seattle", destination: "Denver", progress: 1, carrier: "Cascade Freight", status: "Delivered", eta: "Dec 07, 14:30" },
  { id: "NL-2047", origin: "Chicago", destination: "Atlanta", progress: 1, carrier: "Union Express", status: "Delivered", eta: "Dec 07, 08:12" },
  { id: "NL-2046", origin: "Los Angeles", destination: "Dallas", progress: .41, carrier: "Pacific Line", status: "Delayed", eta: "Dec 09, 11:00" },
];

const volume = {
  points: [76, 98, 89, 115, 103, 128, 100, 98, 132, 146, 122, 146, 156, 137, 179, 166, 148, 158, 187, 184],
  previous: [65, 72, 81, 79, 91, 100, 86, 85, 110, 95, 117, 103, 121, 118, 107, 126, 117, 139, 122, 145],
  ticks: ["Nov 8", "Nov 18", "Nov 28", "Dec 7"],
  yMax: 200,
};

function VolumeChart() {
  const plot = (values: number[]) => values.map((value, i) => [
    3 + i * 393 / (values.length - 1),
    91 - value / volume.yMax * 80,
  ]);
  const path = (points: number[][]) => points.map(([x, y], i) =>
    `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const points = plot(volume.points);
  const line = path(points);
  const [lastX, lastY] = points[points.length - 1];
  const latest = volume.points[volume.points.length - 1];
  return <section className="nl-panel nl-volume" aria-label="Shipment volume">
    <div className="nl-panel-head"><h3><Raised zone="chart">Shipment volume</Raised></h3><span className="nl-mono nl-chart-period">Last 30 days</span></div>
    <div className="nl-legend"><span><i />Current period</span><span><i />Previous period</span></div>
    <div className="nl-chart-grid">
      <div className="nl-axis">{[volume.yMax, volume.yMax / 2, 0].map(n => <span key={n}>{n.toLocaleString("en-US")}</span>)}</div>
      <div className="nl-plot" data-tour-target="chart">
        <div className="nl-plot-face">
          <svg viewBox="0 0 400 100" preserveAspectRatio="none" role="img" aria-label={`Shipment counts for the last 30 days, ending at ${latest}.`}>
            {[11, 31, 51, 71, 91].map((y, i) =>
              <line key={y} x1="0" x2="399" y1={y} y2={y} stroke={i % 2 ? "#e4e5e7" : "#d0d1d4"}
                strokeWidth=".8" strokeDasharray={i % 2 ? "2 4" : undefined} vectorEffect="non-scaling-stroke"/>)}
            <path d={path(plot(volume.previous))} stroke="#73767a" strokeWidth="1.45" strokeDasharray="4 4"
              fill="none" strokeLinejoin="round" vectorEffect="non-scaling-stroke"/>
            <path d={line} stroke="var(--nl-ink)" strokeWidth="2.75" fill="none" strokeLinecap="round"
              strokeLinejoin="round" vectorEffect="non-scaling-stroke"/>
            <path className="nl-chart-trace" d={line} pathLength="1" fill="none" stroke="#70747d"
              strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" pointerEvents="none"
              opacity="0" vectorEffect="non-scaling-stroke"/>
            <line x1={lastX} x2={lastX} y1={lastY + 4} y2="91" stroke="#717379"
              strokeDasharray="2 4" strokeWidth=".85" vectorEffect="non-scaling-stroke"/>
            <circle cx={lastX} cy={lastY} r="3.8" fill="var(--nl-ink)" stroke="#fff" strokeWidth="1.5" vectorEffect="non-scaling-stroke"/>
          </svg>
          <span className="nl-last-value" style={{ top: `${lastY}%` }} aria-hidden="true">{latest}</span>
        </div>
        <div className="nl-ticks">{volume.ticks.map((tick, i) => <span key={tick}><Raised zone="chart" order={i + 2}>{tick}</Raised></span>)}</div>
      </div>
    </div>
  </section>;
}

const hubs = [
  { id: "SEA", city: "Seattle", x: 50, y: 14, dx: -7, dy: 2 },
  { id: "LAX", city: "Los Angeles", x: 47, y: 83, dx: -9, dy: 7 },
  { id: "DEN", city: "Denver", x: 122, y: 64, dx: 0, dy: 14 },
  { id: "DFW", city: "Dallas–Fort Worth", x: 162, y: 99, dx: 0, dy: 14 },
  { id: "ORD", city: "Chicago", x: 208, y: 53, dx: -1, dy: -10 },
  { id: "ATL", city: "Atlanta", x: 232, y: 93, dx: 11, dy: 6 },
  { id: "JFK", city: "New York", x: 279, y: 51, dx: 9, dy: 4 },
];
const lanes = [[0, 2], [1, 3], [2, 4], [4, 5], [3, 5], [4, 6]];

// Generalized conterminous US outline, Great Lakes and graticule in an Albers projection.
const landOutline = "M41,8 49,11 49,7 75,12 106,16 132,19 162,20 171,20 171,18 173,19 174,21 183,22 189,24 197,24 202,22 205,24 211,26 218,28 220,29 223,31 225,31 231,34 235,43 233,47 231,49 231,51 233,52 240,49 250,45 250,43 248,41 260,39 261,37 267,31 282,28 284,26 285,19 288,15 293,14 295,15 298,21 301,23 303,25 299,28 295,30 292,33 290,34 289,37 289,38 290,39 289,41 292,42 295,42 295,43 292,44 288,46 284,47 278,50 277,51 278,54 275,60 272,59 275,61 275,65 273,70 272,68 269,63 271,71 274,72 277,77 273,82 270,83 267,87 262,89 260,92 254,98 251,105 252,109 258,115 263,123 264,129 262,131 258,131 253,128 251,124 247,121 245,118 246,115 243,112 237,110 235,111 231,112 224,109 217,110 212,110 207,111 205,113 208,117 204,116 201,117 196,116 190,115 181,115 175,116 171,119 164,121 160,125 159,132 161,133 154,132 148,128 147,125 142,119 140,117 136,114 131,113 127,117 123,116 118,113 116,108 109,102 99,101 99,104 83,102 63,93 50,91 50,88 45,83 42,82 35,79 36,75 32,68 32,67 30,64 31,61 32,60 30,58 27,54 28,50 27,47 29,43 31,35 39,23 40,19 40,11Z";
const greatLakes = "M186,31 194,27 201,23 200,28 205,26 218,28 209,30 204,29 195,31Z M206,33 211,35 215,33 217,35 215,40 215,52 212,54 209,52 208,47 207,41Z M222,33 226,35 228,41 226,43 231,41 233,45 234,38 234,35 229,31Z";
const graticule = "M-86,137 -67,107 -46,71 -25,34 -3,-2 17,-37 M-23,154 -9,123 23,47 39,10 55,-26 M42,167 51,134 61,96 83,18 93,-19 M108,174 112,141 117,102 122,62 127,23 132,-15 M174,176 174,143 173,103 173,64 172,24 172,-14 M241,173 236,140 230,101 223,61 217,22 211,-16 M307,165 297,132 285,94 274,55 262,17 250,-20 M371,151 357,120 340,83 322,45 305,8 289,-28 M433,133 414,103 392,67 369,31 325,-39 M-153,96 -78,124 -5,144 71,156 148,162 226,160 303,151 377,135 449,112 M-125,63 -57,89 10,107 79,118 150,123 221,121 291,113 359,98 425,78 M-97,29 -35,53 25,69 88,79 152,83 216,82 279,75 341,61 400,43 M-69,-5 -14,16 40,31 96,40 153,44 211,43 268,36 323,24 375,7 M-42,-38 7,-19 55,-7 105,1 155,5 206,4 256,-2 305,-12 351,-27";

function lanePath(from: { x: number; y: number }, to: { x: number; y: number }) {
  const x = (from.x + to.x) / 2;
  const y = Math.min(from.y, to.y) - 10;
  return `M${from.x},${from.y} Q${x},${y} ${to.x},${to.y}`;
}

function RouteMap() {
  return <section className="nl-panel nl-network" aria-label="Route network">
    <div className="nl-panel-head"><h3>Route network</h3><span className="nl-atlas-key">{hubs.length} hubs <span aria-hidden="true">/</span> {lanes.length} lanes</span></div>
    <div className="nl-map-surface" data-tour-target="lane">
      <svg viewBox="0 0 330 140" role="img" aria-label="Seven US freight hubs. Flight NL-2048 travels from Seattle to Denver.">
        <path d={landOutline} className="nl-map-land" />
        <path d={greatLakes} className="nl-map-water" />
        <path d={graticule} className="nl-graticule" />
        {lanes.map(([a, b]) => {
          const from = hubs[a], to = hubs[b];
          const isFlight = from.id === "SEA" && to.id === "DEN";
          const path = lanePath(from, to);
          return <g key={from.id + "-" + to.id}>
            <path d={path} className="nl-map-lane" data-flight-path={isFlight ? "" : undefined}
              fill="none" strokeDasharray={a === 1 ? "3 2.4" : undefined} />
            {isFlight && <g className="nl-thread">
              <path className="nl-thread-bed" d={path} />
              <path className="nl-thread-ahead" d={path} pathLength="1" />
              <path className="nl-thread-run" d={path} pathLength="1" />
            </g>}
          </g>;
        })}
        {hubs.map(({ id, x, y, dx, dy }) =>
          <g key={id} className="nl-map-hub" data-flight-destination={id === "DEN" || undefined}>
            <circle className="nl-hub-halo" cx={x} cy={y} r="6.1"/>
            <circle className="nl-hub-dot" cx={x} cy={y} r="2.9"/>
            {id === "DEN" && <>
              <circle className="nl-arrival-dot" cx={x} cy={y} r="3.9"/>
              <circle className="nl-arrival-ring" cx={x} cy={y} r="8"/>
            </>}
            <text x={x + dx} y={y + dy} textAnchor={dx > 3 ? "start" : dx < -3 ? "end" : "middle"}>{id}</text>
          </g>)}
        <g className="nl-flight-plane" data-flight-plane="" transform="translate(50 14)"
          aria-hidden="true" pointerEvents="none">
          <path className="nl-plane-body" d="M11 0 Q9.8-1.45 6.4-1.55 L2.6-1.65 -3.1-9.3 -5.2-9.3 -2.7-1.7 -7.2-1.05 -9.5-3.8 -11-3.8 -9.6 0 -11 3.8 -9.5 3.8 -7.2 1.05 -2.7 1.7 -5.2 9.3 -3.1 9.3 2.6 1.65 6.4 1.55 Q9.8 1.45 11 0Z"/>
          <path className="nl-plane-mark" d="M-4.4-.7 3.7-.65 4.8 0 3.7.65-4.4.7ZM-4.75-8.55-3.55-8.55-2.26-6.8-3.98-6.8ZM-4.75 8.55-3.55 8.55-2.26 6.8-3.98 6.8Z"/>
        </g>
      </svg>
    </div>
    <div className="nl-flight-strip">
      <div className="nl-itinerary"><div><b>SEA</b><span>Seattle</span></div>
        <svg viewBox="0 0 52 12" width="48" height="12" aria-hidden="true"><path d="M1 6h48m-5-4 5 4-5 4" fill="none" stroke="currentColor" strokeWidth="1.4" /></svg>
        <div><b>DEN</b><span>Denver</span></div></div>
      <div className="nl-consignment"><strong>NL-2048</strong><span className="nl-flight-status">
        <span className="nl-status nl-status-in-transit"><i/>In transit</span><span className="nl-status nl-status-delivered"><i/>Delivered</span>
      </span></div>
    </div>
  </section>;
}

const metrics = [
  { label: "Total shipments", value: "3,842", note: "+18.6%", icon: "package" },
  { label: "In transit", value: "184", note: "Across 6 lanes", icon: "route" },
  { label: "On-time delivery", value: "97.4%", note: "Target 95%", icon: "clock" },
] as const;

function Stats() {
  return <div className="nl-stats">{metrics.map((stat, i) =>
    <section key={stat.label} className="nl-stat">
      <div className="nl-stat-label"><Raised zone="overview" order={i + 1}><Icon name={stat.icon} size={13}/>{stat.label}</Raised></div>
      <div className="nl-stat-bottom">
        <strong><Raised zone="overview" order={i + 2} target={i === 0 ? "shipments" : undefined}>{stat.value}</Raised></strong>
        <span className={i === 0 ? "nl-gain" : ""}>{i === 0 && <Icon name="trend" size={12}/>} {stat.note}</span>
      </div>
    </section>
  )}</div>;
}

function Activity() {
  return <section className="nl-panel nl-activity" aria-label="Shipment activity">
    <div className="nl-panel-head"><h3><Raised zone="activity">Shipment activity</Raised></h3></div>
    <table className="nl-table"><thead><tr><th>Shipment</th><th>Lane</th><th>Carrier</th><th>Status</th><th>ETA / arrival</th></tr></thead>
      <tbody>{shipments.map((item, i) => <tr key={item.id} data-tracked={item.id === "NL-2048" || undefined}><td><Raised zone="activity" order={i + 1} target={item.id === "NL-2048" ? "activity" : undefined}>{item.id}</Raised></td>
        <td><div className="nl-lane-cell"><Raised zone="activity" order={i + 2}>{item.origin} <span className="nl-route-arrow">→</span> {item.destination}</Raised>
          <span className="nl-lane-meter" data-status={item.status.toLowerCase().replace(" ", "-")}
            style={{ "--p": item.id === "NL-2048" ? "var(--flight-progress, 1)" : item.progress } as CSSProperties}
            aria-hidden="true"><i/></span></div></td><td>{item.carrier}</td><td>
            {item.id === "NL-2048" ? <span className="nl-flight-status">
              <span className="nl-status nl-status-in-transit"><i/>In transit</span>
              <span className="nl-status nl-status-delivered"><i/>{item.status}</span>
            </span> : <span className={"nl-status nl-status-" + item.status.toLowerCase().replace(" ", "-")}><i/>{item.status}</span>}
          </td><td className="nl-mono">{item.eta}</td></tr>)}</tbody>
    </table>
  </section>;
}

function DashboardSurface() {
  const overviewId = useId();
  return <div className="nl-board" aria-label="Northline freight dashboard">
    <NorthlineSidebar overviewId={overviewId}/>
    <div className="nl-main"><header className="nl-topline"><div className="nl-workspace"><strong>Northline</strong><span>Freight operations</span></div><div className="nl-top-status"><i/>System online</div></header>
      <div className="nl-content">
        <div className="nl-title-row"><div><h1 id={overviewId} tabIndex={-1}><Raised zone="overview" target="overview">Dispatch overview</Raised></h1><p>North American network</p></div><time className="nl-date" dateTime="2026-12-07"><Icon name="calendar" size={15}/> Dec 7, 2026</time></div>
        <Stats/>
        <div className="nl-charts"><VolumeChart/><RouteMap/></div>
        <Activity/>
      </div>
    </div>
  </div>;
}

const TOUR_MS = 15_000
const seconds = TOUR_MS / 1000
const takeoff = 7.55
const arrival = takeoff + 2.75
const arrivalPingDuration = .85
const departureFromMap = arrival + arrivalPingDuration + .25
type Point = { x: number; y: number }
type Pose = Point & { zoom: number; pitch: number; yaw: number; roll: number; frameX: number; frameY: number }
type Key = Pose & { t: number }
type Lift = { ink: HTMLElement; shadow: HTMLElement; start: number; end: number; rise: number | null; height: number; landed: boolean }
type Flight = { path: SVGPathElement; plane: SVGGElement; length: number; distance: number }
type Camera = {
  width: number
  height: number
  keys: Key[]
  lifts: Lift[]
  flight: Flight | null
  dirty: boolean
  mutation: MutationObserver
  resize: ResizeObserver
}

const cameras = new WeakMap<HTMLElement, Camera>()
const zones: Zone[] = ['nav', 'overview', 'chart', 'activity']
const fallback: Record<Zone, Point> = {
  nav: { x: 100, y: 198 },
  overview: { x: 392, y: 115 },
  chart: { x: 708, y: 325 },
  activity: { x: 511, y: 547 },
}

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value))
}

function smooth(u: number) {
  return u * u * (3 - 2 * u)
}

function clearThread(stage: HTMLElement): void {
  stage.removeAttribute('data-in-flight')
  for (const name of ['--handoff', '--thread', '--rows', '--flight-visible', '--flight-progress', '--flight-arrived', '--flight-pulse']) {
    stage.style.removeProperty(name)
  }
}

function getFlight(sheet: HTMLElement): Flight | null {
  const path = sheet.querySelector<SVGPathElement>('[data-flight-path]')
  const plane = sheet.querySelector<SVGGElement>('[data-flight-plane]')
  if (!path || !plane) return null
  const length = path.getTotalLength()
  return length > 0 ? { path, plane, length, distance: -1 } : null
}

// offsetParent coordinates stay on the board even while the board is tilted.
// BoundingClientRect would feed the previous projected camera position back into the path.
function targetCenter(sheet: HTMLElement, zone: Zone | 'shipments'): Point | null {
  const node = sheet.querySelector<HTMLElement>(`[data-tour-target="${zone}"]`)
  return node && node.offsetWidth && node.offsetHeight ? boardPoint(sheet, node, node.offsetWidth / 2, node.offsetHeight / 2) : null
}

function landmark(sheet: HTMLElement, zone: Zone): Point {
  return targetCenter(sheet, zone) ?? fallback[zone]
}

// Use intrinsic viewport coordinates: screen CTMs already include the tilted camera.
function routeEndpoints(sheet: HTMLElement, flight: Flight | null): [Point, Point] {
  const node = sheet.querySelector<HTMLElement>('[data-tour-target="lane"]')
  const svg = flight?.path.ownerSVGElement
  if (!flight || !svg || !node) return [{ x: 820, y: 304 }, { x: 888, y: 351 }]
  const box = svg.viewBox.baseVal
  const w = node.clientWidth, h = node.clientHeight
  const scale = Math.min(w / box.width, h / box.height)
  const left = node.clientLeft + (w - box.width * scale) / 2
  const top = node.clientTop + (h - box.height * scale) / 2
  const at = (distance: number) => {
    const p = flight.path.getPointAtLength(distance)
    return boardPoint(sheet, node, left + (p.x - box.x) * scale, top + (p.y - box.y) * scale) ?? fallback.chart
  }
  return [at(0), at(flight.length)]
}

function boardPoint(sheet: HTMLElement, node: HTMLElement, x: number, y: number): Point | null {
  let parent: HTMLElement | null = node
  while (parent && parent !== sheet) {
    x += parent.offsetLeft
    y += parent.offsetTop
    parent = parent.offsetParent as HTMLElement | null
    if (parent && parent !== sheet) {
      x += parent.clientLeft
      y += parent.clientTop
    }
  }
  return parent === sheet ? { x, y } : null
}

function fittedScale(width: number, height: number, boardWidth: number, boardHeight: number) {
  const gutter = clamp(Math.min(width, height) * 0.032, 10, 30)
  const fit = Math.min((width - gutter * 2) / boardWidth, (height - gutter * 2) / boardHeight)
  if (Math.abs(1 - fit) < 0.07 && width >= boardWidth + 16 && height >= boardHeight + 16) return 1
  return Math.max(0.01, fit)
}

function makePath(stage: HTMLElement, sheet: HTMLElement, flight: Flight | null): Key[] {
  const width = stage.clientWidth
  const height = stage.clientHeight
  const boardWidth = sheet.offsetWidth || 1120
  const boardHeight = sheet.offsetHeight || 700
  const fit = fittedScale(width, height, boardWidth, boardHeight)
  const lens = clamp(Math.min(width / 960, height / 480) ** 0.3, 0.69, 1.12)
  const navOffset = 0.18 * clamp((740 - width) / 350, 0, 1)
  const nav = landmark(sheet, 'nav')
  const overview = landmark(sheet, 'overview')
  const shipments = targetCenter(sheet, 'shipments')
  const chart = landmark(sheet, 'chart')
  const activity = landmark(sheet, 'activity')
  const [origin, destination] = routeEndpoints(sheet, flight)
  const laneFocus = (weight: number) => ({
    x: origin.x + (destination.x - origin.x) * weight,
    y: origin.y + (destination.y - origin.y) * weight,
  })
  // Allow space for city labels and the aircraft at either end, even on a phone.
  const mapZoom = Math.min(3.85, (width - 28) / (lens * (1.35 * Math.abs(destination.x - origin.x) + 62)),
    (height - 30) / (lens * (Math.abs(destination.y - origin.y) + 72)))
  const center = { x: boardWidth / 2, y: boardHeight / 2 }
  function shot(t: number, p: Point, dx: number, dy: number, zoom: number,
    pitch: number, yaw: number, roll: number, frameX: number, frameY: number): Key {
    return { t, x: p.x + dx, y: p.y + dy, zoom: zoom * lens, pitch, yaw, roll, frameX, frameY }
  }
  const overviewShots = shipments ? [
    // Arrive before the digits lift. Frame the upper and lower ends of their travel together.
    shot(3.05, shipments, -12, -17, 2.53, 40, 11, -3.4, -0.04, 0.07),
    shot(3.61, shipments,   0, -19, 2.83, 39, 14, -2.7, -0.02, 0.07),
    shot(4.43, shipments,   5, -15, 2.71, 37, 12, -2.4, -0.01, 0.06),
  ] : [
    shot(3.456, overview, -37, 42, 2.26, 46, -6, -4.1, -0.09, 0.065),
    shot(4.219, overview,  20, 47, 2.17, 43, -7, -3.1, -0.07, 0.045),
  ]
  return [
    shot(0,     nav,      20,  34, 3.04, 48,   8, -6.5, -0.17 + navOffset, -0.025),
    shot(1.092, nav,      26,  43, 2.94, 47,   7, -5.8, -0.17 + navOffset, -0.023),
    shot(2.109, nav,      41,  55, 2.72, 45,   3, -5.3, -0.15 + navOffset, -0.012),
    ...overviewShots,
    shot(5.215, chart,   -80,   4, 2.09, 43,   1, -2.1,  0.01,  0.01),
    // The glint reaches the latest count, then the lens slides right onto the lane it belongs to.
    shot(6.127, chart,   160,  10, 2.20, 41,   8,  0.6,  0.03,  0.01),
    shot(7.25, laneFocus(.41), 0, 0, mapZoom * .96, 23,  4,  0.9, 0, .01),
    shot(takeoff, laneFocus(.43), 0, 0, mapZoom, 21,  4,  0.8, 0, .01),
    shot((takeoff + arrival) / 2, laneFocus(.48), 0, 0, mapZoom, 19,  3,  0.4, 0, 0),
    shot(arrival, laneFocus(.60), 0, 0, mapZoom, 18,  2,  0.2, 0, 0),
    shot(departureFromMap, laneFocus(.62), 0, 0, mapZoom, 18,  2,  0.2, 0, 0),
    // Follow the same consignment down into its table row.
    shot(13.04, activity,  52, -10, 2.36, 43,   7,  2.2, -0.03,  0.06),
    shot(13.65, activity,  43,  18, 2.21, 37,   5,  1.8, -0.04,  0.04),
    // A moving photograph has an actual exit. Let the last row land before opening the lens.
    { t: 14.40, x: center.x + (activity.x - center.x) * 0.26,
      y: center.y + (activity.y - center.y) * 0.32, zoom: fit + (1.5 * lens - fit) * 0.32,
      pitch: 12, yaw: 2, roll: 0.5, frameX: 0, frameY: 0.012 },
    { t: seconds, ...center, zoom: fit, pitch: 0, yaw: 0, roll: 0, frameX: 0, frameY: 0 },
  ]
}

// A monotone Hermite spline retains camera velocity between marks, without drifting
// beyond a landmark when the dolly changes direction.
function slope(keys: Key[], i: number, field: keyof Pose): number {
  if (i === 0 || i === keys.length - 1) return 0
  const before = (keys[i][field] - keys[i - 1][field]) / (keys[i].t - keys[i - 1].t)
  const after = (keys[i + 1][field] - keys[i][field]) / (keys[i + 1].t - keys[i].t)
  return before * after <= 0 ? 0 : 2 * before * after / (before + after)
}

function poseAt(keys: Key[], t: number): Pose {
  if (t >= seconds) return keys[keys.length - 1]
  let i = 0
  while (i + 2 < keys.length && keys[i + 1].t < t) i++
  const left = keys[i], right = keys[i + 1]
  const span = right.t - left.t
  const u = (t - left.t) / span
  const u2 = u * u, u3 = u2 * u
  function sample(field: keyof Pose) {
    return (2 * u3 - 3 * u2 + 1) * left[field] + (u3 - 2 * u2 + u) * span * slope(keys, i, field)
      + (-2 * u3 + 3 * u2) * right[field] + (u3 - u2) * span * slope(keys, i + 1, field)
  }
  return { x: sample('x'), y: sample('y'), zoom: sample('zoom'), pitch: sample('pitch'),
    yaw: sample('yaw'), roll: sample('roll'), frameX: sample('frameX'), frameY: sample('frameY') }
}

const landings: Record<Zone, { first: number; spread: number; duration: number; height: number }> = {
  nav:      { first: -0.127, spread: 1.240, duration: 1.314, height: 17 },
  overview: { first:  2.396, spread: 0.848, duration: 1.230, height: 32 },
  chart:    { first:  4.494, spread: 0.954, duration: 1.113, height: 27 },
  activity: { first: 12.260, spread: 0.690, duration: 1.050, height: 24 },
}

function collectLifts(sheet: HTMLElement): Lift[] {
  const lifts: Lift[] = []
  const shipments = sheet.querySelector<HTMLElement>('[data-tour-target="shipments"]')
  const shipmentLabel = shipments?.closest('.nl-stat')?.querySelector('.nl-stat-label [data-lift]')
  for (const zone of zones) {
    const nodes = sheet.querySelectorAll<HTMLElement>(`[data-lift="${zone}"]`)
    const settings = landings[zone]
    nodes.forEach((node, index) => {
      const ink = node.querySelector<HTMLElement>('[data-ink]')
      const shadow = node.querySelector<HTMLElement>('[data-shadow]')
      if (!ink || !shadow) return
      if (node === shipments || node === shipmentLabel) {
        // The caption travels with the digits, keeping their silhouettes distinct at peak elevation.
        lifts.push({ ink, shadow, rise: 3.09, start: 3.77, end: 4.43,
          height: node === shipments ? 38 : 30, landed: false })
        return
      }
      const order = index / Math.max(1, nodes.length - 1)
      const start = settings.first + order * settings.spread
      // Keep the dark active label above its copper navigation button at grazing angles.
      const height = zone === 'nav' && node.closest('[aria-current="page"]')
        ? settings.height * 0.4 : settings.height * (0.9 + (index % 3) * 0.055)
      lifts.push({ ink, shadow, start, end: start + settings.duration, rise: zone === 'nav' ? null : start - 0.763,
        height, landed: false })
    })
  }
  return lifts
}

function cameraFor(stage: HTMLElement, sheet: HTMLElement): Camera {
  let camera = cameras.get(sheet)
  if (!camera) {
    const invalidate = () => {
      const existing = cameras.get(sheet)
      if (existing) existing.dirty = true
    }
    camera = { width: -1, height: -1, keys: [], lifts: [], flight: null, dirty: true,
      mutation: new MutationObserver(invalidate), resize: new ResizeObserver(invalidate) }
    cameras.set(sheet, camera)
    camera.mutation.observe(sheet, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['d', 'viewBox'] })
    camera.resize.observe(sheet)
    // Local variable fonts can finish loading after the first layout.
    if (document.fonts.status === 'loading') void document.fonts.ready.then(invalidate)
  }
  const width = stage.clientWidth, height = stage.clientHeight
  if (camera.dirty || camera.width !== width || camera.height !== height) {
    camera.flight = getFlight(sheet)
    camera.keys = makePath(stage, sheet, camera.flight)
    camera.lifts = collectLifts(sheet)
    camera.width = width
    camera.height = height
    camera.dirty = false
    stage.style.perspective = `${Math.max(1000, width * 1.44, height * 1.42)}px`
  }
  return camera
}

function setAltitude(lift: Lift, t: number) {
  if (t >= lift.end || (lift.rise !== null && t <= lift.rise)) {
    if (!lift.landed) {
      lift.ink.style.removeProperty('transform')
      lift.shadow.style.opacity = '0'
      lift.shadow.style.removeProperty('transform')
      lift.shadow.style.removeProperty('filter')
      lift.landed = true
    }
    return
  }
  lift.landed = false
  const u = clamp((t - lift.start) / (lift.end - lift.start), 0, 1)
  // Slow departure from suspension, acceleration through the middle, brief soft contact.
  const u2 = u * u
  const rising = lift.rise === null ? 1 : clamp((t - lift.rise) / (lift.start - lift.rise - 0.117), 0, 1)
  const airborne = rising * rising * (3 - 2 * rising) * (1 - u2 * u2 * (5 - 4 * u))
  const z = airborne * lift.height
  lift.ink.style.transform = `translateZ(${z.toFixed(2)}px)`
  lift.shadow.style.transform = `translate3d(${(z * 0.13).toFixed(2)}px,${(z * 0.21).toFixed(2)}px,0.04px)`
  lift.shadow.style.filter = `blur(${(0.35 + z * 0.071).toFixed(2)}px)`
  lift.shadow.style.opacity = String((Math.min(z / 9, 1) * (0.38 - airborne * 0.105)).toFixed(3))
}

function paintFlight(stage: HTMLElement, flight: Flight, t: number) {
  const progress = smooth(clamp((t - takeoff) / (arrival - takeoff), 0, 1))
  const entry = smooth(clamp((t - 7.12) / 0.3, 0, 1))
  const landed = t >= arrival
  stage.style.setProperty('--flight-visible', landed ? '0' : entry.toFixed(4))
  stage.style.setProperty('--flight-progress', progress.toFixed(5))
  stage.style.setProperty('--flight-arrived', landed ? '1' : '0')
  stage.toggleAttribute('data-in-flight', !landed)
  stage.style.setProperty('--flight-pulse', clamp((t - arrival) / arrivalPingDuration, 0, 1).toFixed(4))
  const d = progress * flight.length
  if (d === flight.distance) return
  flight.distance = d
  const p = flight.path.getPointAtLength(d)
  const before = flight.path.getPointAtLength(Math.max(0, d - .5))
  const after = flight.path.getPointAtLength(Math.min(flight.length, d + .5))
  const angle = Math.atan2(after.y - before.y, after.x - before.x) * 180 / Math.PI
  // Scale around the aircraft's local origin so the descent stays on the route.
  const scale = 1 - .78 * progress ** 1.5
  flight.plane.setAttribute('transform', `translate(${p.x.toFixed(3)} ${p.y.toFixed(3)}) rotate(${angle.toFixed(2)}) scale(${scale.toFixed(4)})`)
}

function paintTour(stage: HTMLElement, sheet: HTMLElement, progress: number): void {
  const t = clamp(progress, 0, 1) * seconds
  const camera = cameraFor(stage, sheet)
  const p = poseAt(camera.keys, t)
  if (t < seconds) {
    stage.style.setProperty('--focus-x', ((0.5 + p.frameX) * 100).toFixed(2) + '%')
    stage.style.setProperty('--focus-y', ((0.5 + p.frameY) * 100).toFixed(2) + '%')
  }
  // A short glint follows the plotted series only as the lens crosses the chart.
  const pass = clamp((t - 4.452) / 1.749, 0, 1)
  const travel = smooth(pass)
  stage.style.setProperty('--trace-offset', String(0.14 - travel * 1.14))
  stage.style.setProperty('--trace-opacity', String(Math.min(1, pass * 9, (1 - pass) * 7)))
  // Handoff: the latest count flares, the tracked lane draws out to its pin, then each row's meter fills.
  const flare = clamp(1 - Math.abs(t - 6.275) / .371, 0, 1)
  stage.style.setProperty('--handoff', flare.toFixed(3))
  stage.style.setProperty('--thread', smooth(clamp((t - 6.23) / 1.06, 0, 1)).toFixed(4))
  stage.style.setProperty('--rows', smooth(clamp((t - 12.2) / 1.38, 0, 1)).toFixed(4))
  if (camera.flight) paintFlight(stage, camera.flight, t)
  sheet.style.transform = `translate3d(${(p.frameX * camera.width).toFixed(2)}px,${(p.frameY * camera.height).toFixed(2)}px,0) scale3d(${p.zoom},${p.zoom},${p.zoom}) rotateZ(${p.roll}deg) rotateX(${p.pitch}deg) rotateY(${p.yaw}deg) translate3d(${-p.x}px,${-p.y}px,0)`
  for (const lift of camera.lifts) setAltitude(lift, t)
}

function clearTour(sheet: HTMLElement): void {
  const camera = cameras.get(sheet)
  if (camera) {
    camera.mutation.disconnect()
    camera.resize.disconnect()
    for (const lift of camera.lifts) setAltitude(lift, seconds)
    camera.flight?.plane.removeAttribute('transform')
    cameras.delete(sheet)
  }
  sheet.style.removeProperty('transform')
}

const playbackKey = 'northline:dispatch-overview:elapsed-ms'
let rememberedElapsed = 0

// Storage follows this tab through reloads. Memory also covers remounts in restricted embeds.
function readOverviewElapsed() {
  try {
    const saved = Number(window.sessionStorage.getItem(playbackKey))
    if (Number.isFinite(saved)) rememberedElapsed = Math.max(rememberedElapsed, Math.min(saved, TOUR_MS))
  } catch { /* Some iframe hosts block session storage. */ }
  return rememberedElapsed
}

function saveOverviewElapsed(elapsed: number) {
  if (elapsed <= readOverviewElapsed()) return
  rememberedElapsed = elapsed
  try {
    window.sessionStorage.setItem(playbackKey, String(elapsed))
  } catch { /* Keep the in-memory checkpoint for this document. */ }
}

export type NorthlineDashboardTourProps = {
  className?: string
  style?: CSSProperties
  children?: ReactNode
  label?: string
  /** Play the entrance once even if the browser requests reduced motion. */
  motion?: 'system' | 'always'
  /** Retained for callers of the previous player. */
  chapterLabels?: readonly [string, string, string, string, string] | readonly [string, string, string, string, string, string]
}

export default function NorthlineDashboardTour({ children, className, style, label = 'Northline dispatch dashboard', motion = 'system' }: NorthlineDashboardTourProps = {}) {
  const stage = useRef<HTMLDivElement>(null)
  const sheet = useRef<HTMLDivElement>(null)
  const [motionAllowed, setMotionAllowed] = useState(false)
  const [exploring, setExploring] = useState(false)
  const [finished, setFinished] = useState(false)
  const [narrow, setNarrow] = useState(false)
  const [portrait, setPortrait] = useState(false)
  const builtInOverview = children == null
  const moving = (motion === 'always' || motionAllowed) && !exploring && !finished
  function explore() {
    if (builtInOverview) {
      if (moving) {
        saveOverviewElapsed(TOUR_MS)
        setFinished(true)
      }
      return
    }
    setExploring(true)
  }

  useLayoutEffect(() => {
    const view = stage.current
    if (!view) return
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const updateMotion = () => {
      setMotionAllowed(!preference.matches)
      if (motion === 'system' && preference.matches) setFinished(true)
    }
    const updateSize = () => {
      setNarrow(view.clientWidth <= 740)
      setPortrait(view.clientWidth <= 600 && view.clientHeight > view.clientWidth)
      view.style.setProperty('--portrait-width', view.clientWidth + 'px')
    }
    updateMotion()
    updateSize()
    const size = new ResizeObserver(updateSize)
    size.observe(view)
    preference.addEventListener('change', updateMotion)
    return () => {
      size.disconnect()
      preference.removeEventListener('change', updateMotion)
    }
  }, [motion])

  const compact = !moving && narrow && (exploring || (motion === 'system' && !motionAllowed))
  useLayoutEffect(() => {
    const view = stage.current, board = sheet.current
    if (!view || !board) return
    if (!moving) {
      view.dataset.progress = '1'
      if (compact) return
      const fit = () => view.style.setProperty('--rest-fit', String(
        fittedScale(view.clientWidth, view.clientHeight, board.offsetWidth, board.offsetHeight)
      ))
      fit()
      const size = new ResizeObserver(fit)
      size.observe(view)
      size.observe(board)
      return () => size.disconnect()
    }

    let elapsed = builtInOverview ? readOverviewElapsed() : 0
    if (elapsed >= TOUR_MS) {
      setFinished(true)
      return
    }
    let previous: number | undefined
    let frame = 0
    let inView = true
    const checkpoint = () => {
      if (builtInOverview) saveOverviewElapsed(elapsed)
    }
    const paint = () => {
      const progress = Math.min(elapsed / TOUR_MS, 1)
      paintTour(view, board, progress)
      view.dataset.progress = progress.toFixed(4)
      view.style.setProperty('--lens', String(Math.min(1, (1 - progress) / .17)))
    }
    const tick = (now: number) => {
      if (previous !== undefined) elapsed = Math.min(TOUR_MS, elapsed + now - previous)
      previous = now
      paint()
      if (elapsed === TOUR_MS) {
        checkpoint()
        setFinished(true)
      } else {
        frame = requestAnimationFrame(tick)
      }
    }
    const sync = () => {
      cancelAnimationFrame(frame)
      previous = undefined
      if (inView && !document.hidden) {
        if (builtInOverview) elapsed = Math.max(elapsed, readOverviewElapsed())
        frame = requestAnimationFrame(tick)
      } else {
        checkpoint()
      }
    }
    const visibility = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting
      sync()
    })
    paint()
    sync()
    visibility.observe(view)
    document.addEventListener('visibilitychange', sync)
    window.addEventListener('pagehide', checkpoint)
    return () => {
      cancelAnimationFrame(frame)
      checkpoint()
      visibility.disconnect()
      document.removeEventListener('visibilitychange', sync)
      window.removeEventListener('pagehide', checkpoint)
      clearTour(board)
      clearThread(view)
      view.style.removeProperty('perspective')
      view.style.removeProperty('--lens')
    }
  }, [moving, compact, builtInOverview])

  return <section aria-label={label} data-northline-tour="" className={className ? "tour-player " + className : "tour-player"} style={style}>
    <style>{northlineStyles}</style>
    <div className="tour-stage" ref={stage} data-layout={moving ? 'board' : compact ? 'compact' : 'overview'}
      data-compact-surface={compact || (children == null && portrait) || undefined}
      onClick={event => {
        if (event.target instanceof Element && event.target.closest('button, a, input, select, textarea, [role="button"]')) explore()
      }}
      onFocusCapture={event => { if (event.target.matches(':focus-visible')) explore() }}
      onKeyDown={event => { if (event.key === 'Escape') explore() }}>
      <div className="tour-sheet" ref={sheet}>{children ?? <DashboardSurface />}</div>
      <div className="tour-lens" aria-hidden="true" />
    </div>
  </section>
}

export { NorthlineDashboardTour, NorthlineDashboardTour as DashboardTour }

const northlineStyles = `:where([data-northline-tour]) .nl-sidebar-slot {
  position: relative;
  z-index: 3;
  min-width: 0;
  color-scheme: dark;
  --color-card: #1a1a1a;
  --color-card-foreground: #fff;
  --color-border: #757575;
  --color-ring: #fff;
  --color-glass-highlight: #fff;
  --color-glass-shadow: #131313;
}
:where([data-northline-tour]) .nl-sidebar-dock {
  position: absolute;
  inset: 8px auto 8px 7px;
  width: 68px;
}
:where([data-northline-tour]) .nl-sidebar-slot[data-open="true"] .nl-sidebar-dock { width: 226px; }
:where([data-northline-tour]) .nl-sidebar-dock .gn-scope,
:where([data-northline-tour]) .nl-sidebar-dock .gn-sidebar {
  height: 100%;
  width: 100%;
}
:where([data-northline-tour]) .nl-sidebar-dock .gn-sidebar {
  min-block-size: 0;
  max-block-size: none;
  padding-bottom: 72px;
  border-radius: 22px;
  background: #282828 url("data:image/webp;base64,UklGRopFAABXRUJQVlA4IH5FAABQbAKdASo4BNACPnk8mUokpqgrotW5AXAPCWltW4liLt//81EVCRyqQmbLA5zyPLfCKLfpuULvgJ+4dtOfsvCg7X9ML/rd7z4L/tewt5h/8fzr2pU6Z++GrgFc3nQF+Q//X0s/Kf97yt+OH/Pa+/7djfyn/74UE6H/t543fnnobv8O3RQ/mv//0+/ewNtAtgq51DPc+lWaSOMflO0dAYcRJn2hFY6EIx59oKBrDwi7/Zcx/vNDMpb2QgTBb/a+so13aY6FQ4JUjEttjR3TOFhLYYrqurXSewuJkgzw0WyOsPssU5Bs6ogTocwqohkdB1YqRk4l00EytAp8Sza/mWCwXAR6biT75qzOCh0CZjNZo61FcdPmlQeEGmYYxy4G2dMg/ucypXNXCd/unQfQX1xWhqQtcKkJkakzlplrvOVbGlBbV+3UXkRVFi3lQ6eOFLbxml3qy+zJzjpxg91BPkbYSjTMAmuJcf4zodi/fihCjoFXnKJ8FIawszCss5rsjdxdoaIzmK4Cwc+r+XbrgI8kx7oT7Sc3nwemEgi/xKOpAruV8GpMIjntWqhBf/lYUbRXkg0tCMqgGe1H2FaUp9NtP85a98YySclBCjkcXaqdui4WMzypil3MZVpB9snn/t9uT4mfxLNmPcj6Fx1mWgwiKkSnWJvTADBwZgFJk/l0L+stzG58b5q7PcqAttRdvEHEzmKYwnFZbT/vU0POrxUWXDWBd8SXK1upfJkSQad18PK96Gk71x4n8dObXRg/xeD+uRwegYy0c0Igf1LYt2B5KnVe5r5lHz/xI9BuqzHGrhYiQsO4IO7TJ4SNzFU2/CB3v9ZOyWCpIAf0EpBjWevQ3PZLybpkSI3BQieK9wjcf7GoyT8Nwk87bHc8Lo5/swL1BQm2HeY/jBZ/hoyzHzkiEYpFA1rNNljmYX58LhiWm704lHTHGyHH5syOQNCm3gpLfmPtpp3XHcjb4wZ6bHYIOrLDjCwmQBuXHEzjXYPL2HJFVVvnSmQ1RhiId5KIZLPEVGRNCN86/SZ6X4ErtMJZpdQ0DQsYDPgNmYi8aDqhXdZ8FEjQcQE5z4Gh/VpZqyj8mOqyBgazl8muB4B3HFfEkGKKMDbZ+hi/WuXd4o5u07UMEj2L6LssG7aA5rNAgluvYgPxt8Axx96+Hi9CMrPkIhgr34u0bzjQ2WX70J9BKK6m3qO8H/WXIEGuJRH+FmB+fhfQOHWD0/gaJm44VBWNqKBYZYGmbaqVvrdIjfdUqCDl9yMusy3H6Y9V8D181nZ8fJOMSOwY3TuwSbwnyx92efIEZIRjfACWzhFgOpsn8rwRPAZUCOpF5R5elGTP3FWmaPB2eED+wo3srRuywX2sHhv26MbFYzr6BhuGKCQb6uzobPbFn8EOzg5/IwSx5pJjI6wabtonU/C75DOIc0XqYMB/FUOEs4y/V6klLLZ17wtuRpDSVOj7gg1S08iICM29c8QNP6MmmijKsIch07xJHXAmMjG6y+R40PD/uqhGrpSJXFan/1rSvqb7DeT5J7TYc7bt1uQmkUvlpkBCZ1/Tjg4rE+8zzrMdHtH1Ek8EYOhtB810jpOty8W3Hi1R/XKRsk5TYZRSYpvxipMWvQ0Th6XxR1FiCt7ONpeN4oHnZLZdWPfROSFt9V4A0bzY8+mT2BE99qDiSU0Mo3bglfVVO3Zcn9ZXBisv3y3b18uPEoRcqFyXLviFYeert9rqKGIm9S1qE82yzAVo1H6h9u+gRdiI6GSqetoo0DVycmesRALCjsGXEOWBMCyNOUF41PR0an3QMWwBJmxoKK4ZWZQLwCGesPBhqFse4WGHSyoHYbIywmZo9ixdkgYUOcZWzzI4+T6fiWmfysxyzeGzSBLQbU3/INRQ3JoQu52u+2PHI9VDnMSP/1LdPwFMSBnqjEi/Gik+08i4GCBy4AWUfP/B6PRYErDkDv8Y29pmbPAJ92HtgPApgYN51gPXucAFZpwy2oD/TOFAVRjBH7uzd0qH+pzmTmsGr7IDTi/vAOOJLjYajiwEnzOWLVgfbXWQy2f4GGwd+D7vN1pccSW6P0TRJgXSk8jmnQCUilvPnq7U1525eAoufW15kEPMwmI71j7rsGYzcaJJOx8CPRljHC8jNGFIkLJmtqA9EfjGFV7v2L59HTR9BDh3zAA8aGvzrFU3dv85Xje2LhJX7TmBUE4HZDQdTso1SpTSCjhN04RKtU9vz+B/BS0f1xcaLV34AuBqJNBtejNw77boKCIZqKyfhRFu0MOmaMkXK+8f7Uz/aTBeKt6oOMVM9yQA+O7niDSowHk2VNWTy9BIBOToZLV2tJ2tqjg89vkWcE5nWvh1BoxOhqlUpsOKiZR1nR6f4fFqpRmGZHz0GzLOs7WkNEj3DgZ56OUISNYAnCVp37a/xa3CR5yt1PBh34iGyYgl17Ecqbx5ltvODQ5TCqtnqwBTUepwdOWTbDCoxC1g8seEJZoDx7UpgGBFN4XCgH2qRh/5od9Iia7YDPMMBb/plWvoMcMqlwvocCrAXIWnlEfjuo4trxUKuMyHs8Xow2fSPjrmjePLfrY8ebap9nXIp0K3p/NCcueKo6+ie7OkBY9p8U4oNlHBaJE+pgf9Afq4+DRK2ogoEVkQOFhjj/eKdrAWasm9e6HocMMhTdVWciCmrKyGL+OTQ7hexwD9+DKkQd547J3qMBp3fPmEgAEt7nUn3PhmxZy6zYuGhagDbqlkfXW6s/GlNOImxOO9BpRac5+jh1GEjKabyr2U3//0Y4KeGZ3xJGMEnowAQ9cm5Dru5auYzybbqFMPnrb/Rdnlon/DP54ekmUn+qI0bDluIPyXq64ddzdU0wt97DaqWvxhcSVtkdadw/IdZYycv+9cs0KI+TcYMF6MyVu7Oca0ixpTofF0w65u4d3XaedySSJTRi3ugwICQF46aURptN68aPjWMxzuQgj0vFX2ctgRRWYwN2elHYmp2Ji+fysS4PH6pxgu7Pc1rOcNlA4S5vSBoHvF75+RaItJtnDlTEJoCA1kL54O6wLF1yF1eNfS6ZVDrMgBTCTK1bxgkc8HMVb4ud4kBp+Cx3TRCp1E1iXqRDKmgXxg3uCwh6kiBlRC2SO9KkwbtTDio9UIiDrZU69/VvK51lv95Lo9ETwGAeMJbrINDWu3YcN7ytZ9uhyxEh9HLeNZPh8wYJ0whnxFe8X4PJ/ufIyC0MvkGtIJiwG471Fb5MJyj7Ycf6Ia0xkDeD9VklShIEv1C6je+sIcykmnzKr85eTbtmrQQTWDwmHZH6oQlFqD62WNEJoRd7d6I2p2MwDDy7U08ozu+VEWVPtDo6cjmem9b3nffnJDGgoCdo58AsbNlMY9BHFrISSY1qAZrt9aVjBSxiLk6+RjW+DMsfiWywZXsYxiBjGfDgefUyzvpJUh2AMLh6fwPaa+vtCnIM9aaiOVvXdSFvEm0CIuB4MJqa1hj6FKPwdViDcgx9qC/hSAGa7vckCFjzvy5AIt7bI6pZZzY8CWg+el/ek2bL6Y0kyRiTgxhakcizxUPhxdzzF2IpGssxtVzwFYqkMXtKLwtpQ7tLwMmeT0UtDWMIG/v9j6kPzvVeDay1LxxPqg3D+0QliRkq8hgCjOOBxYMiMhuLfJgoF3xmvyi9xmWzGvd4vEC/+oa/uLOwydI13CZh1ogjr/tIxc+xNtuO5Ug3YFcZoBCcsWoTE72Z5HFrxOgVoEWrUVE0PBtsHgaBXp9BRWpsYTcXnsH7wSJWmAhhO6mVIQ5sP9P2RlwDGdIGb13ckNGfmoO8xZcUBEDRrnoRp0OFIW6n4/EGpbc8tsN0Ja2djgVuOb7WRgemrsEffhAU5CTgPWlR+u/Kp1wJ4Ci0Eg6Li61TeeKmy2CPmmwYK89K/X1e4a6lM9YcEN7xJhlufCIyK9tPCDDOM1zXhm/EhFNNk86EeDhQMXTb/EAmpIEGMTCdOokayvGKRknjRTDnQOaGWGJrB+zZUNki0UhSgKexlH/jUKJSKX7BncmUABDhjBnMIYJubrbRz0KPHjbPH5M0tToDH8kQFoLwjYg/16iNoE/46oRqU5OWIaj/f4UPO5TByyYN35OZGhK16/5n2ZDwDSB/JukxEaCPgw02ghZRRPk73Mz1O8bDyjAG70SlJ9VApF8VxmYbF0kQcP4FP146borSqRiRI3sac6hQxe8BKzPJAFvmTJ3GXEU0tIRMSL5Fk6kZkbQJXTrbD6JEUE0lJ3p67OXTIrk789z28gS0MsAfn4OZfbY/0x9jXpwA2kn7LynC1r7NKq+pEEijCwZm6Ze4DgF4s64nR6d95gE+DEEeqBAA6zFgOPdzLTPxZk1w+Pw8xEVXNQ2sj1dn+hgtY2c+FsDn+MLT55JjApcm8dQ9ZH/+a6wR8fE9vZrYkrvkoC4w3AQ5yH22HfpQoa3QosuaEBgG2rtIZ7Gw3/ANJPiDnUi8nXrsd7CDW9UqwZXp71E5g+1k/uKs1tH+8tW0R4M9q/csIiE4IX+YHidRrgM4UvkAdTBZLLzPaP2ByAoE45focyNs0RfPCzA2PaobdByB8GjghWbHlFkkQpEW+OOB/EmG7KmCfklHig0KjPXQgDrTOmaB0HARAHgIRNlgwHqXUa6WhNVI6sMI2bQAa5/4VBnJiEXhyj2ZP8m5bCNRuGYsEH40aM+GAW1Mv6wtVdFt1IS85qvvR1Osy0AsYeX/c4xYGZbw/8lPz4c/Y3yZP3faNsFghaAVUFqvTIRYK6EuvBDSIqGdAryMyEwUbVOxnUT2qvDWLM4Lzg198G3gccuPvjwOREa7THkNIO2OOyjS/1cl/UEiXDAHPBoJbDlJQ5f38tXK2nDLZvgavVVAQ9T6KE1yrXnKjLpz61Aw/o/A3TeA01mhz3bVu2ViNeGPfQoW5yGz6AuKXFiueumtXK41/c/NAEJy72KyAiCMZG/DGjKHKC/t1MdZonOJU0HZneBl9NGi0AWOwc5pMNVFQfAZjMJstO0iWazCtHq0Fe3sPU63ROQaR9/4gLDyzp+ouLkyTSOx/XtlGk1CU5QEmYkkBw/TL+5oGDU8ReAwUg3KPpUrgeBs8oblASbA4FHWO63R3vQXbfQcYcDOpor88a9n1/bawlo9U0eElmGrk6DzfHGVWC41gZLcF0Pm/Bpsdh39EIAcfudUIrz5Q37xHszFZ+j4qoAS5h11d/rcQNxeUdmKZQNvBD7PiGS1B9o/YtyXD751iaMteJ64Es5cTlsLWjB/7NBWBDjTTo7KyM7n7kxYZLhiS7HUvQHFZVgXlVYkcYPktwgjQkhi1vFgaoSa3wH2+rpS5VSngnLOacfyy8I9O0d/fN+OyYQ2e8d3cLMfueqxjBxnbszHL0y7m2z19jJr3DmdFlmWdFrt1xjmc7EEzJGo3DHnQw2kDM9Sl9bqsBknMjQL1/sVMlR2hbpyo2hWKG6ZWsW8BKmcfiyLhH5yC0Eq6fUIg6x1viXk9KM6f3NKG3qJQ49aQO61PWf0da5IOGgACRodg0Z/dJ3cWy+cmXNrsAk72fCVlmI3L5PAhUX0NvbyX2Vkrw6N2EL3aZvBxybRW5QJM1Lqy8KwXHJwit9qkybkJ/qowvBolh/izw9kF+uC5XlU/MvlpBrklv5JWQnTHXm0/JePKbeks11y5hJl2+eCj0BSoNJMtZ9lCOQS71nqNko2pEycuemcvL/kMJYYSFwBLNgH7dvkD5md5YvFHsZKOCGqLJ0pRmKoNnTmm3GJxVUqjaZv9AoozmYo0CxYNJYwa/Fr7UpBL65P8Vg3Blh8hHbxNPG9+jDKLz37CvaPiyGLyn1p9Fd3JzuN3qDi6Z0LTL5tUGuSu+delSH+BxMxf7CLSQx9PP7rv+RrcEk1yBm0wNnHf+BLHPXqYm3Tj3ypgM9LK9+G7A4VaaIAunRuxE+foI3Mz+FYQkTccZYEACQVb3tOcYGeF814Az3JNJoSc2VHtyy1/nybbUo5d8zaChmPwH9SEh+NzMm9bekcaCXgQllogXo+0wji+NqDHN+Tzx+s1bEdZeB/liddi7XhiwlSYNUrqDE0GrkhpbCjBWsKrLtREsoDJvOTAgg74DeBkMxp1fx4lDSH1df0rMufQZJYw0fbj09I9sIzEd17RT+zkh6P/GuPsSYIuOCVVv+Iv79oLGNzT1+dSFIBcEcTFR3gNjOfPNAKjHXR0VpnauJem+pW2gSUvlrwU12tDgqN/NI5AMGhNVJZba6l10PtdDshpLREg42BN5F4bW+WS6cPqn9wnHHirylElOBPy8U7dlmxTNr3xSA7ed4oRqK49hPuLXb+o+2GFe16vhHW8vErixkncMwdoDSTIUX65rwi4v7JJVtdug68fFlt1ombd+Sa9VYUtRTHTP7ptiaFGcqSN4Ygj5TS8ZWxLG70ynvhSl6OgzmI492rm9KJZ/GbxUckVqbSc/m9GvgoMMb0bEerNH69JglEzJ63BFmzpSMhlvhK7NXBA/GPpPp8w/6juRH2PlFVw4ZAoO7IRZ6tPI90wwVy4ljfmazwNcyIVh0TY48vmctpO63Afdg65rzKLR0XLpq3f9cg6+Ap6iIbX4Z60heftoczarYmikhkNcDNsN/S4V0ktzZedahFSmYMIUi2bdzFimnYAA/viCDx+koOaQl5QBQTE5hyO5lp68fZFgYgqUcXmooPpyTrqhBED/q5Yk7AaalHL4X9YKzDVjMniJHXpEBf1D6GRNtYPt8+SGTdbNiSZR9Tj3vEBkB6835O4e9k0lhlffLYSRgmEaB7LqUuXhKi8DG5eFtXbYOC8u3UFypMPrw/9LKqouM3WBM31m3AxA6eEshVpNHU5mjrxA5NF75kwaUnkxKyzhmVJNEuYskDzJsPvYuUFHJ1wWRfuI7w6kNRgBMR7iWLPx7rLZWnstDQhAoDKeK5hpz6Vq/r+ZRne8F2xZo7JE9k+BtxO3QY64s3LFtoHRFub1qHyI1v3Vio+RS5iQcYACKk5PK8PK19APR3sR6NiK1+gnXbg68wX9k4zf2NAN3EBrm2ZkAHKLNIn6hSQukDC+04MkX2NOaYAPvtdy4mfFZT8qqCo2896qDFWogopCgauYcB/tPj4DZBJNocqZ8cHuh9aZwI0hZmNWhJOd/E+V9y7pLGVziM9n4ueHBQhDrRUrVMyp5wS9UXuyGQtztC05PJ33O7oB9M2wiEB9+2TSvGDHmXnfdtnH2uxzxQS6enQ5Nj+wHmQ1WIXkal5k6zENZ+TbhZQJ0mIThmZJUfao5ugIHT6ejfMr9m24YNMJpKrM2nUPAblcC9Ej9pPd22HvJxcsx8bvQAWRbM41Cdjj/opSPgRlpc0cQnzMpLYePDQrBP5Cpvna3lig8DMULIEeiYzsMchicAgeSJMuMmWPnDUB5rZpc5f68DvC7mqzCWH1yMdxls9SlTNIYYT+i8YOjo96yLNjc0AGURk6xAtpsvSBycKEl6CITaJ/UsTmentwp3i45loBwk3ewl/dz6qyax5Beed++5vcJUMPLEeDBa4AAACDoeAACoaK7Mljrs5SUhWhEUH1qoOsZY2pSgBEw47k2JeWGiV/KD9cWTun6WSy4tCJzkoBb153U6sm+ehC5OshpWuVRMIilC2ou6UUqOySBR3G+0AShzpZlC3fGj3n4jUMQx5znrZ1eImXnzUmwt4CI89hYpfOpy5jKCT4stpqP7vr9tFRMXuZEyH1O3iehQExGmdHAykn+CpStlwIjfxHZxRPy52uXoBCm0LBKLgTvVcK6WKACWpI07MTMFGcMUhtCj/5IzEaJZNUDeiTwQIw+Q6rqjb99oGMcm3sre/bAyo+KqEfyYS6HzZhJprzz8yxYTJYefQerKaHcWJR+izaAjgVHy8GzKZXMSTkEaHgpM/lJXyv1dXNbsKVvtBjU1eSLvs0CuKuIQAXMlvgA97AbEDATYfLPn0p5h+A2sxIqIke9jlG9y62v3j1Es/bfk9qcTl/bgMmdsn3MRk0cTszMUmMVwYpeifhkvJHlCxMgbntdrqRtZ1eauoA/YUsC4DFs+oY/c3nyccZ8t/SCyUsjNn6ptw+Eyyp33sSrslUNXp28QrTYAdbHdSzJmDcpu8Itk2PlbMxt6dVcjPdImSKWjqziztpa3HL1PPb3/Z6RCq5NofMiBJ15jM13aWmP+JFGPRKccnAgwBVM6IswpVijr/Tc2Ol8jg8/3K31x0RuO5ZfD7jfjMOmauBu8xLqgLzFN1eUWdHLdZ/4EQ/4v3vzIRVu8H7dgLG+UD/jYEw91G+/v8NSqdUgvZlAAkQBdrWl7kaz9BhPqC4odoWPn0BQCIbgtUBSIFFsEfl73rMrKNI1LcMkBjRkYGoPCBBKUBPZD1u93pK2rWcEgtpbxRfrAQG0mpLaeqdg1sTqrb4FihRMFCC4MzSXaYOHhA9oPr8dwMe+cpVob+BWE5LkeZCerLfv3FWS3I8M3nE6ZWn0+qalebysPDMlMFk0OhXey7rIUN8w1IiQIqhm2bZSH4QN5zrZaBQI5RymwCfLsSezHnih1e9ObmFXbN7Wa0yrwM/1QCbdgLcJnl0YqDLNnhxDnOz1MVchEmXz6ZzwmAZM0dBXh9U3VRtyDtsDlT8Wx9FRts6zVsEaRr6AxebVX5Ae7vn6vIjQE4rPJto0JcVaqmCsQ7okGgsF4tFn56cLzbXkJ540YD+P7WM0XbGYqUoz7uOTi2BtbTuCvAh+tLTm386WRFdHZPO+HExKFJIrbIMdembNguMRuxa4mEXxSAzWGkBegc/YT4Zu3SjKo6FUieWQK2afptCjSjKxgQyBeLiVeG2G2FPHfxcBr98Vbn6T/0JHlbZ7+gmkajV8O5JKQz65P4+OXAvCVwg9XXs+M0rzmhkl147XS+hDKlJRwCDczIVs5v/TmU0oBtQEos9ZIjYWbPCrGQxsItMwye4Oz/Aw252dFr+05U1n6hrNlG8uqOfr8Svx9TqEqb4GF2FpL9b2RDI3+vs5kP/mmHljIbUmh8p6d90yXicPnGTOXSiJnIoNdYostObMBAtHsPKTxKvfN26KcJ4tVw1Lc48/i77nqdILUqsc3pLAZ/pnSiB2Oq/hf3Fk3ExwEpSAAmXF+b+DSB8CgkexrTaGhdcisH9jkQKzLJ8CAJ4aJt5gBt/t/hGp5w/lsRKUY1p7q7tCpFpdm0TtshsbklVEmlljgLTjipStgJEt+DHMrDNE4ABtbg4YyXXdZvwFirPjGPnxNrs7I+0lkMkYoQge3VGDcNcv4+Tp/sRXKDDpCMA6pENCLVhekcjVsbOonPdJKNKP93VcOE3hlXIGledCKDWnlZUt43xi0HdmW1aI6DnBpa4cHjs9FVAI8U5lQZ/UNXTsXJ/cUoBTbcf0LJQcZxF9Ah86Sp0QkZdb3MXIT7V9uOl3DkWAwEKe/GmNPpRemsQadjar8HVG3YmltCwykKl+1fSFbvpEhUyEtRDIfGoUZhydiP28Xi2bnrVvLALK88IC8WZKmWDZAavaN0l0uHo7OfYcYRgg613vCma+p5ElflIcHTbPCQ12XbX/KYAEneCJTUTzCNJ2YBqPh6/enYLD58UiMni/5IYLcG29uEL3lyd8rZ2gvD8me3zIP8n7Iiy+XbHBVtbARflyS4ETda3zpSNlAbkYx+sbKuC/fPTeekLoOUQI1Gg+TUMaVHy0G4Tdi+M1XwD7TLHyLb1LxjS38+01waonGw6XnyEvWQ5a898UBhiKQA7FTR07kXU3A4R3v0UIIGe+rXgD2N03m+aIfuwes8U49rc91ijIwHg/LfoIqvS8FHWN7KmVoUn0mPDjYFPRDGLSx7ms62RB1X98wf0pY5XmUU7b4+muIdlV8aJ0Q3fMDATxczkL4xfc5LDjwn5h6Lb2CUDCIh9mBcAGlHznuHnlpjQAJ+B08gO0Zp2v2QGv9ndjHLOfJ8xrTMcEQqOA4GNJjTxpKfNd8a6hFbiDZvhfOnFeKISrhvmhxt+boW+rcsXWGcsgVLlgxdihojvylry4Lk5puYaPLOEm3TuZjygaRrRrz+vtgtygl1kBzZU7aPlG8ryEn4Qs6n705aQ3Kza4AJ12nVTatVRVY2FkZ55UznP3ku1/qp/OoJLonFDOT5krFEmrmhpj4sQ/LsPB106Od6fdNHgb9KxV8QfucPfF0zqZz2i+P3uLkcmXtqSUj9EADTdEZ1vBJ8uL5OBlwZwms9kql+Dn8UuVOWxJNbEGn1acp4LZqXs47PWf5ZweERzzkEN3D68zgHGpWND9N3ieVsGtqhWB/N8VtWI0iNfs3rTsznOIdKdakFX1sgKLsmS4ckhmbwze3KoKGZipL8CJ1cHsNxzfKBmwDe4/Tv9inbO+4YbOv6lFDHwEDWYSuMSNbbooaKEna4zhpfezFlkfglf1USyfgFoVD7UfgGXESXPPol0MY0lk3wz8lDnsl9RWbggVdRlPxyoVc6UoCllwG30T+TUZzQivL4O/QELKgqCw0BU6n+PR9LKEXlqETEkQqZPJ6g//9AFVnytNA3YUUcrydMNeKWVhaD6kAEp0Sy7bVTTdJm3P8PcDFRxsAN+gRq1Fy9NigmmNZpTY/Vx7yka0kFxYhGAtW8SnSbagSEWs0tPs6zCOfxcrO/bOs/s8L7Jd5ihQPhDl6/FArztrW3bpHTqHzG3YGnlvQZZo/KW4Ve+z89L+hR++vw7DDL5mgu8cYCvJGxHt5uL7dzeE/4xaK9LvsR7QRWdSqEmS1EBht2vZVIbc7050JNVinfICd6XsaIWwCasRu2dE60trMZzkSQEZ9Ufq2SkMpY4tVBSKydCmDV6CE3g2gklG6DyI4QWTjArCIyYY3NEvPr8bbc0fI718o/r8eCWtxDbiumP9zPBGrEkSObBVM73sjeo9zypRFW/nKznJkugdTQhptI/OGlpfSxsuKRy+CWlAEk60I2o0RocD9LJn3NwsmD1vArCpo0Yt+jva4RkqXOHpnJ1uD+e+SsR3YyVVW9UDKDiYcc1t9v2QnKyiiarJjZhEuuRyEYkTblqjALccd+Yt6WaVmaVoDrdSGE4amjS2SULfVo6VrVZI9H58AlEMyZCB2wwMLxvhGRqwEghyiMi5js19Ajt0n3RTAWizpNba17RGotAI4qWEigTY4wvxQ349qGe/aM6sFrFaJLga1Wjwcj0jhul62a6D8ZfjDNxvZ2MN6pY/hJe1g25VFO+Q6udHNwyQoKUUyWMasoBQS3CTciHl6AC0Zl/GvqW3XhaKw2ZlKXgQS9BRokQ76AUWbjICZmUBzQ8JsV+rj22SN08QXEnzBH0cXyKjMEnW6bkW1QqZekaIF5tWYGsBOFUV5Uf/hU7cVSkzStSlnBBFHka9eIXLBJElHSSFGPClYoNWkp0GSDuWq4w9fUnGNzfhoshIW5tSmjfgFIYZ0OE5P2ANnUQ7qxHiY71VQzMrr0A1/FJ1SPqrzL159RETfyazWlDgVZhk2z039YUfsIZRQIs+PX7wKIYdO96wrAaLxK18e2KuCWuhdVshvUZXBSkikgej6E4Nr/z2DUIN3+gUokqX6POTD+/ACGnG6D1AWkdj17dCjEpCZk/nIwtX74n7OvoDuql4roVrLLK0ZfatWRGcVR8q8Q9uhXPe+5f7uSaV43Fr81bAvzOA1f4V1/5jfrHTI3WfuoKwggGUUn0oBJpcY7NsRnUGKiJleSiHtr+Lw9nfi/FOrMRWm6FTmmGeKSBhrz/0jR763+1LfCnYCQySq165/z/QtX06OZj8bYPcA1d9u5FszktTyq9aMa0/aToPYDDmr0ZRmIH+iEwW64jcfPBNMwnxjvPfRYk+phnufk/Y5r9KivWRQximYULXwQoTRw9S3aM3KPR02GHdOypADQ8bhIP8zIMZWjLbNDIV7+Ab6KV6Oj6YSYEs5YRDKWkby3P/ZSD2lhrtg+bDJcnUMOEaXdHxsycaLYzRC57yiNbvoGGyE0sAMiLdut91xhe1RoWdhMF7lnOEcmO6JPDLXRm2aJvjcpIE+Q5ZDRjfX7F+DiyVpqdhAWlw2rb0KpbznzIfD7pS9PLJrl6666gS6sOLgmGnH2QYlMqEUguG66MHA8K9kJIZNTY22a55g9/yYvDoW4O6dVjl4gzqV3S9KDZVkcZ7qfEbmWPTuA/UMyHiZ1t8oV0wHPbjXVSrf66GaFcA9ryT/kWtsDlX2juA8JtPnC9jLAZClLIZZ8A3bM0Gzav939DEuCuv3+8ik68ah1MyBjzcvWlCyaetj2tk2H0/6TQUnQgJD2Ri9yzcoNZkk3NTirT31bZ4umNQ2y5X7PPrxevZVmmwTNaawEFP+CMfocnC8aNdA+aT41CjXbEgCv23YPZtJs0PoQVEWo2FGn3FTZrBgnNyFO5cKrFAg5w9O9gh8Ns5BdlWC32AFAfUK8VNmgQNDLQraO36WKKMUkTpb5kYScOY62aU/cRDIu+ThThHxTC4JYh+mRfOFZHVd1DKfIwJMX/8sNvu1xl8nSVEeJvX7DSVn4EXZmvxY/gbpnVEvLrqjpQSAMylshW5jr//cDqPH6jSeGtXYMJDR+JrnSurqfV24jzYqLME1g2NaBRPeoDKXT1Ls9n5uP5m5OceZiRrQwIjTWEE7Lepun9jWpgxThAJZ3E4ivGVq3J8OGC3sk0Plv/L0t6Kn/7i37/xORC1Tb5jB8WK1nReye8JwTo0seBlcaXT/oWF5Nxel6/Wqh8/oZ0eCigsobK06yF+tNwfikiKYMPHRGGEgdu6lVEhJLCqrnvn5KtfD9amJFvn52tN9ZOYlqCAyC15CQBZRvn3z9XXyra6NYvpU7EJsGggMKVsO3IKhBUTZl1Dci29PWcSLPm/69j2PfXH+s74wZx7qmSpOJ2S7kOkVpuDT/7Y5s4bgwI7l+pVwOyBHEDKOvPhOaBW7KkSRP0iUiSaNAbYxsxePtvx1WqDI08KpnBT/H56leX3hzMnld4qtFr5euuvF7H/FmbdL6TNGoAM/2n/AXftAfKPe5DcX2stzLlDqmFK7lS7tNvv77wklKWWl2W9IYOPGyZz1yrJv55jXCtoMt25DyxVy4idDpNFWwMOT46v69IO9zs3nRWetzqWY6S6nGjJDWJQPTHCm4HmgB1ab0kWfhIs+5UrVnn0uiCSFc0jLbuXtYb8H7iSR7p5BMxLxF41ly7NgAPvySXU05ZVKCfLLGUYjAHaxL69xIog3EElxJaAPI4JBCP4aX1DdMXrDfA+ic42Ywo4nLhsZlWSsrwITrVXwFkGgjb9rhUb0+g0llRWrkj/LV8p/6OyrfF7viHda10DiZ9l2ocRpv0bYBgv5aMtoMXdqa8Wczlob86mzjrn+ty/jlPVCSz1zoeypebmNBbRnbgTWlagbnYnXgP8riU3CMNcKKXl1dP9q6XYJtnY/E12gtmfomfHc+Sv7U6QoEV+kVb8QZwb0v3evTTyJqLYmhg4VLr6kn3VJNtecBDKyh3AkFjPLFrzEyyF0dNZzVlM+hm57G9u6S+iqvizvytSFRA5WOYMFq2seDUu3n8WHGP546Qz2lcLuyQhdnSDBhniAisWcDl8Anp7mAa6ZDmvGrj5Wle3G0xGQkUTlWkMF5lWlVU/9MMznNBqxgZz4Sz8PxjjRWIBJfYQQMKVzZE8FPid6IZ0nDnlcj5/R8a+1My70BWFfAgmfIeC6tVSkd3XqvBsXv/W6yhawBSnaqXhnwOLcFY2+BoPmYtY53EtkWuBKX428IYGNGkGsE/2IdhOoEQGvJTyMYihadUNMJTH68mL0AW6agEw/SI4S/ni+oopgOpK8Mkhd80STfdpIeYwMKSI0reLXJsMi1ul9pPHGhTaGRC2xs7fN7Z8iVjMXh0nkf57/ny5JNvB/fKctKYwhGvzCPZUoqytDz/LHPw0PnvT8/m5w7BOnPDKtb8yEVcP7AE7N8rjYJX0McK1gKm+Z9FWgY1g2wh/NRWkHS9DfQHW7fVu+SUQk1APBQOfk3baVLpdRQxfOIprEH8mCadvfNDR9DYG7nzgicYSlt+wVnEXFu+6/dWCkMZG6d0CZZyibMMeSZM+X8DKDibE7u2zy9i92uku1V4cZYJQIEmu1o6SKzlxdHiGocVDPFlWBmzPsg3rKwK/2l9kqilB2jQmWqLrhA7zFlRm1RFKrwCWZoYwD4r03KGJ3FwaXeAG5kns0DnEMbQFV8S1ubMFeIt6JCRPJd20YuySg11fIppDb+BJC0JWHZcztTEk+YjvHopo873X40+5E12AxtwdOTNIvojBvqiWeVwZ4p75DAMgx3lc3GAjUCGEmdfmvkRboJRii7a+Bj7UFuKJYcAH6gmg8IGwHEPEGAq1an4qYPBnBOSEy/YmNRxU+osvMXOB3pf1yDvAtxDwwcdLdHl8VuUajIQPbDD2B9eI7p+mca75G6YKzSy+KsL3QWtUqOJLmw56x0bkKj+I4gkPq0grvFJNH7G2KzT0aONxQoJaiw1FxQfEXxWM1Q1KxoRB/yvZTIHA/BDeAbRzRHaFm8QKkw7udyiYjODZINVF5l0j1lXAgMVPXCrPu5Yr4+pVn/bHYaJIWK4p+YH5avQk63jMM//haV4/Hol3i1cYXxCF46eKQm2l3InuP8jlZcdVfqEJawoQ2oFJKj/m1+5NfBoW8+LkPzJzK5noyCnMIErnzNQ7+D3p0HL+ZZSpMv9lBHq94N086rWCGp/n1YJWQCLhQ2LH+KNrRwB8LRRPB4Shjf/A6VZkBcipGPq024jNp05VVKKBhI3vfoNUQ89qmje1TWQDqYdl63ib1lt9PVVxSPXcg1zRWlzeakt/9oxguQc8t6TPEIQo5x/530Lr1yIbm1fHaYFRxPCPFMF76PW0eFWyK1vOBNxnQJeLH/RSwOPXyraNFXGdFVB8mNS0mbd3vZKnqM+ZRGsnAXo2AEtMrCPOgA90yuFZ3Exu9/QvmX527V6AtbCITidZpkcl2Tut0m9/XV2FkbSXkuL6epDqdF+qJa+1lFDnGs50W0i4ZELs1ikyp5Bypo+z7SF/yzwpuzWljglPt22kTo9U4cz7CxdLWzdP/yT+ecwh+1WbsyUm6UUtV/LlvHbj14aFFIry7Oc2NsQEgutogUQUPMtpNFy02r2OVX8D8j630Y09LzuV+y58z9i8dohpPvqz9UdRvlxs8u/Ef8VUbNCNxNe1E0mom8U/pgqraniBNVGhzjYH4cxgF4KQGy420WXXb84sNmpMCm/QEJk04aZHsskZQfAJMoxwDMgMQuOVt9+B97Xr3yTZmp/WGXsQkdMVohPGOD4GMM+BE7mFz+w1fOlAE6BCmhrfF4EskqeeA/IGROzzUf98LzpVKhj9IVGhrlrBRryDYQv247BSTY0vokICKypeAJh+kAjwG9cDAOENnmj9129ug5bR7fuBN8pl2K4xDEg7plRboivynfm3LOXDDkc0V4RGabYxe73oduQBh4+R9JxqU5ZhsZRKlJdPihUJ8vNt6Nbk9p3zqAAkHXabhWO1FcVTglX/MHVa8dFB6tpYuiXB0cuur9nX2f+swWuo501kwdKn+/PnUiLXPj4ivHtLHcSlZPEyTpLKIt8pGBG/KOYxUTHuEVXMTadEQVXu++EQiYyVVta4xdBpBUwh9DqzsTuBI4biDRQcBn2bJ1u3YCu30jE69KVxicIxylsao1k++/7YjiVEfq04OpC6XtF61ghB70ANI/KAF2BxIJGefkEMVz3vwCIvCHTudtAVAbpDRqD80ds8UP8QgL+4GFsSnCgykKO8PmOKcGnuOi5VZJUkSH9IfUWj3TIIyC18UOrVkSApjCvGU+SKe+7Dpsq/rXMHeu+RkMgOhFnvd702G6fRuXVSVrW++LZPLQBt9Zn/0TvJhAq/mK0fRfGfw5QvpEtbaPBOSmg+CPAkyUapwREAUpqFmiJn6yn3krYdYo7kA+QBuUSfKivX5ZYPSR04xXYwH3bYe9nw2HEzJfqSpGyGzxxe5+O5ZLh3WsfTaIVgINtz+CnIRk2NqshZSHaHSLqxf1oG2L3O4ZYgwCPkOSLeMXMO6m0tuyTxZUbC0gfqgrvSkum/6h18TMrmAK9vw5NuCy8MPlKYXNuxgfMopvqhwUrNX1evfc2BXNrEWUQAirpUJN8WkQp2FaFF7VL5xtsm+0s8EIbLHyIWK+mgRaBNnVmmE4AjPGV3hm7sFcATuEk39w9psZHGECmPm3SCVirbAwsfjiDxAicX195W4uG0/YTM5dVVz0VzuDKgeGuCb56SgpfZgs4/DrijsjAS6+3l1mGYkmj75og36fALfeJsvTFppIthXbFUqq89Pb/Aijj0CPu92J+z/jT3hDS8fHzT+d5jylySWW5boA3nHNmArI4QbKf7C9xC+uXJFgMwF0EgkV/k/ALhx+4WP536MM5++0vpOTZerZUAic4zuiIxcqJQ2KZyqJbV/tlfKP+zTdk2vp0L643UUjQR8X9t3xdq+LobU2Bs30mtA0VQTw0w4nknfoZIGiQuukSwPCzVBaVGkfirMUOy8cZ3+O0PauNEo3doCyXgV8Z+sDlDT9Bovq8BHiO4m0Ja6sqRx9uueP92Ch1yGwzBGyORV+yawMzHWpij8tASzzlp0HjII/ZKJEthYOCwO3TkmP4aLschZTMFLAIIFiVJcVSG0uHRXHgatzi2Ww1KikIM2uM8QDjxm2wQJOkLkTfD9bbKABnB8rPwxmBcmOqt+8b+IzuSTwC0VGlD8tBGY53liuokivhebq61aLNbe0iRi6u5TvRejDQiLhWJEFWbdolsEROtg8rbkNfFu9danEZMsaFXphSl2tMCS3Z8Mmy5WmALfsaBV0KnqziNcNugcmAPgA9furrb2c29GqWUzUy9vuRAx9o7uF5lo/cxFocfw5YhYcRoywCkmxdOD+E1quXbOGMqHOO+iXXVzMZX4NHR4jLNeSCNKOnwMju5rBXn9TZUxialN/BmLslJsN+dxhj5iyjaPnAGYN4fO+WfzKkj4NLdpJGaeofEWB7VBki3LJNL2NpJ1l3UEyBtaZwBHfRFsdyn7m3R2VJoG4M+ZEIOxSFptEgacUGhOW2v0BC2KPUgpK14+eP/RHq3yKlkOTYnyvdntLb0mj8NPCvCmFkkc6Vw0A1EfsRyioKkNGzWgTedNzLJ85sD6f9efppVzMeEQ67rsqfTJErmx5zVIspS7RL6B/f1nLEDK8oR0oXh+3zW+M8mw0UA3L9e2DIlgRJr1K+PGeyQUeP7jGG04bp9BBUmklKRSZaBeH6Mt0Lfoxu5dYUb2ZDB2SSFVuf10vsNcANpqlOf/UkKTqFYlYbMKq5nmcP5xm1EBK5e97QDCyhDrdD3wrLQFJygaKqKAFa+M4JHIp3VD8n/N8iwPw1d8Ei1ZMa/tomKTHaAoW+BTo2bYsFtL6I5OtBT+5pYBYdIvVj7X0y8Om/mKir+mSgdEfzi9ILxmGvYGMHibDceuz5UTUZPBIc2c0vq8ZV4O3nva/biOAXIHMbhLLzI36Z8EP/dvY3fmr2//UNvE2HN8bH/P7Wr6wB00zGpHcKe532mb6YwncUeK/G4iJYYCxDrhcfaOr+ZcfGOysSzajPXt/Ha5m3/pqhJ7ed2yJrPzR3EvrbD/dk3NNOcGM+oS+rnweeWyxCjQnCGRXqUqecQNG1vmXDRE2vJHvgGIjW0ChMnk3YoOKFoajNLthU081ThP2hVm9ahMKhZ4d2CRwBxQ8X+9mqm9tOUKzLTyHNcjkcmmNEBe2+/2rTn7Zt/Fb58Okft0cik+cHtkA6bQRgnNBu7bRXqM7pmt++pCKJDOUrXad3JQQqbGb8r0QjvWqXpXJDhG9dCeVgTkxgKonSoew9LurHeKoVxj1qrYfZaqnFhRSBlOC1VgT/0BfeDRTMEIVmZOgyHsMQNcO77ShWsE4US6D60D2cKkKN+xhVk21B3cc5FaRq6RJqQthoSV5EiLTCwp/GdMRtfz4hyTqJbH8N9VCgzH6Nyq6faZIIhzyl+mRvLGNc2ULfWehWzeStN0qNS4B09Covqz6Ln1tEvUcmneMElYDpT+KV1Ek/fNtE+5SR896jqX2B1mZjMZKEK3JhbuELk8KsGPSojQoHr4xo8d37rnR3wBWt9lG5T9ZpFZ/ir19yZ/hHSeOHAOSnVqaTomByI91cc5YYY2+132oSN1c6J8zV286qz2+q+JkLYMbHMq41ZEw8CrWXbJ4kch5qpAo7DGDKBPsrkEioLbk+lpjNiqsAxMu5wSv/0MPNrUvvRJDomT/taDpeMHd07wmJlZCBsJ+sRiXO1HFrGAZV4Z8Ogq7wBIfAa/QVbLsP4+wlHYmcg0IuTB7TTC35gJkvDuiDMw7H5GXteP70KFmbOxrnOz5REm7AUZofmViEGw8lBNey+XE2kKiaDfw0S/n8CYt7f228AF2G1mJuKJrLClaC+zu9oNqj+c8IHQsHCMb1RpXS63WA6rXet+1kalcjFUoC2EZGzj4cIFQXlaUFENyiUpcwGgxo6nwkjI5D85hwDZ7mXGUySsqmUKh6Vjdim1dWPJQOyM5Dbr2TOAl7Bqb25rWnspXCZtxZS6xqpO4z80YAmDAYp8mI9jIxkCvmAulbWJV0cXZr8QGly9wYgb48tmC6/WP27GvXiWU43oU3PxnP/2DNtRHPLnGNJc2RWbo9mONPAt1mjNtR/XfEO0oiBss41uPPmjB1P6I+Mc6H37f0cCalInGtmifc2kuM7JfstIxHVmQwAAeomm2QkvRDwtQK4hfCbWWCF6CHpnbbwo5QpgYO5rEQGnXzXDjmUSgmNpcQdkYmzG5aH0B4n/zW0o55FknuveufGwghyq9VGV6nKrI35DDr1MTFWDSLCoRUdjskencoWiZCh27aekER082xU2KVtCIV+49yDGxqN8573xLG7ho4ORcQnnDXcr7WLUTpnFrrHynY3a2ni/FdltYKq4VQc5SOn3bmqF5Diw5PoTb1/foY9jkj+ci33Cfs1Wzx6TC6jFKhxCJLb6tqTH1UeG0xg6AmqJO0egKH4fVXdvNanbAAJFaKacnEwmHxQCr6PzoRAHh6wM+XG9/eN1AHO0jzjPzBFR2V8k5HFUbZoqrSp4q2Jk5QHiZv9lmK1NqdwAjetuYlLw3yP7M2b6xh2xbmh+tsCvgr1gsN/iSezbkTABii2xlxFCnza4sNsK1Sne1Y+nBRD+0faeH9Wj/Sdz2DyhjV8zWjNd4KnDGrycCHVZw5hT9NrQ6lOE4dvUk5z272+jiujMX2Iid9VTs4b7w2cSQ1TbRDUVbTvqO8Em5eSAwkHJo14cx/3QtwnyZbpFJm1ZvBstlolO7EWq9f946vmkQ9pQ1zXIXhfM3/X/sxfV42ihi0piL6jx1NejXFKHuVe197egSyEpACKupaSuMG9yAmowZe8v9HtRpnhaiGDYSEa3cVvsd/6QhxSNgmDwONfaENi/8DHRB/xTKaDt5zIz/zoecnh4SZox1oRRB/LFrbySw2o6yQE4AOpTxUrZPYwNfLKabsN3LTearEp2CZ8z3yYTNXMP6BSVqzxmdor58mfRfuF1KF9AthEbVsEj9TB/e4iTTKQr3Hfr61t+HW5iLATWfwHhyvTNNiv1/F7o0H2EsQg8hYCauwznFErmsb7k3zJ0F823IS01DBBprncO67sstmf3P3b/oGFWsdSKYKIt2Vrzcd7Gqf1EUU/bYshdQ2K6QSrDlStpTMTCTmjl4/G5YdGAFdXjy9cN1CnN5Kkc2/i7f2qwKlhwCQNO8WzyiyhDRjfwSXOJeRzN2cjXoKTY5dK8ebXAhmcGJUINrmRQwJ+AAQW686oifhgw36HKFVh1jkHiukTMryLVRtjhTMjeY4rul2QCIfngxTEYcMvqfFofKXSGbK5Hum1s3l327bXVshHdEax+5i4wKB1zvPNm1KwU9Pa79UNw65SQFHllyD9QSjGElns87MebelSYkOgr/rVgFgpkXEzAnd3b4so5vK7ZxuYTtP7Qfy2gLniqUfTOXbmM8iCQRJS93lbP+pVsLgED+16wGnLSGY9t2/UrEt/J5Go3NRSOjHcNypKdAf6ITkcQnjz9a4dbT5GnoDpMUKclIZxl4EXNr0Qa604g9BIUA2uEoE3+BnwcT4/VdoZMbCaxbXoOI9wJ2cHABGekQgBx3eeikmL4OKIj4nGCXwXLwHQLBg9u4dAtoiu8wsSUKLhHM/A48uRSXRwVo/TROkBrADBIOYT1mv+HJCstU8pUygTSYQv/8UkzyNAogIEfGDeOmX+vreDj4i9xGc/NFNb4T9iZNyOF+gOH+7sNk+Zndng2i3RNrPbwQzUjbxQ7Pab5swVy04NJuUFsVZX0kFJ3ek2KvltVvpwYSr5a3qRRhpmpX9AFVn5lqlHwExFPttk+yCnkgyq0QpV/3gdyMNXe6KuOctjQA+HXLTe0fN+hPeY04TlCR1PJVmnkkeRik9ILWm5vYxiuyRUdRobwhD2P+tVxjmzQeA66UcxWsUV+LKEM2rzlp/xhKfy5jJAAxq3cW+/UMe3dx59Sc3OwNNenPXRopsNnQEeCkJmb0upSz/DqZxY0NmvNn5u+zLS5GRhCsI6BSzbS1vKj1ALy7lBDVrgOm0f4Ro56y0+zzQD722aUHrTf/Gcin/ICIjcUseS/UGPdX0Q1iQYBuEYHOir0WfzmocLTLk57EERGza+kpKnucfA5+CgRKHu4ANohWMHzPlciJTjJfP6ycp+Vd6t5W54FpzS8eDFdDibOvKO6Qq64gDXUIMiVJaWV5yzuHlASLWZKyUqMARK84K+0mc915/wYCkPItqQj2QHCMyl+yXMG//KIGkexafnl5fg9UM8wMvi7IB2frRVRJ9H4Z3RFPcQazFzX86O5UM5RX0EI9+08H3T0mVTQWW1M/ufzgfLLHW7fnUnPJ8GCVn3M76ZFgZcBhd10xq7xm87iIhbMPnrlx8jDhhEBAS34u57v7bTa4SrP62MA+6ZwpPgWxWjtfDaIKJqOlPDiVyxF4ijWTLOdEqq8OhBwuy1VDXueQwQbV2RjwHBQVB7hoIMoxxDxPmTZiCRoaA2KuTNYCYUpuCwoB4wQ4HGnWAMW6P2Qj024JbGs78ycbncLaL/PdaQokF2PKFQkaz2GVlfq9+s0SA6yS11wHRQYHvPlaupAiOctw+E7zD1gM6UNe2/9UnEMksINqGt4e1IosNsGs3i6G7JvaAGAjt8Km6evOGMFfFI0YWQRYEqB2k9g3H+Lzth31vgRGdFW2eyWFwtyZlSKeuLbFeN3R6DQhaXjcmNDmHnLnJu/cej5xJ3HOZjMWfaFi+C0aaD1dpaum+DWRKkUskDNuGE2KbVEYXKRtwGFagEokY9StaibBS17cnBNhIJhdIkH5cDU9J1CPdcZxMtYAN3i7+feiUTFFZfAQjD3JDy2AcOV617r/L9Jt4oBn3B22Jse9jAzWdycevbb9UbtPVoUaW/BjGjrXYzLIHt19lV+0zsOHQ9x3Vgv7/5l3Tbug5Yb158EKnpkvpWNOi4wDIgB3tqx16Z6CbkryMx8QSpHIA7brPF20pNEhYw+HQkhRQSAHfSH/trX5xSgCeAWsHy0Fn8gW8LcnjDLjRXYVtgq5jCfIpVvL9N20WGfO1a9J3gHEW8H7N8OZ1i7IKV/GiKncJ+qdgxB3LeeUl+Nl6w+jQjKG2Nvh7CMhrIEsBzIaQIY/dfknTN+RL54xPc/GOX17ekfKRk8aFwHmdK2/gNwinVBnt3LyxY/ezsLZJtn8cleRpH2keTvtOfrmYi7qavGpJzG8qUge1M/VyGnb0vreCdI/AxA8Yeip6gTsONfIUV+MoxaGhP0+vBqNjMCTK+80Lvk0Pz4uvAokt95lANFp/jgPunkLDJpt5TMy557h2bsHxzvVP8M5Nj8HxInOZwifXzVFORL0YefDHnNqAwXmSmwf51fMKIPfiwGiVLdivXNGhP1W5PtpEg9sEAUPhDdQwRglspaOAu6aG98lD1gPPMEGjV5I7nnDsE5eP23iCENa5QxZdnSS0s+LvzEwiab0+3/ub0sQsmJtbJVS/1W9Z5Jx61JUl0um85UBE8zjsgkjbKjWS4nAsCxzNlDiohpz8xmwIqYGdGVxtga80UhrKFDmR5C3mM8Kzr7YlcFXEJIhE7PwVVR+tNRKXpDZJI0oSuO7j+mFHtsauM8fDlJu7CfY9bCPjtF6Wyx+YEMrGJUHhPmWluT0pp2A6/1catQCSipzy/kyIH4uSBxKVDiNxCT1Xenrtp2qoV7kuL7IA2RRxFrE3yNWl58w66qNeLsNrgjVDEGQB4gR3F7mtLPAJUNEYCCihM6dltfIStHzRQ3zyVNFLhFKcXc68PCsray67skfilL5zVs91B2fjsMkxFFV6t7vVWquCQDkuEyX8lt0T+a8mw9hSoFDdI5cxh8msMW0vsyHajePE+yL4ckx0VZRxpsZiY/a33b0Yz/stcq5NxAMXRtggo8ktDB6QFkgvno+Tk3RG0Eq1n5m0nGjHBWml+g7hLE3ziulgEJMpDpSoFyP4xdYkZJz5fzWYReP3PFWJXC18HZUEnp4zzTjWVnDZ4UjfO0Arb13fjxCHFMcWE1ZJqw3VlOJOkV2vuzAH42j4sHOM4bwbwR8lAlzS93YILJvoQ/hQUMKa2liwOShMBeJ3a5K+C3vIMO956b5jLbxL08CZlUfqzV0DxvuoKwLVb1giXbw/I0sBF6VShpjEmJ6GLMPDs5/chckPkCNXIhe3KjuW+Ob290BGbx/gl9zg8Ve+iUdIiWekDYZ+pp4LnanVDFsPREI3OwQulzhlB+sh4ENND927+fu+IAPUG9vV9njZAV1/xtoRkrSIajxISboyTYLLSjj58/KDOx8A1MrthVGRYm7oW53Q2LHx54uZDfhvW+HAJK0YxqA+mbBTOqPap6L5/WQDxsxUuUyZE91vvr7lJVH7P5euMwdDrnkM4nKJ2dm+tv+Vz+iQ/KshTOMwlespb0iMbcLqP2Ts2OvMYHrbNiuI6ov35UTNKzv733nG1vw7crTJQ5XLSN7KR/1FOixNfb30fj/M6QckdEHwDo4JUlT7cdSC4PfAfdoYQXjqR3492fsQrSg/JEAI5ko5X/CY4Ib2RgoYX0i2xwP9IMFHkKt6+htptY7Wj3so1OZdru2SVrqPco1KD8JeH8MLLJzpOe+MM/5nwLBgBkWeWeMQS0YAEnWljdUbr9l4MOZgpiITn41rPXQzZ/ArmX3Jy8nilJlG+X01X39WcjA3hZZapiLcSFym8bfGRNRUxxy3imRJbi4QYhPA7sdHUTqld7MoDCUckhhDZKv/hQlbqu6Xi5rwaF9uaePfjmoF9pIoQ+N+o0m1Akz7k5ppryQUR6AHH2sBluVLoeuEQWeOiPg4XrimmR2HB45LIEDFES2+fs5TBbrX/DQvZ630X3rxQaEg68PknfflQg5C4y2sRh1OE95Wdinfslt+fLslWmnhvAZVvCLPrZEHom5/3jvPwpuEGrY4yCTzJy6ag5VF+IRogxJWHPFaKHJZiij2RNddio0ShzIGEV3RVcOHnuYpF3eg2AXzGPy9sjy6EURCyOvn6fxt7azr5Ax4Z9ejouvEhKj/F5iH2BK3mNDavoARrKH5VmnCf4MYnQ+vdzE3WWru1UpmzdPGwF3bjIAQd9S3oI5Nk8iKFiAmKNqQIJGDfNIx+PUPOt/OZDZE0iJJW+cb3HaakG38JIKNLFI4LdJLe5HpJh47Lwfd/uZ5wAA=") 88% center / cover no-repeat;
}
:where([data-northline-tour]) .nl-sidebar-dock .gn-sidebar .gn-sidebar-surface {
  --gn-scrim: 24%;
  --gn-face-light: 6%;
}
:where([data-northline-tour]) .nl-sidebar-dock .gn-sidebar[data-expanded="false"] { border-radius: 26px; }
:where([data-northline-tour]) .nl-sidebar-dock .gn-sidebar .gn-sidebar-brand { padding-bottom: 17px; }
:where([data-northline-tour]) .nl-sidebar-dock .gn-sidebar-mark { width: 32px; height: 32px; border-radius: 8px; box-shadow: none; background: transparent; }
:where([data-northline-tour]) .nl-sidebar-lockup { display: inline-flex; align-items: center; gap: 8px; }
:where([data-northline-tour]) .nl-sidebar-dock .nl-sidebar-lockup svg { width: 32px; height: 32px; }
:where([data-northline-tour]) .nl-sidebar-lockup > span { display: none; }
:where([data-northline-tour]) .nl-sidebar-dock .gn-sidebar[data-expanded="false"] .gn-sidebar-brand { gap: 4px; }
:where([data-northline-tour]) .nl-sidebar-dock .gn-sidebar-brand button { position: relative; }
:where([data-northline-tour]) .nl-sidebar-dock .gn-sidebar-brand button:is(:hover, :focus-visible) { background: #ffffff27; }
:where([data-northline-tour]) .nl-sidebar-slot[data-open="false"] .gn-sidebar-brand button:is(:hover, :focus-visible)::after {
  content: attr(aria-label);
  position: absolute;
  z-index: 2;
  inset-inline-start: calc(100% + 5px);
  padding: 6px 9px;
  border-radius: 6px;
  background: #202020;
  color: #fafafa;
  white-space: nowrap;
  font-size: 12px;
  font-weight: 600;
}
:where([data-northline-tour]) .nl-sidebar-dock .gn-sidebar[data-expanded="false"] .gn-sidebar-row a { min-height: 56px; }
:where([data-northline-tour]) .nl-sidebar-dock .gn-sidebar[data-expanded="false"] .gn-sidebar-row a::after { display: none; }
:where([data-northline-tour]) .nl-sidebar-dock .gn-sidebar[data-expanded="false"] .gn-sidebar-label { display: none; }
:where([data-northline-tour]) .nl-sidebar-dock .gn-sidebar-selection {
  border-radius: 14px;
  background: #15151578;
}
:where([data-northline-tour]) .nl-sidebar-dock .gn-sidebar a[data-selected="true"]::after { background: #f5f5f5; }
:where([data-northline-tour]) .nl-sidebar-dock .nl-sidebar-landmark > span {
  display: grid;
  place-items: center;
  gap: 4px;
}
:where([data-northline-tour]) .nl-sidebar-dock .nl-sidebar-landmark [data-shadow] { color: #0b0b0b; }
:where([data-northline-tour]) .nl-sidebar-dock .nl-sidebar-landmark svg { width: 18px; height: 18px; color: inherit; }
:where([data-northline-tour]) .nl-sidebar-icon-caption { color: inherit; font-size: 8.5px; font-weight: 650; letter-spacing: -.07px; line-height: 1.1; }
:where([data-northline-tour]) .nl-sidebar-slot[data-open="true"] .nl-sidebar-icon-caption { display: none; }
:where([data-northline-tour]) .nl-sidebar-person {
  position: absolute;
  inset: auto 12px 14px;
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 9px;
  min-height: 43px;
  padding-top: 10px;
  border-top: 1px solid #ffffff4d;
  color: #fafafa;
}
:where([data-northline-tour]) .nl-sidebar-slot[data-open="true"] .nl-sidebar-person { justify-content: flex-start; }
:where([data-northline-tour]) .nl-sidebar-initials {
  flex: none;
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  background: #e6e6e6;
  color: #272727;
  border-radius: 50%;
  font-size: 10px;
  font-weight: 750;
}
:where([data-northline-tour]) .nl-sidebar-person-copy strong, :where([data-northline-tour]) .nl-sidebar-person-copy small { display: block; }
:where([data-northline-tour]) .nl-sidebar-person-copy strong { font-size: 12px; font-weight: 700; }
:where([data-northline-tour]) .nl-sidebar-person-copy small { margin-top: 2px; color: #e6e6e6; font-size: 10px; }
:where([data-northline-tour]) .nl-sidebar-slot[data-open="false"] .nl-sidebar-person-copy {
  position: absolute;
  width: 1px;
  height: 1px;
  clip-path: inset(50%);
  overflow: hidden;
  white-space: nowrap;
}
:where([data-northline-tour]) [data-compact-surface] .nl-sidebar-slot {
  grid-column: 1 / -1;
  height: 54px;
}
:where([data-northline-tour]) [data-compact-surface] .nl-sidebar-dock {
  inset: 2px 4px auto;
  width: auto;
  height: 50px;
}
:where([data-northline-tour]) [data-compact-surface] .nl-sidebar-slot[data-open="true"] .nl-sidebar-dock {
  width: min(248px, calc(100% - 8px));
  height: 286px;
}
:where([data-northline-tour]) [data-compact-surface] .nl-sidebar-slot[data-open="false"] .gn-sidebar {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  gap: 4px;
  inline-size: 100%;
  padding: 3px 8px;
  border-radius: 12px;
  background-position: center 40%;
}
:where([data-northline-tour]) [data-compact-surface] .nl-sidebar-slot[data-open="false"] .gn-sidebar-brand {
  position: relative;
  z-index: 1;
  flex-direction: row;
  justify-content: space-between;
  padding: 0;
}
:where([data-northline-tour]) [data-compact-surface] .nl-sidebar-slot[data-open="false"] .gn-sidebar-brand button::after { content: none; }
:where([data-northline-tour]) [data-compact-surface] .nl-sidebar-slot[data-open="false"] .gn-sidebar-mark { width: auto; justify-self: start; margin-left: 4px; }
:where([data-northline-tour]) [data-compact-surface] .nl-sidebar-slot[data-open="false"] .nl-sidebar-lockup svg { width: 26px; height: 26px; }
:where([data-northline-tour]) [data-compact-surface] .nl-sidebar-slot[data-open="false"] .nl-sidebar-lockup > span {
  display: inline;
  font-size: 16px;
  letter-spacing: -.6px;
  font-weight: 700;
}
:where([data-northline-tour]) [data-compact-surface] .nl-sidebar-slot[data-open="false"] .gn-sidebar-body { flex: none; }
:where([data-northline-tour]) [data-compact-surface] .nl-sidebar-slot[data-open="false"] .gn-sidebar-row a { padding-inline: 10px; min-height: 44px; }
:where([data-northline-tour]) [data-compact-surface] .nl-sidebar-slot[data-open="false"] .nl-sidebar-landmark > span { display: flex; align-items: center; gap: 6px; }
:where([data-northline-tour]) [data-compact-surface] .nl-sidebar-slot[data-open="false"] .nl-sidebar-icon-caption { font-size: 11px; }
:where([data-northline-tour]) [data-compact-surface] .nl-sidebar-slot[data-open="false"] .nl-sidebar-person { display: none; }
@media (forced-colors: active) {
  :where([data-northline-tour]) .nl-sidebar-person { color: CanvasText; border-color: CanvasText; }
  :where([data-northline-tour]) .nl-sidebar-initials { color: CanvasText; border: 1px solid CanvasText; }
}

:where([data-northline-tour]) .nl-board {
  --nl-ink: #17181a;
  --nl-muted: #54575d;
  --nl-rule: #d6d7d9;
  --nl-paper: #ffffff;
  --nl-accent: #1949c6;
  --nl-mono: ui-monospace, "SFMono-Regular", Consolas, monospace;
  position: relative;
  display: grid;
  grid-template-columns: 82px minmax(0, 1fr);
  width: 1120px;
  height: 700px;
  border-radius: 16px;
  background: #fcfcfc;
  color: var(--nl-ink);
  font: 500 14px/1.35 "Manrope Variable", "Segoe UI", sans-serif;
  text-align: left;
  letter-spacing: normal;
  -webkit-font-smoothing: antialiased;
}
:where([data-northline-tour]) .nl-board, :where([data-northline-tour]) .nl-board * { box-sizing: border-box; }
:where([data-northline-tour]) .nl-board h1, :where([data-northline-tour]) .nl-board h3, :where([data-northline-tour]) .nl-board p { margin: 0; }
:where([data-northline-tour]) .nl-board svg { display: block; flex: none; }
:where([data-northline-tour]) .nl-board .nl-mono, :where([data-northline-tour]) .nl-axis, :where([data-northline-tour]) .nl-ticks, :where([data-northline-tour]) .nl-table td:first-child { font-family: var(--nl-mono); font-variant-numeric: tabular-nums; }
:where([data-northline-tour]) .nl-board ::selection { background: #dce6ff; color: #17181a; }
:where([data-northline-tour]) .nl-board h1:focus-visible { outline: 2px solid var(--nl-accent); outline-offset: 4px; }
:where([data-northline-tour]) .nl-board, :where([data-northline-tour]) .nl-board :where(aside, main, header, section, div, h1, h3, strong, table, thead, tbody, tr, td), :where([data-northline-tour]) .nl-lift, :where([data-northline-tour]) .nl-ticks > span { transform-style: preserve-3d; }
:where([data-northline-tour]) .nl-lift { display: inline-grid; position: relative; vertical-align: baseline; }
:where([data-northline-tour]) .nl-lift > [data-shadow], :where([data-northline-tour]) .nl-lift > [data-ink] { grid-area: 1 / 1; position: relative; pointer-events: none; white-space: inherit; }
:where([data-northline-tour]) .nl-lift > [data-shadow] { color: #16171a; opacity: 0; user-select: none; }

:where([data-northline-tour]) .nl-main { min-width: 0; padding: 0 28px 0 16px; }
:where([data-northline-tour]) .nl-topline { display: flex; align-items: center; justify-content: space-between; height: 56px; border-bottom: 1px solid var(--nl-rule); }
:where([data-northline-tour]) .nl-workspace, :where([data-northline-tour]) .nl-top-status, :where([data-northline-tour]) .nl-date { display: inline-flex; align-items: center; }
:where([data-northline-tour]) .nl-workspace { gap: 14px; }
:where([data-northline-tour]) .nl-workspace strong { font-size: 19px; line-height: 1; letter-spacing: -.65px; font-weight: 790; }
:where([data-northline-tour]) .nl-workspace span { border-left: 1px solid var(--nl-rule); padding-left: 14px; color: var(--nl-muted); font-size: 12px; }
:where([data-northline-tour]) .nl-top-status { gap: 7px; font-size: 11px; color: var(--nl-muted); }
:where([data-northline-tour]) .nl-top-status i { width: 7px; height: 7px; border-radius: 50%; background: #222326; }
:where([data-northline-tour]) .nl-content { display: grid; gap: 14px; padding-block: 18px 16px; }
:where([data-northline-tour]) .nl-title-row { display: flex; justify-content: space-between; align-items: center; gap: 12px; }
:where([data-northline-tour]) .nl-title-row h1 { font-size: 41px; font-weight: 710; line-height: 1.06; letter-spacing: -1.6px; }
:where([data-northline-tour]) .nl-title-row p { margin-top: 5px; color: var(--nl-muted); font-size: 13px; }
:where([data-northline-tour]) .nl-date { gap: 7px; color: var(--nl-muted); font-size: 12px; white-space: nowrap; }
:where([data-northline-tour]) .nl-charts { display: grid; grid-template-columns: minmax(0, 1.55fr) minmax(0, 1fr); gap: 14px; }
:where([data-northline-tour]) .nl-panel { position: relative; min-width: 0; }
:where([data-northline-tour]) .nl-panel-head { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
:where([data-northline-tour]) .nl-panel-head h3 { font-size: 19px; font-weight: 700; letter-spacing: -.6px; line-height: 1.2; }
:where([data-northline-tour]) .nl-stats { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); padding-block: 12px; border-block: 1px solid var(--nl-rule); }
:where([data-northline-tour]) .nl-stat { min-width: 0; }
:where([data-northline-tour]) .nl-stat + .nl-stat { padding-inline-start: 22px; border-inline-start: 1px solid var(--nl-rule); }
:where([data-northline-tour]) .nl-stat-label { display: flex; white-space: nowrap; color: var(--nl-muted); font-size: 12px; font-weight: 610; }
:where([data-northline-tour]) .nl-stat-label .nl-lift > span { display: inline-flex; align-items: center; gap: 6px; }
:where([data-northline-tour]) .nl-stat-bottom { display: flex; align-items: baseline; gap: 9px; margin-top: 4px; white-space: nowrap; }
:where([data-northline-tour]) .nl-stat-bottom strong { font-size: 35px; line-height: 1.06; font-weight: 670; letter-spacing: -1.15px; font-variant-numeric: tabular-nums; }
:where([data-northline-tour]) .nl-stat-bottom > span { color: var(--nl-muted); font-size: 10px; }
:where([data-northline-tour]) .nl-stat-bottom .nl-gain { display: inline-flex; gap: 3px; align-items: center; color: var(--nl-ink); }
:where([data-northline-tour]) .nl-volume, :where([data-northline-tour]) .nl-activity { border: 1px solid var(--nl-rule); border-radius: 9px; background: var(--nl-paper); }
:where([data-northline-tour]) .nl-volume { display: flex; flex-direction: column; padding: 15px 18px; }
:where([data-northline-tour]) .nl-chart-period { color: var(--nl-muted); font-size: 10px; }
:where([data-northline-tour]) .nl-legend { display: flex; gap: 14px; margin: 6px 0 8px; color: var(--nl-muted); font-size: 10px; }
:where([data-northline-tour]) .nl-legend span { display: flex; align-items: center; gap: 5px; }
:where([data-northline-tour]) .nl-chart-grid { display: grid; grid-template-columns: 21px 1fr; gap: 6px; margin-top: auto; }
:where([data-northline-tour]) .nl-axis { display: flex; flex-direction: column; justify-content: space-between; align-items: flex-end; height: 114px; padding: 7px 0 2px; font-size: 9px; }
:where([data-northline-tour]) .nl-plot { min-width: 0; }
:where([data-northline-tour]) .nl-plot svg { width: 100%; height: 120px; }
:where([data-northline-tour]) .nl-ticks { display: flex; justify-content: space-between; font-size: 9px; }

:where([data-northline-tour]) .nl-network { display: flex; flex-direction: column; justify-content: space-between; border-radius: 9px; }
:where([data-northline-tour]) .nl-network .nl-panel-head { padding: 15px 18px 4px; }
:where([data-northline-tour]) .nl-network .nl-map-surface { position: relative; margin: 3px 12px; }
:where([data-northline-tour]) .nl-map-surface svg { width: 100%; height: 131px; }
:where([data-northline-tour]) .nl-flight-strip { display: flex; align-items: center; justify-content: space-between; min-height: 48px; padding: 0 16px; background: #1d1e20; color: #fff; border-radius: 0 0 9px 9px; }
:where([data-northline-tour]) .nl-itinerary { display: flex; align-items: center; gap: 14px; }
:where([data-northline-tour]) .nl-itinerary > div { display: flex; flex-direction: column; }
:where([data-northline-tour]) .nl-itinerary b { font-size: 20px; line-height: 1; letter-spacing: -.6px; }
:where([data-northline-tour]) .nl-itinerary span { color: #c6c7ca; font-size: 10px; margin-top: 3px; }
:where([data-northline-tour]) .nl-itinerary svg { color: #f5f5f5; }
:where([data-northline-tour]) .nl-consignment { display: grid; justify-items: end; gap: 3px; }
:where([data-northline-tour]) .nl-consignment strong { color: #ffffff; font: 650 12px/1.2 var(--nl-mono); }
:where([data-northline-tour]) .nl-network .nl-status { color: #dedfe1; font-size: 10px; }

:where([data-northline-tour]) .nl-activity .nl-panel-head { padding: 12px 16px 10px; }
:where([data-northline-tour]) .nl-table { width: 100%; table-layout: fixed; border-spacing: 0; text-align: left; }
:where([data-northline-tour]) .nl-table th { padding: 7px 9px; border-top: 1.5px solid var(--nl-ink); border-bottom: 1px solid var(--nl-rule); background: transparent; color: var(--nl-muted); font-size: 11px; font-weight: 600; }
:where([data-northline-tour]) .nl-table th:first-child, :where([data-northline-tour]) .nl-table td:first-child { padding-left: 12px; width: 15%; }
:where([data-northline-tour]) .nl-table th:nth-child(2) { width: 29%; }
:where([data-northline-tour]) .nl-table th:nth-child(3) { width: 22%; }
:where([data-northline-tour]) .nl-table th:nth-child(4) { width: 15%; }
:where([data-northline-tour]) .nl-table th:nth-child(5) { width: 19%; }
:where([data-northline-tour]) .nl-table td { height: 38px; padding: 5px 9px; font-size: 12px; white-space: nowrap; border-bottom: 1px solid var(--nl-rule); }
:where([data-northline-tour]) .nl-table tbody tr:last-child td { border-bottom: 0; }
:where([data-northline-tour]) .nl-table td:first-child { font-size: 12px; font-weight: 680; }
:where([data-northline-tour]) .nl-table td:nth-child(2) { font-weight: 625; }
:where([data-northline-tour]) .nl-table td:last-child { color: var(--nl-muted); font-size: 11px; }
:where([data-northline-tour]) .nl-route-arrow { padding: 0 3px; color: #66686e; }
:where([data-northline-tour]) .nl-lane-cell { display: flex; flex-direction: column; align-items: flex-start; gap: 4px; }
:where([data-northline-tour]) .nl-lane-meter { --meter: #626469; position: relative; width: min(94px, 95%); height: 2px; background: #d7d8da; }
:where([data-northline-tour]) .nl-lane-meter::before { content: ""; position: absolute; inset: 0; background: var(--meter); transform-origin: 0 50%; transform: scaleX(calc(var(--p) * var(--rows, 1))); }
:where([data-northline-tour]) .nl-lane-meter i { position: absolute; left: calc(var(--p) * var(--rows, 1) * 100%); top: 50%; width: 5px; height: 5px; margin: -2.5px; border-radius: 50%; background: var(--meter); }
:where([data-northline-tour]) .nl-lane-meter[data-status="delivered"] i { display: none; }
:where([data-northline-tour]) .nl-lane-meter[data-status="delayed"] { --meter: #44464b; }
:where([data-northline-tour]) .nl-table tr[data-tracked] td { background: #f2f3f5; }
:where([data-northline-tour]) .nl-table tr[data-tracked] .nl-lane-meter { --meter: var(--nl-accent); }
:where([data-northline-tour]) .nl-status { display: inline-flex; gap: 5px; align-items: center; font-size: 11px; font-weight: 650; }
:where([data-northline-tour]) .nl-status i { width: 6px; height: 6px; border-radius: 50%; background: currentColor; }
:where([data-northline-tour]) .nl-status-delivered { color: #35363a; }
:where([data-northline-tour]) .nl-status-delayed { color: #35363a; }
:where([data-northline-tour]) .nl-status-delayed i { border: 1.5px solid currentColor; border-radius: 1px; background: transparent; transform: rotate(45deg); }
:where([data-northline-tour]) .nl-network .nl-status-delivered i { background: #fff; }

:where([data-northline-tour]) [data-compact-surface] .nl-board { display: block; width: 100%; height: auto; min-width: 0; border-radius: 12px; }
:where([data-northline-tour]) [data-compact-surface] .nl-main { padding: 0 14px; }
:where([data-northline-tour]) [data-compact-surface] .nl-topline { height: 31px; }
:where([data-northline-tour]) [data-compact-surface] .nl-workspace strong { display: none; }
:where([data-northline-tour]) [data-compact-surface] .nl-workspace span { border: 0; padding: 0; font-size: 11px; }
:where([data-northline-tour]) [data-compact-surface] .nl-content { gap: 13px; padding-block: 15px; }
:where([data-northline-tour]) [data-compact-surface] .nl-title-row h1 { font-size: 26px; letter-spacing: -.95px; }
:where([data-northline-tour]) [data-compact-surface] .nl-title-row p { font-size: 11px; }
:where([data-northline-tour]) [data-compact-surface] .nl-date { font-size: 10px; gap: 4px; }
:where([data-northline-tour]) [data-compact-surface] .nl-date svg { width: 12px; }
:where([data-northline-tour]) [data-compact-surface] .nl-charts { grid-template-columns: 1fr; gap: 12px; }
:where([data-northline-tour]) [data-compact-surface] .nl-network .nl-panel-head { padding: 12px 14px 3px; }
:where([data-northline-tour]) [data-compact-surface] .nl-network .nl-map-surface { margin: 1px 8px; }
:where([data-northline-tour]) [data-compact-surface] .nl-network .nl-map-surface svg { height: 132px; }
:where([data-northline-tour]) [data-compact-surface] .nl-flight-strip { min-height: 48px; padding-inline: 14px; }
:where([data-northline-tour]) [data-compact-surface] .nl-itinerary b { font-size: 18px; }
:where([data-northline-tour]) [data-compact-surface] .nl-stats { gap: 3px; padding-block: 10px; }
:where([data-northline-tour]) [data-compact-surface] .nl-stat + .nl-stat { padding-left: 7px; }
:where([data-northline-tour]) [data-compact-surface] .nl-stat-label .nl-lift > span { gap: 3px; }
:where([data-northline-tour]) [data-compact-surface] .nl-stat-label svg { width: 11px; }
:where([data-northline-tour]) [data-compact-surface] .nl-stat-bottom { flex-direction: column; align-items: flex-start; gap: 3px; }
:where([data-northline-tour]) [data-compact-surface] .nl-stat-label, :where([data-northline-tour]) [data-compact-surface] .nl-stat-bottom > span { font-size: 10px; }
:where([data-northline-tour]) [data-compact-surface] .nl-stat-bottom strong { font-size: 24px; letter-spacing: -.8px; }
:where([data-northline-tour]) [data-compact-surface] .nl-volume { padding: 12px; }
:where([data-northline-tour]) [data-compact-surface] .nl-plot svg { height: 66px; }
:where([data-northline-tour]) [data-compact-surface] .nl-axis { height: 63px; padding-block: 3px 0; }
:where([data-northline-tour]) [data-compact-surface] .nl-panel-head h3 { font-size: 16px; }
:where([data-northline-tour]) [data-compact-surface] .nl-table th, :where([data-northline-tour]) [data-compact-surface] .nl-table td { font-size: 10.5px; padding-inline: 4px; }
:where([data-northline-tour]) [data-compact-surface] .nl-table th:first-child, :where([data-northline-tour]) [data-compact-surface] .nl-table td:first-child { width: 24%; }
:where([data-northline-tour]) [data-compact-surface] .nl-table th:nth-child(2) { width: 48%; }
:where([data-northline-tour]) [data-compact-surface] .nl-table th:nth-child(4) { width: 28%; }
:where([data-northline-tour]) [data-compact-surface] .nl-table :is(td, th):nth-child(3), :where([data-northline-tour]) [data-compact-surface] .nl-table :is(td, th):nth-child(5) { display: none; }
:where([data-northline-tour]) [data-compact-surface] .nl-table .nl-status { font-size: 10.5px; }

:where([data-northline-tour]) .nl-volume .nl-plot { --end-label-space: 34px; }
:where([data-northline-tour]) .nl-plot-face { position: relative; padding-right: var(--end-label-space); }
:where([data-northline-tour]) .nl-plot .nl-last-value {
  position: absolute;
  right: 0;
  display: grid;
  place-items: center;
  width: 30px;
  height: 18px;
  border-radius: 2px;
  background: var(--nl-ink);
  color: #ffffff;
  font: 700 10px/1 ui-monospace, Consolas, monospace;
  font-variant-numeric: tabular-nums;
  transform: translateY(-50%) scale(calc(1 + var(--handoff, 0) * .12));
  box-shadow: 0 0 0 calc(var(--handoff, 0) * 4px) #17181a20;
}
:where([data-northline-tour]) .nl-plot .nl-ticks { margin-right: var(--end-label-space); }
:where([data-northline-tour]) .nl-volume .nl-legend { color: var(--nl-muted); }
:where([data-northline-tour]) .nl-volume .nl-legend i { height: 2px; width: 14px; background: var(--nl-ink); }
:where([data-northline-tour]) .nl-volume .nl-legend span + span i { height: 0; background: none; border-top: 2px dashed #73767a; }
:where([data-northline-tour]) .nl-volume .nl-axis, :where([data-northline-tour]) .nl-volume .nl-ticks { color: var(--nl-muted); }

:where([data-northline-tour]) .nl-panel.nl-network {
  color: var(--nl-ink);
  background: #f1f2f3;
  box-shadow: inset 0 0 0 1px #dadbdd;
}
:where([data-northline-tour]) .nl-network .nl-panel-head h3 { color: var(--nl-ink); }
:where([data-northline-tour]) .nl-atlas-key {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--nl-muted);
  white-space: nowrap;
  font-size: 9px;
  font-weight: 650;
  letter-spacing: .45px;
}
:where([data-northline-tour]) .nl-network .nl-map-surface {
  overflow: hidden;
  background: #f1f2f3;
}
:where([data-northline-tour]) .nl-map-land { fill: #e3e4e5; stroke: #97999d; stroke-width: .7; stroke-linejoin: round; }
:where([data-northline-tour]) .nl-map-water { fill: #f1f2f3; stroke: #a2a4a7; stroke-width: .55; }
:where([data-northline-tour]) .nl-graticule { fill: none; stroke: #9b9da2; stroke-width: .55; opacity: .32; }
:where([data-northline-tour]) .nl-map-lane { stroke: #787b80; stroke-width: 1.25; stroke-linecap: round; }
:where([data-northline-tour]) .nl-hub-halo { fill: #f1f2f3; opacity: .9; }
:where([data-northline-tour]) .nl-hub-dot { fill: #383a3e; stroke: #f1f2f3; stroke-width: 1.1; }
:where([data-northline-tour]) .nl-map-hub[data-flight-destination] .nl-hub-dot { fill: #505258; }
:where([data-northline-tour]) .nl-map-hub text {
  fill: #222327;
  stroke: #f1f2f3;
  stroke-width: 2.5px;
  paint-order: stroke fill;
  stroke-linejoin: round;
  font: 700 9.5px/1 ui-monospace, Consolas, monospace;
  letter-spacing: .25px;
}
:where([data-northline-tour]) .nl-thread path { fill: none; stroke-linecap: round; }
:where([data-northline-tour]) .nl-thread-bed { stroke: #f9f9fa; stroke-width: 4; }
:where([data-northline-tour]) .nl-thread-ahead { stroke: var(--nl-accent); stroke-width: 1.6; stroke-dasharray: .018 .028; }
:where([data-northline-tour]) .nl-thread-run {
  stroke: var(--nl-accent);
  stroke-width: 2.6;
  stroke-dasharray: var(--flight-progress, 1) 2;
}
:where([data-northline-tour]) [data-layout="board"] .nl-thread-run {
  opacity: clamp(0, calc(var(--flight-progress, 0) * 100), 1);
}
:where([data-northline-tour]) .nl-flight-plane { opacity: var(--flight-visible, 0); }
:where([data-northline-tour]) .nl-plane-body {
  fill: var(--nl-accent);
  stroke: #fff;
  stroke-width: 2;
  stroke-linejoin: round;
  paint-order: stroke fill;
}
:where([data-northline-tour]) .nl-plane-mark { fill: #fff; }
:where([data-northline-tour]) .nl-map-hub[data-flight-destination] { --nl-arrival-green: #14834a; }
:where([data-northline-tour]) .nl-arrival-dot { fill: var(--nl-arrival-green); stroke: #ffffff; stroke-width: 1.2; opacity: var(--flight-arrived, 1); }
:where([data-northline-tour]) .nl-arrival-ring { display: none; }
:where([data-northline-tour]) [data-layout="board"] .nl-arrival-ring {
  display: inline;
  fill: none;
  stroke: var(--nl-arrival-green);
  stroke-width: 1.45;
  transform-box: fill-box;
  transform-origin: center;
  transform: scale(calc(.53 + var(--flight-pulse, 0) * 1.35));
  opacity: clamp(0, min(calc(var(--flight-pulse, 0) * 10), calc(1 - var(--flight-pulse, 0))), .92);
}
:where([data-northline-tour]) .nl-flight-status { display: inline-grid; align-items: center; }
:where([data-northline-tour]) .nl-flight-status > .nl-status { grid-area: 1 / 1; justify-self: start; }
:where([data-northline-tour]) .nl-flight-status .nl-status-in-transit,
:where([data-northline-tour]) [data-in-flight] .nl-flight-status .nl-status-delivered { display: none; }
:where([data-northline-tour]) [data-in-flight] .nl-flight-status .nl-status-in-transit { display: inline-flex; }

:where([data-northline-tour]) {
  color-scheme: light;
  font-family: "Manrope Variable", "Segoe UI", sans-serif;
  -webkit-font-smoothing: antialiased;
}

:where([data-northline-tour]).tour-player, :where([data-northline-tour]).tour-player *, :where([data-northline-tour]).tour-player *::before, :where([data-northline-tour]).tour-player *::after { box-sizing: border-box; }
:where([data-northline-tour]).tour-player {
  display: flex;
  flex-direction: column;
  height: 100vh;
  height: 100dvh;
  min-height: 230px;
  background: #e2e3e5;
}
:where([data-northline-tour]) .tour-stage {
  position: relative;
  isolation: isolate;
  flex: 1 1 0;
  min-height: 0;
  overflow: hidden;
  perspective-origin: 50% 50%;
  background: #e2e3e5;
}
:where([data-northline-tour]) .tour-sheet {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 1120px;
  height: 700px;
  transform-origin: 0 0;
  transform-style: preserve-3d;
  border-radius: 9px;
  box-shadow: 0 2px 4px #17181a12, 0 16px 35px -14px #17181a33;
}
:where([data-northline-tour]) .tour-stage[data-layout="board"] .tour-sheet { will-change: transform; }
:where([data-northline-tour]) .tour-stage[data-compact-surface] .tour-sheet {
  width: var(--portrait-width, 100%);
  height: auto;
}
:where([data-northline-tour]) .tour-lens {
  position: absolute;
  inset: 0;
  z-index: 10;
  pointer-events: none;
  opacity: var(--lens, 0);
  background: radial-gradient(ellipse at var(--focus-x, 50%) var(--focus-y, 49%), transparent 36%, #17181a12 100%);
}
:where([data-northline-tour]) .tour-lens::after {
  content: "";
  position: absolute;
  inset: 0;
  backdrop-filter: blur(2.7px);
  -webkit-backdrop-filter: blur(2.7px);
  mask-image: radial-gradient(ellipse at var(--focus-x, 50%) var(--focus-y, 49%), transparent 32%, #0005 70%, black 110%);
}
:where([data-northline-tour]) .nl-chart-trace {
  opacity: 0;
  stroke-dasharray: .14 1.2;
  stroke-dashoffset: var(--trace-offset, .14);
}
:where([data-northline-tour]) .tour-stage[data-layout="board"] .nl-chart-trace { opacity: var(--trace-opacity, 0); }
:where([data-northline-tour]) .tour-stage[data-layout="compact"] {
  overflow: auto;
  overscroll-behavior: contain;
  background: #fcfcfc;
}
:where([data-northline-tour]) .tour-stage[data-layout="compact"] .tour-sheet {
  position: relative;
  left: auto;
  top: auto;
  width: 100%;
  height: auto;
  border-radius: 0;
  box-shadow: none;
  transform-style: flat;
}
:where([data-northline-tour]) .tour-stage[data-layout="overview"] { display: grid; place-items: center; }
:where([data-northline-tour]) .tour-stage[data-layout="overview"] .tour-sheet {
  position: relative;
  top: auto;
  left: auto;
  zoom: var(--rest-fit, 1);
  transform-style: flat;
}
:where([data-northline-tour]) .tour-stage:not([data-layout="board"]) .tour-lens { display: none; }
:where([data-northline-tour]) .tour-stage:not([data-layout="board"]) .nl-board,
:where([data-northline-tour]) .tour-stage:not([data-layout="board"]) .nl-board * { transform-style: flat; }`
