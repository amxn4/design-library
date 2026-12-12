"use client";

import { createRef, useMemo, useRef } from "react";

import { AnimatedBeam } from "@/components/ui/animated-beam";

// Harita benzeri dağınık konumlar; rota şehirden şehre kavis çizer.
const cities = [
  { name: "SFO", left: "12%", top: "40%" },
  { name: "NYC", left: "34%", top: "28%" },
  { name: "LDN", left: "52%", top: "22%" },
  { name: "FRA", left: "62%", top: "46%" },
  { name: "SIN", left: "86%", top: "70%" },
];

export default function AnimatedBeamGlobalRoute() {
  const containerRef = useRef<HTMLDivElement>(null);
  const refs = useMemo(() => cities.map(() => createRef<HTMLDivElement>()), []);

  return (
    <div ref={containerRef} className="relative h-48 w-full max-w-md">
      {cities.map((city, index) => (
        <div
          key={city.name}
          className="absolute z-10 flex -translate-1/2 flex-col items-center gap-1"
          style={{ left: city.left, top: city.top }}
        >
          <div
            ref={refs[index]}
            className="bg-primary ring-primary/15 size-2.5 rounded-full ring-4"
          />
          <span className="text-muted-foreground font-mono text-[10px]">
            {city.name}
          </span>
        </div>
      ))}
      {cities.slice(1).map((city, index) => (
        <AnimatedBeam
          key={city.name}
          containerRef={containerRef}
          fromRef={refs[index]}
          toRef={refs[index + 1]}
          curvature={30}
          delay={index * 0.35}
          duration={0.7}
          beamLength={40}
        />
      ))}
    </div>
  );
}
