"use client";

import {
  motion,
  useScroll,
  useTransform,
  useReducedMotion,
  useMotionValue,
  useSpring,
  useMotionValueEvent,
} from "motion/react";
import { useEffect, useRef, useState } from "react";

const IMG_BASE =
  "https://pub-8abee449136941f5b0a1cd2c014534e9.r2.dev/vault-listing-images/assets-images/stack-spread";

const IMAGES = [
  { src: `${IMG_BASE}/img8.png`, alt: "Plane" },
  { src: `${IMG_BASE}/img2.png`, alt: "Painting" },
  { src: `${IMG_BASE}/img7.png`, alt: "Breaker" },
  { src: `${IMG_BASE}/img3.png`, alt: "Dog" },
  { src: `${IMG_BASE}/img5.png`, alt: "Footballer" },
  { src: `${IMG_BASE}/img6.png`, alt: "Jacket" },
  { src: `${IMG_BASE}/img1.png`, alt: "Meadow" },
  { src: `${IMG_BASE}/img4.png`, alt: "Stripes" },
];

// Dynamically generate a Sine Wave layout
const generateWaveCards = () => {
  const total = IMAGES.length;
  const waveAmplitude = 25; // How high/low the wave goes (vh)
  const waveWidth = 75; // How wide the wave spreads (vw)

  return IMAGES.map((item, i) => {
    // Map progress from 0 to 1 across the total cards
    const progress = i / (total - 1); 
    const centeredProgress = progress - 0.5; // -0.5 to +0.5

    // X is a linear spread across the width
    const x = centeredProgress * waveWidth;
    
    // Y is a sine wave function based on the progress
    // Math.PI * 2 creates one full wave cycle
    const angle = progress * Math.PI * 2;
    const y = Math.sin(angle) * waveAmplitude;

    // To make it incredibly smooth, the rotation mathematically follows the tangent of the sine wave
    // The derivative of sine is cosine. We multiply by a factor to convert to gentle degrees.
    const rotate = Math.cos(angle) * 35;

    return {
      item,
      // Initial offset: stacked tightly in the center with a slight tilt
      linearOffset: { x: centeredProgress * 8, y: (i - total / 2) * 2 },
      linearRotate: centeredProgress * 15,
      
      target: { x, y, rotate, scale: 0.9, w: 14, h: 22 },
      // Mobile gets a steeper, narrower wave
      targetSm: { 
        x: centeredProgress * 85, 
        y: Math.sin(angle) * 35, 
        rotate: rotate * 1.2, 
        scale: 0.85, 
        w: 28, 
        h: 22 
      },
      z: i + 1,
    };
  });
};

const CARDS = generateWaveCards();

// Silkier physics tuning
const SPRING_CONFIG = { stiffness: 50, damping: 20, mass: 0.8 };
const PROGRESS_SPRING = { stiffness: 60, damping: 30, restDelta: 0.001 };

function usePointerParallax(active: boolean, enabled: boolean) {
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, SPRING_CONFIG);
  const y = useSpring(rawY, SPRING_CONFIG);

  useEffect(() => {
    if (!enabled || !active) return;
    const onMove = (e: PointerEvent) => {
      rawX.set((e.clientX / window.innerWidth - 0.5) * 2);
      rawY.set((e.clientY / window.innerHeight - 0.5) * 2);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [active, enabled, rawX, rawY]);

  return { x, y };
}

function Card({ card, progress, pointer, index, total, isSpreadActive, isMobile }: any) {
  const { item, linearOffset, linearRotate } = card;
  const activeTarget = isMobile ? card.targetSm : card.target;
  const depthFactor = 0.3 + (index / total) * 0.7; // Enhanced parallax depth

  const translate = useTransform(
    [progress, pointer.x, pointer.y],
    ([p, px, py]: number[]) => {
      // Buttery smooth cubic ease in-out
      const easeP = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      const tx = linearOffset.x + (activeTarget.x - linearOffset.x) * easeP;
      const ty = linearOffset.y + (activeTarget.y - linearOffset.y) * easeP;

      const dx = tx - px * 4 * depthFactor * p;
      const dy = ty - py * 4 * depthFactor * p;
      return `calc(-50% + ${dx}vw) calc(-50% + ${dy}vh)`;
    }
  );

  const rotate = useTransform(progress, [0, 1], [linearRotate, activeTarget.rotate]);
  const scale = useTransform(progress, [0, 1], [0.7, activeTarget.scale]);

  return (
    <motion.div
      className="absolute left-1/2 top-1/2 will-change-transform cursor-pointer"
      style={{
        width: `${activeTarget.w}vw`,
        height: `${activeTarget.h}vh`,
        zIndex: card.z,
        translate,
        rotate,
        scale,
      }}
      whileHover={
        isSpreadActive
          ? { scale: activeTarget.scale * 1.15, zIndex: 100, transition: SPRING_CONFIG }
          : undefined
      }
    >
      <div className="relative h-full w-full overflow-hidden rounded-2xl shadow-xl shadow-black/10 ring-1 ring-black/5 dark:shadow-black/40 dark:ring-white/20 transition-all duration-500 hover:shadow-2xl hover:shadow-black/20 dark:hover:shadow-black/60">
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-black/5 dark:to-white/10 opacity-60 z-10" />
        <img
          src={item.src}
          alt={item.alt}
          draggable={false}
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 hover:scale-110"
        />
      </div>
    </motion.div>
  );
}

export default function WaveSpreadHero() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth < 768);
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const { scrollYProgress } = useScroll({ target: wrapRef, offset: ["start start", "end end"] });
  const smoothProgress = useSpring(scrollYProgress, PROGRESS_SPRING);
  const progress = useTransform(smoothProgress, [0.1, 0.9], [0, 1]);

  const [spread, setSpread] = useState(false);
  useMotionValueEvent(progress, "change", (p) => setSpread(p > 0.95));

  const pointer = usePointerParallax(spread, !reduce);
  const textScale = useTransform(progress, [0, 1], [0.85, 1]);
  const textOpacity = useTransform(progress, [0.2, 0.8], [0, 1]);

  return (
    <section ref={wrapRef} className="relative w-full h-[350vh] bg-slate-50 dark:bg-neutral-950 text-neutral-900 dark:text-white transition-colors duration-500">
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden flex items-center justify-center">
        <motion.div className="absolute inset-0 pointer-events-none flex items-center justify-center opacity-60 dark:opacity-40 blur-[100px] md:blur-[120px]" style={{ scale: textScale }}>
          <div className="w-[60vw] md:w-[40vw] h-[60vw] md:h-[40vw] rounded-full bg-cyan-300/40 dark:bg-cyan-500/20 mix-blend-multiply dark:mix-blend-screen" />
        </motion.div>

        <motion.div className="pointer-events-none z-[5] flex flex-col items-center text-center px-6" style={{ opacity: textOpacity, scale: textScale }}>
          <h2 className="text-4xl md:text-[6vw] font-medium tracking-tighter">Fluid Wave.</h2>
          <p className="mt-4 max-w-[50ch] text-sm md:text-[1.2vw] font-light opacity-80 dark:opacity-60">
            A continuous sine wave distribution. Each card calculates its own tangent for perfect geometric flow.
          </p>
        </motion.div>

        <div className="absolute inset-0 z-10">
          {CARDS.map((card, i) => (
            <Card key={i} card={card} progress={progress} pointer={pointer} index={i} total={CARDS.length} isSpreadActive={spread} isMobile={isMobile} />
          ))}
        </div>
      </div>
    </section>
  );
}