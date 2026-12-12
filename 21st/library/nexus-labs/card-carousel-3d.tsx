"use client";

import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import {
  animate,
  motion,
  useMotionTemplate,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useSpring,
  useTransform,
  useVelocity,
  type AnimationPlaybackControls,
  type MotionValue,
} from "framer-motion";
import { useSound } from "@/lib/ui-sounds";

export type CarouselCard = {
  id: string;
  name: string;
  /** The line under the name: a place, a price, a date. */
  price: string;
  /** Photo that fills the card (any URL you host). Without it a phone is drawn in `color`. */
  image?: string;
  /** Finish colour for the drawn product. */
  color?: string;
};

export type CardCarousel3DProps = {
  cards?: CarouselCard[];
  /** Cylinder radius in px. Defaults to a radius that fits the cards edge to edge. */
  radius?: number;
  /** Card width in px. */
  itemWidth?: number;
  /** Card height in px. */
  itemHeight?: number;
  /** CSS perspective in px. */
  perspective?: number;
  /** Drift continuously (pauses under the pointer). */
  autoRotate?: boolean;
  /** Drift speed multiplier. */
  autoSpeed?: number;
  /** Drag and wheel speed multiplier. */
  scrollSpeed?: number;
  /** Direction for drift and autoplay. */
  direction?: "cw" | "ccw";
  /** Called with the index of the card that settles in front. */
  onChange?: (index: number) => void;
  /** Hint under the dots. Empty string hides it. */
  hint?: string;
  /** Steps to the next card every 2.4s until someone touches it. */
  autoplay?: boolean;
  /** Plays interface sounds on interaction. They follow the site-wide sound switch. Autoplay makes the same sounds once the visitor has used the page. */
  enableSound?: boolean;
  className?: string;
};

export const DEFAULT_CARDS: CarouselCard[] = [
  { id: "lights", name: "Northern lights", price: "Lofoten, Norway", image: "/images/motion-kit/photos/reine-lofoten.jpg" },
  { id: "ice", name: "Blue ice", price: "Vatnajökull, Iceland", image: "/images/motion-kit/photos/ice-cave.jpg" },
  { id: "towers", name: "Three towers", price: "Patagonia, Chile", image: "/images/motion-kit/photos/torres-del-paine.jpg" },
  { id: "canyon", name: "Slot canyon", price: "Arizona, USA", image: "/images/motion-kit/photos/antelope-canyon.jpg" },
  { id: "dunes", name: "Dunes at dusk", price: "The desert, at golden hour", image: "/images/motion-kit/photos/dunes-at-dusk.jpg" },
  { id: "fjord", name: "Quiet fjord", price: "Western Norway", image: "/images/motion-kit/photos/fjord.jpg" },
  { id: "falls", name: "The falls", price: "After the rain", image: "/images/motion-kit/photos/waterfall.jpg" },
];

/** Read the clock from event handlers only. */
const clock = () => performance.now();
const mod = (a: number, n: number) => ((a % n) + n) % n;

function Phone({ color, gid }: { color: string; gid: string }) {
  return (
    <svg viewBox="0 0 120 160" className="h-full w-auto" aria-hidden="true">
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity=".55" />
          <stop offset=".45" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="1" stopColor="#000000" stopOpacity=".18" />
        </linearGradient>
      </defs>
      <rect x="24" y="10" width="72" height="140" rx="16" fill="#000" opacity=".12" transform="translate(4 4)" />
      <rect x="24" y="10" width="72" height="140" rx="16" fill={color} stroke="rgba(0,0,0,.12)" />
      <rect x="24" y="10" width="72" height="140" rx="16" fill={`url(#${gid})`} />
      <rect x="31" y="17" width="34" height="34" rx="10" fill="rgba(0,0,0,.14)" />
      <circle cx="41" cy="27" r="6.5" fill="#1d1d1f" stroke="rgba(255,255,255,.35)" />
      <circle cx="56" cy="27" r="6.5" fill="#1d1d1f" stroke="rgba(255,255,255,.35)" />
      <circle cx="41" cy="42" r="6.5" fill="#1d1d1f" stroke="rgba(255,255,255,.35)" />
      <circle cx="56" cy="42" r="2.4" fill="#fff" opacity=".7" />
      <circle cx="60" cy="112" r="9" fill="none" stroke="rgba(0,0,0,.14)" strokeWidth="2" />
    </svg>
  );
}

