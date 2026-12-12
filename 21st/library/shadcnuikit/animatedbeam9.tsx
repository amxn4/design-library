"use client";

import { createRef, useMemo, useRef } from "react";
import {
  GitCommitHorizontalIcon,
  HammerIcon,
  RocketIcon,
  TestTubeDiagonalIcon,
} from "lucide-react";

import { AnimatedBeam } from "@/components/ui/animated-beam";

const stages = [
  { icon: GitCommitHorizontalIcon, title: "Commit" },
  { icon: HammerIcon, title: "Build" },
  { icon: TestTubeDiagonalIcon, title: "Test" },
  { icon: RocketIcon, title: "Deploy" },
];

export default function AnimatedBeamCiPipeline() {
  const containerRef = useRef<HTMLDivElement>(null);
  const refs = useMemo(() => stages.map(() => createRef<HTMLDivElement>()), []);

  return (
    <div
      ref={containerRef}
      className="relative flex w-full max-w-xs flex-col gap-6 p-4"
    >
      {stages.map(({ icon: Icon, title }, index) => (
        <div key={title} className="z-10 flex items-center gap-3">
          <div
            ref={refs[index]}
            className="bg-background flex size-10 shrink-0 items-center justify-center rounded-full border"
          >
            <Icon className="size-4" />
          </div>
          <span className="text-sm">{title}</span>
        </div>
      ))}
      {/* Her aşama bir öncekinden sonra başlar: hat aşağı doğru ilerler. */}
      {stages.slice(1).map(({ title }, index) => (
        <AnimatedBeam
          key={title}
          containerRef={containerRef}
          fromRef={refs[index]}
          toRef={refs[index + 1]}
          duration={1.2}
          delay={index * 0.4}
          beamLength={35}
          gradientStartColor="var(--color-emerald-400)"
          gradientStopColor="var(--color-sky-400)"
        />
      ))}
    </div>
  );
}
