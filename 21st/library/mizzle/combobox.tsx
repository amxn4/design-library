"use client"

import * as React from "react"
import { Combobox as Base } from "@base-ui/react/combobox"

import { cn } from "@/lib/utils"
import { inputClass } from "@/components/mizzle/forms/input"

type Styled<T extends React.ElementType> = Omit<
  React.ComponentProps<T>,
  "className"
> & { className?: string }

const STYLES = `
@property --combobox-fade-top{syntax:"<length>";inherits:false;initial-value:0px}
@property --combobox-fade-bottom{syntax:"<length>";inherits:false;initial-value:0px}
@keyframes combobox-fade-top{from{--combobox-fade-top:0px}to{--combobox-fade-top:16px}}
@keyframes combobox-fade-bottom{from{--combobox-fade-bottom:16px}to{--combobox-fade-bottom:0px}}
@supports (animation-timeline:scroll()){[data-slot=combobox-list]{mask-image:linear-gradient(to bottom,transparent,#000 var(--combobox-fade-top),#000 calc(100% - var(--combobox-fade-bottom)),transparent);animation:combobox-fade-top linear both,combobox-fade-bottom linear both;animation-timeline:scroll(self),scroll(self);animation-range:0px 16px,calc(100% - 16px) 100%}}
`

type AnchorContextValue = {
  node: HTMLDivElement | null
  setNode: (node: HTMLDivElement | null) => void
  multiple: boolean
}

const PopupContext = React.createContext(false)

const AnchorContext = React.createContext<AnchorContextValue | null>(null)

export function Combobox<
  Value,
  Multiple extends boolean | undefined = false,
  Item = Value,
>(props: Base.Root.Props<Value, Multiple, Item>) {
  const [node, setNode] = React.useState<HTMLDivElement | null>(null)
  const anchor = React.useMemo(
    () => ({ node, setNode, multiple: Boolean(props.multiple) }),
    [node, props.multiple]
  )
  return (
    <AnchorContext.Provider value={anchor}>
      <Base.Root {...props} />
    </AnchorContext.Provider>
  )
}

export const ComboboxValue = Base.Value
export const ComboboxCollection = Base.Collection
export const useComboboxFilter = Base.useFilter

const fieldClass = cn(
  inputClass,
  "group/combobox flex min-h-9 items-start gap-1 p-1.5",
  "data-popup-open:shadow-[inset_0_0_0_1px_var(--ring),0_0_0_3px_color-mix(in_oklab,var(--ring)_20%,transparent)]",
  "has-focus-visible:shadow-[inset_0_0_0_1px_var(--ring),0_0_0_3px_color-mix(in_oklab,var(--ring)_20%,transparent)]",
  "data-invalid:has-focus-visible:shadow-[inset_0_0_0_1px_var(--destructive),0_0_0_3px_color-mix(in_oklab,var(--destructive)_16%,transparent)]"
)

const inputFieldClass =
  "h-6 min-w-0 flex-1 truncate bg-transparent px-1.5 text-[14px] leading-6 text-foreground outline-hidden placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:text-muted-foreground"

const touchClass =
  "relative [@media(pointer:coarse)]:after:absolute [@media(pointer:coarse)]:after:-inset-[10px] [@media(pointer:coarse)]:after:content-['']"

const buttonClass = cn(
  "flex size-6 shrink-0 cursor-default items-center justify-center rounded-[var(--radius-small,6px)] text-muted-foreground outline-none [transition:background-color_150ms_ease-out,color_150ms_ease-out,opacity_150ms_ease-out] hover:bg-foreground/[0.06] hover:text-foreground focus-visible:bg-foreground/[0.06] focus-visible:text-foreground disabled:pointer-events-none disabled:opacity-45 data-disabled:pointer-events-none data-disabled:opacity-45 motion-reduce:transition-none",
  touchClass
)

