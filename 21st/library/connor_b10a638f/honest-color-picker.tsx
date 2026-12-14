"use client"

import * as React from "react"
import { Slider as SliderPrimitive } from "@base-ui/react/slider"
import { clampChroma, clampRgb, converter, formatHex, formatHex8, formatHsl, formatRgb, parse, toGamut } from "culori"
import { cn } from "@/lib/utils"
import { Input as InputPrimitive } from "@base-ui/react/input"
import { Combobox as ComboboxPrimitive, Select as SelectPrimitive } from "@base-ui/react"
import { cva, type VariantProps } from "class-variance-authority"
import { Check as CheckIcon, ChevronDown as ChevronDownIcon } from "honestui/icons"
import { Checkbox as CheckboxPrimitive } from "@base-ui/react/checkbox"
import { CheckboxGroup as CheckboxGroupPrimitive } from "@base-ui/react/checkbox-group"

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

const SUPPORTED_MODES = ["hex", "hsl", "rgb", "oklch"] as const
const CHROMA_MAX = 0.4
const CANVAS_RESOLUTION = 96
const AREA_STEP = 0.01
const AREA_STEP_LARGE = 0.1

type ModeType = (typeof SUPPORTED_MODES)[number]

type ColorObject = {
  l: number
  c: number
  h: number
  alpha?: number
}

type ColorPickerContextValue = ColorObject & {
  alpha: number
  mode: ModeType
  setColor: (color: Partial<ColorObject>) => void
  setMode: (mode: ModeType) => void
}

const toOklch = converter("oklch")
const toRgb = converter("rgb")
const toHsl = converter("hsl")
const toSrgb = toGamut("rgb", "oklch")
const FALLBACK_COLOR: ColorObject = { l: 1, c: 0, h: 0, alpha: 1 }

const ColorPickerContext = React.createContext<
  ColorPickerContextValue | undefined
>(undefined)

function useColorPicker() {
  const context = React.useContext(ColorPickerContext)

  if (!context) {
    throw new Error("ColorPicker components must be used within ColorPicker")
  }

  return context
}

function round(value: number, precision: number) {
  return Number.parseFloat(value.toFixed(precision))
}

function clamp01(value: number) {
  return Math.max(0, Math.min(1, value))
}

function normalizeHue(value: number) {
  return ((value % 360) + 360) % 360
}

function parseColor(value: string): ColorObject {
  const parsed = parse(value)
  if (!parsed) return FALLBACK_COLOR

  const oklch = toOklch(parsed)
  if (!oklch) return FALLBACK_COLOR

  const chroma = oklch.c ?? 0
  return {
    l: oklch.l ?? 0,
    c: chroma,
    h:
      chroma === 0 || !Number.isFinite(oklch.h)
        ? 0
        : normalizeHue(oklch.h as number),
    alpha: oklch.alpha ?? 1,
  }
}

function formatOklch(color: ColorObject) {
  const lightness = round(color.l, 4)
  const chroma = round(color.c, 4)
  const hue = chroma === 0 ? 0 : round(normalizeHue(color.h), 2)
  const alpha = color.alpha ?? 1
  const body = `${lightness} ${chroma} ${hue}`

  return alpha === 1
    ? `oklch(${body})`
    : `oklch(${body} / ${round(alpha, 4)})`
}

function formatColor(
  value: string,
  format: "hex" | "rgb" | "hsl" | "oklch"
) {
  const parsed = parse(value)
  if (!parsed) return null

  if (format === "oklch") {
    const oklch = toOklch(parsed)
    if (!oklch) return null

    return formatOklch({
      l: oklch.l ?? 0,
      c: oklch.c ?? 0,
      h: Number.isFinite(oklch.h) ? (oklch.h as number) : 0,
      alpha: oklch.alpha ?? 1,
    })
  }

  const safe = toSrgb(parsed)
  if (!safe) return null

  if (format === "hex") {
    const hex =
      (safe.alpha ?? 1) === 1 ? formatHex(safe) : formatHex8(safe)
    return hex?.toUpperCase() ?? null
  }

  if (format === "hsl") return formatHsl(safe) ?? null
  return formatRgb(safe) ?? null
}

