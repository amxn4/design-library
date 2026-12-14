// Story Player — GooseUI (https://github.com/goosen-x/gooseui). MIT License, Copyright (c) 2024 GooseUI.
"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

export type StoryPlayerHandle = {
  /** Next slide; on the last slide it loops or calls `onEnd` */
  next: () => void
  /** Previous slide; on the first slide it restarts the slide */
  prev: () => void
  /** Jumps to a slide (clamped to the valid range) */
  goTo: (index: number) => void
  /** Starts or resumes the timer (works under reduced motion too) */
  play: () => void
  /** Pauses the timer and the current video */
  pause: () => void
}

export type StoryPlayerSlideInfo = {
  video: boolean
  /** Milliseconds, or null for a video that takes its length from metadata */
  duration: number | null
}

type StoryPlayerControllerProps = {
  handleRef?: React.Ref<StoryPlayerHandle>
  slides: StoryPlayerSlideInfo[]
  defaultDuration: number
  autoplay: boolean
  loop: boolean
  labels: { play: string; pause: string; slide: string }
  onChange?: (index: number) => void
  onEnd?: () => void
}

const FILL_ANIMATION = "gooseui-story-fill"
const HOLD_MS = 200
const METADATA_TIMEOUT_MS = 4000

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value))

const format = (template: string, current: number, total: number) =>
  template
    .replace("{current}", String(current))
    .replace("{total}", String(total))

/** Restarts the CSS animation of an element that is already running one */
function restartAnimation(el: HTMLElement | null) {
  if (!el) return
  el.style.animation = "none"
  void el.offsetWidth
  el.style.animation = ""
}

/**
 * Behaviour island of the server-rendered StoryPlayer. All state lives in
 * data attributes on the root and in a plain object, so React never
 * re-renders the player. The progress fill is a CSS animation; the island
 * only reacts to its `animationend` (filtered by name and target).
 */
