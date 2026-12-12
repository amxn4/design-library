"use client";

import { useRef } from "react";
import { GlobeIcon, ShieldCheckIcon, ServerIcon } from "lucide-react";

import { AnimatedBeam } from "@/components/ui/animated-beam";

export default function AnimatedBeamCurved() {
  const containerRef = useRef<HTMLDivElement>(null);
  const clientRef = useRef<HTMLDivElement>(null);
  const edgeRef = useRef<HTMLDivElement>(null);
  const originRef = useRef<HTMLDivElement>(null);

  return (
    <div
      ref={containerRef}
      className="relative flex w-full max-w-lg items-end justify-between px-6 pt-16 pb-6"
    >
      <div
        ref={clientRef}
        className="bg-background z-10 flex size-12 items-center justify-center rounded-full border"
      >
        <GlobeIcon className="size-5" />
      </div>
      <div className="z-10 flex flex-col items-center gap-2">
        <div
          ref={edgeRef}
          className="bg-background flex size-12 items-center justify-center rounded-full border"
        >
          <ShieldCheckIcon className="size-5" />
        </div>
      </div>
      <div
        ref={originRef}
        className="bg-background z-10 flex size-12 items-center justify-center rounded-full border"
      >
        <ServerIcon className="size-5" />
      </div>
      {/* Belirgin kavisler, isteğin kenar sunucudan geçtiğini gösterir. */}
      <AnimatedBeam
        containerRef={containerRef}
        fromRef={clientRef}
        toRef={edgeRef}
        curvature={70}
        duration={1.25}
      />
      <AnimatedBeam
        containerRef={containerRef}
        fromRef={edgeRef}
        toRef={originRef}
        curvature={70}
        duration={1.25}
        delay={0.625}
      />
    </div>
  );
}
