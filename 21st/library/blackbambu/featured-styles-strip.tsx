"use client";

import { useEffect, useId, useRef, useState, type CSSProperties } from "react";

export type FeaturedStyle = { id: string; title: string; color: string; accent: string; atlasIndex: number };

export const featuredMaterialStyles: readonly FeaturedStyle[] = [
  { id: "01", title: "Stone", color: "#b98d80", accent: "#273934", atlasIndex: 0 },
  { id: "02", title: "Glass", color: "#204dbc", accent: "#74e5d8", atlasIndex: 1 },
  { id: "03", title: "Tile", color: "#e87a68", accent: "#f0e6cc", atlasIndex: 2 },
  { id: "04", title: "Wood", color: "#8e4d27", accent: "#dfb879", atlasIndex: 3 },
  { id: "05", title: "Fresh fruit", color: "#ea574d", accent: "#e7ed6f", atlasIndex: 4 },
  { id: "06", title: "Crystals", color: "#683da6", accent: "#92e7df", atlasIndex: 5 },
];

export type FeaturedStylesStripProps = {
  items?: readonly FeaturedStyle[];
  /** Optional 3:2 photograph atlas: six square cells, left to right, top to bottom. */
  atlasSrc?: string;
  /** Constant pixels per second; default 18, independent of refresh rate. */
  speed?: number;
  autoPlay?: boolean;
  className?: string;
  title?: string;
  caption?: string;
};

