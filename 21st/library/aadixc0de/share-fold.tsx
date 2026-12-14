"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { cn } from "@/lib/utils"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-bg:var(--background, oklch(1 0 0));--chatcn-bg-subtle:oklch(0.985 0 0);--chatcn-border:var(--border, var(--chatcn-gray-400));--chatcn-card:var(--card, oklch(1 0 0));--chatcn-ease-out:cubic-bezier(0.23, 1, 0.32, 1);--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-gray-900:oklch(0.440 0 0);--chatcn-green:oklch(0.530 0.130 150);--chatcn-primary:var(--primary, var(--chatcn-gray-1000));--chatcn-primary-fg:var(--primary-foreground, var(--chatcn-bg));--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-radius-lg:12px;--chatcn-radius-md:8px;--chatcn-radius-xl:16px;--chatcn-shadow-sm:0 0 0 1px oklch(0 0 0 / 0.06), 0 1px 2px -1px oklch(0 0 0 / 0.06), 0 2px 4px oklch(0 0 0 / 0.04)}.dark{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-bg:var(--background, oklch(0.145 0 0));--chatcn-bg-subtle:oklch(0.178 0 0);--chatcn-border:var(--border, var(--chatcn-gray-400));--chatcn-card:var(--card, oklch(0.175 0 0));--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-muted:var(--muted-foreground, var(--chatcn-gray-900));--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-gray-900:oklch(0.720 0 0);--chatcn-green:oklch(0.760 0.150 152);--chatcn-primary:var(--primary, var(--chatcn-gray-1000));--chatcn-primary-fg:var(--primary-foreground, var(--chatcn-bg));--chatcn-primary-hover:var(--chatcn-gray-900);--chatcn-shadow-sm:0 0 0 1px oklch(1 0 0 / 0.08), inset 0 1px 0 oklch(1 0 0 / 0.03), 0 2px 4px oklch(0 0 0 / 0.4)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}@keyframes chatcn-swap { from { opacity: 0; scale: 0.8; filter: blur(2px); } to { opacity: 1; scale: 1; filter: blur(0); } }"
if (typeof document !== "undefined" && !document.getElementById("chatcn-share-fold")) {
  const style = document.createElement("style")
  style.id = "chatcn-share-fold"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

export interface ShareFoldProps extends Omit<React.ComponentProps<"div">, "children" | "title"> {
  title: string
  /** A line or two of the conversation, shown on the card. */
  excerpt: string
  /** The share link once made. Setting it plays the fold. */
  url?: string | null
  /** Makes the link (and copies it). */
  onShare: () => void
  /** Back to the card. */
  onReset?: () => void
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

/**
 * Sharing as folding a note. The conversation sits as a small card; press Share and the card
 * folds in half like a letter, its top half turning down over the bottom, then the folded note
 * shrinks into the link it became, copied and ready to paste. The fold is the moment the
 * conversation leaves your hands; the link stays as the receipt.
 */
export function ShareFold({
  title,
  excerpt,
  url = null,
  onShare,
  onReset,
  className,
  ...props
}: ShareFoldProps) {
  const reduced = useReducedMotion()
  const cardRef = React.useRef<HTMLDivElement>(null)
  const topRef = React.useRef<HTMLDivElement>(null)
  const [stage, setStage] = React.useState<"card" | "folding" | "link">(url ? "link" : "card")
  const seen = React.useRef(url)

  React.useLayoutEffect(() => {
    const was = seen.current
    seen.current = url
    if (!url) {
      setStage("card")
      return
    }
    if (was || reduced) {
      setStage("link")
      return
    }
    setStage("folding")
    const top = topRef.current
    const card = cardRef.current
    if (!top || !card) return
    const fold = top.animate([{ transform: "rotateX(0deg)" }, { transform: "rotateX(-180deg)" }], {
      duration: 380,
      easing: "cubic-bezier(0.65, 0, 0.35, 1)",
      fill: "forwards",
    })
    const shrink = card.animate(
      [
        { transform: "none", opacity: 1, offset: 0 },
        { transform: "none", opacity: 1, offset: 0.55 },
        { transform: "translateY(6px) scale(0.5, 0.32)", opacity: 1, offset: 0.88 },
        { transform: "translateY(8px) scale(0.46, 0.28)", opacity: 0, offset: 1 },
      ],
      { duration: 600, easing: MICRO_EASE.inOut, fill: "forwards" },
    )
    shrink.finished.then(() => setStage("link")).catch(() => {})
    return () => {
      fold.cancel()
      shrink.cancel()
    }
  }, [url, reduced])

  const lines = (
    <div className="flex flex-col gap-1.5 p-4">
      <span className="text-(color:--chatcn-fg) text-[0.875rem]/[1.25rem] tracking-[-0.003em] truncate font-medium">{title}</span>
      <span className="text-(color:--chatcn-fg-muted) text-[0.8125rem]/[1.25rem] line-clamp-3 text-pretty">
        {excerpt}
      </span>
    </div>
  )

  return (
    <div
      data-slot="share-fold"
      data-stage={stage}
      className={cn("flex flex-col items-start gap-3", className)}
      {...props}
    >
      {stage !== "link" ? (
        // Keyed apart from the link, so the shrink's held end state never lands on the link.
        <div key="card" ref={cardRef} className="w-full max-w-xs origin-center [perspective:700px]">
          <div className="relative h-36">
            {/* The bottom half stays; the top half folds down over it. */}
            <div className="bg-(color:--chatcn-card) border-(color:--chatcn-border) rounded-(--chatcn-radius-xl) absolute inset-0 overflow-hidden border [clip-path:inset(50%_0_0_0)]">
              {lines}
            </div>
            <div
              ref={topRef}
              className="absolute inset-x-0 top-0 h-1/2 origin-bottom [transform-style:preserve-3d]"
            >
              <div className="bg-(color:--chatcn-card) border-(color:--chatcn-border) rounded-t-(--chatcn-radius-xl) absolute inset-0 h-[200%] overflow-hidden border [backface-visibility:hidden] [clip-path:inset(0_0_50%_0)]">
                {lines}
              </div>
              {/* The flap's back carries the link, so folding the card reveals what it became. */}
              <div className="bg-(color:--chatcn-bg-subtle) border-(color:--chatcn-border) rounded-b-(--chatcn-radius-xl) text-(color:--chatcn-fg-muted) text-[0.8125rem]/[1.25rem] absolute inset-0 flex [transform:rotateX(180deg)] items-center gap-2 border px-4 font-mono [backface-visibility:hidden]">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  className="text-(color:--chatcn-green) size-4 shrink-0"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={1.75}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M4.5 12.75L7.73 15.98A2.5 2.5 0 0 0 11.27 15.98L19.75 7.5" />
                </svg>
                <span className="truncate">{url ? url.replace(/^https?:\/\//, "") : ""}</span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div
          key="link"
          role="status"
          className="border-(color:--chatcn-border) bg-(color:--chatcn-card) shadow-(--chatcn-shadow-sm) text-[0.8125rem]/[1.25rem] rounded-(--chatcn-radius-lg) inline-flex h-10 max-w-full items-center gap-2 border ps-3 pe-1 motion-safe:animate-[chatcn-swap_260ms_var(--chatcn-ease-out)]"
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="text-(color:--chatcn-green) size-4 shrink-0"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.75}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M4.5 12.75L7.73 15.98A2.5 2.5 0 0 0 11.27 15.98L19.75 7.5" />
          </svg>
          <span className="text-(color:--chatcn-fg) truncate font-mono">
            {url?.replace(/^https?:\/\//, "")}
          </span>
          <span className="text-(color:--chatcn-fg-subtle) shrink-0">Copied</span>
          {onReset ? (
            <button
              type="button"
              onClick={onReset}
              className="chatcn-focus text-(color:--chatcn-fg-muted) hover:bg-(color:--chatcn-fill) hover:text-(color:--chatcn-fg) text-[0.75rem]/[1rem] rounded-(--chatcn-radius-md) h-8 px-3 transition-colors duration-150"
            >
              Done
            </button>
          ) : null}
        </div>
      )}
      {stage === "card" ? (
        <button
          type="button"
          onClick={onShare}
          className="chatcn-focus bg-(color:--chatcn-primary) text-(color:--chatcn-primary-fg) hover:bg-(color:--chatcn-primary-hover) rounded-(--chatcn-radius-md) text-[0.8125rem]/[1.25rem] h-8 px-3 font-medium transition-[background-color,scale] duration-150 active:scale-[0.97]"
        >
          Share conversation
        </button>
      ) : null}
    </div>
  )
}

export default ShareFold
