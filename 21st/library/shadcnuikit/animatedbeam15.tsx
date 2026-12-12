"use client";

import { useRef } from "react";
import { BotIcon, MicIcon, Volume2Icon } from "lucide-react";

import { AnimatedBeam } from "@/components/ui/animated-beam";
import { cn } from "@/lib/utils";

const node =
  "bg-background absolute z-10 flex size-12 -translate-1/2 items-center justify-center rounded-full border";

export default function AnimatedBeamVoiceLoop() {
  const containerRef = useRef<HTMLDivElement>(null);
  const micRef = useRef<HTMLDivElement>(null);
  const botRef = useRef<HTMLDivElement>(null);
  const speakerRef = useRef<HTMLDivElement>(null);

  return (
    // Üçgen döngü: ses asistana, yanıt hoparlöre, sıra yeniden kullanıcıya geçer.
    <div ref={containerRef} className="relative size-64">
      <div ref={micRef} className={cn(node, "top-[18%] left-1/2")}>
        <MicIcon className="size-5" />
      </div>
      <div ref={botRef} className={cn(node, "top-[78%] left-[84%]")}>
        <BotIcon className="size-5" />
      </div>
      <div ref={speakerRef} className={cn(node, "top-[78%] left-[16%]")}>
        <Volume2Icon className="size-5" />
      </div>
      <AnimatedBeam
        containerRef={containerRef}
        fromRef={micRef}
        toRef={botRef}
        curvature={-25}
        duration={1}
        gradientStartColor="var(--color-sky-400)"
        gradientStopColor="var(--color-violet-500)"
      />
      <AnimatedBeam
        containerRef={containerRef}
        fromRef={botRef}
        toRef={speakerRef}
        curvature={-25}
        duration={1}
        delay={0.5}
        gradientStartColor="var(--color-violet-500)"
        gradientStopColor="var(--color-pink-500)"
      />
      <AnimatedBeam
        containerRef={containerRef}
        fromRef={speakerRef}
        toRef={micRef}
        curvature={-25}
        duration={1}
        delay={1}
        gradientStartColor="var(--color-pink-500)"
        gradientStopColor="var(--color-sky-400)"
      />
    </div>
  );
}
