"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

export interface CopyButtonProps extends Omit<
  React.ComponentProps<"button">,
  "value" | "onCopy"
> {
  value: string
  onCopy?: (value: string) => void
  label?: string
  copiedLabel?: string
}

const RESET_MS = 1500

const LAYER =
  "col-start-1 row-start-1 size-4 scale-75 opacity-0 blur-[2px] transition-[opacity,filter,scale] duration-150 ease-[cubic-bezier(0.4,0,1,1)] motion-reduce:transition-none"

export function CopyButton({
  value,
  onCopy,
  label,
  copiedLabel = "Copied",
  className,
  children,
  onClick,
  ...props
}: CopyButtonProps) {
  const [copied, setCopied] = React.useState(false)
  const timer = React.useRef(0)

  React.useEffect(() => () => window.clearTimeout(timer.current), [])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value)
    } catch {
      window.clearTimeout(timer.current)
      setCopied(false)
      return
    }
    setCopied(true)
    onCopy?.(value)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setCopied(false), RESET_MS)
  }

  return (
    <span
      data-copied={copied ? "" : undefined}
      className="group/copy relative inline-flex"
    >
      <button
        type="button"
        aria-label={label ?? (children ? undefined : "Copy")}
        className={cn(
          "relative inline-flex h-8 shrink-0 cursor-pointer touch-manipulation items-center justify-center gap-1.5 rounded-full bg-foreground/[0.06] text-[13px] leading-none font-medium tracking-[-0.006em] whitespace-nowrap text-foreground select-none [-webkit-tap-highlight-color:transparent]",
          children ? "px-4" : "w-8",
          "outline-2 outline-offset-0 outline-transparent focus-visible:outline-offset-2 focus-visible:outline-ring",
          "[transition:scale_400ms_cubic-bezier(0.22,1,0.36,1),background-color_150ms_ease-out,color_150ms_ease-out,outline-color_150ms_ease-out,outline-offset_150ms_ease-out,opacity_150ms_ease-out]",
          "hover:bg-foreground/[0.09] active:scale-[0.97] active:bg-foreground/[0.13] active:[transition:scale_100ms_ease-out,background-color_100ms_ease-out]",
          "disabled:pointer-events-none disabled:opacity-45 motion-reduce:transition-none motion-reduce:active:scale-100",
          className
        )}
        onClick={(event) => {
          onClick?.(event)
          if (!event.defaultPrevented) void copy()
        }}
        {...props}
      >
        <span aria-hidden className="grid size-4 place-items-center">
          <svg
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={cn(
              LAYER,
              "scale-100 opacity-100 blur-[0px] delay-[50ms] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)]",
              "group-data-copied/copy:scale-75 group-data-copied/copy:opacity-0 group-data-copied/copy:blur-[2px] group-data-copied/copy:delay-0 group-data-copied/copy:duration-150 group-data-copied/copy:ease-[cubic-bezier(0.4,0,1,1)]"
            )}
          >
            <rect x="5.5" y="5.5" width="8" height="8" rx="2" />
            <path d="M10.5 5.5v-1a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v4a2 2 0 0 0 2 2h1" />
          </svg>
          <svg
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={cn(
              LAYER,
              "group-data-copied/copy:scale-100 group-data-copied/copy:opacity-100 group-data-copied/copy:blur-[0px] group-data-copied/copy:delay-[50ms] group-data-copied/copy:duration-200 group-data-copied/copy:ease-[cubic-bezier(0.22,1,0.36,1)]"
            )}
          >
            <path
              d="M3.5 8.5l3 3 6-7"
              pathLength={1}
              className="transition-[stroke-dashoffset] duration-0 [stroke-dasharray:1] [stroke-dashoffset:1] group-data-copied/copy:delay-[70ms] group-data-copied/copy:duration-300 group-data-copied/copy:ease-[cubic-bezier(0.4,0,0.2,1)] group-data-copied/copy:[stroke-dashoffset:0] motion-reduce:transition-none"
            />
          </svg>
        </span>
        {children}
      </button>
      <span
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-full mb-1.5 flex justify-center"
      >
        <span
          className={cn(
            "h-6 min-w-16 shrink-0 translate-y-1 rounded-[calc(var(--radius-small,6px)_+_1px)] text-center bg-primary px-2 text-[12px] leading-6 font-medium whitespace-nowrap text-primary-foreground opacity-0 blur-[2px]",
            "[transition:opacity_150ms_cubic-bezier(0.4,0,1,1),translate_150ms_cubic-bezier(0.4,0,1,1),filter_150ms_cubic-bezier(0.4,0,1,1)]",
            "group-data-copied/copy:translate-y-0 group-data-copied/copy:opacity-100 group-data-copied/copy:blur-[0px] group-data-copied/copy:[transition:opacity_250ms_cubic-bezier(0.22,1,0.36,1),translate_250ms_cubic-bezier(0.22,1,0.36,1),filter_250ms_cubic-bezier(0.22,1,0.36,1)]",
            "motion-reduce:translate-y-0 motion-reduce:blur-[0px] motion-reduce:transition-none"
          )}
        >
          {copiedLabel}
        </span>
      </span>
      <span role="status" aria-live="polite" className="sr-only">
        {copied ? copiedLabel : ""}
      </span>
    </span>
  )
}