function getColorString(color: ColorObject, mode: ModeType) {
  if (mode === "oklch") return formatOklch(color)

  const rgb = toRgb({
    mode: "oklch",
    l: color.l,
    c: color.c,
    h: color.h,
    alpha: color.alpha ?? 1,
  })
  if (!rgb) return ""

  const clipped = clampRgb(rgb)
  if (mode === "hex") {
    const hex =
      (clipped.alpha ?? 1) === 1
        ? formatHex(clipped)
        : formatHex8(clipped)
    return hex?.toUpperCase() ?? ""
  }

  if (mode === "hsl") return formatHsl(clipped) ?? ""
  return formatRgb(clipped) ?? ""
}

function oklchToRgb(lightness: number, chroma: number, hue: number) {
  return toRgb({ mode: "oklch", l: lightness, c: chroma, h: hue })
}

type HslColor = {
  h: number
  s: number
  l: number
}

function oklchToHsl(color: ColorObject): HslColor {
  const hsl = toHsl({
    mode: "oklch",
    l: color.l,
    c: color.c,
    h: color.h,
    alpha: color.alpha ?? 1,
  })

  if (!hsl) return { h: color.h, s: 0, l: 100 }

  return {
    h:
      color.c <= 1e-6 || !Number.isFinite(hsl.h)
        ? color.h
        : normalizeHue(hsl.h as number),
    s: clamp01(hsl.s ?? 0) * 100,
    l: clamp01(hsl.l ?? 0) * 100,
  }
}

function hslToOklch(
  hue: number,
  saturation: number,
  lightness: number,
  alpha = 1
): ColorObject {
  const oklch = toOklch({
    mode: "hsl",
    h: normalizeHue(hue),
    s: clamp01(saturation / 100),
    l: clamp01(lightness / 100),
    alpha,
  })

  if (!oklch) return { l: 0, c: 0, h: hue, alpha }

  return {
    l: oklch.l ?? 0,
    c: oklch.c ?? 0,
    h: Number.isFinite(oklch.h) ? (oklch.h as number) : hue,
    alpha,
  }
}

function clampToSrgb(color: ColorObject): ColorObject {
  // A round trip through OKLCH leaves sRGB edge colors (pure blue, cyan) a hair
  // outside [0, 1]. Treat those as in gamut instead of cutting their chroma.
  const rgb = toRgb({ mode: "oklch", l: color.l, c: color.c, h: color.h })
  const epsilon = 1e-6
  if (
    [rgb.r, rgb.g, rgb.b].every(
      (channel) => channel >= -epsilon && channel <= 1 + epsilon
    )
  ) {
    return color
  }

  const result = clampChroma(
    {
      mode: "oklch",
      l: color.l,
      c: color.c,
      h: color.h,
      alpha: color.alpha ?? 1,
    },
    "oklch",
    "rgb"
  )

  return {
    l: result.l ?? color.l,
    c: result.c ?? 0,
    h: result.h ?? color.h,
    alpha: result.alpha ?? color.alpha ?? 1,
  }
}

type ColorPickerProps = Omit<
  React.ComponentProps<"div">,
  "defaultValue" | "onChange"
> & {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string, mode: ModeType) => void
  defaultMode?: ModeType
  mode?: ModeType
  onModeChange?: (mode: ModeType) => void
}

