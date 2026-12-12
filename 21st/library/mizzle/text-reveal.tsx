"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import {
  countChars,
  staggerOrder,
  useLineIndex,
  useSplitText,
  type StaggerFrom,
} from "@/components/mizzle/text/split-text"
import { useEntrance } from "@/hooks/use-entrance"
import { useMergedRef } from "@/hooks/use-merged-ref"

export type TextRevealEffect = "rise" | "fade" | "blur" | "mask"

export interface TextRevealProps extends Omit<
  React.HTMLAttributes<HTMLElement>,
  "children"
> {
  children: string
  effect?: TextRevealEffect
  by?: "chars" | "words" | "lines"
  stagger?: number
  delay?: number
  duration?: number
  from?: StaggerFrom
  inView?: boolean
  once?: boolean
  as?: "p" | "span" | "h1" | "h2" | "h3" | "div"
  ref?: React.Ref<HTMLElement>
}

const PRESETS: Record<TextRevealEffect, string> = {
  rise: "[--reveal-y:0.35em] [--reveal-blur:0.1em] [--reveal-from:0]",
  fade: "[--reveal-y:0em] [--reveal-blur:0em] [--reveal-from:0]",
  blur: "[--reveal-y:0em] [--reveal-blur:0.35em] [--reveal-from:0]",
  mask: "[--reveal-y:110%] [--reveal-blur:0em] [--reveal-from:1]",
}

const PIECE = cn(
  "inline-block translate-y-(--reveal-y) opacity-(--reveal-from) blur-(--reveal-blur)",
  "[transition:opacity_200ms_linear,translate_0s_linear_200ms,filter_0s_linear_200ms]",
  "group-data-shown/reveal:translate-y-0 group-data-shown/reveal:opacity-100 group-data-shown/reveal:blur-[0px]",
  "group-data-shown/reveal:transition-[opacity,translate,filter] group-data-shown/reveal:delay-(--reveal-delay) group-data-shown/reveal:duration-(--reveal-duration) group-data-shown/reveal:ease-[cubic-bezier(0.22,1,0.36,1)]",
  "motion-reduce:translate-y-0 motion-reduce:blur-[0px]"
)

export function TextReveal({
  children,
  effect = "rise",
  by = "words",
  stagger = 0.04,
  delay = 0,
  duration = 0.5,
  from = "first",
  inView = true,
  once = true,
  as: Tag = "p",
  className,
  style,
  ref: forwardedRef,
  ...props
}: TextRevealProps) {
  const ref = React.useRef<HTMLElement>(null)
  const mergedRef = useMergedRef(ref, forwardedRef)
  const measureRef = React.useRef<HTMLSpanElement>(null)
  const words = useSplitText(children)
  const unit = effect === "mask" ? "lines" : by
  const needsLines = unit === "lines"
  const [lines, setLines] = React.useState<string[][] | null>(null)

  useLineIndex(measureRef, [children, needsLines])
  React.useLayoutEffect(() => {
    if (!needsLines) return
    const copy = measureRef.current
    if (!copy) return
    const group = () => {
      const grouped: string[][] = []
      for (const el of copy.querySelectorAll<HTMLElement>("[data-word]")) {
        const line = Number(el.style.getPropertyValue("--line") || 0)
        ;(grouped[line] ??= []).push(el.textContent ?? "")
      }
      setLines((prev) =>
        JSON.stringify(prev) === JSON.stringify(grouped) ? prev : grouped
      )
    }
    group()
    const observer = new ResizeObserver(group)
    observer.observe(copy)
    return () => observer.disconnect()
  }, [children, needsLines])

  const shown = useEntrance(ref, {
    inView,
    once,
    ready: !needsLines || lines !== null,
  })

  const total =
    unit === "chars"
      ? countChars(words)
      : unit === "words"
        ? words.length
        : (lines?.length ?? 1)

  const piece = (i: number, text: React.ReactNode, extra?: string) => (
    <span
      key={i}
      className={cn(PIECE, extra)}
      style={
        {
          "--reveal-delay": `${delay + staggerOrder(i, total, from) * stagger}s`,
        } as React.CSSProperties
      }
    >
      {text}
    </span>
  )

  const wordsMarkup = (animated: boolean) =>
    words.map((word, w) => (
      <React.Fragment key={w}>
        {w > 0 && " "}
        <span aria-hidden data-word className="inline-block whitespace-nowrap">
          {!animated
            ? word.text
            : unit === "chars"
              ? word.chars.map((char) => piece(char.index, char.text))
              : piece(word.index, word.text)}
        </span>
      </React.Fragment>
    ))

  return (
    <Tag
      ref={mergedRef}
      aria-label={children}
      data-shown={shown ? "" : undefined}
      className={cn(
        "group/reveal",
        PRESETS[effect],
        needsLines && "relative",
        className
      )}
      style={
        { "--reveal-duration": `${duration}s`, ...style } as React.CSSProperties
      }
      {...(props as object)}
    >
      {needsLines ? (
        <>
          <span
            ref={measureRef}
            aria-hidden
            className="pointer-events-none invisible absolute inset-0"
          >
            {wordsMarkup(false)}
          </span>
          {lines ? (
            lines.map((line, l) => (
              <span
                key={l}
                aria-hidden
                className={cn(
                  "block",
                  effect === "mask" &&
                    "-my-[0.2em] [mask-image:linear-gradient(to_bottom,#000_calc(100%-0.2em),transparent)] py-[0.2em]"
                )}
              >
                {piece(l, line.join(" "), "block")}
              </span>
            ))
          ) : (
            <span aria-hidden className="invisible">
              {children}
            </span>
          )}
        </>
      ) : (
        wordsMarkup(true)
      )}
    </Tag>
  )
}
