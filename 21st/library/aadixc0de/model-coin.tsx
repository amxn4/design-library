"use client"

// From chatcn, chat, voice and agent UI for shadcn: https://chatcn.dev

import * as React from "react"
import { cn } from "@/lib/utils"

/** chatcn theme variables and utilities this file uses, light and dark. */
const CHATCN_CSS = ":root{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-amber:oklch(0.555 0.125 60);--chatcn-amber-bg:oklch(0.975 0.028 85);--chatcn-amber-border:oklch(0.890 0.075 80);--chatcn-bg:var(--background, oklch(1 0 0));--chatcn-blue:oklch(0.550 0.180 258);--chatcn-blue-bg:oklch(0.970 0.016 250);--chatcn-blue-border:oklch(0.880 0.055 255);--chatcn-border:var(--border, var(--chatcn-gray-400));--chatcn-card:var(--card, oklch(1 0 0));--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-gray-100:oklch(0.970 0 0);--chatcn-gray-1000:oklch(0.145 0 0);--chatcn-gray-400:oklch(0.910 0 0);--chatcn-gray-700:oklch(0.700 0 0);--chatcn-gray-800:oklch(0.525 0 0);--chatcn-green:oklch(0.530 0.130 150);--chatcn-green-bg:oklch(0.970 0.024 155);--chatcn-green-border:oklch(0.880 0.065 155);--chatcn-primary:var(--primary, var(--chatcn-gray-1000));--chatcn-primary-fg:var(--primary-foreground, var(--chatcn-bg));--chatcn-purple:oklch(0.530 0.190 300);--chatcn-purple-bg:oklch(0.972 0.018 300);--chatcn-purple-border:oklch(0.890 0.055 300);--chatcn-radius-lg:12px;--chatcn-radius-md:8px;--chatcn-radius-xl:16px;--chatcn-red:var(--destructive, oklch(0.560 0.200 27));--chatcn-red-bg:oklch(0.970 0.016 20);--chatcn-red-border:oklch(0.890 0.055 20);--chatcn-shadow-lg:0 0 0 1px oklch(0 0 0 / 0.06), 0 4px 8px -2px oklch(0 0 0 / 0.06), 0 16px 32px -8px oklch(0 0 0 / 0.12);--chatcn-shadow-xs:0 0 0 1px oklch(0 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.04);--chatcn-teal:oklch(0.540 0.095 195);--chatcn-teal-bg:oklch(0.972 0.018 195);--chatcn-teal-border:oklch(0.880 0.045 195)}.dark{--chatcn-accent:var(--primary, var(--chatcn-gray-1000));--chatcn-amber:oklch(0.800 0.140 74);--chatcn-amber-bg:oklch(0.780 0.150 74 / 0.12);--chatcn-amber-border:oklch(0.780 0.150 74 / 0.32);--chatcn-bg:var(--background, oklch(0.145 0 0));--chatcn-blue:oklch(0.710 0.140 252);--chatcn-blue-bg:oklch(0.690 0.150 252 / 0.14);--chatcn-blue-border:oklch(0.690 0.150 252 / 0.36);--chatcn-border:var(--border, var(--chatcn-gray-400));--chatcn-card:var(--card, oklch(0.175 0 0));--chatcn-fg:var(--foreground, var(--chatcn-gray-1000));--chatcn-fg-faint:var(--chatcn-gray-700);--chatcn-fg-subtle:var(--chatcn-gray-800);--chatcn-fill:var(--muted, var(--chatcn-gray-100));--chatcn-gray-100:oklch(0.195 0 0);--chatcn-gray-1000:oklch(0.970 0 0);--chatcn-gray-400:oklch(0.285 0 0);--chatcn-gray-700:oklch(0.500 0 0);--chatcn-gray-800:oklch(0.620 0 0);--chatcn-green:oklch(0.760 0.150 152);--chatcn-green-bg:oklch(0.740 0.160 152 / 0.12);--chatcn-green-border:oklch(0.740 0.160 152 / 0.32);--chatcn-primary:var(--primary, var(--chatcn-gray-1000));--chatcn-primary-fg:var(--primary-foreground, var(--chatcn-bg));--chatcn-purple:oklch(0.740 0.140 305);--chatcn-purple-bg:oklch(0.700 0.160 305 / 0.14);--chatcn-purple-border:oklch(0.700 0.160 305 / 0.36);--chatcn-red:var(--destructive, oklch(0.700 0.175 22));--chatcn-red-bg:oklch(0.660 0.190 22 / 0.13);--chatcn-red-border:oklch(0.660 0.190 22 / 0.34);--chatcn-shadow-lg:0 0 0 1px oklch(1 0 0 / 0.1), inset 0 1px 0 oklch(1 0 0 / 0.05), 0 16px 32px -8px oklch(0 0 0 / 0.6);--chatcn-shadow-xs:0 0 0 1px oklch(1 0 0 / 0.08), 0 1px 2px oklch(0 0 0 / 0.4);--chatcn-teal:oklch(0.770 0.100 190);--chatcn-teal-bg:oklch(0.750 0.110 190 / 0.12);--chatcn-teal-border:oklch(0.750 0.110 190 / 0.32)}.chatcn-focus{}.chatcn-focus:focus-visible{outline: 2px solid var(--chatcn-accent); outline-offset: 2px;}"
if (typeof document !== "undefined" && !document.getElementById("chatcn-model-coin")) {
  const style = document.createElement("style")
  style.id = "chatcn-model-coin"
  style.textContent = CHATCN_CSS
  document.head.appendChild(style)
}

