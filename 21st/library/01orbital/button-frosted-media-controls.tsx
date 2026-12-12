"use client"

import { useState } from "react"
import {
  PauseIcon,
  PlayIcon,
  SkipBackIcon,
  SkipForwardIcon,
} from "@phosphor-icons/react/ssr"

import { SideGlow } from "@/components/glow/side-glow"
import { Button } from "@/components/ui/button"

// The copy: change text here, not in the markup.
const COPY = {
  previous: "Previous track",
  pause: "Pause",
  play: "Play",
  nowPlaying: "Now playing",
  paused: "Paused",
  next: "Next track",
} as const

const TRACKS = [
  "Low Orbit, Slow Light",
  "Afterglow Transit",
  "Meridian at Dusk",
] as const

export default function ButtonFrostedMediaControls() {
  const [index, setIndex] = useState(0)
  const [playing, setPlaying] = useState(true)

  return (
    <div className="dark relative isolate flex min-h-72 w-full flex-1 items-end justify-center gap-4 overflow-hidden bg-background p-10 pb-16 text-foreground">
      <SideGlow edge="bottom" className="-z-10" />
      <p
        role="status"
        aria-live="polite"
        className="absolute inset-x-0 bottom-32 text-center text-sm text-foreground"
      >
        {playing ? COPY.nowPlaying : COPY.paused}: {TRACKS[index]}
      </p>
      <Button
        size="icon"
        type="button"
        aria-label={COPY.previous}
        onClick={() => setIndex((i) => (i - 1 + TRACKS.length) % TRACKS.length)}
        className="relative border-current/25 bg-background/15 text-foreground shadow-md inset-ring-2 inset-ring-current/20 backdrop-blur-md hover:bg-background/25"
      >
        <SkipBackIcon weight="fill" aria-hidden="true" />
      </Button>
      <Button
        size="icon-lg"
        type="button"
        aria-label={playing ? COPY.pause : COPY.play}
        onClick={() => setPlaying((p) => !p)}
        className="relative border-current/25 bg-background/15 text-foreground shadow-md inset-ring-2 inset-ring-current/20 backdrop-blur-md hover:bg-background/25"
      >
        {playing ? (
          <PauseIcon weight="fill" aria-hidden="true" />
        ) : (
          <PlayIcon weight="fill" aria-hidden="true" />
        )}
      </Button>
      <Button
        size="icon"
        type="button"
        aria-label={COPY.next}
        onClick={() => setIndex((i) => (i + 1) % TRACKS.length)}
        className="relative border-current/25 bg-background/15 text-foreground shadow-md inset-ring-2 inset-ring-current/20 backdrop-blur-md hover:bg-background/25"
      >
        <SkipForwardIcon weight="fill" aria-hidden="true" />
      </Button>
    </div>
  )
}
