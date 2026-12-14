"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

export type SplitFlapStatus = "idle" | "busy" | "done" | "failed"

export interface SplitFlapButtonProps extends Omit<React.ComponentProps<"button">, "children"> {
  /** The resting label. Printed in capitals on the tiles unless `uppercase` is false. */
  children: string
  /** Shown while `onAction` is running (or while `status="busy"`). */
  busyLabel?: string
  /** Shown when `onAction` resolves (or while `status="done"`). Glyphs like ✓ are kept off the accessible name. */
  doneLabel?: string
  /** Shown when `onAction` throws (or while `status="failed"`). */
  failedLabel?: string
  /** The tiles flip to this while hovered or keyboard-focused, back on leave. The accessible name never changes. */
  hoverLabel?: string
  /**
   * Run on click. The button flips to `busyLabel` until the promise settles, then to `doneLabel` or
   * `failedLabel` for `holdMs`, then back to the resting label. With `status` set, it still runs, and
   * you decide what the board shows.
   */
  onAction?: (event: React.MouseEvent<HTMLButtonElement>) => Promise<unknown> | unknown
  /** Controlled state. Overrides the internal state machine driven by `onAction`. */
  status?: SplitFlapStatus
  /** How long `done` / `failed` stay up before flipping back. `0` keeps them until the next click. */
  holdMs?: number
  /** Number of tiles. Defaults to the longest reachable label, so no state ever changes the width. Never fewer. */
  tiles?: number
  /** One flap, in milliseconds. */
  flipMs?: number
  /** Delay between neighbouring tiles starting to turn: the left-to-right ripple. */
  stagger?: number
  /** Turn through the intermediate characters like a real board, or straight to the target. */
  sweep?: boolean
  /** Most flaps one tile turns per change, so a long alphabet run still settles inside a second. */
  maxFlaps?: number
  /** Print labels in capitals on the tiles, the way boards do. */
  uppercase?: boolean
  variant?: "primary" | "outline" | "ghost"
  size?: "sm" | "md" | "lg" | "xl"
}

/** Every character a tile can show, in flap order. Space first, so a blank tile is one flap away. */
const CHARSET =
  " ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789abcdefghijklmnopqrstuvwxyz.,:;!?'\"-–—/&@#%+=()…✓×→←↑↓"

const VARIANT = {
  // A departure board is a dark object with light letters in any room: the primary variant keeps
  // that (tokens inverted in dark mode, where `foreground` is light), so it never becomes a white
  // slab with grey tiles on a dark page.
  primary: {
    button:
      "bg-foreground text-background shadow-sm ring-1 ring-foreground/10 hover:shadow-md dark:bg-card dark:text-card-foreground dark:ring-foreground/25",
    tile: "bg-background/[0.12] dark:bg-foreground/[0.1]",
    edge: "bg-background/25 dark:bg-foreground/25",
    hinge: "bg-foreground dark:bg-card",
  },
  outline: {
    button: "border border-border bg-card text-card-foreground shadow-sm hover:bg-accent/40",
    tile: "bg-foreground/[0.08]",
    edge: "bg-foreground/15",
    hinge: "bg-card",
  },
  ghost: {
    button: "bg-transparent text-foreground hover:bg-accent/60",
    tile: "bg-foreground/[0.08]",
    edge: "bg-foreground/15",
    hinge: "bg-background",
  },
}

const SIZE = {
  sm: {
    button: "h-9 rounded-md px-2.5 text-[12px]",
    tiles: "gap-px",
    tile: "h-[1.7em] w-[0.78em]",
  },
  md: {
    button: "h-11 rounded-md px-3 text-[14px]",
    tiles: "gap-[2px]",
    tile: "h-[1.75em] w-[0.8em]",
  },
  lg: {
    button: "h-12 rounded-lg px-4 text-[17px]",
    tiles: "gap-[2px]",
    tile: "h-[1.8em] w-[0.82em]",
  },
  xl: {
    button: "h-16 rounded-xl px-5 text-[22px]",
    tiles: "gap-[3px]",
    tile: "h-[1.85em] w-[0.84em] rounded-[4px]",
  },
}

