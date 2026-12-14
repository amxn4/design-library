"use client"

import * as React from "react"
import { type ComponentPropsWithoutRef } from "react"
import { flexRender, getCoreRowModel, getFilteredRowModel, getPaginationRowModel, getSortedRowModel, useReactTable, type Cell, type Column, type ColumnDef, type ColumnFiltersState, type ColumnOrderState, type ColumnPinningState, type ColumnSizingState, type OnChangeFn, type PaginationState, type Row, type RowSelectionState, type SortingState, type Table, type VisibilityState } from "@tanstack/react-table"
import { useVirtualizer } from "@tanstack/react-virtual"
import { cn } from "@/lib/utils"
import { mergeProps } from "@base-ui/react/merge-props"
import { useRender } from "@base-ui/react/use-render"
import { cva, type VariantProps } from "class-variance-authority"
import { Checkbox as CheckboxPrimitive } from "@base-ui/react/checkbox"
import { CheckboxGroup as CheckboxGroupPrimitive } from "@base-ui/react/checkbox-group"
import { Input as InputPrimitive } from "@base-ui/react/input"
import { Combobox as ComboboxPrimitive, Select as SelectPrimitive } from "@base-ui/react"
import { ArrowDown as ArrowDownIcon, ArrowUp as ArrowUpIcon, Check as CheckIcon, ChevronDown as ChevronDownIcon, ChevronLeft as ChevronLeftIcon, ChevronRight as ChevronRightIcon, ChevronsUpDown as ChevronsUpDownIcon, Download as DownloadIcon, Ellipsis as EllipsisIcon, Ellipsis as MoreHorizontalIcon, FunnelPlus as FunnelPlusIcon, RefreshRounded as RefreshIcon, Search as SearchIcon, Settings2 as Settings2Icon, X as XIcon } from "honestui/icons"
import { Menu as MenuPrimitive } from "@base-ui/react/menu"
import { Popover as PopoverPrimitive } from "@base-ui/react/popover"
import { Toolbar as ToolbarPrimitive } from "@base-ui/react/toolbar"
import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip"

// ---- inlined from registry/default/ui/button.tsx ----
// Buttons are flat. A filled variant sets --button-fill and --button-hover;
// the shared classes paint the fill, add the short contact shadow every
// raised control has, and flatten the button when it is disabled.
const FILLED = [
  "bg-[var(--button-fill)] shadow-[var(--hui-shadow-key,var(--hui-shadow-feather))]",
  "not-disabled:hover:bg-[var(--button-hover)] not-disabled:active:bg-[var(--button-hover)] data-popup-open:bg-[var(--button-hover)]",
  // Lighter than the secondary fill, so a disabled filled button does not
  // read as a secondary button.
  "disabled:bg-[var(--hui-color-background-neutral-primary)] data-disabled:bg-[var(--hui-color-background-neutral-primary)] data-disabled:not-disabled:hover:bg-[var(--hui-color-background-neutral-primary)] data-disabled:not-disabled:active:bg-[var(--hui-color-background-neutral-primary)]",
]

const buttonVariants = cva(
  [
    // Layout
    "relative inline-flex w-fit shrink-0 cursor-pointer items-center justify-center whitespace-nowrap border-0 bg-transparent outline-none select-none",
    // Label
    "[font-weight:var(--hui-font-weight-medium)]",
    // Motion: colors ease over 200ms, the press acknowledges within 100ms.
    "motion-safe:[transition:var(--hui-transition-interactive)] motion-safe:active:[transition:var(--hui-transition-pressed)] motion-safe:not-disabled:active:scale-[var(--hui-scale-pressed)] data-disabled:not-disabled:active:scale-100",
    // Focus: an accent ring, offset so it clears a filled button.
    "focus-visible:[outline:var(--hui-focus-ring)] focus-visible:outline-offset-[var(--hui-focus-ring-offset-accent)]",
    // Disabled: stays focusable for tooltips, drops its elevation. Base UI parts
    // such as ToolbarButton mark it with data-disabled, not `disabled`.
    "disabled:pointer-events-auto data-disabled:pointer-events-auto disabled:cursor-not-allowed data-disabled:cursor-not-allowed disabled:text-[var(--hui-color-foreground-base-tertiary)] data-disabled:text-[var(--hui-color-foreground-base-tertiary)] disabled:shadow-none data-disabled:shadow-none",
    // Forced colors replace fills, so the shape needs a real border.
    "forced-colors:border forced-colors:border-[ButtonText] forced-colors:disabled:border-[GrayText] forced-colors:data-disabled:border-[GrayText]",
    // Touch: an invisible layer brings every size up to a 44px target.
    "pointer-coarse:after:absolute pointer-coarse:after:size-full pointer-coarse:after:min-h-11 pointer-coarse:after:min-w-11",
    // Icons
    "[&_svg]:pointer-events-none [&_svg]:shrink-0",
  ],
  {
    variants: {
      variant: {
        // The primary action is neutral ink: near-black on the light page and
        // near-white on the dark one. It leads a dense screen without adding a
        // color. The hover tone moves 14% toward the page background, which is
        // lighter in light mode and darker in dark mode.
        default: [
          "[--button-fill:var(--hui-color-background-neutral-emphasis)] [--button-hover:color-mix(in_oklch,var(--hui-color-background-neutral-emphasis)_86%,var(--hui-color-background-base-primary))] text-[var(--hui-color-foreground-base-emphasis)]",
          ...FILLED,
        ],
        // The theme accent. Use it for the one action on a screen that should
        // stand out in color, such as a marketing call to action.
        accent: [
          "[--button-fill:var(--hui-color-background-accent-emphasis)] [--button-hover:var(--hui-color-background-accent-emphasis-hover)] text-[var(--hui-color-foreground-accent-emphasis)]",
          ...FILLED,
        ],
        // The danger fill is darkened 10% so the white label reaches 4.5:1
        // (it is 3.9:1 on the raw token).
        destructive: [
          "[--button-fill:color-mix(in_oklch,var(--hui-color-background-danger-emphasis)_90%,black)] [--button-hover:color-mix(in_oklch,var(--hui-color-background-danger-emphasis)_80%,black)] text-[var(--hui-color-foreground-danger-emphasis)]",
          ...FILLED,
          "focus-visible:[outline-color:var(--hui-color-border-danger-emphasis)]",
        ],
        // A flat tint with no elevation: one step below the outline button in
        // a row of actions.
        secondary: [
          "bg-[var(--hui-color-background-neutral-secondary)] text-[var(--hui-color-foreground-base-primary)]",
          "not-disabled:hover:bg-[var(--hui-color-background-neutral-secondary-hover)] not-disabled:active:bg-[var(--hui-color-background-neutral-secondary-hover)] data-popup-open:bg-[var(--hui-color-background-neutral-secondary-hover)]",
          "disabled:bg-[var(--hui-color-background-neutral-primary)] data-disabled:bg-[var(--hui-color-background-neutral-primary)] data-disabled:not-disabled:hover:bg-[var(--hui-color-background-neutral-primary)] data-disabled:not-disabled:active:bg-[var(--hui-color-background-neutral-primary)]",
        ],
        // The everyday button: a hairline edge on the page surface, with the
        // same edge and shadow as an input so the two line up in a toolbar.
        outline: [
          "border-[0.5px] border-[var(--hui-color-border-field,var(--hui-color-border-base-tertiary))] bg-[var(--hui-color-background-base-primary)] text-[var(--hui-color-foreground-base-primary)] shadow-[var(--hui-shadow-feather)]",
          "not-disabled:hover:border-[var(--hui-color-border-field-hover,var(--hui-color-border-base-focus))] not-disabled:hover:bg-[var(--hui-color-background-base-primary-hover)] not-disabled:active:bg-[var(--hui-color-background-base-primary-hover)] data-popup-open:bg-[var(--hui-color-background-base-primary-hover)]",
          "disabled:border-[var(--hui-color-border-base-primary)] data-disabled:border-[var(--hui-color-border-base-primary)] disabled:bg-transparent data-disabled:bg-transparent data-disabled:not-disabled:hover:border-[var(--hui-color-border-base-primary)] data-disabled:not-disabled:hover:bg-transparent data-disabled:not-disabled:active:border-[var(--hui-color-border-base-primary)] data-disabled:not-disabled:active:bg-transparent",
        ],
        // A soft red edge at rest; the strong edge and the tint arrive on
        // hover, so the button warns without shouting in a quiet toolbar.
        "destructive-outline": [
          "border-[0.5px] border-[var(--hui-color-border-danger-primary)] bg-[var(--hui-color-background-base-primary)] text-[var(--hui-color-foreground-danger-primary)] shadow-[var(--hui-shadow-feather)]",
          "not-disabled:hover:border-[var(--hui-color-border-danger-emphasis)] not-disabled:hover:bg-[var(--hui-danger-3)] not-disabled:active:border-[var(--hui-color-border-danger-emphasis)] not-disabled:active:bg-[var(--hui-danger-3)] data-popup-open:bg-[var(--hui-danger-3)]",
          "focus-visible:[outline-color:var(--hui-color-border-danger-emphasis)]",
          "disabled:border-[var(--hui-color-border-base-primary)] data-disabled:border-[var(--hui-color-border-base-primary)] disabled:bg-transparent data-disabled:bg-transparent data-disabled:not-disabled:hover:border-[var(--hui-color-border-base-primary)] data-disabled:not-disabled:hover:bg-transparent data-disabled:not-disabled:active:border-[var(--hui-color-border-base-primary)] data-disabled:not-disabled:active:bg-transparent",
        ],
        ghost: [
          "border-[0.5px] border-[var(--hui-color-border-ghost,var(--hui-color-border-base-primary))] text-[var(--hui-color-foreground-base-primary)]",
          "not-disabled:hover:border-[var(--hui-color-border-ghost-hover,var(--hui-color-border-base-secondary))] not-disabled:hover:bg-[var(--hui-color-background-base-primary-hover)] not-disabled:active:bg-[var(--hui-color-background-neutral-secondary)] data-popup-open:bg-[var(--hui-color-background-base-primary-hover)]",
          "data-disabled:not-disabled:hover:border-[var(--hui-color-border-ghost,var(--hui-color-border-base-primary))] data-disabled:not-disabled:hover:bg-transparent data-disabled:not-disabled:active:bg-transparent",
        ],
        link: [
          "text-[var(--hui-color-foreground-base-primary)]",
          "not-disabled:hover:bg-[var(--hui-color-background-base-primary-hover)] not-disabled:active:bg-[var(--hui-color-background-neutral-secondary)] data-popup-open:bg-[var(--hui-color-background-base-primary-hover)]",
          "data-disabled:not-disabled:hover:bg-transparent data-disabled:not-disabled:active:bg-transparent",
        ],
      },
      // Each size sets its own height, inline padding, corner radius, label
      // size, and icon size. The radius grows with the height so the corner
      // keeps the same proportion from 24px to 48px.
      size: {
        xs: "min-h-6 gap-[var(--hui-space-2)] rounded-[var(--hui-radius-1)] px-[var(--hui-space-3)] py-[var(--hui-space-1)] [font-size:var(--hui-font-size-control-xs,var(--hui-font-size-micro))] [letter-spacing:var(--hui-letter-spacing-micro)] [line-height:var(--hui-line-height-control-xs,var(--hui-line-height-micro))] [&_svg:not([class*='size-'])]:size-3",
        sm: "min-h-[var(--hui-control-height-sm,var(--hui-space-8))] gap-[var(--hui-space-2)] rounded-[calc(var(--hui-radius-2)-2px)] px-2.5 py-[var(--hui-space-1)] [font-size:var(--hui-font-size-control-sm,var(--hui-font-size-mini))] [letter-spacing:var(--hui-letter-spacing-mini)] [line-height:var(--hui-line-height-control-sm,var(--hui-line-height-mini))] [&_svg:not([class*='size-'])]:size-3.5",
        default:
          "min-h-[var(--hui-density-control-height,36px)] gap-1.5 rounded-[var(--hui-radius-2)] px-[var(--hui-density-control-padding-inline,var(--hui-space-4))] py-[calc(var(--hui-density-control-padding-block,var(--hui-space-3))-1px)] [font-size:var(--hui-font-size-control,13px)] [letter-spacing:var(--hui-letter-spacing-control,-0.003em)] [line-height:var(--hui-line-height-control,16px)] [&_svg:not([class*='size-'])]:size-4",
        lg: "min-h-[var(--hui-control-height-lg,44px)] gap-[var(--hui-space-3)] rounded-[var(--hui-radius-3)] px-[var(--hui-space-6)] py-[calc(var(--hui-space-3)-1px)] [font-size:var(--hui-font-size-regular)] [letter-spacing:var(--hui-letter-spacing-regular)] [line-height:var(--hui-line-height-regular)] [&_svg:not([class*='size-'])]:size-4",
        xl: "min-h-[var(--hui-space-11)] gap-[var(--hui-space-3)] rounded-[var(--hui-radius-3)] px-[var(--hui-space-7)] py-[var(--hui-space-4)] [font-size:var(--hui-font-size-large)] [letter-spacing:var(--hui-letter-spacing-large)] [line-height:var(--hui-line-height-large)] [&_svg:not([class*='size-'])]:size-4.5",
        icon: "size-[var(--hui-density-control-height,36px)] rounded-[var(--hui-radius-2)] p-0 [&_svg:not([class*='size-'])]:size-4",
        "icon-sm":
          "size-[var(--hui-control-height-sm,var(--hui-space-8))] rounded-[calc(var(--hui-radius-2)-2px)] p-0 [&_svg:not([class*='size-'])]:size-3.5",
        "icon-lg":
          "size-[var(--hui-control-height-lg,44px)] rounded-[var(--hui-radius-3)] p-0 [&_svg:not([class*='size-'])]:size-4.5",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

interface ButtonProps extends useRender.ComponentProps<"button"> {
  variant?: VariantProps<typeof buttonVariants>["variant"]
  size?: VariantProps<typeof buttonVariants>["size"]
  asChild?: boolean
}

function Button({
  className,
  variant,
  size,
  render,
  asChild = false,
  children,
  ...props
}: ButtonProps) {
  const renderValue = asChild
    ? (React.Children.only(children) as React.ReactElement<
        Record<string, unknown>
      >)
    : render

  const typeValue: React.ButtonHTMLAttributes<HTMLButtonElement>["type"] =
    renderValue ? undefined : "button"

  const defaultProps = {
    "data-slot": "button",
    className: cn(buttonVariants({ variant, size, className })),
    type: typeValue,
  }

  return useRender({
    defaultTagName: "button",
    render: renderValue,
    props: mergeProps<"button">(defaultProps, asChild ? props : { ...props, children }),
  })
}

export { Button, buttonVariants };

// ---- inlined from registry/default/ui/checkbox.tsx ----
const checkboxVariants = cva(
  "inline-flex shrink-0 cursor-pointer appearance-none items-center justify-center rounded-[min(var(--hui-radius-1),4px)] border border-[var(--hui-color-border-choice,var(--hui-color-border-field,var(--hui-color-border-base-tertiary)))] bg-[var(--hui-color-background-base-primary)] outline-none motion-safe:[transition:background-color_var(--hui-duration-fast)_var(--hui-ease-out),border-color_var(--hui-duration-fast)_var(--hui-ease-out),box-shadow_var(--hui-duration-fast)_var(--hui-ease-out),scale_var(--hui-duration-press)_var(--hui-ease-out)] not-data-disabled:not-data-checked:not-data-indeterminate:not-data-invalid:not-aria-invalid:not-data-readonly:hover:border-[var(--hui-neutral-11)] not-data-disabled:not-data-readonly:not-data-checked:not-data-indeterminate:hover:bg-[var(--hui-color-background-base-primary-hover)] not-data-disabled:not-data-readonly:active:scale-[var(--hui-scale-pressed-strong)] focus-visible:[outline:var(--hui-focus-ring)] focus-visible:outline-offset-[var(--hui-focus-ring-offset-accent)] data-checked:border-transparent data-checked:bg-[var(--hui-color-background-accent-emphasis)] data-checked:shadow-[var(--hui-shadow-key,var(--hui-shadow-feather))] not-data-disabled:not-data-readonly:data-checked:hover:bg-[var(--hui-color-background-accent-emphasis-hover)] data-indeterminate:border-transparent data-indeterminate:bg-[var(--hui-color-background-accent-emphasis)] data-indeterminate:shadow-[var(--hui-shadow-key,var(--hui-shadow-feather))] not-data-disabled:not-data-readonly:data-indeterminate:hover:bg-[var(--hui-color-background-accent-emphasis-hover)] data-readonly:cursor-default data-readonly:bg-[var(--hui-color-background-base-secondary)] data-readonly:data-checked:border-[var(--hui-color-border-base-tertiary)] data-readonly:data-checked:bg-[var(--hui-color-background-neutral-secondary)] data-readonly:data-checked:shadow-none data-readonly:data-indeterminate:border-[var(--hui-color-border-base-tertiary)] data-readonly:data-indeterminate:bg-[var(--hui-color-background-neutral-secondary)] data-readonly:data-indeterminate:shadow-none data-invalid:border-[var(--hui-color-border-danger-emphasis)] data-invalid:data-checked:bg-[var(--hui-color-background-danger-emphasis)] data-invalid:data-indeterminate:bg-[var(--hui-color-background-danger-emphasis)] data-invalid:focus-visible:[outline-color:var(--hui-color-border-danger-emphasis)] aria-invalid:border-[var(--hui-color-border-danger-emphasis)] aria-invalid:data-checked:bg-[var(--hui-color-background-danger-emphasis)] aria-invalid:data-indeterminate:bg-[var(--hui-color-background-danger-emphasis)] aria-invalid:focus-visible:[outline-color:var(--hui-color-border-danger-emphasis)] data-disabled:cursor-not-allowed data-disabled:border-[var(--hui-color-border-base-secondary)] data-disabled:bg-[var(--hui-color-background-neutral-primary)] data-disabled:shadow-none data-disabled:data-checked:border-[var(--hui-color-border-base-secondary)] data-disabled:data-checked:bg-[var(--hui-color-background-neutral-secondary)] data-disabled:data-indeterminate:border-[var(--hui-color-border-base-secondary)] data-disabled:data-indeterminate:bg-[var(--hui-color-background-neutral-secondary)]",
  {
    variants: {
      size: {
        large:
          "size-[var(--hui-space-5)] min-h-[var(--hui-space-5)] min-w-[var(--hui-space-5)]",
        small:
          "size-[var(--hui-space-4)] min-h-[var(--hui-space-4)] min-w-[var(--hui-space-4)]",
      },
    },
    defaultVariants: {
      size: "large",
    },
  }
)

type CheckboxProps = CheckboxPrimitive.Root.Props &
  VariantProps<typeof checkboxVariants>

function Checkbox({ className, size, ...props }: CheckboxProps) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(checkboxVariants({ size }), className)}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        className="flex size-full items-center justify-center text-[var(--hui-color-foreground-accent-emphasis)] data-readonly:text-[var(--hui-color-foreground-base-primary)] data-disabled:text-[var(--hui-color-foreground-base-tertiary)] motion-safe:[transition:opacity_var(--hui-duration-fast)_var(--hui-ease-out),scale_var(--hui-duration-fast)_var(--hui-ease-out)] data-ending-style:scale-80 data-ending-style:opacity-0 data-starting-style:scale-80 data-starting-style:opacity-0 data-unchecked:opacity-0 [&_svg]:size-full"
        render={(props, state) => (
          <span {...props}>
            {state.indeterminate ? (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M5.252 12h13.496" />
              </svg>
            ) : (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M5.252 12.7 10.2 18.63 18.748 5.37" />
              </svg>
            )}
          </span>
        )}
      />
    </CheckboxPrimitive.Root>
  )
}

const checkboxGroupVariants = cva(
  "flex flex-col gap-[var(--hui-space-3)]",
  {
    variants: {
      orientation: {
        vertical: "flex-col",
        horizontal: "flex-row flex-wrap",
      },
    },
    defaultVariants: {
      orientation: "vertical",
    },
  }
)

type CheckboxGroupProps = Omit<CheckboxGroupPrimitive.Props, "orientation"> &
  VariantProps<typeof checkboxGroupVariants>

function CheckboxGroup({
  className,
  orientation,
  ...props
}: CheckboxGroupProps) {
  return (
    <CheckboxGroupPrimitive
      data-slot="checkbox-group"
      className={cn(checkboxGroupVariants({ orientation }), className)}
      {...props}
    />
  )
}

export { Checkbox, CheckboxGroup, checkboxVariants, checkboxGroupVariants };

// ---- inlined from registry/default/ui/density.tsx ----
type Density = "compact" | "default" | "comfortable"

const DensityContext = React.createContext<Density | undefined>(undefined)

/**
 * The density of the nearest `DensityScope` or `DensityProvider`, or
 * `undefined` outside one. A bare `data-density` attribute is CSS-only and is
 * not visible here.
 */
function useDensity(): Density | undefined {
  return React.useContext(DensityContext)
}

/**
 * Shares a density with descendants without rendering an element. Use it when
 * the element that carries `data-density` is rendered elsewhere.
 */
function DensityProvider({
  density,
  children,
}: {
  density: Density
  children: React.ReactNode
}) {
  return (
    <DensityContext.Provider value={density}>{children}</DensityContext.Provider>
  )
}

/**
 * Sets the density for a section. Popups such as menus and select lists are
 * portaled out of the section's DOM subtree, so they read the density from
 * this component rather than from CSS inheritance.
 */
function DensityScope({
  density,
  children,
  ...props
}: React.ComponentPropsWithRef<"div"> & { density: Density }) {
  return (
    <div data-slot="density-scope" data-density={density} {...props}>
      <DensityProvider density={density}>{children}</DensityProvider>
    </div>
  )
}

export { DensityProvider, DensityScope, useDensity, type Density };

// ---- inlined from registry/default/ui/empty.tsx ----
function Empty({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="empty"
      className={cn(
        "flex min-w-0 flex-1 flex-col items-center justify-center gap-6 rounded-[var(--hui-radius-2)] border-[0.5px] border-dashed border-[var(--hui-color-border-base-tertiary)] p-6 text-center text-balance md:p-12",
        className
      )}
      {...props}
    />
  )
}

function EmptyHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="empty-header"
      className={cn(
        "flex max-w-sm flex-col items-center text-center",
        className
      )}
      {...props}
    />
  )
}

