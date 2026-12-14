"use client"
// Inline player with a full control bar: play, time, captions, mute and fullscreen over a bottom gradient, with the
// scrubber under them. Keys: Space or K play, ← → seek 5 s, M mute, C captions, F fullscreen. It draws with only its
// poster; press play without a `src` and it says "Video not loaded". Captions are cues you pass in, drawn by the player.
import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent } from "react"
import { Captions, Maximize, Minimize, Pause, Play, Volume2, VolumeX } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

export type VideoPlayerControlsBarProps = {
  /** The video file or stream URL. Empty by default: no video ships, the player shows its poster. */
  src?: string
  /** Poster image, shown until the video plays. */
  poster: string
  /** Name of the video: the player's accessible name and the title over the poster. */
  title: string
  /** Length in seconds, used until the file reports its own. */
  duration: number
  /** Caption cues in seconds, drawn over the picture while Captions is on. */
  captions: { start: number; end: number; text: string }[]
  /** Starts with captions on. */
  defaultCaptionsOn?: boolean
  /** Labels of the controls and the not-loaded message. */
  labels: { play: string; pause: string; mute: string; unmute: string; captions: string; fullscreen: string; exitFullscreen: string; seek: string; notLoaded: string }
  className?: string
}

export const videoPlayerControlsBarDefaults: VideoPlayerControlsBarProps = {
  src: "",
  poster: "https://www.themes.dev/r/ui/media/components/video-player/video-player-controls-bar/studio.webp",
  title: "A tour of the booking dashboard",
  duration: 222,
  captions: [
    { start: 0, end: 6, text: "Start with the week view: every booking sits in its own slot." },
    { start: 6, end: 14, text: "Drag a booking to move it, and your client is told straight away." },
    { start: 14, end: 24, text: "Filters keep the list short when the studio gets busy." },
  ],
  defaultCaptionsOn: false,
  labels: {
    play: "Play",
    pause: "Pause",
    mute: "Mute",
    unmute: "Unmute",
    captions: "Captions",
    fullscreen: "Fullscreen",
    exitFullscreen: "Exit fullscreen",
    seek: "Seek",
    notLoaded: "Video not loaded",
  },
}

