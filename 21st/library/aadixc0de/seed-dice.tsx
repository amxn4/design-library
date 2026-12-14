"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { forwardRef, createElement, type CSSProperties, type SVGAttributes, type ForwardRefExoticComponent, type RefAttributes } from "react"
import { cn } from "@/lib/utils"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-amber:oklch(0.555 0.125 60);--chatcn-amber-bg:oklch(0.975 0.028 85);--chatcn-blue:oklch(0.550 0.180 258);--chatcn-border:var(--border, var(--chatcn-gray-400));--chatcn-card:var(--card, oklch(1 0 0));--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-green:oklch(0.530 0.130 150);--chatcn-green-bg:oklch(0.970 0.024 155);--chatcn-purple:oklch(0.530 0.190 300);--chatcn-radius-lg:12px;--chatcn-radius-md:8px;--chatcn-red:var(--destructive, oklch(0.560 0.200 27));--chatcn-teal:oklch(0.540 0.095 195)}.dark{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-amber:oklch(0.800 0.140 74);--chatcn-amber-bg:oklch(0.780 0.150 74 / 0.12);--chatcn-blue:oklch(0.710 0.140 252);--chatcn-border:var(--border, var(--chatcn-gray-400));--chatcn-card:var(--card, oklch(0.175 0 0));--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-green:oklch(0.760 0.150 152);--chatcn-green-bg:oklch(0.740 0.160 152 / 0.12);--chatcn-purple:oklch(0.740 0.140 305);--chatcn-red:var(--destructive, oklch(0.700 0.175 22));--chatcn-teal:oklch(0.770 0.100 190)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-seed-dice")) {
  const style = document.createElement("style")
  style.id = "chatcn-seed-dice"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

export interface SeedDiceProps extends Omit<React.ComponentProps<"div">, "children" | "onChange"> {
  seed: number
  onSeedChange: (seed: number) => void
  locked?: boolean
  onLockedChange?: (locked: boolean) => void
  /** Digits shown. Default 6. */
  digits?: number
  label?: string
}

const REDUCED = "(prefers-reduced-motion: reduce)"

function subscribeReduced(cb: () => void) {
  if (typeof window === "undefined" || !window.matchMedia) return () => {}
  const mq = window.matchMedia(REDUCED)
  mq.addEventListener("change", cb)
  return () => mq.removeEventListener("change", cb)
}

const readReduced = () =>
  typeof window !== "undefined" && !!window.matchMedia && window.matchMedia(REDUCED).matches

/** True when the person asked for less motion. Movement goes; short fades stay. */
function useReducedMotion(): boolean {
  return React.useSyncExternalStore(subscribeReduced, readReduced, () => false)
}

/** The kit's curves, for `style` and the Web Animations API. */
const MICRO_EASE = {
  /** Enters and state changes: fast start, long settle. */
  out: "cubic-bezier(0.23, 1, 0.32, 1)",
  /** Things that move across the screen. */
  inOut: "cubic-bezier(0.77, 0, 0.175, 1)",
  /** Exits: leaves at once, no lingering tail. */
  exit: "cubic-bezier(0.4, 0, 1, 1)",
} as const

// Face orientations of the cube: [rotateX, rotateY] that bring each face to the front.
const FACES: [number, number][] = [
  [0, 0],
  [0, -90],
  [0, 180],
  [0, 90],
  [-90, 0],
  [90, 0],
]

const S = 18

const PIPS: number[][] = [[4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]]

function faceTransform(f: number) {
  const half = S / 2
  return [
    `translateZ(${half}px)`,
    `rotateY(90deg) translateZ(${half}px)`,
    `rotateY(180deg) translateZ(${half}px)`,
    `rotateY(-90deg) translateZ(${half}px)`,
    `rotateX(90deg) translateZ(${half}px)`,
    `rotateX(-90deg) translateZ(${half}px)`,
  ][f]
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
  ["path", {"d":"M7 10.5h10a3 3 0 0 1 3 3V18a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-4.5a3 3 0 0 1 3-3"}],
  ["path", {"d":"M8 7.5V7a4 4 0 0 1 4-4 4 4 0 0 1 4 4v.5"}],
  ["path", {"d":"M11 14.75a1 1 0 1 0 2 0 1 1 0 1 0-2 0"}],
  ["path", {"d":"M12 15.75v2"}],
]

const LockKeyholeIcon: Icon = /* @__PURE__ */ createIcon("lock-keyhole", iconNode)

const iconNode2: IconNode = [
  ["path", {"d":"M7 10.5h10a3 3 0 0 1 3 3V18a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-4.5a3 3 0 0 1 3-3"}],
  ["path", {"d":"M8 7.5V7a4 4 0 0 1 7.46-2"}],
  ["path", {"d":"M11 14.75a1 1 0 1 0 2 0 1 1 0 1 0-2 0"}],
  ["path", {"d":"M12 15.75v2"}],
]

const LockKeyholeOpenIcon: Icon = /* @__PURE__ */ createIcon("lock-keyhole-open", iconNode2)

/**
 * A seed you can roll. Press the die and it tumbles in three dimensions before landing on a face,
 * while every digit of the seed spins like a slot drum and stops left to right on the new number.
 * The lock keeps the seed: the die greys out and the digits stay put, so the next generation is
 * reproducible. Typing a seed still works; it is a number field underneath.
 */
export function SeedDice({
  seed,
  onSeedChange,
  locked = false,
  onLockedChange,
  digits = 6,
  label = "Seed",
  className,
  ...props
}: SeedDiceProps) {
  const reduced = useReducedMotion()
  const cubeRef = React.useRef<HTMLSpanElement>(null)
  const turn = React.useRef<[number, number]>([0, 0])
  const strips = React.useRef<(HTMLSpanElement | null)[]>([])
  const prev = React.useRef(seed)
  const text = String(Math.abs(Math.trunc(seed)) % 10 ** digits).padStart(digits, "0")

  React.useLayoutEffect(() => {
    const before = String(Math.abs(Math.trunc(prev.current)) % 10 ** digits).padStart(digits, "0")
    prev.current = seed
    if (before === text) return
    strips.current.forEach((strip, i) => {
      if (!strip) return
      const to = Number(text[i])
      if (reduced) {
        strip.style.transform = `translateY(${-to * (100 / 30)}%)`
        return
      }
      const from = Number(before[i])
      // Each drum makes at least one full turn, the later digits a little more.
      const travel = 10 + to + (i > digits / 2 ? 10 : 0)
      strip
        .animate(
          [
            { transform: `translateY(${-from * (100 / 30)}%)` },
            { transform: `translateY(${-travel * (100 / 30)}%)` },
          ],
          { duration: 520 + i * 70, easing: MICRO_EASE.out },
        )
        .finished.then(() => {
          strip.style.transform = `translateY(${-to * (100 / 30)}%)`
        })
        .catch(() => {})
      strip.style.transform = `translateY(${-travel * (100 / 30)}%)`
    })
  }, [seed, text, digits, reduced])

  const roll = () => {
    if (locked) return
    const next = Math.floor(Math.random() * 10 ** digits)
    const face = FACES[Math.floor(Math.random() * FACES.length)] ?? [0, 0]
    const [x0, y0] = turn.current
    // Land on the chosen face, after two or three full tumbles.
    const x1 = x0 - (x0 % 360) + 720 + face[0]
    const y1 = y0 - (y0 % 360) + 540 + face[1]
    turn.current = [x1, y1]
    if (!reduced) {
      cubeRef.current?.animate(
        [
          { transform: `rotateX(${x0}deg) rotateY(${y0}deg)` },
          { transform: `rotateX(${x1}deg) rotateY(${y1}deg)` },
        ],
        { duration: 760, easing: "cubic-bezier(0.2, 0.7, 0.2, 1)", fill: "forwards" },
      )
    } else if (cubeRef.current) {
      cubeRef.current.style.transform = `rotateX(${x1}deg) rotateY(${y1}deg)`
    }
    onSeedChange(next)
  }

  return (
    <div
      data-slot="seed-dice"
      data-locked={locked ? "" : undefined}
      className={cn(
        "border-(color:--chatcn-border) bg-(color:--chatcn-card) rounded-(--chatcn-radius-lg) inline-flex h-10 items-center gap-2 border ps-1.5 pe-1",
        className,
      )}
      {...props}
    >
      <button
        type="button"
        aria-label="Roll a new seed"
        disabled={locked}
        onClick={roll}
        className="chatcn-focus hover:bg-(color:--chatcn-fill) rounded-(--chatcn-radius-md) grid size-8 shrink-0 place-items-center transition-[background-color,opacity] duration-150 disabled:opacity-35"
      >
        <span className="[perspective:120px]" style={{ width: S, height: S }}>
          <span ref={cubeRef} className="relative block size-full [transform-style:preserve-3d]">
            {PIPS.map((pips, f) => (
              <span
                key={f}
                className="bg-(color:--chatcn-card) border-(color:--chatcn-fg) absolute inset-0 grid grid-cols-3 grid-rows-3 place-items-center rounded-[4px] border-[1.5px] p-[2px]"
                style={{ transform: faceTransform(f) }}
              >
                {Array.from({ length: 9 }, (_, cell) => (
                  <span
                    key={cell}
                    className={cn(
                      "size-[2.5px] rounded-full",
                      pips.includes(cell) ? "bg-(color:--chatcn-fg)" : "",
                    )}
                  />
                ))}
              </span>
            ))}
          </span>
        </span>
      </button>
      <span className="text-(color:--chatcn-fg-subtle) text-[0.75rem]/[1rem]">{label}</span>
      <span
        role="img"
        aria-label={`${label} ${text}`}
        className={cn(
          "text-(color:--chatcn-fg) text-[0.875rem]/[1.25rem] tracking-[-0.003em] flex h-5 overflow-hidden font-mono leading-5 transition-colors duration-200",
          locked && "text-(color:--chatcn-fg-muted)",
        )}
      >
        {text.split("").map((d, i) => (
          <span key={i} aria-hidden="true" className="relative h-5 w-[0.62em] overflow-hidden">
            <span
              ref={(el) => {
                strips.current[i] = el
              }}
              className="absolute inset-x-0 top-0 flex flex-col"
              style={{ transform: `translateY(${-Number(d) * (100 / 30)}%)` }}
            >
              {Array.from({ length: 30 }, (_, n) => (
                <span key={n} className="block h-5 text-center">
                  {n % 10}
                </span>
              ))}
            </span>
          </span>
        ))}
      </span>
      {onLockedChange ? (
        <button
          type="button"
          aria-pressed={locked}
          aria-label={locked ? "Unlock seed" : "Lock seed"}
          onClick={() => onLockedChange(!locked)}
          className={cn(
            "chatcn-focus rounded-(--chatcn-radius-md) grid size-8 shrink-0 place-items-center transition-colors duration-150",
            locked
              ? "text-(color:--chatcn-fg) bg-(color:--chatcn-fill)"
              : "text-(color:--chatcn-fg-subtle) hover:bg-(color:--chatcn-fill) hover:text-(color:--chatcn-fg)",
          )}
        >
          {locked ? (
            <LockKeyholeIcon aria-hidden="true" className="size-3.5" />
          ) : (
            <LockKeyholeOpenIcon aria-hidden="true" className="size-3.5" />
          )}
        </button>
      ) : null}
    </div>
  )
}

export default SeedDice
