"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type CSSProperties, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"
import { Popover as PopoverPrimitive } from "@base-ui/react/popover"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-alpha-500:oklch(0 0 0 / 0.14);--chatcn-alpha-600:oklch(0 0 0 / 0.2);--chatcn-bg:var(--background, oklch(1 0 0));--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-standard:ease;--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-fill-active:var(--chatcn-gray-300);--chatcn-fill-hover:var(--accent, var(--chatcn-gray-200));--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-300:oklch(0.930 0 0);--chatcn-gray-600:oklch(0.800 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-press-scale:0.97;--chatcn-press-scale-icon:0.94;--chatcn-radius-lg:12px;--chatcn-radius-md:8px;--chatcn-radius-xs:4px;--chatcn-red:var(--destructive, oklch(0.560 0.200 27));--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-md:0 0 0 1px oklch(0 0 0 / 0.06), 0 2px 4px -1px oklch(0 0 0 / 0.06), 0 8px 16px -4px oklch(0 0 0 / 0.08);--chatcn-surface:var(--card, oklch(1 0 0))}.dark{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-alpha-500:oklch(1 0 0 / 0.16);--chatcn-alpha-600:oklch(1 0 0 / 0.24);--chatcn-bg:var(--background, oklch(0.145 0 0));--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-fill-active:var(--chatcn-gray-300);--chatcn-fill-hover:var(--accent, var(--chatcn-gray-200));--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-300:oklch(0.255 0 0);--chatcn-gray-600:oklch(0.410 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-red:var(--destructive, oklch(0.700 0.175 22));--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-md:0 0 0 1px oklch(1 0 0 / 0.09), inset 0 1px 0 oklch(1 0 0 / 0.04), 0 8px 16px -4px oklch(0 0 0 / 0.5);--chatcn-surface:var(--card, oklch(0.205 0 0))}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}.chatcn-spin{animation: chatcn-spin 0.8s linear infinite;}.chatcn-scroll{scrollbar-width: thin; scrollbar-color: var(--chatcn-scrollbar) transparent;}.chatcn-scroll:hover{scrollbar-color: var(--chatcn-scrollbar-hover) transparent;}.chatcn-scroll::-webkit-scrollbar{width: 10px; height: 10px;}.chatcn-scroll::-webkit-scrollbar-track, .chatcn-scroll::-webkit-scrollbar-corner{background: transparent;}.chatcn-scroll::-webkit-scrollbar-thumb{background-color: var(--chatcn-scrollbar); background-clip: content-box; border: 3px solid transparent; border-radius: 9999px;}.chatcn-scroll::-webkit-scrollbar-thumb:hover{background-color: var(--chatcn-scrollbar-hover);}@keyframes chatcn-spin { to { transform: rotate(360deg); } }@keyframes chatcn-swap { from { opacity: 0; scale: 0.8; filter: blur(2px); } to { opacity: 1; scale: 1; filter: blur(0); } }@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-voice-picker")) {
  const style = document.createElement("style")
  style.id = "chatcn-voice-picker"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

/* -------------------------------------------------------------------------------------------------
 * Types
 * -----------------------------------------------------------------------------------------------*/

export interface VoiceOption {
  id: string
  name: string
  /** One short line, for example "Warm, measured". */
  description?: string
  /** Small descriptors after the name, for example an accent or "New". Two at most read best. */
  tags?: string[]
  /** A short sample. Played by the picker itself when you pass no `onPreview`. */
  previewUrl?: string
  disabled?: boolean
  /** Shown instead of the description when disabled, for example "Available on Pro". */
  disabledReason?: string
}

export type VoicePreviewState = "loading" | "playing"

