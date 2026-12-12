"use client";

import { useRef } from "react";
import { CodeIcon, DatabaseIcon, WebhookIcon } from "lucide-react";

import { AnimatedBeam } from "@/components/ui/animated-beam";
import { cn } from "@/lib/utils";

const node =
  "bg-background z-10 flex size-11 items-center justify-center rounded-xl border";

export default function AnimatedBeamWebhook() {
  const containerRef = useRef<HTMLDivElement>(null);
  const eventRef = useRef<HTMLDivElement>(null);
  const apiRef = useRef<HTMLDivElement>(null);
  const dbRef = useRef<HTMLDivElement>(null);

  return (
    // Merdiven yerleşim: olay sol üstten sağ alta iner.
    <div
      ref={containerRef}
      className="relative grid h-56 w-full max-w-sm grid-cols-3 grid-rows-3 p-4"
    >
      <div className="z-10 col-start-1 row-start-1 flex items-center gap-2 text-xs">
        <div ref={eventRef} className={node}>
          <WebhookIcon className="size-4" />
        </div>
        invoice.paid
      </div>
      <div className="z-10 col-start-2 row-start-2 flex items-center gap-2 text-xs">
        <div ref={apiRef} className={node}>
          <CodeIcon className="size-4" />
        </div>
        API
      </div>
      <div className="z-10 col-start-3 row-start-3 flex items-center gap-2 text-xs">
        <div ref={dbRef} className={node}>
          <DatabaseIcon className="size-4" />
        </div>
        DB
      </div>
      <AnimatedBeam
        containerRef={containerRef}
        fromRef={eventRef}
        toRef={apiRef}
        curvature={-20}
        duration={1}
        gradientStartColor="var(--color-violet-500)"
        gradientStopColor="var(--color-fuchsia-500)"
      />
      <AnimatedBeam
        containerRef={containerRef}
        fromRef={apiRef}
        toRef={dbRef}
        curvature={-20}
        duration={1}
        delay={0.5}
        gradientStartColor="var(--color-violet-500)"
        gradientStopColor="var(--color-fuchsia-500)"
      />
    </div>
  );
}
