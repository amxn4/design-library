import { useEffect, useRef, type CSSProperties } from "react";
import "../../index.css";

const CONFIG = {
  TITLE: "Holographic",
  SUBTITLE: "Card",
  MAX_TILT: 14, // deg
  REST: { rx: 4, ry: -6 },
  SPRING_K: 170,
  SPRING_ZETA: 0.85,
  HOVER_SCALE: 1.035,
  INVERT_TILT: false,
  EXTRUDE_LAYERS: 12,
  EXTRUDE_STEP: 1.3, // px
  SUB_LAYERS: 4,
  SUB_STEP: 1, // px
};

const clamp = (v: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, v));

function on<K extends keyof HTMLElementEventMap>(
  el: HTMLElement,
  type: K,
  fn: (e: HTMLElementEventMap[K]) => void,
): () => void {
  el.addEventListener(type, fn);
  return () => el.removeEventListener(type, fn);
}

function Extruded({
  text,
  layers,
  step,
  className,
}: {
  text: string;
  layers: number;
  step: number;
  className: string;
}) {
  return (
    <span className={`ext ${className}`} style={{ "--step": `${step}px` } as CSSProperties}>
      {Array.from({ length: layers }, (_, k) => (
        <span
          key={k}
          className="ext-layer"
          aria-hidden="true"
          style={{ "--i": layers - k } as CSSProperties}
        >
          {text}
        </span>
      ))}
      <span className="ext-face">{text}</span>
    </span>
  );
}