type Palette = (typeof VARIANT)["primary"]

const STYLE_ID = "split-flap-button-keyframes"
const KEYFRAMES = `
@keyframes sfb-top{from{transform:rotateX(0)}to{transform:rotateX(-90deg)}}
@keyframes sfb-bottom{from{transform:rotateX(90deg)}to{transform:rotateX(0)}}
@keyframes sfb-fade{from{opacity:0}to{opacity:1}}
`

/** One stylesheet for every instance on the page, added the first time a button mounts. */
function useKeyframes() {
  React.useEffect(() => {
    if (document.getElementById(STYLE_ID)) return
    const style = document.createElement("style")
    style.id = STYLE_ID
    style.textContent = KEYFRAMES
    document.head.appendChild(style)
  }, [])
}

function useReducedMotion() {
  const subscribe = React.useCallback((notify: () => void) => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    mq.addEventListener("change", notify)
    return () => mq.removeEventListener("change", notify)
  }, [])
  return React.useSyncExternalStore(
    subscribe,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false
  )
}

/** The words without the board's glyphs: what a screen reader should say. */
const spoken = (s: string) =>
  s
    .replace(/[✓×…→←↑↓]+/g, "")
    .replace(/\s+/g, " ")
    .trim()

/** Centre `text` in `count` tiles, padding with blanks. */
function toTiles(text: string, count: number): string[] {
  const chars = Array.from(text).slice(0, count)
  const lead = Math.floor((count - chars.length) / 2)
  const out = Array.from({ length: count }, () => " ")
  chars.forEach((c, i) => {
    out[lead + i] = c
  })
  return out
}

/** The flaps a tile turns to get from `from` to `to`, following the charset like a real board. */
function flapPath(from: string, to: string, sweep: boolean, maxFlaps: number): string[] {
  if (from === to) return []
  if (!sweep) return [to]
  const a = CHARSET.indexOf(from)
  const b = CHARSET.indexOf(to)
  if (a < 0 || b < 0) return [to]
  const distance = (b - a + CHARSET.length) % CHARSET.length
  const path: string[] = []
  for (let k = 1; k <= distance; k++) path.push(CHARSET[(a + k) % CHARSET.length] ?? to)
  // A long run jumps ahead so every tile settles inside the same beat; the last flaps are real.
  return path.length > maxFlaps ? path.slice(path.length - maxFlaps) : path
}

interface TileState {
  /** What the tile shows at rest. */
  char: string
  /** The flap in progress, if any: from `char` to `next`. */
  next: string | null
  /** Bumps on every change so the CSS animation restarts. */
  seq: number
}

const isThenable = (value: unknown): value is Promise<unknown> =>
  !!value && typeof (value as { then?: unknown }).then === "function"

/**
 * Split Flap Button — a button whose label is a row of departure-board tiles. When its state
 * changes (a click starts an action, the action settles, the pointer arrives), every tile flips
 * through the alphabet to the new text in a left-to-right ripple. Zero dependencies; the flaps are
 * CSS 3D transforms driven by a small scheduler. The accessible name is the plain resting label and
 * never changes; status changes are announced once from a live region beside the button. Under
 * reduced motion the new characters fade in instead of flipping.
 */