export function StoryPlayerController({
  handleRef,
  slides,
  defaultDuration,
  autoplay,
  loop,
  labels,
  onChange,
  onEnd,
}: StoryPlayerControllerProps) {
  const anchor = React.useRef<HTMLSpanElement>(null)
  const controls = React.useRef<StoryPlayerHandle | null>(null)
  const options = React.useRef({
    slides,
    defaultDuration,
    autoplay,
    loop,
    labels,
    onChange,
    onEnd,
  })
  options.current = {
    slides,
    defaultDuration,
    autoplay,
    loop,
    labels,
    onChange,
    onEnd,
  }

  React.useImperativeHandle(
    handleRef,
    () => ({
      next: () => controls.current?.next(),
      prev: () => controls.current?.prev(),
      goTo: (index: number) => controls.current?.goTo(index),
      play: () => controls.current?.play(),
      pause: () => controls.current?.pause(),
    }),
    [],
  )

  const count = slides.length

  React.useEffect(() => {
    const root = anchor.current?.parentElement
    if (!root || count === 0) return

    const segments = Array.from(
      root.querySelectorAll<HTMLElement>('[data-slot="story-segment"]'),
    )
    const slideEls = Array.from(
      root.querySelectorAll<HTMLElement>('[data-slot="story-slide"]'),
    )
    const announcer = root.querySelector<HTMLElement>(
      '[data-slot="story-announcer"]',
    )
    const toggleButton = root.querySelector<HTMLElement>(
      '[data-story-action="toggle"]',
    )
    const videos = slideEls.map((el) => el.querySelector("video"))
    const images = slideEls.map((el) =>
      el.querySelector<HTMLElement>('[data-slot="story-image"]'),
    )
    if (segments.length !== count || slideEls.length !== count) return

    const abort = new AbortController()
    const { signal } = abort
    const timers = new Set<number>()
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)")

    const state = {
      index: clamp(Number(root.dataset.index) || 0, 0, count - 1),
      // Starts paused when autoplay is off, or on reduced motion (opt in with play)
      userPaused: !options.current.autoplay || reducedMotion.matches,
      manual: false,
      holding: false,
      buffering: false,
      ended: false,
      visible: typeof IntersectionObserver === "undefined",
      docHidden: document.hidden,
    }
    state.manual = state.userPaused

    const durations: (number | null)[] = options.current.slides.map(
      (slide) => slide.duration,
    )

    const resolveDuration = (i: number, ms: number) => {
      durations[i] = ms
      segments[i].style.setProperty("--story-duration", `${Math.round(ms)}ms`)
      slideEls[i].style.setProperty("--story-duration", `${Math.round(ms)}ms`)
      delete segments[i].dataset.pending
    }

    // Video length comes from metadata; until then the segment stays pending
    videos.forEach((video, i) => {
      if (!video || durations[i] !== null) return
      const fallback = () => {
        if (durations[i] === null) {
          resolveDuration(i, options.current.defaultDuration)
        }
      }
      const fromMetadata = () => {
        if (durations[i] !== null) return
        const seconds = video.duration
        resolveDuration(
          i,
          Number.isFinite(seconds) && seconds > 0
            ? seconds * 1000
            : options.current.defaultDuration,
        )
      }
      if (video.readyState >= 1) {
        fromMetadata()
      } else {
        video.addEventListener("loadedmetadata", fromMetadata, {
          once: true,
          signal,
        })
        video.addEventListener("error", fallback, { once: true, signal })
        timers.add(window.setTimeout(fallback, METADATA_TIMEOUT_MS))
      }
      video.addEventListener(
        "waiting",
        () => {
          if (videos[state.index] !== video) return
          state.buffering = true
          apply()
        },
        { signal },
      )
      const recovered = () => {
        if (!state.buffering) return
        state.buffering = false
        apply()
      }
      video.addEventListener("playing", recovered, { signal })
      video.addEventListener("canplay", recovered, { signal })
    })

    function apply() {
      const running =
        !state.userPaused &&
        !state.holding &&
        state.visible &&
        !state.docHidden &&
        !state.ended
      const pausedUi = state.userPaused || state.ended
      root?.setAttribute("data-running", String(running))
      root?.setAttribute("data-paused-ui", String(pausedUi))
      root?.toggleAttribute("data-holding", state.holding)
      root?.toggleAttribute("data-manual", state.manual)
      root?.toggleAttribute("data-buffering", state.buffering)
      toggleButton?.setAttribute(
        "aria-label",
        pausedUi ? options.current.labels.play : options.current.labels.pause,
      )
      videos.forEach((video, i) => {
        if (!video) return
        if (i === state.index && running) {
          video.play().catch(() => {})
        } else {
          video.pause()
        }
      })
    }

    function preloadNext(from: number) {
      const nextEl = slideEls[(from + 1) % count]
      const image = nextEl.querySelector("img")
      if (image && image.loading === "lazy") image.loading = "eager"
      const video = nextEl.querySelector("video")
      if (video && video.preload !== "auto") video.preload = "auto"
    }

    /** Syncs segments, slides and the active media with `state.index` */
    function render(announce: boolean) {
      segments.forEach((segment, j) => {
        segment.dataset.state =
          j < state.index ? "done" : j === state.index ? "active" : "upcoming"
      })
      slideEls.forEach((slide, j) => {
        slide.dataset.pos =
          j < state.index ? "before" : j === state.index ? "active" : "after"
        slide.inert = j !== state.index
      })
      if (root) root.dataset.index = String(state.index)
      // The fill and the Ken Burns drift always start from zero on activation
      restartAnimation(
        segments[state.index].querySelector<HTMLElement>(
          '[data-slot="story-fill"]',
        ),
      )
      restartAnimation(images[state.index])
      const video = videos[state.index]
      if (video) {
        try {
          video.currentTime = 0
        } catch {}
      }
      preloadNext(state.index)
      if (announce && announcer) {
        announcer.textContent = format(
          options.current.labels.slide,
          state.index + 1,
          count,
        )
      }
    }

    function setIndex(next: number, announce: boolean) {
      const previous = state.index
      state.index = next
      state.ended = false
      state.buffering = false
      render(announce)
      apply()
      if (next !== previous) options.current.onChange?.(next)
    }

    function finish() {
      state.ended = true
      segments.forEach((segment) => {
        segment.dataset.state = "done"
      })
      apply()
      options.current.onEnd?.()
    }

    function goNext(announce: boolean) {
      if (state.index < count - 1) setIndex(state.index + 1, announce)
      else if (options.current.loop) setIndex(0, announce)
      else finish()
    }

    function goPrev(announce: boolean) {
      // On the first slide this restarts it
      setIndex(Math.max(0, state.index - 1), announce)
    }

    function play() {
      const wasEnded = state.ended
      state.userPaused = false
      state.manual = false
      if (wasEnded) setIndex(0, true)
      else apply()
    }

    function pause() {
      state.userPaused = true
      apply()
    }

    controls.current = {
      next: () => goNext(true),
      prev: () => goPrev(true),
      goTo: (index) => setIndex(clamp(Math.round(index), 0, count - 1), true),
      play,
      pause,
    }

    // Autoplay advance: the fill of the active segment finished
    root.addEventListener(
      "animationend",
      (event) => {
        if (event.animationName !== FILL_ANIMATION) return
        const target = event.target as HTMLElement
        if (target.dataset.slot !== "story-fill") return
        const segment = target.closest<HTMLElement>(
          '[data-slot="story-segment"]',
        )
        if (!segment || Number(segment.dataset.index) !== state.index) return
        goNext(false)
      },
      { signal },
    )

    // Hold to pause: a press on a tap zone longer than HOLD_MS pauses until
    // release, and that release is not counted as a tap
    let holdTimer = 0
    let suppressClick = false
    const release = (event: Event) => {
      window.clearTimeout(holdTimer)
      window.removeEventListener("pointerup", release)
      window.removeEventListener("pointercancel", release)
      if (state.holding) {
        state.holding = false
        suppressClick = event.type === "pointerup"
        apply()
      }
    }
    root.addEventListener(
      "pointerdown",
      (event) => {
        suppressClick = false
        if (event.pointerType === "mouse" && event.button !== 0) return
        const zone = (event.target as Element).closest("[data-story-zone]")
        if (!zone) return
        window.clearTimeout(holdTimer)
        holdTimer = window.setTimeout(() => {
          state.holding = true
          apply()
        }, HOLD_MS)
        window.addEventListener("pointerup", release)
        window.addEventListener("pointercancel", release)
      },
      { signal },
    )
    // A long touch on a zone must not open the context menu or select text
    root.addEventListener(
      "contextmenu",
      (event) => {
        if ((event.target as Element).closest("[data-story-zone]")) {
          event.preventDefault()
        }
      },
      { signal },
    )

    root.addEventListener(
      "click",
      (event) => {
        const el = (event.target as Element).closest<HTMLElement>(
          "[data-story-action]",
        )
        if (!el) return
        if (suppressClick && el.hasAttribute("data-story-zone")) {
          suppressClick = false
          return
        }
        const action = el.dataset.storyAction
        if (action === "prev") goPrev(true)
        else if (action === "next") goNext(true)
        else if (action === "toggle") {
          if (state.userPaused || state.ended) play()
          else pause()
        }
      },
      { signal },
    )

    root.addEventListener(
      "keydown",
      (event) => {
        if (event.altKey || event.ctrlKey || event.metaKey) return
        if (event.key === "ArrowLeft") {
          event.preventDefault()
          goPrev(true)
        } else if (event.key === "ArrowRight") {
          event.preventDefault()
          goNext(true)
        } else if (event.key === " " && event.target === root) {
          event.preventDefault()
          if (state.userPaused || state.ended) play()
          else pause()
        }
      },
      { signal },
    )

    // Plays only while the player is on screen and the tab is visible
    let observer: IntersectionObserver | undefined
    if (typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[entries.length - 1]
          state.visible =
            entry.isIntersecting && entry.intersectionRatio >= 0.25
          apply()
        },
        { threshold: [0, 0.25, 0.5] },
      )
      observer.observe(root)
    }
    document.addEventListener(
      "visibilitychange",
      () => {
        state.docHidden = document.hidden
        apply()
      },
      { signal },
    )
    reducedMotion.addEventListener(
      "change",
      (event) => {
        if (event.matches) pause()
      },
      { signal },
    )

    render(false)
    apply()

    return () => {
      abort.abort()
      observer?.disconnect()
      window.clearTimeout(holdTimer)
      for (const timer of timers) window.clearTimeout(timer)
      window.removeEventListener("pointerup", release)
      window.removeEventListener("pointercancel", release)
      controls.current = null
      for (const video of videos) video?.pause()
    }
  }, [count])

  return <span ref={anchor} hidden />
}

