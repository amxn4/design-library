import { MicIcon, MonitorUpIcon, PhoneOffIcon, VideoIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ShineBorder } from "@/components/ui/shine-border";

export default function ShineBorderCallControls() {
  return (
    <div className="bg-background flex items-center gap-3 rounded-full border p-2 shadow-sm">
      {/* Konuşan kişinin mikrofonu: dönen huzme sesin açık olduğunu gösterir. */}
      <span className="relative rounded-full">
        <ShineBorder
          variant="beam"
          borderWidth={2}
          duration={1.5}
          color="var(--color-emerald-500)"
        />
        <Button
          size="icon-lg"
          variant="secondary"
          className="rounded-full"
          aria-label="Mute microphone"
        >
          <MicIcon />
        </Button>
      </span>
      <Button
        size="icon-lg"
        variant="secondary"
        className="rounded-full"
        aria-label="Turn off camera"
      >
        <VideoIcon />
      </Button>
      <Button
        size="icon-lg"
        variant="secondary"
        className="rounded-full"
        aria-label="Share screen"
      >
        <MonitorUpIcon />
      </Button>
      <Button
        size="icon-lg"
        variant="destructive"
        className="rounded-full"
        aria-label="Leave call"
      >
        <PhoneOffIcon />
      </Button>
    </div>
  );
}
