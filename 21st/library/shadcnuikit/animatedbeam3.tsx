"use client";

import { useRef } from "react";
import { CloudIcon, SmartphoneIcon } from "lucide-react";

import { AnimatedBeam } from "@/components/ui/animated-beam";

export default function AnimatedBeamSync() {
  const containerRef = useRef<HTMLDivElement>(null);
  const phoneRef = useRef<HTMLDivElement>(null);
  const cloudRef = useRef<HTMLDivElement>(null);

  return (
    <div
      ref={containerRef}
      className="relative flex w-full max-w-md items-center justify-between p-6"
    >
      <div className="z-10 flex flex-col items-center gap-2 text-xs">
        <div
          ref={phoneRef}
          className="bg-background flex size-14 items-center justify-center rounded-2xl border"
        >
          <SmartphoneIcon className="size-6" />
        </div>
        Device
      </div>
      <div className="z-10 flex flex-col items-center gap-2 text-xs">
        <div
          ref={cloudRef}
          className="bg-background flex size-14 items-center justify-center rounded-2xl border"
        >
          <CloudIcon className="size-6" />
        </div>
        Cloud
      </div>
      {/* Yukarıdaki hat yükleme, aşağıdaki indirme yönünde akar. */}
      <AnimatedBeam
        containerRef={containerRef}
        fromRef={phoneRef}
        toRef={cloudRef}
        curvature={30}
        startYOffset={-8}
        endYOffset={-8}
        gradientStartColor="var(--color-emerald-400)"
        gradientStopColor="var(--color-sky-400)"
      />
      <AnimatedBeam
        containerRef={containerRef}
        fromRef={phoneRef}
        toRef={cloudRef}
        curvature={-30}
        startYOffset={8}
        endYOffset={8}
        reverse
        delay={0.75}
        gradientStartColor="var(--color-violet-500)"
        gradientStopColor="var(--color-pink-500)"
      />
    </div>
  );
}
