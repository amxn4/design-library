"use client";

import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { Draggable } from "gsap/Draggable";
import { InertiaPlugin } from "gsap/InertiaPlugin";
import { CustomEase } from "gsap/CustomEase";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(useGSAP, Draggable, InertiaPlugin, CustomEase, SplitText);

export interface OrbitGalleryItem {
  id: string;
  title: string;
  subtitle?: string;
  image: string;
  alt: string;
  accent?: string;
  href?: string;
}

export interface OrbitGalleryProps {
  items: OrbitGalleryItem[];
  title?: string;
  eyebrow?: string;
  brand?: string;
  /** Seconds for button and keyboard transitions. Dragging follows the pointer. */
  duration?: number;
  /** Autoplay always pauses on hover, focus, dragging, offscreen and reduced motion. */
  autoPlay?: boolean;
  interval?: number;
  /** Relative orbit depth, clamped to 0.4 through 1.6. */
  depth?: number;
  showGrid?: boolean;
  initialIndex?: number;
  onIndexChange?: (index: number) => void;
  className?: string;
  style?: CSSProperties;
}

const wrap = (value: number, length: number) => ((value % length) + length) % length;
const pad = (value: number) => String(value).padStart(2, "0");

function Arrow({ back = false }: { back?: boolean }) {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true" style={back ? { transform: "rotate(180deg)" } : undefined}><path d="M4 12h15m-6-6 6 6-6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

/** A perspective gallery. All transforms derive from one continuous position,
 * so dragging, momentum and button transitions can interrupt one another. */
export default function OrbitGallery({
  items, title = "A different point of view.", eyebrow = "Selected perspectives",
  brand, duration = 1.15, autoPlay = false, interval = 5, depth = 1,
  showGrid = true, initialIndex = 0, onIndexChange, className = "", style,
}: OrbitGalleryProps) {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const plane = useRef<HTMLDivElement>(null);
  const proxy = useRef<HTMLDivElement>(null);
  const caption = useRef<HTMLDivElement>(null);
  const count = items.length;
  const [active, setActive] = useState(() => count ? wrap(Math.round(initialIndex), count) : 0);
  const [playing, setPlaying] = useState(autoPlay);
  const [reduced, setReduced] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [available, setAvailable] = useState(true);
  const indexRef = useRef(active);
  const callback = useRef(onIndexChange);
  callback.current = onIndexChange;
  const go = useRef<(index: number, relative?: boolean) => void>(() => {});
  const headingId = useId();
  const instructionId = useId();
  const current = items[wrap(active, Math.max(1, count))];

  useEffect(() => setPlaying(autoPlay), [autoPlay]);
  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => { setReduced(preference.matches); if (preference.matches) setPlaying(false); };
    update(); preference.addEventListener("change", update);
    return () => preference.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    let intersecting = true;
    const update = () => setAvailable(intersecting && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => { intersecting = entry.isIntersecting; update(); }, { threshold: 0.1 });
    if (root.current) observer.observe(root.current);
    document.addEventListener("visibilitychange", update);
    return () => { observer.disconnect(); document.removeEventListener("visibilitychange", update); };
  }, []);

  useGSAP((_, contextSafe) => {
    if (!count || !stage.current || !plane.current || !proxy.current || !root.current) return;
    const viewport = stage.current;
    const track = plane.current;
    const control = proxy.current;
    const cards = Array.from(track.querySelectorAll<HTMLElement>(".og-card"));
    const images = cards.map(card => card.querySelector("img")!);
    const ease = CustomEase.create("og-orbit", "0.22,0.72,0.12,1");
    let width = viewport.clientWidth;
    let step = Math.max(180, width * 0.42);
    let position = wrap(indexRef.current, count);
    let previous = position;
    let navigation: gsap.core.Tween | undefined;
    let drag: Draggable | undefined;
    const orbitDepth = Math.min(1.6, Math.max(0.4, Number(depth) || 1));
    const setters = cards.map(card => ({
      x: gsap.quickSetter(card, "x", "px"), z: gsap.quickSetter(card, "z", "px"),
      y: gsap.quickSetter(card, "y", "px"), rotation: gsap.quickSetter(card, "rotationY", "deg"),
      opacity: gsap.quickSetter(card, "opacity"), scale: gsap.quickSetter(card, "scale"),
    }));
    const imageSetters = images.map(img => gsap.quickSetter(img, "xPercent"));
    gsap.set(cards, { xPercent: -50, yPercent: -50, transformOrigin: "50% 50%", force3D: true });

    const commit = (next: number) => {
      if (next === indexRef.current) return;
      indexRef.current = next; setActive(next); callback.current?.(next);
    };
    const render = () => {
      position = -Number(gsap.getProperty(control, "x")) / step;
      if (reduced) position = Math.round(position);
      const next = wrap(Math.round(position), count);
      const velocity = Math.max(-1, Math.min(1, (position - previous) * 14));
      previous = position;
      cards.forEach((card, i) => {
        // Wrap only behind the camera. This avoids an end-of-list jump.
        const distance = count > 1 ? wrap(i - position + count / 2, count) - count / 2 : 0;
        const abs = Math.abs(distance);
        const angle = distance * 0.88;
        const compact = width < 600;
        const radius = cards[0].offsetWidth * (compact ? 1.4 : 1.48);
        const x = Math.sin(angle) * radius;
        const z = (Math.cos(angle) - 1) * width * 0.55 * orbitDepth;
        const boundary = Math.min(2.45, count / 2);
        const opacity = count === 1 ? 1 : Math.max(0, Math.min(1, (boundary - abs) * 3));
        setters[i].x(x);
        setters[i].z(z);
        setters[i].y(Math.min(abs, 2) * -12);
        setters[i].rotation(-distance * 29 * orbitDepth);
        setters[i].scale(1 - Math.min(abs, 2) * 0.04);
        setters[i].opacity(opacity);
        imageSetters[i](reduced ? 0 : Math.max(-5, Math.min(5, distance * 3.6 + velocity * 1.8)));
        card.style.zIndex = String(100 - Math.round(abs * 20));
        card.style.visibility = opacity < 0.01 ? "hidden" : "visible";
        card.style.pointerEvents = opacity < 0.15 ? "none" : "auto";
      });
      commit(next);
    };
    const safe = contextSafe!;
    const navigate = safe((value: number, relative = false) => {
      navigation?.kill(); drag?.tween?.kill();
      let target = Math.round(position) + value;
      if (!relative) target = position + wrap(value - position + count / 2, count) - count / 2;
      navigation = gsap.to(control, {
        x: -target * step, duration: reduced ? 0 : Math.min(2, Math.max(0.25, duration)), ease,
        overwrite: true, onUpdate: render,
        onComplete: () => { drag?.update(); },
      });
    });
    go.current = navigate;
    gsap.set(control, { x: -position * step }); render();
    if (count > 1) {
      drag = Draggable.create(control, {
        trigger: viewport, type: "x", inertia: !reduced,
        allowNativeTouchScrolling: true, dragClickables: false,
        minimumMovement: 6, dragResistance: 0.08,
        throwResistance: 1550, minDuration: 0.35, maxDuration: 1.15,
        overshootTolerance: 0,
        snap: { x: (end: number) => Math.round(end / step) * step },
        onPress: () => { navigation?.kill(); },
        onDragStart: () => setPlaying(false),
        onDrag: reduced ? undefined : render, onThrowUpdate: render,
        onDragEnd: safe(() => { if (reduced) { render(); navigate(0, true); } }),
        onThrowComplete: render,
      })[0];
      // Draggable treats a tiny proxy as a clickable control and assigns
      // touch-action: manipulation. Restore horizontal gesture ownership on
      // the visible trigger, while retaining native vertical page scrolling.
      gsap.set([viewport, ...viewport.querySelectorAll("*")], { touchAction: "pan-y" });
    }
    const resize = new ResizeObserver(() => {
      navigation?.kill(); drag?.tween?.kill();
      width = viewport.clientWidth; step = Math.max(180, width * 0.42);
      position = Math.round(position); previous = position;
      gsap.set(control, { x: -position * step }); drag?.update(); render();
    });
    resize.observe(viewport);
    root.current.dataset.ready = "true";
    return () => { resize.disconnect(); navigation?.kill(); drag?.kill(); go.current = () => {}; };
  }, { scope: root, dependencies: [items, depth, duration, reduced], revertOnUpdate: true });

  useGSAP(() => {
    if (!caption.current || !current) return;
    const text = caption.current.querySelector("h3");
    if (!text || reduced) return;
    const split = SplitText.create(text, { type: "words", mask: "words", aria: "auto" });
    gsap.fromTo(split.words, { yPercent: 110, rotate: 3 }, { yPercent: 0, rotate: 0, duration: 0.7, stagger: 0.045, ease: "power3.out" });
    gsap.fromTo(caption.current.querySelector(".og-caption-meta"), { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.55, delay: 0.12 });
    return () => split.revert();
  }, { scope: caption, dependencies: [active, current?.title, reduced], revertOnUpdate: true });

  useEffect(() => {
    if (!playing || reduced || hovered || focused || !available || count < 2) return;
    const timer = window.setTimeout(() => go.current(1, true), Math.max(2, interval) * 1000);
    return () => window.clearTimeout(timer);
  }, [playing, reduced, hovered, focused, available, active, count, interval]);

  const navigate = (value: number, relative = false) => { setPlaying(false); go.current(value, relative); };
  const keyboard = (event: KeyboardEvent<HTMLElement>) => {
    if (event.altKey || event.ctrlKey || event.metaKey || /INPUT|TEXTAREA|SELECT/.test((event.target as HTMLElement).tagName)) return;
    if (event.key === "ArrowRight" || event.key === "ArrowLeft") { event.preventDefault(); navigate(event.key === "ArrowRight" ? 1 : -1, true); }
    else if (event.key === "Home" || event.key === "End") { event.preventDefault(); navigate(event.key === "Home" ? 0 : count - 1); }
  };

  if (!current) return <section ref={root} className={`og-root ${className}`} style={style}><style>{styles}</style><p className="og-empty">Add images to start your gallery.</p></section>;
  return <section ref={root} className={`og-root ${className}`} style={{ "--og-accent": current.accent || "var(--color-primary, #3b6ae8)", ...style } as CSSProperties}
    aria-roledescription="carousel" aria-labelledby={headingId} aria-describedby={instructionId} onKeyDown={keyboard}
    onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
    onFocusCapture={() => setFocused(true)} onBlurCapture={event => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false); }}>
    <style>{styles}</style>
    <div className="og-atmosphere" aria-hidden="true"><div className="og-halo" />{showGrid && <svg className="og-grid" viewBox="0 0 1200 720" preserveAspectRatio="none">
      {Array.from({ length: 25 }, (_, i) => { const x = i * 50; return <path key={`v${i}`} d={`M${x},0 Q${600 + (x - 600) * 0.64},360 ${x},720`} />; })}
      {Array.from({ length: 17 }, (_, i) => { const y = i * 45; return <path key={`h${i}`} d={`M0,${y} Q600,${360 + (y - 360) * 0.6} 1200,${y}`} />; })}
    </svg>}</div>
    <header className="og-topline"><span className="og-brand">{brand || "Gallery"}</span><span className="og-topnote"><i /> Interactive collection</span><span className="og-edition">{pad(count)} perspectives</span></header>
    <div className="og-intro"><p className="og-eyebrow">{eyebrow}</p><h2 id={headingId}>{title}</h2></div>
    <div className="og-viewport">
      <div className="og-stage" ref={stage}>
        <div className="og-plane" ref={plane}>
          {items.map((item, index) => <div key={item.id} className="og-card" data-active={index === active} aria-hidden={index !== active}
            onClick={() => { if (index !== active) navigate(index); }}>
            <div className="og-image-wrap"><img src={item.image} alt={item.alt} draggable={false} loading={count <= 8 || index === initialIndex ? "eager" : "lazy"} decoding="async" onError={event => { event.currentTarget.style.opacity = "0"; }} onLoad={event => { event.currentTarget.style.opacity = "1"; }} /><span className="og-image-fallback">{item.title}</span></div>
            <span className="og-card-index" aria-hidden="true">{pad(index + 1)} <span>/ {pad(count)}</span></span>
            <span className="og-card-corner" aria-hidden="true">↗</span>
            <div className="og-card-edge" aria-hidden="true" />
          </div>)}
        </div>
      </div>
    </div>
    <div className="og-proxy" ref={proxy} aria-hidden="true" />
    <div className="og-bottom">
      <div className="og-caption" ref={caption}><div className="og-caption-meta"><span>{pad(active + 1)} / {pad(count)}</span><span>{current.subtitle}</span></div><h3 key={current.id}>{current.title}</h3>{current.href && <a className="og-project-link" href={current.href}>Explore project <Arrow /></a>}</div>
      <div className="og-navigation"><div className="og-buttons"><button type="button" onClick={() => navigate(-1, true)} aria-label="Previous image" disabled={count < 2}><Arrow back /></button><button type="button" className="og-play" onClick={() => { if (!playing) { setHovered(false); setFocused(false); } setPlaying(!playing); }} disabled={reduced || count < 2} aria-label={playing ? "Pause automatic rotation" : "Start automatic rotation"} title={reduced ? "Automatic motion is disabled by your reduced motion preference" : undefined}>{playing ? <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M4 3h2v10H4zm6 0h2v10h-2z" /></svg> : <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="m5 3 8 5-8 5z" /></svg>}</button><button type="button" onClick={() => navigate(1, true)} aria-label="Next image" disabled={count < 2}><Arrow /></button></div><p id={instructionId}>Drag to explore <span>·</span> Arrow keys to navigate</p></div>
    </div>
    <div className="og-pagination" aria-label="Choose an image">{items.map((item, index) => <button key={item.id} type="button" aria-label={`Show ${pad(index + 1)}: ${item.title}`} aria-current={index === active ? "true" : undefined} onClick={() => navigate(index)}><span /><small>{pad(index + 1)}</small></button>)}</div>
    <span className="og-sr" role="status" aria-live={playing ? "off" : "polite"} aria-atomic="true">{current.title}. Image {active + 1} of {count}.</span>
  </section>;
}

