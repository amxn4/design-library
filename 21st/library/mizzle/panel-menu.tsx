"use client"

import * as React from "react"
import { Collapsible } from "@base-ui/react/collapsible"

import { cn } from "@/lib/utils"

export interface PanelMenuLink {
  label: string
  href: string
}

export interface PanelMenuProps extends Omit<
  React.ComponentProps<typeof Collapsible.Root>,
  "className" | "children" | "render"
> {
  logo?: React.ReactNode
  children?: React.ReactNode
  links?: PanelMenuLink[]
  locales?: string[]
  locale?: string
  defaultLocale?: string
  onLocaleChange?: (locale: string) => void
  openLabel?: string
  closeLabel?: string
  bodyHeight?: string
  accent?: string
  className?: string
  panelClassName?: string
}

const NO_LINKS: PanelMenuLink[] = []
const NO_LOCALES: string[] = []

const BODY_IN_MS = 120
const ROW_STAGGER_MS = 50
const ROW_EXIT_STAGGER_MS = 30

const GLASS =
  "rounded-[max(0px,calc(var(--radius-card,20px)_-_2px))] bg-neutral-900/80 text-white backdrop-blur-[20px] backdrop-saturate-150"
const FOCUS =
  "outline-2 outline-offset-2 outline-transparent focus-visible:outline-white/50"

const ROW = cn(
  "[transition:opacity_500ms_cubic-bezier(0.32,0.72,0,1)_var(--enter-delay),translate_500ms_cubic-bezier(0.32,0.72,0,1)_var(--enter-delay),filter_500ms_cubic-bezier(0.32,0.72,0,1)_var(--enter-delay)]",
  "starting:-translate-y-[10px] starting:opacity-0 starting:blur-[6px]",
  "group-data-ending-style/panels:opacity-0 group-data-ending-style/panels:blur-[4px] group-data-ending-style/panels:[transition:opacity_150ms_ease-in_var(--out),filter_150ms_ease-in_var(--out)]",
  "motion-reduce:transition-none"
)

