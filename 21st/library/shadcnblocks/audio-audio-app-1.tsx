"use client";

import {
  EqualiserBars,
  formatTime,
  PlayButton,
  useAudioPlayback,
} from "@/components/shadcnblocks/audio-player";

export const title = "Mini pill player";

export default function AudioApp1() {
  const player = useAudioPlayback({
    duration: 184,
    src: "/audio/largest-react-library-2.m4a",
  });

  return (
    <div className="flex w-full max-w-xs items-center gap-3 rounded-full border bg-background py-1.5 pr-4 pl-1.5 text-foreground">
      <PlayButton size="sm" playing={player.playing} onClick={player.toggle} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">Largest React Library</p>
        <div className="mt-1 h-0.5 overflow-hidden rounded-full bg-border">
          <div
            className="h-full bg-foreground"
            style={{ width: `${player.progress * 100}%` }}
          />
        </div>
      </div>
      <EqualiserBars
        playing={player.playing}
        className="h-3"
        barClassName="bg-foreground"
      />
      <span className="w-9 text-right text-xs text-muted-foreground tabular-nums">
        {formatTime(
          player.playing || player.time > 0 ? player.time : player.duration,
        )}
      </span>
      {player.audio}
    </div>
  );
}