const emptyMediaVariants = cva(
  "flex shrink-0 items-center justify-center [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-transparent",
        icon: "relative flex size-9 shrink-0 items-center justify-center rounded-[var(--hui-radius-2)] border-[0.5px] border-[var(--hui-color-border-base-secondary)] bg-[var(--hui-color-background-base-primary)] text-[var(--hui-color-foreground-base-primary)] shadow-[var(--hui-shadow-feather)] [&_svg:not([class*='size-'])]:size-4.5",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function EmptyMedia({
  className,
  variant = "default",
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof emptyMediaVariants>) {
  return (
    // Props and className belong to the visible tile; the wrapper only
    // positions the two decorative tiles fanned out behind it.
    <div className="relative mb-[var(--hui-space-7)]">
      {variant === "icon" && (
        <>
          <div
            className={cn(
              emptyMediaVariants({ variant }),
              "pointer-events-none absolute bottom-px border-[var(--hui-color-border-base-tertiary)] origin-bottom-left -translate-x-0.5 scale-84 -rotate-10 shadow-none"
            )}
            aria-hidden="true"
          />
          <div
            className={cn(
              emptyMediaVariants({ variant }),
              "pointer-events-none absolute bottom-px border-[var(--hui-color-border-base-tertiary)] origin-bottom-right translate-x-0.5 scale-84 rotate-10 shadow-none"
            )}
            aria-hidden="true"
          />
        </>
      )}
      <div
        data-slot="empty-media"
        data-variant={variant}
        className={cn(emptyMediaVariants({ variant }), className)}
        {...props}
      />
    </div>
  )
}

function EmptyTitle({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="empty-title"
      className={cn("[font-weight:var(--hui-font-weight-medium)] [font-size:var(--hui-font-size-large)] [line-height:var(--hui-line-height-large)]", className)}
      {...props}
    />
  )
}

function EmptyDescription({ className, ...props }: React.ComponentProps<"p">) {
  return (
    <div
      data-slot="empty-description"
      className={cn(
        "[font-size:var(--hui-font-size-control,13px)] [line-height:var(--hui-line-height-regular)] text-[var(--hui-color-foreground-base-secondary)] [&>a]:underline [&>a]:underline-offset-4 [&>a:hover]:text-[var(--hui-color-foreground-base-primary)] [[data-slot=empty-title]+&]:mt-1",
        className
      )}
      {...props}
    />
  )
}

function EmptyContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="empty-content"
      className={cn(
        "flex w-full max-w-sm min-w-0 flex-col items-center gap-4 [font-size:var(--hui-font-size-control,13px)] [line-height:var(--hui-line-height-regular)] text-balance",
        className
      )}
      {...props}
    />
  )
}

export { Empty, EmptyHeader, EmptyTitle, EmptyDescription, EmptyContent, EmptyMedia };

// ---- inlined from registry/default/ui/input.tsx ----
function Input({
  className,
  size = "default",
  variant = "default",
  ...props
}: Omit<InputPrimitive.Props, "size"> & {
  size?: "sm" | "default" | "lg" | number
  variant?: "default" | "borderless"
}) {
  return (
    <span
      data-hui=""
      data-slot="input-control"
      data-disabled={props.disabled ? "" : undefined}
      data-variant={variant}
      className={cn(
        "relative flex min-h-[var(--hui-density-control-height,36px)] w-full items-center overflow-hidden rounded-[var(--hui-radius-2)] border-[0.5px] border-[var(--hui-color-border-field,var(--hui-color-border-base-tertiary))] bg-[var(--hui-color-background-field,var(--hui-color-background-base-primary))] motion-safe:[transition:var(--hui-transition-interactive)] not-focus-within:not-has-[input:is([data-invalid],[aria-invalid=true],[data-disabled],:read-only)]:not-data-disabled:hover:border-[var(--hui-color-border-field-hover,var(--hui-color-border-field,var(--hui-color-border-base-tertiary)))] focus-within:border-[var(--hui-color-border-accent-emphasis)] focus-within:bg-[var(--hui-color-background-field,var(--hui-color-background-base-primary))] focus-within:outline-2 focus-within:outline-solid focus-within:outline-transparent focus-within:shadow-[var(--hui-focus-ring-field)] focus-within:outline-offset-[var(--hui-focus-ring-offset-inset-border)] has-[input[data-active=true]]:border-[var(--hui-color-border-accent-emphasis)] has-[input[data-invalid]]:border-[var(--hui-color-border-danger-emphasis)] has-[input[data-invalid]]:focus-within:border-[var(--hui-color-border-danger-emphasis-hover)] has-[input[aria-invalid=true]]:border-[var(--hui-color-border-danger-emphasis)] has-[input[aria-invalid=true]]:focus-within:border-[var(--hui-color-border-danger-emphasis-hover)] has-[input:is([data-invalid],[aria-invalid=true])]:focus-within:shadow-[var(--hui-focus-ring-field-danger)] has-[input[readonly]]:bg-[var(--hui-color-background-base-secondary)] has-[input[data-disabled]]:cursor-not-allowed has-[input[data-disabled]]:border-[var(--hui-color-border-base-primary)] has-[input[data-disabled]]:bg-[var(--hui-color-background-base-secondary)] data-disabled:cursor-not-allowed data-disabled:border-[var(--hui-color-border-base-primary)] data-disabled:bg-[var(--hui-color-background-base-secondary)]",
        size === "sm" && "min-h-[var(--hui-control-height-sm,var(--hui-space-8))]",
        size === "lg" && "min-h-[var(--hui-control-height-lg,44px)]",
        variant === "borderless" &&
          "border-transparent focus-within:border-transparent focus-within:outline-none has-[input:focus-visible]:shadow-[var(--hui-focus-ring-shadow)]",
        className
      )}
    >
      <InputPrimitive
        data-slot="input"
        className={cn(
          "m-0 box-border h-[calc(var(--hui-density-control-height,36px)-2px)] w-full min-w-0 rounded-none border-0 bg-transparent pe-[var(--hui-field-padding-inline,var(--hui-space-3))] ps-[var(--hui-field-padding-inline,var(--hui-space-3))] text-[var(--hui-color-foreground-base-primary)] outline-none [font-size:var(--hui-font-size-control,13px)] [font-weight:var(--hui-font-weight-regular)] [letter-spacing:var(--hui-letter-spacing-control,-0.003em)] [line-height:var(--hui-line-height-control,16px)] placeholder:text-[var(--hui-color-foreground-base-tertiary)] placeholder:[font-size:var(--hui-font-size-control,13px)] placeholder:[font-weight:var(--hui-font-weight-regular)] placeholder:[letter-spacing:var(--hui-letter-spacing-control,-0.003em)] placeholder:[line-height:var(--hui-line-height-control,16px)] data-disabled:cursor-not-allowed data-disabled:text-[var(--hui-color-foreground-base-tertiary)]",
          size === "sm" &&
            "h-[calc(var(--hui-control-height-sm,var(--hui-space-8))-2px)]",
          size === "lg" && "h-[calc(var(--hui-control-height-lg,44px)-2px)]",
          props.type === "search" &&
            "[&::-webkit-search-cancel-button]:appearance-none [&::-webkit-search-decoration]:appearance-none [&::-webkit-search-results-button]:appearance-none [&::-webkit-search-results-decoration]:appearance-none",
          // A file input does not center its text, so the line height is set
          // to the input height for each size.
          props.type === "file" &&
            "cursor-pointer text-[var(--hui-color-foreground-base-secondary)] [line-height:calc(var(--hui-density-control-height,36px)-2px)] file:me-3 file:h-full file:cursor-pointer file:border-0 file:bg-transparent file:p-0 file:[font-size:var(--hui-font-size-control,13px)] file:[line-height:inherit] file:font-medium file:text-[var(--hui-color-foreground-base-primary)]",
          props.type === "file" &&
            size === "sm" &&
            "[line-height:calc(var(--hui-control-height-sm,var(--hui-space-8))-2px)]",
          props.type === "file" &&
            size === "lg" &&
            "[line-height:calc(var(--hui-control-height-lg,44px)-2px)]"
        )}
        size={typeof size === "number" ? size : undefined}
        {...props}
      />
    </span>
  )
}

export { Input };

// ---- inlined from registry/default/ui/select.tsx ----
type ItemType = {
  leadingIcon?: React.ReactNode
  children: React.ReactNode
  value: string
}

type ValueType = Omit<ItemType, "children"> & {
  children: React.ReactNode
}

type CommonProps = {
  autocomplete?: boolean
  autocompleteMode?: "auto" | "manual"
  searchValue?: string
  onSearch?: (value: string) => void
  defaultSearchValue?: string
}

type PrimitiveRootProps = Omit<
  SelectPrimitive.Root.Props<string, false>,
  | "children"
  | "defaultValue"
  | "items"
  | "multiple"
  | "onValueChange"
  | "value"
>

type BaseSelectProps = PrimitiveRootProps &
  CommonProps & {
    children?: React.ReactNode
    items?: unknown
  }

type SingleSelectProps = BaseSelectProps & {
  multiple?: false
  value?: string | null
  onValueChange?: (value: string | null) => void
  defaultValue?: string | null
}

type MultipleSelectProps = BaseSelectProps & {
  multiple: true
  value?: string[]
  onValueChange?: (value: string[]) => void
  defaultValue?: string[]
}

type SelectRootProps = SingleSelectProps | MultipleSelectProps

type SelectContextValue = CommonProps & {
  value?: string | string[] | null
  registerItem: (item: ItemType) => void
  unregisterItem: (value: string) => void
  multiple: boolean
  items: Record<string, ItemType>
  hasItems: boolean
}

type UseSelectContext = SelectContextValue & {
  shouldFilter: boolean
}

const SelectContext = React.createContext<SelectContextValue | undefined>(
  undefined
)

function useSelectContext(): UseSelectContext {
  const context = React.useContext(SelectContext)

  if (!context) {
    throw new Error("Select components must be used within Select")
  }

  return {
    ...context,
    shouldFilter: Boolean(
      context.autocomplete &&
        context.autocompleteMode === "auto" &&
        context.searchValue?.length
    ),
  }
}

function normalizeItems(items: unknown): Record<string, ItemType> {
  const normalized: Record<string, ItemType> = {}

  function addItems(value: unknown) {
    if (Array.isArray(value)) {
      value.forEach(addItems)
      return
    }

    if (typeof value === "string") {
      normalized[value] = { children: value, value }
      return
    }

    if (!value || typeof value !== "object" || React.isValidElement(value)) {
      return
    }

    const record = value as Record<string, unknown>

    if ("items" in record && Array.isArray(record.items)) {
      addItems(record.items)
      return
    }

    if ("value" in record) {
      const itemValue = record.value == null ? "" : String(record.value)
      normalized[itemValue] = {
        children:
          (record.label as React.ReactNode) ??
          (record.children as React.ReactNode) ??
          itemValue,
        leadingIcon: record.leadingIcon as React.ReactNode,
        value: itemValue,
      }
      return
    }

    Object.entries(record).forEach(([itemValue, label]) => {
      normalized[itemValue] = {
        children: label as React.ReactNode,
        value: itemValue,
      }
    })
  }

  addItems(items)
  return normalized
}

function SelectRoot(props: SelectRootProps) {
  const {
    children,
    value: providedValue,
    onValueChange,
    defaultValue,
    autocomplete,
    autocompleteMode = "auto",
    searchValue: providedSearchValue,
    onSearch,
    defaultSearchValue = "",
    open: providedOpen,
    defaultOpen = false,
    onOpenChange,
    multiple = false,
    items: itemsProp,
    ...rootProps
  } = props

  const [internalValue, setInternalValue] = React.useState<
    string | string[] | null | undefined
  >(defaultValue)
  const [internalSearchValue, setInternalSearchValue] =
    React.useState(defaultSearchValue)
  const [registeredItems, setRegisteredItems] = React.useState<
    Record<string, ItemType>
  >({})

  const computedValue =
    providedValue === undefined ? internalValue : providedValue
  const searchValue =
    providedSearchValue === undefined
      ? internalSearchValue
      : providedSearchValue

  const handleValueChange = React.useCallback(
    (nextValue: string | string[] | null) => {
      if (providedValue === undefined) {
        setInternalValue(nextValue)
      }

      if (multiple) {
        ;(onValueChange as MultipleSelectProps["onValueChange"])?.(
          nextValue as string[]
        )
      } else {
        ;(onValueChange as SingleSelectProps["onValueChange"])?.(
          nextValue as string | null
        )
      }
    },
    [multiple, onValueChange, providedValue]
  )

  const handleSearchValueChange = React.useCallback(
    (nextValue: string) => {
      if (providedSearchValue === undefined) {
        setInternalSearchValue(nextValue)
      }
      onSearch?.(nextValue)
    },
    [onSearch, providedSearchValue]
  )

  const registerItem = React.useCallback((item: ItemType) => {
    setRegisteredItems((currentItems) => ({
      ...currentItems,
      [item.value]: item,
    }))
  }, [])

  const unregisterItem = React.useCallback((value: string) => {
    setRegisteredItems((currentItems) => {
      const nextItems = { ...currentItems }
      delete nextItems[value]
      return nextItems
    })
  }, [])

  const normalizedItems = React.useMemo(
    () => normalizeItems(itemsProp),
    [itemsProp]
  )
  const items = React.useMemo(
    () => ({ ...normalizedItems, ...registeredItems }),
    [normalizedItems, registeredItems]
  )

  const contextValue = React.useMemo<SelectContextValue>(
    () => ({
      value: computedValue,
      registerItem,
      unregisterItem,
      autocomplete,
      autocompleteMode,
      searchValue,
      onSearch,
      defaultSearchValue,
      multiple,
      items,
      hasItems: itemsProp !== undefined,
    }),
    [
      autocomplete,
      autocompleteMode,
      computedValue,
      defaultSearchValue,
      items,
      itemsProp,
      multiple,
      onSearch,
      registerItem,
      searchValue,
      unregisterItem,
    ]
  )

  if (autocomplete) {
    const comboboxProps = {
      ...rootProps,
      value: providedValue,
      defaultValue,
      onValueChange: handleValueChange,
      inputValue: providedSearchValue,
      defaultInputValue: defaultSearchValue,
      onInputValueChange: handleSearchValueChange,
      open: providedOpen,
      defaultOpen,
      onOpenChange,
      multiple,
      modal: true,
      filter: itemsProp === undefined ? null : undefined,
      items: itemsProp,
      loopFocus: false,
      autoHighlight: true,
    } as ComboboxPrimitive.Root.Props<string, boolean>

    return (
      <SelectContext.Provider value={contextValue}>
        <ComboboxPrimitive.Root<string, boolean> {...comboboxProps}>
          {children}
        </ComboboxPrimitive.Root>
      </SelectContext.Provider>
    )
  }

  const selectProps = {
    ...rootProps,
    value: providedValue,
    defaultValue,
    onValueChange: handleValueChange,
    open: providedOpen,
    defaultOpen,
    onOpenChange,
    multiple,
    modal: true,
  } as SelectPrimitive.Root.Props<string, boolean>

  return (
    <SelectContext.Provider value={contextValue}>
      <SelectPrimitive.Root<string, boolean> {...selectProps}>
        {children}
      </SelectPrimitive.Root>
    </SelectContext.Provider>
  )
}

SelectRoot.displayName = "Select"

const selectTriggerVariants = cva(
  "flex items-center justify-between rounded-[var(--hui-radius-2)] bg-[var(--hui-color-background-field,var(--hui-color-background-base-primary))] text-[var(--hui-color-foreground-base-primary)] outline-none select-none [font-size:var(--hui-font-size-control,13px)] [letter-spacing:var(--hui-letter-spacing-control,-0.003em)] [line-height:var(--hui-line-height-control,16px)] motion-safe:[transition:var(--hui-transition-interactive)] not-data-disabled:not-data-readonly:hover:cursor-pointer data-readonly:bg-[var(--hui-color-background-base-secondary)] data-invalid:border-[var(--hui-color-border-danger-emphasis)] aria-invalid:border-[var(--hui-color-border-danger-emphasis)] data-invalid:focus-visible:shadow-[var(--hui-focus-ring-field-danger)] aria-invalid:focus-visible:shadow-[var(--hui-focus-ring-field-danger)] data-invalid:focus-visible:border-[var(--hui-color-border-danger-emphasis-hover)] aria-invalid:focus-visible:border-[var(--hui-color-border-danger-emphasis-hover)] focus:not-focus-visible:outline-none focus-visible:border-[var(--hui-color-border-accent-emphasis)] focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-transparent focus-visible:shadow-[var(--hui-focus-ring-field)] focus-visible:outline-offset-[var(--hui-focus-ring-offset-inset-border)] data-disabled:pointer-events-none data-disabled:bg-[var(--hui-color-background-base-secondary)] data-disabled:text-[var(--hui-color-foreground-base-tertiary)] disabled:pointer-events-none disabled:bg-[var(--hui-color-background-base-secondary)] disabled:text-[var(--hui-color-foreground-base-tertiary)] data-[multiselectable=true]:py-[var(--hui-space-2)]",
  {
    variants: {
      size: {
        small:
          "min-h-[var(--hui-control-height-sm,var(--hui-space-8))] overflow-hidden px-[var(--hui-field-padding-inline,var(--hui-space-3))] py-[var(--hui-space-1)]",
        medium:
          "min-h-[var(--hui-density-control-height,36px)] overflow-hidden px-[var(--hui-field-padding-inline,var(--hui-space-3))] py-[calc(var(--hui-density-control-padding-block,var(--hui-space-3))-1px)]",
        large: "min-h-[var(--hui-control-height-lg,44px)] overflow-hidden px-[var(--hui-space-4)] py-[var(--hui-space-3)]",
      },
      variant: {
        outline:
          "border-[0.5px] border-[var(--hui-color-border-field,var(--hui-color-border-base-tertiary))] not-data-disabled:not-data-readonly:hover:border-[var(--hui-color-border-field-hover,var(--hui-color-border-field,var(--hui-color-border-base-tertiary)))] data-disabled:border-[var(--hui-color-border-base-primary)]",
        text: "border-0 not-data-disabled:not-data-readonly:hover:bg-[var(--hui-color-background-base-primary-hover)] not-data-disabled:not-data-readonly:active:bg-[var(--hui-color-background-neutral-secondary)] data-readonly:bg-transparent",
      },
    },
    defaultVariants: {
      size: "medium",
      variant: "outline",
    },
  }
)

type SelectTriggerProps = Omit<
  React.ComponentProps<"button">,
  "size"
> &
  Omit<VariantProps<typeof selectTriggerVariants>, "size"> & {
    size?: "sm" | "default" | "lg" | "small" | "medium"
    nativeButton?: boolean
  }

function SelectTrigger({
  ref,
  size = "medium",
  variant,
  className,
  children,
  "aria-label": ariaLabel,
  ...props
}: SelectTriggerProps) {
  const { multiple, autocomplete } = useSelectContext()
  const resolvedSize = size === "sm" || size === "small" ? "small" : size === "lg" ? "large" : "medium"
  const TriggerPrimitive = autocomplete
    ? ComboboxPrimitive.Trigger
    : SelectPrimitive.Trigger

  return (
    <TriggerPrimitive
      ref={ref}
      data-multiselectable={multiple ? true : undefined}
      data-size={resolvedSize}
      data-hui=""
      data-slot="select-trigger"
      data-variant={variant ?? "outline"}
      className={cn(
        selectTriggerVariants({ size: resolvedSize, variant }),
        className
      )}
      aria-label={ariaLabel}
      {...props}
    >
      <span
        className={cn(
          "flex flex-1 items-center overflow-hidden text-ellipsis whitespace-nowrap [font-style:normal] [font-weight:var(--hui-font-weight-regular)]",
          resolvedSize === "small"
            ? "gap-[var(--hui-space-1)] [font-size:var(--hui-font-size-control-sm,var(--hui-font-size-small))] [letter-spacing:var(--hui-letter-spacing-control)] [line-height:var(--hui-line-height-control)]"
            : "gap-[var(--hui-space-2)] [font-size:var(--hui-font-size-control,13px)] [letter-spacing:var(--hui-letter-spacing-control,-0.003em)] [line-height:var(--hui-line-height-control,16px)]"
        )}
        data-slot="select-trigger-content"
      >
        {children}
      </span>
      <ChevronDownIcon
        aria-hidden="true"
        className={cn(
          "shrink-0 text-[var(--hui-color-foreground-base-secondary)]",
          resolvedSize === "small"
            ? "ms-[var(--hui-space-2)] size-[var(--hui-space-4)]"
            : "ms-[var(--hui-space-3)] size-[var(--hui-space-5)]"
        )}
        data-slot="select-trigger-icon"
      />
    </TriggerPrimitive>
  )
}

