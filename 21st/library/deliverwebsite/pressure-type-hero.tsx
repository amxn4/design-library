"use client";

import { Fragment, useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import {
  MotionConfig,
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";

const cn = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(" ");
const EASE_OUT = [0.22, 1, 0.36, 1] as const;
const FOLLOW_SPRING = { stiffness: 160, damping: 22, mass: 0.6 };
// How far the pointer's pull reaches, in px, and the weights a letter moves between (needs a variable font).
const REACH_PX = 240;
const WEIGHT_LIGHT = 200;
const WEIGHT_HEAVY = 900;
const OPACITY_LIGHT = 0.35;

// Each part of the section rises in a beat after the one before.
const beat = (delay: number) => ({
  initial: { opacity: 0, y: 12, filter: "blur(6px)" },
  animate: { opacity: 1, y: 0, filter: "blur(0px)" },
  transition: { delay, duration: 0.6, ease: EASE_OUT },
});

// The pointer over an element, smoothed by a spring. With no pointer (phones, or before the visitor moves)
// it drifts in a slow figure of eight, so the effect still shows; for reduced motion it rests in the middle.
function useWanderingPointer(ref: RefObject<HTMLElement | null>) {
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const [isSteering, setIsSteering] = useState(false);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const handleMove = (event: PointerEvent) => {
      const box = element.getBoundingClientRect();
      rawX.set(event.clientX - box.left);
      rawY.set(event.clientY - box.top);
      setIsSteering(true);
    };
    const handleLeave = () => setIsSteering(false);
    element.addEventListener("pointermove", handleMove);
    element.addEventListener("pointerleave", handleLeave);
    return () => {
      element.removeEventListener("pointermove", handleMove);
      element.removeEventListener("pointerleave", handleLeave);
    };
  }, [ref, rawX, rawY]);

  useAnimationFrame((time) => {
    const element = ref.current;
    if (!element || isSteering) return;
    const t = shouldReduceMotion ? 0 : time;
    rawX.set((0.5 + 0.38 * Math.sin(t / 1700)) * element.clientWidth);
    rawY.set((0.5 + 0.28 * Math.sin(t / 850)) * element.clientHeight);
  });

  return { x: useSpring(rawX, FOLLOW_SPRING), y: useSpring(rawY, FOLLOW_SPRING) };
}

interface LetterProps {
  char: string;
  x: MotionValue<number>;
  y: MotionValue<number>;
  containerRef: RefObject<HTMLElement | null>;
}

// One letter that gets heavier and darker the closer the pointer comes.
function PressureLetter({ char, x, y, containerRef }: LetterProps) {
  const letterRef = useRef<HTMLSpanElement>(null);
  // The letter's centre in the container's coordinates, measured on layout changes, not every frame.
  const center = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const measure = () => {
      const letter = letterRef.current?.getBoundingClientRect();
      const container = containerRef.current?.getBoundingClientRect();
      if (!letter || !container) return;
      center.current = {
        x: letter.left - container.left + letter.width / 2,
        y: letter.top - container.top + letter.height / 2,
      };
    };
    measure();
    document.fonts.ready.then(measure);
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [containerRef]);

  const pressure = useTransform(() => {
    const distance = Math.hypot(x.get() - center.current.x, y.get() - center.current.y);
    const closeness = Math.max(0, 1 - distance / REACH_PX);
    return closeness * closeness;
  });
  const fontWeight = useTransform(pressure, [0, 1], [WEIGHT_LIGHT, WEIGHT_HEAVY]);
  const opacity = useTransform(pressure, [0, 1], [OPACITY_LIGHT, 1]);

  return (
    <motion.span ref={letterRef} style={{ fontWeight, opacity }} className="inline-block">
      {char}
    </motion.span>
  );
}

// Text split into letters. Words never break apart, the space sits between word blocks (a browser drops a
// trailing space inside an inline-block), and screen readers get the plain text once.
function PressureText({ text, ...rest }: Omit<LetterProps, "char"> & { text: string }) {
  const words = text.split(" ");
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {words.map((word, wordIndex) => (
          <Fragment key={`${word}-${wordIndex}`}>
            {wordIndex > 0 && " "}
            <span className="inline-block whitespace-nowrap">
              {Array.from(word).map((char, charIndex) => (
                <PressureLetter key={charIndex} char={char} {...rest} />
              ))}
            </span>
          </Fragment>
        ))}
      </span>
    </>
  );
}

export interface PressureTypeCta {
  label: string;
  href: string;
}

export interface PressureTypeHeroProps {
  eyebrow?: ReactNode;
  // The variable-weight part of the headline.
  title: string;
  // An optional ending in a serif italic, which stays still.
  accent?: string;
  description: string;
  primaryCta: PressureTypeCta;
  secondaryCta?: PressureTypeCta;
  className?: string;
}

// A big left-aligned headline whose letters swell from hairline to black as the cursor passes,
// like pressing into the type. With no cursor, a slow wave rolls through it instead.
export function PressureTypeHero({
  eyebrow,
  title,
  accent,
  description,
  primaryCta,
  secondaryCta,
  className,
}: PressureTypeHeroProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const { x, y } = useWanderingPointer(sectionRef);

  return (
    <MotionConfig reducedMotion="user">
      <section
        ref={sectionRef}
        className={cn(
          "relative isolate flex min-h-svh items-center overflow-hidden bg-white px-5 py-20 text-neutral-950 sm:px-10",
          className,
        )}
      >
        <div className="mx-auto flex w-full max-w-6xl flex-col items-start">
          {eyebrow && (
            <motion.p
              {...beat(0)}
              className="inline-flex items-center gap-2 rounded-full border border-neutral-200 px-3 py-1 text-xs font-medium text-neutral-500"
            >
              <span aria-hidden className="size-2 rounded-full bg-blue-700" />
              {eyebrow}
            </motion.p>
          )}
          <motion.h1 {...beat(0.08)} className="mt-6 text-6xl leading-none tracking-tighter sm:text-8xl lg:text-9xl">
            <PressureText text={title} x={x} y={y} containerRef={sectionRef} />
            {accent && <span className="block font-serif font-normal tracking-tight text-blue-700 italic">{accent}</span>}
          </motion.h1>
          <div className="mt-10 flex w-full flex-col gap-8 border-t border-neutral-200 pt-8 md:flex-row md:items-end md:justify-between">
            <motion.p {...beat(0.35)} className="max-w-md text-lg text-neutral-500">
              {description}
            </motion.p>
            <motion.div {...beat(0.45)} className="flex flex-col gap-4 md:items-end">
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href={primaryCta.href}
                  className="inline-flex h-11 items-center gap-2 rounded-lg bg-blue-700 px-5 text-sm font-semibold text-white transition-colors hover:bg-blue-800"
                >
                  {primaryCta.label} <span aria-hidden>→</span>
                </a>
                {secondaryCta && (
                  <a
                    href={secondaryCta.href}
                    className="inline-flex h-11 items-center rounded-lg border border-neutral-300 px-5 text-sm font-semibold transition-colors hover:bg-neutral-50"
                  >
                    {secondaryCta.label}
                  </a>
                )}
              </div>
              <p className="text-xs text-neutral-500">Press into the headline with your cursor</p>
            </motion.div>
          </div>
        </div>
      </section>
    </MotionConfig>
  );
}

export default PressureTypeHero;
