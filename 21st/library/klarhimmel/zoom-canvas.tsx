/// <reference path="../css.d.ts" />
import { useCallback, useEffect, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode, type Ref } from 'react';
import { cn } from '../lib/utils';
import {
  DEFAULT_ASPECT, IDENTITY, MIN_PICTURE, cameraAt, cardAt, ease, layoutLevel, levelBox, pictureRadius, planFlight, resolvePath, within, worthDrawing,
  type Aff, type Cam, type Flight,
} from './zoom-canvas.maths';
import './zoom-canvas.css';

export { fitColumns } from './zoom-canvas.maths';

/** One card. With `items` its picture is the level they make; without, the host's `picture` (drawn at the panel's size) or its name. */
export interface ZoomItem { id: string; title: string; items?: ZoomItem[]; picture?: ReactNode }

/** What a host can do with a canvas it holds a ref to. Paths are ids from the top, `[]` is the top level. */
export interface ZoomCanvasHandle {
  /** Fly down or up to the level or card at a path, one flight; false when it was not there or the camera was already moving. */
  flyTo: (path: string[]) => Promise<boolean>;
  /** One level out. */
  out: () => Promise<boolean>;
  /** The top level. */
  home: () => Promise<boolean>;
  /** Where the camera rests (the last rest while it moves). */
  readonly path: string[];
}

export interface ZoomCanvasProps {
  items: ZoomItem[];
  /** Names the region for assistive tech. */
  label: string;
  /** Where the camera starts. */
  defaultPath?: string[];
  /** The camera has come to rest on a level or card: the nodes from the top to it (empty on the top level). The host draws its
   *  breadcrumb from this. */
  onRest?: (path: ZoomItem[]) => void;
  /** Laid over the panel while the camera rests on a path that returns something (a leaf's real page, say). Esc still flies out. */
  renderOverlay?: (path: ZoomItem[]) => ReactNode;
  /** The panel's corner radius in px; every picture on the way in has the same corners once it fills the panel. */
  radius?: number;
  /** Picture width over height; 16:10 like the directory's cards. A panel taller than that shows pictures as tall as the panel. */
  aspect?: number;
  /** One flight, in ms (none under reduced motion). */
  duration?: number;
  /** A picture smaller than this on screen is left plain. */
  minPicture?: number;
  className?: string;
  style?: CSSProperties;
  ref?: Ref<ZoomCanvasHandle>;
}

/** How much pinch (wheel with ctrl or meta, as a trackpad pinch arrives) makes one step in or out: a pinch is a step, never a zoom. */
const PINCH_STEP = 36;
const SEP = '\u0001';
const key = (ids: readonly string[]) => ids.join(SEP);
const PANEL = 'var(--kh-panel-bg, var(--kh-surface))';

interface Seen { cam: Cam; view: { W: number; H: number } }
interface Scene {
  W: number; H: number; aspect: number; radius: number; minPicture: number;
  seen: Seen[];
  register: (path: string[], el: HTMLElement | null) => void;
}