function ColorPickerRoot({
  value,
  defaultValue = "#FFFFFF",
  onValueChange,
  defaultMode = "hex",
  mode: providedMode,
  onModeChange,
  className,
  ...props
}: ColorPickerProps) {
  const providedColor = React.useMemo(
    () => (value ? parseColor(value) : undefined),
    [value]
  )
  const [internalColor, setInternalColor] = React.useState(() =>
    parseColor(defaultValue)
  )
  const [internalMode, setInternalMode] = React.useState(defaultMode)
  const mode = providedMode ?? internalMode

  const rawColor = React.useMemo<ColorObject>(
    () => ({
      l: providedColor?.l ?? internalColor.l,
      c: providedColor?.c ?? internalColor.c,
      h: providedColor?.h ?? internalColor.h,
      alpha: providedColor?.alpha ?? internalColor.alpha ?? 1,
    }),
    [internalColor, providedColor]
  )
  const displayedColor = React.useMemo(
    () => (mode === "oklch" ? rawColor : clampToSrgb(rawColor)),
    [mode, rawColor]
  )
  const rawColorRef = React.useRef(rawColor)

  React.useEffect(() => {
    rawColorRef.current = rawColor
  }, [rawColor])

  const setColor = React.useCallback(
    (nextColor: Partial<ColorObject>) => {
      const next = { ...rawColorRef.current, ...nextColor }
      rawColorRef.current = next

      if (value === undefined) {
        setInternalColor(next)
      }

      onValueChange?.(getColorString(next, mode), mode)
    },
    [mode, onValueChange, value]
  )

  const setMode = React.useCallback(
    (nextMode: ModeType) => {
      if (providedMode === undefined) {
        setInternalMode(nextMode)
      }
      onModeChange?.(nextMode)
    },
    [onModeChange, providedMode]
  )

  const contextValue = React.useMemo<ColorPickerContextValue>(
    () => ({
      l: displayedColor.l,
      c: displayedColor.c,
      h: displayedColor.h,
      alpha: displayedColor.alpha ?? 1,
      mode,
      setColor,
      setMode,
    }),
    [displayedColor, mode, setColor, setMode]
  )

  return (
    <ColorPickerContext.Provider value={contextValue}>
      <div
        data-slot="color-picker"
        className={cn(
          "flex w-full flex-col gap-[var(--hui-space-4)]",
          className
        )}
        {...props}
      />
    </ColorPickerContext.Provider>
  )
}

ColorPickerRoot.displayName = "ColorPicker"

type ColorPickerAreaProps = React.ComponentProps<"div"> & {
  /** Writes the announced value from the two percentages, across and up. */
  getAriaValueText?: (x: number, y: number) => string
}

function ColorPickerArea(props: ColorPickerAreaProps) {
  const { mode } = useColorPicker()
  return mode === "oklch" ? (
    <OklchColorArea {...props} />
  ) : (
    <HslColorArea {...props} />
  )
}

ColorPickerArea.displayName = "ColorPicker.Area"

function getAreaPoint(
  event: React.PointerEvent<HTMLDivElement>,
  element: HTMLDivElement
) {
  const rect = element.getBoundingClientRect()
  return {
    x: clamp01((event.clientX - rect.left) / rect.width),
    y: clamp01((event.clientY - rect.top) / rect.height),
  }
}

