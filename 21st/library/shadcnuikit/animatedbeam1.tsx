"use client";

import { useRef } from "react";
import { LaptopIcon, ServerIcon } from "lucide-react";

import { AnimatedBeam } from "@/components/ui/animated-beam";

export default function AnimatedBeamBasic() {
  const containerRef = useRef<HTMLDivElement>(null);
  const fromRef = useRef<HTMLDivElement>(null);
  const toRef = useRef<HTMLDivElement>(null);

  return (
    <div
      ref={containerRef}
      className="relative flex w-full max-w-md items-center justify-between p-6"
    >
      <div
        ref={fromRef}
        className="bg-background z-10 flex size-14 items-center justify-center rounded-full border"
      >
        <LaptopIcon className="size-6" />
      </div>
      <div
        ref={toRef}
        className="bg-background z-10 flex size-14 items-center justify-center rounded-full border"
      >
        <ServerIcon className="size-6" />
      </div>
      <AnimatedBeam
        containerRef={containerRef}
        fromRef={fromRef}
        toRef={toRef}
      />
    </div>
  );
}
