"use client";

import { createRef, useMemo, useRef } from "react";
import {
  InboxIcon,
  MailIcon,
  MessageSquareIcon,
  PhoneIcon,
} from "lucide-react";

import { AnimatedBeam } from "@/components/ui/animated-beam";
import { SocialIcon } from "@/components/ui/social-button";

const sources = [
  { key: "email", node: <MailIcon className="size-4" /> },
  { key: "chat", node: <MessageSquareIcon className="size-4" /> },
  { key: "phone", node: <PhoneIcon className="size-4" /> },
  { key: "slack", node: <SocialIcon provider="slack" className="size-4" /> },
];

export default function AnimatedBeamUnifiedInbox() {
  const containerRef = useRef<HTMLDivElement>(null);
  const inboxRef = useRef<HTMLDivElement>(null);
  const refs = useMemo(
    () => sources.map(() => createRef<HTMLDivElement>()),
    [],
  );

  return (
    <div
      ref={containerRef}
      className="relative flex w-full max-w-sm items-center justify-between p-6"
    >
      <div className="flex flex-col gap-4">
        {sources.map((source, index) => (
          <div
            key={source.key}
            ref={refs[index]}
            className="bg-background z-10 flex size-10 items-center justify-center rounded-full border"
          >
            {source.node}
          </div>
        ))}
      </div>
      <div className="z-10 flex flex-col items-center gap-2 text-xs">
        <div
          ref={inboxRef}
          className="bg-primary text-primary-foreground flex size-14 items-center justify-center rounded-2xl"
        >
          <InboxIcon className="size-6" />
        </div>
        Inbox
      </div>
      {/* Dört kanal tek gelen kutusunda toplanır. */}
      {sources.map((source, index) => (
        <AnimatedBeam
          key={source.key}
          containerRef={containerRef}
          fromRef={refs[index]}
          toRef={inboxRef}
          curvature={(index - 1.5) * 20}
          delay={index * 0.2}
          duration={1.4}
        />
      ))}
    </div>
  );
}
