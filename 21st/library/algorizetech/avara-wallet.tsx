"use client"

import React, { useCallback, useEffect, useRef, useState } from "react"
import { Eye, EyeOff, Nfc } from "lucide-react"
import { cn } from "@/lib/utils"

// ---- inlined from src/components/custom/blocks/motion-curves.ts ----
/**
 * Motion curves with no animation library behind them.
 *
 * The components here ship as CSS, GSAP or Motion builds that must move
 * identically, so the curves are computed once, from the same numbers, and
 * handed to whichever engine runs them:
 *
 *   - `cubicBezier(x1, y1, x2, y2)` → an easing function (GSAP accepts any
 *     `(progress) => value` as `ease`), exact for Motion's `ease: [..]` arrays
 *     and for CSS `cubic-bezier()`.
 *   - `spring({ stiffness, damping, mass })` → the analytic solution Motion
 *     Motion uses, as an easing function plus the time it takes to settle, or
 *     as a CSS `linear()` string for a fixed start and end.
 *   - `createSpringFollower` → a value that chases a moving target through the
 *     same spring every frame, like Motion's `useSpring`, for pointer-driven
 *     motion that no fixed curve can describe.
 */

// ---------------------------------------------------------------------------
// Cubic bezier
// ---------------------------------------------------------------------------

/**
 * The CSS / Motion cubic-bezier as a function of progress. Newton-Raphson
 * with a bisection fallback, the same solver browsers use.
 */
export function cubicBezier(x1: number, y1: number, x2: number, y2: number) {
  if (x1 === y1 && x2 === y2) return (t: number) => t;

  const a = (p1: number, p2: number) => 1 - 3 * p2 + 3 * p1;
  const b = (p1: number, p2: number) => 3 * p2 - 6 * p1;
  const c = (p1: number) => 3 * p1;
  const at = (t: number, p1: number, p2: number) =>
    ((a(p1, p2) * t + b(p1, p2)) * t + c(p1)) * t;
  const slope = (t: number, p1: number, p2: number) =>
    3 * a(p1, p2) * t * t + 2 * b(p1, p2) * t + c(p1);

  const solveX = (x: number) => {
    let t = x;
    for (let i = 0; i < 8; i++) {
      const s = slope(t, x1, x2);
      if (Math.abs(s) < 1e-6) break;
      const err = at(t, x1, x2) - x;
      if (Math.abs(err) < 1e-7) return t;
      t -= err / s;
    }
    let lo = 0;
    let hi = 1;
    t = x;
    for (let i = 0; i < 30 && hi - lo > 1e-7; i++) {
      const value = at(t, x1, x2);
      if (value < x) lo = t;
      else hi = t;
      t = (lo + hi) / 2;
    }
    return t;
  };

  return (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : at(solveX(x), y1, y2));
}

/** Motion's named eases, as the cubic-beziers they are. */
export const MOTION_EASE = {
  linear: [0, 0, 1, 1],
  easeIn: [0.42, 0, 1, 1],
  easeOut: [0, 0, 0.58, 1],
  easeInOut: [0.42, 0, 0.58, 1],
  circIn: [0.55, 0, 1, 0.45],
  circOut: [0.55, 0, 0.45, 1],
  circInOut: [0.85, 0, 0.15, 1],
  backIn: [0.31, 0.01, 0.66, -0.59],
  backOut: [0.33, 1.53, 0.69, 0.99],
  anticipate: [0.66, -0.56, 0.34, 1.35],
} as const;

/**
 * Motion's default layout transition (`layout` / `layoutId`):
 * `{ duration: 0.45, ease: [0.4, 0, 0.1, 1] }`.
 */
export const LAYOUT_TRANSITION = { duration: 0.45, ease: [0.4, 0, 0.1, 1] as const };

// ---------------------------------------------------------------------------
// Spring
// ---------------------------------------------------------------------------

export interface SpringOptions {
  /** Motion default 100. */
  stiffness?: number;
  /** Motion default 10. */
  damping?: number;
  /** Motion default 1. */
  mass?: number;
  /** Starting velocity, in units of the whole distance per second. */
  velocity?: number;
  /** How close to the end counts as settled, as a fraction of the distance. */
  restDelta?: number;
}

/**
 * Normalised position (0 → 1) of a spring released from 0 towards 1, at time
 * `t` seconds. The closed-form solution Motion's `spring()` generator
 * uses for the under-, critically and over-damped cases.
 */