export interface VoicePickerProps {
  voices: VoiceOption[]
  value?: string
  defaultValue?: string
  onValueChange?: (id: string) => void
  /** `inline` is a list for settings and onboarding; `popover` a compact trigger. Default inline. */
  variant?: "inline" | "popover"
  /** Voice whose sample is loading or playing. Controlled preview; omit to let the picker play. */
  previewing?: string
  previewState?: VoicePreviewState
  /** Progress of the playing sample, 0 to 1. Drives the ring on the stop button. */
  previewProgress?: number
  onPreview?: (id: string) => void
  onStopPreview?: () => void
  /** A preview that failed, with an optional message. Say how to fix it. */
  previewError?: { id: string; message?: string }
  /** Voices are still loading. */
  loading?: boolean
  disabled?: boolean
  /** Accessible name of the group. Default "Voice". */
  label?: string
  /** Shown when `voices` is empty. */
  emptyMessage?: React.ReactNode
  className?: string
  /** Popover open state, controlled or uncontrolled. */
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** Popover placement. */
  side?: "top" | "bottom"
  align?: "start" | "center" | "end"
}

/* -------------------------------------------------------------------------------------------------
 * Internal playback for `previewUrl`
 * -----------------------------------------------------------------------------------------------*/

function useInternalPreview(enabled: boolean) {
  const [id, setId] = React.useState<string>()
  const [state, setState] = React.useState<VoicePreviewState>()
  const [progress, setProgress] = React.useState(0)
  const [error, setError] = React.useState<{ id: string; message?: string }>()
  const audio = React.useRef<HTMLAudioElement | null>(null)

  const stop = React.useCallback(() => {
    const a = audio.current
    if (a) {
      a.pause()
      a.removeAttribute("src")
      a.load()
    }
    audio.current = null
    setId(undefined)
    setState(undefined)
    setProgress(0)
  }, [])

  const play = React.useCallback(
    (voice: VoiceOption) => {
      if (!enabled || !voice.previewUrl) return
      stop()
      const a = new Audio(voice.previewUrl)
      audio.current = a
      setError(undefined)
      setId(voice.id)
      setState("loading")
      a.addEventListener("playing", () => setState("playing"))
      a.addEventListener("timeupdate", () => {
        if (a.duration > 0) setProgress(a.currentTime / a.duration)
      })
      a.addEventListener("ended", () => {
        if (audio.current === a) stop()
      })
      a.addEventListener("error", () => {
        if (audio.current !== a) return
        stop()
        setError({ id: voice.id })
      })
      a.play().catch(() => {
        if (audio.current !== a) return
        stop()
        setError({ id: voice.id })
      })
    },
    [enabled, stop],
  )

  React.useEffect(() => stop, [stop])
  return { id, state, progress, error, play, stop }
}

/** The kit's one spinner. 0.8 s per turn, slowed to 1.2 s under reduced motion. */
function Spinner({ className, label }: { className?: string; label?: string }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      data-slot="spinner"
      className={cn("chatcn-spin size-3.5 shrink-0", className)}
    >
      <circle cx="8" cy="8" r="6.25" stroke="currentColor" strokeOpacity="0.2" strokeWidth="1.5" />
      <path
        d="M8 1.75A6.25 6.25 0 0 1 14.25 8"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  )
}

/** When an icon draws itself. */
type IconDraw = "hover" | "parent" | "mount"

interface IconProps extends SVGAttributes<SVGSVGElement> {
  /** Width and height. Number means px. Default 24. */
  size?: number | string
  /** Stroke width in viewBox units (24 grid). Default 1.5. */
  strokeWidth?: number | string
  /** Keep the rendered stroke at `strokeWidth` px at any size. */
  absoluteStrokeWidth?: boolean
  /** Stroke color. Default currentColor. */
  color?: string
  /** Accessible name. Renders <title> and sets role="img"; without it the icon is aria-hidden. */
  title?: string
  /**
   * Draw the icon stroke by stroke (needs `chatcn-icons/draw.css` imported once, or the chatcn
   * theme, which carries the same rules). `"hover"`: when the icon is hovered or focused.
   * `"parent"` (or `true`): when the nearest `button`, `a`, `[role=button]` or
   * `[data-icon-trigger]` is. `"mount"`: once, when it appears. Reduced motion keeps the icon
   * still. Without the prop nothing is added.
   */
  draw?: boolean | IconDraw
}

