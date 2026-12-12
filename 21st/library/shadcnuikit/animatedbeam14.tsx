"use client";

import { createRef, useMemo, useRef } from "react";
import { NetworkIcon, ServerIcon } from "lucide-react";

import { AnimatedBeam } from "@/components/ui/animated-beam";

const servers = [
  { name: "eu-west-1", color: "var(--color-emerald-500)" },
  { name: "us-east-1", color: "var(--color-amber-500)" },
  { name: "ap-south-1", color: "var(--color-sky-500)" },
];

export default function AnimatedBeamLoadBalancer() {
  const containerRef = useRef<HTMLDivElement>(null);
  const lbRef = useRef<HTMLDivElement>(null);
  const refs = useMemo(
    () => servers.map(() => createRef<HTMLDivElement>()),
    [],
  );

  return (
    <div
      ref={containerRef}
      className="relative flex w-full max-w-sm flex-col items-center gap-14 p-4"
    >
      <div
        ref={lbRef}
        className="bg-background z-10 flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium"
      >
        <NetworkIcon className="size-4" />
        Load balancer
      </div>
      <div className="flex w-full justify-between">
        {servers.map((server, index) => (
          <div
            key={server.name}
            ref={refs[index]}
            className="bg-background z-10 flex flex-col items-center gap-1 rounded-xl border px-3 py-2"
          >
            <ServerIcon className="size-4" />
            <span className="font-mono text-[11px]">{server.name}</span>
          </div>
        ))}
      </div>
      {servers.map((server, index) => (
        <AnimatedBeam
          key={server.name}
          containerRef={containerRef}
          fromRef={lbRef}
          toRef={refs[index]}
          delay={index * 0.3}
          duration={1.4}
          gradientStartColor={server.color}
          gradientStopColor={server.color}
        />
      ))}
    </div>
  );
}
