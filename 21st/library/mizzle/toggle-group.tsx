"use client"

import * as React from "react"
import { Toggle } from "@base-ui/react/toggle"
import { ToggleGroup as Base } from "@base-ui/react/toggle-group"

import { cn } from "@/lib/utils"

type Styled<T extends React.ElementType> = Omit<
  React.ComponentProps<T>,
  "className"
> & { className?: string }

export type ToggleGroupShape = "rounded" | "pill"

const ShapeContext = React.createContext<ToggleGroupShape>("rounded")
const LastContext = React.createContext<unknown>(undefined)

export type ToggleGroupProps = Styled<typeof Base> & {
  shape?: ToggleGroupShape
}

export function ToggleGroup({
  shape = "rounded",
  className,
  children,
  style,
  onValueChange,
  ...props
}: ToggleGroupProps) {
  const anchor = `--tg-${React.useId().replace(/[^\w-]/g, "")}`
  const [last, setLast] = React.useState<unknown>()
  const pressed = React.useRef<readonly unknown[]>(
    props.value ?? props.defaultValue ?? []
  )

  return (
    <ShapeContext.Provider value={shape}>
      <LastContext.Provider value={last}>
        <Base
          onValueChange={(next, details) => {
            setLast(next.length === 0 ? pressed.current[0] : undefined)
            pressed.current = next
            onValueChange?.(next, details)
          }}
          className={cn(
            "group/tg relative inline-flex items-center gap-0.5 data-[orientation=vertical]:flex-col",
            className
          )}
          style={
            {
              ...(typeof style === "object" ? style : null),
              "--tg": anchor,
            } as React.CSSProperties
          }
          {...props}
        >
          {!props.multiple && (
            <span
              aria-hidden
              className={cn(
                "pointer-events-none absolute hidden bg-foreground/[0.08] supports-[anchor-name:--a]:block",
                shape === "pill"
                  ? "rounded-full"
                  : "rounded-[max(0px,calc(var(--radius-control,10px)_-_2px))]",
                "[position-anchor:var(--tg)] [top:anchor(top)] [right:anchor(right)] [bottom:anchor(bottom)] [left:anchor(left)] opacity-0 group-has-data-pressed/tg:opacity-100",
                "[transition:opacity_150ms_ease-out] group-has-data-pressed/tg:[transition:top_300ms_cubic-bezier(0.4,0,0.2,1),right_300ms_cubic-bezier(0.4,0,0.2,1),bottom_300ms_cubic-bezier(0.4,0,0.2,1),left_300ms_cubic-bezier(0.4,0,0.2,1),opacity_150ms_ease-out] motion-reduce:transition-none!"
              )}
            />
          )}
          {children}
        </Base>
      </LastContext.Provider>
    </ShapeContext.Provider>
  )
}

export type ToggleGroupItemProps = Styled<typeof Toggle> & {
  icon?: boolean
}

export function ToggleGroupItem({
  icon = false,
  className,
  ...props
}: ToggleGroupItemProps) {
  const shape = React.useContext(ShapeContext)
  const last = React.useContext(LastContext)
  return (
    <Toggle
      data-last={last !== undefined && last === props.value ? "" : undefined}
      className={cn(
        "relative inline-flex h-8 shrink-0 cursor-pointer touch-manipulation items-center justify-center gap-1.5 text-[13px] leading-5 font-medium tracking-[-0.006em] whitespace-nowrap text-muted-foreground select-none [-webkit-tap-highlight-color:transparent]",
        icon ? "w-8 [&_svg]:size-4" : "px-2.5 [&_svg]:size-3.5",
        shape === "pill"
          ? "rounded-full"
          : "rounded-[max(0px,calc(var(--radius-control,10px)_-_2px))]",
        "[transition:background-color_150ms_ease-out,color_150ms_ease-out,scale_200ms_cubic-bezier(0.22,1,0.36,1)] active:scale-[0.94] active:[transition:background-color_150ms_ease-out,color_150ms_ease-out,scale_100ms_ease-out] motion-reduce:transition-none motion-reduce:active:scale-100",
        "hover:bg-foreground/[0.06] hover:text-foreground",
        "data-pressed:text-foreground data-last:[anchor-name:var(--tg)] data-pressed:[anchor-name:var(--tg)]",
        "group-data-multiple/tg:data-pressed:bg-foreground/[0.08] not-supports-[anchor-name:--a]:data-pressed:bg-foreground/[0.08]",
        "supports-[anchor-name:--a]:group-not-data-multiple/tg:data-pressed:hover:bg-transparent",
        "outline-2 -outline-offset-2 outline-transparent focus-visible:outline-ring",
        "data-disabled:cursor-not-allowed data-disabled:opacity-40 data-disabled:hover:bg-transparent",
        className
      )}
      {...props}
    />
  )
}