function OklchColorArea({
  className,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
  onKeyDown,
  "aria-label": ariaLabel = "Color area, chroma and lightness",
  getAriaValueText = (chromaPercent, lightnessPercent) =>
    `chroma ${chromaPercent}%, lightness ${lightnessPercent}%`,
  ...props
}: ColorPickerAreaProps) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null)
  const draggingRef = React.useRef(false)
  const { l: lightness, c: chroma, h: hue, setColor } = useColorPicker()

  React.useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    let cancelled = false
    const frame = requestAnimationFrame(() => {
      if (cancelled) return

      const context = canvas.getContext("2d")
      if (!context) return

      const image = context.createImageData(
        CANVAS_RESOLUTION,
        CANVAS_RESOLUTION
      )

      for (let y = 0; y < CANVAS_RESOLUTION; y += 1) {
        const nextLightness = 1 - y / (CANVAS_RESOLUTION - 1)
        for (let x = 0; x < CANVAS_RESOLUTION; x += 1) {
          const nextChroma =
            (x / (CANVAS_RESOLUTION - 1)) * CHROMA_MAX
          const rgb = oklchToRgb(nextLightness, nextChroma, hue)
          const index = (y * CANVAS_RESOLUTION + x) * 4

          image.data[index] = Math.round(clamp01(rgb?.r ?? 0.5) * 255)
          image.data[index + 1] = Math.round(
            clamp01(rgb?.g ?? 0.5) * 255
          )
          image.data[index + 2] = Math.round(
            clamp01(rgb?.b ?? 0.5) * 255
          )
          image.data[index + 3] = 255
        }
      }

      context.putImageData(image, 0, 0)
    })

    return () => {
      cancelled = true
      cancelAnimationFrame(frame)
    }
  }, [hue])

  const applyPosition = React.useCallback(
    (x: number, y: number) => {
      setColor({ c: clamp01(x) * CHROMA_MAX, l: 1 - clamp01(y) })
    },
    [setColor]
  )

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    onPointerDown?.(event)
    if (event.defaultPrevented) return

    event.preventDefault()
    draggingRef.current = true
    event.currentTarget.setPointerCapture(event.pointerId)
    const point = getAreaPoint(event, event.currentTarget)
    applyPosition(point.x, point.y)
  }

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    onPointerMove?.(event)
    if (!draggingRef.current || event.defaultPrevented) return

    const point = getAreaPoint(event, event.currentTarget)
    applyPosition(point.x, point.y)
  }

  const stopDragging = (event: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = false
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
  }

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event)
    if (event.defaultPrevented) return

    let x = clamp01(chroma / CHROMA_MAX)
    let y = clamp01(1 - lightness)
    const step = event.shiftKey ? AREA_STEP_LARGE : AREA_STEP

    switch (event.key) {
      case "ArrowLeft":
        x -= step
        break
      case "ArrowRight":
        x += step
        break
      case "ArrowUp":
        y -= step
        break
      case "ArrowDown":
        y += step
        break
      case "PageUp":
        y -= AREA_STEP_LARGE
        break
      case "PageDown":
        y += AREA_STEP_LARGE
        break
      case "Home":
        x = 0
        break
      case "End":
        x = 1
        break
      default:
        return
    }

    event.preventDefault()
    applyPosition(x, y)
  }

  const x = clamp01(chroma / CHROMA_MAX)
  const y = clamp01(1 - lightness)
  const valueText = getAriaValueText(
    Math.round(x * 100),
    Math.round(lightness * 100)
  )

  return (
    <div
      {...props}
      role="slider"
      tabIndex={0}
      aria-label={ariaLabel}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(x * 100)}
      aria-valuetext={valueText}
      data-slot="color-picker-area"
      className={cn(
        "relative aspect-square w-full touch-none overflow-hidden rounded-[var(--hui-radius-2)] border-[0.5px] border-[var(--hui-color-border-base-primary)] select-none focus-visible:[outline:var(--hui-focus-ring)] focus-visible:outline-offset-[var(--hui-focus-ring-offset-inset)]",
        className
      )}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={(event) => {
        onPointerUp?.(event)
        stopDragging(event)
      }}
      onPointerCancel={(event) => {
        onPointerCancel?.(event)
        stopDragging(event)
      }}
      onKeyDown={handleKeyDown}
    >
      <canvas
        ref={canvasRef}
        width={CANVAS_RESOLUTION}
        height={CANVAS_RESOLUTION}
        className="block size-full"
        data-slot="color-picker-area-canvas"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 block size-3.5 rounded-full border-[3px] border-white shadow-[0_0_0_0.5px_oklch(0_0_0/0.3),var(--hui-shadow-soft)]"
        style={{
          backgroundColor: formatOklch({
            l: lightness,
            c: chroma,
            h: hue,
          }),
          transform: "translate(-50%, -50%)",
          left: `${round(x * 100, 4)}%`,
          top: `${round(y * 100, 4)}%`,
        }}
        data-slot="color-picker-area-thumb"
      />
    </div>
  )
}