export type CoinTone = "blue" | "teal" | "purple" | "amber" | "green" | "red"

export interface ModelCoinModel {
  id: string
  name: string
  /** The model's mark (your provider logo). Without one, the coin shows the name's initials. */
  mark?: React.ReactNode
  /** The coin's colour. Default: one picked from the id, so each model keeps its own. */
  tone?: CoinTone
}

export interface ModelCoinProps extends Omit<React.ComponentProps<"button">, "children"> {
  model: ModelCoinModel
  /** Shown after the name, usually a chevron for the picker this opens. */
  trailing?: React.ReactNode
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

const TONES: Record<CoinTone, string> = {
  blue: "bg-(color:--chatcn-blue-bg) text-(color:--chatcn-blue) ring-(color:--chatcn-blue-border)",
  teal: "bg-(color:--chatcn-teal-bg) text-[color-mix(in_oklab,var(--chatcn-teal)_94%,var(--chatcn-fg))] ring-(color:--chatcn-teal-border)",
  purple: "bg-(color:--chatcn-purple-bg) text-(color:--chatcn-purple) ring-(color:--chatcn-purple-border)",
  amber: "bg-(color:--chatcn-amber-bg) text-(color:--chatcn-amber) ring-(color:--chatcn-amber-border)",
  green: "bg-(color:--chatcn-green-bg) text-(color:--chatcn-green) ring-(color:--chatcn-green-border)",
  red: "bg-(color:--chatcn-red-bg) text-(color:--chatcn-red) ring-(color:--chatcn-red-border)",
}

function toneOf(model: ModelCoinModel): CoinTone {
  if (model.tone) return model.tone
  const keys = Object.keys(TONES) as CoinTone[]
  let h = 0
  for (let i = 0; i < model.id.length; i++) h = (h * 31 + model.id.charCodeAt(i)) >>> 0
  return keys[h % keys.length] as CoinTone
}

function Face({ model, flipped }: { model: ModelCoinModel; flipped?: boolean }) {
  const initials = model.name
    .split(/[\s-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("")
  return (
    <span
      aria-hidden="true"
      className={cn(
        "absolute inset-0 grid place-items-center rounded-full ring-1 [backface-visibility:hidden]",
        TONES[toneOf(model)],
        "text-[0.75rem]/[1rem] overflow-hidden font-semibold [&_svg]:size-3.5",
      )}
      style={flipped ? { transform: "rotateY(180deg)" } : undefined}
    >
      {model.mark ?? <span className="text-[9px] leading-none tracking-tight">{initials}</span>}
    </span>
  )
}

/**
 * The model in use, as a coin. Switch models and the coin flips on its vertical axis, the old
 * mark on its face and the new one on its back, while the name rolls over to the new one and the
 * chip eases to its new width. Use it as the trigger of any model picker: it only animates the
 * change. Under reduced motion the mark and name swap with a fade.
 */
export function ModelCoin({ model, trailing, className, ...props }: ModelCoinProps) {
  const reduced = useReducedMotion()
  const [face, setFace] = React.useState(model)
  const [back, setBack] = React.useState<ModelCoinModel | null>(null)
  const coinRef = React.useRef<HTMLSpanElement>(null)
  const nameRef = React.useRef<HTMLSpanElement>(null)
  const width = React.useRef(0)

  if (model.id !== face.id && back?.id !== model.id) {
    // The new model goes on the back of the coin; the flip reveals it.
    setBack(model)
  }

  React.useLayoutEffect(() => {
    const coin = coinRef.current
    const name = nameRef.current
    if (!back || !coin || !name) return
    const from = width.current
    const to = name.scrollWidth
    if (reduced) {
      setFace(back)
      setBack(null)
      return
    }
    const flip = coin.animate([{ transform: "rotateY(0deg)" }, { transform: "rotateY(180deg)" }], {
      duration: 520,
      easing: "cubic-bezier(0.65, 0, 0.35, 1)",
    })
    // The name rolls: the old one lifts away, the new one rises into its place.
    name.querySelector("[data-coin-name=in]")?.animate(
      [
        { transform: "translateY(70%)", opacity: 0, filter: "blur(2px)" },
        { transform: "none", opacity: 1, filter: "blur(0)" },
      ],
      { duration: 320, delay: 80, easing: MICRO_EASE.out, fill: "backwards" },
    )
    name.querySelector("[data-coin-name=out]")?.animate(
      [
        { transform: "none", opacity: 1, filter: "blur(0)" },
        { transform: "translateY(-70%)", opacity: 0, filter: "blur(2px)" },
      ],
      { duration: 240, easing: MICRO_EASE.out, fill: "forwards" },
    )
    if (from && from !== to) {
      name.animate([{ width: `${from}px` }, { width: `${to}px` }], {
        duration: 320,
        easing: MICRO_EASE.out,
      })
    }
    flip.finished
      .then(() => {
        setFace(back)
        setBack(null)
      })
      .catch(() => {})
    return () => flip.cancel()
  }, [back, reduced])

  React.useLayoutEffect(() => {
    width.current = nameRef.current?.scrollWidth ?? 0
  })

  const showing = back ?? face
  return (
    <button
      type="button"
      data-slot="model-coin"
      className={cn(
        "chatcn-focus text-(color:--chatcn-fg) text-[0.8125rem]/[1.25rem] hover:bg-(color:--chatcn-fill) inline-flex h-8 items-center gap-2 rounded-full ps-1.5 pe-2.5 font-medium",
        "transition-colors duration-150",
        className,
      )}
      {...props}
    >
      <span className="relative size-5 shrink-0 [perspective:160px]">
        <span ref={coinRef} className="absolute inset-0 [transform-style:preserve-3d]">
          <Face model={face} />
          {back ? <Face model={back} flipped /> : null}
        </span>
      </span>
      <span ref={nameRef} className="relative inline-grid overflow-hidden whitespace-nowrap">
        <span key={showing.id} data-coin-name="in" className="col-start-1 row-start-1">
          {showing.name}
        </span>
        {back && !reduced ? (
          <span aria-hidden="true" data-coin-name="out" className="col-start-1 row-start-1">
            {face.name}
          </span>
        ) : null}
      </span>
      {trailing ? (
        <span className="text-(color:--chatcn-fg-subtle) -ms-0.5 [&_svg]:size-3.5">{trailing}</span>
      ) : null}
    </button>
  )
}

export default ModelCoin