function ComboboxControls({
  showClear = true,
  showTrigger = true,
}: {
  showClear?: boolean
  showTrigger?: boolean
}) {
  return (
    <>
      {showClear && (
        <Base.Clear
          data-slot="combobox-clear"
          aria-label="Clear"
          className={cn(
            buttonClass,
            "group-data-disabled/combobox:hidden data-ending-style:opacity-0 data-starting-style:opacity-0"
          )}
        >
          <svg
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
            className="size-4"
          >
            <path d="M4.5 4.5 11.5 11.5M11.5 4.5 4.5 11.5" />
          </svg>
        </Base.Clear>
      )}
      {showTrigger && (
        <Base.Trigger
          data-slot="combobox-chevron"
          aria-label="Show options"
          className={cn(
            buttonClass,
            "[transition:background-color_150ms_ease-out,color_150ms_ease-out] group-data-popup-open/combobox:text-foreground"
          )}
        >
          <Base.Icon className="flex [transition:rotate_250ms_cubic-bezier(0.22,1,0.36,1)] group-data-popup-open/combobox:rotate-180 motion-reduce:transition-none">
            <svg
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
              className="size-4"
            >
              <path d="M4.5 6.25 8 9.75l3.5-3.5" />
            </svg>
          </Base.Icon>
        </Base.Trigger>
      )}
    </>
  )
}

export type ComboboxInputProps = Styled<typeof Base.Input> & {
  startAddon?: React.ReactNode
  showClear?: boolean
  showTrigger?: boolean
}

export function ComboboxInput({
  className,
  startAddon,
  showClear,
  showTrigger,
  ...props
}: ComboboxInputProps) {
  const inPopup = React.useContext(PopupContext)
  if (inPopup) {
    return (
      <Base.InputGroup
        data-slot="combobox-input-group"
        className={cn(
          "flex h-10 shrink-0 items-center gap-2 border-b border-foreground/[0.08] px-3",
          className
        )}
      >
        {startAddon != null && (
          <span
            data-slot="combobox-start-addon"
            className="pointer-events-none flex size-4 shrink-0 items-center justify-center text-muted-foreground [&_svg]:size-4"
          >
            {startAddon}
          </span>
        )}
        <Base.Input
          data-slot="combobox-input"
          className="h-full min-w-0 flex-1 truncate bg-transparent text-[13px] leading-none tracking-[-0.006em] text-foreground outline-hidden placeholder:text-muted-foreground"
          {...props}
        />
        <ComboboxControls
          showClear={showClear ?? false}
          showTrigger={showTrigger ?? false}
        />
      </Base.InputGroup>
    )
  }
  return (
    <Base.InputGroup
      data-slot="combobox-input-group"
      className={cn(fieldClass, "items-center", className)}
    >
      {startAddon != null && (
        <span
          data-slot="combobox-start-addon"
          className="pointer-events-none flex size-6 shrink-0 items-center justify-center text-muted-foreground [&_svg]:size-4"
        >
          {startAddon}
        </span>
      )}
      <Base.Input
        data-slot="combobox-input"
        className={cn(inputFieldClass, startAddon != null && "pl-0.5")}
        {...props}
      />
      <ComboboxControls showClear={showClear} showTrigger={showTrigger} />
    </Base.InputGroup>
  )
}

export function ComboboxTrigger({
  className,
  placeholder,
  children,
  ...props
}: Styled<typeof Base.Trigger> & { placeholder?: React.ReactNode }) {
  return (
    <Base.Trigger
      data-slot="combobox-trigger"
      className={cn(
        inputClass,
        "group/combobox-trigger flex h-9 cursor-default items-center justify-between gap-2 pr-2.5 text-left select-none data-popup-open:shadow-[inset_0_0_0_1px_var(--ring),0_0_0_3px_color-mix(in_oklab,var(--ring)_20%,transparent)]",
        className
      )}
      {...props}
    >
      {children ?? (
        <span className="truncate">
          <Base.Value
            placeholder={
              <span className="text-muted-foreground">{placeholder}</span>
            }
          />
        </span>
      )}
      <Base.Icon className="flex shrink-0 text-muted-foreground [transition:rotate_250ms_cubic-bezier(0.22,1,0.36,1),color_150ms_ease-out] group-hover/combobox-trigger:text-foreground group-data-popup-open/combobox-trigger:rotate-180 group-data-popup-open/combobox-trigger:text-foreground motion-reduce:transition-none">
        <svg
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
          className="size-4"
        >
          <path d="M4.5 6.25 8 9.75l3.5-3.5" />
        </svg>
      </Base.Icon>
    </Base.Trigger>
  )
}

