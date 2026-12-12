"use client"

// A non-modal drawer: modal={false} leaves the page usable while it's open (no backdrop, no focus trap, the
// list still scrolls and clicks), so the player can sit at the bottom while you pick the next track.
// disablePointerDismissal keeps those clicks from closing it, and initialFocus={false} leaves focus on the
// list. Swipe it down or use its close button to stop.
import * as React from "react"
import { Pause, Play, SkipBack, SkipForward, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Progress, ProgressLabel } from "@/components/ui/progress"
import { cn } from "@/lib/utils"
import { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerTitle } from "@/components/ui/drawer"

const TRACKS = [
  { title: "Low Tide", artist: "Mara Ellis", length: 214 },
  { title: "Paper Boats", artist: "The Quiet Hours", length: 187 },
  { title: "North Window", artist: "Juno Field", length: 242 },
  { title: "Slow Signal", artist: "Mara Ellis", length: 199 },
  { title: "Afterglow Street", artist: "Tess Arden", length: 226 },
]

const time = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`

export default function DrawerNowPlayingExample() {
  const [open, setOpen] = React.useState(false)
  const [index, setIndex] = React.useState<number | null>(null)
  const [playing, setPlaying] = React.useState(false)
  const [elapsed, setElapsed] = React.useState(0)
  const track = index === null ? null : TRACKS[index]

  React.useEffect(() => {
    if (!playing || !track) return
    const t = window.setInterval(() => setElapsed((e) => Math.min(track.length, e + 1)), 1000)
    return () => window.clearInterval(t)
  }, [playing, track])

  function play(i: number) {
    setIndex(i)
    setElapsed(0)
    setPlaying(true)
    setOpen(true)
  }

  return (
    <div className="mx-auto grid w-full max-w-md gap-3">
      <div>
        <h2 className="font-heading text-lg font-medium">Sunday morning</h2>
        <p className="text-sm text-muted-foreground">Playlist, 5 songs, 17 min</p>
      </div>
      <ol className="grid">
        {TRACKS.map((t, i) => (
          <li key={t.title}>
            <button
              type="button"
              aria-current={open && i === index ? "true" : undefined}
              onClick={() => play(i)}
              className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left text-sm outline-none hover:bg-muted/60 focus-visible:ring-3 focus-visible:ring-ring/50 aria-current:bg-muted"
            >
              <span className="w-4 text-center text-xs text-muted-foreground tabular-nums">{i + 1}</span>
              <span className="min-w-0 flex-1">
                <span className={cn("block truncate", open && i === index && "font-medium")}>{t.title}</span>
                <span className="block truncate text-xs text-muted-foreground">{t.artist}</span>
              </span>
              <span className="text-xs text-muted-foreground tabular-nums">{time(t.length)}</span>
            </button>
          </li>
        ))}
      </ol>

      <Drawer
        modal={false}
        disablePointerDismissal
        showSwipeHandle
        open={open}
        onOpenChange={(o) => {
          setOpen(o)
          if (!o) setPlaying(false)
        }}
      >
        <DrawerContent initialFocus={false} className="sm:mx-auto sm:max-w-md sm:shadow-lg">
          {track ? (
            <div className="grid gap-3 p-4 pt-2">
              <div className="flex items-start gap-3">
                <div className="min-w-0 flex-1">
                  <DrawerTitle className="truncate">{track.title}</DrawerTitle>
                  <DrawerDescription className="truncate">{track.artist}</DrawerDescription>
                </div>
                <DrawerClose render={<Button variant="ghost" size="icon-sm" aria-label="Close player" />}>
                  <X />
                </DrawerClose>
              </div>
              <Progress value={(elapsed / track.length) * 100} className="gap-1.5">
                <ProgressLabel className="sr-only">Song position</ProgressLabel>
              </Progress>
              <div className="flex justify-between text-xs text-muted-foreground tabular-nums">
                <span>{time(elapsed)}</span>
                <span>-{time(track.length - elapsed)}</span>
              </div>
              <div className="flex items-center justify-center gap-2">
                <Button variant="ghost" size="icon" aria-label="Previous song" disabled={index === 0} onClick={() => index !== null && play(index - 1)}>
                  <SkipBack />
                </Button>
                <Button size="icon-lg" className="rounded-full" aria-label={playing ? "Pause" : "Play"} onClick={() => setPlaying((p) => !p)}>
                  {playing ? <Pause /> : <Play />}
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Next song"
                  disabled={index === TRACKS.length - 1}
                  onClick={() => index !== null && play(index + 1)}
                >
                  <SkipForward />
                </Button>
              </div>
            </div>
          ) : null}
        </DrawerContent>
      </Drawer>
    </div>
  )
}