export type StoryPlayerSlide = {
  /** Image or video URL */
  src: string
  /** Detected from the file extension when omitted */
  type?: "image" | "video"
  title?: string
  subtitle?: string
  /** Milliseconds. Defaults to the player `duration`, or the video length */
  duration?: number
  /** Alt text of an image, accessible name of a video. Falls back to the title */
  alt?: string
  /** Poster of a video slide */
  poster?: string
}

export type StoryPlayerTransition = "fade" | "slide" | "blur"

export type StoryPlayerLabels = {
  /** Used in the region name: "Story: author" */
  story: string
  /** aria-roledescription of the region */
  roleDescription: string
  previous: string
  next: string
  pause: string
  play: string
  /** Announced on manual navigation. `{current}` and `{total}` are replaced */
  slide: string
}

export type StoryPlayerProps = Omit<
  React.ComponentProps<"div">,
  "ref" | "children" | "onChange"
> & {
  slides: StoryPlayerSlide[]
  /** Name shown in the header */
  author: string
  /** Avatar URL. Initials of the author are shown without it */
  avatar?: string
  /** Small text next to the author, e.g. "2h" */
  meta?: string
  /** Default time per slide in milliseconds */
  duration?: number
  /** Plays while the player is on screen. Off under reduced motion until play() or the button */
  autoplay?: boolean
  /** Goes back to the first slide after the last one; otherwise `onEnd` fires */
  loop?: boolean
  transition?: StoryPlayerTransition
  /** Slow zoom and drift of photos */
  kenBurns?: boolean
  /** Texts; every key is optional and English by default */
  labels?: Partial<StoryPlayerLabels>
  /** Called with the new index when the slide changes */
  onChange?: (index: number) => void
  /** Called after the last slide when `loop` is off */
  onEnd?: () => void
  /** `next`, `prev`, `goTo`, `play`, `pause` */
  ref?: React.Ref<StoryPlayerHandle>
}

