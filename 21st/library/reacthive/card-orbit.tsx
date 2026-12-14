"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

export type OrbitCard = {
  /** The face you see first. */
  front: ReactNode;
  /** The other side. Leave it out and the front shows through, mirrored, like thin paper. */
  back?: ReactNode;
  /** What screen readers hear for this card. */
  label: string;
};

type Props = {
  cards: OrbitCard[];
  /** Optional. Lies flat in the middle of the ring and rolls away when the cards gather. Reads --spin (degrees). */
  center?: ReactNode;
  /** Grid columns on wider screens. Phones get one, full width, and scroll through it. */
  columns?: number;
  /** Height of the section, in screens. More is slower. */
  length?: number;
  /** How many times the ring turns before the first card leaves it. 0.75 brings a card to the front three times. */
  turns?: number;
  /** How much the cards follow the curve of the ring: 0 is flat, 1 bends them exactly round it, like slices of a cylinder. */
  curve?: number;
  /** Card height as a share of its width. */
  aspect?: number;
  /** Share of the screen kept free above the grid, for a heading. */
  headroom?: number;
  /** Share of the screen kept free below the grid. */
  footroom?: number;
  /** The coloured light below. It tints the cards nearest you, and the ones flying low through it, like light on paper. */
  glow?: string;
  /** The colour cards fall into as they turn away: any CSS colour or variable. Follows the theme's background by default. */
  shade?: string;
  /** Layers inside the pinned screen, under the cards unless you lift them. They can read --p (scroll progress, 0 to 1),
   *  --form (how far the grid has formed, 0 to 1) and --pan (how far a phone's stack has scrolled up, in pixels). */
  children?: ReactNode;
  className?: string;
};

const SEG = 12; // strips per card, so it can bend round the ring
const HALF = SEG / 2;
const TAU = Math.PI * 2;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const inOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const outCubic = (t: number) => 1 - (1 - t) ** 3;
const DEG = 180 / Math.PI;

/** One strip of a card: its slice of the front and the back, and the next strip hinged on its far edge. */
function Strip({ card, side, k }: { card: OrbitCard; side: 1 | -1; k: number }) {
  // Where this strip starts across the card, as a share of the card's width.
  const a = side > 0 ? 0.5 + k / SEG : 0.5 - (k + 1) / SEG;
  const b = 1 - a - 1 / SEG;
  // Each strip overlaps its neighbours by a pixel, so no hairline shows between them.
  const pct = (v: number) => `calc(${(v * 100).toFixed(3)}% - 1px)`;
  const turn = side > 0 ? `rotateY(calc(var(--r) * ${k === 0 ? 0.5 : 1}deg))` : `rotateY(calc(var(--l) * ${k === 0 ? -0.5 : -1}deg))`;
  const layer = {
    left: `${(-a * SEG * 100).toFixed(3)}%`,
    width: `${SEG * 100}%`,
  };
  // The light spans the whole card in every strip, so it reads as one smooth surface: an even shade for the way
  // the card faces, a little more toward its curved edges, and the coloured light.
  const overlays = (
    <>
      <span className="pointer-events-none absolute inset-0" style={{ background: "var(--shade)", opacity: "var(--sh)" }} />
      <span className="pointer-events-none absolute inset-0" style={{ background: "linear-gradient(90deg, var(--shade), transparent 32%, transparent 68%, var(--shade))", opacity: "var(--edge)" }} />
      <span className="pointer-events-none absolute inset-0 mix-blend-multiply" style={{ background: "var(--glow)", opacity: "var(--lit)" }} />
    </>
  );
  return (
    <div
      className="absolute top-0 h-full [transform-style:preserve-3d]"
      style={{
        width: k === 0 ? `${100 / SEG}%` : "100%",
        ...(side > 0 ? { left: k === 0 ? "50%" : "100%", transformOrigin: "0 50%" } : { right: k === 0 ? "50%" : "100%", transformOrigin: "100% 50%" }),
        transform: turn,
      }}
    >
      <div className="absolute top-0 h-full overflow-hidden [backface-visibility:hidden]" style={{ ...layer, clipPath: `inset(0 ${pct(b)} 0 ${pct(a)})`, ...(card.back ? {} : { backfaceVisibility: "visible" }) }}>
        {card.front}
        {overlays}
      </div>
      {card.back && (
        <div className="absolute top-0 h-full overflow-hidden [backface-visibility:hidden]" style={{ ...layer, transform: "rotateY(180deg)", clipPath: `inset(0 ${pct(a)} 0 ${pct(b)})` }}>
          {card.back}
          {overlays}
        </div>
      )}
      {k + 1 < HALF && (
        <div className="absolute inset-0 [transform-style:preserve-3d]">
          <Strip card={card} side={side} k={k + 1} />
        </div>
      )}
    </div>
  );
}

