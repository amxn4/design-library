"use client";

import { useRef } from "react";
import { DatabaseIcon, FileSpreadsheetIcon, SparklesIcon } from "lucide-react";

import { AnimatedBeam } from "@/components/ui/animated-beam";

function Step({
  icon: Icon,
  label,
  ref,
}: {
  icon: typeof DatabaseIcon;
  label: string;
  ref: React.Ref<HTMLDivElement>;
}) {
  return (
    <div className="z-10 flex flex-col items-center gap-2 text-xs">
      <div
        ref={ref}
        className="bg-background flex size-12 items-center justify-center rounded-xl border"
      >
        <Icon className="size-5" />
      </div>
      {label}
    </div>
  );
}

export default function AnimatedBeamPipeline() {
  const containerRef = useRef<HTMLDivElement>(null);
  const sourceRef = useRef<HTMLDivElement>(null);
  const modelRef = useRef<HTMLDivElement>(null);
  const outputRef = useRef<HTMLDivElement>(null);

  return (
    <div
      ref={containerRef}
      className="relative flex w-full max-w-lg items-start justify-between p-6"
    >
      <Step ref={sourceRef} icon={FileSpreadsheetIcon} label="CSV import" />
      <Step ref={modelRef} icon={SparklesIcon} label="Enrich with AI" />
      <Step ref={outputRef} icon={DatabaseIcon} label="Warehouse" />
      {/* İkinci ışın birincisi bittiğinde başlar: veri adım adım akar. */}
      <AnimatedBeam
        containerRef={containerRef}
        fromRef={sourceRef}
        toRef={modelRef}
        duration={1.5}
      />
      <AnimatedBeam
        containerRef={containerRef}
        fromRef={modelRef}
        toRef={outputRef}
        duration={1.5}
        delay={0.75}
      />
    </div>
  );
}