export default function HolographicCard() {
  const rigRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const rig = rigRef.current;
    if (!rig) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const { REST, MAX_TILT, SPRING_K, SPRING_ZETA, HOVER_SCALE } = CONFIG;
    const C = 2 * SPRING_ZETA * Math.sqrt(SPRING_K);
    const dir = CONFIG.INVERT_TILT ? -1 : 1;

    let rect = rig.getBoundingClientRect();
    const measure = () => {
      rect = rig.getBoundingClientRect();
    };

    // current (smoothed) state and pointer input
    const s = {
      rx: REST.rx,
      ry: REST.ry,
      vx: 0,
      vy: 0,
      mx: 0.5 * rect.width,
      my: 0.64 * rect.height,
      hover: 0,
      scale: 1,
    };
    const ptr = { x: 0.5, y: 0.5 };
    let hovering = false;
    let focused = false;
    let clock = 0;

    const setPointer = (e: PointerEvent) => {
      ptr.x = clamp((e.clientX - rect.left) / Math.max(rect.width, 1), 0, 1);
      ptr.y = clamp((e.clientY - rect.top) / Math.max(rect.height, 1), 0, 1);
    };

    const set = (name: string, value: string) => rig.style.setProperty(name, value);
    const write = () => {
      const w = Math.max(rect.width, 1);
      const h = Math.max(rect.height, 1);
      set("--rx", `${s.rx.toFixed(3)}deg`);
      set("--ry", `${s.ry.toFixed(3)}deg`);
      set("--scale", s.scale.toFixed(4));
      set("--mx", `${s.mx.toFixed(1)}px`);
      set("--my", `${s.my.toFixed(1)}px`);
      set("--px", clamp(s.mx / w, 0, 1).toFixed(4));
      set("--py", clamp(s.my / h, 0, 1).toFixed(4));
      set("--hover", s.hover.toFixed(4));
    };

    let raf = 0;
    let last = performance.now();

    const frame = (now: number) => {
      if (document.hidden) return;
      const dt = clamp((now - last) / 1000, 0, 1 / 30);
      last = now;
      clock += dt;

      const calm = reduce.matches;
      const active = hovering || focused;
      const W = rect.width;
      const H = rect.height;

      // ---- targets ----
      let tRx: number;
      let tRy: number;
      let tScale: number;
      let tHover: number;
      let tx: number;
      let ty: number;

      if (hovering) {
        tRy = (ptr.x - 0.5) * 2 * MAX_TILT * dir;
        tRx = -(ptr.y - 0.5) * 2 * MAX_TILT * dir;
        tScale = HOVER_SCALE;
        tHover = 1;
        tx = ptr.x * W;
        ty = ptr.y * H;
      } else if (focused) {
        tRx = REST.rx;
        tRy = REST.ry;
        tScale = HOVER_SCALE;
        tHover = 1;
        tx = W * 0.5;
        ty = H * 0.5;
      } else {
        tRx = REST.rx + (calm ? 0 : Math.sin(clock * 0.55) * 1.6);
        tRy = REST.ry + (calm ? 0 : Math.cos(clock * 0.4) * 2.2);
        tScale = 1;
        tHover = 0;
        tx = (0.5 + (calm ? 0 : 0.28 * Math.sin(clock * 0.35))) * W;
        ty = (0.42 + (calm ? 0 : 0.22 * Math.cos(clock * 0.27))) * H;
      }

      if (calm) {
        tRx = 0;
        tRy = 0;
        tScale = 1;
      }

      // ---- hover amount (fast in, slow out) ----
      const hoverRate = tHover > s.hover ? 10 : 4.5;
      s.hover += (tHover - s.hover) * (1 - Math.exp(-dt * hoverRate));

      // ---- scale ----
      s.scale += (tScale - s.scale) * (1 - Math.exp(-dt * 8));

      // ---- light: follows pointer, freezes while fading out, then hands over to idle path ----
      if (active) {
        const k = 1 - Math.exp(-dt * 14);
        s.mx += (tx - s.mx) * k;
        s.my += (ty - s.my) * k;
      } else if (s.hover < 0.05) {
        const k = 1 - Math.exp(-dt * 2);
        s.mx += (tx - s.mx) * k;
        s.my += (ty - s.my) * k;
      }

      // ---- rotation: spring (or direct in reduced motion) ----
      if (calm) {
        s.rx = 0;
        s.ry = 0;
        s.vx = 0;
        s.vy = 0;
      } else {
        const ax = (tRx - s.rx) * SPRING_K - s.vx * C;
        s.vx += ax * dt;
        s.rx += s.vx * dt;
        const ay = (tRy - s.ry) * SPRING_K - s.vy * C;
        s.vy += ay * dt;
        s.ry += s.vy * dt;
      }

      write();
      raf = requestAnimationFrame(frame);
    };

    // ---- listeners ----
    const cleanups: Array<() => void> = [];

    const enter = (e: PointerEvent) => {
      if (!e.isPrimary) return;
      measure();
      setPointer(e);
      hovering = true;
    };
    const move = (e: PointerEvent) => {
      if (!e.isPrimary || !hovering) return;
      setPointer(e);
    };
    const leave = (e: PointerEvent) => {
      if (!e.isPrimary) return;
      hovering = false;
    };

    cleanups.push(on(rig, "pointerenter", enter));
    cleanups.push(on(rig, "pointerdown", enter));
    cleanups.push(on(rig, "pointermove", move));
    cleanups.push(on(rig, "pointerleave", leave));
    cleanups.push(on(rig, "pointercancel", leave));
    cleanups.push(
      on(rig, "pointerup", (e) => {
        if (e.pointerType !== "mouse") leave(e);
      }),
    );
    cleanups.push(
      on(rig, "focus", () => {
        try {
          focused = rig.matches(":focus-visible");
        } catch {
          focused = true;
        }
      }),
    );
    cleanups.push(
      on(rig, "blur", () => {
        focused = false;
      }),
    );

    const onWindowBlur = () => {
      hovering = false;
      focused = false;
    };
    window.addEventListener("blur", onWindowBlur);
    cleanups.push(() => window.removeEventListener("blur", onWindowBlur));

    window.addEventListener("resize", measure);
    cleanups.push(() => window.removeEventListener("resize", measure));

    const onVis = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };
    document.addEventListener("visibilitychange", onVis);
    cleanups.push(() => document.removeEventListener("visibilitychange", onVis));

    const ro = new ResizeObserver(measure);
    ro.observe(rig);

    write();
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      cleanups.forEach((fn) => fn());
      ro.disconnect();
    };
  }, []);

  return (
    <div className="stage">
      <div className="rig" ref={rigRef} tabIndex={0}>
        <div className="underglow" aria-hidden="true" />
        <div className="card" role="presentation">
          <div className="surface" aria-hidden="true">
            <div className="body" />
            <div className="foil" />
            <div className="pattern dots" />
            <div className="pattern hatch" />
            <div className="pattern glyphs" />
            <div className="glare" />
            <div className="ticks" />
            <div className="rim" />
          </div>
          <div className="content">
            <h1 className="title">
              <Extruded
                text={CONFIG.TITLE}
                layers={CONFIG.EXTRUDE_LAYERS}
                step={CONFIG.EXTRUDE_STEP}
                className="ext-title"
              />
            </h1>
            <p className="subtitle">
              <Extruded
                text={CONFIG.SUBTITLE}
                layers={CONFIG.SUB_LAYERS}
                step={CONFIG.SUB_STEP}
                className="ext-sub"
              />
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}