SelectTrigger.displayName = "Select.Trigger"

type SelectValueProps = Omit<React.ComponentProps<"span">, "children"> & {
  placeholder?: string
  children?:
    | ((value?: ValueType | ValueType[]) => React.ReactNode)
    | React.ReactNode
}

function SelectValue({
  children,
  placeholder,
  className,
  ...props
}: SelectValueProps) {
  const { value, items, multiple } = useSelectContext()
  const placeholderContent = placeholder ?? items[""]?.children
  const hasValue = multiple
    ? Array.isArray(value) && value.length > 0
    : value !== undefined && value !== null && value !== ""

  const item = React.useMemo(() => {
    if (!hasValue) return undefined

    if (multiple && Array.isArray(value)) {
      return value.map(
        (itemValue) =>
          items[itemValue] ?? {
            children: itemValue,
            value: itemValue,
          }
      )
    }

    const itemValue = String(value)
    return (
      items[itemValue] ?? {
        children: itemValue,
        value: itemValue,
      }
    )
  }, [hasValue, items, multiple, value])

  if (!hasValue) {
    return (
      <span
        data-placeholder=""
        data-slot="select-value"
        className={cn(
          "text-[var(--hui-color-foreground-base-tertiary)]",
          className
        )}
        {...props}
      >
        {placeholderContent}
      </span>
    )
  }

  if (typeof children === "function") {
    return (
      <span data-slot="select-value" className={className} {...props}>
        {children(item)}
      </span>
    )
  }

  if (children) {
    return (
      <span data-slot="select-value" className={className} {...props}>
        {children}
      </span>
    )
  }

  if (Array.isArray(item)) {
    return <SelectMultipleValue data={item} />
  }

  return (
    <span data-slot="select-value" className={className} {...props}>
      <span
        className="flex h-full max-w-full flex-1 items-center gap-[var(--hui-space-3)] overflow-hidden text-ellipsis whitespace-nowrap in-data-[size=small]:gap-[var(--hui-space-2)]"
        data-slot="select-value-content"
      >
        {typeof item?.children === "string" && item.leadingIcon && (
          <span
            className="flex shrink-0 items-center justify-center [&_svg]:size-[var(--hui-space-5)] in-data-[size=small]:[&_svg]:size-[var(--hui-space-4)]"
            data-slot="select-value-icon"
          >
            {item.leadingIcon}
          </span>
        )}
        {item?.children ?? String(value)}
      </span>
    </span>
  )
}

SelectValue.displayName = "Select.Value"

function calculateTextWidth(text: string, fontSize = 11) {
  return text.length * fontSize * 0.6
}

function SelectMultipleValue({ data = [] }: { data: ItemType[] }) {
  const containerRef = React.useRef<HTMLSpanElement>(null)
  const [visibleCount, setVisibleCount] = React.useState(data.length)
  const [containerWidth, setContainerWidth] = React.useState(0)

  React.useLayoutEffect(() => {
    const container = containerRef.current
    if (!container || typeof ResizeObserver === "undefined") return

    const resizeObserver = new ResizeObserver((entries) => {
      entries.forEach((entry) => {
        setContainerWidth(Math.max(0, entry.contentRect.width - 70))
      })
    })

    resizeObserver.observe(container)
    return () => resizeObserver.disconnect()
  }, [])

  React.useLayoutEffect(() => {
    if (!containerRef.current || data.length === 0 || containerWidth === 0) {
      return
    }

    const chipWidths = data.map((item) => {
      const text =
        typeof item.children === "string" ? item.children : item.value
      const iconWidth = item.leadingIcon ? 16 : 0
      return calculateTextWidth(text) + 8 + iconWidth
    })

    let totalWidth = chipWidths[0] ?? 0
    let count = data.length > 0 ? 1 : 0

    for (let index = 1; index < data.length; index += 1) {
      const newWidth = totalWidth + (chipWidths[index] ?? 0)
      if (newWidth > containerWidth) break
      count += 1
      totalWidth = newWidth
    }

    setVisibleCount(count)
  }, [containerWidth, data])

  return (
    <span
      ref={containerRef}
      className="flex h-full max-w-full flex-1 items-center gap-[var(--hui-space-2)] overflow-hidden whitespace-nowrap"
      data-slot="select-value"
    >
      {data.slice(0, visibleCount).map((item) => (
        <span
          key={item.value}
          className="inline-flex min-w-0 shrink-0 items-center gap-[var(--hui-space-1)] rounded-[var(--hui-radius-1)] bg-[var(--hui-color-background-neutral-secondary)] px-[var(--hui-space-2)] py-[var(--hui-space-1)] [font-size:var(--hui-font-size-mini)] [line-height:var(--hui-line-height-mini)]"
          data-slot="select-value-chip"
        >
          {item.leadingIcon && (
            <span className="flex size-[var(--hui-space-4)] items-center justify-center [&_svg]:size-full">
              {item.leadingIcon}
            </span>
          )}
          {typeof item.children === "string" ? item.children : item.value}
        </span>
      ))}
      {data.length > visibleCount && (
        <span
          className="shrink-0 text-[var(--hui-color-foreground-base-primary)] [font-size:var(--hui-font-size-control,13px)]"
          data-slot="select-value-overflow"
        >
          +{data.length - visibleCount}
        </span>
      )}
    </span>
  )
}

type SelectContentProps = SelectPrimitive.Popup.Props & {
  searchPlaceholder?: string
  sideOffset?: SelectPrimitive.Positioner.Props["sideOffset"]
  side?: SelectPrimitive.Positioner.Props["side"]
  align?: SelectPrimitive.Positioner.Props["align"]
  alignItemWithTrigger?: SelectPrimitive.Positioner.Props["alignItemWithTrigger"]
}

function SelectContent({
  className,
  children,
  searchPlaceholder = "Search...",
  sideOffset = 4,
  side = "bottom",
  align = "start",
  alignItemWithTrigger = false,
  ...props
}: SelectContentProps) {
  const { autocomplete, multiple } = useSelectContext()
  const density = useDensity()
  const contentClassName = cn(
    "relative box-border max-h-[min(320px,var(--available-height))] min-w-(--anchor-width) origin-(--transform-origin) overflow-auto rounded-[var(--hui-radius-2)] border-[0.5px] border-[var(--hui-color-border-overlay)] bg-[var(--hui-color-background-overlay)] shadow-[var(--hui-shadow-overlay,var(--hui-shadow-soft))] [--hui-select-padding:var(--hui-space-2)] [font-size:var(--hui-font-size-control,13px)] [letter-spacing:var(--hui-letter-spacing-control,-0.003em)] [line-height:var(--hui-line-height-control,16px)] [transition:opacity_var(--hui-duration-fast)_var(--hui-ease-out)] data-ending-style:opacity-0 data-starting-style:opacity-0 motion-safe:[transition:opacity_var(--hui-duration-fast)_var(--hui-ease-out),scale_var(--hui-duration-fast)_var(--hui-ease-out)] motion-safe:data-ending-style:scale-[0.97] motion-safe:data-starting-style:scale-[0.97] data-[side=none]:data-starting-style:scale-100 data-[side=none]:data-starting-style:opacity-100 data-[side=none]:data-starting-style:transition-none data-[side=none]:data-ending-style:transition-none has-[[data-slot=select-list]:empty]:[&_[data-slot=select-search]]:border-b-0 has-[[data-slot=select-list]:not(:has([data-slot=select-item]:not([data-hidden=true])))]:[&_[data-slot=select-search]]:border-b-0 will-change-[opacity]",
    className
  )

  if (autocomplete) {
    return (
      <ComboboxPrimitive.Portal keepMounted>
        <ComboboxPrimitive.Positioner
          sideOffset={sideOffset}
          side={side}
          align={align}
          className="z-[var(--hui-z-index-portal)]"
          data-slot="select-positioner"
        >
          <ComboboxPrimitive.Popup
            className={contentClassName}
            data-multiselectable={multiple ? true : undefined}
            data-hui=""
          data-slot="select-content"
            data-density={density}
            {...props}
          >
            <ComboboxPrimitive.Input
              placeholder={searchPlaceholder}
              className="sticky top-0 z-2 w-full rounded-t-[var(--hui-radius-2)] border-0 border-b-[0.5px] border-b-[var(--hui-color-border-overlay)] bg-[var(--hui-color-background-overlay)] px-[var(--hui-space-4)] py-[var(--hui-space-3)] text-[var(--hui-color-foreground-base-primary)] outline-none [font-size:var(--hui-font-size-control,13px)] [font-weight:var(--hui-font-weight-regular)] [letter-spacing:var(--hui-letter-spacing-control,-0.003em)] [line-height:var(--hui-line-height-control,16px)]"
              size={12}
              data-slot="select-search"
            />
            <ComboboxPrimitive.List
              className="p-[var(--hui-select-padding)] empty:p-0 [&:not(:has([data-slot=select-item]:not([data-hidden=true])))]:p-0"
              data-slot="select-list"
            >
              {children}
            </ComboboxPrimitive.List>
          </ComboboxPrimitive.Popup>
        </ComboboxPrimitive.Positioner>
      </ComboboxPrimitive.Portal>
    )
  }

  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Positioner
        sideOffset={sideOffset}
        side={side}
        align={align}
        alignItemWithTrigger={alignItemWithTrigger}
        className="z-[var(--hui-z-index-portal)]"
        data-slot="select-positioner"
      >
        <SelectPrimitive.Popup
          className={contentClassName}
          data-multiselectable={multiple ? true : undefined}
          data-hui=""
          data-slot="select-content"
          data-density={density}
          {...props}
        >
          <SelectPrimitive.List
            className="p-[var(--hui-select-padding)]"
            data-slot="select-list"
          >
            {children}
          </SelectPrimitive.List>
        </SelectPrimitive.Popup>
      </SelectPrimitive.Positioner>
    </SelectPrimitive.Portal>
  )
}

SelectContent.displayName = "Select.Content"

function getTextContent(node: React.ReactNode): string {
  return React.Children.toArray(node)
    .map((child) => {
      if (typeof child === "string" || typeof child === "number") {
        return String(child)
      }
      if (React.isValidElement<{ children?: React.ReactNode }>(child)) {
        return getTextContent(child.props.children)
      }
      return ""
    })
    .join(" ")
}

type SelectItemProps = SelectPrimitive.Item.Props & {
  leadingIcon?: React.ReactNode
}

function SelectItem({
  className,
  children,
  value: providedValue,
  leadingIcon,
  disabled,
  ...props
}: SelectItemProps) {
  const value = providedValue == null ? "" : String(providedValue)
  const primitiveValue = providedValue == null ? null : value
  const {
    registerItem,
    unregisterItem,
    autocomplete,
    searchValue,
    value: selectValue,
    shouldFilter,
    hasItems,
    multiple,
  } = useSelectContext()

  const isSelected = multiple
    ? Array.isArray(selectValue) && selectValue.includes(value)
    : value === selectValue
  const searchableText = `${value} ${getTextContent(children)}`.toLowerCase()
  const isMatched = searchableText.includes((searchValue ?? "").toLowerCase())
  const isHidden = shouldFilter && !hasItems && isSelected && !isMatched

  React.useLayoutEffect(() => {
    registerItem({ leadingIcon, children, value })
    return () => unregisterItem(value)
  }, [children, leadingIcon, registerItem, unregisterItem, value])

  if (shouldFilter && !hasItems && !isMatched && !isSelected) {
    return null
  }

  const element =
    typeof children === "string" ? (
      <>
        {leadingIcon && (
          <span
            className="flex shrink-0 items-center justify-center [&_svg]:size-[var(--hui-space-5)]"
            data-slot="select-item-icon"
          >
            {leadingIcon}
          </span>
        )}
        <span data-slot="select-item-text">{children}</span>
      </>
    ) : (
      children
    )

  const itemClassName = cn(
    "relative flex items-center gap-[var(--hui-space-3)] min-h-[var(--hui-density-item-min-height,0px)] rounded-[var(--hui-radius-item,var(--hui-radius-2))] px-[var(--hui-space-3)] py-[var(--hui-density-item-padding-block,var(--hui-space-3))] text-[var(--hui-color-foreground-base-primary)] whitespace-normal outline-none [word-break:break-word] data-disabled:pointer-events-none data-disabled:text-[var(--hui-color-foreground-base-tertiary)] data-highlighted:cursor-pointer data-highlighted:bg-[var(--hui-color-background-overlay-hover)] data-[hidden=true]:hidden",
    className
  )
  const renderItem = (
    renderProps: React.HTMLAttributes<HTMLDivElement>,
    state: { selected: boolean }
  ) => (
    <div {...renderProps}>
      {multiple && (
        <Checkbox
          checked={state.selected}
          readOnly
          tabIndex={-1}
          aria-hidden="true"
          className="pointer-events-none"
        />
      )}
      {element}
      {!multiple && state.selected && (
        <CheckIcon
          aria-hidden="true"
          className="ms-auto size-4 shrink-0 text-[var(--hui-color-foreground-base-primary)]"
        />
      )}
    </div>
  )

  if (autocomplete) {
    return (
      <ComboboxPrimitive.Item
        value={primitiveValue}
        className={itemClassName}
        data-hidden={isHidden || undefined}
        data-slot="select-item"
        disabled={disabled || isHidden}
        {...props}
        render={renderItem}
      />
    )
  }

  return (
    <SelectPrimitive.Item
      value={primitiveValue}
      className={itemClassName}
      data-hidden={isHidden || undefined}
      data-slot="select-item"
      disabled={disabled || isHidden}
      {...props}
      render={renderItem}
    />
  )
}

SelectItem.displayName = "Select.Item"

type SelectGroupProps = SelectPrimitive.Group.Props

function SelectGroup({ className, children, ...props }: SelectGroupProps) {
  const { shouldFilter, autocomplete } = useSelectContext()

  if (shouldFilter) return <>{children}</>

  const GroupPrimitive = autocomplete
    ? ComboboxPrimitive.Group
    : SelectPrimitive.Group

  return (
    <GroupPrimitive
      className={className}
      data-slot="select-group"
      {...props}
    >
      {children}
    </GroupPrimitive>
  )
}

SelectGroup.displayName = "Select.Group"

type SelectLabelProps = SelectPrimitive.GroupLabel.Props

function SelectLabel({ className, ...props }: SelectLabelProps) {
  const { shouldFilter, autocomplete } = useSelectContext()

  if (shouldFilter) return null

  const LabelPrimitive = autocomplete
    ? ComboboxPrimitive.GroupLabel
    : SelectPrimitive.GroupLabel

  return (
    <LabelPrimitive
      className={cn(
        "px-[var(--hui-space-3)] py-[var(--hui-space-2)] [font-size:var(--hui-font-size-small)] [line-height:var(--hui-line-height-small)] [font-weight:var(--hui-font-weight-medium)] text-[var(--hui-color-foreground-base-secondary)]",
        className
      )}
      data-slot="select-label"
      {...props}
    />
  )
}

SelectLabel.displayName = "Select.Label"

type SelectSeparatorProps = SelectPrimitive.Separator.Props

function SelectSeparator({ className, ...props }: SelectSeparatorProps) {
  const { shouldFilter, autocomplete } = useSelectContext()

  if (shouldFilter) return null

  const SeparatorPrimitive = autocomplete
    ? ComboboxPrimitive.Separator
    : SelectPrimitive.Separator

  return (
    <SeparatorPrimitive
      className={cn(
        "my-[var(--hui-space-2)] h-0 border-t-[0.5px] border-[var(--hui-color-border-overlay)] [margin-inline:calc(var(--hui-space-2)*-1)]",
        className
      )}
      data-slot="select-separator"
      {...props}
    />
  )
}

SelectSeparator.displayName = "Select.Separator"

const Select = Object.assign(SelectRoot, {
  Group: SelectGroup,
  Value: SelectValue,
  ScrollUpArrow: SelectPrimitive.ScrollUpArrow,
  ScrollDownArrow: SelectPrimitive.ScrollDownArrow,
  List: SelectPrimitive.List,
  Trigger: SelectTrigger,
  Content: SelectContent,
  Item: SelectItem,
  Separator: SelectSeparator,
  Label: SelectLabel,
})

const SelectPopup = SelectContent
const SelectGroupLabel = SelectLabel

export { Select, SelectRoot, SelectTrigger, SelectValue, SelectContent, SelectPopup, SelectItem, SelectGroup, SelectLabel, SelectGroupLabel, SelectSeparator, selectTriggerVariants, type ItemType, type SelectContentProps, type SelectItemProps, type SelectRootProps, type SelectTriggerProps, type SelectValueProps };

// ---- inlined from registry/default/ui/skeleton.tsx ----
function Skeleton({ className, ...props }: ComponentPropsWithoutRef<"div">) {
  return (
    <div
      data-slot="skeleton"
      className={cn(
        "motion-safe:animate-[hui-skeleton_2s_linear_infinite] rounded-[var(--hui-radius-1)] [--skeleton-highlight:--alpha(var(--color-white)/64%)] [background:linear-gradient(120deg,transparent_40%,var(--skeleton-highlight),transparent_60%)_var(--hui-color-background-neutral-secondary)_0_0_/_200%_100%_fixed] dark:[--skeleton-highlight:--alpha(var(--color-white)/4%)]",
        className
      )}
      {...props}
    />
  )
}

export { Skeleton };

// ---- inlined from registry/default/ui/table.tsx ----
function Table({
  className,
  containerClassName,
  ...props
}: ComponentPropsWithoutRef<"table"> & {
  /**
   * Classes for the scrolling wrapper. The header sticks to it, so limit its
   * height, or pass `overflow-visible` to stick to the page instead.
   */
  containerClassName?: string
}) {
  return (
    <div
      data-slot="table-container"
      className={cn("relative w-full overflow-x-auto", containerClassName)}
    >
      {/* No table-wide tabular-nums: in some fonts it also widens spaces and
          punctuation to figure width. Apply it to numeric cells only. */}
      <table
        data-slot="table"
        className={cn(
          "w-full caption-bottom border-collapse overflow-visible text-[var(--hui-color-foreground-base-primary)] [font-size:var(--hui-font-size-small)] [line-height:var(--hui-line-height-small)]",
          className
        )}
        {...props}
      />
    </div>
  )
}

function TableHeader({ className, ...props }: ComponentPropsWithoutRef<"thead">) {
  return (
    <thead
      data-slot="table-header"
      className={cn(
        "sticky top-0 z-1 m-0 bg-[var(--hui-color-background-base-primary)]",
        className
      )}
      {...props}
    />
  )
}

function TableBody({ className, ...props }: ComponentPropsWithoutRef<"tbody">) {
  return (
    <tbody
      data-slot="table-body"
      className={cn("[&>tr:last-child>*]:border-b-0", className)}
      {...props}
    />
  )
}

function TableFooter({ className, ...props }: ComponentPropsWithoutRef<"tfoot">) {
  return (
    <tfoot
      data-slot="table-footer"
      className={cn(
        "[&>tr:last-child>*]:border-b-0 [&>tr:first-child>*]:border-t-[0.5px] [&>tr:first-child>*]:border-[var(--hui-color-border-base-primary)] [&>tr>*]:text-[var(--hui-color-foreground-base-primary)] [&>tr>*]:[font-weight:var(--hui-font-weight-medium)]",
        className
      )}
      {...props}
    />
  )
}

function TableRow({
  className,
  ...props
}: ComponentPropsWithoutRef<"tr">) {
  return (
    <tr
      data-slot="table-row"
      className={cn(
        "h-[var(--hui-density-row-min-height,auto)] bg-[var(--hui-color-background-base-primary)] motion-safe:[transition:background-color_var(--hui-duration-fast)_var(--hui-ease-out)] in-data-[slot=table-body]:hover:bg-[var(--hui-color-background-base-secondary)] data-[state=selected]:bg-[var(--hui-color-background-accent-primary)] data-[state=selected]:hover:bg-[var(--hui-color-background-accent-primary)] data-[state=selected]:active:bg-[var(--hui-color-background-accent-primary)]",
        className
      )}
      {...props}
    />
  )
}

function TableHead({ className, ...props }: ComponentPropsWithoutRef<"th">) {
  return (
    <th
      data-slot="table-head"
      className={cn(
        "border-b-[0.5px] border-[var(--hui-color-border-base-primary)] bg-inherit px-[var(--hui-density-cell-padding-inline,var(--hui-space-3))] py-[var(--hui-density-header-padding-block,var(--hui-space-3))] text-start align-middle text-[var(--hui-color-foreground-base-secondary)] [font-size:var(--hui-font-size-small)] [font-style:normal] [font-weight:var(--hui-font-weight-medium)] [letter-spacing:var(--hui-letter-spacing-small)] [line-height:var(--hui-line-height-small)] [&[scope=row]]:[font-size:var(--hui-font-size-table-row-head,var(--hui-font-size-small))] [&[scope=row]]:[line-height:var(--hui-line-height-table-row-head,var(--hui-line-height-small))]",
        className
      )}
      {...props}
    />
  )
}