export function PanelMenu({
  logo,
  children,
  links = NO_LINKS,
  locales = NO_LOCALES,
  locale: controlledLocale,
  defaultLocale,
  onLocaleChange,
  openLabel = "Menu",
  closeLabel = "Close",
  bodyHeight = "min(58vh, 520px)",
  accent,
  className,
  panelClassName,
  ...props
}: PanelMenuProps) {
  const [ownLocale, setOwnLocale] = React.useState(defaultLocale ?? locales[0])
  const locale = controlledLocale ?? ownLocale
  const at = Math.max(0, locales.indexOf(locale ?? ""))

  const rows = [
    links.length > 0 && (
      <nav
        key="links"
        aria-label="Links"
        className="flex items-center justify-between px-5 py-4 text-[13px]"
      >
        {links.map((link) => (
          <a
            key={link.href + link.label}
            href={link.href}
            className={cn(
              "rounded-[max(0px,calc(var(--radius-small,6px)_-_2px))] text-white/50 [transition:color_150ms_ease-out,outline-color_150ms_ease-out] hover:text-white",
              FOCUS
            )}
          >
            {link.label}
          </a>
        ))}
      </nav>
    ),
    locales.length > 0 && (
      <div
        key="locales"
        role="group"
        aria-label="Language"
        className="relative m-1.5 grid auto-cols-fr grid-flow-col"
      >
        <span
          aria-hidden
          className="pointer-events-none absolute inset-y-0 left-0 rounded-[var(--radius-menu,12px)] bg-white/[0.08] [transition:translate_300ms_cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none"
          style={{
            width: `${100 / locales.length}%`,
            translate: `${at * 100}% 0`,
          }}
        />
        {locales.map((code) => {
          const active = code === locale
          return (
            <button
              key={code}
              type="button"
              aria-pressed={active}
              onClick={() => {
                if (controlledLocale === undefined) setOwnLocale(code)
                onLocaleChange?.(code)
              }}
              style={{ color: active ? accent : undefined }}
              className={cn(
                "relative h-9 cursor-pointer rounded-[var(--radius-menu,12px)] text-[13px] font-medium [transition:color_200ms_ease-out,outline-color_150ms_ease-out]",
                active ? "text-white" : "text-white/45 hover:text-white/80",
                FOCUS
              )}
            >
              {code}
            </button>
          )
        })}
      </div>
    ),
  ].filter(Boolean) as React.ReactElement[]

  return (
    <Collapsible.Root
      className={cn("flex w-full max-w-[408px] flex-col gap-2", className)}
      {...props}
    >
      <div
        className={cn(
          GLASS,
          "flex h-[60px] items-center justify-between pr-2 pl-5",
          panelClassName
        )}
      >
        <div className="flex min-w-0 items-center">{logo}</div>
        <Collapsible.Trigger
          className={cn(
            "group/toggle flex h-10 cursor-pointer touch-manipulation items-center gap-2.5 rounded-[var(--radius-menu,12px)] pr-3.5 pl-3 text-[13px] font-medium text-white/85 [transition:scale_400ms_cubic-bezier(0.22,1,0.36,1),background-color_150ms_ease-out,color_150ms_ease-out,outline-color_150ms_ease-out] hover:bg-white/[0.06] hover:text-white active:scale-[0.97] active:[transition:scale_100ms_ease-out] motion-reduce:transition-none",
            FOCUS
          )}
        >
          <span className="h-5 overflow-hidden">
            <span className="grid [transition:translate_300ms_cubic-bezier(0.32,0.72,0,1)] group-data-panel-open/toggle:-translate-y-1/2 motion-reduce:transition-none">
              <span className="flex h-5 items-center justify-end group-data-panel-open/toggle:invisible">
                {openLabel}
              </span>
              <span className="invisible flex h-5 items-center justify-end group-data-panel-open/toggle:visible">
                {closeLabel}
              </span>
            </span>
          </span>
          <span aria-hidden className="relative size-3.5">
            <span className="absolute inset-x-0 top-1/2 -mt-[0.75px] h-[1.5px] -translate-y-[3px] rounded-full bg-current [transition:translate_300ms_cubic-bezier(0.32,0.72,0,1),rotate_300ms_cubic-bezier(0.32,0.72,0,1)] group-data-panel-open/toggle:translate-y-0 group-data-panel-open/toggle:rotate-45 motion-reduce:transition-none" />
            <span className="absolute inset-x-0 top-1/2 -mt-[0.75px] h-[1.5px] translate-y-[3px] rounded-full bg-current [transition:translate_300ms_cubic-bezier(0.32,0.72,0,1),rotate_300ms_cubic-bezier(0.32,0.72,0,1)] group-data-panel-open/toggle:translate-y-0 group-data-panel-open/toggle:-rotate-45 motion-reduce:transition-none" />
          </span>
        </Collapsible.Trigger>
      </div>

      <Collapsible.Panel
        className={cn(
          "group/panels flex flex-col gap-2",
          "[transition:visibility_400ms_linear] data-ending-style:invisible motion-reduce:transition-none"
        )}
      >
        <div
          style={{ height: bodyHeight }}
          className={cn(
            GLASS,
            "relative flex items-center justify-center overflow-hidden",
            "[clip-path:inset(0_0_0_0_round_18px)] [transition:clip-path_500ms_cubic-bezier(0.32,0.72,0,1)] starting:[clip-path:inset(0_0_100%_0_round_18px)]",
            "group-data-ending-style/panels:[clip-path:inset(0_0_100%_0_round_18px)] group-data-ending-style/panels:[transition:clip-path_350ms_cubic-bezier(0.32,0.72,0,1)_60ms]",
            "motion-reduce:transition-none",
            panelClassName
          )}
        >
          {children}
        </div>
        {rows.map((row, index) => (
          <div
            key={row.key}
            className={cn(GLASS, ROW, panelClassName)}
            style={
              {
                "--enter-delay": `${BODY_IN_MS + index * ROW_STAGGER_MS}ms`,
                "--out": `${(rows.length - 1 - index) * ROW_EXIT_STAGGER_MS}ms`,
              } as React.CSSProperties
            }
          >
            {row}
          </div>
        ))}
      </Collapsible.Panel>
    </Collapsible.Root>
  )
}