export function springAt(options: SpringOptions = {}) {
  const { stiffness = 100, damping = 10, mass = 1, velocity = 0 } = options;
  const zeta = damping / (2 * Math.sqrt(stiffness * mass));
  const omega0 = Math.sqrt(stiffness / mass);
  // Motion's convention: distance still to cover, velocity toward it negated.
  const delta = 1;
  const v0 = -velocity;

  if (zeta < 1) {
    const omegaD = omega0 * Math.sqrt(1 - zeta * zeta);
    return (t: number) => {
      const envelope = Math.exp(-zeta * omega0 * t);
      return (
        1 -
        envelope *
          (((v0 + zeta * omega0 * delta) / omegaD) * Math.sin(omegaD * t) +
            delta * Math.cos(omegaD * t))
      );
    };
  }
  if (zeta === 1) {
    return (t: number) => 1 - Math.exp(-omega0 * t) * (delta + (v0 + omega0 * delta) * t);
  }
  const omegaD = omega0 * Math.sqrt(zeta * zeta - 1);
  return (t: number) => {
    const envelope = Math.exp(-zeta * omega0 * t);
    const freq = Math.min(omegaD * t, 300);
    return (
      1 -
      (envelope *
        ((v0 + zeta * omega0 * delta) * Math.sinh(freq) + omegaD * delta * Math.cosh(freq))) /
        omegaD
    );
  };
}

/** Seconds until the spring stays within `restDelta` of its end. */
export function springDuration(options: SpringOptions = {}) {
  const at = springAt(options);
  const restDelta = options.restDelta ?? 0.001;
  const step = 1 / 240;
  let lastOutside = 0;
  for (let t = 0; t <= 10; t += step) {
    if (Math.abs(1 - at(t)) > restDelta) lastOutside = t;
    else if (t - lastOutside > 0.1) break;
  }
  return Math.max(lastOutside + step, step);
}

/**
 * A spring as a duration and an easing function over it — what GSAP takes:
 *
 *   const { duration, ease } = springEase({ stiffness: 300, damping: 20 });
 *   gsap.to(el, { y: 0, duration, ease });
 *
 * Exact for a fixed start and end; a spring that has to react mid-flight to a
 * new target needs `createSpringFollower` instead.
 */
export function springEase(options: SpringOptions = {}) {
  const duration = springDuration(options);
  const at = springAt(options);
  return {
    duration,
    ease: (progress: number) => (progress >= 1 ? 1 : at(progress * duration)),
  };
}

/**
 * A spring as a CSS `linear()` easing and its duration in ms, for
 * `transition` / `animation` with a fixed start and end.
 *
 *   const { easing, duration } = springLinear({ stiffness: 400, damping: 30 });
 *   el.style.transition = `transform ${duration}ms ${easing}`;
 */
export function springLinear(options: SpringOptions = {}, pointsPerSecond = 60) {
  const duration = springDuration(options);
  const at = springAt(options);
  const count = Math.max(Math.ceil(duration * pointsPerSecond), 8);
  const points: string[] = [];
  for (let i = 0; i <= count; i++) {
    const t = (i / count) * duration;
    points.push(String(Math.round((i === count ? 1 : at(t)) * 10000) / 10000));
  }
  return { easing: `linear(${points.join(", ")})`, duration: Math.round(duration * 1000) };
}

// ---------------------------------------------------------------------------
// Spring follower (useSpring equivalent)
// ---------------------------------------------------------------------------

/** Something that calls back once per frame with the time since the last, in ms. */
export interface FrameTicker {
  add: (callback: (deltaMs: number) => void) => () => void;
}

