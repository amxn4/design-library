"use client";

import { createRef, useMemo, useRef } from "react";
import { LaptopIcon } from "lucide-react";

import { AnimatedBeam } from "@/components/ui/animated-beam";
import { cn } from "@/lib/utils";

const positions = [
  "top-[20%] left-[20%]",
  "top-[20%] left-[80%]",
  "top-[80%] left-[80%]",
  "top-[80%] left-[20%]",
];
// Kare ağdaki tüm bağlantılar: dört kenar ve iki köşegen.
const links = [
  [0, 1],
  [1, 2],
  [2, 3],
  [3, 0],
  [0, 2],
  [1, 3],
];

export default function AnimatedBeamPeerToPeer() {
  const containerRef = useRef<HTMLDivElement>(null);
  const refs = useMemo(
    () => positions.map(() => createRef<HTMLDivElement>()),
    [],
  );

  return (
    <div ref={containerRef} className="relative size-60">
      {positions.map((position, index) => (
        <div
          key={position}
          ref={refs[index]}
          className={cn(
            "bg-background absolute z-10 flex size-11 -translate-1/2 items-center justify-center rounded-full border",
            position,
          )}
        >
          <LaptopIcon className="size-4" />
        </div>
      ))}
      {links.map(([from, to], index) => (
        <AnimatedBeam
          key={index}
          containerRef={containerRef}
          fromRef={refs[from]}
          toRef={refs[to]}
          delay={index * 0.2}
          duration={1.2}
          reverse={index % 2 === 1}
        />
      ))}
    </div>
  );
}
