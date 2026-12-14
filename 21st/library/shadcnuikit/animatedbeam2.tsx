"use client";

import { createRef, useMemo, useRef } from "react";
import { ZapIcon } from "lucide-react";

import { AnimatedBeam } from "@/components/ui/animated-beam";
import { SocialIcon, type SocialProvider } from "@/components/ui/social-button";
import { cn } from "@/lib/utils";

const left: SocialProvider[] = ["google", "slack", "github"];
const right: SocialProvider[] = ["figma", "discord", "linkedin"];

function Node({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "bg-background z-10 flex size-12 items-center justify-center rounded-full border [&_svg]:size-5",
        className,
      )}
      {...props}
    />
  );
}

export default function AnimatedBeamIntegrations() {
  const containerRef = useRef<HTMLDivElement>(null);
  const hubRef = useRef<HTMLDivElement>(null);
  // Her uç için sabit bir ref nesnesi: ışınlar mount sonrası doğru öğeyi okur.
  const leftRefs = useMemo(
    () => left.map(() => createRef<HTMLDivElement>()),
    [],
  );
  const rightRefs = useMemo(
    () => right.map(() => createRef<HTMLDivElement>()),
    [],
  );

  return (
    <div
      ref={containerRef}
      className="relative flex w-full max-w-lg items-center justify-between p-6"
    >
      <div className="flex flex-col gap-6">
        {left.map((provider, index) => (
          <Node key={provider} ref={leftRefs[index]}>
            <SocialIcon provider={provider} />
          </Node>
        ))}
      </div>
      <Node
        ref={hubRef}
        className="bg-primary text-primary-foreground size-16 [&_svg]:size-7"
      >
        <ZapIcon />
      </Node>
      <div className="flex flex-col gap-6">
        {right.map((provider, index) => (
          <Node key={provider} ref={rightRefs[index]}>
            <SocialIcon provider={provider} />
          </Node>
        ))}
      </div>
      {left.map((provider, index) => (
        <AnimatedBeam
          key={`l-${provider}`}
          containerRef={containerRef}
          fromRef={leftRefs[index]}
          toRef={hubRef}
          curvature={(index - 1) * -30}
          delay={index * 0.3}
        />
      ))}
      {right.map((provider, index) => (
        <AnimatedBeam
          key={`r-${provider}`}
          containerRef={containerRef}
          fromRef={hubRef}
          toRef={rightRefs[index]}
          curvature={(index - 1) * -30}
          delay={index * 0.3 + 0.15}
        />
      ))}
    </div>
  );
}