// The row's identifying cell (the first, or the one after a selection
// checkbox) is set in the primary text color so rows scan by name; the other
// cells stay secondary. The color goes through a variable so a text color
// passed in className still wins.
function TableCell({ className, ...props }: ComponentPropsWithoutRef<"td">) {
  return (
    <td
      data-slot="table-cell"
      className={cn(
        "border-b-[0.5px] border-[var(--hui-color-border-base-primary)] bg-inherit px-[var(--hui-density-cell-padding-inline,var(--hui-space-3))] py-[var(--hui-density-cell-padding-block,var(--hui-space-4))] whitespace-normal [overflow-wrap:anywhere] text-[var(--table-cell-color,var(--hui-color-foreground-base-secondary))] in-data-[slot=table-body]:not-[[colspan]]:first:[--table-cell-color:var(--hui-color-foreground-base-primary)] in-data-[slot=table-body]:[td:first-child:has([data-slot=checkbox])+&]:[--table-cell-color:var(--hui-color-foreground-base-primary)] [font-size:var(--hui-font-size-regular)] [font-style:normal] [font-weight:var(--hui-font-weight-regular)] [letter-spacing:var(--hui-letter-spacing-regular)] [line-height:var(--hui-line-height-regular)]",
        className
      )}
      {...props}
    />
  )
}

function TableSectionHeader({
  className,
  ...props
}: ComponentPropsWithoutRef<"tr">) {
  return (
    <tr
      data-slot="table-section-header"
      className={cn(
        "bg-[var(--hui-color-background-neutral-primary)] text-start [&>th]:bg-inherit [&>th]:p-[var(--hui-space-3)] [&>th]:text-[var(--hui-color-foreground-base-primary)] [&>th]:[font-size:var(--hui-font-size-small)] [&>th]:[font-style:normal] [&>th]:[font-weight:var(--hui-font-weight-medium)] [&>th]:[letter-spacing:var(--hui-letter-spacing-small)] [&>th]:[line-height:var(--hui-line-height-small)]",
        className
      )}
      {...props}
    />
  )
}

function TableCaption({
  className,
  ...props
}: ComponentPropsWithoutRef<"caption">) {
  return (
    <caption
      data-slot="table-caption"
      className={cn(
        "mt-[var(--hui-space-4)] text-[var(--hui-color-foreground-base-secondary)] [font-size:var(--hui-font-size-small)] [line-height:var(--hui-line-height-small)]",
        className
      )}
      {...props}
    />
  )
}

export { Table, TableHeader, TableBody, TableFooter, TableHead, TableRow, TableSectionHeader, TableCell, TableCaption };

// ---- inlined from registry/default/ui/menu.tsx ----
const Menu = MenuPrimitive.Root

const MenuPortal = MenuPrimitive.Portal

function MenuTrigger(props: MenuPrimitive.Trigger.Props) {
  // No injected className: Base UI merges props before it unwraps a server
  // component's lazy render element, so a className here would replace the
  // rendered element's own classes. Button styles its open state instead.
  return <MenuPrimitive.Trigger data-slot="menu-trigger" {...props} />
}

function MenuPopup({
  className,
  sideOffset = 4,
  align = "center",
  alignOffset = 0,
  ...props
}: MenuPrimitive.Popup.Props & {
  align?: MenuPrimitive.Positioner.Props["align"]
  sideOffset?: MenuPrimitive.Positioner.Props["sideOffset"]
  alignOffset?: MenuPrimitive.Positioner.Props["alignOffset"]
}) {
  const density = useDensity()

  return (
    <MenuPrimitive.Portal>
      <MenuPrimitive.Positioner
        data-slot="menu-positioner"
        className="z-[var(--hui-z-index-portal)]"
        sideOffset={sideOffset}
        align={align}
        alignOffset={alignOffset}
      >
        <MenuPrimitive.Popup
          data-slot="menu-popup"
          data-density={density}
          className={cn(
            "box-border max-h-(--available-height) min-w-(--anchor-width) origin-(--transform-origin) overflow-x-hidden overflow-y-auto overscroll-contain rounded-[var(--hui-radius-2)] border-[0.5px] border-[var(--hui-color-border-overlay)] bg-[var(--hui-color-background-overlay)] p-[var(--hui-space-2)] text-[var(--hui-color-foreground-base-primary)] shadow-[var(--hui-shadow-overlay,var(--hui-shadow-soft))] outline-none [font-size:var(--hui-font-size-control,13px)] [font-weight:var(--hui-font-weight-regular)] [letter-spacing:var(--hui-letter-spacing-control,-0.003em)] [line-height:var(--hui-line-height-control,16px)] [transition:opacity_var(--hui-duration-fast)_var(--hui-ease-out)] focus:outline-none focus-visible:outline-none data-ending-style:opacity-0 data-starting-style:opacity-0 motion-safe:[transition:opacity_var(--hui-duration-fast)_var(--hui-ease-out),scale_var(--hui-duration-fast)_var(--hui-ease-out)] motion-safe:data-ending-style:scale-[0.97] motion-safe:data-starting-style:scale-[0.97] will-change-[opacity]",
            className
          )}
          {...props}
        />
      </MenuPrimitive.Positioner>
    </MenuPrimitive.Portal>
  )
}

function MenuGroup(props: MenuPrimitive.Group.Props) {
  return <MenuPrimitive.Group data-slot="menu-group" {...props} />
}