export type ComboboxChipProps = Styled<typeof Base.Chip> & {
  removeLabel?: string
}

export function ComboboxChip({
  className,
  children,
  removeLabel,
  ...props
}: ComboboxChipProps) {
  return (
    <Base.Chip
      data-slot="combobox-chip"
      className={cn(
        "flex h-6 max-w-full min-w-0 items-center rounded-[var(--radius-small,6px)] bg-foreground/[0.07] pl-2 text-[13px] leading-none tracking-[-0.006em] text-foreground select-none focus-within:bg-foreground/[0.14] data-highlighted:bg-foreground/[0.14]",
        className
      )}
      {...props}
    >
      <span className="truncate leading-4">{children}</span>
      <Base.ChipRemove
        data-slot="combobox-chip-remove"
        aria-label={
          removeLabel ??
          (typeof children === "string" ? `Remove ${children}` : "Remove")
        }
        className={cn(
          "flex size-6 shrink-0 cursor-default items-center justify-center rounded-[var(--radius-small,6px)] text-muted-foreground outline-none [transition:color_150ms_ease-out] hover:text-foreground focus-visible:text-foreground motion-reduce:transition-none",
          touchClass
        )}
      >
        <svg
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
          className="size-3.5"
        >
          <path d="M4.5 4.5 11.5 11.5M11.5 4.5 4.5 11.5" />
        </svg>
      </Base.ChipRemove>
    </Base.Chip>
  )
}

function chipLabel(item: unknown) {
  if (typeof item === "string") return item
  if (item && typeof item === "object" && "label" in item)
    return String((item as { label: unknown }).label)
  return String(item)
}

export type ComboboxChipsProps<Value = string | { label: string }> = Omit<
  Styled<typeof Base.InputGroup>,
  "children"
> & {
  placeholder?: string
  children?: (item: Value, index: number) => React.ReactNode
}

export function ComboboxChips<Value = string | { label: string }>({
  className,
  placeholder,
  children,
  ref,
  ...props
}: ComboboxChipsProps<Value>) {
  const anchor = React.useContext(AnchorContext)
  return (
    <Base.InputGroup
      data-slot="combobox-chips"
      ref={(node) => {
        anchor?.setNode(node)
        if (typeof ref === "function") ref(node)
        else if (ref) ref.current = node
      }}
      className={cn(fieldClass, className)}
      {...props}
    >
      <Base.Value>
        {(value: Value[]) => (
          <Base.Chips className="flex min-w-0 flex-1 flex-wrap items-center gap-1">
            {value.map((item, index) =>
              children ? (
                <React.Fragment key={chipLabel(item)}>
                  {children(item, index)}
                </React.Fragment>
              ) : (
                <ComboboxChip key={chipLabel(item)}>
                  {chipLabel(item)}
                </ComboboxChip>
              )
            )}
            <Base.Input
              data-slot="combobox-input"
              placeholder={value.length > 0 ? undefined : placeholder}
              className={cn(inputFieldClass, "min-w-16")}
            />
          </Base.Chips>
        )}
      </Base.Value>
      <ComboboxControls />
    </Base.InputGroup>
  )
}

export function ComboboxContent({
  className,
  sideOffset = 6,
  align,
  children,
  ...props
}: Styled<typeof Base.Popup> & {
  sideOffset?: number
  align?: "start" | "center" | "end"
}) {
  const anchor = React.useContext(AnchorContext)
  return (
    <Base.Portal>
      <Base.Positioner
        data-slot="combobox-positioner"
        anchor={anchor?.multiple ? anchor.node : undefined}
        sideOffset={sideOffset}
        collisionPadding={{ top: 5, right: 0, bottom: 5, left: 0 }}
        align={align}
        className="z-50 outline-none select-none"
      >
        <Base.Popup
          data-slot="combobox-content"
          className={cn(
            "flex max-h-[min(var(--available-height),344px)] w-(--anchor-width) max-w-(--available-width) origin-(--transform-origin) flex-col overflow-hidden rounded-[var(--radius-menu,12px)] bg-[color-mix(in_oklab,var(--foreground)_6%,var(--background))] dark:bg-[color-mix(in_oklab,var(--foreground)_10%,var(--background))] text-popover-foreground outline-hidden",
            "[transition:opacity_250ms_cubic-bezier(0.22,1,0.36,1),scale_250ms_cubic-bezier(0.22,1,0.36,1)]",
            "data-starting-style:scale-[0.97] data-starting-style:opacity-0",
            "data-ending-style:scale-[0.99] data-ending-style:opacity-0 data-ending-style:[transition:opacity_150ms_cubic-bezier(0.22,1,0.36,1),scale_150ms_cubic-bezier(0.22,1,0.36,1)]",
            "motion-reduce:transition-none",
            className
          )}
          {...props}
        >
          <style href="mizzle-combobox" precedence="default">
            {STYLES}
          </style>
          <PopupContext.Provider value>{children}</PopupContext.Provider>
        </Base.Popup>
      </Base.Positioner>
    </Base.Portal>
  )
}