/** A level: W by H laid out by the maths, each card absolutely placed so the camera and the markup agree to the pixel. */
function Level({ items, path, aff, scene, live, onOpen }: { items: ZoomItem[]; path: string[]; aff: Aff; scene: Scene; live: boolean; onOpen?: (id: string) => void }) {
  const { W, H, aspect, radius } = scene;
  const lay = useMemo(() => layoutLevel(items.length, W, H, aspect), [items.length, W, H, aspect]);
  const box = levelBox(W, H, aspect);
  return (
    <ul className="relative m-0 list-none p-0" style={{ width: W, height: live ? lay.height : Math.max(lay.height, box.H) }}>
      {items.map((item, i) => {
        const b = lay.boxes[i]!, pic = lay.pictures[i]!;
        const ids = [...path, item.id];
        const child = within(aff, pic, W);
        const drawn = scene.seen.some((s) => worthDrawing(pic, aff, s.cam, s.view, scene.minPicture));
        const k = pic.w / W;
        return (
          <li key={item.id} className="absolute m-0 min-w-0 p-0" style={{ left: b.x, top: b.y, width: b.w, height: b.h }}>
            <article className="group relative flex h-full flex-col rounded-kh-lg border border-kh-line bg-kh-surface p-[6px] transition-colors duration-(--kh-dur) hover:border-kh-line-strong">
              <div ref={(el) => scene.register(ids, el)} className="kh-zoom-pic shrink-0" style={{ width: pic.w, height: pic.h, borderRadius: pictureRadius(radius, pic.w, W) }}>
                {drawn && (
                  <div inert aria-hidden className="pointer-events-none absolute left-0 top-0 origin-top-left overflow-clip" style={{ width: box.W, height: box.H, transform: `scale(${k})`, background: PANEL }}>
                    {item.items?.length
                      ? <Level items={item.items} path={ids} aff={child} scene={scene} live={false} />
                      : (item.picture ?? <Plain title={item.title} />)}
                  </div>
                )}
              </div>
              <div className="flex h-[33px] min-w-0 items-center px-1.5">
                <button type="button" tabIndex={live ? 0 : -1} onClick={live ? () => onOpen?.(item.id) : undefined}
                  className="min-w-0 truncate rounded-kh-sm text-kh-small font-medium text-kh-ink after:absolute after:inset-0 after:content-[''] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--kh-focus)">
                  {item.title}
                </button>
              </div>
            </article>
          </li>
        );
      })}
    </ul>
  );
}

/** A leaf with no picture of its own: its name, large, on the panel. */
function Plain({ title }: { title: string }) {
  return <div className="flex h-full w-full items-center justify-center p-[10%] text-center text-kh-ink" style={{ fontSize: 56, fontWeight: 600, lineHeight: 1.1 }}>{title}</div>;
}

const levelOf = (items: ZoomItem[], ids: string[]): ZoomItem[] => {
  const hit = resolvePath(items, ids);
  return (hit && hit.length ? hit[hit.length - 1]!.items : items) ?? [];
};

/** The library as nested cards, each card's picture the level it opens, drawn live and scaled in. A click (or Enter) flies the camera one
 *  level into a card, Esc, a pinch out or `out()` flies back, and it always rests on a whole level at scale 1, so text stays sharp at any
 *  depth: the camera is rooted on the level it rests on, and re-rooted when it lands. It steps level by level and never pans or zooms
 *  freely. The host draws leaves (`picture`), the breadcrumb (`onRest`) and the page a leaf opens (`renderOverlay`). Give it a height. */