function HslColorArea({
  className,
  style,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
  onKeyDown,
  "aria-label": ariaLabel = "Color area, saturation and brightness",
  getAriaValueText = (saturation, brightness) =>
    `saturation ${saturation}%, brightness ${brightness}%`,
  ...props
}: ColorPickerAreaProps) {
  const draggingRef = React.useRef(false)
  const { l: lightness, c: chroma, h: hue, setColor } = useColorPicker()
  const hsl = React.useMemo(
    () => oklchToHsl({ l: lightness, c: chroma, h: hue }),
    [chroma, hue, lightness]
  )
  const hueColor = `hsl(${round(hsl.h, 4)} 100% 50%)`

  const applyPosition = React.useCallback(
    (x: number, y: number) => {
      const nextX = clamp01(x)
      const saturation = nextX * 100
      const topLightness = nextX < 0.01 ? 100 : 50 + 50 * (1 - nextX)
      const next = hslToOklch(
        hsl.h,
        saturation,
        topLightness * (1 - clamp01(y))
      )
      setColor(next)
    },
    [hsl.h, setColor]
  )

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    onPointerDown?.(event)
    if (event.defaultPrevented) return

    event.preventDefault()
    draggingRef.current = true
    event.currentTarget.setPointerCapture(event.pointerId)
    const point = getAreaPoint(event, event.currentTarget)
    applyPosition(point.x, point.y)
  }

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    onPointerMove?.(event)
    if (!draggingRef.current || event.defaultPrevented) return

    const point = getAreaPoint(event, event.currentTarget)
    applyPosition(point.x, point.y)
  }

  const stopDragging = (event: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = false
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
  }

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    onKeyDown?.(event)
    if (event.defaultPrevented) return

    let x = clamp01(hsl.s / 100)
    const topLightness = x < 0.01 ? 100 : 50 + 50 * (1 - x)
    let y = clamp01(1 - hsl.l / topLightness)
    const step = event.shiftKey ? AREA_STEP_LARGE : AREA_STEP

    switch (event.key) {
      case "ArrowLeft":
        x -= step
        break
      case "ArrowRight":
        x += step
        break
      case "ArrowUp":
        y -= step
        break
      case "ArrowDown":
        y += step
        break
      case "PageUp":
        y -= AREA_STEP_LARGE
        break
      case "PageDown":
        y += AREA_STEP_LARGE
        break
      case "Home":
        x = 0
        break
      case "End":
        x = 1
        break
      default:
        return
    }

    event.preventDefault()
    applyPosition(x, y)
  }

  const x = clamp01(hsl.s / 100)
  const topLightness = x < 0.01 ? 100 : 50 + 50 * (1 - x)
  const y = clamp01(1 - hsl.l / topLightness)
  const valueText = getAriaValueText(
    Math.round(hsl.s),
    Math.round((hsl.l / topLightness) * 100)
  )

  return (
    <div
      {...props}
      role="slider"
      tabIndex={0}
      aria-label={ariaLabel}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(hsl.s)}
      aria-valuetext={valueText}
      data-slot="color-picker-area"
      className={cn(
        "relative aspect-square w-full touch-none overflow-hidden rounded-[var(--hui-radius-2)] border-[0.5px] border-[var(--hui-color-border-base-primary)] select-none focus-visible:[outline:var(--hui-focus-ring)] focus-visible:outline-offset-[var(--hui-focus-ring-offset-inset)]",
        className
      )}
      style={{
        ...style,
        backgroundColor: hueColor,
        backgroundImage:
          "linear-gradient(0deg, rgb(0 0 0), transparent), linear-gradient(90deg, rgb(255 255 255), transparent)",
      }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={(event) => {
        onPointerUp?.(event)
        stopDragging(event)
      }}
      onPointerCancel={(event) => {
        onPointerCancel?.(event)
        stopDragging(event)
      }}
      onKeyDown={handleKeyDown}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute block size-3.5 rounded-full border-[3px] border-white shadow-[0_0_0_0.5px_oklch(0_0_0/0.3),var(--hui-shadow-soft)]"
        style={{
          backgroundColor: `hsl(${round(hsl.h, 4)} ${round(hsl.s, 4)}% ${round(hsl.l, 4)}%)`,
          left: `${round(x * 100, 4)}%`,
          top: `${round(y * 100, 4)}%`,
          transform: "translate(-50%, -50%)",
        }}
        data-slot="color-picker-area-thumb"
      />
    </div>
  )
}

const sliderRootClassName =
  "relative flex w-full touch-none items-center select-none data-disabled:opacity-50"
const sliderControlClassName = "flex w-full items-center"
const sliderTrackClassName =
  "relative h-[var(--hui-space-4)] w-full grow rounded-[var(--hui-radius-3)] border-[0.5px] border-[var(--hui-color-border-base-primary)]"
const sliderIndicatorClassName =
  "absolute h-full rounded-[var(--hui-radius-full)] bg-transparent"
