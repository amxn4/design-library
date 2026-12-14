"use client";

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";

export type Moodboard = {
  id: string;
  title: string;
  material: "stone" | "glass" | "tile" | "wood" | "fruit" | "crystal";
  direction: string;
  description: string;
  /** Zero-based cell in a 3-column, 2-row photographic atlas, if supplied. */
  atlasIndex: number;
};

export const materialMoodboards: readonly Moodboard[] = [
  { id: "01", title: "Stone", material: "stone", atlasIndex: 0, direction: "Mineral / Vein / Weight", description: "Warm travertine and dark basalt. A study in quiet mass, imperfect surfaces, and the lines left by time." },
  { id: "02", title: "Glass", material: "glass", atlasIndex: 1, direction: "Clarity / Refraction / Color", description: "Cobalt, amber, and clear cyan. Light passes through familiar forms and becomes a material of its own." },
  { id: "03", title: "Tile", material: "tile", atlasIndex: 2, direction: "Glaze / Rhythm / Geometry", description: "Emerald, coral, and ivory. Repetition finds its character in a handmade edge and the glint of a glazed surface." },
  { id: "04", title: "Wood", material: "wood", atlasIndex: 3, direction: "Grain / Growth / Warmth", description: "Walnut and pale oak. Carved contours trace the grain, holding a record of growth in every small detail." },
  { id: "05", title: "Fresh fruit", material: "fruit", atlasIndex: 4, direction: "Citrus / Flesh / Saturation", description: "Grapefruit, lime, and dragon fruit. Vivid color and fresh-cut textures make a palette that feels almost edible." },
  { id: "06", title: "Crystals", material: "crystal", atlasIndex: 5, direction: "Facet / Spectrum / Structure", description: "Amethyst and clear quartz. Precise edges break the light into unexpected color and a thousand smaller worlds." },
];

export type MoodboardSliderProps = {
  boards?: readonly Moodboard[];
  /** Optional 3:2 image: six square cells, ordered left to right, top to bottom. */
  atlasSrc?: string;
  defaultIndex?: number;
  className?: string;
  title?: string;
  onSelectionChange?: (board: Moodboard, index: number) => void;
};