type Icon = ForwardRefExoticComponent<IconProps & RefAttributes<SVGSVGElement>>

/** Shape elements an icon may contain. */
type IconElement = "path" | "circle" | "rect" | "ellipse" | "line" | "polyline" | "polygon"

/** An icon's drawing: a flat list of [element, attributes] pairs, lucide compatible. */
type IconNode = ReadonlyArray<readonly [IconElement, Readonly<Record<string, string>>]>

const toPascal = (name: string): string =>
  name
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("")

/**
 * Builds a React icon component from an icon node.
 * `name` is the kebab-case icon name, used for the class `chatcn-icon-<name>` and displayName.
 */
function createIcon(name: string, iconNode: IconNode): Icon {
  // biome-ignore lint/correctness/noComponentHookFactories: runs once per icon at module load
  const Component = forwardRef<SVGSVGElement, IconProps>(function ChatcnIcon(
    {
      size = 24,
      strokeWidth = 1.5,
      absoluteStrokeWidth = false,
      color = "currentColor",
      title,
      draw,
      className,
      children,
      ...rest
    },
    ref,
  ) {
    const stroke = absoluteStrokeWidth
      ? (Number(strokeWidth) * 24) / Number.parseFloat(String(size))
      : strokeWidth
    const labelled = Boolean(title || rest["aria-label"] || rest["aria-labelledby"])
    const drawMode = draw === true ? "parent" : draw || undefined
    return createElement(
      "svg",
      {
        ref,
        xmlns: "http://www.w3.org/2000/svg",
        width: size,
        height: size,
        viewBox: "0 0 24 24",
        fill: "none",
        stroke: color,
        strokeWidth: stroke,
        strokeLinecap: "round",
        strokeLinejoin: "round",
        "data-slot": "icon",
        className: className
          ? `chatcn-icon chatcn-icon-${name} ${className}`
          : `chatcn-icon chatcn-icon-${name}`,
        ...(labelled ? { role: "img" } : { "aria-hidden": true }),
        ...(drawMode ? { "data-draw": drawMode } : null),
        ...rest,
      },
      title ? createElement("title", null, title) : null,
      ...iconNode.map(([tag, attrs], i) =>
        createElement(
          tag,
          drawMode
            ? // Path order is draw order: each path's index staggers it (draw.css caps it at 3).
              { key: i, ...attrs, pathLength: 1, style: { "--ci-i": i } as CSSProperties }
            : { key: i, ...attrs },
        ),
      ),
      children,
    )
  })
  Component.displayName = `${toPascal(name)}Icon`
  return Component
}

const iconNode: IconNode = [
  ["path", {"d":"M2.75 10.5v3"}],
  ["path", {"d":"M6.45 7v10"}],
  ["path", {"d":"M10.15 3.5v17"}],
  ["path", {"d":"M13.85 8.5v7"}],
  ["path", {"d":"M17.55 5.5v13"}],
  ["path", {"d":"M21.25 10.5v3"}],
]

const AudioLinesIcon: Icon = /* @__PURE__ */ createIcon("audio-lines", iconNode)

const iconNode2: IconNode = [
  ["path", {"d":"M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0"}],
  ["path", {"d":"M12 7.75v5"}],
  ["path", {"d":"M12 16.25h.01"}],
]

const CircleAlertIcon: Icon = /* @__PURE__ */ createIcon("circle-alert", iconNode2)

const iconNode3: IconNode = [
  ["path", {"d":"M7 10.5h10a3 3 0 0 1 3 3V18a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-4.5a3 3 0 0 1 3-3"}],
  ["path", {"d":"M8 7.5V7a4 4 0 0 1 4-4 4 4 0 0 1 4 4v.5"}],
]