const sliderThumbClassName =
  "absolute block size-3.5 rounded-full border-[3px] border-white shadow-[0_0_0_0.5px_oklch(0_0_0/0.3),var(--hui-shadow-soft)] outline-none has-focus-visible:[outline:var(--hui-focus-ring)] has-focus-visible:outline-offset-[var(--hui-focus-ring-offset-accent)]"

type ColorPickerHueProps = Omit<
  SliderPrimitive.Root.Props,
  "defaultValue" | "max" | "min" | "onValueChange" | "step" | "value"
>

function ColorPickerHue({
  className,
  "aria-label": ariaLabel,
  ...props
}: ColorPickerHueProps) {
  const { l: lightness, c: chroma, h: hue, mode, setColor } =
    useColorPicker()
  const isOklch = mode === "oklch"
  const hsl = React.useMemo(
    () => (isOklch ? null : oklchToHsl({ l: lightness, c: chroma, h: hue })),
    [chroma, hue, isOklch, lightness]
  )
  const value = isOklch ? hue : (hsl?.h ?? 0)

  const handleValueChange = (nextValue: number | number[]) => {
    const nextHue = Array.isArray(nextValue) ? (nextValue[0] ?? 0) : nextValue

    if (isOklch) {
      setColor({ h: nextHue })
      return
    }

    if (!hsl) return
    setColor(hslToOklch(nextHue, hsl.s, hsl.l))
  }

  return (
    <SliderPrimitive.Root
      // Keep the thumb inside the 192px column at 0 and 100%.
      thumbAlignment="edge"
      {...props}
      className={cn(sliderRootClassName, className)}
      max={360}
      step={isOklch ? 0.1 : 1}
      value={value}
      onValueChange={handleValueChange}
      data-slot="color-picker-hue"
    >
      <SliderPrimitive.Control
        className={sliderControlClassName}
        data-slot="color-picker-slider-control"
      >
        <SliderPrimitive.Track
          className={sliderTrackClassName}
          style={{
            background: isOklch
              ? "linear-gradient(90deg in oklch, oklch(0.7 0.18 0), oklch(0.7 0.18 60), oklch(0.7 0.18 120), oklch(0.7 0.18 180), oklch(0.7 0.18 240), oklch(0.7 0.18 300), oklch(0.7 0.18 360))"
              : "linear-gradient(90deg, #ff0000, #ffff00, #00ff00, #00ffff, #0000ff, #ff00ff, #ff0000)",
          }}
          data-slot="color-picker-slider-track"
        >
          <SliderPrimitive.Indicator
            className={sliderIndicatorClassName}
            data-slot="color-picker-slider-range"
          />
          <SliderPrimitive.Thumb
            className={sliderThumbClassName}
            aria-label={ariaLabel ?? (isOklch ? "OKLCH hue" : "HSL hue")}
            style={{
              // Match the track the thumb sits on.
              backgroundColor: isOklch
                ? `oklch(0.7 0.18 ${round(value, 4)})`
                : `hsl(${round(value, 4)} 100% 50%)`,
            }}
            data-slot="color-picker-slider-thumb"
          />
        </SliderPrimitive.Track>
      </SliderPrimitive.Control>
    </SliderPrimitive.Root>
  )
}

ColorPickerHue.displayName = "ColorPicker.Hue"

type ColorPickerAlphaProps = Omit<
  SliderPrimitive.Root.Props,
  "defaultValue" | "max" | "min" | "onValueChange" | "step" | "value"
>