/** A self-contained material accordion. Requires only React; all styles are scoped. */
export function MoodboardSlider({ boards = materialMoodboards, atlasSrc, defaultIndex = 0, className = "", title = "Moodboards", onSelectionChange }: MoodboardSliderProps) {
  const uid = useId();
  const [selection, setSelection] = useState(() => Number.isFinite(defaultIndex) ? Math.max(0, Math.floor(defaultIndex)) : 0);
  const rootRef = useRef<HTMLElement>(null);
  const workbenchRef = useRef<HTMLDivElement>(null);
  const panels = useRef<(HTMLDivElement | null)[]>([]);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const moves = useRef<Animation[]>([]);
  const pendingPosition = useRef<{ panel: DOMRect; tabs: (DOMRect | null)[] } | null>(null);
  const swipeStart = useRef<{ x: number; y: number } | null>(null);
  const active = Math.min(selection, Math.max(0, boards.length - 1));

  const cancelMoves = useCallback(() => {
    for (const animation of moves.current) animation.cancel();
    moves.current = [];
  }, []);

  useLayoutEffect(() => {
    const previous = pendingPosition.current;
    pendingPosition.current = null;
    const panel = panels.current[active];
    if (!panel || window.matchMedia("(prefers-reduced-motion: reduce)").matches) { cancelMoves(); return; }
    if (!previous || (workbenchRef.current?.clientWidth ?? 0) <= 760) return;
    // Commit the full-width grid first, then animate position. Interpolating the
    // grid tracks would squeeze the incoming collage and wrap its metadata.
    const elements: { element: HTMLElement; before: DOMRect | null }[] = [
      { element: panel, before: previous.panel },
      ...tabs.current.flatMap((element, index) => element ? [{ element, before: previous.tabs[index] ?? null }] : []),
    ];
    for (const { element, before } of elements) {
      if (!before) continue;
      const after = element.getBoundingClientRect();
      const x = before.left - after.left;
      const y = before.top - after.top;
      if (Math.abs(x) < .5 && Math.abs(y) < .5) continue;
      const animation = element.animate([
        { transform: `translate(${x}px, ${y}px)` },
        { transform: "translate(0, 0)" },
      ], { duration: 1500, easing: "cubic-bezier(.45,0,.55,1)", fill: "both" });
      animation.id = "moodboard-position";
      moves.current.push(animation);
      animation.onfinish = () => {
        animation.cancel();
        moves.current = moves.current.filter((item) => item !== animation);
      };
    }
  }, [active, boards.length, cancelMoves]);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onPreference = () => { if (preference.matches) cancelMoves(); };
    let width = workbenchRef.current?.getBoundingClientRect().width ?? 0;
    const observer = new ResizeObserver(() => {
      const next = workbenchRef.current?.getBoundingClientRect().width ?? 0;
      if (Math.abs(next - width) > .5) { width = next; pendingPosition.current = null; cancelMoves(); }
    });
    if (rootRef.current) observer.observe(rootRef.current);
    preference.addEventListener("change", onPreference);
    return () => { observer.disconnect(); preference.removeEventListener("change", onPreference); cancelMoves(); };
  }, [cancelMoves]);

  function select(index: number, focus = false) {
    if (!boards.length) return;
    const next = (index + boards.length) % boards.length;
    if (next === active) { if (focus) tabs.current[next]?.focus({ preventScroll: true }); return; }
    const panel = panels.current[active];
    // Sample the visible position before cancelling, so fast input continues
    // from the current frame rather than jumping back to the previous layout.
    pendingPosition.current = panel && !window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? { panel: panel.getBoundingClientRect(), tabs: tabs.current.map((element) => element?.getBoundingClientRect() ?? null) }
      : null;
    cancelMoves();
    setSelection(next);
    onSelectionChange?.(boards[next], next);
    if (focus) tabs.current[next]?.focus({ preventScroll: true });
  }

  function navigate(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const next = event.key === "ArrowRight" || event.key === "ArrowDown" ? index + 1
      : event.key === "ArrowLeft" || event.key === "ArrowUp" ? index - 1
      : event.key === "Home" ? 0 : event.key === "End" ? boards.length - 1 : null;
    if (next !== null) { event.preventDefault(); select(next, true); }
  }

  return (
    <section ref={rootRef} className={`wmb ${className}`} aria-labelledby={`${uid}-heading`}>
      <style>{moodboardCSS}</style>
      {atlasSrc ? <svg width="0" height="0" aria-hidden="true" focusable="false" style={{ position: "absolute" }}><defs><image id={`${uid}-atlas`} href={atlasSrc} width="1536" height="1024" /></defs></svg> : null}
      <h2 id={`${uid}-heading`} className="wmb-heading"><span>Selected</span><i aria-hidden="true" /><span>{title}</span><b aria-hidden="true" /></h2>
      {boards.length === 0 ? <p className="wmb-empty">Add a material study to begin.</p> : <>
        <p className="wmb-intro">Connections between materials. Collect a texture, follow a color, discover what belongs together.</p>
        <div ref={workbenchRef} className="wmb-workbench" style={{ "--wmb-count": boards.length, gridTemplateColumns: boards.map((_, index) => index === active ? "minmax(0, 1fr)" : "52px").join(" ") } as CSSProperties}>
          <div className="wmb-tabs" role="tablist" aria-label="Material moodboards" aria-orientation="horizontal">
            {boards.map((board, index) => <button
              key={board.id} ref={(element) => { tabs.current[index] = element; }}
              id={`${uid}-tab-${index}`} role="tab" type="button"
              aria-label={`${board.id} — ${board.title}`}
              aria-selected={active === index} aria-controls={`${uid}-panel-${index}`}
              tabIndex={active === index ? 0 : -1} className="wmb-rail"
              style={{ gridColumn: index + 1 }}
              onClick={() => select(index)} onKeyDown={(event) => navigate(event, index)}
              onPointerEnter={(event) => { if (event.pointerType === "mouse" && !moves.current.some((animation) => animation.playState === "running")) select(index); }}
              onPointerMove={(event) => { if (event.pointerType === "mouse" && (event.movementX !== 0 || event.movementY !== 0)) select(index); }}>
              <span className="wmb-number">{board.id}</span><span className="wmb-rail-title">{board.title}</span><span className="wmb-marker" aria-hidden="true" />
            </button>)}
          </div>
          {boards.map((board, index) => <div
            key={board.id} ref={(element) => { panels.current[index] = element; }} hidden={active !== index} role="tabpanel" tabIndex={0}
            id={`${uid}-panel-${index}`} aria-labelledby={`${uid}-tab-${index}`}
            className="wmb-panel" style={{ gridColumn: index + 1 }}
            onPointerDown={(event) => { if (event.pointerType !== "mouse") { swipeStart.current = { x: event.clientX, y: event.clientY }; event.currentTarget.setPointerCapture(event.pointerId); } }}
            onPointerUp={(event) => {
              const start = swipeStart.current; swipeStart.current = null;
              if (start && Math.abs(event.clientX - start.x) > 48 && Math.abs(event.clientX - start.x) > Math.abs(event.clientY - start.y) * 1.5) select(active + (event.clientX < start.x ? 1 : -1));
            }} onPointerCancel={() => { swipeStart.current = null; }}>
            <figure className="wmb-figure">
              <div className="wmb-collage" key={board.id}>
                {[0, 1, 2].map((variation) => {
                  const cell = Math.max(0, Math.min(5, Math.floor(board.atlasIndex)));
                  const inset = variation === 1 ? 90 : variation === 2 ? 42 : 0;
                  const label = `${board.title} — ${variation === 0 ? "material composition" : variation === 1 ? "surface detail" : "color and texture"}`;
                  return <div className={`wmb-art wmb-art-${board.material} wmb-variation-${variation}`} key={variation}>
                    {atlasSrc ? <svg viewBox={`${(cell % 3) * 512 + inset} ${Math.floor(cell / 3) * 512 + inset} ${512 - inset * 2} ${512 - inset * 2}`} preserveAspectRatio="xMidYMid slice" role="img" aria-label={label}><use href={`#${uid}-atlas`} /></svg>
                      : <div className="wmb-generated-art" role="img" aria-label={`CSS study of ${label}`}><span /><i /></div>}
                    <span className="wmb-art-label" aria-hidden="true">{board.id} / {String(variation + 1).padStart(2, "0")}</span>
                  </div>;
                })}
              </div>
              <figcaption className="wmb-caption">
                <div><span>Moodboard</span><span>{board.id} — {board.title}</span></div>
                <div><span>Direction</span><span>{board.direction}</span></div>
                <p>{board.description}</p>
              </figcaption>
            </figure>
          </div>)}
        </div>
        <footer className="wmb-footer"><span>Material library / 01—{String(boards.length).padStart(2, "0")}</span><span>Hover · Select · Swipe</span></footer>
      </>}
    </section>
  );
}

