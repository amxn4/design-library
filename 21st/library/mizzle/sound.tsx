"use client"

import * as React from "react"
import { engine } from "@inklu/audio"

import { cn } from "@/lib/utils"

export interface SoundProps extends React.ComponentProps<"div"> {
  theme?: "default" | "soft" | "mechanical"
}

const GROUPS = [
  { label: "Input", sounds: ["tap", "click", "key-press", "hover"] },
  {
    label: "Selection",
    sounds: ["toggle-on", "toggle-off", "checkbox", "select", "deselect"],
  },
  {
    label: "Navigation",
    sounds: [
      "tab-switch",
      "expand",
      "collapse",
      "page-enter",
      "page-exit",
      "turn:forward",
      "turn:back",
    ],
  },
  {
    label: "Feedback",
    sounds: ["success", "error", "warning", "notification", "info", "deny"],
  },
  { label: "Actions", sounds: ["copy", "send", "delete", "erase", "undo"] },
  { label: "Motion", sounds: ["pop", "swoosh", "slide"] },
]

export function Sound({ theme = "default", className, ...props }: SoundProps) {
  const play = (name: string) => {
    const [sound = name, direction] = name.split(":")
    engine.prime()
    engine.setTheme(theme)
    engine.play(sound, direction)
  }

  return (
    <div
      className={cn(
        "grid grid-cols-[auto_1fr] items-baseline gap-x-5 gap-y-2.5 text-[12px] leading-4",
        className
      )}
      {...props}
    >
      {GROUPS.map((group) => (
        <React.Fragment key={group.label}>
          <span aria-hidden className="text-muted-foreground">
            {group.label}
          </span>
          <div
            role="group"
            aria-label={group.label}
            className="flex flex-wrap gap-1"
          >
            {group.sounds.map((name) => (
              <button
                key={name}
                type="button"
                onClick={() => play(name)}
                className={cn(
                  "h-7 cursor-pointer rounded-full bg-foreground/[0.05] px-2.5 font-medium text-foreground select-none",
                  "transition-[background-color,scale] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
                  "hover:bg-foreground/[0.09] active:scale-[0.96] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                )}
              >
                {name.replace(":", " ")}
              </button>
            ))}
          </div>
        </React.Fragment>
      ))}
    </div>
  )
}