function MenuItem({
  className,
  inset,
  variant = "default",
  ...props
}: MenuPrimitive.Item.Props & {
  inset?: boolean
  variant?: "default" | "destructive"
}) {
  return (
    <MenuPrimitive.Item
      data-slot="menu-item"
      data-inset={inset}
      data-variant={variant}
      className={cn(
        "relative flex items-center min-h-[var(--hui-density-item-min-height,0px)] gap-[var(--hui-space-3)] px-[var(--hui-space-3)] py-[var(--hui-density-item-padding-block,var(--hui-space-3))] outline-none select-none [font-size:var(--hui-font-size-control,13px)] [font-weight:var(--hui-font-weight-regular)] [letter-spacing:var(--hui-letter-spacing-control,-0.003em)] [line-height:var(--hui-line-height-control,16px)] aria-disabled:pointer-events-none aria-disabled:text-[var(--hui-color-foreground-base-tertiary)] data-disabled:pointer-events-none data-disabled:text-[var(--hui-color-foreground-base-tertiary)] data-highlighted:cursor-pointer data-highlighted:rounded-[var(--hui-radius-item,var(--hui-radius-2))] data-highlighted:bg-[var(--hui-color-background-overlay-hover)] data-inset:ps-8 data-[variant=destructive]:text-[var(--hui-color-foreground-danger-primary)] data-[variant=destructive]:data-highlighted:bg-[var(--hui-color-background-danger-primary)] data-[variant=destructive]:[&_svg]:text-[var(--hui-color-foreground-danger-primary)] [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg]:text-[var(--hui-color-foreground-base-secondary)] data-disabled:[&_svg]:text-[var(--hui-color-foreground-base-tertiary)] aria-disabled:[&_svg]:text-[var(--hui-color-foreground-base-tertiary)] [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    />
  )
}

function MenuCheckboxItem({
  className,
  children,
  checked,
  ...props
}: MenuPrimitive.CheckboxItem.Props) {
  return (
    <MenuPrimitive.CheckboxItem
      data-slot="menu-checkbox-item"
      className={cn(
        "relative grid grid-cols-[1rem_1fr] items-center min-h-[var(--hui-density-item-min-height,0px)] gap-[var(--hui-space-3)] px-[var(--hui-space-3)] py-[var(--hui-density-item-padding-block,var(--hui-space-3))] outline-none in-data-[side=none]:min-w-[calc(var(--anchor-width)+1.25rem)] [font-size:var(--hui-font-size-control,13px)] [font-weight:var(--hui-font-weight-regular)] [letter-spacing:var(--hui-letter-spacing-control,-0.003em)] [line-height:var(--hui-line-height-control,16px)] aria-disabled:pointer-events-none aria-disabled:text-[var(--hui-color-foreground-base-tertiary)] data-disabled:pointer-events-none data-disabled:text-[var(--hui-color-foreground-base-tertiary)] data-highlighted:cursor-pointer data-highlighted:rounded-[var(--hui-radius-item,var(--hui-radius-2))] data-highlighted:bg-[var(--hui-color-background-overlay-hover)] [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      checked={checked}
      {...props}
    >
      <MenuPrimitive.CheckboxItemIndicator className="col-start-1">
        <CheckIcon className="text-[var(--hui-color-foreground-base-primary)] in-data-disabled:text-[var(--hui-color-foreground-base-tertiary)]" />
      </MenuPrimitive.CheckboxItemIndicator>
      <span className="col-start-2">{children}</span>
    </MenuPrimitive.CheckboxItem>
  )
}

function MenuRadioGroup(props: MenuPrimitive.RadioGroup.Props) {
  return <MenuPrimitive.RadioGroup data-slot="menu-radio-group" {...props} />
}

function MenuRadioItem({
  className,
  children,
  ...props
}: MenuPrimitive.RadioItem.Props) {
  return (
    <MenuPrimitive.RadioItem
      data-slot="menu-radio-item"
      className={cn(
        "relative grid grid-cols-[1rem_1fr] items-center min-h-[var(--hui-density-item-min-height,0px)] gap-[var(--hui-space-3)] px-[var(--hui-space-3)] py-[var(--hui-density-item-padding-block,var(--hui-space-3))] outline-none in-data-[side=none]:min-w-[calc(var(--anchor-width)+1.25rem)] [font-size:var(--hui-font-size-control,13px)] [font-weight:var(--hui-font-weight-regular)] [letter-spacing:var(--hui-letter-spacing-control,-0.003em)] [line-height:var(--hui-line-height-control,16px)] aria-disabled:pointer-events-none aria-disabled:text-[var(--hui-color-foreground-base-tertiary)] data-disabled:pointer-events-none data-disabled:text-[var(--hui-color-foreground-base-tertiary)] data-highlighted:cursor-pointer data-highlighted:rounded-[var(--hui-radius-item,var(--hui-radius-2))] data-highlighted:bg-[var(--hui-color-background-overlay-hover)] [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      <MenuPrimitive.RadioItemIndicator className="col-start-1">
        <CheckIcon className="text-[var(--hui-color-foreground-base-primary)] in-data-disabled:text-[var(--hui-color-foreground-base-tertiary)]" />
      </MenuPrimitive.RadioItemIndicator>
      <span className="col-start-2">{children}</span>
    </MenuPrimitive.RadioItem>
  )
}

function MenuGroupLabel({
  className,
  inset,
  ...props
}: MenuPrimitive.GroupLabel.Props & {
  inset?: boolean
}) {
  return (
    <MenuPrimitive.GroupLabel
      data-slot="menu-label"
      data-inset={inset}
      className={cn(
        "px-[var(--hui-space-3)] py-[var(--hui-space-2)] [font-size:var(--hui-font-size-small)] [line-height:var(--hui-line-height-small)] [font-weight:var(--hui-font-weight-medium)] text-[var(--hui-color-foreground-base-secondary)] data-inset:ps-8",
        className
      )}
      {...props}
    />
  )
}

function MenuSeparator({ className, ...props }: MenuPrimitive.Separator.Props) {
  return (
    <MenuPrimitive.Separator
      data-slot="menu-separator"
      className={cn(
        "my-[var(--hui-space-2)] h-0 border-t-[0.5px] border-[var(--hui-color-border-overlay)] [margin-inline:calc(var(--hui-space-2)*-1)]",
        className
      )}
      {...props}
    />
  )
}

function MenuShortcut({ className, ...props }: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="menu-shortcut"
      className={cn(
        "ms-auto flex items-center ps-[var(--hui-space-4)] text-[var(--hui-color-foreground-base-secondary)] [font-size:var(--hui-font-size-small)] [font-weight:var(--hui-font-weight-regular)] [letter-spacing:var(--hui-letter-spacing-small)] [line-height:var(--hui-line-height-small)]",
        className
      )}
      {...props}
    />
  )
}

function MenuSub(props: MenuPrimitive.SubmenuRoot.Props) {
  return <MenuPrimitive.SubmenuRoot data-slot="menu-sub" {...props} />
}

function MenuSubTrigger({
  className,
  inset,
  children,
  ...props
}: MenuPrimitive.SubmenuTrigger.Props & {
  inset?: boolean
}) {
  return (
    <MenuPrimitive.SubmenuTrigger
      data-slot="menu-sub-trigger"
      data-inset={inset}
      className={cn(
        "relative flex items-center min-h-[var(--hui-density-item-min-height,0px)] gap-[var(--hui-space-3)] px-[var(--hui-space-3)] py-[var(--hui-density-item-padding-block,var(--hui-space-3))] outline-none [font-size:var(--hui-font-size-control,13px)] [font-weight:var(--hui-font-weight-regular)] [letter-spacing:var(--hui-letter-spacing-control,-0.003em)] [line-height:var(--hui-line-height-control,16px)] aria-disabled:pointer-events-none aria-disabled:text-[var(--hui-color-foreground-base-tertiary)] data-disabled:pointer-events-none data-disabled:text-[var(--hui-color-foreground-base-tertiary)] data-highlighted:cursor-pointer data-highlighted:rounded-[var(--hui-radius-item,var(--hui-radius-2))] data-highlighted:bg-[var(--hui-color-background-overlay-hover)] data-popup-open:cursor-pointer data-popup-open:rounded-[var(--hui-radius-item,var(--hui-radius-2))] data-popup-open:bg-[var(--hui-color-background-overlay-hover)] data-inset:ps-8 [&_svg]:pointer-events-none [&_svg]:text-[var(--hui-color-foreground-base-secondary)] data-disabled:[&_svg]:text-[var(--hui-color-foreground-base-tertiary)] aria-disabled:[&_svg]:text-[var(--hui-color-foreground-base-tertiary)] [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      {children}
      <ChevronRightIcon className="ms-auto rtl:rotate-180" />
    </MenuPrimitive.SubmenuTrigger>
  )
}

function MenuSubPopup({
  className,
  sideOffset = 0,
  alignOffset = -4,
  align = "start",
  ...props
}: MenuPrimitive.Popup.Props & {
  align?: MenuPrimitive.Positioner.Props["align"]
  sideOffset?: MenuPrimitive.Positioner.Props["sideOffset"]
  alignOffset?: MenuPrimitive.Positioner.Props["alignOffset"]
}) {
  return (
    <MenuPopup
      className={className}
      sideOffset={sideOffset}
      align={align}
      alignOffset={alignOffset}
      data-slot="menu-sub-content"
      {...props}
    />
  )
}

export { Menu, Menu as DropdownMenu, MenuPortal, MenuPortal as DropdownMenuPortal, MenuTrigger, MenuTrigger as DropdownMenuTrigger, MenuPopup, MenuPopup as DropdownMenuContent, MenuGroup, MenuGroup as DropdownMenuGroup, MenuItem, MenuItem as DropdownMenuItem, MenuCheckboxItem, MenuCheckboxItem as DropdownMenuCheckboxItem, MenuRadioGroup, MenuRadioGroup as DropdownMenuRadioGroup, MenuRadioItem, MenuRadioItem as DropdownMenuRadioItem, MenuGroupLabel, MenuGroupLabel as DropdownMenuLabel, MenuSeparator, MenuSeparator as DropdownMenuSeparator, MenuShortcut, MenuShortcut as DropdownMenuShortcut, MenuSub, MenuSub as DropdownMenuSub, MenuSubTrigger, MenuSubTrigger as DropdownMenuSubTrigger, MenuSubPopup, MenuSubPopup as DropdownMenuSubContent };

// ---- inlined from registry/default/product/data-grid/data-grid-context.tsx ----
export type DataGridDensity = "compact" | "default" | "comfortable"
export type DataGridAlignment = "left" | "center" | "right"
export type DataGridFilterType =
  | "text"
  | "number"
  | "currency"
  | "date"
  | "enum"
  | "boolean"

export type DataGridFilterOption = {
  label: string
  value: string
}

export type DataGridFilterConfig = {
  type: DataGridFilterType
  options?: DataGridFilterOption[] | string[]
}

export type DataGridFilterValue = {
  operator: string
  value?: unknown
  valueTo?: unknown
}

export type DataGridEditorProps<TData> = {
  row: Row<TData>
  value: unknown
  onChange: (value: unknown) => void
  onCommit: (value?: unknown) => void
  onCancel: () => void
  saving: boolean
  error: string | null
}

export type DataGridColumnOptions<TData> = {
  type?: DataGridFilterType
  align?: DataGridAlignment
  sortable?: boolean
  filterable?: boolean
  hideable?: boolean
  resizable?: boolean
  reorderable?: boolean
  pinnable?: boolean
  editable?: boolean
  filter?: DataGridFilterConfig
  edit?: (props: DataGridEditorProps<TData>) => React.ReactNode
  hideBelow?: "sm" | "md" | "lg"
  priority?: "primary" | "secondary" | "optional"
}

export type DataGridColumn<TData, TValue = unknown> = ColumnDef<
  TData,
  TValue
> &
  DataGridColumnOptions<TData>

export type DataGridColumnMeta<TData> = {
  label?: string
  align?: DataGridAlignment
  type?: DataGridFilterType
  filter?: DataGridFilterConfig
  reorderable?: boolean
  editable?: boolean
  edit?: (props: DataGridEditorProps<TData>) => React.ReactNode
  hideBelow?: "sm" | "md" | "lg"
  priority?: "primary" | "secondary" | "optional"
}

export type DataGridEditEvent<TData> = {
  row: Row<TData>
  columnId: string
  value: unknown
  previousValue: unknown
}

export type DataGridVirtualization = {
  estimateSize?: number
  overscan?: number
}

export type DataGridContextValue<TData> = {
  table: Table<TData>
  caption?: string
  density: DataGridDensity
  selectable: boolean
  filtersEnabled: boolean
  paginationEnabled: boolean
  inlineFilters: boolean
  columnVisibilityEnabled: boolean
  columnReorderEnabled: boolean
  columnPinningEnabled: boolean
  columnResizeEnabled: boolean
  stickyHeader: boolean
  keyboardNavigation: boolean
  virtualization: false | DataGridVirtualization
  viewportRef: React.RefObject<HTMLDivElement | null>
  loading: boolean
  refreshing: boolean
  error: string | null
  onRetry?: () => void
  rowCount?: number
  emptyState?: React.ReactNode
  noResultsState?: React.ReactNode
  getRowLabel?: (row: Row<TData>) => string
  getRowSelectionDisabledReason?: (row: Row<TData>) => string | undefined
  onCellEdit?: (event: DataGridEditEvent<TData>) => void | Promise<void>
  resetView: () => void
}

const DataGridContext =
  React.createContext<DataGridContextValue<unknown> | null>(null)

export function DataGridProvider<TData>({
  value,
  children,
}: {
  value: DataGridContextValue<TData>
  children: React.ReactNode
}) {
  return (
    <DataGridContext.Provider
      value={value as unknown as DataGridContextValue<unknown>}
    >
      <DensityProvider density={value.density}>{children}</DensityProvider>
    </DataGridContext.Provider>
  )
}

export function useDataGridContext<TData>(): DataGridContextValue<TData> {
  const context = React.useContext(DataGridContext)

  if (!context) {
    throw new Error("DataGrid parts must be rendered inside <DataGrid>.")
  }

  return context as DataGridContextValue<TData>
}

export function getDataGridColumnMeta<TData>(
  column: Column<TData, unknown>,
): DataGridColumnMeta<TData> {
  return (column.columnDef.meta ?? {}) as DataGridColumnMeta<TData>
}

export function getDataGridColumnTitle(column: {
  id: string
  columnDef: { header?: unknown; meta?: unknown }
}) {
  const meta = (column.columnDef.meta ?? {}) as DataGridColumnMeta<unknown>

  if (meta.label) return meta.label
  if (typeof column.columnDef.header === "string") return column.columnDef.header
  return column.id
}

// ---- inlined from registry/default/product/data-grid/data-grid-column-header.tsx ----
function toggleColumnSorting<TData>(
  column: Column<TData, unknown>,
  multi: boolean,
) {
  const sorted = column.getIsSorted()
  if (!sorted) column.toggleSorting(false, multi)
  else if (sorted === "asc") column.toggleSorting(true, multi)
  else column.clearSorting()
}

export function DataGridColumnHeader<TData>({
  column,
  className,
  draggable,
  onDragStart,
  onDragOver,
  onDrop,
  onDragEnd,
}: {
  column: Column<TData, unknown>
  className?: string
  draggable?: boolean
  onDragStart?: React.DragEventHandler<HTMLDivElement>
  onDragOver?: React.DragEventHandler<HTMLDivElement>
  onDrop?: React.DragEventHandler<HTMLDivElement>
  onDragEnd?: React.DragEventHandler<HTMLDivElement>
}) {
  const {
    table,
    columnReorderEnabled,
    columnPinningEnabled,
    columnResizeEnabled,
  } = useDataGridContext<TData>()
  const title = getDataGridColumnTitle(column)
  const sorted = column.getIsSorted()
  const sortIndex = column.getSortIndex()
  const columns = table.getVisibleLeafColumns()
  const alignment = getDataGridColumnMeta(column).align ?? "left"
  const header = table.getFlatHeaders().find((item) => item.column.id === column.id)
  const resizeHandler = header?.getResizeHandler()
  const minSize = column.columnDef.minSize ?? 40
  const maxSize = column.columnDef.maxSize ?? Number.MAX_SAFE_INTEGER
  const currentSize = Math.round(column.getSize())
  const visibleIndex = columns.findIndex((item) => item.id === column.id)
  const canMove =
    columnReorderEnabled && getDataGridColumnMeta(column).reorderable !== false

  const move = (offset: -1 | 1) => {
    const target = columns[visibleIndex + offset]
    if (!target) return
    const order = table.getState().columnOrder.length
      ? table.getState().columnOrder
      : table.getAllLeafColumns().map((item) => item.id)
    const sourceIndex = order.indexOf(column.id)
    const targetIndex = order.indexOf(target.id)
    const next = [...order]
    next.splice(sourceIndex, 1)
    next.splice(targetIndex, 0, column.id)
    table.setColumnOrder(next)
  }

  return (
    <div
      data-slot="data-grid-column-header"
      className={cn("flex min-w-0 items-center", className)}
    >
      <div
        data-slot="data-grid-column-drag-region"
        draggable={draggable}
        className={cn(
          "relative flex min-w-0 flex-1 items-center gap-[var(--hui-space-1)]",
          alignment === "right" && "justify-end ps-[var(--hui-space-6)]",
          alignment === "center" && "justify-center px-[var(--hui-space-6)]",
          draggable && "cursor-grab active:cursor-grabbing",
        )}
        onDragStart={onDragStart}
        onDragOver={onDragOver}
        onDrop={onDrop}
        onDragEnd={onDragEnd}
      >
        {column.getCanSort() ? (
          <Button
            variant="link"
            size="sm"
            className={cn(
              "min-h-0 min-w-0 border-0 px-[var(--hui-space-2)] py-[var(--hui-space-1)] text-[var(--hui-color-foreground-base-secondary)] no-underline hover:text-[var(--hui-color-foreground-base-primary)] hover:no-underline [font-size:var(--hui-font-size-small)] [font-weight:var(--hui-font-weight-medium)]",
              sorted && "text-[var(--hui-color-foreground-base-primary)]",
              alignment === "left" &&
                "-ms-[var(--hui-space-2)] justify-start",
              alignment === "center" && "justify-center",
              alignment === "right" &&
                "-me-[var(--hui-space-2)] ms-auto justify-end",
            )}
            aria-label={`Sort by ${title}`}
            onClick={(event) => toggleColumnSorting(column, event.shiftKey)}
          >
            <span className="truncate">{title}</span>
            {sorted === "asc" ? (
              <ArrowUpIcon aria-hidden className="size-3" />
            ) : sorted === "desc" ? (
              <ArrowDownIcon aria-hidden className="size-3" />
            ) : (
              <ChevronsUpDownIcon aria-hidden className="size-3 opacity-0 transition-opacity group-hover/header:opacity-60" />
            )}
            {sortIndex > 0 && (
              <span className="tabular-nums text-[var(--hui-color-foreground-base-secondary)] [font-size:var(--hui-font-size-micro)]">
                {sortIndex + 1}
              </span>
            )}
          </Button>
        ) : (
          <span
            className={cn(
              "truncate",
              alignment === "center" && "mx-auto",
              alignment === "right" && "ms-auto",
            )}
          >
            {title}
          </span>
        )}

        <Menu>
          <MenuTrigger
            render={
              <Button
                variant="link"
                size="icon-sm"
                className={cn(
                  "opacity-0 focus-visible:opacity-100 group-hover/header:opacity-100 data-popup-open:opacity-100",
                  alignment === "left" && "ms-auto",
                  alignment === "center" && "absolute end-0",
                  alignment === "right" && "absolute start-0",
                )}
                aria-label={`Column options for ${title}`}
              />
            }
          >
            <EllipsisIcon aria-hidden />
          </MenuTrigger>
          <MenuPopup align="start">
            {column.getCanSort() && (
              <>
                <MenuItem onClick={() => column.toggleSorting(false)}>Sort ascending</MenuItem>
                <MenuItem onClick={() => column.toggleSorting(true)}>Sort descending</MenuItem>
                {sorted && <MenuItem onClick={() => column.clearSorting()}>Clear sort</MenuItem>}
              </>
            )}
            {canMove && (
              <>
                <MenuSeparator />
                <MenuItem disabled={visibleIndex <= 0} onClick={() => move(-1)}>Move left</MenuItem>
                <MenuItem disabled={visibleIndex >= columns.length - 1} onClick={() => move(1)}>Move right</MenuItem>
              </>
            )}
            {columnPinningEnabled && column.getCanPin() && (
              <>
                <MenuSeparator />
                <MenuItem onClick={() => column.pin("left")}>Pin left</MenuItem>
                <MenuItem onClick={() => column.pin("right")}>Pin right</MenuItem>
                {column.getIsPinned() && <MenuItem onClick={() => column.pin(false)}>Unpin</MenuItem>}
              </>
            )}
            {(column.getCanHide() || (columnResizeEnabled && column.getCanResize())) && <MenuSeparator />}
            {columnResizeEnabled && column.getCanResize() && (
              <MenuItem onClick={() => column.resetSize()}>Reset width</MenuItem>
            )}
            {column.getCanHide() && (
              <MenuItem onClick={() => column.toggleVisibility(false)}>Hide column</MenuItem>
            )}
          </MenuPopup>
        </Menu>
      </div>

      {columnResizeEnabled && column.getCanResize() && (
        <span
          role="separator"
          draggable={false}
          aria-label={`Resize ${title} column`}
          aria-orientation="vertical"
          aria-valuemin={minSize}
          aria-valuemax={maxSize}
          aria-valuenow={currentSize}
          aria-valuetext={`${currentSize} pixels`}
          tabIndex={0}
          data-slot="data-grid-resize-handle"
          className="absolute inset-y-0 end-0 z-2 w-2 translate-x-1/2 cursor-col-resize touch-none select-none after:absolute after:inset-y-0 after:start-1/2 after:w-px after:-translate-x-1/2 after:bg-transparent hover:after:bg-[var(--hui-color-border-base-focus)] focus-visible:outline-none focus-visible:after:w-0.5 focus-visible:after:bg-[var(--hui-color-border-accent-emphasis)] data-[resizing=true]:after:bg-[var(--hui-color-border-accent-emphasis)] forced-colors:focus-visible:outline-2 forced-colors:focus-visible:outline-[Highlight]"
          data-resizing={column.getIsResizing() ? "true" : undefined}
          onDoubleClick={() => column.resetSize()}
          onDragStart={(event) => {
            event.preventDefault()
            event.stopPropagation()
          }}
          onMouseDown={(event) => {
            event.stopPropagation()
            resizeHandler?.(event)
          }}
          onTouchStart={(event) => {
            event.stopPropagation()
            resizeHandler?.(event)
          }}
          onKeyDown={(event) => {
            if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return
            event.preventDefault()
            const direction = event.key === "ArrowRight" ? 8 : -8
            table.setColumnSizing((current) => ({
              ...current,
              [column.id]: Math.min(
                maxSize,
                Math.max(
                  minSize,
                  column.getSize() + direction,
                ),
              ),
            }))
          }}
        />
      )}
    </div>
  )
}

// ---- inlined from registry/default/ui/pagination.tsx ----
function Pagination({ className, ...props }: React.ComponentProps<"nav">) {
  return (
    <nav
      role="navigation"
      aria-label="Pagination"
      data-slot="pagination"
      className={cn("mx-auto flex w-full justify-center", className)}
      {...props}
    />
  )
}

function PaginationContent({
  className,
  ...props
}: React.ComponentProps<"ul">) {
  return (
    <ul
      data-slot="pagination-content"
      className={cn(
        "m-0 flex list-none flex-row items-center gap-1 p-0",
        className
      )}
      {...props}
    />
  )
}

function PaginationItem({
  className,
  ...props
}: React.ComponentProps<"li">) {
  return (
    <li
      data-slot="pagination-item"
      className={cn("list-none", className)}
      {...props}
    />
  )
}

type PaginationLinkProps = {
  isActive?: boolean
  size?: React.ComponentProps<typeof Button>["size"]
} & useRender.ComponentProps<"a">

function PaginationLink({
  className,
  isActive,
  size = "icon",
  render,
  ...props
}: PaginationLinkProps) {
  const defaultProps = {
    "aria-current": isActive ? ("page" as const) : undefined,
    "data-slot": "pagination-link",
    "data-active": isActive,
    // A rendered element such as a router Link keeps the button styling.
    className: cn(
      buttonVariants({
        variant: isActive ? "secondary" : "ghost",
        size,
      }),
      className
    ),
  }

  return useRender({
    defaultTagName: "a",
    render,
    props: mergeProps<"a">(defaultProps, props),
  })
}

function PaginationPrevious({
  className,
  ...props
}: React.ComponentProps<typeof PaginationLink>) {
  return (
    <PaginationLink
      aria-label="Go to previous page"
      size="default"
      className={cn("max-sm:size-[var(--hui-density-control-height,36px)] max-sm:p-0", className)}
      {...props}
    >
      <ChevronLeftIcon className="sm:-ms-1 rtl:rotate-180" />
      <span className="max-sm:hidden">Previous</span>
    </PaginationLink>
  )
}

function PaginationNext({
  className,
  ...props
}: React.ComponentProps<typeof PaginationLink>) {
  return (
    <PaginationLink
      aria-label="Go to next page"
      size="default"
      className={cn("max-sm:size-[var(--hui-density-control-height,36px)] max-sm:p-0", className)}
      {...props}
    >
      <span className="max-sm:hidden">Next</span>
      <ChevronRightIcon className="sm:-me-1 rtl:rotate-180" />
    </PaginationLink>
  )
}

function PaginationEllipsis({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      data-slot="pagination-ellipsis"
      className={cn("flex min-w-7 justify-center", className)}
      {...props}
    >
      <MoreHorizontalIcon aria-hidden="true" className="size-4" />
      <span className="sr-only">More pages</span>
    </span>
  )
}

export { Pagination, PaginationContent, PaginationLink, PaginationItem, PaginationPrevious, PaginationNext, PaginationEllipsis };

// ---- inlined from registry/default/product/data-grid/data-grid-utils.ts ----
export const DATA_GRID_FILTER_OPERATORS: Record<
  DataGridFilterType,
  Array<{ value: string; label: string; needsValue: boolean; needsSecondValue?: boolean }>
> = {
  text: [
    { value: "contains", label: "contains", needsValue: true },
    { value: "not-contains", label: "does not contain", needsValue: true },
    { value: "is", label: "is", needsValue: true },
    { value: "is-not", label: "is not", needsValue: true },
    { value: "starts-with", label: "starts with", needsValue: true },
    { value: "ends-with", label: "ends with", needsValue: true },
    { value: "is-empty", label: "is empty", needsValue: false },
    { value: "is-not-empty", label: "is not empty", needsValue: false },
  ],
  number: [
    { value: "equals", label: "equals", needsValue: true },
    { value: "not-equal", label: "does not equal", needsValue: true },
    { value: "greater-than", label: "is greater than", needsValue: true },
    { value: "greater-than-or-equal", label: "is at least", needsValue: true },
    { value: "less-than", label: "is less than", needsValue: true },
    { value: "less-than-or-equal", label: "is at most", needsValue: true },
    { value: "between", label: "is between", needsValue: true, needsSecondValue: true },
    { value: "is-empty", label: "is empty", needsValue: false },
  ],
  currency: [],
  date: [
    { value: "is", label: "is", needsValue: true },
    { value: "before", label: "is before", needsValue: true },
    { value: "after", label: "is after", needsValue: true },
    { value: "between", label: "is between", needsValue: true, needsSecondValue: true },
    { value: "is-empty", label: "is empty", needsValue: false },
  ],
  enum: [
    { value: "is", label: "is", needsValue: true },
    { value: "is-not", label: "is not", needsValue: true },
    { value: "is-any-of", label: "is any of", needsValue: true },
  ],
  boolean: [
    { value: "is", label: "is", needsValue: true },
  ],
}

DATA_GRID_FILTER_OPERATORS.currency = DATA_GRID_FILTER_OPERATORS.number

function isEmpty(value: unknown) {
  return value === null || value === undefined || value === ""
}

function comparableDate(value: unknown) {
  if (value instanceof Date) return value.getTime()
  const time = new Date(String(value)).getTime()
  return Number.isNaN(time) ? null : time
}

const COMPARISON_OPERATORS = new Set<string>([
  "equals",
  "greater-than",
  "greater-than-or-equal",
  "less-than",
  "less-than-or-equal",
  "between",
  "before",
  "after",
])

export function dataGridFilterFn<TData>(
  row: Row<TData>,
  columnId: string,
  rawFilter: unknown,
) {
  const filter = rawFilter as DataGridFilterValue | undefined
  if (!filter?.operator) return true

  const rowValue = row.getValue(columnId)
  const operator = filter.operator

  if (operator === "is-empty") return isEmpty(rowValue)
  if (operator === "is-not-empty") return !isEmpty(rowValue)

  // An empty cell is not zero: it never matches a comparison, only its negation.
  if (isEmpty(rowValue) && !isEmpty(filter.value)) {
    if (operator === "not-equal") return true
    if (COMPARISON_OPERATORS.has(operator)) return false
  }

  if (operator === "is-any-of") {
    const values = Array.isArray(filter.value) ? filter.value : [filter.value]
    return values.map(String).includes(String(rowValue))
  }

  if (typeof rowValue === "boolean") {
    return rowValue === (filter.value === true || filter.value === "true")
  }

  const rowDate = comparableDate(rowValue)
  const filterDate = comparableDate(filter.value)
  const filterDateTo = comparableDate(filter.valueTo)
  const looksLikeDate =
    rowValue instanceof Date ||
    (typeof rowValue === "string" && /^\d{4}-\d{2}-\d{2}/.test(rowValue))

  if (looksLikeDate && rowDate !== null && filterDate !== null) {
    if (operator === "is") return rowDate === filterDate
    if (operator === "before") return rowDate < filterDate
    if (operator === "after") return rowDate > filterDate
    if (operator === "between" && filterDateTo !== null) {
      return rowDate >= filterDate && rowDate <= filterDateTo
    }
  }

  const rowNumber = typeof rowValue === "number" ? rowValue : Number(rowValue)
  const filterNumber = Number(filter.value)
  const filterNumberTo = Number(filter.valueTo)
  const hasNumericValues =
    !Number.isNaN(rowNumber) &&
    !Number.isNaN(filterNumber) &&
    typeof rowValue !== "string"

  if (hasNumericValues) {
    if (operator === "equals") return rowNumber === filterNumber
    if (operator === "not-equal") return rowNumber !== filterNumber
    if (operator === "greater-than") return rowNumber > filterNumber
    if (operator === "greater-than-or-equal") return rowNumber >= filterNumber
    if (operator === "less-than") return rowNumber < filterNumber
    if (operator === "less-than-or-equal") return rowNumber <= filterNumber
    if (operator === "between" && !Number.isNaN(filterNumberTo)) {
      return rowNumber >= filterNumber && rowNumber <= filterNumberTo
    }
  }

  const actual = String(rowValue ?? "").toLocaleLowerCase()
  const expected = String(filter.value ?? "").toLocaleLowerCase()

  if (operator === "contains") return actual.includes(expected)
  if (operator === "not-contains") return !actual.includes(expected)
  if (operator === "is") return actual === expected
  if (operator === "is-not") return actual !== expected
  if (operator === "starts-with") return actual.startsWith(expected)
  if (operator === "ends-with") return actual.endsWith(expected)

  return true
}

export function moveDataGridColumn(
  order: string[],
  sourceId: string,
  targetId: string,
) {
  if (sourceId === targetId) return order
  const next = order.filter((id) => id !== sourceId)
  const targetIndex = next.indexOf(targetId)
  if (targetIndex === -1) return order
  next.splice(targetIndex, 0, sourceId)
  return next
}

export function getDataGridPageItems(currentPage: number, pageCount: number) {
  const visiblePages = new Set([
    0,
    pageCount - 1,
    currentPage - 1,
    currentPage,
    currentPage + 1,
  ])
  const items: Array<{ type: "page"; page: number } | { type: "ellipsis" }> = []

  for (let page = 0; page < pageCount; page++) {
    if (visiblePages.has(page)) {
      items.push({ type: "page", page })
    } else if (items.at(-1)?.type !== "ellipsis") {
      items.push({ type: "ellipsis" })
    }
  }

  return items
}

export function formatDataGridFilter(
  title: string,
  filter: DataGridFilterValue,
) {
  const operator = Object.values(DATA_GRID_FILTER_OPERATORS)
    .flat()
    .find((item) => item.value === filter.operator)?.label ?? filter.operator
  const rawValue = Array.isArray(filter.value)
    ? filter.value.join(", ")
    : String(filter.value ?? "")
  const value = filter.valueTo
    ? `${rawValue} and ${String(filter.valueTo)}`
    : rawValue

  return `${title} ${operator}${value ? ` ${value}` : ""}`
}

const CSV_FORMULA_PREFIX = /^[=+\-@\t\r\n\0\uFEFF\uFF0B\uFF0D\uFF1D\uFF20]/

function escapeCsvCell(value: unknown) {
  const text = value == null ? "" : String(value)
  const safeText =
    typeof value === "string" && CSV_FORMULA_PREFIX.test(text)
      ? `'${text}`
      : text
  return `"${safeText.replaceAll('"', '""')}"`
}

export function buildDataGridCsv(
  headers: string[],
  rows: unknown[][],
) {
  return [headers, ...rows]
    .map((row) => row.map(escapeCsvCell).join(","))
    .join("\n")
}

// ---- inlined from registry/default/product/data-grid/data-grid-pagination.tsx ----
export function DataGridPagination({
  pageSizeOptions = [10, 25, 50, 100],
  className,
}: {
  pageSizeOptions?: number[]
  className?: string
}) {
  const { table, rowCount } = useDataGridContext<unknown>()
  const { pageIndex, pageSize } = table.getState().pagination
  const totalRows = rowCount ?? table.getFilteredRowModel().rows.length
  const pageCount = Math.max(table.getPageCount(), 1)
  const rangeStart = totalRows === 0 ? 0 : pageIndex * pageSize + 1
  const rangeEnd = Math.min((pageIndex + 1) * pageSize, totalRows)
  const pageSizeItems = pageSizeOptions.map((size) => ({
    label: String(size),
    value: String(size),
  }))
  const pageButtonClass = buttonVariants({
    variant: "link",
    size: "icon",
    className: "size-7",
  })

  return (
    <div
      data-slot="data-grid-pagination"
      className={cn(
        "ms-auto flex min-w-0 flex-wrap items-center justify-end gap-x-[var(--hui-space-4)] gap-y-[var(--hui-space-2)]",
        className,
      )}
    >
      <div className="flex items-center gap-[var(--hui-space-2)] whitespace-nowrap [font-size:var(--hui-font-size-small)] text-[var(--hui-color-foreground-base-secondary)]">
        <span>Rows per page</span>
        <Select
          items={pageSizeItems}
          value={String(pageSize)}
          onValueChange={(value) =>
            table.setPagination({ pageIndex: 0, pageSize: Number(value) })
          }
        >
          <SelectTrigger size="sm" className="w-16" aria-label="Rows per page">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {pageSizeItems.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <span
        role="status"
        aria-live="polite"
        className="whitespace-nowrap tabular-nums [font-size:var(--hui-font-size-small)] text-[var(--hui-color-foreground-base-secondary)]"
      >
        {rangeStart} to {rangeEnd} of {totalRows}
      </span>

      <Pagination className="mx-0 w-auto justify-end" aria-label="Data grid pagination">
        <PaginationContent>
          <PaginationItem>
            <PaginationLink
              aria-label="Go to previous page"
              render={
                <button
                  type="button"
                  disabled={pageIndex === 0}
                  onClick={() => table.previousPage()}
                />
              }
              className={pageButtonClass}
            >
              <ChevronLeftIcon aria-hidden />
            </PaginationLink>
          </PaginationItem>
          {getDataGridPageItems(pageIndex, pageCount).map((item, index) =>
            item.type === "page" ? (
              <PaginationItem key={item.page}>
                <PaginationLink
                  isActive={item.page === pageIndex}
                  aria-label={`Go to page ${item.page + 1}`}
                  render={<button type="button" onClick={() => table.setPageIndex(item.page)} />}
                  className={cn(pageButtonClass, "tabular-nums")}
                >
                  {item.page + 1}
                </PaginationLink>
              </PaginationItem>
            ) : (
              <PaginationItem key={`ellipsis-${index}`}>
                <PaginationEllipsis />
              </PaginationItem>
            ),
          )}
          <PaginationItem>
            <PaginationLink
              aria-label="Go to next page"
              render={
                <button
                  type="button"
                  disabled={pageIndex >= pageCount - 1}
                  onClick={() => table.nextPage()}
                />
              }
              className={pageButtonClass}
            >
              <ChevronRightIcon aria-hidden />
            </PaginationLink>
          </PaginationItem>
        </PaginationContent>
      </Pagination>
    </div>
  )
}

// ---- inlined from registry/default/ui/popover.tsx ----
const Popover = PopoverPrimitive.Root

function PopoverTrigger(props: PopoverPrimitive.Trigger.Props) {
  return <PopoverPrimitive.Trigger data-slot="popover-trigger" {...props} />
}

function PopoverPopup({
  children,
  className,
  side = "bottom",
  align = "center",
  sideOffset = 4,
  ...props
}: PopoverPrimitive.Popup.Props & {
  side?: PopoverPrimitive.Positioner.Props["side"]
  align?: PopoverPrimitive.Positioner.Props["align"]
  sideOffset?: PopoverPrimitive.Positioner.Props["sideOffset"]
}) {
  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Positioner
        data-slot="popover-positioner"
        className="z-[var(--hui-z-index-portal)]"
        side={side}
        sideOffset={sideOffset}
        align={align}
      >
        <PopoverPrimitive.Popup
          data-slot="popover-content"
          className={cn(
            "box-border max-h-(--available-height) min-w-[var(--hui-space-17)] max-w-[min(20rem,var(--available-width))] origin-(--transform-origin) overflow-x-hidden overflow-y-auto overscroll-contain rounded-[var(--hui-radius-2)] border-[0.5px] border-[var(--hui-color-border-overlay)] bg-[var(--hui-color-background-overlay)] p-[var(--hui-space-5)] text-[var(--hui-color-foreground-base-primary)] shadow-[var(--hui-shadow-overlay,var(--hui-shadow-soft))] outline-0 [font-size:var(--hui-font-size-regular)] [letter-spacing:var(--hui-letter-spacing-regular)] [line-height:var(--hui-line-height-regular)] [transition:opacity_var(--hui-duration-normal)_var(--hui-ease-out)] data-ending-style:opacity-0 data-starting-style:opacity-0 motion-safe:[transition:opacity_var(--hui-duration-normal)_var(--hui-ease-out),scale_var(--hui-duration-normal)_var(--hui-ease-out)] motion-safe:data-ending-style:scale-[0.97] motion-safe:data-starting-style:scale-[0.97] will-change-[opacity]",
            className
          )}
          {...props}
        >
          {children}
        </PopoverPrimitive.Popup>
      </PopoverPrimitive.Positioner>
    </PopoverPrimitive.Portal>
  )
}

function PopoverClose({ ...props }: PopoverPrimitive.Close.Props) {
  return <PopoverPrimitive.Close data-slot="popover-close" {...props} />
}

function PopoverTitle({ className, ...props }: PopoverPrimitive.Title.Props) {
  return (
    <PopoverPrimitive.Title
      data-slot="popover-title"
      className={cn(
        "m-0 text-[var(--hui-color-foreground-base-primary)] [font-size:var(--hui-font-size-large)] [font-style:normal] [font-weight:var(--hui-font-weight-medium)] [letter-spacing:var(--hui-letter-spacing-large)] [line-height:var(--hui-line-height-large)]",
        className
      )}
      {...props}
    />
  )
}

function PopoverDescription({
  className,
  ...props
}: PopoverPrimitive.Description.Props) {
  return (
    <PopoverPrimitive.Description
      data-slot="popover-description"
      className={cn(
        "m-0 text-[var(--hui-color-foreground-base-secondary)] [font-size:var(--hui-font-size-control,13px)] [font-style:normal] [font-weight:var(--hui-font-weight-regular)] [letter-spacing:var(--hui-letter-spacing-regular)] [line-height:var(--hui-line-height-regular)]",
        className
      )}
      {...props}
    />
  )
}
/**
 * @deprecated Kept so existing imports keep working. It renders a plain `div`
 * and does not change where the popup opens; the popup positions against its
 * trigger.
 */
function PopoverAnchor({ ...props }: React.ComponentProps<"div">) {
  return <div data-slot="popover-anchor" {...props} />
}

export { PopoverAnchor, Popover, PopoverTrigger, PopoverPopup, PopoverPopup as PopoverContent, PopoverTitle, PopoverDescription, PopoverClose };

// ---- inlined from registry/default/ui/toolbar.tsx ----
function Toolbar({
  className,
  ...props
}: ToolbarPrimitive.Root.Props & React.RefAttributes<HTMLDivElement>) {
  return (
    <ToolbarPrimitive.Root
      data-slot="toolbar"
      className={cn(
        "flex items-center gap-[var(--hui-density-group-gap,var(--hui-space-1))] max-w-full overflow-x-auto overflow-y-clip rounded-[calc(var(--hui-radius-2)+var(--hui-density-group-gap,var(--hui-space-1)))] border-[0.5px] border-[var(--hui-color-border-base-primary)] p-[var(--hui-density-group-gap,var(--hui-space-1))] data-[orientation=vertical]:flex-col data-[orientation=vertical]:[&_[data-slot=toolbar-button]]:w-full data-[orientation=vertical]:[&_[data-slot=toolbar-group]]:flex-col [&>*]:border-0",
        className
      )}
      {...props}
    />
  )
}

function ToolbarButton({ className, ...props }: ToolbarPrimitive.Button.Props) {
  return (
    <ToolbarPrimitive.Button
      data-slot="toolbar-button"
      className={cn(className)}
      {...props}
    />
  )
}

function ToolbarLink({ className, ...props }: ToolbarPrimitive.Link.Props) {
  return (
    <ToolbarPrimitive.Link
      data-slot="toolbar-link"
      className={cn(className)}
      {...props}
    />
  )
}

function ToolbarInput({ className, ...props }: ToolbarPrimitive.Input.Props) {
  return (
    <ToolbarPrimitive.Input
      data-slot="toolbar-input"
      className={cn(className)}
      {...props}
    />
  )
}

function ToolbarGroup({ className, ...props }: ToolbarPrimitive.Group.Props) {
  return (
    <ToolbarPrimitive.Group
      data-slot="toolbar-group"
      className={cn(
        "flex items-center gap-[var(--hui-density-group-gap,var(--hui-space-1))] bg-transparent p-0 [&>*]:border-0",
        className
      )}
      {...props}
    />
  )
}

function ToolbarSeparator({
  className,
  ...props
}: ToolbarPrimitive.Separator.Props) {
  return (
    <ToolbarPrimitive.Separator
      data-slot="toolbar-separator"
      className={cn(
        "shrink-0 bg-[var(--hui-color-border-base-primary)] data-[orientation=horizontal]:h-[0.5px] data-[orientation=horizontal]:w-[calc(100%-var(--hui-space-3))] data-[orientation=vertical]:h-[var(--hui-space-5)] data-[orientation=vertical]:w-[0.5px]",
        className
      )}
      {...props}
    />
  )
}

export { Toolbar, ToolbarGroup, ToolbarSeparator, ToolbarButton, ToolbarLink, ToolbarInput };

// ---- inlined from registry/default/ui/tooltip.tsx ----
const TooltipProvider = TooltipPrimitive.Provider

const Tooltip = TooltipPrimitive.Root

function TooltipTrigger(props: TooltipPrimitive.Trigger.Props) {
  return <TooltipPrimitive.Trigger data-slot="tooltip-trigger" {...props} />
}

function TooltipPopup({
  className,
  arrowClassName,
  align = "center",
  sideOffset,
  side = "top",
  showArrow = true,
  children,
  ...props
}: TooltipPrimitive.Popup.Props & {
  align?: TooltipPrimitive.Positioner.Props["align"]
  side?: TooltipPrimitive.Positioner.Props["side"]
  sideOffset?: TooltipPrimitive.Positioner.Props["sideOffset"]
  arrowClassName?: string
  showArrow?: boolean
}) {
  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Positioner
        data-slot="tooltip-positioner"
        className="z-[var(--hui-z-index-portal)]"
        // The arrow needs room between the trigger and the popup.
        sideOffset={sideOffset ?? (showArrow ? 14 : 4)}
        align={align}
        side={side}
      >
        <TooltipPrimitive.Popup
          data-slot="tooltip-content"
          className={cn(
            "relative box-border w-fit max-w-[min(400px,var(--available-width))] rounded-[var(--hui-radius-1)] border-[0.5px] border-[var(--hui-color-border-overlay)] bg-[var(--hui-color-background-overlay)] px-[var(--hui-space-3)] py-[var(--hui-space-2)] text-[var(--hui-color-foreground-base-primary)] shadow-[var(--hui-shadow-overlay,var(--hui-shadow-soft))] [font-size:var(--hui-font-size-small)] [font-weight:var(--hui-font-weight-medium)] [letter-spacing:var(--hui-letter-spacing-small)] [line-height:var(--hui-line-height-small)] [transition:opacity_var(--hui-duration-fast)_var(--hui-ease-out)] data-ending-style:opacity-0 data-instant:[transition-duration:0ms] data-starting-style:opacity-0 motion-safe:[transition:opacity_var(--hui-duration-fast)_var(--hui-ease-out),transform_var(--hui-duration-fast)_var(--hui-ease-out)] motion-safe:[&[data-side=top][data-starting-style]]:[transform:translateY(calc(-1*var(--hui-space-1)))] motion-safe:[&[data-side=top][data-ending-style]]:[transform:translateY(calc(-1*var(--hui-space-1)))] motion-safe:[&[data-side=right][data-starting-style]]:[transform:translateX(var(--hui-space-1))] motion-safe:[&[data-side=right][data-ending-style]]:[transform:translateX(var(--hui-space-1))] motion-safe:[&[data-side=bottom][data-starting-style]]:[transform:translateY(var(--hui-space-1))] motion-safe:[&[data-side=bottom][data-ending-style]]:[transform:translateY(var(--hui-space-1))] motion-safe:[&[data-side=left][data-starting-style]]:[transform:translateX(calc(-1*var(--hui-space-1)))] motion-safe:[&[data-side=left][data-ending-style]]:[transform:translateX(calc(-1*var(--hui-space-1)))] motion-safe:[&[data-side=top][data-align=start][data-starting-style]]:[transform:translate(calc(-1*var(--hui-space-1)),calc(-1*var(--hui-space-1)))] motion-safe:[&[data-side=top][data-align=start][data-ending-style]]:[transform:translate(calc(-1*var(--hui-space-1)),calc(-1*var(--hui-space-1)))] motion-safe:[&[data-side=top][data-align=end][data-starting-style]]:[transform:translate(var(--hui-space-1),calc(-1*var(--hui-space-1)))] motion-safe:[&[data-side=top][data-align=end][data-ending-style]]:[transform:translate(var(--hui-space-1),calc(-1*var(--hui-space-1)))] motion-safe:[&[data-side=bottom][data-align=start][data-starting-style]]:[transform:translate(calc(-1*var(--hui-space-1)),var(--hui-space-1))] motion-safe:[&[data-side=bottom][data-align=start][data-ending-style]]:[transform:translate(calc(-1*var(--hui-space-1)),var(--hui-space-1))] motion-safe:[&[data-side=bottom][data-align=end][data-starting-style]]:[transform:translate(var(--hui-space-1),var(--hui-space-1))] motion-safe:[&[data-side=bottom][data-align=end][data-ending-style]]:[transform:translate(var(--hui-space-1),var(--hui-space-1))]",
            className
          )}
          {...props}
        >
          {children}
          {/* Inside the popup so the arrow fades and moves with it. */}
          {showArrow && <TooltipArrow className={arrowClassName} />}
        </TooltipPrimitive.Popup>
      </TooltipPrimitive.Positioner>
    </TooltipPrimitive.Portal>
  )
}

function TooltipArrow({
  className,
  children,
  ...props
}: TooltipPrimitive.Arrow.Props) {
  return (
    <TooltipPrimitive.Arrow
      data-slot="tooltip-arrow"
      className={cn(
        "z-[var(--hui-z-index-portal)] flex data-[side=top]:bottom-[-10.5px] data-[side=bottom]:top-[-10.5px] data-[side=bottom]:rotate-180 data-[side=left]:right-[-15px] data-[side=left]:-rotate-90 data-[side=inline-start]:right-[-15px] data-[side=inline-start]:-rotate-90 data-[side=right]:left-[-15px] data-[side=right]:rotate-90 data-[side=inline-end]:left-[-15px] data-[side=inline-end]:rotate-90 [&_svg]:text-[var(--hui-color-background-overlay)]",
        className
      )}
      {...props}
    >
      {children ?? (
        // The top strip covers the popup's border under the arrow's base, so the
        // two slanted edges continue the border without a seam.
        <svg width="20" height="11" viewBox="0 -1 20 11" fill="none" aria-hidden="true">
          <path d="M0 -1H20V0L10 10L0 0Z" fill="currentColor" />
          <path
            d="M0 0L10 10L20 0"
            stroke="var(--hui-color-border-overlay)"
            strokeWidth="0.5"
          />
        </svg>
      )}
    </TooltipPrimitive.Arrow>
  )
}

export { TooltipProvider, Tooltip, TooltipTrigger, TooltipArrow, TooltipPopup, TooltipPopup as TooltipContent };

// ---- inlined from registry/default/product/data-grid/data-grid-toolbar.tsx ----
export function DataGridToolbar({
  className,
  children,
  ...props
}: React.ComponentProps<typeof Toolbar>) {
  return (
    <Toolbar
      data-slot="data-grid-toolbar"
      className={cn(
        "min-w-0 flex-wrap items-center gap-[var(--hui-space-2)] overflow-visible rounded-none border-0 p-0",
        className,
      )}
      {...props}
    >
      {children}
    </Toolbar>
  )
}

export function DataGridToolbarSpacer({ className }: { className?: string }) {
  return <span aria-hidden className={cn("min-w-0 flex-1", className)} />
}

export interface DataGridSearchProps extends Omit<
  React.ComponentProps<typeof Input>,
  "value" | "onChange" | "size" | "type"
> {
  placeholder?: string
  debounceMs?: number
  ariaLabel?: string
}

export function DataGridSearch({
  placeholder = "Search...",
  debounceMs,
  ariaLabel,
  className,
  ...props
}: DataGridSearchProps) {
  const { table } = useDataGridContext<unknown>()
  const externalValue = String(table.getState().globalFilter ?? "")
  const [draft, setDraft] = React.useState({
    value: externalValue,
    externalValue,
  })
  const value =
    draft.externalValue === externalValue ? draft.value : externalValue

  React.useEffect(() => {
    if (value === externalValue) return
    if (debounceMs === undefined) {
      table.setGlobalFilter(value)
      table.setPageIndex(0)
      return
    }

    const timeout = window.setTimeout(() => {
      table.setGlobalFilter(value)
      table.setPageIndex(0)
    }, debounceMs)

    return () => window.clearTimeout(timeout)
  }, [debounceMs, externalValue, table, value])

  const defaultLabel = placeholder.replace(/\.{3}$/, "").trim()

  return (
    <span
      data-slot="data-grid-search"
      className={cn("relative block w-full sm:w-64", className)}
    >
      <SearchIcon
        aria-hidden
        className="pointer-events-none absolute start-[var(--hui-space-3)] top-1/2 z-1 size-3.5 -translate-y-1/2 text-[var(--hui-color-foreground-base-tertiary)]"
      />
      <Input
        type="search"
        aria-label={ariaLabel?.trim() || defaultLabel || "Search data grid"}
        placeholder={placeholder}
        value={value}
        onChange={(event) =>
          setDraft({ value: event.target.value, externalValue })
        }
        size="sm"
        className="[&>[data-slot=input]]:!ps-[calc(var(--hui-space-3)+var(--hui-space-5)+2px)]"
        {...props}
      />
    </span>
  )
}

function normalizeOptions(options?: DataGridFilterOption[] | string[]) {
  return (options ?? []).map((option) =>
    typeof option === "string" ? { label: option, value: option } : option,
  )
}

function DataGridFilterValueField({
  type,
  options,
  value,
  onChange,
  label,
}: {
  type: string
  options?: DataGridFilterOption[] | string[]
  value: unknown
  onChange: (value: unknown) => void
  label: string
}) {
  const normalizedOptions = normalizeOptions(options)

  if (type === "enum" || type === "boolean") {
    const items =
      type === "boolean"
        ? [
            { label: "Yes", value: "true" },
            { label: "No", value: "false" },
          ]
        : normalizedOptions

    return (
      <Select
        items={items}
        value={String(value ?? "")}
        onValueChange={onChange}
      >
        <SelectTrigger aria-label={label} className="w-full">
          <SelectValue placeholder="Choose a value" />
        </SelectTrigger>
        <SelectContent>
          {items.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    )
  }

  return (
    <Input
      aria-label={label}
      type={type === "date" ? "date" : type === "number" || type === "currency" ? "number" : "text"}
      value={String(value ?? "")}
      onChange={(event) => onChange(event.target.value)}
    />
  )
}

export function DataGridFilterTrigger({ className }: { className?: string }) {
  const { table } = useDataGridContext<unknown>()
  const filterableColumns = table
    .getAllLeafColumns()
    .filter((column) => getDataGridColumnMeta(column).filter)
  const [columnId, setColumnId] = React.useState(
    filterableColumns[0]?.id ?? "",
  )
  const selectedColumn = filterableColumns.find(
    (column) => column.id === columnId,
  )
  const config = selectedColumn
    ? getDataGridColumnMeta(selectedColumn).filter
    : undefined
  const type = config?.type ?? "text"
  const operators = DATA_GRID_FILTER_OPERATORS[type]
  const [selectedOperator, setSelectedOperator] = React.useState(
    operators[0]?.value ?? "",
  )
  const operator = operators.some((item) => item.value === selectedOperator)
    ? selectedOperator
    : operators[0]?.value ?? ""
  const [value, setValue] = React.useState<unknown>("")
  const [valueTo, setValueTo] = React.useState<unknown>("")
  const activeOperator = operators.find((item) => item.value === operator)

  if (filterableColumns.length === 0) return null

  const columnItems = filterableColumns.map((column) => ({
    label: getDataGridColumnTitle(column),
    value: column.id,
  }))
  const operatorItems = operators.map((item) => ({
    label: item.label,
    value: item.value,
  }))
  const hasRequiredValue =
    !activeOperator?.needsValue ||
    (String(value).trim() !== "" &&
      (!activeOperator.needsSecondValue || String(valueTo).trim() !== ""))

  const apply = () => {
    if (!selectedColumn || !hasRequiredValue) return
    const nextValue: DataGridFilterValue = {
      operator,
      ...(activeOperator?.needsValue && {
        value: operator === "is-any-of" ? [value] : value,
      }),
      ...(activeOperator?.needsSecondValue && { valueTo }),
    }
    selectedColumn.setFilterValue(nextValue)
    table.setPageIndex(0)
  }

  return (
    <Popover>
      <PopoverTrigger
        render={<Button variant="outline" size="sm" className={className} />}
      >
        <FunnelPlusIcon aria-hidden />
        Add filter
      </PopoverTrigger>
      <PopoverPopup align="start" className="w-72 max-w-[calc(100vw-2rem)] p-[var(--hui-space-4)]">
        <PopoverTitle className="mb-[var(--hui-space-4)]">Add filter</PopoverTitle>
        <div className="grid gap-[var(--hui-space-4)]">
          <label className="grid gap-[var(--hui-space-2)] [font-size:var(--hui-font-size-small)]">
            <span>Column</span>
            <Select
              items={columnItems}
              value={columnId}
              onValueChange={(nextValue) => {
                if (!nextValue) return
                const nextColumn = filterableColumns.find(
                  (column) => column.id === nextValue,
                )
                const nextType = nextColumn
                  ? getDataGridColumnMeta(nextColumn).filter?.type
                  : undefined
                setColumnId(nextValue)
                setSelectedOperator(
                  nextType
                    ? DATA_GRID_FILTER_OPERATORS[nextType][0]?.value ?? ""
                    : "",
                )
                setValue("")
                setValueTo("")
              }}
            >
              <SelectTrigger aria-label="Filter column" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {columnItems.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </label>
          <label className="grid gap-[var(--hui-space-2)] [font-size:var(--hui-font-size-small)]">
            <span>Condition</span>
            <Select
              items={operatorItems}
              value={operator}
              onValueChange={(nextValue) =>
                nextValue && setSelectedOperator(nextValue)
              }
            >
              <SelectTrigger aria-label="Filter condition" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {operatorItems.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </label>
          {activeOperator?.needsValue && (
            <label className="grid gap-[var(--hui-space-2)] [font-size:var(--hui-font-size-small)]">
              <span>Value</span>
              <DataGridFilterValueField
                type={type}
                options={config?.options}
                value={value}
                onChange={setValue}
                label="Filter value"
              />
            </label>
          )}
          {activeOperator?.needsSecondValue && (
            <label className="grid gap-[var(--hui-space-2)] [font-size:var(--hui-font-size-small)]">
              <span>Second value</span>
              <DataGridFilterValueField
                type={type}
                options={config?.options}
                value={valueTo}
                onChange={setValueTo}
                label="Second filter value"
              />
            </label>
          )}
          <div className="flex justify-end gap-[var(--hui-space-2)]">
            <PopoverClose render={<Button variant="ghost" size="sm" />}>Cancel</PopoverClose>
            <PopoverClose
              render={<Button variant="outline" size="sm" disabled={!hasRequiredValue} onClick={apply} />}
            >
              Apply
            </PopoverClose>
          </div>
        </div>
      </PopoverPopup>
    </Popover>
  )
}

export function DataGridActiveFilters({ className }: { className?: string }) {
  const { table } = useDataGridContext<unknown>()
  const filters = table.getState().columnFilters
  if (filters.length === 0) return null

  return (
    <div
      data-slot="data-grid-active-filters"
      className={cn("flex min-w-0 flex-wrap items-center gap-[var(--hui-space-2)]", className)}
    >
      <span role="status" className="sr-only">
        {table.getFilteredRowModel().rows.length} results
      </span>
      {filters.map((filter) => {
        const column = table.getColumn(filter.id)
        if (!column) return null
        const label = formatDataGridFilter(
          getDataGridColumnTitle(column),
          filter.value as DataGridFilterValue,
        )

        return (
          <Button
            key={filter.id}
            variant="outline"
            size="sm"
            aria-label={`Remove filter: ${label}`}
            onClick={() => column.setFilterValue(undefined)}
            className="max-w-64 border-dashed ps-[var(--hui-space-3)] pe-[var(--hui-space-2)]"
          >
            <span className="truncate">{label}</span>
            <XIcon aria-hidden className="size-3.5 text-[var(--hui-color-foreground-base-tertiary)]" />
          </Button>
        )
      })}
      {filters.length > 1 && (
        <Button variant="ghost" size="sm" onClick={() => table.resetColumnFilters()}>
          Clear all
        </Button>
      )}
    </div>
  )
}

export function DataGridColumnVisibility({
  className,
  label = "Columns",
}: {
  className?: string
  label?: string
}) {
  const { table, resetView } = useDataGridContext<unknown>()
  const columns = table.getAllLeafColumns().filter((column) => column.getCanHide())
  if (columns.length === 0) return null

  return (
    <Menu>
      <MenuTrigger render={<Button variant="outline" size="sm" className={className} />}>
        <Settings2Icon aria-hidden />
        {label}
      </MenuTrigger>
      <MenuPopup align="end">
        <MenuGroup>
          <MenuGroupLabel>{label}</MenuGroupLabel>
          {columns.map((column) => (
            <MenuCheckboxItem
              key={column.id}
              checked={column.getIsVisible()}
              onCheckedChange={(checked) => column.toggleVisibility(checked)}
            >
              {getDataGridColumnTitle(column)}
            </MenuCheckboxItem>
          ))}
        </MenuGroup>
        <MenuSeparator />
        <MenuItem onClick={() => table.toggleAllColumnsVisible(true)}>Show all</MenuItem>
        <MenuItem onClick={resetView}>Reset view</MenuItem>
      </MenuPopup>
    </Menu>
  )
}

export function DataGridExport({
  className,
  fileName = "data-grid.csv",
  onExport,
}: {
  className?: string
  fileName?: string
  onExport?: () => void
}) {
  const { table } = useDataGridContext<unknown>()

  const exportRows = () => {
    if (onExport) {
      onExport()
      return
    }

    const columns = table
      .getVisibleLeafColumns()
      .filter((column) => column.id !== "select" && column.id !== "actions")
    const csv = buildDataGridCsv(
      columns.map(getDataGridColumnTitle),
      table.getFilteredRowModel().rows.map((row) =>
        columns.map((column) => row.getValue(column.id)),
      ),
    )
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }))
    const link = document.createElement("a")
    link.href = url
    link.download = fileName
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <Button variant="outline" size="sm" className={className} onClick={exportRows}>
      <DownloadIcon aria-hidden />
      Export CSV
    </Button>
  )
}

export function DataGridRefresh({
  className,
  onRefresh,
}: {
  className?: string
  onRefresh: () => void | Promise<void>
}) {
  const { refreshing } = useDataGridContext<unknown>()

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            variant="outline"
            size="icon-sm"
            aria-label="Refresh data"
            className={className}
            disabled={refreshing}
            onClick={onRefresh}
          />
        }
      >
        <RefreshIcon aria-hidden className={cn(refreshing && "motion-safe:animate-spin")} />
      </TooltipTrigger>
      <TooltipPopup>Refresh data</TooltipPopup>
    </Tooltip>
  )
}

type DataGridSearchConfig = {
  placeholder?: string
  debounceMs?: number
  ariaLabel?: string
}

type DataGridPaginationConfig = {
  defaultPageSize?: number
  pageSizeOptions?: number[]
}

type DataGridToolbarConfig = {
  export?: boolean | { fileName?: string; onExport?: () => void }
  refresh?: { onRefresh: () => void | Promise<void> }
  actions?: React.ReactNode
}

function isPaginationState(value: unknown): value is PaginationState {
  return Boolean(
    value &&
      typeof value === "object" &&
      typeof (value as PaginationState).pageIndex === "number" &&
      typeof (value as PaginationState).pageSize === "number",
  )
}

function isStateObject<T extends object>(value: unknown): value is T {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

export interface DataGridProps<TData> {
  columns: DataGridColumn<TData, unknown>[]
  data: TData[]
  children?: React.ReactNode
  className?: string
  caption?: string
  getRowId?: (row: TData, index: number) => string
  getRowLabel?: (row: Row<TData>) => string
  getRowSelectionDisabledReason?: (row: Row<TData>) => string | undefined

  search?: boolean | DataGridSearchConfig
  sorting?: boolean | SortingState
  filters?: boolean | ColumnFiltersState
  inlineFilters?: boolean
  pagination?: boolean | DataGridPaginationConfig | PaginationState
  selection?: boolean | RowSelectionState | ((row: Row<TData>) => boolean)
  columnVisibility?: boolean | VisibilityState
  columnResize?: boolean
  columnReorder?: boolean
  columnPinning?: boolean | ColumnPinningState
  stickyHeader?: boolean
  keyboardNavigation?: boolean
  virtualize?: boolean | DataGridVirtualization
  density?: DataGridDensity
  maxHeight?: number | string
  toolbar?: DataGridToolbarConfig

  loading?: boolean
  refreshing?: boolean
  error?: string | null
  onRetry?: () => void
  rowCount?: number
  pageCount?: number
  emptyState?: React.ReactNode
  noResultsState?: React.ReactNode

  manualSorting?: boolean
  manualFiltering?: boolean
  manualPagination?: boolean

  defaultSorting?: SortingState
  defaultFilters?: ColumnFiltersState
  defaultGlobalSearch?: string
  defaultPagination?: PaginationState
  defaultSelection?: RowSelectionState
  defaultColumnVisibility?: VisibilityState
  defaultColumnOrder?: ColumnOrderState
  defaultColumnSizing?: ColumnSizingState
  defaultColumnPinning?: ColumnPinningState

  globalSearch?: string
  onGlobalSearchChange?: OnChangeFn<string>
  onSortingChange?: OnChangeFn<SortingState>
  onFiltersChange?: OnChangeFn<ColumnFiltersState>
  onPaginationChange?: OnChangeFn<PaginationState>
  onSelectionChange?: OnChangeFn<RowSelectionState>
  onColumnVisibilityChange?: OnChangeFn<VisibilityState>
  columnOrder?: ColumnOrderState
  onColumnOrderChange?: OnChangeFn<ColumnOrderState>
  columnSizing?: ColumnSizingState
  onColumnSizingChange?: OnChangeFn<ColumnSizingState>
  onColumnPinningChange?: OnChangeFn<ColumnPinningState>
  onCellEdit?: (event: DataGridEditEvent<TData>) => void | Promise<void>
}

function normalizeColumns<TData>(
  columns: DataGridColumn<TData, unknown>[],
  selectable: boolean,
  pinSelection: boolean,
  getRowLabel?: (row: Row<TData>) => string,
  getRowSelectionDisabledReason?: (row: Row<TData>) => string | undefined,
) {
  const prepared = columns.map((column) => {
    const options = column as DataGridColumn<TData, unknown>
    const type = options.filter?.type ?? options.type ?? "text"
    const align =
      options.align ??
      (options.type === "number" || options.type === "currency" ? "right" : undefined)
    const meta: DataGridColumnMeta<TData> = {
      ...((column.meta ?? {}) as DataGridColumnMeta<TData>),
      ...(align && { align }),
      type,
      ...(options.filter && { filter: options.filter }),
      reorderable: options.reorderable ?? true,
      editable: options.editable ?? false,
      ...(options.edit && { edit: options.edit }),
      ...(options.hideBelow && { hideBelow: options.hideBelow }),
      ...(options.priority && { priority: options.priority }),
    }

    return {
      ...column,
      meta,
      enableSorting: options.sortable ?? column.enableSorting ?? true,
      enableColumnFilter:
        options.filterable ?? column.enableColumnFilter ?? Boolean(options.filter),
      enableHiding: options.hideable ?? column.enableHiding ?? true,
      enableResizing: options.resizable ?? column.enableResizing ?? true,
      enablePinning: options.pinnable ?? column.enablePinning ?? true,
      ...(options.filter && !column.filterFn && { filterFn: dataGridFilterFn }),
    } as DataGridColumn<TData, unknown>
  })

  if (selectable && !prepared.some((column) => column.id === "select")) {
    prepared.unshift({
      id: "select",
      header: "Select",
      size: 44,
      minSize: 44,
      maxSize: 44,
      enableSorting: false,
      enableColumnFilter: false,
      enableHiding: false,
      enableResizing: false,
      enablePinning: pinSelection,
      reorderable: false,
      meta: { align: "center", reorderable: false },
      cell: ({ row }) => {
        const label = getRowLabel?.(row) ?? `Select row ${row.index + 1}`
        const disabledReason = !row.getCanSelect()
          ? getRowSelectionDisabledReason?.(row)
          : undefined

        return (
          <Checkbox
            aria-label={disabledReason ? `${label}. ${disabledReason}` : label}
            checked={row.getIsSelected()}
            disabled={!row.getCanSelect()}
            onClick={(event) => event.stopPropagation()}
            onCheckedChange={(checked) => row.toggleSelected(Boolean(checked))}
          />
        )
      },
    } as DataGridColumn<TData, unknown>)
  }

  return prepared
}

export function DataGridRoot<TData>({
  columns,
  data,
  children,
  className,
  caption,
  getRowId,
  getRowLabel,
  getRowSelectionDisabledReason,
  search = false,
  sorting = true,
  filters = false,
  inlineFilters = false,
  pagination = false,
  selection = false,
  columnVisibility = false,
  columnResize = false,
  columnReorder = false,
  columnPinning = false,
  stickyHeader = false,
  keyboardNavigation = false,
  virtualize = false,
  density: densityProp,
  maxHeight,
  toolbar,
  loading = false,
  refreshing = false,
  error = null,
  onRetry,
  rowCount,
  pageCount,
  emptyState,
  noResultsState,
  manualSorting = false,
  manualFiltering = false,
  manualPagination = false,
  defaultSorting = [],
  defaultFilters = [],
  defaultGlobalSearch = "",
  defaultPagination,
  defaultSelection = {},
  defaultColumnVisibility = {},
  defaultColumnOrder = [],
  defaultColumnSizing = {},
  defaultColumnPinning = {},
  globalSearch,
  onGlobalSearchChange,
  onSortingChange,
  onFiltersChange,
  onPaginationChange,
  onSelectionChange,
  onColumnVisibilityChange,
  columnOrder,
  onColumnOrderChange,
  columnSizing,
  onColumnSizingChange,
  onColumnPinningChange,
  onCellEdit,
}: DataGridProps<TData>) {
  const inheritedDensity = useDensity()
  const density = densityProp ?? inheritedDensity ?? "default"
  const selectable = selection !== false
  const filtersEnabled = filters !== false
  const paginationEnabled = pagination !== false
  const columnVisibilityEnabled = columnVisibility !== false
  const columnPinningEnabled = columnPinning !== false
  const virtualization: false | DataGridVirtualization =
    virtualize === false ? false : virtualize === true ? {} : virtualize
  const pageConfig =
    typeof pagination === "object" && !isPaginationState(pagination)
      ? pagination
      : undefined
  const initialPageSize = pageConfig?.defaultPageSize ?? 25
  const viewportRef = React.useRef<HTMLDivElement>(null)

  const resolvedColumns = React.useMemo(
    () =>
      normalizeColumns(
        columns,
        selectable,
        columnPinningEnabled,
        getRowLabel,
        getRowSelectionDisabledReason,
      ),
    [
      columns,
      selectable,
      columnPinningEnabled,
      getRowLabel,
      getRowSelectionDisabledReason,
    ],
  )

  const controlledSorting = Array.isArray(sorting) ? sorting : undefined
  const controlledFilters = Array.isArray(filters) ? filters : undefined
  const controlledPagination = isPaginationState(pagination)
    ? pagination
    : undefined
  const controlledSelection = isStateObject<RowSelectionState>(selection)
    ? selection
    : undefined
  const controlledVisibility = isStateObject<VisibilityState>(columnVisibility)
    ? columnVisibility
    : undefined
  const controlledPinning = isStateObject<ColumnPinningState>(columnPinning)
    ? columnPinning
    : undefined

  const table = useReactTable({
    data,
    columns: resolvedColumns,
    getCoreRowModel: getCoreRowModel(),
    ...(manualSorting
      ? { manualSorting: true as const }
      : { getSortedRowModel: getSortedRowModel() }),
    ...(manualFiltering
      ? { manualFiltering: true as const }
      : { getFilteredRowModel: getFilteredRowModel() }),
    ...(manualPagination
      ? { manualPagination: true as const, pageCount }
      : paginationEnabled
        ? { getPaginationRowModel: getPaginationRowModel() }
        : {}),
    enableSorting: sorting !== false,
    enableMultiSort: true,
    enableRowSelection: typeof selection === "function" ? selection : selectable,
    enableColumnResizing: columnResize,
    columnResizeMode: "onChange",
    getRowId,
    ...(rowCount !== undefined && { rowCount }),
    initialState: {
      sorting: defaultSorting,
      columnFilters: defaultFilters,
      globalFilter: defaultGlobalSearch,
      pagination:
        defaultPagination ?? { pageIndex: 0, pageSize: initialPageSize },
      rowSelection: defaultSelection,
      columnVisibility: defaultColumnVisibility,
      columnOrder: defaultColumnOrder,
      columnSizing: defaultColumnSizing,
      columnPinning: {
        ...defaultColumnPinning,
        ...(columnPinningEnabled && selectable
          ? {
              left: Array.from(
                new Set(["select", ...(defaultColumnPinning.left ?? [])]),
              ),
            }
          : {}),
      },
    },
    state: {
      ...(controlledSorting !== undefined && { sorting: controlledSorting }),
      ...(controlledFilters !== undefined && { columnFilters: controlledFilters }),
      ...(controlledPagination !== undefined && { pagination: controlledPagination }),
      ...(controlledSelection !== undefined && { rowSelection: controlledSelection }),
      ...(controlledVisibility !== undefined && { columnVisibility: controlledVisibility }),
      ...(controlledPinning !== undefined && { columnPinning: controlledPinning }),
      ...(globalSearch !== undefined && { globalFilter: globalSearch }),
      ...(columnOrder !== undefined && { columnOrder }),
      ...(columnSizing !== undefined && { columnSizing }),
    },
    ...(onSortingChange && { onSortingChange }),
    ...(onFiltersChange && { onColumnFiltersChange: onFiltersChange }),
    ...(onPaginationChange && { onPaginationChange }),
    ...(onSelectionChange && { onRowSelectionChange: onSelectionChange }),
    ...(onColumnVisibilityChange && { onColumnVisibilityChange }),
    ...(onColumnOrderChange && { onColumnOrderChange }),
    ...(onColumnSizingChange && { onColumnSizingChange }),
    ...(onColumnPinningChange && { onColumnPinningChange }),
    ...(onGlobalSearchChange && { onGlobalFilterChange: onGlobalSearchChange }),
  })

  const resetView = React.useCallback(() => {
    table.resetColumnOrder()
    table.resetColumnVisibility()
    table.resetColumnSizing()
    table.resetColumnPinning()
    table.resetSorting()
  }, [table])

  const contextValue = {
    table,
    caption,
    density,
    selectable,
    filtersEnabled,
    paginationEnabled,
    inlineFilters,
    columnVisibilityEnabled,
    columnReorderEnabled: columnReorder,
    columnPinningEnabled,
    columnResizeEnabled: columnResize,
    stickyHeader,
    keyboardNavigation,
    virtualization,
    viewportRef,
    loading,
    refreshing,
    error,
    onRetry,
    rowCount,
    emptyState,
    noResultsState,
    getRowLabel,
    getRowSelectionDisabledReason,
    onCellEdit,
    resetView,
  }

  const searchConfig = typeof search === "object" ? search : undefined
  const exportConfig = typeof toolbar?.export === "object" ? toolbar.export : undefined

  return (
    <DataGridProvider value={contextValue}>
      <div
        data-slot="data-grid"
        data-density={density}
        className={cn("w-full min-w-0 space-y-[var(--hui-density-gap,var(--hui-space-4))]", className)}
      >
        {children ?? (
          <>
            {(search || filtersEnabled || columnVisibilityEnabled || toolbar) && (
              <DataGridToolbar>
                {search && (
                  <DataGridSearch
                    placeholder={searchConfig?.placeholder}
                    debounceMs={searchConfig?.debounceMs}
                    ariaLabel={searchConfig?.ariaLabel}
                  />
                )}
                <DataGridActiveFilters />
                {filtersEnabled && <DataGridFilterTrigger />}
                <DataGridToolbarSpacer />
                {columnVisibilityEnabled && <DataGridColumnVisibility />}
                {toolbar?.export && (
                  <DataGridExport
                    fileName={exportConfig?.fileName}
                    onExport={exportConfig?.onExport}
                  />
                )}
                {toolbar?.refresh && (
                  <DataGridRefresh onRefresh={toolbar.refresh.onRefresh} />
                )}
                {toolbar?.actions}
              </DataGridToolbar>
            )}
            <DataGridFrame>
              <DataGridViewport maxHeight={maxHeight}>
                <DataGridTable />
              </DataGridViewport>
              {(paginationEnabled || selectable) && (
                <DataGridFooter>
                  {selectable && <DataGridSelectionStatus />}
                  {paginationEnabled && (
                    <DataGridPagination
                      pageSizeOptions={pageConfig?.pageSizeOptions}
                    />
                  )}
                </DataGridFooter>
              )}
            </DataGridFrame>
          </>
        )}
      </div>
    </DataGridProvider>
  )
}

export function DataGridFrame({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="data-grid-frame"
      className={cn(
        "min-w-0 overflow-hidden rounded-[var(--hui-radius-2)] border-[0.5px] border-[var(--hui-color-border-base-primary)] bg-[var(--hui-color-background-base-primary)]",
        className,
      )}
      {...props}
    />
  )
}

export function DataGridViewport({
  className,
  maxHeight,
  style,
  ...props
}: React.ComponentProps<"div"> & { maxHeight?: number | string }) {
  const { viewportRef, loading, refreshing, virtualization } =
    useDataGridContext<unknown>()
  const resolvedMaxHeight =
    typeof maxHeight === "number" ? `${maxHeight}px` : maxHeight
  return (
    <div
      ref={viewportRef}
      data-slot="data-grid-viewport"
      aria-busy={loading || refreshing || undefined}
      className={cn(
        "relative min-w-0 overflow-auto [&>[data-slot=table-container]]:overflow-visible",
        className,
      )}
      style={{
        containerType: "inline-size",
        ...(virtualization && resolvedMaxHeight
          ? { height: resolvedMaxHeight }
          : {}),
        maxHeight: resolvedMaxHeight,
        ...style,
      }}
      {...props}
    />
  )
}

function getResponsiveClass(hideBelow?: "sm" | "md" | "lg") {
  if (hideBelow === "sm") return "hidden sm:table-cell"
  if (hideBelow === "md") return "hidden md:table-cell"
  if (hideBelow === "lg") return "hidden lg:table-cell"
  return undefined
}

function getAlignmentClass(align?: string) {
  if (align === "right") return "text-right tabular-nums"
  if (align === "center") return "text-center"
  return "text-left"
}

function getPinnedStyles<TData>(column: Column<TData, unknown>) {
  const pinned = column.getIsPinned()
  return {
    ...(pinned === "left" && { left: `${column.getStart("left")}px` }),
    ...(pinned === "right" && { right: `${column.getAfter("right")}px` }),
    ...(pinned && { position: "sticky" as const, zIndex: 2 }),
    width: `${column.getSize()}px`,
  }
}

function getPinnedBoundaryClass<TData>(column: Column<TData, unknown>) {
  if (column.id === "select") return undefined

  const pinned = column.getIsPinned()
  if (pinned === "left" && column.getIsLastColumn("left")) {
    return "border-e border-e-[var(--hui-color-border-base-secondary)]"
  }
  if (pinned === "right" && column.getIsFirstColumn("right")) {
    return "border-s border-s-[var(--hui-color-border-base-secondary)]"
  }
  return undefined
}

function DataGridSelectAllCheckbox() {
  const { table } = useDataGridContext<unknown>()
  return (
    <Checkbox
      aria-label="Select all rows on this page"
      checked={table.getIsAllPageRowsSelected()}
      indeterminate={
        table.getIsSomePageRowsSelected() && !table.getIsAllPageRowsSelected()
      }
      onCheckedChange={(checked) =>
        table.toggleAllPageRowsSelected(Boolean(checked))
      }
    />
  )
}

function DataGridInlineFilter<TData>({
  column,
}: {
  column: Column<TData, unknown>
}) {
  const { table } = useDataGridContext<TData>()
  const config = getDataGridColumnMeta(column).filter
  const existing = column.getFilterValue() as DataGridFilterValue | undefined
  if (!config) return null

  const setValue = (value: unknown) => {
    column.setFilterValue(
      value === ""
        ? undefined
        : {
            operator:
              config.type === "text"
                ? "contains"
                : config.type === "enum" || config.type === "boolean"
                  ? "is"
                  : "equals",
            value,
          },
    )
    table.setPageIndex(0)
  }

  if (config.type === "enum" || config.type === "boolean") {
    const options =
      config.type === "boolean"
        ? [
            { label: "Yes", value: "true" },
            { label: "No", value: "false" },
          ]
        : (config.options ?? []).map((option) =>
            typeof option === "string" ? { label: option, value: option } : option,
          )
    const items = [{ label: "All", value: "__all__" }, ...options]
    return (
      <Select
        items={items}
        value={existing?.value == null ? "__all__" : String(existing.value)}
        onValueChange={(value) => setValue(value === "__all__" ? "" : value)}
      >
        <SelectTrigger size="sm" aria-label={`Filter ${getDataGridColumnTitle(column)}`} className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {items.map((item) => (
            <SelectItem key={item.value} value={item.value}>
              {item.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    )
  }

  return (
    <Input
      size="sm"
      type={config.type === "date" ? "date" : config.type === "number" || config.type === "currency" ? "number" : "search"}
      aria-label={`Filter ${getDataGridColumnTitle(column)}`}
      placeholder={config.type === "text" ? "Search..." : undefined}
      value={String(existing?.value ?? "")}
      onChange={(event) => setValue(event.target.value)}
    />
  )
}

type EditingCell = {
  rowId: string
  columnId: string
  value: unknown
  previousValue: unknown
  saving: boolean
  error: string | null
}

function DataGridEditableCell<TData>({
  cell,
  editing,
  setEditing,
  onMove,
}: {
  cell: Cell<TData, unknown>
  editing: EditingCell
  setEditing: React.Dispatch<React.SetStateAction<EditingCell | null>>
  onMove: (direction: -1 | 1) => void
}) {
  const { onCellEdit } = useDataGridContext<TData>()
  const meta = getDataGridColumnMeta(cell.column)
  const rootRef = React.useRef<HTMLElement | null>(null)

  const focusedRef = React.useRef<HTMLElement | null>(null)

  // Disabling the editor while it saves drops its focus, so a failed save returns it.
  React.useEffect(() => {
    if (!editing.saving && document.activeElement === document.body) focusedRef.current?.focus()
  }, [editing.saving])

  /** Leaves the editor and puts focus back on the cell, unless it has moved elsewhere. */
  const close = () => {
    const tableCell = rootRef.current?.closest<HTMLElement>("[data-grid-row-index]")
    setEditing(null)
    window.requestAnimationFrame(() => {
      const active = document.activeElement
      if (!active || active === document.body || tableCell?.contains(active)) tableCell?.focus()
    })
  }

  const commit = async (
    moveDirection?: -1 | 1,
    valueOverride?: { value: unknown },
  ) => {
    if (!onCellEdit || editing.saving) return
    focusedRef.current = document.activeElement as HTMLElement | null
    setEditing((current) => (current ? { ...current, saving: true, error: null } : current))
    try {
      await onCellEdit({
        row: cell.row,
        columnId: cell.column.id,
        value: valueOverride ? valueOverride.value : editing.value,
        previousValue: editing.previousValue,
      })
      if (moveDirection) {
        setEditing(null)
        onMove(moveDirection)
      } else {
        close()
      }
    } catch (error) {
      setEditing((current) =>
        current
          ? {
              ...current,
              saving: false,
              error: error instanceof Error ? error.message : "Could not save this value. Try again.",
            }
          : current,
      )
    }
  }

  if (meta.edit) {
    return (
      <div
        ref={(node) => {
          rootRef.current = node
        }}
        onKeyDownCapture={(event) => {
          if (event.key === "Tab") {
            event.preventDefault()
            void commit(event.shiftKey ? -1 : 1)
          }
          if (event.key === "Escape") {
            event.preventDefault()
            close()
          }
        }}
      >
        {meta.edit({
          row: cell.row,
          value: editing.value,
          onChange: (value) =>
            setEditing((current) =>
              current ? { ...current, value } : current,
            ),
          onCommit: (...args) =>
            void commit(
              undefined,
              args.length > 0 ? { value: args[0] } : undefined,
            ),
          onCancel: close,
          saving: editing.saving,
          error: editing.error,
        })}
      </div>
    )
  }

  return (
    <span
      ref={(node) => {
        rootRef.current = node
      }}
      className="grid min-w-36 gap-[var(--hui-space-1)]"
    >
      <Input
        autoFocus
        size="sm"
        value={String(editing.value ?? "")}
        disabled={editing.saving}
        aria-invalid={Boolean(editing.error) || undefined}
        aria-label={`Edit ${getDataGridColumnTitle(cell.column)}`}
        onChange={(event) =>
          setEditing((current) =>
            current ? { ...current, value: event.target.value } : current,
          )
        }
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.preventDefault()
            void commit()
          }
          if (event.key === "Escape") {
            event.preventDefault()
            close()
          }
          if (event.key === "Tab") {
            event.preventDefault()
            void commit(event.shiftKey ? -1 : 1)
          }
        }}
      />
      {editing.error && (
        <span role="alert" className="whitespace-normal text-[var(--hui-color-foreground-danger-primary)] [font-size:var(--hui-font-size-micro)]">
          {editing.error}
        </span>
      )}
    </span>
  )
}

export function DataGridTable({ className }: { className?: string }) {
  const {
    table,
    caption,
    density,
    inlineFilters,
    paginationEnabled,
    stickyHeader,
    columnReorderEnabled,
    keyboardNavigation,
    virtualization,
    viewportRef,
    loading,
    error,
    onRetry,
    rowCount,
    emptyState,
    noResultsState,
    onCellEdit,
  } = useDataGridContext<unknown>()
  const rows = table.getRowModel().rows
  const columns = table.getVisibleLeafColumns()
  const columnCount = Math.max(columns.length, 1)
  const tableState = table.getState()
  const isFiltering =
    Boolean(tableState.globalFilter) || tableState.columnFilters.length > 0
  const rowHeight = density === "compact" ? 36 : density === "comfortable" ? 52 : 44
  const rowVirtualizer = useVirtualizer({
    count: virtualization ? rows.length : 0,
    getScrollElement: () => viewportRef.current,
    estimateSize: () => (virtualization ? virtualization.estimateSize : undefined) ?? rowHeight,
    initialRect: virtualization
      ? { width: 0, height: rowHeight * 8 }
      : undefined,
    overscan: (virtualization ? virtualization.overscan : undefined) ?? 8,
  })
  const virtualItems = virtualization ? rowVirtualizer.getVirtualItems() : []
  const renderedRows = virtualization
    ? virtualItems.map((item) => ({ row: rows[item.index], virtualItem: item }))
    : rows.map((row) => ({ row, virtualItem: null }))
  const topPadding = virtualItems[0]?.start ?? 0
  const bottomPadding = virtualItems.length
    ? rowVirtualizer.getTotalSize() - virtualItems[virtualItems.length - 1].end
    : 0
  const [activeCell, setActiveCell] = React.useState({ row: 0, column: 0 })
  const [editing, setEditing] = React.useState<EditingCell | null>(null)
  const draggedColumn = React.useRef<string | null>(null)

  const focusCell = (rowIndex: number, columnIndex: number) => {
    const nextRow = Math.max(0, Math.min(rowIndex, rows.length - 1))
    const nextColumn = Math.max(0, Math.min(columnIndex, columns.length - 1))
    setActiveCell({ row: nextRow, column: nextColumn })
    if (virtualization) rowVirtualizer.scrollToIndex(nextRow, { align: "auto" })
    window.requestAnimationFrame(() => {
      const target = viewportRef.current?.querySelector<HTMLElement>(
        `[data-grid-row-index="${nextRow}"][data-grid-column-index="${nextColumn}"]`,
      )
      target?.focus()
    })
  }

  const beginEditing = (cell: Cell<unknown, unknown>) => {
    const meta = getDataGridColumnMeta(cell.column)
    if (!meta.editable || !onCellEdit) return false
    const value = cell.getValue()
    setEditing({
      rowId: cell.row.id,
      columnId: cell.column.id,
      value,
      previousValue: value,
      saving: false,
      error: null,
    })
    return true
  }

  const handleCellKeyDown = (
    event: React.KeyboardEvent<HTMLTableCellElement>,
    cell: Cell<unknown, unknown>,
    rowIndex: number,
    columnIndex: number,
  ) => {
    if (event.target !== event.currentTarget) return
    let nextRow = rowIndex
    let nextColumn = columnIndex

    if (event.key === "ArrowDown") nextRow += 1
    else if (event.key === "ArrowUp") nextRow -= 1
    else if (event.key === "ArrowRight") nextColumn += 1
    else if (event.key === "ArrowLeft") nextColumn -= 1
    else if (event.key === "Home") nextColumn = event.ctrlKey ? 0 : 0
    else if (event.key === "End") nextColumn = columns.length - 1
    else if (event.key === "Enter") {
      if (!beginEditing(cell)) {
        event.currentTarget.querySelector<HTMLElement>(
          "button, a[href], input, select, textarea, [tabindex]:not([tabindex='-1'])",
        )?.focus()
      }
      event.preventDefault()
      return
    } else if (event.key === " " && cell.row.getCanSelect()) {
      cell.row.toggleSelected()
      event.preventDefault()
      return
    } else return

    if (event.ctrlKey && event.key === "Home") nextRow = 0
    if (event.ctrlKey && event.key === "End") nextRow = rows.length - 1
    event.preventDefault()
    focusCell(nextRow, nextColumn)
  }

  const skeletonRows = Math.min(
    Math.max(tableState.pagination?.pageSize ?? 8, 6),
    10,
  )
  const headerRowCount = 1 + (inlineFilters ? 1 : 0)
  const dataRowOffset = paginationEnabled
    ? tableState.pagination.pageIndex * tableState.pagination.pageSize
    : 0
  const availableDataRowCount =
    rowCount ??
    (paginationEnabled
      ? table.getPrePaginationRowModel().rows.length
      : rows.length)

  return (
    <Table
      aria-label={caption}
      aria-rowcount={
        virtualization ? headerRowCount + availableDataRowCount : undefined
      }
      className={cn("table-fixed", className)}
      style={{ width: `${Math.max(table.getTotalSize(), 1)}px`, minWidth: "100%" }}
    >
      <TableHeader className={cn(!stickyHeader && "static")}>
        <TableRow
          aria-rowindex={virtualization ? 1 : undefined}
          className="hover:bg-transparent"
        >
          {columns.map((column) => {
            const meta = getDataGridColumnMeta(column)
            const sorted = column.getIsSorted()
            const canReorder =
              columnReorderEnabled && meta.reorderable !== false
            return (
              <TableHead
                key={column.id}
                scope="col"
                aria-sort={
                  sorted === "asc"
                    ? "ascending"
                    : sorted === "desc"
                      ? "descending"
                      : undefined
                }
                className={cn(
                  "group/header relative h-9 overflow-visible bg-[var(--hui-color-background-base-secondary)] px-[var(--hui-space-4)] py-0",
                  density === "compact" && "h-8",
                  density === "comfortable" && "h-10",
                  getAlignmentClass(meta.align),
                  getResponsiveClass(meta.hideBelow),
                  getPinnedBoundaryClass(column),
                  column.getIsResizing() && "border-e border-e-[var(--hui-color-border-accent-emphasis)]",
                )}
                style={getPinnedStyles(column)}
              >
                {column.id === "select" ? (
                  <DataGridSelectAllCheckbox />
                ) : (
                  <DataGridColumnHeader
                    column={column}
                    draggable={canReorder}
                    onDragStart={(event) => {
                      draggedColumn.current = column.id
                      event.dataTransfer.effectAllowed = "move"
                      event.dataTransfer.setData("text/plain", column.id)
                    }}
                    onDragOver={(event) => {
                      if (!draggedColumn.current) return
                      event.preventDefault()
                      event.dataTransfer.dropEffect = "move"
                    }}
                    onDrop={(event) => {
                      event.preventDefault()
                      const source =
                        draggedColumn.current ??
                        event.dataTransfer.getData("text/plain")
                      const order = table.getState().columnOrder.length
                        ? table.getState().columnOrder
                        : table.getAllLeafColumns().map((item) => item.id)
                      table.setColumnOrder(
                        moveDataGridColumn(order, source, column.id),
                      )
                      draggedColumn.current = null
                    }}
                    onDragEnd={() => {
                      draggedColumn.current = null
                    }}
                  />
                )}
              </TableHead>
            )
          })}
        </TableRow>
        {inlineFilters && (
          <TableRow
            aria-rowindex={virtualization ? 2 : undefined}
            className="hover:bg-transparent"
          >
            {columns.map((column) => {
              const meta = getDataGridColumnMeta(column)
              return (
                <TableHead
                  key={column.id}
                  className={cn(
                    "h-[3.875rem] px-[var(--hui-space-3)] py-[var(--hui-space-3)]",
                    getResponsiveClass(meta.hideBelow),
                    getPinnedBoundaryClass(column),
                  )}
                  style={getPinnedStyles(column)}
                >
                  <DataGridInlineFilter column={column} />
                </TableHead>
              )
            })}
          </TableRow>
        )}
      </TableHeader>
      <TableBody>
        {error ? (
          <TableRow>
            <TableCell colSpan={columnCount} className="h-60 overflow-visible p-0">
              <DataGridStateViewport>
                <DataGridStateMessage
                  title="Could not load data"
                  description={error}
                  action={
                    onRetry ? (
                      <Button variant="outline" size="sm" onClick={onRetry}>
                        Try again
                      </Button>
                    ) : undefined
                  }
                />
              </DataGridStateViewport>
            </TableCell>
          </TableRow>
        ) : loading ? (
          Array.from({ length: skeletonRows }).map((_, rowIndex) => (
            <TableRow key={`loading-${rowIndex}`} style={{ height: rowHeight }}>
              {columns.map((column, columnIndex) => (
                <TableCell
                  key={column.id}
                  className={cn(
                    "px-[var(--hui-space-4)] py-0",
                    getResponsiveClass(getDataGridColumnMeta(column).hideBelow),
                  )}
                  style={getPinnedStyles(column)}
                >
                  <Skeleton
                    className={cn(
                      "h-[var(--hui-space-4)]",
                      columnIndex % 3 === 0 ? "w-24" : columnIndex % 3 === 1 ? "w-32" : "w-16",
                    )}
                  />
                </TableCell>
              ))}
            </TableRow>
          ))
        ) : rows.length === 0 ? (
          <TableRow>
            <TableCell colSpan={columnCount} className="h-60 overflow-visible p-0">
              <DataGridStateViewport>
                {isFiltering ? (
                  noResultsState ?? (
                    <DataGridStateMessage
                      title="No matching rows"
                      description="Try changing or clearing your filters."
                      action={
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            table.setGlobalFilter("")
                            table.resetColumnFilters()
                          }}
                        >
                          Clear filters
                        </Button>
                      }
                    />
                  )
                ) : (
                  emptyState ?? (
                    <DataGridStateMessage
                      title="No data yet"
                      description="Rows will appear here once they are added."
                    />
                  )
                )}
              </DataGridStateViewport>
            </TableCell>
          </TableRow>
        ) : (
          <>
            {topPadding > 0 && (
              <tr aria-hidden="true">
                <td colSpan={columnCount} style={{ height: topPadding, padding: 0, border: 0 }} />
              </tr>
            )}
            {renderedRows.map(({ row, virtualItem }) => {
              const rowPosition = virtualItem?.index ?? rows.indexOf(row)
              return (
                <TableRow
                  key={row.id}
                  aria-rowindex={
                    virtualization
                      ? headerRowCount + dataRowOffset + rowPosition + 1
                      : undefined
                  }
                  data-state={row.getIsSelected() ? "selected" : undefined}
                  data-index={virtualItem?.index}
                  className="transition-colors duration-100 hover:bg-[var(--hui-color-background-base-primary-hover)]"
                  style={{ height: rowHeight }}
                >
                  {row.getVisibleCells().map((cell, columnIndex) => {
                    const meta = getDataGridColumnMeta(cell.column)
                    const isEditing =
                      editing?.rowId === row.id &&
                      editing.columnId === cell.column.id
                    return (
                      <TableCell
                        key={cell.id}
                        data-grid-row-index={rowPosition}
                        data-grid-column-index={columnIndex}
                        tabIndex={
                          keyboardNavigation &&
                          activeCell.row === rowPosition &&
                          activeCell.column === columnIndex
                            ? 0
                            : keyboardNavigation
                              ? -1
                              : undefined
                        }
                        className={cn(
                          "px-[var(--hui-space-4)] py-0 [font-size:var(--hui-font-size-regular)] outline-none focus-visible:shadow-[inset_0_0_0_2px_var(--hui-color-border-accent-emphasis)]",
                          getAlignmentClass(meta.align),
                          getResponsiveClass(meta.hideBelow),
                          getPinnedBoundaryClass(cell.column),
                          cell.column.getIsResizing() &&
                            "border-e border-e-[var(--hui-color-border-accent-emphasis)]",
                        )}
                        style={getPinnedStyles(cell.column)}
                        onFocus={() =>
                          setActiveCell({
                            row: rowPosition,
                            column: columnIndex,
                          })
                        }
                        onDoubleClick={() => beginEditing(cell)}
                        onKeyDown={(event) =>
                          handleCellKeyDown(
                            event,
                            cell,
                            rowPosition,
                            columnIndex,
                          )
                        }
                      >
                        {isEditing && editing ? (
                          <DataGridEditableCell
                            cell={cell}
                            editing={editing}
                            setEditing={setEditing}
                            onMove={(direction) =>
                              focusCell(rowPosition, columnIndex + direction)
                            }
                          />
                        ) : (
                          flexRender(
                            cell.column.columnDef.cell,
                            cell.getContext(),
                          )
                        )}
                      </TableCell>
                    )
                  })}
                </TableRow>
              )
            })}
            {bottomPadding > 0 && (
              <tr aria-hidden="true">
                <td colSpan={columnCount} style={{ height: bottomPadding, padding: 0, border: 0 }} />
              </tr>
            )}
          </>
        )}
      </TableBody>
    </Table>
  )
}

function DataGridStateViewport({ children }: { children: React.ReactNode }) {
  return (
    <div
      data-slot="data-grid-state"
      className="sticky start-0 flex min-h-60 w-[100cqw]"
    >
      {children}
    </div>
  )
}

export function DataGridStateMessage({
  title,
  description,
  action,
  className,
}: {
  title: string
  description: string
  action?: React.ReactNode
  className?: string
}) {
  return (
    <Empty className={cn("min-h-60 rounded-none border-0 p-[var(--hui-space-8)]", className)}>
      <EmptyHeader>
        <EmptyTitle className="font-sans [font-size:var(--hui-font-size-regular)] [font-weight:var(--hui-font-weight-medium)]">
          {title}
        </EmptyTitle>
        <EmptyDescription>{description}</EmptyDescription>
      </EmptyHeader>
      {action && <EmptyContent>{action}</EmptyContent>}
    </Empty>
  )
}

export function DataGridFooter({
  className,
  ...props
}: React.ComponentProps<"div">) {
  const { table, loading, error } = useDataGridContext<unknown>()
  if (!loading && (error || table.getFilteredRowModel().rows.length === 0)) {
    return null
  }

  return (
    <div
      data-slot="data-grid-footer"
      className={cn(
        "flex min-h-11 flex-wrap items-center gap-x-[var(--hui-space-4)] gap-y-[var(--hui-space-2)] border-t-[0.5px] border-[var(--hui-color-border-base-primary)] px-[var(--hui-space-4)] py-[var(--hui-space-2)]",
        className,
      )}
      {...props}
    />
  )
}

export function DataGridSelectionStatus({
  className,
  children,
}: {
  className?: string
  children?: React.ReactNode
}) {
  const { table } = useDataGridContext<unknown>()
  const selectedCount = Object.values(table.getState().rowSelection).filter(Boolean).length
  if (selectedCount === 0) return null

  return (
    <div
      data-slot="data-grid-selection-status"
      className={cn(
        "flex flex-wrap items-center gap-[var(--hui-space-3)] [font-size:var(--hui-font-size-small)] text-[var(--hui-color-foreground-base-secondary)]",
        className,
      )}
    >
      <span role="status">
        {selectedCount} {selectedCount === 1 ? "row" : "rows"} selected
      </span>
      {children}
      <Button variant="link" size="xs" onClick={() => table.resetRowSelection()}>
        Clear
      </Button>
    </div>
  )
}

export function DataGridRowActions({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="data-grid-row-actions"
      className={cn("flex justify-end", className)}
      onClick={(event) => event.stopPropagation()}
      {...props}
    />
  )
}

export const DataGrid = Object.assign(DataGridRoot, {
  Root: DataGridRoot,
  Toolbar: DataGridToolbar,
  ToolbarSpacer: DataGridToolbarSpacer,
  Search: DataGridSearch,
  Filters: DataGridActiveFilters,
  FilterTrigger: DataGridFilterTrigger,
  ColumnVisibility: DataGridColumnVisibility,
  Export: DataGridExport,
  Refresh: DataGridRefresh,
  Frame: DataGridFrame,
  Viewport: DataGridViewport,
  Table: DataGridTable,
  Footer: DataGridFooter,
  SelectionStatus: DataGridSelectionStatus,
  Pagination: DataGridPagination,
  RowActions: DataGridRowActions,
})

export default DataGrid