/** An infinite, draggable image strip. No dependencies beyond React. */
export function FeaturedStylesStrip({ items = featuredMaterialStyles, atlasSrc, speed = 18, autoPlay = true, className = "", title = "Featured — Styles", caption = "A personal selection. A distinct point of view." }: FeaturedStylesStripProps) {
  const uid = useId();
  const rootRef = useRef<HTMLElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const controls = useRef<{ step: (direction: number) => void } | null>(null);
  const [paused, setPaused] = useState(!autoPlay);
  const [reducedMotion, setReducedMotion] = useState(false);
  const pixelSpeed = Number.isFinite(speed) ? Math.max(1, speed) : 18;

  useEffect(() => {
    const viewport = viewportRef.current;
    const root = rootRef.current;
    if (!viewport || !root || items.length === 0) return;
    const track = viewport.querySelector<HTMLElement>(".wfs-track")!;
    const group = viewport.querySelector<HTMLElement>(".wfs-group")!;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let groupWidth = group.getBoundingClientRect().width;
    let animation: Animation | null = null;
    let resumeTimer = 0;
    let settleTimer = 0;
    let writtenScroll = -1;
    let inView = false;
    let hovering = viewport.matches(":hover") && window.matchMedia("(hover: hover)").matches;
    let focused = root.contains(document.activeElement);
    let pointer: { id: number; x: number; y: number; scroll: number; mouse: boolean } | null = null;

    function normalize(position: number) { return groupWidth > 0 ? groupWidth + ((position % groupWidth) + groupWidth) % groupWidth : 0; }
    function write(position: number) { viewport!.scrollLeft = position; writtenScroll = viewport!.scrollLeft; }
    function visualPosition() { return viewport!.scrollLeft + (groupWidth > 0 && animation ? (Number(animation.currentTime ?? 0) * pixelSpeed / 1000) % groupWidth : 0); }
    function stop() {
      window.clearTimeout(resumeTimer);
      if (!animation) return;
      const position = visualPosition();
      animation.cancel(); animation = null;
      write(normalize(position));
    }
    function start() {
      window.clearTimeout(resumeTimer);
      if (animation || !inView || document.hidden || pointer || hovering || focused || paused || preference.matches || groupWidth <= 0) return;
      const offset = normalize(viewport!.scrollLeft) - groupWidth;
      write(groupWidth);
      // Composited movement; no per-frame layout reads, scroll writes, or React updates.
      animation = track.animate([{ transform: "translate3d(0,0,0)" }, { transform: `translate3d(${-groupWidth}px,0,0)` }], { duration: groupWidth / pixelSpeed * 1000, iterations: Infinity, easing: "linear" });
      animation.currentTime = offset / pixelSpeed * 1000;
    }
    function resumeLater() { window.clearTimeout(resumeTimer); resumeTimer = window.setTimeout(start, 2500); }
    function settle() { window.clearTimeout(settleTimer); if (!pointer && !animation) write(normalize(viewport!.scrollLeft)); }
    function onScroll() {
      if (Math.abs(viewport!.scrollLeft - writtenScroll) < 1) return;
      writtenScroll = -1; stop(); window.clearTimeout(settleTimer);
      settleTimer = window.setTimeout(settle, 180); resumeLater();
    }
    function step(direction: number) { stop(); write(normalize(viewport!.scrollLeft + direction * groupWidth / items.length)); resumeLater(); }
    function onPointerDown(event: PointerEvent) {
      if (!event.isPrimary || event.button !== 0) return;
      stop(); window.clearTimeout(settleTimer);
      pointer = { id: event.pointerId, x: event.clientX, y: event.clientY, scroll: viewport!.scrollLeft, mouse: event.pointerType === "mouse" };
      if (pointer.mouse) { event.preventDefault(); viewport!.setPointerCapture(event.pointerId); viewport!.dataset.dragging = "true"; }
    }
    function onPointerMove(event: PointerEvent) {
      if (pointer?.id === event.pointerId && pointer.mouse) write(pointer.scroll - (event.clientX - pointer.x));
    }
    function onPointerUp(event: PointerEvent) {
      if (pointer?.id !== event.pointerId) return;
      const tap = Math.hypot(event.clientX - pointer.x, event.clientY - pointer.y) < 8;
      if (viewport!.hasPointerCapture(event.pointerId)) viewport!.releasePointerCapture(event.pointerId);
      pointer = null; delete viewport!.dataset.dragging;
      if (tap && !preference.matches) setPaused((value) => !value);
      settleTimer = window.setTimeout(settle, 180); resumeLater();
    }
    function onPointerCancel() { pointer = null; delete viewport!.dataset.dragging; resumeLater(); }
    function onPointerEnter(event: PointerEvent) { if (event.pointerType === "mouse") { hovering = true; stop(); } }
    function onPointerLeave() { hovering = false; resumeLater(); }
    function onFocusIn() { focused = true; stop(); }
    function onFocusOut(event: FocusEvent) { if (!root!.contains(event.relatedTarget as Node | null)) { focused = false; resumeLater(); } }
    function onWheel() { stop(); resumeLater(); }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === " ") { event.preventDefault(); if (!preference.matches) setPaused((value) => !value); }
      else if (event.key === "ArrowLeft" || event.key === "ArrowRight") { event.preventDefault(); step(event.key === "ArrowLeft" ? -1 : 1); }
      else if (event.key === "Home" || event.key === "End") { event.preventDefault(); stop(); write(groupWidth + (event.key === "End" ? groupWidth - groupWidth / items.length : 0)); }
    }
    function onVisibility() { if (document.hidden) stop(); else start(); }
    function onPreference() { setReducedMotion(preference.matches); if (preference.matches) stop(); else start(); }

    controls.current = { step };
    onPreference(); write(normalize(viewport.scrollLeft));
    const resizeObserver = new ResizeObserver(() => {
      const width = group.getBoundingClientRect().width;
      if (width > 0 && width !== groupWidth) {
        const progress = groupWidth > 0 ? (normalize(visualPosition()) - groupWidth) / groupWidth : 0;
        stop(); groupWidth = width; write(groupWidth * (1 + progress)); start();
      }
    });
    resizeObserver.observe(group);
    const intersectionObserver = new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; if (inView) start(); else stop(); });
    intersectionObserver.observe(viewport);
    viewport.addEventListener("scroll", onScroll, { passive: true });
    viewport.addEventListener("scrollend", settle, { passive: true });
    viewport.addEventListener("pointerdown", onPointerDown);
    viewport.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    window.addEventListener("pointercancel", onPointerCancel, { passive: true });
    viewport.addEventListener("pointerenter", onPointerEnter, { passive: true });
    viewport.addEventListener("pointerleave", onPointerLeave, { passive: true });
    root.addEventListener("focusin", onFocusIn);
    root.addEventListener("focusout", onFocusOut);
    viewport.addEventListener("wheel", onWheel, { passive: true });
    viewport.addEventListener("keydown", onKeyDown);
    document.addEventListener("visibilitychange", onVisibility);
    preference.addEventListener("change", onPreference);

    return () => {
      stop(); controls.current = null;
      window.clearTimeout(resumeTimer); window.clearTimeout(settleTimer);
      resizeObserver.disconnect(); intersectionObserver.disconnect();
      viewport.removeEventListener("scroll", onScroll); viewport.removeEventListener("scrollend", settle);
      viewport.removeEventListener("pointerdown", onPointerDown); viewport.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp); window.removeEventListener("pointercancel", onPointerCancel);
      viewport.removeEventListener("pointerenter", onPointerEnter); viewport.removeEventListener("pointerleave", onPointerLeave);
      root.removeEventListener("focusin", onFocusIn); root.removeEventListener("focusout", onFocusOut);
      viewport.removeEventListener("wheel", onWheel); viewport.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("visibilitychange", onVisibility); preference.removeEventListener("change", onPreference);
    };
  }, [items.length, pixelSpeed, paused]);

  return <section ref={rootRef} className={`wfs ${className}`} aria-labelledby={`${uid}-heading`}>
    <style>{featuredStylesCSS}</style>
    {atlasSrc ? <svg width="0" height="0" aria-hidden="true" focusable="false" style={{ position: "absolute" }}><defs><image id={`${uid}-atlas`} href={atlasSrc} width="1536" height="1024" /></defs></svg> : null}
    <header className="wfs-header"><h2 id={`${uid}-heading`}>{title}</h2><span>{items.length ? "01" : "00"}—{String(items.length).padStart(2, "0")}</span></header>
    {items.length === 0 ? <p className="wfs-empty">Add a style to begin.</p> : <>
      <p id={`${uid}-instructions`} className="wfs-sr">{items.length} material studies. Swipe, drag, or use Left and Right arrow keys to browse. Home and End jump to the first and last study. Space or a tap toggles automatic movement. Hovering or moving keyboard focus inside pauses movement. Reduced motion disables automatic movement.</p>
      <div ref={viewportRef} className="wfs-window" role="region" aria-roledescription="carousel" aria-label="Featured material styles" aria-describedby={`${uid}-instructions`} tabIndex={0} style={{ "--wfs-count": items.length, "--wfs-mobile-visible": Math.min(2, items.length), "--wfs-desktop-visible": Math.min(5, items.length) } as CSSProperties}>
        <div className="wfs-track">
          {[0, 1, 2].map((copy) => <div className="wfs-group" key={copy} aria-hidden={copy !== 1 ? true : undefined}>
            {items.map((item, index) => {
              const cell = Math.max(0, Math.min(5, Math.floor(item.atlasIndex)));
              return <figure className="wfs-frame" key={item.id} role="group" aria-roledescription={copy === 1 ? "slide" : undefined} aria-label={copy === 1 ? `${index + 1} of ${items.length}: ${item.title}` : undefined}>
                {atlasSrc ? <svg viewBox={`${(cell % 3) * 512} ${Math.floor(cell / 3) * 512} 512 512`} preserveAspectRatio="xMidYMid slice" role={copy === 1 ? "img" : undefined} aria-label={copy === 1 ? `${item.title} material study` : undefined}><use href={`#${uid}-atlas`} /></svg>
                  : <div className={`wfs-art wfs-art-${index % 3}`} style={{ "--wfs-color": item.color, "--wfs-accent": item.accent } as CSSProperties} role={copy === 1 ? "img" : undefined} aria-label={copy === 1 ? `Generated color study for ${item.title}` : undefined}><i /><b /></div>}
                <figcaption><span>{item.id}</span><span>{item.title}</span></figcaption>
              </figure>;
            })}
          </div>)}
        </div>
      </div>
      <div className="wfs-bottom"><p>{caption}</p><div className="wfs-controls" role="group" aria-label="Carousel controls">
        <button type="button" onClick={() => controls.current?.step(-1)} aria-label="Previous style"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M15 10H5m5-5-5 5 5 5" /></svg></button>
        <button className="wfs-toggle" type="button" disabled={reducedMotion} aria-pressed={paused || reducedMotion} aria-label={reducedMotion ? "Automatic movement disabled by reduced motion" : paused ? "Resume automatic movement" : "Pause automatic movement"} onClick={() => setPaused((value) => !value)}>{reducedMotion ? "Still" : paused ? "Play" : "Pause"}</button>
        <button type="button" onClick={() => controls.current?.step(1)} aria-label="Next style"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 10h10m-5-5 5 5-5 5" /></svg></button>
      </div><span className="wfs-credit">Material studies / Vol. 01</span></div>
    </>}
  </section>;
}

