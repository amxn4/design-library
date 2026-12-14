"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"
import { Menu as MenuPrimitive } from "@base-ui/react/menu"
import { Popover as PopoverPrimitive } from "@base-ui/react/popover"
import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-500:oklch(0 0 0 / 0.14);--chatcn-alpha-600:oklch(0 0 0 / 0.2);--chatcn-bg:oklch(1 0 0);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:oklch(1 0 0);--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-ease-standard:ease;--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-200:oklch(0.950 0 0);--chatcn-gray-600:oklch(0.800 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-green:oklch(0.530 0.130 150);--chatcn-press-scale:0.97;--chatcn-press-scale-icon:0.94;--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-radius-lg:12px;--chatcn-radius-md:8px;--chatcn-radius-sm:6px;--chatcn-red:oklch(0.560 0.200 27);--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-md:0 0 0 1px oklch(0 0 0 / 0.06), 0 2px 4px -1px oklch(0 0 0 / 0.06), 0 8px 16px -4px oklch(0 0 0 / 0.08);--chatcn-shadow-sm:0 0 0 1px oklch(0 0 0 / 0.06), 0 1px 2px -1px oklch(0 0 0 / 0.06), 0 2px 4px oklch(0 0 0 / 0.04);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04);--chatcn-surface:oklch(1 0 0)}.dark{--chatcn-accent:var(--chatcn-gray-1000);--chatcn-alpha-500:oklch(1 0 0 / 0.16);--chatcn-alpha-600:oklch(1 0 0 / 0.24);--chatcn-bg:oklch(0.145 0 0);--chatcn-border-strong:var(--chatcn-gray-600);--chatcn-card:oklch(0.175 0 0);--chatcn-fg:var(--chatcn-gray-1000);--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--chatcn-gray-900);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--chatcn-gray-100);--chatcn-fill-hover:var(--chatcn-gray-200);--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-200:oklch(0.225 0 0);--chatcn-gray-600:oklch(0.410 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-green:oklch(0.760 0.150 152);--chatcn-primary:var(--chatcn-gray-1000);--chatcn-primary-fg:var(--chatcn-bg);--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-red:oklch(0.700 0.175 22);--chatcn-scrollbar:var(--chatcn-alpha-500);--chatcn-scrollbar-hover:var(--chatcn-alpha-600);--chatcn-shadow-md:0 0 0 1px oklch(1 0 0 / 0.09), inset 0 1px 0 oklch(1 0 0 / 0.04), 0 8px 16px -4px oklch(0 0 0 / 0.5);--chatcn-shadow-sm:0 0 0 1px oklch(1 0 0 / 0.08), inset 0 1px 0 oklch(1 0 0 / 0.03), 0 2px 4px oklch(0 0 0 / 0.4);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4);--chatcn-surface:oklch(0.205 0 0)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}.chatcn-scroll{scrollbar-width: thin; scrollbar-color: var(--chatcn-scrollbar) transparent;}.chatcn-scroll:hover{scrollbar-color: var(--chatcn-scrollbar-hover) transparent;}.chatcn-scroll::-webkit-scrollbar{width: 10px; height: 10px;}.chatcn-scroll::-webkit-scrollbar-track, .chatcn-scroll::-webkit-scrollbar-corner{background: transparent;}.chatcn-scroll::-webkit-scrollbar-thumb{background-color: var(--chatcn-scrollbar); background-clip: content-box; border: 3px solid transparent; border-radius: 9999px;}.chatcn-scroll::-webkit-scrollbar-thumb:hover{background-color: var(--chatcn-scrollbar-hover);}@media (prefers-reduced-motion: reduce){:root{--chatcn-press-scale:1;--chatcn-press-scale-icon:1;--chatcn-enter-scale:1}}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-voice-controls")) {
  const style = document.createElement("style")
  style.id = "chatcn-voice-controls"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

/* -------------------------------------------------------------------------------------------------
 * Devices
 * -----------------------------------------------------------------------------------------------*/

/** An input or output device, in the shape `VoiceControls` takes. */
export interface ChatcnAudioDevice {
  id: string
  label: string
  /** The system default, which the browser lists as `default`. */
  isDefault?: boolean
}

/* -------------------------------------------------------------------------------------------------
 * Level and band sources
 *
 * Voice components take audio levels as plain values or as getters. A number re-renders the
 * component on every change, which is fine at 20 updates a second. A getter is read once per
 * animation frame and never re-renders anything, which is what a 60 fps meter wants.
 * -----------------------------------------------------------------------------------------------*/

/** A level from 0 to 1, or a function that returns the current one. */
type ChatcnLevel = number | (() => number)

