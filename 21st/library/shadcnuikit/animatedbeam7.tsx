"use client";

import { createRef, useMemo, useRef } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { AnimatedBeam } from "@/components/ui/animated-beam";

const people = [
  { name: "Olivia", img: 47 },
  { name: "Liam", img: 12 },
  { name: "Emma", img: 32 },
  { name: "Noah", img: 68 },
];

export default function AnimatedBeamTeam() {
  const containerRef = useRef<HTMLDivElement>(null);
  const docRef = useRef<HTMLDivElement>(null);
  const refs = useMemo(() => people.map(() => createRef<HTMLDivElement>()), []);

  return (
    <div
      ref={containerRef}
      className="relative grid w-full max-w-sm grid-cols-3 grid-rows-2 place-items-center gap-y-10 p-6"
    >
      {people.slice(0, 2).map((person, index) => (
        <div
          key={person.name}
          ref={refs[index]}
          className={index === 0 ? "z-10 col-start-1" : "z-10 col-start-3"}
        >
          <Avatar className="border-background size-11 border-2">
            <AvatarImage
              src={`https://i.pravatar.cc/150?img=${person.img}`}
              alt={person.name}
            />
            <AvatarFallback>{person.name[0]}</AvatarFallback>
          </Avatar>
        </div>
      ))}
      <div
        ref={docRef}
        className="bg-background z-10 col-start-2 row-span-2 row-start-1 flex h-20 w-16 flex-col gap-1.5 rounded-lg border p-2.5"
      >
        <span className="bg-foreground/80 h-1.5 w-8 rounded-full" />
        <span className="bg-muted h-1.5 w-full rounded-full" />
        <span className="bg-muted h-1.5 w-full rounded-full" />
        <span className="bg-muted h-1.5 w-2/3 rounded-full" />
      </div>
      {people.slice(2).map((person, index) => (
        <div
          key={person.name}
          ref={refs[index + 2]}
          className={
            index === 0
              ? "z-10 col-start-1 row-start-2"
              : "z-10 col-start-3 row-start-2"
          }
        >
          <Avatar className="border-background size-11 border-2">
            <AvatarImage
              src={`https://i.pravatar.cc/150?img=${person.img}`}
              alt={person.name}
            />
            <AvatarFallback>{person.name[0]}</AvatarFallback>
          </Avatar>
        </div>
      ))}
      {people.map((person, index) => (
        <AnimatedBeam
          key={person.name}
          containerRef={containerRef}
          fromRef={refs[index]}
          toRef={docRef}
          reverse={index % 2 === 1}
          delay={index * 0.25}
          duration={1.5}
        />
      ))}
    </div>
  );
}