function clock(s: number) {
  const t = Math.max(0, Math.floor(s))
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`
}

const iconButton = "text-white hover:bg-white/15 hover:text-white aria-pressed:bg-white/20"

/** Video player with a control bar, scrubber, captions and fullscreen, drawn from its poster alone. */
export function VideoPlayerControlsBar(props: Partial<VideoPlayerControlsBarProps>) {
  const c = { ...videoPlayerControlsBarDefaults, ...props, labels: { ...videoPlayerControlsBarDefaults.labels, ...props.labels } }
  const box = useRef<HTMLDivElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const idleTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const [playing, setPlaying] = useState(false)
  const [time, setTime] = useState(0)
  const [length, setLength] = useState(c.duration)
  const [muted, setMuted] = useState(false)
  const [cc, setCc] = useState(Boolean(c.defaultCaptionsOn))
  const [full, setFull] = useState(false)
  const [failed, setFailed] = useState(false)
  const [idle, setIdle] = useState(false)
  const id = useId().replace(/[^\w-]/g, "")

  useEffect(() => {
    const onChange = () => setFull(document.fullscreenElement === box.current)
    document.addEventListener("fullscreenchange", onChange)
    return () => {
      document.removeEventListener("fullscreenchange", onChange)
      clearTimeout(idleTimer.current)
    }
  }, [])

  function wake() {
    setIdle(false)
    clearTimeout(idleTimer.current)
    if (playing) idleTimer.current = setTimeout(() => setIdle(true), 2800)
  }

  function toggle() {
    const v = video.current
    if (!c.src || !v) return setFailed(true)
    if (v.paused) v.play().catch(() => setFailed(true))
    else v.pause()
  }
  function seek(to: number) {
    const t = Math.min(Math.max(to, 0), length)
    setTime(t)
    if (video.current && c.src) video.current.currentTime = t
  }
  function mute() {
    setMuted((m) => !m)
  }
  function fullscreen() {
    if (document.fullscreenElement) void document.exitFullscreen()
    else void box.current?.requestFullscreen?.()
  }

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    wake()
    const onControl = e.target !== box.current
    const k = e.key.toLowerCase()
    if (k === "k" || (e.key === " " && !onControl)) toggle()
    else if (k === "m") mute()
    else if (k === "c") setCc((v) => !v)
    else if (k === "f") fullscreen()
    else if ((e.key === "ArrowLeft" || e.key === "ArrowRight") && !(e.target instanceof HTMLInputElement)) seek(time + (e.key === "ArrowRight" ? 5 : -5))
    else return
    if (!(e.key === " " && onControl)) e.preventDefault()
  }

  const cue = cc ? c.captions.find((q) => time >= q.start && time < q.end) : undefined
  const pct = length ? (time / length) * 100 : 0
  const hidden = playing && idle
  const l = c.labels

  return (
    <div
      ref={box}
      role="group"
      aria-label={c.title}
      tabIndex={0}
      onKeyDown={onKeyDown}
      onPointerMove={wake}
      className={cn(
        "group/player relative aspect-video w-full overflow-hidden rounded-xl bg-muted text-white outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
        full && "rounded-none",
        hidden && "cursor-none",
        c.className,
      )}
    >
      <video
        ref={video}
        src={c.src || undefined}
        poster={c.poster}
        muted={muted}
        playsInline
        preload="metadata"
        onClick={toggle}
        onPlay={() => { setPlaying(true); setFailed(false) }}
        onPause={() => { setPlaying(false); setIdle(false) }}
        onEnded={() => setPlaying(false)}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setLength(e.currentTarget.duration || c.duration)}
        onError={() => c.src && setFailed(true)}
        className="size-full object-cover"
      />

      {!playing && (
        <p className="pointer-events-none absolute top-0 inset-x-0 bg-linear-to-b from-black/55 to-transparent px-4 pt-3 pb-8 text-sm font-medium">{c.title}</p>
      )}
      {failed && (
        <p role="status" className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-black/70 px-4 py-2 text-sm">
          {l.notLoaded}
        </p>
      )}
      {cue && (
        <p className={cn("pointer-events-none absolute inset-x-0 flex justify-center px-6 transition-[bottom] motion-reduce:transition-none", hidden ? "bottom-6" : "bottom-24")}>
          <span className="max-w-[40ch] rounded-md bg-black/75 px-2.5 py-1 text-center text-sm">{cue.text}</span>
        </p>
      )}

      <div
        className={cn(
          "absolute inset-x-0 bottom-0 bg-linear-to-t from-black/80 via-black/40 to-transparent px-3 pt-10 pb-3 transition-opacity duration-200 motion-reduce:transition-none",
          hidden ? "opacity-0 group-focus-within/player:opacity-100" : "opacity-100",
        )}
      >
        <div className="flex items-center gap-1">
          <Button type="button" variant="ghost" size="icon-lg" className={iconButton} onClick={toggle} aria-label={playing ? l.pause : l.play}>
            {playing ? <Pause className="size-4 fill-current" /> : <Play className="size-4 fill-current" />}
          </Button>
          <span className="px-2 text-sm tabular-nums">{clock(time)} / {clock(length)}</span>
          <span className="flex-1" />
          <Button type="button" variant="ghost" size="icon-lg" className={iconButton} aria-pressed={cc} onClick={() => setCc((v) => !v)} aria-label={l.captions}>
            <Captions className="size-4" />
          </Button>
          <Button type="button" variant="ghost" size="icon-lg" className={iconButton} aria-pressed={muted} onClick={mute} aria-label={muted ? l.unmute : l.mute}>
            {muted ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}
          </Button>
          <Button type="button" variant="ghost" size="icon-lg" className={iconButton} onClick={fullscreen} aria-label={full ? l.exitFullscreen : l.fullscreen}>
            {full ? <Minimize className="size-4" /> : <Maximize className="size-4" />}
          </Button>
        </div>
        <div className="px-1 pt-1">
          <label htmlFor={`${id}-seek`} className="sr-only">{l.seek}</label>
          <input
            id={`${id}-seek`}
            type="range"
            min={0}
            max={length}
            step={0.1}
            value={time}
            onChange={(e) => seek(Number(e.target.value))}
            aria-valuetext={`${clock(time)} of ${clock(length)}`}
            style={{ "--p": `${pct}%` } as CSSProperties}
            className="block h-4 w-full cursor-pointer appearance-none rounded-full bg-transparent text-white outline-none focus-visible:ring-3 focus-visible:ring-ring/50 [&::-moz-range-thumb]:size-3 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-0 [&::-moz-range-thumb]:bg-current [&::-moz-range-track]:h-1 [&::-moz-range-track]:rounded-full [&::-moz-range-track]:bg-[linear-gradient(to_right,currentColor_var(--p),color-mix(in_oklab,currentColor_30%,transparent)_var(--p))] [&::-webkit-slider-runnable-track]:h-1 [&::-webkit-slider-runnable-track]:rounded-full [&::-webkit-slider-runnable-track]:bg-[linear-gradient(to_right,currentColor_var(--p),color-mix(in_oklab,currentColor_30%,transparent)_var(--p))] [&::-webkit-slider-thumb]:-mt-1 [&::-webkit-slider-thumb]:size-3 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-current"
          />
        </div>
      </div>
    </div>
  )
}