type ChatcnMicrophoneError =
  /** The user or the browser blocked the microphone. */
  | "not-allowed"
  /** No microphone, or another app holds it. */
  | "not-found"
  /** The page is not on HTTPS or localhost, or the browser has no media devices. */
  | "unsupported"
  | "unknown"

/* -------------------------------------------------------------------------------------------------
 * Size context
 * -----------------------------------------------------------------------------------------------*/

export type VoiceControlsSize = "md" | "lg"

/* -------------------------------------------------------------------------------------------------
 * VoiceControls
 * -----------------------------------------------------------------------------------------------*/

export interface VoiceControlsProps extends Omit<React.ComponentProps<"div">, "children"> {
  muted?: boolean
  onMutedChange?: (muted: boolean) => void
  /** Captions state. The toggle renders only when `onCaptionsChange` is set. */
  captions?: boolean
  onCaptionsChange?: (on: boolean) => void
  /** Input devices. The device menu beside the mic renders only when there are some. */
  microphones?: ChatcnAudioDevice[]
  microphone?: string
  onMicrophoneChange?: (id: string) => void
  /** Output devices. The speaker menu renders only when there are some. */
  speakers?: ChatcnAudioDevice[]
  speaker?: string
  onSpeakerChange?: (id: string) => void
  /** Live input level for the bars in the mic button. A getter animates without re-rendering. */
  inputLevel?: ChatcnLevel
  /** The microphone failed. The mic shows its error and a hint that says how to fix it. */
  micError?: ChatcnMicrophoneError
  /** Shows Try again in the mic hint. */
  onRetryMicrophone?: () => void
  /** `connecting` makes End read Cancel. `ended` hides End and disables the rest. */
  status?: "connecting" | "active" | "ended"
  onEnd?: () => void
  /** Label for the end button. Default End, or Cancel while connecting. */
  endLabel?: string
  disabled?: boolean
  /** md is 36 px controls; lg is 44 px, for full-screen voice. Default md. */
  size?: VoiceControlsSize
  /** Extra controls, rendered before End. Use `VoiceControlButton` to match. */
  children?: React.ReactNode
}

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
}

export type Icon = ForwardRefExoticComponent<IconProps & RefAttributes<SVGSVGElement>>

/** Shape elements an icon may contain. */
type IconElement = "path" | "circle" | "rect" | "ellipse" | "line" | "polyline" | "polygon"

/** An icon's drawing: a flat list of [element, attributes] pairs, lucide compatible. */
export type IconNode = ReadonlyArray<readonly [IconElement, Readonly<Record<string, string>>]>

const toPascal = (name: string): string =>
  name
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join("")

/**
 * Builds a React icon component from an icon node.
 * `name` is the kebab-case icon name, used for the class `chatcn-icon-<name>` and displayName.
 */
export function createIcon(name: string, iconNode: IconNode): Icon {
  // biome-ignore lint/correctness/noComponentHookFactories: runs once per icon at module load
  const Component = forwardRef<SVGSVGElement, IconProps>(function ChatcnIcon(
    {
      size = 24,
      strokeWidth = 1.5,
      absoluteStrokeWidth = false,
      color = "currentColor",
      title,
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
        ...rest,
      },
      title ? createElement("title", null, title) : null,
      ...iconNode.map(([tag, attrs], i) => createElement(tag, { key: i, ...attrs })),
      children,
    )
  })
  Component.displayName = `${toPascal(name)}Icon`
  return Component
}

const iconNode: IconNode = [
  ["path", {"d":"m4 4 16 16"}],
  ["path", {"d":"M9 5.75V5.5a3 3 0 0 1 3-3 3 3 0 0 1 3 3V10a3 3 0 0 1-.06.58"}],
  ["path", {"d":"m9.87 12.11-.07-.07"}],
  ["path", {"d":"M18.5 10a6.5 6.5 0 0 1-.9 3.3"}],
  ["path", {"d":"M12.6 16.47A6.5 6.5 0 0 1 5.5 10"}],
  ["path", {"d":"M12 16.5V21"}],
]

const MicOffIcon: Icon = /* @__PURE__ */ createIcon("mic-off", iconNode)

const iconNode2: IconNode = [
  ["path", {"d":"M9 5.5a3 3 0 0 1 3-3 3 3 0 0 1 3 3V10a3 3 0 0 1-3 3 3 3 0 0 1-3-3z"}],
  ["path", {"d":"M18.5 10a6.5 6.5 0 0 1-13 0"}],
  ["path", {"d":"M12 16.5V21"}],
]

const MicIcon: Icon = /* @__PURE__ */ createIcon("mic", iconNode2)

const SizeContext = React.createContext<VoiceControlsSize>("md")

interface TooltipProps {
  content: React.ReactNode
  children: React.ReactElement
  side?: "top" | "bottom" | "left" | "right"
  align?: "start" | "center" | "end"
  /** A shortcut hint shown after the label, for example `⌘C`. */
  shortcut?: React.ReactNode
}

