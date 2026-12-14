"use client";

import { useRef } from "react";

import { AnimatedBeam } from "@/components/ui/animated-beam";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

function Person({
  name,
  img,
  message,
  ref,
  align,
}: {
  name: string;
  img: number;
  message: string;
  ref: React.Ref<HTMLDivElement>;
  align: "start" | "end";
}) {
  return (
    <div
      className={
        align === "end"
          ? "z-10 flex flex-col items-end gap-2"
          : "z-10 flex flex-col items-start gap-2"
      }
    >
      <div ref={ref}>
        <Avatar className="border-background size-11 border-2">
          <AvatarImage
            src={`https://i.pravatar.cc/150?img=${img}`}
            alt={name}
          />
          <AvatarFallback>{name[0]}</AvatarFallback>
        </Avatar>
      </div>
      <p className="bg-muted max-w-36 rounded-xl px-3 py-1.5 text-xs">
        {message}
      </p>
    </div>
  );
}

export default function AnimatedBeamChat() {
  const containerRef = useRef<HTMLDivElement>(null);
  const aRef = useRef<HTMLDivElement>(null);
  const bRef = useRef<HTMLDivElement>(null);

  return (
    <div
      ref={containerRef}
      className="relative flex w-full max-w-md items-start justify-between p-6"
    >
      <Person
        ref={aRef}
        name="Olivia"
        img={47}
        message="Are we still on for 3pm?"
        align="start"
      />
      <Person
        ref={bRef}
        name="Liam"
        img={12}
        message="Yes, see you there!"
        align="end"
      />
      {/* Gelen ve giden mesajlar aynı hattın iki yönünde akar. */}
      <AnimatedBeam
        containerRef={containerRef}
        fromRef={aRef}
        toRef={bRef}
        curvature={25}
        duration={1.5}
        gradientStartColor="var(--color-sky-400)"
        gradientStopColor="var(--color-blue-500)"
      />
      <AnimatedBeam
        containerRef={containerRef}
        fromRef={aRef}
        toRef={bRef}
        curvature={-25}
        reverse
        delay={0.75}
        duration={1.5}
        gradientStartColor="var(--color-emerald-400)"
        gradientStopColor="var(--color-emerald-600)"
      />
    </div>
  );
}
