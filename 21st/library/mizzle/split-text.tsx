"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { useMergedRef } from "@/hooks/use-merged-ref"

export type SplitBy = "chars" | "words"

export interface SplitWord {
  text: string
  index: number
  chars: { text: string; index: number; charIndex: number }[]
}

export function splitText(text: string): SplitWord[] {
  let index = 0
  return text.split(/(\s+)/).reduce<SplitWord[]>((words, piece, i) => {
    if (i % 2 === 1 || piece === "") return words
    const chars = Array.from(piece).map((char, charIndex) => ({
      text: char,
      index: index++,
      charIndex,
    }))
    words.push({ text: piece, index: words.length, chars })
    return words
  }, [])
}

export type StaggerFrom = "first" | "last" | "center" | "random"

export function staggerOrder(i: number, n: number, from: StaggerFrom) {
  switch (from) {
    case "last":
      return n - 1 - i
    case "center":
      return Math.abs(i - (n - 1) / 2)
    case "random":
      return (i * 7919) % n
    default:
      return i
  }
}

export const countChars = (words: SplitWord[]) =>
  words.reduce((count, word) => count + word.chars.length, 0)

export function useSplitText(text: string) {
  return React.useMemo(() => splitText(text), [text])
}

export function useLineIndex<T extends HTMLElement>(
  ref: React.RefObject<T | null>,
  deps: React.DependencyList = []
) {
  React.useLayoutEffect(() => {
    const root = ref.current
    if (!root) return
    const measure = () => {
      const words = root.querySelectorAll<HTMLElement>("[data-word]")
      let line = -1
      let lastTop = Number.NaN
      for (const word of words) {
        const top = word.offsetTop
        if (top !== lastTop) {
          line++
          lastTop = top
        }
        word.style.setProperty("--line", String(line))
        for (const char of word.querySelectorAll<HTMLElement>("[data-char]")) {
          char.style.setProperty("--line", String(line))
        }
      }
      root.style.setProperty("--lines", String(line + 1))
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(root)
    return () => observer.disconnect()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}

export interface SplitTextProps extends Omit<
  React.HTMLAttributes<HTMLElement>,
  "children"
> {
  children: string
  by?: SplitBy
  as?: "p" | "span" | "h1" | "h2" | "h3" | "div"
  wordClassName?: string
  charClassName?: string
  ref?: React.Ref<HTMLElement>
}

export function SplitText({
  children,
  by = "chars",
  as: Tag = "p",
  className,
  wordClassName,
  charClassName,
  style,
  ref: forwardedRef,
  ...props
}: SplitTextProps) {
  const ref = React.useRef<HTMLElement>(null)
  const mergedRef = useMergedRef(ref, forwardedRef)
  const words = useSplitText(children)
  const total = by === "chars" ? countChars(words) : words.length
  useLineIndex(ref, [children, by])

  return (
    <Tag
      ref={mergedRef}
      aria-label={children}
      className={className}
      style={{ "--n": total, ...style } as React.CSSProperties}
      {...props}
    >
      {words.map((word, w) => (
        <React.Fragment key={w}>
          {w > 0 && " "}
          <span
            aria-hidden
            data-word
            className={cn("inline-block whitespace-nowrap", wordClassName)}
            style={
              {
                "--word": word.index,
                ...(by === "words" && { "--i": word.index }),
              } as React.CSSProperties
            }
          >
            {by === "chars"
              ? word.chars.map((char) => (
                  <span
                    key={char.index}
                    data-char
                    className={cn("inline-block", charClassName)}
                    style={
                      {
                        "--i": char.index,
                        "--char": char.charIndex,
                        "--word": word.index,
                      } as React.CSSProperties
                    }
                  >
                    {char.text}
                  </span>
                ))
              : word.text}
          </span>
        </React.Fragment>
      ))}
    </Tag>
  )
}