const LockIcon: Icon = /* @__PURE__ */ createIcon("lock", iconNode3)

const iconNode4: IconNode = [
  ["path", {"d":"m9.51 5.75 7.4 4.31a2.25 2.25 0 0 1 0 3.88l-7.4 4.31a2 2 0 0 1-3.01-1.73V7.48a2 2 0 0 1 3.01-1.73"}],
]

const PlayIcon: Icon = /* @__PURE__ */ createIcon("play", iconNode4)

/* -------------------------------------------------------------------------------------------------
 * Preview button
 * -----------------------------------------------------------------------------------------------*/

/**
 * Play becomes stop in the same footprint. While a sample plays, a hairline ring fills around it
 * with the sample's progress, so the length is visible without a scrubber.
 */
function PreviewButton({
  voice,
  state,
  progress,
  disabled,
  onPreview,
  onStop,
}: {
  voice: VoiceOption
  state?: VoicePreviewState
  progress: number
  disabled?: boolean
  onPreview: () => void
  onStop: () => void
}) {
  const active = state !== undefined
  const key = state ?? "idle"
  return (
    <button
      type="button"
      disabled={disabled}
      aria-label={active ? `Stop preview of ${voice.name}` : `Preview ${voice.name}`}
      data-slot="voice-picker-preview"
      data-preview-state={key}
      onClick={(event) => {
        event.stopPropagation()
        if (active) onStop()
        else onPreview()
      }}
      className={cn(
        "chatcn-focus text-(color:--chatcn-fg-muted) hover:bg-(color:--chatcn-fill-hover) hover:text-(color:--chatcn-fg) relative grid size-8 shrink-0 place-items-center rounded-full",
        "ease-(--chatcn-ease-standard) transition-[background-color,color,scale] duration-150 active:scale-(--chatcn-press-scale-icon) active:duration-100",
        "disabled:pointer-events-none disabled:opacity-50 pointer-coarse:size-11",
        active && "text-(color:--chatcn-fg)",
      )}
    >
      {state === "playing" ? (
        <svg
          aria-hidden="true"
          viewBox="0 0 32 32"
          className="absolute inset-0 size-full -rotate-90"
        >
          <circle
            cx="16"
            cy="16"
            r="15"
            fill="none"
            stroke="currentColor"
            strokeOpacity="0.15"
            strokeWidth="1.5"
          />
          <circle
            cx="16"
            cy="16"
            r="15"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            pathLength={100}
            strokeDasharray="100"
            strokeDashoffset={100 - Math.min(1, Math.max(0, progress)) * 100}
            className="transition-[stroke-dashoffset] duration-200 ease-linear motion-reduce:transition-none"
          />
        </svg>
      ) : null}
      <span
        key={key}
        className="grid place-items-center motion-safe:animate-[chatcn-swap_150ms_var(--chatcn-ease-out)]"
      >
        {state === "loading" ? (
          <Spinner className="size-4" />
        ) : state === "playing" ? (
          <span aria-hidden="true" className="size-2.5 rounded-[2px] bg-current" />
        ) : (
          <PlayIcon aria-hidden="true" className="size-4 translate-x-px rtl:-scale-x-100" />
        )}
      </span>
    </button>
  )
}

/* -------------------------------------------------------------------------------------------------
 * The list
 * -----------------------------------------------------------------------------------------------*/