/** requestAnimationFrame as a ticker — the library-free default. */
export const rafTicker: FrameTicker = {
  add(callback) {
    let last = performance.now();
    let frame = requestAnimationFrame(function tick(now) {
      callback(now - last);
      last = now;
      frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  },
};

export interface SpringFollower {
  /** Chase a new target from wherever the value is now, keeping its velocity. */
  set: (target: number) => void;
  /** Move to a value instantly, with no motion. */
  jump: (value: number) => void;
  get: () => number;
  destroy: () => void;
}

/**
 * A value that follows its target through a spring, integrating the same
 * equation of motion Motion's `useSpring` solves — so a pointer-driven spring
 * reads the same in every build. Runs only while moving; `onUpdate` receives
 * each new value.
 */
export function createSpringFollower(
  initial: number,
  onUpdate: (value: number) => void,
  options: SpringOptions & { restSpeed?: number; ticker?: FrameTicker } = {},
): SpringFollower {
  const { stiffness = 100, damping = 10, mass = 1, ticker = rafTicker } = options;
  const restDelta = options.restDelta ?? 0.01;
  const restSpeed = options.restSpeed ?? 0.01;
  let value = initial;
  let target = initial;
  let velocity = 0;
  let stop: (() => void) | null = null;

  const step = (deltaMs: number) => {
    // Fixed 1ms sub-steps keep the integration stable for stiff springs and
    // independent of the frame rate.
    const steps = Math.min(Math.max(Math.round(deltaMs), 1), 250);
    for (let i = 0; i < steps; i++) {
      const force = -stiffness * (value - target) - damping * velocity;
      velocity += (force / mass) * 0.001;
      value += velocity * 0.001;
    }
    if (Math.abs(target - value) < restDelta && Math.abs(velocity) < restSpeed) {
      value = target;
      velocity = 0;
      stop?.();
      stop = null;
    }
    onUpdate(value);
  };

  return {
    set(next) {
      target = next;
      if (!stop && value !== target) stop = ticker.add(step);
    },
    jump(next) {
      stop?.();
      stop = null;
      value = target = next;
      velocity = 0;
      onUpdate(value);
    },
    get: () => value,
    destroy() {
      stop?.();
      stop = null;
    },
  };
}

// ---- inlined from src/components/custom/blocks/wallet-data.ts ----
// Card shape and sample cards for WalletBlock. Kept out of the component file
// so it stays a components-only module (React Fast Refresh).

export interface WalletCardItem {
  id?: string;
  name: string;
  balance: string;
  currency?: string;
  gradientLight?: string;
  gradientDark?: string;
  textColorLight?: string;
  textColorDark?: string;
  subtextColorLight?: string;
  subtextColorDark?: string;
  hasChip?: boolean;
  cardNumber?: string;
  expiry?: string;
  cvv?: string;
  tag?: string;
  issuer?: string;
  backSignatureLabel?: string;
  backSubtitle?: string;
  backNotice?: string;
}

// 3 authentic cards matching the reference design
export const DEFAULT_WALLET_CARDS: WalletCardItem[] = [
  {
    id: "card-1",
    name: "Pounds",
    balance: "€46,000.00",
    currency: "GBP",
    gradientLight: "from-amber-400 via-amber-400 to-amber-500",
    gradientDark: "from-amber-400 via-amber-500 to-amber-600",
    textColorLight: "text-amber-950",
    textColorDark: "text-amber-950",
    subtextColorLight: "text-amber-900/80",
    subtextColorDark: "text-amber-950/70",
    cardNumber: "•••• 9142",
    expiry: "08/29",
    cvv: "614",
    tag: "SAVINGS",
    issuer: "PINSTACK",
  },
  {
    id: "card-2",
    name: "Pounds",
    balance: "€46,000.00",
    currency: "GBP",
    gradientLight: "from-fuchsia-500 via-purple-500 to-violet-600",
    gradientDark: "from-fuchsia-600 via-purple-600 to-violet-700",
    textColorLight: "text-white",
    textColorDark: "text-white",
    subtextColorLight: "text-white/80",
    subtextColorDark: "text-white/70",
    cardNumber: "•••• 3058",
    expiry: "11/28",
    cvv: "832",
    tag: "CURRENT",
    issuer: "PINSTACK",
  },
  {
    id: "card-3",
    name: "Euros",
    balance: "€46,000.00",
    currency: "EUR",
    gradientLight: "from-blue-600 via-indigo-600 to-blue-700",
    gradientDark: "from-blue-600 via-indigo-600 to-blue-800",
    textColorLight: "text-white",
    textColorDark: "text-white",
    subtextColorLight: "text-blue-100/80",
    subtextColorDark: "text-blue-200/70",
    hasChip: true,
    cardNumber: "•••• 4829",
    expiry: "09/30",
    cvv: "429",
    tag: "PRIMARY",
    issuer: "PINSTACK",
  },
];

// The cards move on a spring (stiffness 280, damping 22, mass 0.8) drawn as a
// CSS `linear()` curve; the flip and the balance swap are plain eases.
const CARD_SPRING = springLinear({ stiffness: 280, damping: 22, mass: 0.8 });
const FLIP_TRANSITION = "transform 0.55s cubic-bezier(0.23, 1, 0.32, 1)";
const EASE_OUT = "cubic-bezier(0, 0, 0.58, 1)";
const BALANCE_TRANSITION = `opacity 0.2s ${EASE_OUT}, transform 0.2s ${EASE_OUT}, filter 0.2s ${EASE_OUT}`;

type BalancePhase = "from" | "shown" | "leaving";

/**
 * The balance swaps one way at a time: the showing one fades out upwards,
 * then the other comes in from below. The first one comes in on mount.
 * Changing back while one is leaving brings it back from where it is.
 */
function useBalanceSwap(masked: boolean) {
  const [shownMasked, setShownMasked] = useState(masked);
  // Whether the shown one is still at its starting look, about to come in.
  const [entering, setEntering] = useState(true);
  // The shown one leaves whenever it is not the wanted one; changing back
  // while it leaves brings it back from where it is.
  const leaving = masked !== shownMasked;
  const phase: BalancePhase = leaving ? "leaving" : entering ? "from" : "shown";

  // Coming in: each balance mounts afresh (its own key) at the starting
  // look; once a frame has painted that look, transition to the resting one.
  // Two animation frames rather than reading `offsetWidth`: that read forces a
  // synchronous layout of the whole page at the moment the balance mounts,
  // which is expensive when the wallet is hydrated inside a large document.
  const frame = useRef(0);
  const enter = useCallback((node: HTMLDivElement | null) => {
    if (!node) return;
    const token = ++frame.current;
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        if (frame.current === token) setEntering(false);
      }),
    );
  }, []);
  useEffect(() => {
    return () => {
      // Invalidates any frame still pending when the wallet unmounts.
      frame.current = -1;
    };
  }, []);

  const settle = () => {
    if (!leaving) return;
    setShownMasked(masked);
    setEntering(true);
  };

  // In case the transition never ends (a hidden tab, `display: none`).
  useEffect(() => {
    if (!leaving) return;
    const t = window.setTimeout(() => {
      setShownMasked(masked);
      setEntering(true);
    }, 250);
    return () => window.clearTimeout(t);
  }, [leaving, masked]);

  const y = phase === "from" ? 4 : phase === "leaving" ? -4 : 0;
  const style: React.CSSProperties = {
    opacity: phase === "shown" ? 1 : 0,
    transform: y ? `translateY(${y}px)` : "none",
    // Only the revealed balance blurs.
    filter: shownMasked ? undefined : `blur(${phase === "shown" ? 0 : 4}px)`,
    transition: phase === "from" ? "none" : BALANCE_TRANSITION,
  };
  const onTransitionEnd = (e: React.TransitionEvent<HTMLDivElement>) => {
    if (e.target === e.currentTarget && e.propertyName === "opacity") settle();
  };
  // `enter` is the balance element's callback ref.
  return { shownMasked, enter, style, onTransitionEnd };
}