function Tooltip({ content, children, side = "top", align = "center", shortcut }: TooltipProps) {
  return (
    <TooltipPrimitive.Root>
      <TooltipPrimitive.Trigger render={children} />
      <TooltipPrimitive.Portal>
        <TooltipPrimitive.Positioner side={side} align={align} sideOffset={6} className="z-50">
          <TooltipPrimitive.Popup
            data-slot="tooltip"
            className={cn(
              "rounded-(--chatcn-radius-sm) bg-(color:--chatcn-fg) text-[0.75rem]/[1rem] text-(color:--chatcn-bg) shadow-(--chatcn-shadow-md) flex max-w-xs origin-(--transform-origin) items-center gap-2 px-2 py-1 font-medium text-pretty",
              "ease-(--chatcn-ease-out) transition-[opacity,scale] duration-125",
              "data-[ending-style]:scale-97 data-[ending-style]:opacity-0 data-[ending-style]:duration-100 data-[starting-style]:scale-97 data-[starting-style]:opacity-0",
              // Once one tooltip is open, the next appears without animation. Reduced motion keeps
              // only the fade.
              "data-[instant]:transition-none motion-reduce:transition-opacity motion-reduce:data-[ending-style]:scale-100 motion-reduce:data-[starting-style]:scale-100",
            )}
          >
            {content}
            {shortcut ? <span className="font-normal opacity-60">{shortcut}</span> : null}
          </TooltipPrimitive.Popup>
        </TooltipPrimitive.Positioner>
      </TooltipPrimitive.Portal>
    </TooltipPrimitive.Root>
  )
}

const ERROR_TITLES: Record<ChatcnMicrophoneError, string> = {
  "not-allowed": "Microphone blocked",
  "not-found": "No microphone",
  unsupported: "Microphone unavailable",
  unknown: "Microphone stopped",
}

const control = cn(
  "chatcn-focus relative inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full select-none",
  "text-(color:--chatcn-fg-muted) hover:bg-(color:--chatcn-fill-hover) hover:text-(color:--chatcn-fg)",
  "ease-(--chatcn-ease-standard) transition-[background-color,color,box-shadow,scale] duration-150",
  "active:scale-(--chatcn-press-scale-icon) active:duration-100",
  "disabled:pointer-events-none disabled:opacity-50",
  "[&_svg]:pointer-events-none [&_svg]:shrink-0",
)

/** Box, icon and label sizes. md is 36 px, lg 44 px; both grow to 44 px on coarse pointers. */
const box: Record<VoiceControlsSize, string> = {
  md: "h-9 min-w-9 [&_svg]:size-4 pointer-coarse:h-11 pointer-coarse:min-w-11",
  lg: "h-11 min-w-11 [&_svg]:size-5",
}

/* -------------------------------------------------------------------------------------------------
 * Reduced motion
 * -----------------------------------------------------------------------------------------------*/

const REDUCED = "(prefers-reduced-motion: reduce)"

/** True when the user asked for reduced motion. Updates live when the setting changes. */
function useChatcnPrefersReducedMotion() {
  const [reduced, setReduced] = React.useState(false)
  React.useEffect(() => {
    const query = window.matchMedia?.(REDUCED)
    if (!query) return
    const update = () => setReduced(query.matches)
    update()
    query.addEventListener("change", update)
    return () => query.removeEventListener("change", update)
  }, [])
  return reduced
}

/** Heights at rest: short and uneven, so silence reads as a meter, never as an ellipsis. */
const REST = [0.4, 0.62, 0.46]

const clamp01 = (value: number) => (Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : 0)

/** Reads a level source. Undefined reads as silence. */
function readLevel(level: ChatcnLevel | undefined): number {
  if (level === undefined) return 0
  return clamp01(typeof level === "function" ? level() : level)
}

/** Moves `current` toward `target` with an exponential approach: critically damped, no bounce. */
function approach(current: number, target: number, rate: number, dt: number) {
  return current + (target - current) * (1 - Math.exp(-rate * dt))
}

/* -------------------------------------------------------------------------------------------------
 * Live level bars
 * -----------------------------------------------------------------------------------------------*/

const WEIGHTS = [0.6, 1, 0.72]

/**
 * Three bars driven by the input level. They are written straight to the DOM each frame, so a
 * getter never re-renders the bar. Under reduced motion they hold still at half height: the mic
 * still reads as live, the movement goes.
 */