function VoiceList({
  voices,
  value,
  onSelect,
  preview,
  disabled,
  label,
  dense,
  emptyMessage,
  loading,
  canPreview,
}: {
  voices: VoiceOption[]
  /** Every voice has a preview (controlled playback). Otherwise only voices with a `previewUrl`. */
  canPreview: boolean
  value?: string
  onSelect: (id: string, via: "pointer" | "keyboard") => void
  preview: {
    id?: string
    state?: VoicePreviewState
    progress: number
    error?: { id: string; message?: string }
    play: (voice: VoiceOption) => void
    stop: () => void
  }
  disabled?: boolean
  label: string
  dense?: boolean
  emptyMessage?: React.ReactNode
  loading?: boolean
}) {
  const refs = React.useRef(new Map<string, HTMLDivElement>())
  const uid = React.useId()
  const enabled = voices.filter((v) => !v.disabled)
  const focusId = enabled.some((v) => v.id === value) ? value : enabled[0]?.id

  if (loading) {
    return (
      <div
        role="status"
        className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-subtle) flex h-24 items-center justify-center gap-2"
      >
        <Spinner />
        Loading voices
      </div>
    )
  }

  if (voices.length === 0) {
    return (
      <div className="flex flex-col items-center gap-1 px-6 py-8 text-center">
        <AudioLinesIcon aria-hidden="true" className="text-(color:--chatcn-fg-subtle) mb-1 size-5" />
        <p className="text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg) font-medium">No voices available</p>
        <p className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) text-pretty">
          {emptyMessage ??
            "Voices load from your speech provider. Check its settings, then reload."}
        </p>
      </div>
    )
  }

  const move = (from: string, delta: number) => {
    const index = enabled.findIndex((v) => v.id === from)
    const next = enabled[(index + delta + enabled.length) % enabled.length]
    if (!next) return
    onSelect(next.id, "keyboard")
    refs.current.get(next.id)?.focus()
  }

  return (
    <div
      role="radiogroup"
      aria-label={label}
      aria-disabled={disabled || undefined}
      data-slot="voice-picker-list"
      className={cn("flex flex-col", dense ? "gap-0.5" : "gap-1")}
    >
      {voices.map((voice) => {
        const checked = voice.id === value
        const off = disabled || voice.disabled
        const isPreviewing = preview.id === voice.id
        const failed = preview.error?.id === voice.id
        const detail = voice.disabled
          ? (voice.disabledReason ?? voice.description)
          : voice.description
        const descId = `${uid}-${voice.id.replace(/[^a-zA-Z0-9_-]/g, "")}-desc`
        return (
          <div
            key={voice.id}
            data-slot="voice-picker-option"
            data-checked={checked ? "" : undefined}
            className={cn(
              "group/voice rounded-(--chatcn-radius-md) flex items-center gap-1 pe-1.5",
              "ease-(--chatcn-ease-standard) transition-colors duration-150",
              checked ? "bg-(color:--chatcn-fill)" : !off && "hover:bg-(color:--chatcn-fill-hover)",
            )}
          >
            {/* biome-ignore lint/a11y/useSemanticElements: styled radio with roving focus and a sibling preview button */}
            <div
              ref={(el) => {
                if (el) refs.current.set(voice.id, el)
                else refs.current.delete(voice.id)
              }}
              role="radio"
              aria-checked={checked}
              aria-disabled={off || undefined}
              aria-describedby={detail || failed ? descId : undefined}
              tabIndex={off ? -1 : voice.id === focusId ? 0 : -1}
              onClick={() => {
                if (!off) onSelect(voice.id, "pointer")
              }}
              onKeyDown={(event) => {
                if (off) return
                const rtl = getComputedStyle(event.currentTarget).direction === "rtl"
                if (event.key === "ArrowDown" || event.key === (rtl ? "ArrowLeft" : "ArrowRight")) {
                  event.preventDefault()
                  move(voice.id, 1)
                } else if (
                  event.key === "ArrowUp" ||
                  event.key === (rtl ? "ArrowRight" : "ArrowLeft")
                ) {
                  event.preventDefault()
                  move(voice.id, -1)
                } else if (event.key === " " || event.key === "Enter") {
                  event.preventDefault()
                  onSelect(voice.id, "keyboard")
                }
              }}
              className={cn(
                "chatcn-focus rounded-(--chatcn-radius-md) flex min-w-0 flex-1 cursor-default items-center gap-3 outline-none select-none",
                dense ? "py-1.5 ps-2" : "py-2.5 ps-3",
                "focus-visible:outline-offset-0 pointer-coarse:min-h-11",
                off && "opacity-55",
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  "grid size-4 shrink-0 place-items-center rounded-full",
                  "ease-(--chatcn-ease-out) transition-[background-color,box-shadow] duration-150",
                  checked
                    ? "bg-(color:--chatcn-accent)"
                    : "shadow-[inset_0_0_0_1px_var(--chatcn-border-strong)]",
                )}
              >
                <span
                  className={cn(
                    "bg-(color:--chatcn-bg) size-1.5 rounded-full",
                    "ease-(--chatcn-ease-out) transition-[opacity,scale] duration-150",
                    checked ? "scale-100 opacity-100" : "scale-50 opacity-0",
                  )}
                />
              </span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="flex min-w-0 items-center gap-1.5">
                  <span className="text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) truncate font-medium">
                    {voice.name}
                  </span>
                  {voice.tags?.map((tag) => (
                    <span
                      key={tag}
                      className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-muted) bg-(color:--chatcn-fill) rounded-(--chatcn-radius-xs) group-data-[checked]/voice:bg-(color:--chatcn-fill-active) shrink-0 px-1.5 leading-[18px]"
                    >
                      {tag}
                    </span>
                  ))}
                </span>
                {failed ? (
                  <span
                    id={descId}
                    className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-muted) flex min-w-0 items-center gap-1"
                  >
                    <CircleAlertIcon
                      aria-hidden="true"
                      className="text-(color:--chatcn-red) size-3 shrink-0"
                    />
                    <span className="truncate">
                      {preview.error?.message ?? "The sample did not load. Try again."}
                    </span>
                  </span>
                ) : detail ? (
                  <span
                    id={descId}
                    className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) flex min-w-0 items-center gap-1"
                  >
                    {voice.disabled ? (
                      <LockIcon aria-hidden="true" className="size-3 shrink-0" />
                    ) : null}
                    <span className="truncate">{detail}</span>
                  </span>
                ) : null}
              </span>
            </div>
            {canPreview || voice.previewUrl ? (
              <PreviewButton
                voice={voice}
                state={isPreviewing ? preview.state : undefined}
                progress={isPreviewing ? preview.progress : 0}
                disabled={off}
                onPreview={() => preview.play(voice)}
                onStop={preview.stop}
              />
            ) : null}
          </div>
        )
      })}
    </div>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Parts
 * -----------------------------------------------------------------------------------------------*/

