"use client";

import { useRef } from "react";
import { CloudIcon, SmartphoneIcon } from "lucide-react";

import { AnimatedBeam } from "@/components/ui/animated-beam";

export default function AnimatedBeamUpload() {
  const containerRef = useRef<HTMLDivElement>(null);
  const phoneRef = useRef<HTMLDivElement>(null);
  const cloudRef = useRef<HTMLDivElement>(null);

  return (
    <div
      ref={containerRef}
      className="relative flex h-60 flex-col items-center justify-between py-2"
    >
      <div
        ref={cloudRef}
        className="bg-background z-10 flex size-12 items-center justify-center rounded-full border"
      >
        <CloudIcon className="size-5" />
      </div>
      <span className="bg-background text-muted-foreground z-10 rounded-full border px-2.5 py-0.5 text-xs">
        Uploading 3 photos
      </span>
      <div
        ref={phoneRef}
        className="bg-background z-10 flex size-12 items-center justify-center rounded-full border"
      >
        <SmartphoneIcon className="size-5" />
      </div>
      {/* Uzun ve hızlı tek ışın: dosyalar yukarı doğru akar. */}
      <AnimatedBeam
        containerRef={containerRef}
        fromRef={phoneRef}
        toRef={cloudRef}
        duration={0.9}
        beamLength={35}
        pathWidth={3}
        gradientStartColor="var(--color-sky-400)"
        gradientStopColor="var(--color-blue-600)"
      />
    </div>
  );
}
