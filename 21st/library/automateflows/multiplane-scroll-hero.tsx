"use client";

import { forwardRef, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import type { CSSProperties, ReactNode } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/* ------------------------------------------------------------------------------------------
 * Multiplane Scroll Hero
 *
 * A photograph split into aligned depth planes (all the same size, farthest first). Scrolling
 * into a scene flies each plane in from below, far to near, until the photograph assembles;
 * scrolling on peels the nearest planes away first or pushes into the assembled shot.
 * A single motion opt-in covers all scenes when the system requests reduced motion.
 * ---------------------------------------------------------------------------------------- */

export interface MultiplanePlane {
  /** Image URL. Every plane shares the same canvas size and registration. */
  src: string;
  /** Short name for this plane, in depth order. */
  name: string;
  alt?: string;
  /** Entry offsets (% of frame), scale and optional defocus (px). */
  from?: {
    x: number; y: number; scale: number; blur?: number;
    /** Keep the zoom until this scroll fraction to cover the edges while the plane comes into focus. */
    focusAt?: number;
  };
}

export interface MultiplaneScene {
  title: string;
  subtitle?: string;
  /** Farthest first: the first plane is the opaque backdrop (sky). */
  planes: readonly MultiplanePlane[];
  /** CSS object-position for the artwork, e.g. "72% 50%" to keep a subject in frame. */
  focus?: string;
  /** Portrait object-position for the entire stack. Defaults to `focus`. */
  phoneFocus?: string;
  /** Accessible description, e.g. "a forest overlook". */
  description?: string;
  /** End by peeling the layers away, or push in and finish on the complete photograph. */
  finish?: "peel" | "push";
}

export type MultiplanePhase = "entry" | "poster" | "exit";
export interface MultiplaneState {
  phase: MultiplanePhase;
  /** Planes in place, including the backdrop. */
  assembled: number;
  total: number;
}

export interface MultiplaneScrollHeroProps {
  scenes: readonly MultiplaneScene[];
  /** Scroll distance per scene, in viewport heights. */
  scrollLength?: number;
  /** Small label at the top left. */
  eyebrow?: string;
  showTitles?: boolean;
  /** "system" follows prefers-reduced-motion; "full" always animates; "still" never does. */
  motion?: "system" | "full" | "still";
  className?: string;
  style?: CSSProperties;
}

export const MULTIPLANE_POSTER_PROGRESS = 0.55;
const posterStart = 0.40;
const posterEnd = 0.61;
const pushAssemblyEnd = 0.50;
/** Plane entries run one after another; each overlaps the previous one by this fraction. */
const entryOverlap = 0.1;
const entryFirst = -0.04;
/** Opacity only covers the first and last part of a journey, so overlapping planes stay solid. */
const fadeSpan = 0.2;
/** Seconds for the painted scene to close half the gap to the scroll position. */
const smoothingHalfLife = 0.06;
const NUMBER_WORDS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"];
const reducedQuery = "(prefers-reduced-motion: reduce)";
const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

function unit(value: number) {
  return Math.max(0, Math.min(1, value));
}

function easeInterval(value: number, start: number, end: number) {
  const t = unit((value - start) / (end - start));
  return t * t * (3 - 2 * t);
}

function entryWindow(index: number, count: number) {
  const step = (posterStart - entryFirst) / (count + entryOverlap);
  const start = entryFirst + index * step;
  return [start, Math.min(posterStart, start + step * (1 + entryOverlap))] as const;
}

/** Scroll progress for each depth stop: just before the next plane starts to move. */
export function multiplaneStops(total: number): number[] {
  const count = Math.max(1, total - 1);
  const stops = [0, ...Array.from({ length: count }, (_, index) =>
    index < count - 1 ? entryWindow(index + 1, count)[0] : entryWindow(index, count)[1])];
  stops[stops.length - 1] = MULTIPLANE_POSTER_PROGRESS;
  return stops;
}

function poseLayer(
  plane: HTMLElement, index: number, count: number, progress: number,
  from: MultiplanePlane["from"], pushIn: boolean,
) {
  const depth = index / Math.max(1, count - 1);
  const [enterStart, enterEnd] = entryWindow(index, count);
  // The closing shot uses the first half for assembly, then tracks into the image.
  const entry = pushIn ? progress * (posterStart / pushAssemblyEnd) : progress;
  // Overlap the two foreground entrances so the subject lands with its footing.
  const foreground = pushIn && index === count - 2;
  const entered = easeInterval(entry, enterStart, foreground ? posterStart : enterEnd);
  const focus = from?.focusAt != null ? easeInterval(progress, from.focusAt - 0.12, from.focusAt) : entered;
  const blur = (from?.blur ?? 0) * (1 - focus);
  plane.style.filter = blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : "";
  const leaveStart = posterEnd + (1 - depth) * 0.21;
  const left = pushIn ? 0 : easeInterval(progress, leaveStart, leaveStart + 0.18);
  // Pull gently back into exact registration instead of freezing at the end of the rise.
  const settle = pushIn ? 0 : (1 - easeInterval(progress, 0.22, MULTIPLANE_POSTER_PROGRESS)) * (0.025 + depth * 0.045);
  if (entered === 1 && focus === 1 && left === 0 && settle === 0) {
    plane.style.transform = "none";
    plane.style.opacity = "1";
    return;
  }

  const approaching = 1 - entered;
  const x = approaching * (from?.x ?? -(0.35 + depth * 1.35)) + left * (0.55 + depth * 1.55);
  const y = approaching * (from?.y ?? (12 + depth * 77)) + left * (17 + depth * 78);
  const startScale = from?.scale ?? (1.035 + depth * 0.12);
  const scale = 1 + (1 - focus) * (startScale - 1) + left * (0.08 + depth * 0.48) + settle;
  plane.style.transform = `translate3d(${x.toFixed(3)}%, ${y.toFixed(3)}%, 0) scale(${scale.toFixed(5)})`;
  plane.style.opacity = (unit(entered / fadeSpan) * unit((1 - left) / fadeSpan)).toFixed(4);
}

function scrollParent(element: HTMLElement): HTMLElement | undefined {
  let parent = element.parentElement;
  while (parent && parent !== document.body && parent !== document.documentElement) {
    if (/^(auto|scroll|overlay)$/.test(getComputedStyle(parent).overflowY)) return parent;
    parent = parent.parentElement;
  }
}

function subscribeReduced(update: () => void) {
  const query = window.matchMedia(reducedQuery);
  query.addEventListener("change", update);
  return () => query.removeEventListener("change", update);
}

interface StageHandle {
  scrollToProgress: (progress: number, behavior?: ScrollBehavior) => void;
}

interface StageProps {
  planes: readonly MultiplanePlane[];
  scrollLength: number;
  animate: boolean;
  pushIn: boolean;
  label: string;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
  onReplayChange: (replay: boolean) => void;
}

/** The scroll engine: a pinned viewport whose planes are posed from scroll progress. */
const Stage = forwardRef<StageHandle, StageProps>(function Stage(
  { planes, scrollLength, animate, pushIn, label, className, style, children, onReplayChange }, ref) {
  const track = useRef<HTMLElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const artwork = useRef<HTMLDivElement>(null);
  const controller = useRef<ScrollTrigger | null>(null);
  const distance = Number.isFinite(scrollLength) ? Math.max(0, scrollLength) : 4.2;
  useImperativeHandle(ref, () => ({
    scrollToProgress(value, behavior = "auto") {
      if (!Number.isFinite(value)) return;
      const movement = window.matchMedia(reducedQuery).matches ? "instant" : behavior;
      const trigger = controller.current;
      if (!trigger) {
        track.current?.scrollIntoView({ block: "start", behavior: movement });
        return;
      }
      const top = trigger.start + unit(value) * (trigger.end - trigger.start);
      (scrollParent(track.current!) ?? window).scrollTo({ top, behavior: movement });
    },
  }), []);

  useIsoLayoutEffect(() => {
    const root = track.current!;
    const pin = viewport.current!;
    const camera = artwork.current!;
    const layers = Array.from(camera.children) as HTMLElement[];
    const scroller = scrollParent(root);
    let previous = -1;
    let canReplay: boolean | undefined;
    let refreshFrame = 0;
    let lastPanelHeight = pin.clientHeight;

    function paint(raw: number) {
      // Keep the composition button and still mode precisely aligned despite scroll pixel rounding.
      const progress = Math.abs(raw - MULTIPLANE_POSTER_PROGRESS) < 0.0005 ? MULTIPLANE_POSTER_PROGRESS : unit(raw);
      if (progress === previous) return;
      previous = progress;
      const phase: MultiplanePhase = progress < (pushIn ? pushAssemblyEnd : posterStart) ? "entry"
        : !pushIn && progress > posterEnd ? "exit" : "poster";
      for (let index = 1; index < layers.length; index++) {
        poseLayer(layers[index], index - 1, layers.length - 1, progress, planes[index].from, pushIn);
      }
      // Track the entire assembled photograph in register, including the sky and the horizon.
      const push = pushIn ? easeInterval(progress, MULTIPLANE_POSTER_PROGRESS, 1) : 0;
      camera.style.transform = push > 0 ? `scale(${(1 + 0.24 * push).toFixed(5)})` : "";
      root.style.setProperty("--msh-progress", progress.toFixed(5));
      const replay = phase === "poster" || progress > 0.985;
      if (root.dataset.phase !== phase) root.dataset.phase = phase;
      if (replay !== canReplay) {
        canReplay = replay;
        onReplayChange(replay);
      }
    }

    // Ease the painted scene toward the scroll position so wheel notches glide instead of step.
    let shown = -1;
    let goal = 0;
    let glideFrame = 0;
    let lastTime = 0;
    function glide(now: number) {
      const seconds = Math.min(0.1, (now - lastTime) / 1000);
      lastTime = now;
      shown += (goal - shown) * (1 - 0.5 ** (seconds / smoothingHalfLife));
      if (Math.abs(goal - shown) < 0.0002) shown = goal;
      paint(shown);
      glideFrame = shown === goal ? 0 : requestAnimationFrame(glide);
    }
    function snap(progress: number) {
      cancelAnimationFrame(glideFrame);
      glideFrame = 0;
      goal = shown = progress;
      paint(progress);
    }
    function follow(progress: number) {
      goal = progress;
      if (shown < 0) return snap(progress);
      if (glideFrame) return;
      lastTime = performance.now();
      glideFrame = requestAnimationFrame(glide);
    }
    function sizePanel() {
      if (scroller) root.style.setProperty("--msh-scroller-height", `${scroller.clientHeight}px`);
    }

    sizePanel();
    if (!animate || distance === 0 || layers.length <= 1) {
      delete root.dataset.pinned;
      snap(MULTIPLANE_POSTER_PROGRESS);
    } else {
      root.dataset.pinned = "true";
      gsap.registerPlugin(ScrollTrigger);
      controller.current = ScrollTrigger.create({
        trigger: root,
        scroller,
        start: "top top",
        end: () => "+=" + Math.max(1, root.offsetHeight - pin.offsetHeight),
        onRefresh: self => snap(self.progress),
        onUpdate: self => follow(self.progress),
      });
      snap(controller.current.progress);
    }

    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(() => {
      sizePanel();
      if (lastPanelHeight === pin.clientHeight) return;
      lastPanelHeight = pin.clientHeight;
      cancelAnimationFrame(refreshFrame);
      refreshFrame = requestAnimationFrame(() => ScrollTrigger.refresh());
    }) : null;
    observer?.observe(pin);
    if (scroller) observer?.observe(scroller);
    return () => {
      observer?.disconnect();
      cancelAnimationFrame(refreshFrame);
      cancelAnimationFrame(glideFrame);
      controller.current?.kill();
      controller.current = null;
      delete root.dataset.pinned;
    };
  }, [distance, animate, pushIn, planes, onReplayChange]);

  return (
    <section ref={track} aria-label={label} className={["msh-stage", className].filter(Boolean).join(" ")}
      data-phase="poster" style={{ ...style, "--msh-length": distance } as CSSProperties}>
      <div ref={viewport} className="msh-viewport">
        <div className="msh-art">
          <div ref={artwork} className="msh-camera">
            {planes.map((plane, index) => (
              <div key={index} className="msh-plane"
                style={plane.from?.focusAt == null ? undefined : { transformOrigin: "center" }}>
                <img src={plane.src} alt={index === 0 ? (plane.alt ?? "") : ""} draggable={false} decoding="async"
                  loading={index < 2 ? "eager" : "lazy"} />
              </div>
            ))}
          </div>
        </div>
        {children != null && <div className="msh-overlay">{children}</div>}
      </div>
    </section>
  );
});

interface SceneProps {
  scene: MultiplaneScene;
  scrollLength: number;
  eyebrow: string;
  showTitles: boolean;
  still: boolean;
  offerMotion: boolean;
  setMotionEnabled: (enabled: boolean) => void;
}

function Scene({ scene, scrollLength, eyebrow, showTitles, still, offerMotion, setMotionEnabled }: SceneProps) {
  const total = scene.planes.length;
  const totalWord = NUMBER_WORDS[total] ?? String(total);
  const stage = useRef<StageHandle>(null);
  const viewButton = useRef<HTMLButtonElement>(null);
  const [showRestart, setShowRestart] = useState(false);
  const seek = (to: number) => stage.current?.scrollToProgress(to, "smooth");
  const buttonTop = useRef<number | null>(null);

  // Opting in expands every preceding scene. Keep the clicked scene in the same spot.
  function toggleMotion(enabled: boolean) {
    buttonTop.current = viewButton.current?.getBoundingClientRect().top ?? null;
    setMotionEnabled(enabled);
  }
  useIsoLayoutEffect(() => {
    const button = viewButton.current;
    if (!button || buttonTop.current == null) return;
    const delta = button.getBoundingClientRect().top - buttonTop.current;
    buttonTop.current = null;
    if (Math.abs(delta) > 0.5) (scrollParent(button) ?? window).scrollBy({ top: delta, behavior: "instant" });
    button.focus({ preventScroll: true });
  }, [still]);

  return (
    <Stage ref={stage} planes={scene.planes} scrollLength={scrollLength} animate={!still} pushIn={scene.finish === "push"} onReplayChange={setShowRestart}
      label={`${scene.title}${scene.description ? `, ${scene.description}` : ""}, assembled in ${totalWord} depth planes`}
      className={still ? "msh-still" : undefined}
      style={{ "--msh-focus": scene.focus ?? "50% 50%", "--msh-phone-focus": scene.phoneFocus ?? scene.focus ?? "50% 50%" } as CSSProperties}>
      <div className="msh-top">
        <div className="msh-mast">
          <span className="msh-mark" aria-hidden="true"><i /><i /><i /></span>
          <span>{eyebrow}</span>
        </div>
        <div className="msh-actions">
          {offerMotion && !still && (
            <button type="button" className="msh-motion-choice" onClick={() => toggleMotion(false)}>Still view</button>
          )}
          {(offerMotion || !still) && (
            <button ref={viewButton} type="button" className="msh-view"
              onClick={() => still ? toggleMotion(true) : seek(showRestart ? 0 : MULTIPLANE_POSTER_PROGRESS)}>
              <span>{still ? "Enable scroll motion" : showRestart ? "Replay" : "View composition"}</span>
              <span className={still ? "msh-play" : showRestart ? "msh-replay" : "msh-frame"} aria-hidden="true">
                {still ? "▸" : showRestart ? "↺" : ""}
              </span>
            </button>
          )}
        </div>
      </div>

      {showTitles && (
        <div className="msh-intro">
          <h2>{scene.title}</h2>
          {scene.subtitle && <p>{scene.subtitle}</p>}
        </div>
      )}

    </Stage>
  );
}

export function MultiplaneScrollHero({
  scenes, scrollLength = 4.2, eyebrow = "Multiplane study", showTitles = true,
  motion = "system", className, style,
}: MultiplaneScrollHeroProps) {
  const prefersStill = useSyncExternalStore(subscribeReduced, () => window.matchMedia(reducedQuery).matches, () => false);
  const [motionEnabled, setMotionEnabled] = useState(false);
  const offerMotion = motion === "system" && prefersStill;
  const still = motion === "still" || (offerMotion && !motionEnabled);
  useEffect(() => {
    if (!offerMotion) setMotionEnabled(false);
  }, [offerMotion]);

  return (
    <div className={["msh-root", className].filter(Boolean).join(" ")} style={style}>
      <style>{CSS}</style>
      {scenes.map((scene, index) => (
        <Scene key={`${scene.title}-${index}`} scene={scene}
          scrollLength={scrollLength} eyebrow={eyebrow} showTitles={showTitles}
          still={still} offerMotion={offerMotion} setMotionEnabled={setMotionEnabled} />
      ))}
    </div>
  );
}

export default MultiplaneScrollHero;

const CSS = `
.msh-root{--msh-margin:clamp(22px,4.3vw,78px);--msh-paper:#f5f0e6;--msh-ink:#24242b;--msh-display:var(--font-display,"Instrument Serif"),Georgia,"Times New Roman",serif;
  position:relative;width:100%;font-family:"Helvetica Neue",Helvetica,Arial,sans-serif;-webkit-font-smoothing:antialiased;color:var(--msh-paper)}
.msh-root *{box-sizing:border-box}
.msh-stage{--msh-progress:.55;--msh-panel:var(--msh-scroller-height,100svh);--msh-intro:clamp(0,calc(1 - var(--msh-progress) * 4.8),1);
  position:relative;isolation:isolate;width:100%;min-width:0}
.msh-stage[data-pinned]{height:calc(var(--msh-panel) * (1 + var(--msh-length)))}
.msh-viewport{position:relative;width:100%;height:var(--msh-panel);overflow:hidden;isolation:isolate;background:#c9d3d6}
.msh-stage[data-pinned]>.msh-viewport{position:sticky;top:0}
.msh-art,.msh-camera,.msh-overlay,.msh-plane{position:absolute;inset:0}
.msh-art{pointer-events:none}
.msh-camera{transform-origin:18% 88%}
.msh-plane{transform-origin:50% 72%;will-change:transform,opacity}
.msh-plane img{display:block;width:100%;height:100%;max-width:none;object-fit:cover;object-position:var(--msh-focus,50% 50%);user-select:none}
.msh-overlay{z-index:1;pointer-events:none}
.msh-overlay :is(a,button){pointer-events:auto}
.msh-overlay:has(.msh-intro)::before{
  content:"";position:absolute;inset:0;pointer-events:none;opacity:var(--msh-intro);
  background:radial-gradient(ellipse var(--msh-shade-width,82%) 75% at 4% 100%,rgba(8,16,27,.7),rgba(8,16,27,.49) 42%,rgba(8,16,27,0) 88%);
}
.msh-root button{font-family:inherit;cursor:pointer}
.msh-root button:focus-visible{outline:2px solid currentColor;outline-offset:5px}
.msh-top{position:absolute;left:0;right:0;display:flex;align-items:center;justify-content:space-between;gap:16px;padding-inline:var(--msh-margin)}
.msh-top{top:0;height:calc(82px + env(safe-area-inset-top,0px));padding-top:env(safe-area-inset-top,0px);color:var(--msh-ink);z-index:2}
.msh-mast{display:inline-flex;align-items:center;gap:12px;font-weight:600;font-size:13px;letter-spacing:-.012em}
.msh-mark{display:grid;width:25px;gap:3px;justify-items:center}
.msh-mark i{width:22px;height:3px;background:currentColor;transform:skewX(-35deg)}
.msh-mark i:first-child{width:11px}.msh-mark i:nth-child(2){width:17px}
.msh-actions{display:flex;align-items:center;gap:12px}
.msh-motion-choice{border:0;padding:6px 1px;color:inherit;background:transparent;font-size:12px;text-decoration:underline;text-underline-offset:3px}
.msh-view{display:inline-flex;align-items:center;justify-content:center;gap:12px;min-height:38px;padding:8px 15px;border:1px solid #35313b62;border-radius:30px;color:inherit;background:#f7efeb40;font-size:12px;font-weight:550;backdrop-filter:blur(6px)}
.msh-view:hover{background:#f7efeb94}
.msh-frame{width:12px;height:12px;background:linear-gradient(currentColor,currentColor) top left/5px 1.5px,linear-gradient(currentColor,currentColor) top left/1.5px 5px,linear-gradient(currentColor,currentColor) bottom right/5px 1.5px,linear-gradient(currentColor,currentColor) bottom right/1.5px 5px;background-repeat:no-repeat}
.msh-replay{font-size:18px;line-height:12px}
.msh-intro{position:absolute;left:var(--msh-margin);bottom:max(clamp(28px,9%,112px),calc(env(safe-area-inset-bottom,0px) + 20px));color:var(--msh-paper);opacity:var(--msh-intro);translate:0 calc(var(--msh-progress) * -12vh);text-shadow:0 1px 12px #26283833}
.msh-intro h2{font:400 clamp(96px,13.2vw,225px)/.9 var(--msh-display);letter-spacing:-.05em;margin:0 0 18px -.035em}
.msh-intro p{font-size:clamp(15px,1.18vw,20px);line-height:1.3;margin:0;letter-spacing:-.018em}
.msh-stage.msh-still{--msh-intro:1}
.msh-still .msh-intro{translate:none}
.msh-still .msh-intro h2{font-size:clamp(50px,min(9vw,15vh),145px)}
@media (max-width:600px){
  .msh-top{height:calc(66px + env(safe-area-inset-top,0px))}
  .msh-mast{gap:8px;font-size:12px}
  .msh-view{min-height:34px;padding:7px 11px;gap:8px}
  .msh-top:has(.msh-motion-choice) .msh-mast>span:last-child{display:none}
}
@media (orientation:portrait){
  .msh-overlay{--msh-shade-width:150%}
  .msh-plane img{object-position:var(--msh-phone-focus,50% 50%)}
}
@media (min-aspect-ratio:11/5){
  .msh-viewport{background:#1d2331}
  /* Keep the text and controls inside the same photograph as the layers. */
  .msh-art,.msh-overlay{width:min(100%,calc(var(--msh-panel) * 1.75));margin-inline:auto}
  .msh-art{overflow:hidden}
  .msh-intro h2{font-size:clamp(52px,15vh,150px);margin-bottom:6px}
}
@media (max-aspect-ratio:1/2) and (max-width:600px){
  .msh-viewport{background:#1d2331}
  .msh-art{top:calc(50% - 72vw + 20px);bottom:auto;height:144vw;overflow:hidden}
  .msh-top{color:var(--msh-paper)}
  .msh-view{background:transparent;border-color:#f6efe366}
  .msh-view:hover{background:rgb(255 255 255 / 12%)}
  .msh-overlay:has(.msh-intro)::before{display:none}
  .msh-intro{top:max(55px,calc(50% - 72vw - 62px));bottom:auto;right:var(--msh-margin);display:flex;flex-wrap:wrap;align-items:baseline;column-gap:14px;row-gap:2px;opacity:1;translate:none}
  .msh-intro h2{margin:0;font-size:clamp(45px,7.5vh,68px)}
  .msh-intro p{font-size:12px}
}
`;