/**
 * Root. Controlled with `open` and `onOpenChange`, or uncontrolled with `defaultOpen`.
 * Not modal by default: the page stays scrollable and clickable.
 */
function Popover(props: PopoverPrimitive.Root.Props) {
  return <PopoverPrimitive.Root {...props} />
}

/** The button that toggles the popover. Pass `render={<Button />}` to use your own element. */
function PopoverTrigger(props: PopoverPrimitive.Trigger.Props) {
  return <PopoverPrimitive.Trigger data-slot="popover-trigger" {...props} />
}

const iconNode5: IconNode = [
  ["path", {"d":"m6 9.25 4.23 4.23a2.5 2.5 0 0 0 3.54 0L18 9.25"}],
]

const ChevronDownIcon: Icon = /* @__PURE__ */ createIcon("chevron-down", iconNode5)

interface PopoverContentProps extends PopoverPrimitive.Popup.Props {
  /** Side of the trigger to open on. Flips when there is no room. Default `bottom`. */
  side?: PopoverPrimitive.Positioner.Props["side"]
  /** Alignment along that side. Default `center`. */
  align?: PopoverPrimitive.Positioner.Props["align"]
  /** Gap to the trigger in px. Default 6. */
  sideOffset?: PopoverPrimitive.Positioner.Props["sideOffset"]
  alignOffset?: PopoverPrimitive.Positioner.Props["alignOffset"]
  /** Element to position against instead of the trigger. */
  anchor?: PopoverPrimitive.Positioner.Props["anchor"]
  /** Portal container. Defaults to `document.body`. */
  container?: PopoverPrimitive.Portal.Props["container"]
}