const styles = `
.og-root{position:relative;isolation:isolate;overflow:hidden;box-sizing:border-box;background:var(--color-background,light-dark(#f5f6f8,#090c12));color:var(--color-foreground,light-dark(#171b26,#f4f5f8));font-family:var(--og-font,Inter,ui-sans-serif,system-ui,sans-serif);padding:30px clamp(22px,4.6vw,76px) 26px;min-width:0;--og-line:color-mix(in srgb,var(--color-border,light-dark(#c2c7cf,#737b8d)) 40%,transparent)}
.og-root:not([data-ready]) .og-card:not([data-active=true]){visibility:hidden}.og-root *{box-sizing:border-box}.og-root button,.og-root a{-webkit-tap-highlight-color:transparent}.og-root button{font:inherit;color:inherit}.og-root button:focus-visible,.og-root a:focus-visible{outline:2px solid var(--color-primary,#4e7eff);outline-offset:5px}.og-atmosphere{position:absolute;inset:0;overflow:hidden;z-index:-1;pointer-events:none}.og-halo{position:absolute;left:10%;right:10%;top:16%;height:70%;background:radial-gradient(ellipse,color-mix(in srgb,var(--og-accent) 18%,transparent),transparent 65%);filter:blur(48px);transition:background 1.2s}.og-grid{position:absolute;inset:7% 0 4%;width:100%;height:88%;fill:none;stroke:var(--og-line);stroke-width:.65;mask-image:radial-gradient(ellipse at center,#000,transparent 75%);opacity:.65}.og-topline{display:flex;align-items:center;justify-content:space-between;gap:16px;font-size:10px;letter-spacing:.12em;text-transform:uppercase}.og-brand{font-size:13px;font-weight:750;letter-spacing:.045em}.og-topnote{display:flex;align-items:center;gap:9px;color:var(--color-muted-foreground,#81899a);letter-spacing:.04em;text-transform:none}.og-topnote i{width:5px;height:5px;border-radius:50%;background:var(--color-primary,#7c9dfa)}.og-edition{font-family:ui-monospace,monospace;color:var(--color-muted-foreground,#81899a)}.og-intro{position:relative;margin:30px 0 0;text-align:center;z-index:2;pointer-events:none}.og-eyebrow{margin:0 0 12px;font:10px/1.4 ui-monospace,monospace;letter-spacing:.18em;text-transform:uppercase;color:var(--color-muted-foreground,#81899a)}.og-intro h2{font-weight:500;font-size:clamp(32px,4.5vw,68px);line-height:1.08;letter-spacing:-.065em;margin:0;text-wrap:balance}.og-viewport{margin:4px calc(clamp(22px,4.6vw,76px) * -1) 0;overflow:clip}.og-stage{height:clamp(280px,43svh,450px);position:relative;perspective:1400px;touch-action:pan-y;cursor:grab;user-select:none}.og-stage:active{cursor:grabbing}.og-plane{position:absolute;inset:0;transform-style:preserve-3d}.og-card{position:absolute;left:50%;top:51%;width:min(47%,65svh);max-width:680px;aspect-ratio:1.55;transform:translate(-50%,-50%);background:var(--color-card,#e7e9ef);border:1px solid color-mix(in srgb,var(--color-foreground,#fff) 20%,transparent);border-radius:5px;box-shadow:0 24px 48px -15px #00000040,0 4px 12px #0000001c;will-change:transform;backface-visibility:hidden}.og-image-wrap{position:absolute;inset:0;overflow:hidden;border-radius:4px;background:var(--color-card,#e7e9ef)}.og-image-wrap img{position:relative;z-index:1;width:112%;height:100%;max-width:none;margin-left:-6%;object-fit:cover;pointer-events:none;user-select:none}.og-image-fallback{position:absolute;inset:0;display:grid;place-items:center;padding:30px;font-size:24px;color:var(--color-foreground,#202735)}.og-card-index{position:absolute;left:18px;top:18px;z-index:2;background:#060a1170;backdrop-filter:blur(10px);border:1px solid #ffffff30;color:white;font:10px/1 ui-monospace,monospace;letter-spacing:.08em;padding:9px 10px;border-radius:3px}.og-card-index span{color:#ffffffa8}.og-card-corner{position:absolute;right:18px;bottom:14px;color:white;text-shadow:0 1px 10px #000;z-index:2;font-size:22px}.og-card-edge{position:absolute;inset:0;border:1px solid #ffffff24;border-radius:4px;pointer-events:none}.og-proxy{position:absolute;width:1px;height:1px;visibility:hidden;pointer-events:none}.og-bottom{position:relative;z-index:2;display:flex;justify-content:space-between;gap:32px;align-items:flex-end;margin-top:5px;min-height:100px}.og-caption{max-width:65%;min-height:85px}.og-caption-meta{display:flex;gap:22px;align-items:center;font:10px/1.5 ui-monospace,monospace;letter-spacing:.09em;text-transform:uppercase;color:var(--color-muted-foreground,#81899a);margin-bottom:12px}.og-caption-meta>span:first-child{color:var(--color-primary,#7c9dfa);white-space:nowrap}.og-caption h3{font-size:clamp(27px,3.1vw,43px);font-weight:500;letter-spacing:-.05em;margin:0;line-height:1.15}.og-project-link{display:inline-flex;align-items:center;gap:10px;font-size:12px;color:inherit;margin-top:15px;text-decoration:none}.og-navigation{text-align:right;flex-shrink:0}.og-buttons{display:flex;gap:8px;justify-content:flex-end}.og-buttons button{width:48px;height:48px;display:grid;place-items:center;border:1px solid var(--og-line);background:color-mix(in srgb,var(--color-background,#fff) 60%,transparent);border-radius:50%;cursor:pointer;transition:background .2s,color .2s,transform .2s}.og-buttons button:hover:not(:disabled){background:var(--color-foreground,#162035);color:var(--color-background,#fff);transform:translateY(-2px)}.og-buttons .og-play{width:40px;height:40px;align-self:center}.og-buttons button:disabled{opacity:.4;cursor:default}.og-navigation p{font-size:10px;letter-spacing:.01em;color:var(--color-muted-foreground,#81899a);margin:14px 0 0}.og-navigation p span{padding:0 5px}.og-pagination{position:relative;display:flex;gap:9px;margin-top:30px;z-index:2}.og-pagination button{position:relative;flex:1;height:36px;border:0;background:none;padding:0;cursor:pointer;text-align:left;color:var(--color-muted-foreground,#81899a)}.og-pagination button>span{position:absolute;left:0;right:0;top:0;height:1px;background:var(--og-line)}.og-pagination button>span:after{content:'';position:absolute;inset:0;background:var(--color-foreground,#fff);transform:scaleX(0);transform-origin:left;transition:transform .6s cubic-bezier(.2,.8,.2,1)}.og-pagination button[aria-current]>span:after{transform:scaleX(1)}.og-pagination small{font:10px ui-monospace,monospace;opacity:1}.og-pagination button[aria-current] small{opacity:1;color:var(--color-foreground,#fff)}.og-sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}.og-empty{padding:80px 20px;text-align:center}
@media(min-width:1600px){.og-root{padding-left:7%;padding-right:7%}.og-viewport{margin-left:-8.2%;margin-right:-8.2%}.og-stage{height:510px}}
@media(max-width:700px){.og-root{padding-top:23px}.og-topnote{display:none}.og-brand{font-size:11px}.og-edition{font-size:9px}.og-intro{margin-top:42px}.og-intro h2{font-size:clamp(34px,7vw,48px);max-width:410px;margin:auto}.og-stage{height:340px;perspective:950px}.og-card{width:72%;aspect-ratio:1.2}.og-bottom{gap:20px;align-items:flex-start;margin-top:0}.og-caption{max-width:100%;flex:1;min-height:100px}.og-caption-meta{gap:12px;flex-wrap:wrap;font-size:9px;margin-bottom:9px}.og-caption h3{font-size:29px}.og-navigation p{display:none}.og-buttons{gap:6px;flex-wrap:wrap;width:90px}.og-buttons button{height:40px;width:40px}.og-buttons .og-play{order:3;margin-left:auto}.og-pagination{margin-top:22px}.og-card-index{top:12px;left:12px;font-size:9px;padding:7px}.og-card-corner{bottom:10px;right:12px}}
@media(max-width:420px){.og-stage{height:310px}.og-intro{margin-top:36px}.og-intro h2{font-size:35px}.og-topline{gap:10px}.og-caption-meta{letter-spacing:.025em}.og-caption h3{font-size:27px}.og-caption{min-height:108px}}
@media(max-height:530px) and (min-width:650px){.og-root{padding-top:18px;padding-bottom:10px}.og-intro{margin-top:22px}.og-intro h2{font-size:36px}.og-stage{height:280px}.og-card{width:44%;aspect-ratio:1.7}.og-bottom{min-height:80px;margin-top:0}.og-caption h3{font-size:28px}.og-pagination{margin-top:10px}}
@media(prefers-reduced-motion:reduce){.og-root *, .og-root *:before,.og-root *:after{animation:none!important;transition:none!important}.og-card{will-change:auto}.og-buttons button:hover:not(:disabled){transform:none}}
`;