export function ComboboxList({
  className,
  ...props
}: Styled<typeof Base.List>) {
  return (
    <Base.List
      data-slot="combobox-list"
      className={cn(
        "min-h-0 flex-1 [scrollbar-color:color-mix(in_oklab,var(--foreground)_20%,transparent)_transparent] [scrollbar-width:thin] scroll-py-4 overflow-y-auto overscroll-contain p-1 outline-none empty:p-0",
        className
      )}
      {...props}
    />
  )
}

export function ComboboxEmpty({
  className,
  ...props
}: Styled<typeof Base.Empty>) {
  return (
    <Base.Empty
      data-slot="combobox-empty"
      className={cn(
        "not-empty:m-1 not-empty:flex not-empty:h-8 not-empty:items-center not-empty:px-2 text-[13px] leading-4 tracking-[-0.006em] text-foreground/65 dark:text-muted-foreground",
        className
      )}
      {...props}
    />
  )
}

export function ComboboxStatus({
  className,
  ...props
}: Styled<typeof Base.Status>) {
  return (
    <Base.Status
      data-slot="combobox-status"
      className={cn(
        "not-empty:m-1 not-empty:flex not-empty:h-8 not-empty:items-center not-empty:px-2 text-[13px] leading-4 tracking-[-0.006em] text-foreground/65 dark:text-muted-foreground",
        className
      )}
      {...props}
    />
  )
}

export function ComboboxGroup({
  className,
  ...props
}: Styled<typeof Base.Group>) {
  return (
    <Base.Group
      data-slot="combobox-group"
      className={cn("not-first:mt-1", className)}
      {...props}
    />
  )
}

export function ComboboxGroupLabel({
  className,
  ...props
}: Styled<typeof Base.GroupLabel>) {
  return (
    <Base.GroupLabel
      data-slot="combobox-group-label"
      className={cn(
        "flex h-7 items-center px-2 text-[12px] text-foreground/65 dark:text-muted-foreground select-none",
        className
      )}
      {...props}
    />
  )
}

export function ComboboxSeparator({
  className,
  ...props
}: Styled<typeof Base.Separator>) {
  return (
    <Base.Separator
      data-slot="combobox-separator"
      className={cn("mx-2 my-1 h-px bg-foreground/[0.08]", className)}
      {...props}
    />
  )
}

export function ComboboxItem({
  className,
  children,
  ...props
}: Styled<typeof Base.Item>) {
  return (
    <Base.Item
      data-slot="combobox-item"
      className={cn(
        "grid h-8 cursor-default grid-cols-[minmax(0,1fr)_16px] items-center gap-2 rounded-[max(0px,calc(var(--radius-menu,12px)_-_4px))] px-2 text-[13px] leading-none tracking-[-0.006em] text-foreground/85 outline-none select-none forced-colors:outline-2 forced-colors:-outline-offset-2 forced-colors:data-highlighted:outline-solid",
        "data-disabled:pointer-events-none data-disabled:opacity-45 data-highlighted:bg-foreground/[0.06] data-highlighted:text-foreground data-selected:font-medium data-selected:text-foreground",
        className
      )}
      {...props}
    >
      <span className="truncate leading-4">{children}</span>
      <Base.ItemIndicator
        data-slot="combobox-item-indicator"
        className="col-start-2 flex text-foreground"
      >
        <svg
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
          className="size-4"
        >
          <path d="M3.5 8.25 6.5 11.25 12.5 4.75" />
        </svg>
      </Base.ItemIndicator>
    </Base.Item>
  )
}