function Card({
  card,
  index,
  step,
  rot,
  radius,
  width,
  height,
  onPick,
  gid,
}: {
  gid: string;
  card: CarouselCard;
  index: number;
  step: number;
  rot: MotionValue<number>;
  radius: MotionValue<number>;
  width: number;
  height: number;
  onPick: () => void;
}) {
  const angle = index * step;
  const facing = useTransform(rot, (r) => Math.round(Math.cos(((angle + r) * Math.PI) / 180) * 1000) / 1000);
  // cards turning away sink into shade and lose a little focus, so the one in front reads as lit
  const shade = useTransform(facing, [-0.2, 1], [0.62, 0]);
  const soft = useTransform(facing, (f) => Math.round(Math.max(0, 0.92 - f) * 2.4 * 10) / 10);
  const filter = useMotionTemplate`blur(${soft}px)`;
  const backOpacity = useTransform(facing, (f) => Math.round(Math.max(0, -f) * 700) / 1000);
  // each card stands on the circle, turned to face out. (A "rotateY() translateZ()" string lost the first card's
  // position when its angle was 0, leaving it at the back of the ring while it looked like the front.)
  const rad = (angle * Math.PI) / 180;
  const x = useTransform(radius, (r) => Math.sin(rad) * r);
  const z = useTransform(radius, (r) => Math.cos(rad) * r);
  return (
    <motion.div
      className="absolute left-1/2 top-1/2"
      style={{ width, height, marginLeft: -width / 2, marginTop: -height / 2, x, z, rotateY: angle, transformStyle: "preserve-3d" }}
    >
      {/* Back of the card, seen through the far side of the ring. */}
      <motion.span
        className="absolute inset-0 rounded-[22px] bg-[#dcdde1] dark:bg-[#1c1d20]"
        style={{ transform: "rotateY(180deg)", backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden", opacity: backOpacity }}
        aria-hidden="true"
      />
      <motion.button
        style={{ backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden", WebkitBoxReflect: "below 10px linear-gradient(transparent 62%, rgba(0,0,0,.22))" } as CSSProperties}
        type="button"
        tabIndex={-1}
        aria-hidden="true"
        onClick={onPick}
        className="relative block h-full w-full overflow-hidden rounded-[22px] bg-[#d9dadf] text-left shadow-[0_0_0_1px_rgba(0,0,0,.06),0_24px_44px_-26px_rgba(0,0,0,.55)] dark:bg-[#1c1d20] dark:shadow-[0_0_0_1px_rgba(255,255,255,.08),0_24px_44px_-26px_rgba(0,0,0,.95)]"
      >
        {card.image ? (
          // the photo alone goes soft, inside the card's clip, so the card's edge stays crisp
          <motion.img src={card.image} alt="" className="absolute inset-0 h-full w-full scale-[1.04] select-none object-cover" style={{ filter }} draggable={false} />
        ) : (
          <span className="absolute inset-0 flex items-center justify-center bg-[#f5f5f7] py-6 dark:bg-[#2c2c2e]">
            <Phone color={card.color ?? "#d2d2d7"} gid={gid} />
          </span>
        )}
        {/* a soft top light and a floor of shade, so the photo sits in the card like a print under glass */}
        <span className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,.14)_0%,rgba(255,255,255,0)_22%,rgba(0,0,0,0)_55%,rgba(0,0,0,.55)_100%)]" />
        <span className="pointer-events-none absolute inset-0 rounded-[22px] shadow-[inset_0_0_0_1px_rgba(255,255,255,.16)]" />
        <span className="absolute inset-x-4 bottom-4 block">
          <span className="block truncate text-[15px] font-semibold tracking-[-0.015em] text-white">{card.name}</span>
          <span className="mt-0.5 block truncate text-[12px] text-white/75">{card.price}</span>
        </span>
        <motion.span className="pointer-events-none absolute inset-0 rounded-[22px] bg-black" style={{ opacity: shade }} />
      </motion.button>
    </motion.div>
  );
}

/**
 * Product cards standing round a cylinder. Drag or fling it and it coasts,
 * then clicks into place with the nearest card facing you; spin it fast and
 * the cards swing outward and settle back in as it slows. Wheel, arrow keys,
 * dots and a tap on any card all work.
 */
export function CardCarousel3D({
  cards = DEFAULT_CARDS,
  radius,
  itemWidth = 220,
  itemHeight = 300,
  perspective = 1100,
  autoRotate = false,
  autoSpeed = 1,
  scrollSpeed = 1,
  direction = "cw",
  onChange,
  hint = "Drag, scroll or use the arrow keys.",
  autoplay = false,
  enableSound = true,
  className = "",
}: CardCarousel3DProps) {
  const play = useSound(enableSound);
  // When the visitor last moved the carousel, and when autoplay last stepped it. The `autoRotate` drift sets neither, so it stays silent.
  const userAt = useRef(-Infinity);
  const autoAt = useRef(-Infinity);
  const lastTick = useRef(0);
  const lastIdx = useRef(0);
  const n = Math.max(1, cards.length);
  const step = 360 / n;
  const still = useReducedMotion() === true;
  const fit = Math.round(((itemWidth / 2) / Math.tan(Math.PI / Math.max(3, n))) * 1.16);
  const baseR = radius ?? fit;
  const sign = direction === "cw" ? 1 : -1;

  const rot = useMotionValue(0);
  const vel = useVelocity(rot);
  // Centrifugal spread: cards swing out while spinning fast, then spring back in.
  const spread = useSpring(
    useTransform(vel, (v) => (still ? 0 : Math.min(60, Math.abs(v) * 0.05))),
    { stiffness: 140, damping: 14 },
  );
  const r = useTransform(spread, (s) => baseR + s);
  const back = useTransform(r, (x) => -x);
  const tilt = useSpring(useTransform(vel, (v) => (still ? -4 : -4 + Math.max(-6, Math.min(6, v * -0.01)))), { stiffness: 160, damping: 16 });

  const [active, setActive] = useState(0);
  const settled = useRef(0);
  const run = useRef<AnimationPlaybackControls | undefined>(undefined);
  const touched = useRef(false);
  const hovering = useRef(false);
  const dragging = useRef(false);
  const from = useRef(0);
  const stage = useRef<HTMLDivElement>(null);
  const uid = useId().replace(/:/g, "");
  /** Frames the drift waits after anyone moves the carousel. */
  const quiet = useRef(0);
  const wheelT = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useMotionValueEvent(rot, "change", (v) => {
    const i = mod(Math.round(-v / step), n);
    setActive(i);
    if (i !== lastIdx.current) {
      lastIdx.current = i;
      const now = performance.now();
      if (now - lastTick.current > 40) {
        if (dragging.current || now - userAt.current < 1600) {
          lastTick.current = now;
          play("tick", 0.4);
        } else if (now - autoAt.current < 1600) {
          lastTick.current = now;
          play.auto("tick", 0.4);
        }
      }
    }
  });

  const snapTo = (target: number, velocity = 0) => {
    userAt.current = clock();
    run.current?.stop();
    quiet.current = 100;
    run.current = animate(rot, target, { type: "spring", stiffness: still ? 600 : 170, damping: still ? 60 : 19, velocity });
    const i = mod(Math.round(-target / step), n);
    if (i !== settled.current) {
      settled.current = i;
      onChange?.(i);
    }
  };
  const goTo = (i: number) => {
    const cur = rot.get();
    const want = -i * step;
    // Shortest way round.
    const delta = mod(want - cur + 180, 360) - 180;
    snapTo(Math.round((cur + delta) / step) * step);
  };
  const nudge = (d: number) => snapTo((Math.round(rot.get() / step) - d) * step);

  useEffect(() => () => run.current?.stop(), []);

  useEffect(() => {
    if (!autoRotate) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = now - last;
      last = now;
      if (quiet.current > 0) quiet.current -= 1;
      else if (!hovering.current && !dragging.current) {
        rot.set(rot.get() - sign * autoSpeed * dt * 0.012);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [autoRotate, autoSpeed, sign, rot]);

  useEffect(() => {
    if (!autoplay) return;
    const t = setInterval(() => {
      if (touched.current) {
        clearInterval(t);
        return;
      }
      run.current?.stop();
      autoAt.current = clock();
      run.current = animate(rot, (Math.round(rot.get() / step) - sign) * step, { type: "spring", stiffness: 120, damping: 16 });
    }, 2400);
    return () => clearInterval(t);
  }, [autoplay, step, sign, rot]);

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      if (!d) return;
      e.preventDefault();
      touched.current = true;
      userAt.current = clock();
      run.current?.stop();
      quiet.current = 100;
      rot.set(rot.get() - d * 0.18 * scrollSpeed);
      clearTimeout(wheelT.current);
      wheelT.current = setTimeout(() => {
        run.current = animate(rot, Math.round(rot.get() / step) * step, { type: "spring", stiffness: 170, damping: 19 });
      }, 140);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      el.removeEventListener("wheel", onWheel);
      clearTimeout(wheelT.current);
    };
  }, [rot, scrollSpeed, step]);

  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight") nudge(1);
    else if (e.key === "ArrowLeft") nudge(-1);
    else if (e.key === "Home") goTo(0);
    else if (e.key === "End") goTo(n - 1);
    else return;
    e.preventDefault();
    touched.current = true;
  };

  const k = 0.32 * scrollSpeed;
  const current = cards[active];

  return (
    <div className={`flex w-full max-w-full flex-col items-center gap-3 overflow-hidden ${className}`}>
      <motion.div
        ref={stage}
        role="region"
        aria-roledescription="carousel"
        aria-label="Cards"
        tabIndex={0}
        onKeyDown={onKey}
        onPointerEnter={() => {
          hovering.current = true;
        }}
        onPointerLeave={() => {
          hovering.current = false;
        }}
        onPointerDown={() => {
          touched.current = true;
          userAt.current = clock();
          run.current?.stop();
        }}
        onPanStart={() => {
          dragging.current = true;
          from.current = rot.get();
        }}
        onPan={(_, info) => {
          userAt.current = clock();
          rot.set(from.current + info.offset.x * k);
        }}
        onPanEnd={(_, info) => {
          dragging.current = false;
          userAt.current = clock();
          quiet.current = 120;
          run.current = animate(rot, [rot.get()], {
            type: "inertia",
            velocity: info.velocity.x * k,
            power: 0.35,
            timeConstant: 260,
            modifyTarget: (v) => Math.round(v / step) * step,
          });
          const i = mod(Math.round(-(rot.get() + info.velocity.x * k * 0.5) / step), n);
          if (i !== settled.current) {
            settled.current = i;
            onChange?.(i);
          }
        }}
        className="relative w-full cursor-grab touch-pan-y select-none rounded-[24px] outline-none focus-visible:ring-2 focus-visible:ring-[#0071e3] active:cursor-grabbing dark:focus-visible:ring-[#0a84ff]"
        style={{ height: itemHeight * 1.42 + 36, perspective }}
      >
        <span aria-hidden className="pointer-events-none absolute left-1/2 top-[calc(50%+var(--cc-floor))] h-24 w-[min(78%,620px)] -translate-x-1/2 rounded-[50%] bg-[radial-gradient(closest-side,rgba(0,0,0,.16),transparent)] dark:bg-[radial-gradient(closest-side,rgba(255,255,255,.06),transparent)]" style={{ ["--cc-floor" as string]: `${itemHeight * 0.28}px` } as CSSProperties} />
        <motion.div
          className="absolute left-1/2 h-0 w-0"
          style={{ top: `calc(50% - ${itemHeight * 0.2}px)`, transformStyle: "preserve-3d", z: back, rotateX: tilt, rotateY: rot }}
        >
          {cards.map((c, i) => (
            <Card key={c.id} gid={`cc3d-${uid}-${i}`} card={c} index={i} step={step} rot={rot} radius={r} width={itemWidth} height={itemHeight} onPick={() => goTo(i)} />
          ))}
        </motion.div>
      </motion.div>

      <div className="flex flex-col items-center" aria-live="polite">
        <span className="text-[17px] font-semibold tracking-[-0.02em] text-[#0d0e10] dark:text-[#f3f4f6]">{current?.name}</span>
        <span className="mt-0.5 text-[13px] tabular-nums text-[#6b7078] dark:text-[#8d929b]">{current?.price}</span>
      </div>
      <div className="flex items-center gap-1" role="group" aria-label="Choose a card">
        {cards.map((c, i) => (
          <button
            key={c.id}
            type="button"
            aria-label={`Show ${c.name}`}
            aria-current={i === active}
            onClick={() => {
              touched.current = true;
              goTo(i);
            }}
            className="grid h-6 place-items-center rounded-full px-1 outline-none focus-visible:ring-2 focus-visible:ring-[#0071e3] dark:focus-visible:ring-[#0a84ff]"
          >
            <motion.span
              className={`block h-[7px] rounded-full ${i === active ? "bg-[#1d1d1f] dark:bg-[#f5f5f7]" : "bg-[#d2d2d7] dark:bg-[#48484a]"}`}
              animate={{ width: i === active ? 20 : 7 }}
              transition={{ type: "spring", stiffness: 500, damping: 30 }}
            />
          </button>
        ))}
      </div>
      {hint ? <span className="text-[12px] text-[#6e6e73] dark:text-[#a1a1a6]">{hint}</span> : null}
    </div>
  );
}

export default CardCarousel3D;
