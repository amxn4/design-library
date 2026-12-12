"use client";

import { createRef, useMemo, useRef } from "react";
import { BrainIcon } from "lucide-react";

import { AnimatedBeam } from "@/components/ui/animated-beam";
import { SocialIcon, type SocialProvider } from "@/components/ui/social-button";

// Merkezin etrafında altı düğüm: açılar dairesel yerleşim için.
const nodes: { provider: SocialProvider; angle: number }[] = [
  { provider: "google", angle: -90 },
  { provider: "github", angle: -30 },
  { provider: "slack", angle: 30 },
  { provider: "figma", angle: 90 },
  { provider: "discord", angle: 150 },
  { provider: "linkedin", angle: 210 },
];

export default function AnimatedBeamRadial() {
  const containerRef = useRef<HTMLDivElement>(null);
  const centerRef = useRef<HTMLDivElement>(null);
  const refs = useMemo(() => nodes.map(() => createRef<HTMLDivElement>()), []);

  return (
    <div ref={containerRef} className="relative size-72">
      <div
        ref={centerRef}
        className="bg-primary text-primary-foreground absolute top-1/2 left-1/2 z-10 flex size-16 -translate-1/2 items-center justify-center rounded-full"
      >
        <BrainIcon className="size-7" />
      </div>
      {nodes.map(({ provider, angle }, index) => (
        <div
          key={provider}
          ref={refs[index]}
          className="bg-background absolute z-10 flex size-11 -translate-1/2 items-center justify-center rounded-full border"
          style={{
            left: `${50 + 40 * Math.cos((angle * Math.PI) / 180)}%`,
            top: `${50 + 40 * Math.sin((angle * Math.PI) / 180)}%`,
          }}
        >
          <SocialIcon provider={provider} className="size-5" />
        </div>
      ))}
      {nodes.map(({ provider }, index) => (
        <AnimatedBeam
          key={provider}
          containerRef={containerRef}
          fromRef={refs[index]}
          toRef={centerRef}
          delay={index * 0.25}
          duration={1.5}
        />
      ))}
    </div>
  );
}