export function SplitFlapButton({
  children,
  busyLabel = "Working…",
  doneLabel = "Done ✓",
  failedLabel = "Failed ×",
  hoverLabel,
  onAction,
  status: controlledStatus,
  holdMs = 1600,
  tiles,
  flipMs = 70,
  stagger = 30,
  sweep = true,
  maxFlaps = 6,
  uppercase = true,
  variant = "primary",
  size = "md",
  className,
  type = "button",
  onClick,
  onPointerEnter,
  onPointerLeave,
  onFocus,
  onBlur,
  ...rest
}: SplitFlapButtonProps) {
  useKeyframes()
  const reduce = useReducedMotion()
  const controlled = controlledStatus !== undefined
  const [internalStatus, setInternalStatus] = React.useState("idle" as SplitFlapStatus)
  const status = controlledStatus ?? internalStatus
  const [hot, setHot] = React.useState(false)

  const labels = { idle: children, busy: busyLabel, done: doneLabel, failed: failedLabel }
  // Only states this instance can reach decide the width.
  const reachable = onAction || controlled ? Object.values(labels) : [children]
  const longest = Math.max(
    ...reachable.map((l) => Array.from(l).length),
    hoverLabel ? Array.from(hoverLabel).length : 0,
    1
  )
  const count = Math.max(Math.floor(tiles ?? 0), longest)

  const shown = status === "idle" && hot && hoverLabel ? hoverLabel : labels[status]
  const printed = uppercase ? shown.toUpperCase() : shown
  const target = React.useMemo(() => toTiles(printed, count), [printed, count])

  // --- the board -------------------------------------------------------------------------------
  const [board, setBoard] = React.useState(() =>
    target.map((char): TileState => ({ char, next: null, seq: 0 }))
  )
  const boardRef = React.useRef(board)
  React.useLayoutEffect(() => {
    boardRef.current = board
  })
  const timers = React.useRef([] as number[])

  React.useEffect(() => {
    const pending = timers.current
    const clear = () => {
      for (const t of pending) window.clearTimeout(t)
      pending.length = 0
    }
    clear()
    const current = boardRef.current
    // Tile count changed (labels or `tiles`): rebuild without animating.
    if (current.length !== target.length) {
      setBoard(target.map((char) => ({ char, next: null, seq: 0 })))
      return clear
    }
    if (reduce) {
      // No flaps: a tile whose character changed fades the new one in.
      setBoard(
        target.map((char, i) => {
          const was = current[i]
          const changed = char !== (was?.next ?? was?.char)
          return { char, next: null, seq: (was?.seq ?? 0) + (changed ? 1 : 0) }
        })
      )
      return clear
    }
    const ms = Math.max(30, flipMs)
    target.forEach((goal, i) => {
      const start = current[i]?.next ?? current[i]?.char ?? " "
      const path = flapPath(start, goal, sweep, Math.max(1, maxFlaps))
      if (path.length === 0) return
      path.forEach((char, k) => {
        const at = i * Math.max(0, stagger) + k * ms
        pending.push(
          window.setTimeout(() => {
            setBoard((b) =>
              b.map((t, j) =>
                j === i ? { char: t.next ?? t.char, next: char, seq: t.seq + 1 } : t
              )
            )
          }, at)
        )
        pending.push(
          window.setTimeout(() => {
            setBoard((b) =>
              b.map((t, j) => (j === i && t.next === char ? { ...t, char, next: null } : t))
            )
          }, at + ms)
        )
      })
    })
    return clear
  }, [target, reduce, flipMs, stagger, sweep, maxFlaps])

  // --- the state machine -----------------------------------------------------------------------
  const holdTimer = React.useRef(0)
  React.useEffect(() => () => window.clearTimeout(holdTimer.current), [])

  const settle = (next: SplitFlapStatus) => {
    if (controlled) return
    setInternalStatus(next)
    window.clearTimeout(holdTimer.current)
    if (holdMs > 0) holdTimer.current = window.setTimeout(() => setInternalStatus("idle"), holdMs)
  }

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    onClick?.(event)
    if (event.defaultPrevented || !onAction || status === "busy") return
    let result: unknown
    try {
      result = onAction(event)
    } catch {
      settle("failed")
      return
    }
    if (isThenable(result)) {
      if (!controlled) setInternalStatus("busy")
      result.then(
        () => settle("done"),
        () => settle("failed")
      )
    } else {
      settle("done")
    }
  }

  const palette = VARIANT[variant]
  const dims = SIZE[size]
  const busy = status === "busy"
  const announcement = status === "idle" ? "" : spoken(labels[status])

  return (
    <>
      <button
        type={type}
        data-slot="split-flap-button"
        data-status={status}
        aria-busy={busy || undefined}
        onClick={handleClick}
        onPointerEnter={(e) => {
          onPointerEnter?.(e)
          setHot(true)
        }}
        onPointerLeave={(e) => {
          onPointerLeave?.(e)
          setHot(false)
        }}
        onFocus={(e) => {
          onFocus?.(e)
          if (e.currentTarget.matches(":focus-visible")) setHot(true)
        }}
        onBlur={(e) => {
          onBlur?.(e)
          setHot(false)
        }}
        className={cn(
          "relative inline-flex cursor-pointer select-none items-center justify-center font-mono font-semibold",
          "transition-[transform,box-shadow,background-color] duration-150 ease-out",
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
          "active:translate-y-px active:shadow-none",
          "disabled:pointer-events-none disabled:opacity-60 aria-busy:cursor-progress",
          palette.button,
          dims.button,
          className
        )}
        {...rest}
      >
        {/* The accessible name: the plain resting label, unchanged by hover, status or the board. */}
        <span className="sr-only">{spoken(children)}</span>
        <span aria-hidden="true" className={cn("flex items-center", dims.tiles)}>
          {board.map((tile, i) => (
            <Tile
              key={i}
              tile={tile}
              flipMs={flipMs}
              reduce={reduce}
              className={dims.tile}
              palette={palette}
            />
          ))}
        </span>
      </button>
      {/* Status changes are announced from here: a live region cannot live inside a button. */}
      <span className="sr-only" aria-live="polite">
        {announcement}
      </span>
    </>
  )
}

