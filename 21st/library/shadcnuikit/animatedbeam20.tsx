"use client";

import { createRef, useMemo, useRef } from "react";

import { AnimatedBeam } from "@/components/ui/animated-beam";

const apps = ["Chat", "Search", "Docs"];
const models = ["Fast", "Smart"];
// Her uygulama iki modele de gider; çapraz hatlar yönlendirmeyi gösterir.
const routes = apps.flatMap((_, a) => models.map((__, m) => [a, m] as const));

export default function AnimatedBeamModelRouting() {
  const containerRef = useRef<HTMLDivElement>(null);
  const appRefs = useMemo(
    () => apps.map(() => createRef<HTMLDivElement>()),
    [],
  );
  const modelRefs = useMemo(
    () => models.map(() => createRef<HTMLDivElement>()),
    [],
  );

  return (
    <div
      ref={containerRef}
      className="relative flex w-full max-w-sm items-center justify-between p-6"
    >
      <div className="flex flex-col gap-4">
        {apps.map((app, index) => (
          <div
            key={app}
            ref={appRefs[index]}
            className="bg-background z-10 rounded-full border px-3 py-1 text-xs"
          >
            {app}
          </div>
        ))}
      </div>
      <div className="flex flex-col gap-8">
        {models.map((model, index) => (
          <div
            key={model}
            ref={modelRefs[index]}
            className="bg-primary text-primary-foreground z-10 rounded-full px-3 py-1 text-xs"
          >
            {model}
          </div>
        ))}
      </div>
      {routes.map(([a, m], index) => (
        <AnimatedBeam
          key={index}
          containerRef={containerRef}
          fromRef={appRefs[a]}
          toRef={modelRefs[m]}
          delay={index * 0.2}
          duration={1.2}
          pathOpacity={0.12}
        />
      ))}
    </div>
  );
}