/** Surface shared by popovers and menus: 12 px radius, surface fill, medium shadow. */
const popupSurface = cn(
  "bg-(color:--chatcn-surface) text-(color:--chatcn-fg) shadow-(--chatcn-shadow-md) rounded-(--chatcn-radius-lg) outline-none",
  "max-h-(--available-height) max-w-(--available-width)",
  // Shadows vanish in forced colors; keep an edge.
  "forced-colors:outline-1 forced-colors:outline-solid",
)

/* -------------------------------------------------------------------------------------------------
 * Motion
 *
 * Enter: opacity, scale from 0.96 and 4 px of travel away from the trigger, 180 ms ease-(--chatcn-ease-out),
 * growing out of the trigger through `--transform-origin`. Exit: 140 ms to scale 0.98, no travel.
 * Opened or dismissed with the keyboard, Base UI sets `data-instant` and nothing animates.
 * Reduced motion keeps the fade and drops scale and travel.
 * -----------------------------------------------------------------------------------------------*/

const popupMotion = cn(
  "ease-(--chatcn-ease-out) origin-(--transform-origin) transition-[opacity,scale,translate] duration-180",
  "data-[starting-style]:scale-96 data-[starting-style]:opacity-0",
  "data-[side=bottom]:data-[starting-style]:-translate-y-1 data-[side=top]:data-[starting-style]:translate-y-1",
  "data-[side=left]:data-[starting-style]:translate-x-1 data-[side=right]:data-[starting-style]:-translate-x-1",
  "data-[side=inline-end]:data-[starting-style]:-translate-x-1 data-[side=inline-start]:data-[starting-style]:translate-x-1",
  "data-[ending-style]:scale-98 data-[ending-style]:opacity-0 data-[ending-style]:duration-140",
  "data-[instant]:transition-none",
  "motion-reduce:translate-none! motion-reduce:scale-none!",
)

/**
 * The floating panel. Portalled and positioned for you. Padding defaults to 4 px, the right inset
 * for lists; pass `className="p-3"` for text content.
 */
function PopoverContent({
  side = "bottom",
  align = "center",
  sideOffset = 6,
  alignOffset = 0,
  anchor,
  container,
  className,
  ...props
}: PopoverContentProps) {
  return (
    <PopoverPrimitive.Portal container={container}>
      <PopoverPrimitive.Positioner
        side={side}
        align={align}
        sideOffset={sideOffset}
        alignOffset={alignOffset}
        anchor={anchor}
        className="z-50 outline-none"
      >
        <PopoverPrimitive.Popup
          data-slot="popover-content"
          className={cn(
            popupSurface,
            popupMotion,
            "text-[0.875rem]/[1.25rem] tracking-[-0.003em] chatcn-scroll overflow-auto p-1",
            className,
          )}
          {...props}
        />
      </PopoverPrimitive.Positioner>
    </PopoverPrimitive.Portal>
  )
}

/* -------------------------------------------------------------------------------------------------
 * VoicePicker
 * -----------------------------------------------------------------------------------------------*/

/**
 * Choose a voice, hearing it first. Each voice has a preview button beside it, never inside the
 * radio, so selecting and listening stay separate actions. Inline as a list for settings and
 * onboarding, or behind a compact trigger in a popover. Arrow keys move and select; the preview
 * button is its own Tab stop.
 */
