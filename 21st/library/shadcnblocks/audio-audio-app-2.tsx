"use client";

import {
  Heart,
  Repeat,
  Repeat1,
  Shuffle,
  SkipBack,
  SkipForward,
} from "lucide-react";
import { useState } from "react";

import {
  AudioScrubber,
  formatTime,
  PlayButton,
  useAudioPlayback,
  VolumeControl,
} from "@/components/shadcnblocks/audio-player";
import { cn } from "cn";

export const title = "Streaming app now playing bar";

const iconButton =
  "relative inline-flex size-8 items-center justify-center rounded-full text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring [&_svg]:size-4";

export default function AudioApp2() {
  const [liked, setLiked] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState<"off" | "all" | "one">("off");
  const [volume, setVolume] = useState(0.8);
  const [muted, setMuted] = useState(false);
  const player = useAudioPlayback({
    duration: 184,
    src: "/audio/largest-react-library-2.m4a",
    volume,
    muted,
    loop: repeat === "one",
  });

  return (
    <div className="grid w-full max-w-4xl grid-cols-[1fr_auto] items-center gap-4 rounded-2xl border bg-background p-3 text-foreground md:grid-cols-[1fr_minmax(0,1.6fr)_1fr]">
      <div className="flex min-w-0 items-center gap-3">
        <img
          src="https://cdn.shadcnblocks.com/shadcnblocks/block/photos/simone-hutsch-xYFl3Q9am1E-unsplash.jpg"
          alt=""
          className="size-12 shrink-0 rounded-md object-cover"
        />
        <div className="min-w-0">
          <p className="truncate text-sm font-medium">Largest React Library</p>
          <p className="truncate text-xs text-muted-foreground">Shadcnblocks</p>
        </div>
        <button
          type="button"
          aria-label={liked ? "Remove from liked songs" : "Save to liked songs"}
          aria-pressed={liked}
          onClick={() => setLiked((v) => !v)}
          className={cn(
            iconButton,
            liked && "text-emerald-600 hover:text-emerald-600",
          )}
        >
          <Heart className={cn(liked && "fill-current")} />
        </button>
      </div>

      <div className="flex flex-col items-center gap-1 md:px-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Shuffle"
            aria-pressed={shuffle}
            onClick={() => setShuffle((v) => !v)}
            className={cn(
              iconButton,
              "hidden sm:inline-flex",
              shuffle && "text-emerald-600 hover:text-emerald-600",
            )}
          >
            <Shuffle />
            {shuffle ? (
              <span className="absolute bottom-0 size-1 rounded-full bg-current" />
            ) : null}
          </button>
          <button
            type="button"
            aria-label="Previous"
            onClick={() => player.seek(0)}
            className={iconButton}
          >
            <SkipBack className="fill-current" />
          </button>
          <PlayButton
            size="sm"
            playing={player.playing}
            onClick={player.toggle}
            className="bg-foreground text-background hover:bg-foreground/90"
          />
          <button
            type="button"
            aria-label="Next"
            onClick={() => player.seek(player.duration)}
            className={iconButton}
          >
            <SkipForward className="fill-current" />
          </button>
          <button
            type="button"
            aria-label={`Repeat: ${repeat}`}
            onClick={() =>
              setRepeat((r) =>
                r === "off" ? "all" : r === "all" ? "one" : "off",
              )
            }
            className={cn(
              iconButton,
              "hidden sm:inline-flex",
              repeat !== "off" && "text-emerald-600 hover:text-emerald-600",
            )}
          >
            {repeat === "one" ? <Repeat1 /> : <Repeat />}
            {repeat !== "off" ? (
              <span className="absolute bottom-0 size-1 rounded-full bg-current" />
            ) : null}
          </button>
        </div>
        <div className="hidden w-full items-center gap-2 text-[0.7rem] text-muted-foreground tabular-nums md:flex">
          <span className="w-8 text-right">{formatTime(player.time)}</span>
          <AudioScrubber
            value={player.time}
            max={player.duration}
            onSeek={player.seek}
            thumb="hover"
          />
          <span className="w-8">{formatTime(player.duration)}</span>
        </div>
      </div>

      <div className="hidden justify-end md:flex">
        <VolumeControl
          volume={volume}
          muted={muted}
          onVolumeChange={setVolume}
          onMutedChange={setMuted}
        />
      </div>
      {player.audio}
    </div>
  );
}