function ColorPickerAlpha({
  className,
  "aria-label": ariaLabel = "Alpha",
  ...props
}: ColorPickerAlphaProps) {
  const { l: lightness, c: chroma, h: hue, alpha, setColor } =
    useColorPicker()

  return (
    <SliderPrimitive.Root
      // Keep the thumb inside the 192px column at 0 and 100%.
      thumbAlignment="edge"
      {...props}
      className={cn(sliderRootClassName, className)}
      max={100}
      step={1}
      value={alpha * 100}
      onValueChange={(nextValue) => {
        const value = Array.isArray(nextValue)
          ? (nextValue[0] ?? 100)
          : nextValue
        setColor({ alpha: value / 100 })
      }}
      data-slot="color-picker-alpha"
    >
      <SliderPrimitive.Control
        className={sliderControlClassName}
        data-slot="color-picker-slider-control"
      >
        <SliderPrimitive.Track
          className={cn(
            sliderTrackClassName,
            "bg-[var(--hui-color-background-base-primary)]"
          )}
          style={{
            backgroundImage:
              "linear-gradient(45deg, var(--hui-color-border-base-primary) 25%, transparent 25%), linear-gradient(-45deg, var(--hui-color-border-base-primary) 25%, transparent 25%), linear-gradient(45deg, transparent 75%, var(--hui-color-border-base-primary) 75%), linear-gradient(-45deg, transparent 75%, var(--hui-color-border-base-primary) 75%)",
            backgroundPosition: "0 0, 0 6px, 6px -6px, -6px 0",
            backgroundSize: "12px 12px",
          }}
          data-slot="color-picker-slider-track"
        >
          <span
            aria-hidden="true"
            className="absolute inset-0 rounded-[var(--hui-radius-3)]"
            style={{
              backgroundImage: `linear-gradient(90deg, transparent, ${formatOklch(
                { l: lightness, c: chroma, h: hue }
              )})`,
            }}
            data-slot="color-picker-alpha-gradient"
          />
          <SliderPrimitive.Indicator
            className={sliderIndicatorClassName}
            data-slot="color-picker-slider-range"
          />
          <SliderPrimitive.Thumb
            className={sliderThumbClassName}
            aria-label={ariaLabel}
            style={{
              backgroundColor: formatOklch({
                l: lightness,
                c: chroma,
                h: hue,
                alpha,
              }),
            }}
            data-slot="color-picker-slider-thumb"
          />
        </SliderPrimitive.Track>
      </SliderPrimitive.Control>
    </SliderPrimitive.Root>
  )
}

ColorPickerAlpha.displayName = "ColorPicker.Alpha"

type ColorPickerInputProps = Omit<
  React.ComponentProps<typeof Input>,
  "defaultValue" | "value"
> & {
  copyable?: boolean
  /** Name of the copy button. */
  copyLabel?: string
  /** Name of the copy button just after copying. */
  copiedLabel?: string
}

