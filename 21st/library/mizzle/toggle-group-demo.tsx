"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import {
  ToggleGroup,
  ToggleGroupItem,
} from "@/components/mizzle/primitives/toggle-group"

const ICON = {
  viewBox: "0 0 16 16",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
} as const

const ALIGN = [
  {
    value: "left",
    label: "Align left",
    path: "M2.75 4h10.5M2.75 8h6.5M2.75 12h8.5",
  },
  {
    value: "center",
    label: "Align centre",
    path: "M2.75 4h10.5M4.75 8h6.5M3.75 12h8.5",
  },
  {
    value: "right",
    label: "Align right",
    path: "M2.75 4h10.5M6.75 8h6.5M4.75 12h8.5",
  },
] as const

const STYLE = [
  {
    value: "bold",
    label: "Bold",
    path: "M4.5 2.75h4a2.6 2.6 0 0 1 0 5.2h-4zM4.5 7.95h4.75a2.65 2.65 0 0 1 0 5.3H4.5z",
  },
  {
    value: "italic",
    label: "Italic",
    path: "M10 2.75H6.5M9.5 13.25H6M9 2.75 7 13.25",
  },
  {
    value: "underline",
    label: "Underline",
    path: "M4.75 2.75v4.5a3.25 3.25 0 0 0 6.5 0v-4.5M3.75 13.25h8.5",
  },
] as const

export default function ToggleGroupDemo() {
  const [align, setAlign] = React.useState<string[]>(["left"])
  const [style, setStyle] = React.useState<string[]>(["bold"])

  return (
    <div className="flex w-[320px] max-w-full flex-col gap-6">
      <div className="flex items-center justify-between gap-3">
        <ToggleGroup
          value={align}
          onValueChange={setAlign}
          aria-label="Alignment"
        >
          {ALIGN.map((option) => (
            <ToggleGroupItem
              key={option.value}
              icon
              value={option.value}
              aria-label={option.label}
            >
              <svg {...ICON}>
                <path d={option.path} />
              </svg>
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        <ToggleGroup
          multiple
          value={style}
          onValueChange={setStyle}
          aria-label="Text style"
        >
          {STYLE.map((option) => (
            <ToggleGroupItem
              key={option.value}
              icon
              value={option.value}
              aria-label={option.label}
            >
              <svg {...ICON}>
                <path d={option.path} />
              </svg>
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      </div>
      <p
        className={cn(
          "w-full text-[15px] leading-6 text-foreground/85",
          style.includes("bold") && "font-semibold",
          style.includes("italic") && "italic",
          style.includes("underline") && "underline underline-offset-4",
          align[0] === "center" && "text-center",
          align[0] === "right" && "text-right"
        )}
      >
        The quiet hour before the city wakes.
      </p>
    </div>
  )
}