// ==========================================
// TYPES & DATA STRUCTURES
// ==========================================

export interface WalletProps extends React.HTMLAttributes<HTMLDivElement> {
  cards?: WalletCardItem[];
  overallBalance?: string;
  overallLabel?: string;
  revealText?: string;
  concealText?: string;
  maskedBalance?: string;
  allowReveal?: boolean;
  defaultRevealed?: boolean;
  autoRevealOnHover?: boolean;
  walletColor?: string;
  /** Prompt shown above the closed wallet on pointer devices. Pass "" to hide. */
  hint?: string;
  /** The same prompt on touch screens, where the wallet opens on tap. */
  touchHint?: string;
  /** Prompt shown once the cards are out, on pointer devices. Pass "" to hide. */
  openHint?: string;
  /** The open prompt on touch screens. */
  touchOpenHint?: string;
}

// ==========================================
// SUBCOMPONENT: METALLIC EMV CHIP
// ==========================================
function EmvChip({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "relative w-9 h-7 rounded-md bg-gradient-to-br from-amber-200 via-amber-400 to-amber-500 p-0.5 shadow-sm border border-amber-600/40 overflow-hidden",
        className
      )}
    >
      <div className="w-full h-full border border-amber-700/30 rounded-[3px] flex items-center justify-center relative bg-gradient-to-b from-amber-300/40 to-transparent">
        <div className="absolute inset-x-0 h-[1px] bg-amber-700/40 top-1/2 -translate-y-1/2" />
        <div className="absolute inset-y-0 w-[1px] bg-amber-700/40 left-1/3" />
        <div className="absolute inset-y-0 w-[1px] bg-amber-700/40 right-1/3" />
        <div className="w-2.5 h-2.5 rounded-full border border-amber-700/40 bg-amber-200/50" />
      </div>
    </div>
  );
}