function ColorPickerInput({
  copyable = false,
  copyLabel = "Copy color",
  copiedLabel = "Color copied",
  className,
  onChange,
  onBlur,
  onKeyDown,
  ...props
}: ColorPickerInputProps) {
  const {
    l: lightness,
    c: chroma,
    h: hue,
    alpha,
    mode,
    setColor,
  } = useColorPicker()
  const [copied, setCopied] = React.useState(false)
  const copiedTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(
    null
  )
  const value = React.useMemo(
    () => getColorString({ l: lightness, c: chroma, h: hue, alpha }, mode),
    [alpha, chroma, hue, lightness, mode]
  )

  React.useEffect(
    () => () => {
      if (copiedTimerRef.current) clearTimeout(copiedTimerRef.current)
    },
    []
  )

  // Typed text is a draft tied to the value it started from. When the color
  // changes elsewhere (area, sliders), the stale draft is dropped.
  const [draft, setDraft] = React.useState<{ text: string; base: string }>()
  const draftText = draft?.base === value ? draft.text : undefined
  const invalid = draftText !== undefined && !parse(draftText.trim())

  const commit = () => {
    if (draftText === undefined || invalid) return
    setColor(parseColor(draftText.trim()))
    setDraft(undefined)
  }
  const copyValue = async () => {
    try {
      // Copy what the field shows, including a valid draft not yet committed.
      await navigator.clipboard.writeText((draftText ?? value).trim())
      setCopied(true)
      if (copiedTimerRef.current) clearTimeout(copiedTimerRef.current)
      copiedTimerRef.current = setTimeout(() => setCopied(false), 1500)
    } catch {
      setCopied(false)
    }
  }

  return (
    <span className="relative flex min-w-0 flex-1" data-slot="color-picker-input-wrapper">
      <Input
        aria-label="Color value"
        spellCheck={false}
        autoComplete="off"
        {...props}
        value={draftText ?? value}
        aria-invalid={invalid || undefined}
        onChange={(event) => {
          setDraft({ text: event.currentTarget.value, base: value })
          onChange?.(event)
        }}
        onBlur={(event) => {
          commit()
          onBlur?.(event)
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter") commit()
          if (event.key === "Escape" && draftText !== undefined) {
            // Revert the draft without also closing a surrounding overlay.
            event.preventDefault()
            event.stopPropagation()
            // Overlays listen for Escape on document, where React also
            // listens, so stop the native event's remaining listeners too.
            event.nativeEvent.stopImmediatePropagation()
            setDraft(undefined)
          }
          onKeyDown?.(event)
        }}
        className={cn(
          copyable && "[&_[data-slot=color-picker-input]]:pe-9",
          className
        )}
        data-slot="color-picker-input"
      />
      {copyable && (
        <button
          type="button"
          aria-label={copied ? copiedLabel : copyLabel}
          title={copied ? copiedLabel : copyLabel}
          onClick={copyValue}
          disabled={invalid}
          className="absolute top-1/2 end-[var(--hui-space-2)] inline-flex size-7 -translate-y-1/2 cursor-pointer pointer-coarse:after:absolute pointer-coarse:after:min-h-11 pointer-coarse:after:min-w-11 items-center justify-center rounded-[var(--hui-radius-1)] border-0 bg-transparent text-[var(--hui-color-foreground-base-secondary)] outline-none motion-safe:[transition:var(--hui-transition-interactive)] hover:bg-[var(--hui-color-background-base-primary-hover)] hover:text-[var(--hui-color-foreground-base-primary)] focus-visible:[outline:var(--hui-focus-ring)] disabled:pointer-events-none disabled:opacity-50"
          data-slot="color-picker-copy"
        >
          {copied ? (
            <svg viewBox="0 0 24 24" aria-hidden="true" className="size-3.5 fill-none stroke-current">
              <path d="m5 12 4 4L19 6" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" aria-hidden="true" className="size-3.5 fill-none stroke-current">
              <rect x="8" y="8" width="11" height="11" rx="2" strokeWidth="1.5" />
              <path d="M16 8V7a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h1" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          )}
        </button>
      )}
    </span>
  )
}

ColorPickerInput.displayName = "ColorPicker.Input"

type ColorPickerModeProps = React.ComponentProps<typeof Select.Trigger> & {
  options?: readonly ModeType[]
}

function ColorPickerMode({
  className,
  options = SUPPORTED_MODES,
  ...props
}: ColorPickerModeProps) {
  const { mode, setMode } = useColorPicker()

  return (
    <Select
      value={mode}
      onValueChange={(nextMode) => {
        if (nextMode && SUPPORTED_MODES.includes(nextMode as ModeType)) {
          setMode(nextMode as ModeType)
        }
      }}
    >
      <Select.Trigger
        aria-label="Color format"
        {...props}
        className={cn("min-w-[var(--hui-space-15)] shrink-0", className)}
        data-slot="color-picker-mode"
      >
        <Select.Value>{mode.toUpperCase()}</Select.Value>
      </Select.Trigger>
      <Select.Content data-slot="color-picker-mode-content">
        {options.map((option) => (
          <Select.Item key={option} value={option}>
            {option.toUpperCase()}
          </Select.Item>
        ))}
      </Select.Content>
    </Select>
  )
}

ColorPickerMode.displayName = "ColorPicker.Mode"

const ColorPicker = Object.assign(ColorPickerRoot, {
  Area: ColorPickerArea,
  Hue: ColorPickerHue,
  Alpha: ColorPickerAlpha,
  Input: ColorPickerInput,
  Mode: ColorPickerMode,
})

export { ColorPicker, ColorPickerAlpha, ColorPickerArea, ColorPickerHue, ColorPickerInput, ColorPickerMode, ColorPickerRoot, SUPPORTED_MODES, formatColor, type ColorObject, type ColorPickerAlphaProps, type ColorPickerAreaProps, type ColorPickerHueProps, type ColorPickerInputProps, type ColorPickerModeProps, type ColorPickerProps, type ModeType };

export default ColorPicker