const Tile = React.memo(function Tile({
  tile,
  flipMs,
  reduce,
  className,
  palette,
}: {
  tile: TileState
  flipMs: number
  reduce: boolean
  className: string
  palette: Palette
}) {
  const half = `${Math.max(30, flipMs) / 2}ms`
  const flipping = tile.next !== null && !reduce
  return (
    <span
      className={cn(
        "relative block shrink-0 overflow-hidden rounded-[3px]",
        className,
        palette.tile
      )}
      style={{ perspective: "6em" }}
    >
      {/* Static halves: the top already shows the incoming character, the bottom still the old one.
          Under reduced motion the pair fades in whenever the character changes. */}
      <span
        key={reduce ? tile.seq : "static"}
        className="absolute inset-0"
        style={reduce && tile.seq > 0 ? { animation: "sfb-fade 150ms ease-out both" } : undefined}
      >
        <Half pos="top" char={tile.next ?? tile.char} edge={palette.edge} />
        <Half pos="bottom" char={tile.char} edge={palette.edge} />
      </span>
      {flipping ? (
        <React.Fragment key={tile.seq}>
          <Half
            pos="top"
            char={tile.char}
            edge={palette.edge}
            face
            style={{
              animation: `sfb-top ${half} ease-in both`,
              transformOrigin: "50% 100%",
              backfaceVisibility: "hidden",
            }}
          />
          <Half
            pos="bottom"
            char={tile.next ?? ""}
            edge={palette.edge}
            face
            style={{
              animation: `sfb-bottom ${half} ease-out ${half} both`,
              transformOrigin: "50% 0%",
              backfaceVisibility: "hidden",
            }}
          />
        </React.Fragment>
      ) : null}
      {/* The hinge: a hairline of the button's own colour where the two flaps meet. */}
      <span
        className={cn(
          "pointer-events-none absolute inset-x-0 top-1/2 z-20 h-px -translate-y-1/2",
          palette.hinge
        )}
      />
    </span>
  )
})

function Half({
  pos,
  char,
  edge,
  style,
  face,
}: {
  pos: "top" | "bottom"
  char: string
  edge: string
  style?: React.CSSProperties
  face?: boolean
}) {
  return (
    <span
      className={cn(
        "absolute inset-x-0 block h-1/2 overflow-hidden",
        pos === "top" ? "top-0" : "bottom-0",
        face && "z-10"
      )}
      style={style}
    >
      {/* A highlight along the top edge of each flap is what makes a flat rectangle read as a moving part. */}
      <span
        className={cn("absolute inset-x-0 top-0 h-px", edge, pos === "bottom" && "opacity-40")}
      />
      <span
        className={cn(
          "absolute inset-x-0 flex h-[200%] items-center justify-center leading-none",
          pos === "top" ? "top-0" : "bottom-0"
        )}
      >
        {char}
      </span>
    </span>
  )
}

export default SplitFlapButton