const DEFAULT_LABELS: StoryPlayerLabels = {
  story: "Story",
  roleDescription: "story",
  previous: "Previous slide",
  next: "Next slide",
  pause: "Pause story",
  play: "Play story",
  slide: "Slide {current} of {total}",
}

const VIDEO_EXTENSION = /\.(mp4|webm|mov|m4v|ogv)(?:[?#].*)?$/i

const isVideo = (slide: StoryPlayerSlide) =>
  slide.type ? slide.type === "video" : VIDEO_EXTENSION.test(slide.src)

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("")

const fill = (template: string, current: number, total: number) =>
  template
    .replace("{current}", String(current))
    .replace("{total}", String(total))

// Progress and Ken Burns are CSS animations driven by --story-duration; the
// client island only toggles data attributes and listens for animationend.
const STYLES = `
[data-slot="story-player"] {
  -webkit-touch-callout: none;
}
[data-slot="story-slide"] {
  opacity: 0;
  visibility: hidden;
  transition: opacity 450ms ease, transform 450ms cubic-bezier(0.4, 0, 0.2, 1), filter 450ms ease, visibility 0s linear 450ms;
}
[data-slot="story-slide"][data-pos="active"] {
  opacity: 1;
  visibility: visible;
  transition-delay: 0s;
}
[data-transition="slide"] [data-slot="story-slide"] {
  opacity: 1;
}
[data-transition="slide"] [data-slot="story-slide"][data-pos="before"] {
  transform: translateX(-100%);
}
[data-transition="slide"] [data-slot="story-slide"][data-pos="after"] {
  transform: translateX(100%);
}
[data-transition="blur"] [data-slot="story-slide"]:not([data-pos="active"]) {
  filter: blur(18px);
  transform: scale(1.06);
}
[data-slot="story-fill"] {
  transform: scaleX(0);
  transform-origin: left center;
}
[data-slot="story-segment"][data-state="done"] [data-slot="story-fill"] {
  transform: scaleX(1);
}
[data-slot="story-segment"][data-state="active"] [data-slot="story-fill"] {
  animation: gooseui-story-fill var(--story-duration, 5000ms) linear forwards paused;
}
[data-slot="story-player"][data-running="true"]:not([data-buffering]) [data-slot="story-segment"][data-state="active"]:not([data-pending]) [data-slot="story-fill"] {
  animation-play-state: running;
}
[data-slot="story-player"][data-manual] [data-slot="story-segment"][data-state="active"] [data-slot="story-fill"] {
  animation: none;
  transform: scaleX(1);
}
[data-slot="story-player"][data-ken-burns] [data-slot="story-image"] {
  animation: gooseui-story-drift-a var(--story-duration, 5000ms) linear both paused;
}
[data-slot="story-player"][data-ken-burns] [data-slot="story-slide"][data-kb="1"] [data-slot="story-image"] {
  animation-name: gooseui-story-drift-b;
}
[data-slot="story-player"][data-running="true"]:not([data-buffering]) [data-slot="story-slide"][data-pos="active"] [data-slot="story-image"] {
  animation-play-state: running;
}
[data-slot="story-player"][data-paused-ui="true"] [data-icon="pause"],
[data-slot="story-player"]:not([data-paused-ui="true"]) [data-icon="play"] {
  display: none;
}
@keyframes gooseui-story-fill {
  from { transform: scaleX(0); }
  to { transform: scaleX(1); }
}
@keyframes gooseui-story-drift-a {
  from { transform: scale(1) translate3d(0, 0, 0); }
  to { transform: scale(1.12) translate3d(-2%, -1.5%, 0); }
}
@keyframes gooseui-story-drift-b {
  from { transform: scale(1.12) translate3d(2%, 1%, 0); }
  to { transform: scale(1) translate3d(0, 0, 0); }
}
@media (prefers-reduced-motion: reduce) {
  [data-slot="story-slide"] {
    transition: none !important;
    transform: none !important;
    filter: none !important;
  }
  [data-slot="story-image"] {
    animation: none !important;
  }
}
`

const zoneClass =
  "absolute inset-y-0 z-10 cursor-pointer touch-manipulation select-none outline-none [-webkit-tap-highlight-color:transparent] focus-visible:ring-[3px] focus-visible:ring-inset focus-visible:ring-ring/70"

/**
 * Stories-style player: a 9:16 card with segmented progress, tap zones and
 * hold to pause. Markup is rendered on the server; the segment fill and the
 * photo drift are CSS animations, and a small client island handles
 * navigation, pausing, visibility and video.
 */
export function StoryPlayer({
  slides,
  author,
  avatar,
  meta,
  duration = 5000,
  autoplay = true,
  loop = true,
  transition = "fade",
  kenBurns = true,
  labels,
  onChange,
  onEnd,
  ref,
  className,
  ...props
}: StoryPlayerProps) {
  const text = { ...DEFAULT_LABELS, ...labels }
  const total = slides.length
  const info = slides.map((slide) => {
    const video = isVideo(slide)
    return {
      video,
      duration: slide.duration ?? (video ? null : duration),
    }
  })

  return (
    <div
      data-slot="story-player"
      role="group"
      aria-roledescription={text.roleDescription}
      aria-label={`${text.story}: ${author}`}
      tabIndex={0}
      data-index={0}
      data-running="false"
      data-paused-ui={autoplay ? "false" : "true"}
      data-manual={autoplay ? undefined : ""}
      data-transition={transition}
      data-ken-burns={kenBurns ? "" : undefined}
      className={cn(
        "relative isolate aspect-9/16 w-full max-w-[340px] overflow-hidden rounded-xl bg-muted text-white outline-none select-none focus-visible:ring-[3px] focus-visible:ring-ring/60",
        className,
      )}
      {...props}
    >
      <style href="gooseui-story-player" precedence="default">
        {STYLES}
      </style>

      {slides.map((slide, i) => {
        const video = info[i].video
        const label = slide.alt ?? slide.title ?? ""
        return (
          <div
            key={`${slide.src}-${i}`}
            data-slot="story-slide"
            data-pos={i === 0 ? "active" : "after"}
            data-kb={i % 2}
            role="group"
            aria-label={fill(text.slide, i + 1, total)}
            inert={i !== 0}
            style={
              {
                "--story-duration": `${info[i].duration ?? duration}ms`,
              } as React.CSSProperties
            }
            className="absolute inset-0 overflow-hidden"
          >
            {video ? (
              <video
                src={slide.src}
                poster={slide.poster}
                aria-label={label || undefined}
                muted
                loop
                playsInline
                preload={i === 0 ? "auto" : "metadata"}
                className="absolute inset-0 size-full object-cover"
              />
            ) : (
              <img
                data-slot="story-image"
                src={slide.src}
                alt={label}
                loading={i === 0 ? "eager" : "lazy"}
                decoding="async"
                draggable={false}
                className="absolute inset-0 size-full object-cover will-change-transform"
              />
            )}
            {slide.title || slide.subtitle ? (
              <div className="absolute inset-x-0 bottom-0 flex flex-col gap-1 px-4 pt-16 pb-5 [text-shadow:0_1px_6px_rgb(0_0_0/0.55)]">
                {slide.title ? (
                  <p className="text-xl leading-tight font-semibold text-balance">
                    {slide.title}
                  </p>
                ) : null}
                {slide.subtitle ? (
                  <p className="text-sm leading-snug text-white/90 text-pretty">
                    {slide.subtitle}
                  </p>
                ) : null}
              </div>
            ) : null}
          </div>
        )
      })}

      {/* Readability scrims over any photo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-[5] h-28 bg-linear-to-b from-black/55 to-transparent"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[5] h-40 bg-linear-to-t from-black/60 to-transparent"
      />

      <button
        type="button"
        data-story-action="prev"
        data-story-zone=""
        aria-label={text.previous}
        className={cn(zoneClass, "left-0 w-1/3")}
      />
      <button
        type="button"
        data-story-action="next"
        data-story-zone=""
        aria-label={text.next}
        className={cn(zoneClass, "right-0 w-2/3")}
      />

      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex flex-col gap-2.5 p-3 [text-shadow:0_1px_4px_rgb(0_0_0/0.5)]">
        <ol aria-hidden="true" className="flex gap-1">
          {slides.map((slide, i) => (
            <li
              key={`${slide.src}-${i}`}
              data-slot="story-segment"
              data-index={i}
              data-state={i === 0 ? "active" : "upcoming"}
              data-pending={
                info[i].video && info[i].duration === null ? "" : undefined
              }
              style={
                info[i].duration === null
                  ? undefined
                  : ({
                      "--story-duration": `${info[i].duration}ms`,
                    } as React.CSSProperties)
              }
              className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/35"
            >
              <div
                data-slot="story-fill"
                className="size-full rounded-full bg-white"
              />
            </li>
          ))}
        </ol>
        <div className="flex items-center gap-2">
          {avatar ? (
            <img
              src={avatar}
              alt=""
              loading="eager"
              decoding="async"
              className="size-8 shrink-0 rounded-full object-cover ring-1 ring-white/60"
            />
          ) : (
            <span
              aria-hidden="true"
              className="flex size-8 shrink-0 items-center justify-center rounded-full bg-white/20 text-xs font-semibold ring-1 ring-white/60"
            >
              {initials(author)}
            </span>
          )}
          <span className="truncate text-sm font-semibold">{author}</span>
          {meta ? (
            <span className="shrink-0 text-xs text-white/75">{meta}</span>
          ) : null}
          <button
            type="button"
            data-story-action="toggle"
            aria-label={autoplay ? text.pause : text.play}
            className="pointer-events-auto ml-auto flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full outline-none transition-colors hover:bg-white/20 focus-visible:ring-[3px] focus-visible:ring-white/70"
          >
            <svg
              data-icon="pause"
              viewBox="0 0 24 24"
              aria-hidden="true"
              className="size-4 fill-current"
            >
              <rect x="6" y="5" width="4" height="14" rx="1" />
              <rect x="14" y="5" width="4" height="14" rx="1" />
            </svg>
            <svg
              data-icon="play"
              viewBox="0 0 24 24"
              aria-hidden="true"
              className="size-4 fill-current"
            >
              <path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" />
            </svg>
          </button>
        </div>
      </div>

      <div data-slot="story-announcer" aria-live="polite" className="sr-only" />

      <StoryPlayerController
        handleRef={ref}
        slides={info}
        defaultDuration={duration}
        autoplay={autoplay}
        loop={loop}
        labels={{ play: text.play, pause: text.pause, slide: text.slide }}
        onChange={onChange}
        onEnd={onEnd}
      />
    </div>
  )
}

export default StoryPlayer