// ==========================================
// MAIN COMPONENT: WALLET
// ==========================================
export function Wallet({
  cards = DEFAULT_WALLET_CARDS,
  overallBalance = "$89,000.00",
  overallLabel = "Overall Balance",
  revealText = "Reveal balance",
  concealText = "Conceal balance",
  maskedBalance = "✱✱✱✱✱✱✱✱",
  allowReveal = true,
  defaultRevealed = false,
  autoRevealOnHover = false,
  walletColor,
  hint = "Hover to view cards",
  touchHint = "Tap to view cards",
  openHint = "Click a card to view details",
  touchOpenHint = "Tap a card to view details",
  className,
  ...props
}: WalletProps) {
  const activeCards = cards.length > 0 ? cards : DEFAULT_WALLET_CARDS;
  const baseColor =
    !walletColor || walletColor === "primary" || walletColor === "default"
      ? "var(--primary, #6366f1)"
      : walletColor;
  // The wallet wears a soft tint of the colour rather than the colour itself
  // (the same OKLCH recipe as Folder), with a deep ink of the same hue on it.
  const flapColor = `oklch(from ${baseColor} 0.88 calc(c * 0.4) h)`;
  const plateColor = `oklch(from ${baseColor} 0.8 calc(c * 0.5) h)`;
  const ink = `oklch(from ${baseColor} 0.32 calc(c * 0.6) h)`;
  const inkAlpha = (a: number) => `oklch(from ${baseColor} 0.32 calc(c * 0.6) h / ${a})`;
  const [isHovered, setIsHovered] = useState(false);
  const [isRevealed, setIsRevealed] = useState(defaultRevealed);
  const [elevatedCardIdx, setElevatedCardIdx] = useState<number | null>(null);
  const [isFlipped, setIsFlipped] = useState(false);

  const shouldShowBalance = isRevealed || (autoRevealOnHover && isHovered);
  const {
    shownMasked: balanceMasked,
    enter: enterBalance,
    style: balanceStyle,
    onTransitionEnd: onBalanceTransitionEnd,
  } = useBalanceSwap(!shouldShowBalance);

  // Stagger offsets for the 3 cards when hovered:
  // Card 0 (back, Amber) -> y: -130px
  // Card 1 (middle, Fuchsia) -> y: -75px
  // Card 2 (front, Blue) -> y: -20px
  const cardStaggers = [
    { y: -130, scale: 0.96, delay: 0.12, rotate: -1 },
    { y: -75, scale: 0.98, delay: 0.06, rotate: 0.8 },
    { y: -20, scale: 1.0, delay: 0.0, rotate: 0 },
  ];

  // At rest each card peeks the same strip above the one in front of it, so
  // the closed wallet reads as a stack. The scale shrinks a card from its
  // bottom edge, so the back cards rise a little further to keep the strips
  // even (16px each).
  const restY = [-54, -34, -14];

  const handleCardClick = (idx: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (elevatedCardIdx === idx) {
      // Card is already elevated: toggle flip front/back!
      setIsFlipped((prev) => !prev);
    } else {
      // Elevate this card and reset flip to front face
      setElevatedCardIdx(idx);
      setIsFlipped(false);
    }
  };

  return (
    <div
      className={cn(
        "relative flex flex-col items-center justify-center p-4 sm:p-12 w-full select-none",
        className
      )}
      {...props}
    >
      {/* Outer interactive wallet frame */}
      <div
        className="relative w-full max-w-[380px] h-[470px] flex items-end justify-center cursor-pointer group"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => {
          setIsHovered(false);
          setElevatedCardIdx(null);
          setIsFlipped(false);
        }}
        onClick={() => {
          // If clicked outside cards while elevated, un-elevate
          if (elevatedCardIdx !== null) {
            setElevatedCardIdx(null);
            setIsFlipped(false);
          } else {
            setIsHovered((prev) => !prev);
          }
        }}
      >
        {/* Prompts in the space the cards rise into: one while closed, one
            while the cards are out, and none once a card is lifted over it. */}
        {[
          { key: "closed", shown: !isHovered && elevatedCardIdx === null, text: hint, touch: touchHint },
          { key: "open", shown: isHovered && elevatedCardIdx === null, text: openHint, touch: touchOpenHint },
        ].map(({ key, shown, text, touch }) =>
          text || touch ? (
            <p
              key={key}
              aria-hidden="true"
              className="absolute inset-x-0 top-[17%] text-center text-[13px] font-medium text-muted-foreground pointer-events-none transition-[opacity,translate] duration-300"
              style={{ opacity: shown ? 1 : 0, translate: shown ? "0 0" : "0 -6px" }}
            >
              <span className="[@media(hover:none)]:hidden">{text}</span>
              <span className="hidden [@media(hover:none)]:inline">{touch}</span>
            </p>
          ) : null
        )}

        {/* ========================================================= */}
        {/* LAYER 1: BACK PLATE (Nicher Pit - Rear Sleeve)            */}
        {/* Height is 242px with matching 28px rounded corners        */}
        {/* ========================================================= */}
        <svg
          viewBox="0 0 380 242"
          className="absolute bottom-0 inset-x-0 w-full h-[242px] pointer-events-none drop-shadow-sm"
          preserveAspectRatio="none"
        >
          <path
            d="
              M 28 0
              H 352
              A 28 28 0 0 1 380 28
              V 214
              A 28 28 0 0 1 352 242
              H 28
              A 28 28 0 0 1 0 214
              V 28
              A 28 28 0 0 1 28 0
              Z
            "
            className="transition-colors duration-300"
            style={{
              fill: plateColor,
              stroke: "rgba(255, 255, 255, 0.2)",
            }}
            strokeWidth="1.5"
          />
        </svg>

        {/* ========================================================= */}
        {/* LAYER 2: THE 3 CARDS                                      */}
        {/* Supports serial hover, elevation on click, and 3D flip    */}
        {/* ========================================================= */}
        {activeCards.slice(0, 3).map((card, idx) => {
          const stagger = cardStaggers[idx] || cardStaggers[0];
          const isElevated = elevatedCardIdx === idx;
          const isCardFlippedNow = isElevated && isFlipped;

          // Target Y:
          // If elevated: rises high up (-230px)
          // Else if hovered: normal stagger position
          // Else: tucked inside wallet, peeking as a stack
          let targetY = restY[idx] ?? 0;
          if (isElevated) {
            targetY = -230;
          } else if (isHovered) {
            targetY = stagger.y;
          }

          // Target scale & rotation
          const targetScale = isElevated ? 1.03 : isHovered ? stagger.scale : 1 - (2 - idx) * 0.02;
          const targetRotate = isElevated ? 0 : isHovered ? stagger.rotate : 0;

          // Z-index: elevated card has top priority (50), higher than front flap (40)
          const zIndex = isElevated ? 50 : 10 + idx * 10;
          const delay = isElevated ? 0 : isHovered ? stagger.delay : (2 - idx) * 0.04;

          return (
            <div
              key={card.id || `card-${idx}`}
              className="absolute bottom-[35px] left-[5%] w-[90%] h-[195px] cursor-pointer"
              style={{
                zIndex,
                perspective: 1200,
                transformOrigin: "bottom center",
                translate: `0 ${targetY}px`,
                scale: targetScale,
                rotate: `${targetRotate}deg`,
                transition: ["translate", "scale", "rotate"]
                  .map((property) => `${property} ${CARD_SPRING.duration}ms ${CARD_SPRING.easing} ${delay}s`)
                  .join(", "),
              }}
              onClick={(e) => handleCardClick(idx, e)}
            >
              {/* 3D Rotator for Card Flip */}
              <div
                className="w-full h-full relative"
                style={{
                  transformStyle: "preserve-3d",
                  transform: `rotateY(${isCardFlippedNow ? 180 : 0}deg)`,
                  transition: FLIP_TRANSITION,
                }}
              >
                {/* =================================================== */}
                {/* FRONT FACE (Ager Pit)                               */}
                {/* =================================================== */}
                <div
                  style={{
                    backfaceVisibility: "hidden",
                    WebkitBackfaceVisibility: "hidden",
                  }}
                  className={cn(
                    "absolute inset-0 p-4 flex flex-col justify-between border rounded-[22px] overflow-hidden shadow-lg transition-colors duration-200",
                    `bg-gradient-to-r ${card.gradientLight || "from-amber-400 to-amber-500"}`,
                    `dark:bg-gradient-to-r ${card.gradientDark || "from-amber-400 to-amber-600"}`,
                    "border-black/5 dark:border-white/10"
                  )}
                >
                  {/* Surface specular highlight */}
                  <div className="absolute inset-0 rounded-[22px] bg-gradient-to-b from-white/20 via-transparent to-black/10 pointer-events-none" />

                  {/* Header: Name & Balance */}
                  <div className="flex items-center justify-between relative z-10">
                    <div className="flex items-center gap-2">
                      <span
                        className={cn(
                          "font-bold text-sm sm:text-base tracking-tight",
                          card.textColorLight || "text-zinc-950",
                          `dark:${card.textColorDark || "text-white"}`
                        )}
                      >
                        {card.name}
                      </span>
                      {card.tag && (
                        <span
                          className={cn(
                            "text-[10px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded border",
                            "bg-black/5 dark:bg-white/10 border-black/10 dark:border-white/20",
                            card.subtextColorLight || "text-zinc-800",
                            `dark:${card.subtextColorDark || "text-zinc-200"}`
                          )}
                        >
                          {card.tag}
                        </span>
                      )}
                    </div>

                    <span
                      className={cn(
                        "font-mono font-semibold text-sm sm:text-base tracking-tight",
                        card.textColorLight || "text-zinc-950",
                        `dark:${card.textColorDark || "text-white"}`
                      )}
                    >
                      {card.balance}
                    </span>
                  </div>

                  {/* Middle: EMV Chip & NFC */}
                  <div className="flex items-center justify-between relative z-10 mt-auto mb-2">
                    {card.hasChip ? (
                      <EmvChip />
                    ) : (
                      <div className="w-9 h-7 rounded-md border border-black/10 dark:border-white/20 flex items-center justify-center bg-black/5 dark:bg-white/5">
                        <Nfc
                          className={cn(
                            "w-4 h-4 opacity-70",
                            card.textColorLight || "text-zinc-900",
                            `dark:${card.textColorDark || "text-white"}`
                          )}
                        />
                      </div>
                    )}

                    <Nfc
                      className={cn(
                        "w-5 h-5 opacity-60",
                        card.textColorLight || "text-zinc-900",
                        `dark:${card.textColorDark || "text-white"}`
                      )}
                    />
                  </div>

                  {/* Footer: Card Number, Expiry, Issuer */}
                  <div className="flex items-center justify-between text-xs font-mono relative z-10">
                    <span
                      className={cn(
                        "opacity-90 font-medium tracking-wider",
                        card.textColorLight || "text-zinc-900",
                        `dark:${card.textColorDark || "text-white"}`
                      )}
                    >
                      {card.cardNumber || "•••• 4829"}
                    </span>
                    <div className="flex items-center gap-3">
                      <span
                        className={cn(
                          "opacity-80 font-medium",
                          card.subtextColorLight || "text-zinc-800",
                          `dark:${card.subtextColorDark || "text-zinc-200"}`
                        )}
                      >
                        {card.expiry || "12/29"}
                      </span>
                      <span
                        className={cn(
                          "font-sans font-bold text-[10px] tracking-wider uppercase opacity-85",
                          card.textColorLight || "text-zinc-900",
                          `dark:${card.textColorDark || "text-white"}`
                        )}
                      >
                        {card.issuer || "PINSTACK"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* =================================================== */}
                {/* BACK FACE (Ulta Pit - Magnetic Stripe & CVV)        */}
                {/* =================================================== */}
                <div
                  style={{
                    backfaceVisibility: "hidden",
                    WebkitBackfaceVisibility: "hidden",
                    transform: "rotateY(180deg)",
                  }}
                  className={cn(
                    "absolute inset-0 flex flex-col justify-between border rounded-[22px] overflow-hidden shadow-lg transition-colors duration-200",
                    `bg-gradient-to-r ${card.gradientLight || "from-amber-400 to-amber-500"}`,
                    `dark:bg-gradient-to-r ${card.gradientDark || "from-amber-400 to-amber-600"}`,
                    "border-black/5 dark:border-white/10"
                  )}
                >
                  {/* Top: Black Magnetic Stripe */}
                  <div className="w-full h-8 bg-zinc-950 mt-3 shadow-inner relative">
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent" />
                  </div>

                  {/* Middle: Signature Box with CVV + Shiny Hologram Badge */}
                  <div className="px-4 flex items-center justify-between gap-3 my-auto">
                    {/* Signature Box */}
                    <div className="h-8 bg-white/95 rounded-sm flex items-center justify-between px-3 flex-1 border border-black/10 shadow-inner">
                      <span className="text-[8px] sm:text-[9px] font-sans font-semibold tracking-wider text-zinc-400 uppercase select-none">
                        {card.backSignatureLabel || "AUTHORIZED SIGNATURE"}
                      </span>
                      <span className="text-xs font-mono font-bold italic text-zinc-900 tracking-wider">
                        {card.cvv || "832"}
                      </span>
                    </div>

                    {/* Shiny Hologram Emblem */}
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-amber-400 via-rose-500 to-indigo-500 p-0.5 shadow-sm border border-white/30 flex items-center justify-center shrink-0">
                      <div className="w-4 h-4 rounded-full border border-white/60 bg-white/15 flex items-center justify-center">
                        <div className="w-1.5 h-1.5 rounded-full bg-white/80" />
                      </div>
                    </div>
                  </div>

                  {/* Footer: Legal Disclaimer & Currency Name */}
                  <div className="px-4 pb-3 flex items-end justify-between text-white">
                    <div className="flex flex-col text-left">
                      <span className="font-bold text-[8.5px] uppercase tracking-wider opacity-90 leading-tight">
                        {card.backSubtitle || "GLOBAL SECURE ASSET CARD"}
                      </span>
                      <span className="text-[7.5px] font-medium tracking-wide opacity-70 leading-tight">
                        {card.backNotice || `NOT VALID UNLESS SIGNED • ISSUED BY ${card.issuer || "PINSTACK"}`}
                      </span>
                    </div>

                    <span className="font-extrabold text-xs tracking-wider uppercase opacity-95">
                      {card.name.toUpperCase()}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}

        {/* ========================================================= */}
        {/* LAYER 3: FRONT POCKET FLAP (Uporer Pit)                   */}
        {/* Full solid theme color: changes when theme switches       */}
        {/* ========================================================= */}
        <div
          className="absolute bottom-0 w-full h-[225px] rounded-b-[28px] pointer-events-none"
          style={{ zIndex: 40 }}
        >
          {/* SVG Shape: Center scoop at top, fully closed at bottom */}
          <svg
            viewBox="0 0 380 225"
            className="absolute inset-0 w-full h-full pointer-events-none"
            preserveAspectRatio="none"
          >
            <path
              d="
                M 28 0
                H 115
                C 135 0, 150 28, 190 28
                C 230 28, 245 0, 265 0
                H 352
                A 28 28 0 0 1 380 28
                V 197
                A 28 28 0 0 1 352 225
                H 28
                A 28 28 0 0 1 0 197
                V 28
                A 28 28 0 0 1 28 0
                Z
              "
              className="transition-colors duration-300"
              style={{
                fill: flapColor,
                stroke: "rgba(255, 255, 255, 0.55)",
              }}
              strokeWidth="1.5"
            />
          </svg>

          {/* Front Face Content: Balance, Reveal Button, Subtitle, Bottom Accent */}
          <div className="absolute inset-0 flex flex-col items-center justify-between py-5 px-6 pointer-events-auto">
            {/* Top: Reveal / Conceal Balance Toggle */}
            <div className="mt-4 flex items-center justify-center">
              {allowReveal && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsRevealed((prev) => !prev);
                  }}
                  className="flex items-center gap-1.5 text-xs font-medium px-3 py-1 rounded-full transition-all duration-200 cursor-pointer border bg-white/40 hover:bg-white/60 backdrop-blur-sm"
                  style={{ color: ink, borderColor: inkAlpha(0.15) }}
                >
                  <span>{shouldShowBalance ? concealText : revealText}</span>
                  {shouldShowBalance ? (
                    <EyeOff className="w-3.5 h-3.5" />
                  ) : (
                    <Eye className="w-3.5 h-3.5" />
                  )}
                </button>
              )}
            </div>

            {/* Middle: Masked vs Unmasked Balance */}
            <div className="flex flex-col items-center justify-center my-auto" style={{ color: ink }}>
              {!balanceMasked ? (
                <div
                  key="unmasked"
                  ref={enterBalance}
                  style={balanceStyle}
                  onTransitionEnd={onBalanceTransitionEnd}
                  className="text-2xl sm:text-3xl font-extrabold tracking-tight font-sans transition-colors"
                >
                  {overallBalance}
                </div>
              ) : (
                <div
                  key="masked"
                  ref={enterBalance}
                  style={balanceStyle}
                  onTransitionEnd={onBalanceTransitionEnd}
                  className="text-xl sm:text-2xl font-mono font-bold tracking-[0.35em] transition-colors"
                >
                  {maskedBalance}
                </div>
              )}

              {/* Subtitle */}
              <span className="text-[11px] sm:text-xs font-semibold tracking-wider mt-1 uppercase transition-colors"
                style={{ color: inkAlpha(0.7) }}>
                {overallLabel}
              </span>
            </div>

            {/* Bottom: Solid decorative thumb notch accent on full color face */}
            <div
              className="w-11 h-4 rounded-t-full transition-colors border-t border-x"
              style={{ background: inkAlpha(0.14), borderColor: inkAlpha(0.1) }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export default Wallet;
