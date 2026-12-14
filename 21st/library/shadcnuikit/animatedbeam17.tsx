"use client";

import { createRef, useMemo, useRef } from "react";

import { AnimatedBeam } from "@/components/ui/animated-beam";

const count = 6;

export default function AnimatedBeamRing() {
  const containerRef = useRef<HTMLDivElement>(null);
  const refs = useMemo(
    () => Array.from({ length: count }, () => createRef<HTMLDivElement>()),
    [],
  );

  return (
    // Halka: her düğüm yalnızca yanındakine bağlanır, ışık çember etrafında döner.
    <div ref={containerRef} className="relative size-60">
      {refs.map((ref, index) => {
        const angle = (index / count) * Math.PI * 2 - Math.PI / 2;
        return (
          <div
            key={index}
            ref={ref}
            className="bg-background absolute z-10 flex size-9 -translate-1/2 items-center justify-center rounded-full border text-xs font-medium tabular-nums"
            style={{
              left: `${50 + 40 * Math.cos(angle)}%`,
              top: `${50 + 40 * Math.sin(angle)}%`,
            }}
          >
            {index + 1}
          </div>
        );
      })}
      {refs.map((ref, index) => (
        <AnimatedBeam
          key={index}
          containerRef={containerRef}
          fromRef={ref}
          toRef={refs[(index + 1) % count]}
          curvature={-12}
          delay={index * 0.25}
          duration={0.75}
        />
      ))}
    </div>
  );
}