function MicLevel({ level, silent }: { level: ChatcnLevel | undefined; silent?: boolean }) {
  const bars = React.useRef<(HTMLSpanElement | null)[]>([])
  const levelRef = React.useRef(level)
  levelRef.current = level
  const reduced = useChatcnPrefersReducedMotion()

  React.useEffect(() => {
    // Muted or failed: the bars rest, so the button keeps its width and reads as no signal.
    if (silent || reduced) {
      bars.current.forEach((el, i) => {
        if (el) el.style.scale = `1 ${silent ? REST[i] : 0.5}`
      })
      return
    }
    let raf = 0
    let last = 0
    let env = 0
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick)
      const dt = last ? Math.min(0.1, (now - last) / 1000) : 1 / 60
      last = now
      const value = readLevel(levelRef.current)
      env = approach(env, value, value > env ? 26 : 8, dt)
      bars.current.forEach((el, i) => {
        if (!el) return
        const weight = WEIGHTS[i] ?? 1
        // A little per-bar drift, so speech reads as speech and not one bouncing value.
        const jitter = 0.86 + 0.14 * Math.sin(now / 95 + i * 2.1)
        el.style.scale = `1 ${Math.max(REST[i] ?? 0.4, Math.min(1, env * weight * jitter * 1.7)).toFixed(3)}`
      })
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [reduced, silent])

  return (
    <span
      aria-hidden="true"
      data-slot="voice-controls-level"
      className="flex h-3 items-center gap-[2px]"
    >
      {WEIGHTS.map((_, i) => (
        <span
          key={i}
          ref={(el) => {
            bars.current[i] = el
          }}
          style={{ scale: `1 ${REST[i]}` }}
          className="h-full w-[2px] origin-center rounded-full bg-current"
        />
      ))}
    </span>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Root and trigger
 * -----------------------------------------------------------------------------------------------*/

/** Root. Controlled with `open` and `onOpenChange`, or uncontrolled. Modal by default. */
function Menu(props: MenuPrimitive.Root.Props) {
  return <MenuPrimitive.Root {...props} />
}

/** The button that opens the menu. Pass `render={<Button />}` to use your own element. */
function MenuTrigger(props: MenuPrimitive.Trigger.Props) {
  return <MenuPrimitive.Trigger data-slot="menu-trigger" {...props} />
}

const iconNode3: IconNode = [
  ["path", {"d":"m6 9.25 4.23 4.23a2.5 2.5 0 0 0 3.54 0L18 9.25"}],
]

const ChevronDownIcon: Icon = /* @__PURE__ */ createIcon("chevron-down", iconNode3)

/* -------------------------------------------------------------------------------------------------
 * Content
 * -----------------------------------------------------------------------------------------------*/

interface MenuContentProps extends MenuPrimitive.Popup.Props {
  /** Default `bottom`. Flips when there is no room. */
  side?: MenuPrimitive.Positioner.Props["side"]
  /** Default `start`, so the menu lines up with the trigger's leading edge. */
  align?: MenuPrimitive.Positioner.Props["align"]
  /** Gap to the trigger in px. Default 6. */
  sideOffset?: MenuPrimitive.Positioner.Props["sideOffset"]
  alignOffset?: MenuPrimitive.Positioner.Props["alignOffset"]
  container?: MenuPrimitive.Portal.Props["container"]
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

/** The floating list. Portalled, positioned and at least as wide as its trigger. */
function MenuContent({
  side = "bottom",
  align = "start",
  sideOffset = 6,
  alignOffset = 0,
  container,
  className,
  ...props
}: MenuContentProps) {
  return (
    <MenuPrimitive.Portal container={container}>
      <MenuPrimitive.Positioner
        side={side}
        align={align}
        sideOffset={sideOffset}
        alignOffset={alignOffset}
        className="z-50 outline-none"
      >
        <MenuPrimitive.Popup
          data-slot="menu-content"
          className={cn(
            popupSurface,
            popupMotion,
            "chatcn-scroll min-w-[max(11rem,var(--anchor-width))] overflow-y-auto p-1",
            className,
          )}
          {...props}
        />
      </MenuPrimitive.Positioner>
    </MenuPrimitive.Portal>
  )
}

/** Groups radio items. Controlled with `value` and `onValueChange`. */
function MenuRadioGroup(props: MenuPrimitive.RadioGroup.Props) {
  return <MenuPrimitive.RadioGroup data-slot="menu-radio-group" {...props} />
}

/** Names the group it sits in. Must be inside a `MenuGroup` or `MenuRadioGroup`. Sentence case. */
function MenuLabel({ className, ...props }: MenuPrimitive.GroupLabel.Props) {
  return (
    <MenuPrimitive.GroupLabel
      data-slot="menu-label"
      className={cn(
        "text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) flex h-7 items-center gap-1.5 px-2 font-medium select-none",
        "[&_svg]:size-3.5",
        className,
      )}
      {...props}
    />
  )
}

/* -------------------------------------------------------------------------------------------------
 * Geometry: a 12 px container with 4 px padding holds 8 px items, so the radii stay concentric.
 * Highlight is instant: menus are used too often for an animated hover.
 * -----------------------------------------------------------------------------------------------*/

const item = cn(
  "group/menu-item rounded-(--chatcn-radius-md) relative flex min-h-8 w-full cursor-default items-center gap-2 px-2 py-1.5",
  "text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) text-start outline-none select-none",
  "data-[highlighted]:bg-(color:--chatcn-fill-hover) data-[popup-open]:bg-(color:--chatcn-fill)",
  "data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
  "[&>svg]:text-(color:--chatcn-fg-subtle) data-[highlighted]:[&>svg]:text-(color:--chatcn-fg) [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  "pointer-coarse:min-h-11",
)

/** Reserved slot at the end of the row, so checking an item never shifts its label. */
function IndicatorSlot({ children }: { children: React.ReactNode }) {
  return (
    <span aria-hidden="true" className="ms-auto grid size-4 shrink-0 place-items-center ps-1">
      {children}
    </span>
  )
}

const iconNode4: IconNode = [
  ["path", {"d":"m4.5 12.75 3.23 3.23a2.5 2.5 0 0 0 3.54 0l8.48-8.48"}],
]

const CheckIcon: Icon = /* @__PURE__ */ createIcon("check", iconNode4)

/** One choice of a radio group. The check sits at the end of the row. */
function MenuRadioItem({
  className,
  children,
  ...props
}: MenuPrimitive.RadioItem.Props & { children?: React.ReactNode }) {
  return (
    <MenuPrimitive.RadioItem data-slot="menu-radio-item" className={cn(item, className)} {...props}>
      {children}
      <IndicatorSlot>
        <MenuPrimitive.RadioItemIndicator className="text-(color:--chatcn-fg) grid place-items-center">
          <CheckIcon />
        </MenuPrimitive.RadioItemIndicator>
      </IndicatorSlot>
    </MenuPrimitive.RadioItem>
  )
}

/* -------------------------------------------------------------------------------------------------
 * Device menu
 * -----------------------------------------------------------------------------------------------*/

function DeviceMenuItems({
  label,
  devices,
  value,
  onValueChange,
}: {
  label: string
  devices: ChatcnAudioDevice[]
  value?: string
  onValueChange?: (id: string) => void
}) {
  return (
    <MenuRadioGroup
      value={value ?? devices.find((d) => d.isDefault)?.id ?? devices[0]?.id}
      onValueChange={(next) => onValueChange?.(String(next))}
    >
      <MenuLabel>{label}</MenuLabel>
      {devices.map((device) => (
        <MenuRadioItem key={device.id} value={device.id} closeOnClick>
          <span className="min-w-0 flex-1 truncate">{device.label}</span>
          {device.isDefault ? (
            <span className="text-[0.75rem]/[1rem] text-(color:--chatcn-fg-subtle) shrink-0">Default</span>
          ) : null}
        </MenuRadioItem>
      ))}
    </MenuRadioGroup>
  )
}

const iconNode5: IconNode = [
  ["path", {"d":"M4.5 8.5h1.63a1.5 1.5 0 0 0 1.06-.44l1.68-1.68a1.25 1.25 0 0 1 2.13.89v9.46a1.25 1.25 0 0 1-2.13.89l-1.68-1.68a1.5 1.5 0 0 0-1.06-.44H4.5A1.5 1.5 0 0 1 3 14v-4a1.5 1.5 0 0 1 1.5-1.5"}],
  ["path", {"d":"M14.93 9.03a4 4 0 0 1 0 5.94"}],
  ["path", {"d":"M17.18 5.7a8 8 0 0 1 0 12.6"}],
]

const Volume2Icon: Icon = /* @__PURE__ */ createIcon("volume-2", iconNode5)

/* -------------------------------------------------------------------------------------------------
 * VoiceControlButton
 * -----------------------------------------------------------------------------------------------*/

export interface VoiceControlButtonProps extends Omit<React.ComponentProps<"button">, "children"> {
  /** Accessible name, also the tooltip unless `tooltip` is set. */
  label: string
  /** Makes it a toggle with `aria-pressed`. Leave undefined for a plain action. */
  pressed?: boolean
  /** Tooltip content. Defaults to `label`. Pass `false` for none. */
  tooltip?: React.ReactNode | false
  children: React.ReactNode
}

/** A pressed toggle is a filled pill with a hairline, so state never depends on color alone. */
const pressedStyle =
  "bg-(color:--chatcn-fill) text-(color:--chatcn-fg) shadow-[inset_0_0_0_1px_var(--chatcn-border-strong)] hover:bg-(color:--chatcn-fill-hover)"

/**
 * A round control that matches the bar: 36 px (44 px in `lg` and on touch), ghost at rest, a
 * filled pill with a hairline when pressed. Use it for extra controls in the `VoiceControls` slot.
 */
export function VoiceControlButton({
  label,
  pressed,
  tooltip,
  className,
  children,
  ...props
}: VoiceControlButtonProps) {
  const size = React.useContext(SizeContext)
  const button = (
    <button
      type="button"
      aria-label={label}
      aria-pressed={pressed}
      data-slot="voice-control-button"
      data-pressed={pressed ? "" : undefined}
      className={cn(control, box[size], pressed && pressedStyle, className)}
      {...props}
    >
      {children}
    </button>
  )
  if (tooltip === false) return button
  return <Tooltip content={tooltip ?? label}>{button}</Tooltip>
}

const iconNode6: IconNode = [
  ["path", {"d":"M6 5h12a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V8a3 3 0 0 1 3-3"}],
  ["path", {"d":"M7 11h2.5"}],
  ["path", {"d":"M12.5 11H17"}],
  ["path", {"d":"M7 15h6"}],
  ["path", {"d":"M16 15h1"}],
]

const CaptionsIcon: Icon = /* @__PURE__ */ createIcon("captions", iconNode6)

const iconNode7: IconNode = [
  ["path", {"d":"M3 13.75v1.5a1.5 1.5 0 0 0 1.5 1.5h2.75a1.5 1.5 0 0 0 1.5-1.5V13.6a11 11 0 0 1 6.5 0v1.65a1.5 1.5 0 0 0 1.5 1.5h2.75a1.5 1.5 0 0 0 1.5-1.5v-1.5a13 13 0 0 0-18 0"}],
]

const PhoneOffIcon: Icon = /* @__PURE__ */ createIcon("phone-off", iconNode7)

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

/** Labels the popover for assistive tech. */
function PopoverTitle({ className, ...props }: PopoverPrimitive.Title.Props) {
  return (
    <PopoverPrimitive.Title
      data-slot="popover-title"
      className={cn("text-[0.875rem]/[1.25rem] tracking-[-0.003em] text-(color:--chatcn-fg) font-medium", className)}
      {...props}
    />
  )
}

function PopoverDescription({ className, ...props }: PopoverPrimitive.Description.Props) {
  return (
    <PopoverPrimitive.Description
      data-slot="popover-description"
      className={cn("text-[0.8125rem]/[1.25rem] text-(color:--chatcn-fg-muted) text-pretty", className)}
      {...props}
    />
  )
}

/** What to tell the user for each error. Each one says how to fix it. */
const microphoneErrorMessages: Record<ChatcnMicrophoneError, string> = {
  "not-allowed":
    "Allow microphone access from the site settings next to the address bar, then try again.",
  "not-found": "Connect a microphone or close other apps using it, then try again.",
  unsupported: "This page cannot use a microphone. Open it over HTTPS in a current browser.",
  unknown: "The microphone stopped unexpectedly. Try again.",
}

/** Closes the popover. Renders a button; pass `render` to use your own. */
function PopoverClose(props: PopoverPrimitive.Close.Props) {
  return <PopoverPrimitive.Close data-slot="popover-close" {...props} />
}

type ButtonVariant = "solid" | "outline" | "ghost" | "subtle"

type ButtonSize = "xs" | "sm" | "md" | "lg" | "icon-xs" | "icon-sm" | "icon-md" | "icon-lg"

interface ButtonProps extends React.ComponentProps<"button"> {
  variant?: ButtonVariant
  size?: ButtonSize
}

const base = cn(
  "chatcn-focus inline-flex shrink-0 items-center justify-center gap-1.5 font-medium whitespace-nowrap select-none",
  "ease-(--chatcn-ease-standard) transition-[background-color,color,box-shadow,scale] duration-150",
  "active:scale-(--chatcn-press-scale) active:duration-100 disabled:pointer-events-none disabled:opacity-50",
  "[&_svg]:pointer-events-none [&_svg]:shrink-0",
)

const variants: Record<ButtonVariant, string> = {
  solid: "bg-(color:--chatcn-primary) text-(color:--chatcn-primary-fg) hover:bg-(color:--chatcn-primary-hover)",
  outline: "bg-(color:--chatcn-card) text-(color:--chatcn-fg) shadow-(--chatcn-shadow-xs) hover:bg-(color:--chatcn-fill-hover)",
  ghost: "text-(color:--chatcn-fg-muted) hover:bg-(color:--chatcn-fill-hover) hover:text-(color:--chatcn-fg)",
  subtle: "bg-(color:--chatcn-fill) text-(color:--chatcn-fg) hover:bg-(color:--chatcn-fill-hover)",
}

// Heights follow the control scale: 24, 28, 32, 36. Radii stay concentric inside 12 px surfaces.
const sizes: Record<ButtonSize, string> = {
  xs: "h-6 rounded-(--chatcn-radius-sm) px-2 text-[0.75rem]/[1rem] [&_svg]:size-3.5",
  sm: "h-7 rounded-(--chatcn-radius-sm) px-2.5 text-[0.8125rem]/[1.25rem] [&_svg]:size-3.5",
  md: "h-8 rounded-(--chatcn-radius-md) px-3 text-[0.875rem]/[1.25rem] tracking-[-0.003em] [&_svg]:size-4",
  lg: "h-9 rounded-(--chatcn-radius-md) px-3.5 text-[0.875rem]/[1.25rem] tracking-[-0.003em] [&_svg]:size-4",
  "icon-xs": "size-6 rounded-(--chatcn-radius-sm) active:scale-(--chatcn-press-scale-icon) [&_svg]:size-3.5",
  "icon-sm": "size-7 rounded-(--chatcn-radius-sm) active:scale-(--chatcn-press-scale-icon) [&_svg]:size-3.5",
  "icon-md": "size-8 rounded-(--chatcn-radius-md) active:scale-(--chatcn-press-scale-icon) [&_svg]:size-4",
  "icon-lg": "size-9 rounded-(--chatcn-radius-md) active:scale-(--chatcn-press-scale-icon) [&_svg]:size-4",
}

/** Class names for anything that should look like a button, such as a link. */
function buttonVariants({
  variant = "ghost",
  size = "md",
}: {
  variant?: ButtonVariant
  size?: ButtonSize
} = {}) {
  return cn(base, variants[variant], sizes[size])
}

export function Button({
  variant = "ghost",
  size = "md",
  type = "button",
  className,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      data-slot="button"
      data-variant={variant}
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  )
}

/**
 * The call bar: mute with a live level and a device menu, speaker, captions, your own controls,
 * and End. A group with plain Tab order: every control is a primary action users reach for by
 * name, and the menus own the arrow keys.
 */
export function VoiceControls({
  muted = false,
  onMutedChange,
  captions = false,
  onCaptionsChange,
  microphones,
  microphone,
  onMicrophoneChange,
  speakers,
  speaker,
  onSpeakerChange,
  inputLevel,
  micError,
  onRetryMicrophone,
  status = "active",
  onEnd,
  endLabel,
  disabled = false,
  size = "md",
  className,
  children,
  ...props
}: VoiceControlsProps) {
  const micRef = React.useRef<HTMLButtonElement>(null)
  const [hintOpen, setHintOpen] = React.useState(false)
  React.useEffect(() => {
    setHintOpen(micError !== undefined)
  }, [micError])

  const ended = status === "ended"
  const off = disabled || ended
  const hasMics = (microphones?.length ?? 0) > 0
  const hasSpeakers = (speakers?.length ?? 0) > 0
  const lg = size === "lg"
  const errored = micError !== undefined

  const micGlyph = errored ? (
    <MicOffIcon className="text-(color:--chatcn-red)" />
  ) : muted ? (
    <MicOffIcon />
  ) : (
    <MicIcon />
  )

  return (
    <SizeContext.Provider value={size}>
      {/* biome-ignore lint/a11y/useSemanticElements: a fieldset cannot be an inline pill row */}
      <div
        role="group"
        aria-label="Call controls"
        aria-disabled={off || undefined}
        data-slot="voice-controls"
        data-voice-status={status}
        data-size={size}
        className={cn(
          "bg-(color:--chatcn-card) shadow-(--chatcn-shadow-sm) inline-flex max-w-full items-center rounded-full",
          lg ? "gap-1.5 p-1.5" : "gap-1 p-1",
          className,
        )}
        {...props}
      >
        {/* Mute, with the device menu as the second half of a split button. */}
        <div data-slot="voice-controls-mic" className="flex items-center">
          <Tooltip content={errored ? ERROR_TITLES[micError] : muted ? "Unmute" : "Mute"}>
            <button
              ref={micRef}
              type="button"
              aria-label="Mute microphone"
              aria-pressed={muted}
              disabled={off}
              data-slot="voice-controls-mute"
              data-muted={muted ? "" : undefined}
              onClick={() => {
                if (errored) {
                  setHintOpen(true)
                  return
                }
                onMutedChange?.(!muted)
              }}
              className={cn(
                control,
                box[size],
                hasMics ? "rounded-s-full rounded-e-none" : "",
                lg ? "ps-3.5 pe-3" : "ps-3 pe-2.5",
                muted &&
                  !errored &&
                  "bg-(color:--chatcn-fg) text-(color:--chatcn-bg) hover:bg-(color:--chatcn-gray-900) hover:text-(color:--chatcn-bg)",
              )}
            >
              <span
                key={errored ? "error" : muted ? "muted" : "live"}
                className="flex items-center gap-1.5 motion-safe:animate-[chatcn-swap_150ms_var(--chatcn-ease-out)]"
              >
                {micGlyph}
                <MicLevel level={inputLevel} silent={muted || errored} />
              </span>
            </button>
          </Tooltip>
          {hasMics ? (
            <Menu>
              <MenuTrigger
                disabled={off}
                aria-label="Choose microphone"
                data-slot="voice-controls-mic-menu"
                className={cn(
                  control,
                  box[size],
                  "data-[popup-open]:bg-(color:--chatcn-fill-hover) data-[popup-open]:text-(color:--chatcn-fg) min-w-0 rounded-s-none rounded-e-full px-1.5",
                  // Muted inverts both halves, so the split button reads as one control.
                  muted &&
                    !errored &&
                    "bg-(color:--chatcn-fg) text-(color:--chatcn-bg) hover:bg-(color:--chatcn-gray-900) hover:text-(color:--chatcn-bg) data-[popup-open]:bg-(color:--chatcn-gray-900) data-[popup-open]:text-(color:--chatcn-bg)",
                  lg ? "w-7" : "w-6",
                  "[&_svg]:size-3.5!",
                )}
              >
                <ChevronDownIcon aria-hidden="true" />
              </MenuTrigger>
              <MenuContent side="top" align="start" className="w-64">
                <DeviceMenuItems
                  label="Microphone"
                  devices={microphones ?? []}
                  value={microphone}
                  onValueChange={onMicrophoneChange}
                />
              </MenuContent>
            </Menu>
          ) : null}
        </div>

        {hasSpeakers ? (
          <Menu>
            <MenuTrigger
              disabled={off}
              aria-label="Choose speaker"
              data-slot="voice-controls-speaker"
              className={cn(
                control,
                box[size],
                "data-[popup-open]:bg-(color:--chatcn-fill-hover) data-[popup-open]:text-(color:--chatcn-fg)",
              )}
            >
              <Volume2Icon aria-hidden="true" />
            </MenuTrigger>
            <MenuContent side="top" align="center" className="w-64">
              <DeviceMenuItems
                label="Speaker"
                devices={speakers ?? []}
                value={speaker}
                onValueChange={onSpeakerChange}
              />
            </MenuContent>
          </Menu>
        ) : null}

        {onCaptionsChange ? (
          <VoiceControlButton
            label="Captions"
            tooltip={captions ? "Hide captions" : "Show captions"}
            pressed={captions}
            disabled={off}
            onClick={() => onCaptionsChange(!captions)}
          >
            <CaptionsIcon aria-hidden="true" />
          </VoiceControlButton>
        ) : null}

        {children}

        {!ended && onEnd ? (
          <button
            type="button"
            disabled={disabled}
            onClick={onEnd}
            data-slot="voice-controls-end"
            className={cn(
              control,
              box[size],
              "bg-(color:--chatcn-fg) text-(color:--chatcn-bg) hover:bg-(color:--chatcn-gray-900) hover:text-(color:--chatcn-bg) font-medium",
              "active:scale-(--chatcn-press-scale)",
              lg ? "text-[0.9375rem]/[1.5rem] tracking-[-0.006em] ms-1 ps-4 pe-5" : "text-[0.875rem]/[1.25rem] tracking-[-0.003em] ms-0.5 ps-3 pe-3.5",
            )}
          >
            <PhoneOffIcon aria-hidden="true" />
            {endLabel ?? (status === "connecting" ? "Cancel" : "End")}
          </button>
        ) : null}

        <Popover open={hintOpen && errored} onOpenChange={setHintOpen}>
          <PopoverContent
            anchor={micRef}
            side="top"
            align="start"
            sideOffset={10}
            initialFocus={false}
            finalFocus={false}
            role="alert"
            data-slot="voice-controls-mic-error"
            className="flex w-72 flex-col gap-1 p-3"
          >
            {micError ? (
              <>
                <PopoverTitle className="flex items-center gap-1.5">
                  <MicOffIcon aria-hidden="true" className="text-(color:--chatcn-red) size-4" />
                  {ERROR_TITLES[micError]}
                </PopoverTitle>
                <PopoverDescription>{microphoneErrorMessages[micError]}</PopoverDescription>
                <div className="mt-2 flex justify-end gap-1.5">
                  <PopoverClose render={<Button size="sm" variant="ghost" />}>Dismiss</PopoverClose>
                  {onRetryMicrophone && micError !== "unsupported" ? (
                    <Button
                      size="sm"
                      variant="solid"
                      onClick={() => {
                        setHintOpen(false)
                        onRetryMicrophone()
                      }}
                    >
                      Try again
                    </Button>
                  ) : null}
                </div>
              </>
            ) : null}
          </PopoverContent>
        </Popover>
      </div>
    </SizeContext.Provider>
  )
}

export default VoiceControls