export function VoicePicker({
  voices,
  value: valueProp,
  defaultValue,
  onValueChange,
  variant = "inline",
  previewing,
  previewState = "playing",
  previewProgress = 0,
  onPreview,
  onStopPreview,
  previewError,
  loading = false,
  disabled = false,
  label = "Voice",
  emptyMessage,
  className,
  side = "bottom",
  align = "start",
  open: openProp,
  defaultOpen = false,
  onOpenChange,
}: VoicePickerProps) {
  const [valueState, setValueState] = React.useState(defaultValue ?? voices[0]?.id)
  const value = valueProp ?? valueState
  const selected = voices.find((v) => v.id === value)
  const contentRef = React.useRef<HTMLDivElement>(null)
  const [openState, setOpenState] = React.useState(defaultOpen)
  const open = openProp ?? openState
  const setOpen = (next: boolean) => {
    if (openProp === undefined) setOpenState(next)
    onOpenChange?.(next)
  }

  const controlled = onPreview !== undefined
  const internal = useInternalPreview(!controlled)
  const preview = controlled
    ? {
        id: previewing,
        state: previewing ? previewState : undefined,
        progress: previewProgress,
        error: previewError,
        play: (voice: VoiceOption) => onPreview?.(voice.id),
        stop: () => onStopPreview?.(),
      }
    : {
        id: internal.id,
        state: internal.state,
        progress: internal.progress,
        error: previewError ?? internal.error,
        play: internal.play,
        stop: internal.stop,
      }

  const select = (id: string, via: "pointer" | "keyboard") => {
    if (valueProp === undefined) setValueState(id)
    onValueChange?.(id)
    // In the popover, a click or Enter picks and closes; arrows only move the choice.
    if (variant === "popover" && via === "pointer") setOpen(false)
  }

  const list = (
    <VoiceList
      voices={voices}
      value={value}
      onSelect={select}
      preview={preview}
      disabled={disabled}
      label={label}
      dense={variant === "popover"}
      emptyMessage={emptyMessage}
      loading={loading}
      canPreview={controlled}
    />
  )

  if (variant === "inline") {
    return (
      <div data-slot="voice-picker" data-variant="inline" className={cn("w-full", className)}>
        {list}
      </div>
    )
  }

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (!next && preview.id) preview.stop()
      }}
    >
      <PopoverTrigger
        disabled={disabled}
        data-slot="voice-picker"
        data-variant="popover"
        aria-label={selected ? `${label}: ${selected.name}` : `Choose a ${label.toLowerCase()}`}
        className={cn(
          "chatcn-focus group/voice-trigger rounded-(--chatcn-radius-md) text-[0.8125rem]/[1.25rem] inline-flex h-8 min-w-0 shrink items-center gap-1.5 ps-2.5 pe-2 font-medium whitespace-nowrap select-none",
          "text-(color:--chatcn-fg-muted) hover:bg-(color:--chatcn-fill-hover) hover:text-(color:--chatcn-fg) data-[popup-open]:bg-(color:--chatcn-fill-hover) data-[popup-open]:text-(color:--chatcn-fg)",
          "ease-(--chatcn-ease-standard) transition-[background-color,color,scale] duration-150 active:scale-(--chatcn-press-scale) active:duration-100",
          "disabled:pointer-events-none disabled:opacity-50 pointer-coarse:h-11",
          className,
        )}
      >
        <AudioLinesIcon aria-hidden="true" className="size-4 shrink-0" />
        <span className="truncate">{selected?.name ?? `Choose a ${label.toLowerCase()}`}</span>
        <ChevronDownIcon
          aria-hidden="true"
          className="text-(color:--chatcn-fg-subtle) group-hover/voice-trigger:text-(color:--chatcn-fg) size-3.5 shrink-0"
        />
      </PopoverTrigger>
      <PopoverContent
        aria-label="Voices"
        side={side}
        align={align}
        // Focus lands on the chosen voice, not the first preview button.
        initialFocus={() =>
          contentRef.current?.querySelector<HTMLElement>('[role="radio"][tabindex="0"]') ?? true
        }
        ref={contentRef}
        data-slot="voice-picker-content"
        className="chatcn-scroll max-h-96 w-80 overflow-y-auto overscroll-contain p-1"
      >
        {list}
      </PopoverContent>
    </Popover>
  )
}

export default VoicePicker
