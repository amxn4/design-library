"use client";

import { createRef, useMemo, useRef } from "react";
import {
  BotIcon,
  CalendarIcon,
  GlobeIcon,
  MailIcon,
  UserIcon,
} from "lucide-react";

import { AnimatedBeam } from "@/components/ui/animated-beam";

const tools = [
  { icon: GlobeIcon, label: "Web search" },
  { icon: MailIcon, label: "Gmail" },
  { icon: CalendarIcon, label: "Calendar" },
];

export default function AnimatedBeamAgent() {
  const containerRef = useRef<HTMLDivElement>(null);
  const userRef = useRef<HTMLDivElement>(null);
  const agentRef = useRef<HTMLDivElement>(null);
  const toolRefs = useMemo(
    () => tools.map(() => createRef<HTMLDivElement>()),
    [],
  );

  return (
    <div
      ref={containerRef}
      className="relative flex w-full max-w-lg items-center justify-between p-6"
    >
      <div
        ref={userRef}
        className="bg-background z-10 flex size-12 items-center justify-center rounded-full border"
      >
        <UserIcon className="size-5" />
      </div>
      <div
        ref={agentRef}
        className="bg-primary text-primary-foreground z-10 flex size-16 items-center justify-center rounded-2xl"
      >
        <BotIcon className="size-7" />
      </div>
      <div className="flex flex-col gap-4">
        {tools.map(({ icon: Icon, label }, index) => (
          <div key={label} className="z-10 flex items-center gap-2 text-xs">
            <div
              ref={toolRefs[index]}
              className="bg-background flex size-10 items-center justify-center rounded-lg border"
            >
              <Icon className="size-4" />
            </div>
            {label}
          </div>
        ))}
      </div>
      <AnimatedBeam
        containerRef={containerRef}
        fromRef={userRef}
        toRef={agentRef}
        duration={1.25}
      />
      {tools.map(({ label }, index) => (
        <AnimatedBeam
          key={label}
          containerRef={containerRef}
          fromRef={agentRef}
          toRef={toolRefs[index]}
          curvature={(index - 1) * -25}
          delay={0.5 + index * 0.2}
          duration={1.25}
          gradientStartColor="var(--color-amber-400)"
          gradientStopColor="var(--color-rose-500)"
        />
      ))}
    </div>
  );
}