const moodboardCSS = `
.wmb{--wmb-bg:#0b0b0b;--wmb-ink:#f3f1eb;--wmb-muted:#a6a6a3;--wmb-line:#383838;box-sizing:border-box;container-type:inline-size;isolation:isolate;background:var(--wmb-bg);color:var(--wmb-ink);width:100%;min-width:0;padding:32px;font-family:Arial,Helvetica,sans-serif;color-scheme:dark}
.wmb *,.wmb *:before,.wmb *:after{box-sizing:border-box}.wmb h2,.wmb p,.wmb figure{margin:0}.wmb button{font:inherit;color:inherit}.wmb-heading,.wmb-intro,.wmb .wmb-rail,.wmb-caption>div,.wmb-footer,.wmb-art-label{font-family:ui-monospace,SFMono-Regular,Consolas,monospace;font-size:10px;line-height:1.65;letter-spacing:.05em;text-transform:uppercase}
.wmb .wmb-heading{display:flex;align-items:center;gap:18px;margin-bottom:38px;font-weight:400}.wmb-heading i{height:1px;flex:1;background:var(--wmb-line)}.wmb-heading b{width:5px;height:5px;background:currentColor}.wmb .wmb-intro{max-width:43em;color:var(--wmb-muted);margin-bottom:28px}
.wmb-workbench{display:grid;min-width:0;border-top:1px solid var(--wmb-line);border-bottom:1px solid var(--wmb-line);overflow:hidden}.wmb-tabs{display:contents}
.wmb .wmb-rail{grid-row:1;min-width:0;width:52px;border:0;border-left:1px solid var(--wmb-line);padding:18px 0 20px;display:flex;align-items:center;flex-direction:column;gap:28px;background:var(--wmb-bg);cursor:pointer;position:relative;transition:color 200ms,background 200ms;z-index:2}.wmb .wmb-rail:last-child{border-right:1px solid var(--wmb-line)}.wmb .wmb-rail[aria-selected=true]{align-self:start;width:auto;min-width:44px;border-left:0;justify-self:start;background:var(--wmb-bg);padding:12px 14px;flex-direction:row;gap:10px}.wmb-rail[aria-selected=true] .wmb-rail-title{display:none}.wmb-rail-title{writing-mode:vertical-rl;white-space:nowrap}.wmb-number{color:var(--wmb-muted)}.wmb-marker{width:4px;height:4px;background:currentColor;margin-top:auto;opacity:0}.wmb-rail[aria-selected=true] .wmb-marker{opacity:1;margin:0}.wmb-rail:hover{background:#191919;color:white}.wmb :is(button,[tabindex]):focus-visible{outline:2px solid #f3f1eb;outline-offset:-3px}
.wmb-panel{grid-row:1;min-width:0;padding:52px 22px 22px;touch-action:pan-y}.wmb-panel[hidden]{display:none}.wmb-collage{display:grid;grid-template-columns:2fr 1fr;grid-template-rows:1fr 1fr;gap:4px;aspect-ratio:4/3;animation:wmb-reveal 1500ms cubic-bezier(.45,0,.55,1) both}.wmb-art{position:relative;overflow:hidden;background:#252525;min-width:0;min-height:0}.wmb-art:first-child{grid-row:span 2}.wmb-art svg{position:absolute;inset:0;width:100%;height:100%;display:block;overflow:hidden}.wmb-art-label{position:absolute;bottom:8px;left:8px;padding:2px 6px;color:#fff;background:#000a;font-size:8px}
.wmb-caption{padding-top:18px}.wmb-caption>div{display:grid;grid-template-columns:80px minmax(0,1fr);gap:12px;padding:7px 0;border-bottom:1px solid var(--wmb-line)}.wmb-caption>div>span:first-child{color:var(--wmb-muted)}.wmb .wmb-caption p{font-size:13px;line-height:1.75;color:var(--wmb-muted);max-width:44em;margin-top:18px}.wmb-footer{display:flex;justify-content:space-between;gap:16px;padding-top:16px;color:var(--wmb-muted);font-size:9px}.wmb-empty{color:var(--wmb-muted);padding:40px 0}
.wmb-generated-art,.wmb-generated-art span,.wmb-generated-art i{position:absolute;inset:0;display:block}.wmb-generated-art{overflow:hidden}.wmb-variation-1 .wmb-generated-art{transform:scale(1.4) rotate(8deg)}.wmb-variation-2 .wmb-generated-art{transform:scale(1.2) rotate(-12deg)}
.wmb-art-stone .wmb-generated-art{background:repeating-linear-gradient(128deg,transparent 0 30px,#28252d33 31px 33px,transparent 34px 70px),linear-gradient(135deg,#b98d80,#e7d3ba 50%,#768281)}.wmb-art-stone .wmb-generated-art span{inset:12% 8% 14% 22%;border-radius:43% 48% 39% 47%;background:repeating-linear-gradient(18deg,#161a1c 0 5px,#30383b 6px 7px,#353a3b 8px 16px);box-shadow:15px 18px 0 #0003}
.wmb-art-glass .wmb-generated-art{background:conic-gradient(from 30deg at 15% 85%,#132a8a,#60ded4,#d9d4c7,#efae52,#0e376a,#132a8a)}.wmb-art-glass .wmb-generated-art span{inset:14% 24%;border:2px solid #e6fff7b3;border-radius:48% 48% 8% 8%;background:linear-gradient(90deg,#e9fffc99,#134b7b33 15%,#09285a88 55%,#f7ffff99);box-shadow:20px 25px 0 #031b4c44}
.wmb-art-tile .wmb-generated-art{background:conic-gradient(#e36f5c 25%,#e8dec4 0 50%,#086358 0 75%,#edd3bb 0);background-size:80px 80px}.wmb-art-tile .wmb-generated-art span{background:repeating-linear-gradient(0deg,#ded8be 0 3px,transparent 3px 40px),repeating-linear-gradient(90deg,#ded8be 0 3px,transparent 3px 40px)}
.wmb-art-wood .wmb-generated-art{background:repeating-radial-gradient(ellipse at -10% 50%,#31180d 0 3px,#be743d 5px 9px,#703b1e 11px 13px,#d49152 15px 20px)}.wmb-art-wood .wmb-generated-art span{inset:42% -10% 0;transform:rotate(-18deg);background:repeating-linear-gradient(0deg,#7b4b29 0 2px,#bd8a51 4px 8px,#e3b475 10px 12px)}
.wmb-art-fruit .wmb-generated-art{background:#ef704d}.wmb-art-fruit .wmb-generated-art span{inset:8% 20% 30% -8%;border:9px solid #f4c08b;border-radius:50%;background:repeating-conic-gradient(from 10deg,#f26c69 0 27deg,#ffe2b5 28deg 30deg)}.wmb-art-fruit .wmb-generated-art i{inset:45% -12% 4% 40%;border:8px solid #d7e56d;border-radius:50%;background:repeating-conic-gradient(#91b438 0 27deg,#edee9a 28deg 30deg)}
.wmb-art-crystal .wmb-generated-art{background:linear-gradient(130deg,#112f39,#27213f 60%,#081e28)}.wmb-art-crystal .wmb-generated-art span{inset:8% 12% 5% 18%;clip-path:polygon(40% 0,80% 20%,100% 67%,58% 100%,0 75%,8% 27%);background:conic-gradient(from 10deg at 44% 48%,#ca9ff7 0 45deg,#672b9e 45deg 90deg,#9ef9ea 90deg 125deg,#4036ae 125deg 175deg,#ecb9fc 175deg 215deg,#724fc7 215deg 270deg,#95cfeb 270deg 310deg,#ca9ff7 310deg)}
@keyframes wmb-reveal{from{opacity:.35;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
@container(max-width:760px){.wmb-workbench{grid-template-columns:repeat(var(--wmb-count),minmax(44px,1fr))!important;overflow-x:auto}.wmb-panel{grid-column:1/-1!important;grid-row:1;padding:18px 0 24px}.wmb .wmb-rail,.wmb .wmb-rail[aria-selected=true]{grid-row:2;min-height:124px;width:100%;align-self:stretch;justify-self:stretch;flex-direction:column;gap:12px;padding:14px 3px;border-top:1px solid var(--wmb-line);border-left:1px solid var(--wmb-line);background:transparent}.wmb-rail[aria-selected=true] .wmb-rail-title{display:block}.wmb-rail[aria-selected=true]{box-shadow:inset 0 2px var(--wmb-ink)}.wmb-marker{display:none}.wmb .wmb-caption p{font-size:13px}.wmb-collage{aspect-ratio:4/3}.wmb-rail-title{font-size:9px}.wmb-number{font-size:10px}}
@media(max-width:599px){.wmb{padding:24px 16px}.wmb .wmb-heading{gap:12px;margin-bottom:26px}.wmb-intro{font-size:9px}.wmb-caption>div{font-size:9px;grid-template-columns:70px minmax(0,1fr)}.wmb-footer{flex-wrap:wrap;font-size:8px}}
@media(prefers-reduced-motion:reduce){.wmb-workbench,.wmb .wmb-rail{transition:none}.wmb-collage{animation:none}}
`;
