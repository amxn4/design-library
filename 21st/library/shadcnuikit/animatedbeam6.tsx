"use client";

import { useRef } from "react";
import { CreditCardIcon, LandmarkIcon, StoreIcon } from "lucide-react";

import { AnimatedBeam } from "@/components/ui/animated-beam";
import { cn } from "@/lib/utils";

const node =
  "bg-background z-10 flex items-center gap-2 rounded-full border py-1.5 ps-1.5 pe-3 text-xs";
const icon = "bg-muted flex size-7 items-center justify-center rounded-full";

export default function AnimatedBeamPaymentFlow() {
  const containerRef = useRef<HTMLDivElement>(null);
  const storeRef = useRef<HTMLSpanElement>(null);
  const cardRef = useRef<HTMLSpanElement>(null);
  const bankRef = useRef<HTMLSpanElement>(null);

  return (
    // Zikzak yerleşim: ödeme sola sağa giderek aşağı iner.
    <div
      ref={containerRef}
      className="relative grid w-full max-w-sm grid-cols-2 gap-y-8 p-4"
    >
      <div className={cn(node, "col-start-1 w-fit")}>
        <span ref={storeRef} className={icon}>
          <StoreIcon className="size-3.5" />
        </span>
        Checkout
      </div>
      <div
        className={cn(node, "col-start-2 row-start-2 w-fit justify-self-end")}
      >
        <span ref={cardRef} className={icon}>
          <CreditCardIcon className="size-3.5" />
        </span>
        Card network
      </div>
      <div className={cn(node, "col-start-1 row-start-3 w-fit")}>
        <span ref={bankRef} className={icon}>
          <LandmarkIcon className="size-3.5" />
        </span>
        Bank
      </div>
      <AnimatedBeam
        containerRef={containerRef}
        fromRef={storeRef}
        toRef={cardRef}
        duration={1}
        gradientStartColor="var(--color-emerald-400)"
        gradientStopColor="var(--color-emerald-600)"
      />
      <AnimatedBeam
        containerRef={containerRef}
        fromRef={cardRef}
        toRef={bankRef}
        duration={1}
        delay={0.5}
        gradientStartColor="var(--color-emerald-400)"
        gradientStopColor="var(--color-emerald-600)"
      />
    </div>
  );
}
