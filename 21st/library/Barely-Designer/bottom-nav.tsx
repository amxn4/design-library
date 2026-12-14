"use client"

import { Pill, House, Stethoscope } from "@phosphor-icons/react"
import { Tabs, TabsIndicator, TabsList, TabsPanel, TabsTab, TabsTabIcon } from "@ui-sdk/react/tabs"
import { clsx, type ClassValue } from "clsx"
import * as React from "react"
import { twMerge } from "tailwind-merge"

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export type BottomNavItem = {
  value: string
  label: string
  icon: React.ComponentType<{ weight?: "regular" | "fill"; className?: string; "aria-hidden"?: boolean }>
  content: string
}

export const defaultItems: BottomNavItem[] = [
  { value: "home", label: "Home", icon: House, content: "Good morning. 2 medicines due today." },
  { value: "medicines", label: "Medicines", icon: Pill, content: "Metformin 500 mg at 8:00. Vitamin D at 20:00." },
  { value: "check-ups", label: "Check ups", icon: Stethoscope, content: "Next visit: Dr. Rao, Friday at 10:30." },
]

// Ease-out with no overshoot; instant under prefers-reduced-motion.
const calm = "duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none"

export function BottomNav({
  items = defaultItems,
  className,
  value,
  onValueChange,
}: {
  items?: BottomNavItem[]
  className?: string
  value?: string
  onValueChange?: (value: string | null) => void
}) {
  return (
    <Tabs
      value={value}
      onValueChange={onValueChange}
      defaultValue={items[0].value}
      className={cn("relative flex h-full w-full flex-col overflow-hidden font-sans", className)}
    >
      <div className="flex-1 overflow-y-auto px-6 pt-16 pb-32">
        {items.map(({ value, label, content }) => (
          <TabsPanel
            key={value}
            value={value}
            className={cn("transition data-starting-style:translate-y-2 data-starting-style:opacity-0", calm)}
          >
            <h2 className="m-0 text-3xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">{label}</h2>
            <p className="mt-3 text-base text-zinc-600 dark:text-zinc-400">{content}</p>
          </TabsPanel>
        ))}
      </div>
      <TabsList
        aria-label="Primary"
        className="absolute inset-x-5 bottom-[max(1.75rem,calc(env(safe-area-inset-bottom)+0.5rem))] flex rounded-full border border-zinc-200 bg-white/80 p-1.5 shadow-lg shadow-zinc-900/10 backdrop-blur-xl dark:border-zinc-800 dark:bg-zinc-900/80"
      >
        {items.map(({ value, label, icon: Icon }) => (
          <TabsTab
            key={value}
            value={value}
            className="group relative z-10 flex min-h-12 flex-1 cursor-pointer flex-col items-center gap-0.5 rounded-full border-0 bg-transparent py-2 text-[13px] leading-4 font-medium text-zinc-600 outline-none transition-colors data-selected:text-zinc-950 focus-visible:ring-2 focus-visible:ring-sky-700 dark:text-zinc-400 dark:data-selected:text-white dark:focus-visible:ring-sky-400"
          >
            <TabsTabIcon
              className={cn(
                "relative size-6 transition-transform group-active:scale-95 group-data-selected:-translate-y-0.5",
                calm,
              )}
            >
              <Icon aria-hidden className="absolute inset-0 size-6 transition-opacity group-data-selected:opacity-0" />
              <Icon
                aria-hidden
                weight="fill"
                className="absolute inset-0 size-6 opacity-0 transition-opacity group-data-selected:opacity-100"
              />
            </TabsTabIcon>
            {label}
          </TabsTab>
        ))}
        <TabsIndicator
          className={cn(
            "absolute top-(--active-tab-top) left-(--active-tab-left) h-(--active-tab-height) w-(--active-tab-width) rounded-full bg-zinc-900/[0.07] transition-[left,width] data-[activation-direction=none]:transition-none dark:bg-white/10",
            calm,
          )}
        />
      </TabsList>
    </Tabs>
  )
}

export default BottomNav
