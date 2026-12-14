"use client";

import { useState } from "react";
import { MicIcon, SquareIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ShineBorder } from "@/components/ui/shine-border";

export default function ShineBorderVoiceAssistant() {
  const [listening, setListening] = useState(true);

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="relative isolate rounded-full">
        <ShineBorder
          variant="aurora"
          borderWidth={2}
          duration={3}
          glow
          paused={!listening}
          className={listening ? undefined : "opacity-0"}
          color={[
            "var(--color-violet-500)",
            "var(--color-sky-400)",
            "var(--color-emerald-400)",
          ]}
        />
        <Button
          size="icon-lg"
          variant="outline"
          aria-pressed={listening}
          aria-label={listening ? "Stop listening" : "Start listening"}
          onClick={() => setListening((value) => !value)}
          className="size-16 rounded-full [&_svg:not([class*='size-'])]:size-6"
        >
          {listening ? <SquareIcon className="fill-current" /> : <MicIcon />}
        </Button>
      </div>
      <p className="text-muted-foreground text-sm">
        {listening ? "Listening..." : "Tap to speak"}
      </p>
    </div>
  );
}