const featuredStylesCSS = `
.wfs{box-sizing:border-box;--wfs-ink:#f3f1eb;--wfs-muted:#a6a6a3;--wfs-line:#383838;background:#0b0b0b;color:var(--wfs-ink);color-scheme:dark;isolation:isolate;width:100%;min-width:0;padding:30px 0;font-family:ui-monospace,SFMono-Regular,Consolas,monospace}.wfs *,.wfs *:before,.wfs *:after{box-sizing:border-box}.wfs h2,.wfs p,.wfs figure{margin:0}.wfs-header{display:flex;align-items:center;justify-content:space-between;gap:24px;padding:0 32px 26px}.wfs-header h2,.wfs-header>span,.wfs-bottom{font-size:10px;line-height:1.7;font-weight:400;letter-spacing:.07em;text-transform:uppercase;color:var(--wfs-muted)}
.wfs-window{--wfs-visible:var(--wfs-mobile-visible);overflow-x:auto;overscroll-behavior-x:contain;scrollbar-width:none;scroll-behavior:auto;touch-action:pan-x pan-y;user-select:none;-webkit-user-select:none;cursor:grab;min-width:0}.wfs-window::-webkit-scrollbar{display:none}.wfs-window[data-dragging=true]{cursor:grabbing}.wfs-track{display:flex;width:calc(300% * var(--wfs-count) / var(--wfs-visible))}.wfs-group{display:grid;grid-template-columns:repeat(var(--wfs-count),minmax(0,1fr));flex:none;width:calc(100% / 3)}.wfs-frame{position:relative;aspect-ratio:9/16;overflow:hidden;background:#202020;pointer-events:none}.wfs-frame>svg{position:absolute;inset:0;display:block;width:100%;height:100%;overflow:hidden}.wfs-frame figcaption{position:absolute;inset:auto 0 0;padding:42px 14px 14px;background:linear-gradient(transparent,#000c);display:flex;justify-content:space-between;align-items:end;gap:10px;font-size:9px;line-height:1.5;text-transform:uppercase;letter-spacing:.07em;color:#fff}.wfs-frame figcaption span:last-child{text-align:right}
.wfs-bottom{padding:20px 32px 0;display:flex;align-items:center;justify-content:space-between;gap:24px;flex-wrap:wrap;font-size:9px}.wfs-controls{display:flex;gap:4px}.wfs-controls button{display:grid;place-items:center;width:44px;min-height:44px;background:transparent;border:1px solid var(--wfs-line);color:var(--wfs-ink);font:inherit;cursor:pointer;padding:8px;transition:background 180ms}.wfs-controls .wfs-toggle{width:64px}.wfs-controls button:disabled{opacity:.65;cursor:default}.wfs-controls button:hover:not(:disabled){background:#222}.wfs-controls svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.25}.wfs :is(button,[tabindex]):focus-visible{outline:2px solid var(--wfs-ink);outline-offset:-3px}.wfs-sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}.wfs-empty{padding:50px 32px;color:var(--wfs-muted);font-size:12px}
.wfs-art,.wfs-art i,.wfs-art b{position:absolute;inset:0;display:block}.wfs-art{background:linear-gradient(145deg,var(--wfs-color),var(--wfs-accent));overflow:hidden}.wfs-art-0 i{inset:10% -35% 25% 18%;border-radius:50%;background:repeating-radial-gradient(ellipse at 35% 30%,transparent 0 10px,var(--wfs-accent) 11px 18px,var(--wfs-color) 19px 26px);transform:rotate(-28deg)}.wfs-art-0 b{inset:65% -20% -5%;transform:rotate(-18deg);background:var(--wfs-color);border-top:2px solid var(--wfs-accent)}.wfs-art-1 i{inset:12% 13%;border-radius:45% 45% 8% 8%;border:1px solid #ffffffa3;background:linear-gradient(90deg,#fff9,transparent 20%,#0005 60%,#fff9)}.wfs-art-1 b{inset:40% -30% 18% 32%;border-radius:50%;border:1px solid #fff8;background:conic-gradient(var(--wfs-accent),#fff8,var(--wfs-color),var(--wfs-accent))}.wfs-art-2 i{inset:-25%;background:conic-gradient(var(--wfs-color) 25%,var(--wfs-accent) 0 50%,#263e39 0 75%,var(--wfs-accent) 0);background-size:90px 90px;transform:rotate(18deg)}
@media(min-width:600px){.wfs-window{--wfs-visible:var(--wfs-desktop-visible)}}@media(max-width:599px){.wfs-header{padding:0 16px 20px}.wfs-bottom{padding:18px 16px 0;gap:18px}.wfs-bottom>p{width:100%}.wfs-credit{margin-left:auto;font-size:8px}.wfs-frame figcaption{padding:36px 10px 10px;font-size:8px}.wfs-header h2{font-size:9px}}
@media(prefers-reduced-motion:reduce){.wfs-controls button{transition:none}}
`;