/**
 * Cards on a tilted ring that fall into a grid. Each card bends gently round the ring, like a slice of a
 * cylinder. As you scroll the ring turns, each card shows its back as it swings round the far side and takes on
 * the colour of the light when it comes close. Drag sideways to spin the ring yourself. Further down the cards
 * leave the ring one after another, swing out through the lower right and turn up into a grid, flattening as
 * they land.
 */
export function CardOrbit({ cards, center, columns = 2, length = 4.5, turns = 0.75, curve = 1, aspect = 0.62, headroom = 0.24, footroom = 0.07, glow = "#3ff2a4", shade = "var(--background, #03130c)", children, className = "" }: Props) {
  const section = useRef<HTMLElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const settings = useRef({ columns, length, turns, curve, aspect, headroom, footroom });
  useEffect(() => {
    settings.current = { columns, length, turns, curve, aspect, headroom, footroom };
  });

  useEffect(() => {
    const sec = section.current!;
    const pane = panel.current!;
    const els = [...pane.querySelectorAll<HTMLDivElement>("[data-card]")];
    const disc = pane.querySelector<HTMLDivElement>("[data-center]");
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const n = els.length;
    // Each card's own wobble, so the ring doesn't move as one stiff wheel.
    const own = els.map((_, i) => ({ phase: i * 2.399, lift: Math.sin(i * 1.7) * 0.5, tumble: i % 2 ? 1 : -1 }));
    const state = els.map(() => ({ hover: 0, hx: 0, hy: 0 }));
    let raf = 0;
    let then = performance.now();
    let clock = 0;
    let P = -1;
    let spin = 0; // the ring's own turning, from idle drift and dragging
    let omega = 0;
    let drag: { x: number; t: number; v: number } | null = null;
    let pointer = { x: -1e4, y: -1e4 };
    let W = 0;
    let H = 0;
    let size = { w: 0, h: 0 };
    let grid: { x: number; y: number }[] = [];
    let overflow = 0; // how much taller the grid is than the room for it, on phones
    const born = performance.now();

    const layout = () => {
      W = pane.clientWidth;
      H = pane.clientHeight;
      const { columns, length, aspect, headroom, footroom } = settings.current;
      // Phones get one column at full width. It can be taller than the screen; then the section grows and the
      // stack scrolls up as the cards land, so every card is seen arriving.
      const phone = W < 640;
      const cols = phone ? 1 : Math.min(columns, n);
      const rows = Math.ceil(n / cols);
      const gap = phone ? 14 : clamp(W * 0.014, 10, 22);
      const availW = Math.min(W * 0.9, 1280);
      const availH = H * (1 - headroom - footroom);
      const w = phone ? Math.min(availW, 520) : Math.min((availW - gap * (cols - 1)) / cols, (availH - gap * (rows - 1)) / rows / aspect);
      size = { w, h: w * aspect };
      const totalH = rows * size.h + (rows - 1) * gap;
      overflow = Math.max(0, totalH - availH);
      const top = H * headroom + Math.max(0, (availH - totalH) / 2) - H / 2;
      sec.style.height = `calc(${length} * 100svh + ${Math.round(overflow * 1.6)}px)`;
      grid = els.map((_, i) => {
        const r = Math.floor(i / cols);
        const inRow = Math.min(cols, n - r * cols);
        const rowW = inRow * w + (inRow - 1) * gap;
        const c = i % cols;
        return { x: -rowW / 2 + c * (w + gap) + w / 2, y: top + r * (size.h + gap) + size.h / 2 };
      });
      els.forEach((el) => {
        el.style.width = `${w}px`;
        el.style.height = `${size.h}px`;
        el.style.margin = `${-size.h / 2}px 0 0 ${-w / 2}px`;
      });
      pane.style.perspective = `${Math.max(900, W * 1.1)}px`;
    };

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - then) / 1000);
      then = now;
      clock += dt;
      const { turns, curve } = settings.current;

      // Scroll progress through the section, eased so the motion glides.
      const rect = sec.getBoundingClientRect();
      const target = reduced ? 1 : clamp(-rect.top / Math.max(1, rect.height - H));
      P = P < 0 ? target : P + (target - P) * (1 - Math.exp(-dt * 7));
      pane.style.setProperty("--p", P.toFixed(4));

      // The first card leaves the ring at G0; the others follow STAGGER apart and each takes FLIGHT to land.
      const G0 = 0.4;
      const STAGGER = 0.07;
      const FLIGHT = 0.3;
      const last = G0 + (n - 1) * STAGGER + FLIGHT;
      const gather = clamp((P - (G0 - 0.06)) / 0.06);
      // The ring turns with the scroll at one steady rate, `turns` times before the first card leaves, and keeps
      // turning while the cards peel off, so there is no pause between the two. It also drifts a little on its
      // own and spins when dragged, until the cards start to leave.
      const rate = (turns * TAU) / G0;
      const scrolled = rate * Math.min(P, last);
      if (!drag) {
        omega *= Math.exp(-dt * 1.5);
        spin += (omega + 0.08) * dt * (1 - gather);
      }
      const A = scrolled + spin;
      // On phones the stack scrolls up while the later cards land, ending with the last one in view.
      const pt = clamp((P - (G0 + FLIGHT * 0.6)) / (0.97 - (G0 + FLIGHT * 0.6)));
      const pan = overflow * pt * pt * (3 - 2 * pt);
      pane.style.setProperty("--pan", pan.toFixed(1));
      let formed = 0;
      let hoverMoving = false;

      const intro = reduced ? 1 : outCubic(clamp((now - born) / 1600));
      const R = Math.min(W * (W < 640 ? 0.46 : W < 1024 ? 0.4 : 0.34), H * 0.5) * (0.35 + 0.65 * intro);
      const tilt = 16; // degrees: the far side of the ring sits higher
      const ta = tilt / DEG;
      const ringY = H * 0.05;
      // Cards on the ring share its circumference with a little air between them, up to their size in the grid.
      const orbitScale = Math.min(1, Math.min(R * 1.1, ((TAU * R) / n) * 0.84) / size.w) * intro;
      // Cards leave the ring through the lower right and swing up into the grid.
      const swing = { x: W * 0.5, y: H * 0.62 };

      els.forEach((el, i) => {
        const o = own[i];
        // Orbit pose.
        const th = A + (i / n) * TAU;
        const wob = 1 - gather;
        const ox = R * Math.cos(th);
        const zr = R * Math.sin(th);
        const oy = ringY - zr * Math.sin(ta) + Math.sin(clock * 0.9 + o.phase) * 8 * wob + o.lift * 18;
        const oz = zr * Math.cos(ta);
        const oyaw = 90 - th * DEG + Math.sin(clock * 0.6 + o.phase) * 5 * wob;
        const opitch = -tilt * 0.6 + Math.sin(clock * 0.7 + o.phase * 1.3) * 4 * wob;
        const oroll = Math.sin(clock * 0.5 + o.phase * 0.7) * 3 * wob;

        // Grid pose, and the flight between: staggered, out through the lower right and up into place, with a
        // tumble that unwinds as it lands. The card keeps turning with the ring as it leaves, fading out of it,
        // so it peels off mid-turn. It lands face up: the nearest whole turn from where it was when it left.
        const start = G0 + i * STAGGER;
        const t = reduced ? 1 : clamp((P - start) / FLIGHT);
        const e = inOut(t);
        const fly = Math.sin(Math.PI * t);
        const yawEnd = Math.round((90 - (rate * start + spin + (i / n) * TAU) * DEG) / 360) * 360;
        const g = { x: grid[i].x, y: grid[i].y - pan };
        formed += e / n;

        // Hover in the grid: lean toward the pointer.
        const s = state[i];
        const inside = e > 0.98 && Math.abs(pointer.x - g.x) < size.w / 2 && Math.abs(pointer.y - g.y) < size.h / 2;
        const k = 1 - Math.exp(-dt * 8);
        if (Math.abs((inside ? 1 : 0) - s.hover) > 1e-3) hoverMoving = true;
        s.hover += ((inside ? 1 : 0) - s.hover) * k;
        if (inside) {
          s.hx += ((pointer.x - g.x) / (size.w / 2) - s.hx) * k;
          s.hy += ((pointer.y - g.y) / (size.h / 2) - s.hy) * k;
        }

        const u = 1 - e;
        const x = u * u * ox + 2 * u * e * swing.x + e * e * g.x;
        const y = u * u * oy + 2 * u * e * swing.y + e * e * g.y;
        const z = oz * u + fly * 140 + s.hover * 40;
        const yaw = oyaw + (yawEnd - oyaw) * e + s.hover * s.hx * 10;
        const pitch = opitch * (1 - e) + fly * 70 * o.tumble - s.hover * s.hy * 10;
        const roll = oroll * (1 - e) - fly * 28;
        const scale = orbitScale + (1 - orbitScale) * e;
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) rotateX(${pitch.toFixed(2)}deg) rotateY(${yaw.toFixed(2)}deg) rotateZ(${roll.toFixed(2)}deg) scale(${scale.toFixed(4)})`;

        // Bend: the arc the card covers on the ring, split evenly between the strips, so the edges curve in toward
        // the middle. It eases flat as the card flies to the grid.
        const arc = reduced ? 0 : ((size.w * orbitScale) / Math.max(R, 1)) * DEG * curve * (1 - e);
        el.style.setProperty("--r", (arc / SEG).toFixed(3));
        el.style.setProperty("--l", (arc / SEG).toFixed(3));
        // Light: dimmer at the back of the ring and as it turns edge on, tinted by the light below when near it or
        // passing low through it, clean in the grid.
        const face = Math.cos(yaw / DEG) * Math.cos(pitch / DEG);
        const dim = (1 - (Math.sin(th) + 1) / 2) * 0.32 * (1 - e);
        el.style.setProperty("--sh", (dim + 0.4 * (1 - face * face)).toFixed(3));
        el.style.setProperty("--edge", Math.min(0.45, arc / 160).toFixed(3));
        el.style.setProperty("--lit", Math.max((0.12 + 0.78 * Math.max(0, Math.sin(th))) * (1 - e), fly * 0.75).toFixed(3));
      });

      pane.style.setProperty("--form", formed.toFixed(3));

      // The middle lies in the ring, turning; when the cards gather it stands up and rolls off to the left.
      if (disc) {
        const d = R * 1.24;
        disc.style.width = disc.style.height = `${d}px`;
        disc.style.margin = `${-d / 2}px 0 0 ${-d / 2}px`;
        const go = inOut(clamp((P - (G0 - 0.08)) / 0.24));
        const stand = clamp(go * 2.2);
        const away = clamp(go * 1.4 - 0.4);
        const dx = -away * (W / 2 + d);
        const lie = 90 - tilt;
        disc.style.transform = `translate3d(${dx.toFixed(1)}px, ${(ringY + stand * H * 0.08).toFixed(1)}px, 0) rotateX(${(lie * (1 - inOut(stand))).toFixed(2)}deg) rotateZ(${((dx / (d / 2)) * DEG).toFixed(1)}deg) scale(${(intro * (1 - 0.2 * stand)).toFixed(4)})`;
        disc.style.setProperty("--spin", ((A * DEG * 1.6 + clock * 40) % 360).toFixed(1));
        disc.style.visibility = away >= 1 ? "hidden" : "visible";
      }

      // Keep going only while on screen and something moves: the ring's own drift, the scroll easing in, a drag or
      // throw, the intro, a hover. Otherwise rest until a scroll, a pointer or a resize wakes it.
      const moving = !reduced && (gather < 1 || Math.abs(target - P) > 1e-4 || !!drag || Math.abs(omega) > 1e-3 || now - born < 1700 || hoverMoving);
      if (visible && moving) raf = requestAnimationFrame(frame);
      else running = false;
    };

    let running = false;
    let visible = true;
    const wake = () => {
      if (running || !visible) return;
      running = true;
      then = performance.now();
      raf = requestAnimationFrame(frame);
    };
    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        wake();
      },
      { rootMargin: "100px" },
    );
    io.observe(sec);
    addEventListener("scroll", wake, { passive: true });

    layout();
    const ro = new ResizeObserver(() => {
      layout();
      wake();
    });
    ro.observe(pane);
    wake();

    const local = (e: PointerEvent) => {
      const b = pane.getBoundingClientRect();
      return { x: e.clientX - b.left - b.width / 2, y: e.clientY - b.top - b.height / 2 };
    };
    const onDown = (e: PointerEvent) => {
      wake();
      if (reduced || P > 0.34) return;
      drag = { x: e.clientX, t: performance.now(), v: 0 };
      omega = 0;
      pane.setPointerCapture(e.pointerId);
      pane.style.cursor = "grabbing";
    };
    const onMove = (e: PointerEvent) => {
      pointer = local(e);
      wake();
      if (!drag) return;
      const now = performance.now();
      const dx = e.clientX - drag.x;
      const turn = (-dx / Math.max(300, W * 0.5)) * Math.PI;
      spin += turn;
      const v = turn / Math.max(0.008, (now - drag.t) / 1000);
      drag.v += (v - drag.v) * 0.4;
      drag.x = e.clientX;
      drag.t = now;
    };
    const onUp = () => {
      if (!drag) return;
      omega = clamp(drag.v, -6, 6);
      drag = null;
      pane.style.cursor = "";
    };
    const onLeave = () => {
      pointer = { x: -1e4, y: -1e4 };
      wake();
    };
    pane.addEventListener("pointerdown", onDown);
    pane.addEventListener("pointermove", onMove);
    pane.addEventListener("pointerup", onUp);
    pane.addEventListener("pointercancel", onUp);
    pane.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      removeEventListener("scroll", wake);
      ro.disconnect();
      pane.removeEventListener("pointerdown", onDown);
      pane.removeEventListener("pointermove", onMove);
      pane.removeEventListener("pointerup", onUp);
      pane.removeEventListener("pointercancel", onUp);
      pane.removeEventListener("pointerleave", onLeave);
    };
  }, [cards.length]);

  return (
    <section ref={section} className={`relative ${className}`} style={{ height: `calc(${length} * 100svh)` }}>
      <div
        ref={panel}
        className="sticky top-0 h-svh cursor-grab touch-pan-y overflow-hidden select-none"
        style={{ "--glow": glow, "--shade": shade, "--p": 0, "--form": 0, "--pan": 0 } as CSSProperties}
      >
        {children}
        <div className="pointer-events-none absolute top-1/2 left-1/2 h-0 w-0 [transform-style:preserve-3d]" aria-hidden="true">
          {center && (
            <div data-center className="absolute top-0 left-0 [transform-style:preserve-3d]">
              {center}
            </div>
          )}
          {cards.map((card, i) => (
            <div key={i} data-card className="absolute top-0 left-0 will-change-transform [transform-style:preserve-3d]">
              <Strip card={card} side={1} k={0} />
              <Strip card={card} side={-1} k={0} />
            </div>
          ))}
        </div>
        <ul className="sr-only">
          {cards.map((c, i) => (
            <li key={i}>{c.label}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default CardOrbit;