export function ZoomCanvas({ items, label, defaultPath, onRest, renderOverlay, radius = 14, aspect = DEFAULT_ASPECT, duration = 520, minPicture = MIN_PICTURE, className, style, ref }: ZoomCanvasProps) {
  const view = useRef<HTMLDivElement>(null);
  const world = useRef<HTMLDivElement>(null);
  const wrap = useRef<HTMLElement>(null);
  const [size, setSize] = useState<{ W: number; H: number } | null>(null);
  const [at, setAt] = useState<string[]>(() => defaultPath ?? []);
  const [flight, setFlight] = useState<(Flight & { from: string[]; to: string[]; resolve: (ok: boolean) => void }) | null>(null);
  const pictures = useRef(new Map<string, HTMLElement>());
  const scrollNext = useRef(0);
  const focusNext = useRef(false);
  const pinch = useRef({ sum: 0, at: 0 });

  // The latest of everything the handlers read, so they are stable.
  const now = { items, at, size, aspect, flight, onRest, duration };
  const live = useRef(now);
  live.current = now;

  useLayoutEffect(() => {
    const el = view.current;
    if (!el) return;
    const measure = () => setSize((was) => (was && was.W === el.clientWidth && was.H === el.clientHeight ? was : { W: el.clientWidth, H: el.clientHeight }));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const flyTo = useCallback((to: string[]) => new Promise<boolean>((resolve) => {
    const { items, at, size, aspect, flight } = live.current;
    if (!size || flight || to.length === at.length && to.every((id, i) => id === at[i])) return resolve(!flight && !!size);
    if (!resolvePath(items, to)) return resolve(false);
    const plan = planFlight(items, at, to, size.W, size.H, { aspect, scroll: view.current?.scrollTop ?? 0 });
    if (!plan) return resolve(false);
    setFlight({ ...plan, from: at, to, resolve });
  }), []);
  const out = useCallback(() => flyTo(live.current.at.slice(0, -1)), [flyTo]);
  useImperativeHandle(ref, () => ({ flyTo, out, home: () => flyTo([]), get path() { return live.current.at; } }), [flyTo, out]);

  const apply = (c: Cam | null) => { if (world.current) world.current.style.transform = c ? `translate(${c.x}px, ${c.y}px) scale(${c.k})` : 'none'; };

  // A flight: the camera moves from where it was to the target level, then the target becomes the root and the camera is at rest.
  useLayoutEffect(() => {
    const f = flight, sz = live.current.size, v = view.current;
    if (!f || !sz || !v) return;
    v.style.overflow = 'hidden';
    v.scrollTop = 0;
    apply(f.start);
    // Rings: those of the pictures we fly into fade out as we arrive; those of the one we fly out of fade in as we leave.
    const ring = (ids: string[], on: boolean) => { const out: HTMLElement[] = []; for (let i = f.root.length + 1; i <= ids.length; i++) { const el = pictures.current.get(key(ids.slice(0, i))); if (el) { if (on) el.setAttribute('data-landing', ''); out.push(el); } } return out; };
    const marked = ring(f.to, true);
    const leaving = ring(f.from, true);
    requestAnimationFrame(() => requestAnimationFrame(() => { for (const el of leaving) el.removeAttribute('data-landing'); }));
    const reduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ms = reduced ? 0 : live.current.duration;
    const t0 = performance.now();
    let raf = 0;
    const land = () => {
      apply(f.end);
      // The picture the camera has come to, measured as it lands, for a host that wants to see it fill the panel (and for tests).
      const el = f.to.length > f.root.length ? pictures.current.get(key(f.to)) : undefined;
      if (el && wrap.current) {
        const r = el.getBoundingClientRect(), vr = v.getBoundingClientRect();
        const radiusPx = (parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0) * (r.width / el.offsetWidth);
        wrap.current.dispatchEvent(new CustomEvent('kh-zoom-land', { detail: { path: f.to, picture: r, view: vr, radius: radiusPx } }));
      }
      scrollNext.current = f.endScroll;
      focusNext.current = true;
      setAt(f.to);
      setFlight(null);
      f.resolve(true);
    };
    const step = (t: number) => {
      const p = ms ? Math.min(1, (t - t0) / ms) : 1;
      if (p >= 1) return land();
      apply(cameraAt(f.start, f.end, ease(p), sz.W, sz.H));
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => { cancelAnimationFrame(raf); for (const el of [...marked, ...leaving]) el.removeAttribute('data-landing'); };
  }, [flight]);

  // At rest: the level is the root at scale 1 (sharp), scrolls if it is taller than the panel, and the host is told.
  useLayoutEffect(() => {
    const v = view.current;
    if (flight || !size || !v) return;
    apply(null);
    v.style.overflow = '';
    v.scrollTop = scrollNext.current;
    scrollNext.current = 0;
    if (focusNext.current) { focusNext.current = false; v.focus({ preventScroll: true }); }
    live.current.onRest?.(resolvePath(live.current.items, at) ?? []);
  }, [at, !!size, !flight]); // eslint-disable-line react-hooks/exhaustive-deps

  const step = (dy: number, x: number, y: number) => {
    if (live.current.flight) return;
    const t = performance.now();
    if (t - pinch.current.at > 220) pinch.current.sum = 0;
    pinch.current = { sum: pinch.current.sum + dy, at: t };
    if (pinch.current.sum <= -PINCH_STEP) {
      pinch.current.sum = 0;
      const { items, at, size, aspect } = live.current, v = view.current;
      if (!size || !v) return;
      const kids = levelOf(items, at), r = v.getBoundingClientRect();
      const i = cardAt(layoutLevel(kids.length, size.W, size.H, aspect), x - r.left, y - r.top, v.scrollTop);
      if (i >= 0) void flyTo([...at, kids[i]!.id]);
    } else if (pinch.current.sum >= PINCH_STEP) { pinch.current.sum = 0; void out(); }
  };
  // A pinch is a step; two-finger scroll still scrolls a level taller than the panel.
  useEffect(() => {
    const el = view.current;
    if (!el) return;
    const wheel = (e: WheelEvent) => { if (e.ctrlKey || e.metaKey) { e.preventDefault(); step(e.deltaY, e.clientX, e.clientY); } };
    el.addEventListener('wheel', wheel, { passive: false });
    return () => el.removeEventListener('wheel', wheel);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== 'Escape' || e.defaultPrevented || !live.current.at.length || (e.target as Element).closest('input, textarea, select, [role="dialog"]')) return;
    e.preventDefault();
    void out();
  };

  const register = useCallback((ids: string[], el: HTMLElement | null) => { if (el) pictures.current.set(key(ids), el); else pictures.current.delete(key(ids)); }, []);

  const rootIds = flight ? flight.root : at;
  const rootItems = useMemo(() => levelOf(items, rootIds), [items, key(rootIds)]); // eslint-disable-line react-hooks/exhaustive-deps
  const scene: Scene | null = useMemo(() => {
    if (!size) return null;
    const lay = layoutLevel(rootItems.length, size.W, size.H, aspect);
    const seen: Seen[] = flight
      ? [flight.start, cameraAt(flight.start, flight.end, 0.5, size.W, size.H), flight.end].map((cam) => ({ cam, view: size }))
      : [{ cam: { x: 0, y: 0, k: 1 }, view: { W: size.W, H: Math.max(size.H, lay.height) } }];
    return { W: size.W, H: size.H, aspect, radius, minPicture, seen, register };
  }, [size, rootItems, aspect, radius, minPicture, flight, register]);

  const here = resolvePath(items, at) ?? [];
  const rootNode = resolvePath(items, rootIds)?.at(-1);
  const leaf = !!rootNode && !rootNode.items?.length;
  const overlay = !flight && size && renderOverlay && at.length ? renderOverlay(here) : null;
  const title = here.length ? here[here.length - 1]!.title : label;

  return (
    <section ref={wrap} aria-label={label} data-zoom-path={at.join('/')} onKeyDown={onKeyDown}
      className={cn('relative min-h-0 overflow-hidden', className)} style={size ? { ...style, borderRadius: radius } : style}>
      <div ref={view} tabIndex={-1} className="kh-zoom-view absolute inset-0 touch-pan-y overflow-y-auto overflow-x-hidden bg-[var(--kh-panel-bg,var(--kh-surface))]">
        <div ref={world} className="relative origin-top-left" style={{ width: size?.W, height: size ? layoutLevel(rootItems.length, size.W, size.H, aspect).height : undefined }}>
          {scene && (leaf
            ? <div className="overflow-clip" style={{ width: scene.W, height: scene.H }}>{rootNode!.picture ?? <Plain title={rootNode!.title} />}</div>
            : <Level items={rootItems} path={rootIds} aff={IDENTITY} scene={scene} live={!flight} onOpen={(id) => void flyTo([...at, id])} />)}
        </div>
      </div>
      {overlay && <div className="absolute inset-0 z-10 overflow-y-auto" style={{ background: PANEL }}>{overlay}</div>}
      <p className="kh-zoom-sr" role="status" aria-live="polite">{flight ? '' : title}</p>
    </section>
  );
}
