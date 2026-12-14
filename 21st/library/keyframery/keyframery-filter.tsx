"use client"

import { CirclePlus, Search, X } from "lucide-react"
import * as React from "react"
import { cn } from "@/lib/utils"
import { type ChangeDetails, createChange, definePrimitive, dispatch, type StateOf, css } from "@ui-sdk/core"
import { ComboboxChip as ComboboxChipPart, ComboboxChipRemove as ComboboxChipRemovePart, ComboboxClear as ComboboxClearPart, ComboboxContent as ComboboxContentPart, ComboboxCreate as ComboboxCreatePart, ComboboxItem as ComboboxItemPart, ComboboxList as ComboboxListPart, ComboboxSelectAll as ComboboxSelectAllPart, ComboboxTrigger as ComboboxTriggerPart, Combobox, ComboboxEmpty, ComboboxInput, ComboboxItemIndicator, ComboboxProps, ComboboxSeparator } from "@ui-sdk/react/combobox"
import { createParts, type PartProps, usePart, usePrimitive, type PrimitiveHandle } from "@ui-sdk/react/primitive"

// ---- inlined from registry/components/keyframery/core/filter-core.ts ----
/** One value a filter offers. */
type FilterOptionCoreFilterCore = {
  /** What the filter's value holds when this option is chosen. */
  value: string
  /** What the option and its badge say. */
  label: string
  /** How many rows have this value. Shown at the option's end. */
  count?: number
  /** Can't be chosen. */
  disabled?: boolean
}

/** The value the "Clear filter" row of the list carries. The filter never stores it. */
const FILTER_CLEAR = "kf-filter-clear"

/* "clear-press", "reset-press" and "imperative" aren't in the shared vocabulary. The combobox's own
   reasons ("item-press", "chip-remove-press", "backspace-key", …) pass through as they are. */
type FilterValueChangeReason = "item-press" | "clear-press" | "reset-press" | "imperative" | (string & {})
type FilterOpenChangeReason = "trigger-press" | "item-press" | "escape-key" | "outside-press" | "focus-out" | "imperative" | (string & {})

type FilterOptions = {
  /** The column or facet the filter narrows, like "Status". Names the chip, its list and the filter for agents. */
  label?: string
  /** The values to choose from. */
  options?: readonly FilterOptionCoreFilterCore[]
  /** The chosen values, controlled. */
  value?: string[]
  /** The chosen values at first, when uncontrolled. */
  defaultValue?: string[]
  /** Runs when the chosen values want to change. `details.cancel()` keeps them. */
  onValueChange?: (value: string[], details: ChangeDetails<FilterValueChangeReason>) => void
  /** Several values at once (the default), or one that replaces the last. */
  multiple?: boolean
  /** Whether the list is open, controlled. */
  open?: boolean
  /** Whether the list starts open, when uncontrolled. */
  defaultOpen?: boolean
  /** Runs when the list wants to open or close. */
  onOpenChange?: (open: boolean, details: ChangeDetails<FilterOpenChangeReason>) => void
}

type FilterState = {
  label: string
  options: readonly FilterOptionCoreFilterCore[]
  value: string[]
  /** The chosen options' labels, in the options' order. */
  chosen: string[]
  multiple: boolean
  open: boolean
  query: string
}

const labelsOf = (options: readonly FilterOptionCoreFilterCore[], value: readonly string[]) =>
  options.filter((option) => value.includes(option.value)).map((option) => option.label)

/* Chosen values in the options' order, so badges don't reorder as people pick. Values the options
   don't know (yet) stay at the end. */
const ordered = (options: readonly FilterOptionCoreFilterCore[], value: readonly string[]) => [
  ...options.filter((option) => value.includes(option.value)).map((option) => option.value),
  ...value.filter((entry) => !options.some((option) => option.value === entry)),
]

const filter = definePrimitive({
  name: "filter",
  options: {
    label: "string",
    options: "value",
    value: "list",
    defaultValue: "list",
    onValueChange: "callback",
    multiple: "boolean",
    open: "boolean",
    defaultOpen: "boolean",
    onOpenChange: "callback",
  },
  state: (options: FilterOptions): FilterState => {
    const value = options.value ?? options.defaultValue ?? []
    const list = options.options ?? []
    return {
      label: options.label ?? "Filter",
      options: list,
      value,
      chosen: labelsOf(list, value),
      multiple: options.multiple ?? true,
      open: options.open ?? options.defaultOpen ?? false,
      query: "",
    }
  },
  sync: (options) => ({
    label: options.label ?? "Filter",
    options: options.options ?? [],
    multiple: options.multiple ?? true,
    ...(options.value === undefined ? {} : { value: options.value }),
    ...(options.open === undefined ? {} : { open: options.open }),
  }),
  controlled: ["value", "open", "chosen"],
  api: (context) => {
    const { store } = context
    const change = createChange(context)

    /* `chosen` follows the value and the options, however either changes. */
    let from = { options: store.get().options, value: store.get().value }
    context.onDestroy(
      store.subscribe(() => {
        const { options, value } = store.get()
        if (options === from.options && value === from.value) return
        from = { options, value }
        store.set({ chosen: labelsOf(options, value) })
      }),
    )

    /* A value or a label, matched without regard to case, as an agent or a person might name it. */
    const resolve = (name: string) => {
      const options = store.get().options
      const exact = options.find((option) => option.value === name)
      if (exact) return exact.value
      const lower = name.trim().toLowerCase()
      return options.find((option) => option.label.toLowerCase() === lower || option.value.toLowerCase() === lower)?.value ?? name
    }

    const write = (next: string[], reason: FilterValueChangeReason, event?: Event) => {
      const value = ordered(store.get().options, next)
      const now = store.get().value
      if (value.length === now.length && value.every((entry, index) => entry === now[index])) return false
      return change("value", value, { reason, event })
    }

    const api = {
      /** Chooses exactly these values (by value or label). With `multiple: false`, only the first counts. */
      setValue(value: string[] | string, event?: Event) {
        const list = (Array.isArray(value) ? value : [value]).map(resolve)
        return write(store.get().multiple ? list : list.slice(0, 1), "imperative", event)
      },
      /** Adds a value if it isn't chosen, removes it if it is. */
      toggle(value: string, event?: Event) {
        const key = resolve(value)
        const now = store.get().value
        if (now.includes(key)) return write(now.filter((entry) => entry !== key), "imperative", event)
        return write(store.get().multiple ? [...now, key] : [key], "imperative", event)
      },
      /** Removes every chosen value. */
      clear(event?: Event, reason: FilterValueChangeReason = "clear-press") {
        return write([], reason, event)
      },
      /** What the combobox inside wants the value to be: a toggle, the clear row, or Backspace. */
      choose(next: readonly string[], details: { reason: string; event?: Event }) {
        const { value: now, multiple } = store.get()
        if (next.includes(FILTER_CLEAR)) {
          api.clear(details.event)
          return
        }
        if (multiple) {
          write([...next], details.reason, details.event)
          return
        }
        const added = next.find((entry) => !now.includes(entry))
        write(added ? [added] : [...next].slice(-1).filter((entry) => !now.includes(entry)), details.reason, details.event)
        if (added) api.setOpen(false, { reason: "item-press", event: details.event })
      },
      /** Opens or closes the list. Opening starts the search over. */
      setOpen(open: boolean, details: { reason?: FilterOpenChangeReason; event?: Event } = {}) {
        if (open === store.get().open) return true
        const done = change("open", open, { reason: details.reason ?? "imperative", event: details.event })
        if (done && open) store.set({ query: "" })
        return done
      },
      /** What is typed in the list's search field. */
      search(query: string) {
        if (query !== store.get().query) store.set({ query })
      },
      /** The options, for agents to choose from. */
      items() {
        return store.get().options.map((option) => ({ value: option.value, label: option.label }))
      },
    }
    return api
  },
  slots: (slot) => ({
    /* Wraps the chip and its list. Named after the facet, so the filter reads as "Status". */
    root: slot<{}, { value: string[]; chosen: string[]; open: boolean; query: string; active: boolean }>({
      role: "group",
      state: (state) => ({ value: state.value, chosen: state.chosen, open: state.open, query: state.query, active: state.value.length > 0 }),
      attrs: (state) => ({
        "aria-label": state.label,
        "data-active": state.value.length > 0 ? "" : undefined,
        "data-open": state.open ? "" : undefined,
        "data-count": String(state.value.length),
      }),
      bind: (el, part) => {
        const reset = (event: Event) => part.api.clear(event, "reset-press")
        el.addEventListener("filter-reset", reset)
        return () => el.removeEventListener("filter-reset", reset)
      },
    }),
  }),
  agent: { actions: ["setValue", "toggle", "clear"], items: (api) => api.items() },
})

type FilterValuesOptions = {
  /** The chosen values. */
  value?: string[]
  /** Their labels, in the same order. */
  chosen?: string[]
}

/* The chosen values inside the chip, as a primitive of their own: the chip belongs to the combobox
   (which the filter hides from agents, since the filter already offers everything it does), so its
   contents can't be parts of the filter without hiding the filter too. Its width follows what it
   holds (`--filter-values-width`, measured from its first child), so the chip can widen and narrow
   smoothly. Decorative: the chip's accessible name carries the chosen labels as text. */
const filterValues = definePrimitive({
  name: "filter-values",
  options: { value: "list", chosen: "list" },
  state: (options: FilterValuesOptions) => ({ value: options.value ?? [], chosen: options.chosen ?? [] }),
  sync: (options) => ({ value: options.value ?? [], chosen: options.chosen ?? [] }),
  controlled: [],
  api: () => ({}),
  slots: (slot) => ({
    root: slot<{}, { value: string[]; chosen: string[]; count: number; summary: string }>({
      state: (state) => ({
        value: state.value,
        chosen: state.chosen,
        count: state.value.length,
        summary: state.chosen.length ? `, ${state.chosen.length} selected: ${state.chosen.join(", ")}` : "",
      }),
      attrs: (state) => ({
        "data-empty": state.value.length ? undefined : "",
        "data-count": String(state.value.length),
      }),
      bind: (el) => {
        const measure = () => {
          const inner = el.querySelector<HTMLElement>("[data-filter-values-row]")
          el.style.setProperty("--filter-values-width", `${inner ? inner.offsetWidth : 0}px`)
        }
        const resize = new ResizeObserver(measure)
        const watch = () => {
          resize.disconnect()
          const inner = el.querySelector("[data-filter-values-row]")
          if (inner) resize.observe(inner)
          measure()
        }
        watch()
        const children = new MutationObserver(watch)
        children.observe(el, { childList: true })
        return () => {
          resize.disconnect()
          children.disconnect()
        }
      },
    }),
  }),
  agent: { actions: [] },
})

type FilterBarOptions = {
  /** Runs when the reset button is pressed, before the filters inside clear themselves. `details.cancel()` stops it. */
  onReset?: (value: null, details: ChangeDetails<"reset-press" | "imperative">) => void
}

type FilterBarState = {
  /** How many filters inside have something chosen. */
  active: number
}

const filterBar = definePrimitive({
  name: "filter-bar",
  options: { onReset: "callback" },
  state: (_options: FilterBarOptions): FilterBarState => ({ active: 0 }),
  controlled: ["active"],
  api: (context) => {
    let root: HTMLElement | undefined
    return {
      /** @internal Where the filters are. */
      attach(el: HTMLElement) {
        root = el
        const count = () => {
          const active = el.querySelectorAll('[data-slot="filter"][data-active]').length
          if (active !== context.store.get().active) context.store.set({ active })
        }
        count()
        const observer = new MutationObserver(count)
        observer.observe(el, { subtree: true, childList: true, attributes: true, attributeFilter: ["data-active"] })
        return () => {
          observer.disconnect()
          root = undefined
        }
      },
      /** Clears every filter in the bar. */
      reset(event?: Event) {
        if (!root || !context.store.get().active) return false
        if (dispatch(context, "onReset", null, { reason: event ? "reset-press" : "imperative", event })) return false
        for (const el of root.querySelectorAll('[data-slot="filter"][data-active]')) el.dispatchEvent(new CustomEvent("filter-reset"))
        return true
      },
    }
  },
  slots: (slot) => ({
    root: slot<{}, { active: number }>({
      role: "group",
      state: (state) => ({ active: state.active }),
      attrs: (state) => ({ "data-active": state.active ? "" : undefined, "data-count": String(state.active) }),
      bind: (el, part) => part.api.attach(el),
    }),
    /* Stays in the page so it can slide out; while nothing is chosen it is inert and hidden. */
    reset: slot<{}, { active: number }>({
      role: "button",
      focus: "native",
      state: (state) => ({ active: state.active }),
      attrs: (state) => ({
        type: "button",
        "data-hidden": state.active ? undefined : "",
        "aria-hidden": state.active ? undefined : "true",
        inert: state.active ? undefined : "",
      }),
      press: ({ api }, event) => api.reset(event),
    }),
  }),
  agent: { actions: ["reset"] },
})

export { FILTER_CLEAR, filter, filterBar, filterValues, FilterBarOptions, FilterOptionCoreFilterCore, FilterOptions, FilterState }
// ---- inlined from registry/components/keyframery/primitives/combobox.tsx ----
/* UI SDK accepts a class name or a function of state; keep both working. */
function withClassPrimitivesCombobox<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

const press =
  "transition-[scale,color,background-color,opacity] duration-[calc(200ms*var(--kf-speed,1))] ease-pop active:scale-[calc(1-0.1*var(--kf-flourish,1))] motion-reduce:transition-none!"

/* Rows that cascade while the content they sit in has its starting style, and that anchor the
   gliding highlight while highlighted. Only opacity, translate and filter carry the delay. */
const rowPrimitivesCombobox = cn(
  "transition-[opacity,translate,filter] duration-[calc(420ms*var(--kf-speed,1)*var(--kf-flourish,1))] ease-spring [transition-delay:calc((min(sibling-index(),10)-1)*calc(32ms*var(--kf-speed,1))*var(--kf-flourish,1))]",
  "group-data-starting-style/kf-content:translate-y-2 group-data-starting-style/kf-content:opacity-0 group-data-starting-style/kf-content:blur-[4px]",
  "group-data-ending-style/kf-content:[transition-delay:0ms]",
  "group-data-starting-style/kf-content:transition-none",
  "data-highlighted:[anchor-name:--kf-hl]",
  "motion-reduce:transition-none!",
)

function ComboboxContent({ className, ...props }: React.ComponentProps<typeof ComboboxContentPart>) {
  return (
    <ComboboxContentPart
      className={withClassPrimitivesCombobox(
        cn(
          "group/kf-content origin-(--transform-origin) transition-[opacity,scale,translate,filter] duration-[calc(380ms*var(--kf-speed,1))] ease-spring",
          "data-starting-style:scale-[calc(0.95-0.09*var(--kf-flourish,1))] data-starting-style:opacity-0 data-starting-style:blur-[calc(6px*var(--kf-flourish,1))]",
          "data-[side=bottom]:data-starting-style:-translate-y-2 data-[side=top]:data-starting-style:translate-y-2",
          "data-[side=left]:data-starting-style:translate-x-2 data-[side=right]:data-starting-style:-translate-x-2",
          /* As a sheet it slides up from the bottom edge instead, so no unfold, blur or nudge toward a trigger. */
          "data-[presentation=sheet]:data-starting-style:scale-100 data-[presentation=sheet]:data-starting-style:blur-none data-[presentation=sheet]:data-starting-style:translate-none data-[presentation=sheet]:data-ending-style:scale-100 data-[presentation=sheet]:data-ending-style:blur-none data-[presentation=sheet]:data-ending-style:translate-none",
          "data-ending-style:scale-[0.96] data-ending-style:opacity-0 data-ending-style:blur-[calc(2px*var(--kf-flourish,1))] data-ending-style:duration-[calc(150ms*var(--kf-speed,1))] data-ending-style:ease-house",
          "motion-reduce:transition-none!",
        ),
        className,
      )}
      {...props}
    />
  )
}

/* The list carries the highlight: a `::before` that follows whichever row is highlighted. Its
   neutral surface follows the text colour; give `before:bg-…` in className to change it. */
function ComboboxList({ className, ...props }: React.ComponentProps<typeof ComboboxListPart>) {
  return (
    <ComboboxListPart
      className={withClassPrimitivesCombobox(
        cn(
          "relative isolate [anchor-scope:--kf-hl]",
          "before:pointer-events-none before:absolute before:-z-10 before:bg-[color-mix(in_oklch,currentColor_9%,transparent)] before:opacity-0",
          "before:[position-anchor:--kf-hl] before:top-[anchor(top)] before:right-[anchor(right)] before:bottom-[anchor(bottom)] before:left-[anchor(left)]",
          "before:transition-[top,right,bottom,left,opacity] before:duration-[calc(260ms*var(--kf-speed,1))] before:ease-spring",
          "has-[[data-highlighted]]:before:opacity-100",
          "motion-reduce:before:transition-none!",
        ),
        className,
      )}
      {...props}
    />
  )
}

function ComboboxItem<T = string>({ className, ...props }: React.ComponentProps<typeof ComboboxItemPart<T>>) {
  return <ComboboxItemPart<T> className={withClassPrimitivesCombobox(rowPrimitivesCombobox, className)} {...props} />
}

function ComboboxCreate({ className, ...props }: React.ComponentProps<typeof ComboboxCreatePart>) {
  return <ComboboxCreatePart className={withClassPrimitivesCombobox(rowPrimitivesCombobox, className)} {...props} />
}

function ComboboxSelectAll({ className, ...props }: React.ComponentProps<typeof ComboboxSelectAllPart>) {
  return <ComboboxSelectAllPart className={withClassPrimitivesCombobox(rowPrimitivesCombobox, className)} {...props} />
}

function ComboboxTrigger({ className, ...props }: React.ComponentProps<typeof ComboboxTriggerPart>) {
  return (
    <ComboboxTriggerPart
      className={withClassPrimitivesCombobox(
        cn(
          press,
          "[&_svg]:transition-[rotate] [&_svg]:duration-[calc(280ms*var(--kf-speed,1))] [&_svg]:ease-spring data-open:[&_svg]:rotate-180 motion-reduce:[&_svg]:transition-none",
        ),
        className,
      )}
      {...props}
    />
  )
}

/* Only in the page while there is text, so it pops in from its starting style. */
function ComboboxClear({ className, ...props }: React.ComponentProps<typeof ComboboxClearPart>) {
  return (
    <ComboboxClearPart
      className={withClassPrimitivesCombobox(
        cn(
          press, "duration-[calc(360ms*var(--kf-speed,1))] starting:scale-[calc(1-0.5*var(--kf-flourish,1))] starting:opacity-0",
        ),
        className,
      )}
      {...props}
    />
  )
}

/* A chip pops in when its value is added. */
function ComboboxChip<T = string>({ className, ...props }: React.ComponentProps<typeof ComboboxChipPart<T>>) {
  return (
    <ComboboxChipPart<T>
      className={withClassPrimitivesCombobox("transition-[scale,opacity] duration-[calc(380ms*var(--kf-speed,1))] ease-pop starting:scale-[calc(1-0.5*var(--kf-flourish,1))] starting:opacity-0 motion-reduce:transition-none!", className)}
      {...props}
    />
  )
}

function ComboboxChipRemove({ className, ...props }: React.ComponentProps<typeof ComboboxChipRemovePart>) {
  return <ComboboxChipRemovePart className={withClassPrimitivesCombobox(press, className)} {...props} />
}

export { ComboboxChip, ComboboxChipRemove, ComboboxClear, ComboboxContent, ComboboxCreate, ComboboxItem, ComboboxList, ComboboxSelectAll, ComboboxTrigger }
// ---- inlined from registry/components/keyframery/primitives/filter.tsx ----
/* UI SDK parts take a class name or a function of the part's state. Keep both working. */
function withClassPrimitivesFilter<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

/* The instance, and the chip the list opens from, shared with the parts inside (the content renders
   in a portal, so it anchors to the chip through this). */
type FilterContextValue = {
  handle: PrimitiveHandle<typeof filter>
  anchor: HTMLElement | null
  setAnchor: (el: HTMLElement | null) => void
}
const FilterContext = React.createContext<FilterContextValue | null>(null)

function useFilter(part: string) {
  const context = React.use(FilterContext)
  if (!context) throw new Error(`${part} must be inside a Filter.`)
  return context
}

type FilterPropsPrimitivesFilter = FilterOptions &
  Omit<PartProps<"div", StateOf<typeof filter, "root">>, "defaultValue"> & {
    /** Passed to the combobox inside, like `loop` or `autoHighlight`. */
    comboboxProps?: Omit<ComboboxProps<string, true>, "value" | "defaultValue" | "onValueChange" | "open" | "onOpenChange" | "query" | "onQueryChange" | "multiple">
  }

/* The filter: its root and the combobox it controls. Put a `FilterTrigger` and a `FilterContent` inside. */
function FilterPrimitivesFilter({
  label,
  options,
  value,
  defaultValue,
  onValueChange,
  multiple,
  open,
  defaultOpen,
  onOpenChange,
  comboboxProps,
  children,
  ...props
}: FilterPropsPrimitivesFilter) {
  const handle = usePrimitive(filter, { label, options, value, defaultValue, onValueChange, multiple, open, defaultOpen, onOpenChange })
  const [anchor, setAnchor] = React.useState<HTMLElement | null>(null)
  const labelOf = React.useCallback(
    (entry: string) => handle.state.options.find((option) => option.value === entry)?.label ?? entry,
    [handle],
  )
  const root = usePart(
    handle,
    "root",
    {},
    {
      ...props,
      children: (state) => (
        <Combobox<string, true>
          multiple
          loop
          autoHighlight
          itemToLabel={labelOf}
          {...comboboxProps}
          value={state.value}
          onValueChange={(next, details) => handle.api.choose(next, details)}
          open={state.open}
          onOpenChange={(next, details) => handle.api.setOpen(next, details)}
          query={state.query}
          onQueryChange={(next) => handle.api.search(next)}
          onOpenChangeComplete={(isOpen) => {
            comboboxProps?.onOpenChangeComplete?.(isOpen)
            /* Back to the chip, unless focus already went somewhere else on purpose. */
            const active = document.activeElement
            if (!isOpen && (!active || active === document.body)) anchor?.focus()
          }}
        >
          {typeof children === "function" ? children(state) : children}
        </Combobox>
      ),
    },
    "div",
  )
  return <FilterContext value={{ handle, anchor, setAnchor }}>{root}</FilterContext>
}

const pressPrimitivesFilter = "transition-[scale,background-color,box-shadow,color] duration-[calc(200ms*var(--kf-speed,1))] ease-pop active:scale-[calc(1-0.04*var(--kf-flourish,1))] motion-reduce:transition-none!"

/* The chip. A button that opens the list. */
function FilterTriggerPrimitivesFilter({ className, ...props }: React.ComponentProps<typeof ComboboxTrigger>) {
  const { setAnchor } = useFilter("FilterTrigger")
  /* The filter around it is what agents use (`setValue`, `toggle`, `clear`); the combobox inside
     would only repeat it under the same name. */
  return <ComboboxTrigger ref={setAnchor} data-agent-hidden="" className={withClassPrimitivesFilter(pressPrimitivesFilter, className)} {...props} />
}

/* The filter's state, kept current in parts the root's render doesn't reach (children passed in
   once, like the chip's contents). */
function useFilterState(part: string) {
  const { instance } = useFilter(part).handle
  return React.useSyncExternalStore(
    instance.subscribe,
    () => instance.get() as FilterState,
    () => instance.get() as FilterState,
  )
}

/* The chosen values inside the chip. Its children (a function of the chosen values) are laid in a
   row whose width the box follows on a spring; each child pops in, one after another. A visually
   hidden summary (", 2 selected: Paid, Pending") gives the chip's accessible name the same news. */
function FilterValuesPrimitivesFilter({
  className,
  innerClassName,
  children,
  ...props
}: PartProps<"span", StateOf<typeof filterValues, "root">> & {
  /** Classes for the row inside, which is measured. */
  innerClassName?: string
}) {
  const { value, chosen } = useFilterState("FilterValues")
  const handle = usePrimitive(filterValues, { value, chosen })
  return usePart(
    handle,
    "root",
    {},
    {
      ...props,
      className: withClassPrimitivesFilter(
        cn(
          "relative inline-flex shrink-0 overflow-hidden w-(--filter-values-width,auto)",
          "transition-[width,opacity] duration-[calc(460ms*var(--kf-speed,1))] ease-spring data-empty:opacity-0 data-empty:duration-[calc(260ms*var(--kf-speed,1))] data-empty:ease-house",
          "motion-reduce:transition-none!",
        ),
        className,
      ),
      children: (state) => (
        <>
          <span className="sr-only">{state.summary}</span>
          <span
            data-filter-values-row=""
            aria-hidden="true"
            className={cn(
              "inline-flex w-max shrink-0 items-center",
              "[&>*]:transition-[opacity,scale,filter] [&>*]:duration-[calc(420ms*var(--kf-speed,1))] [&>*]:ease-pop",
              "[&>*]:starting:scale-[calc(0.95-0.35*var(--kf-flourish,1))] [&>*]:starting:opacity-0 [&>*]:starting:blur-[calc(3px*var(--kf-flourish,1))]",
              "[&>*]:[transition-delay:calc((min(sibling-index(),6)-1)*calc(70ms*var(--kf-speed,1))*var(--kf-flourish,1))]",
              "motion-reduce:[&>*]:transition-none!",
              innerClassName,
            )}
          >
            {typeof children === "function" ? children(state) : children}
          </span>
        </>
      ),
    },
    "span",
  )
}

/* The popup, anchored to the chip, so it unfolds out of it. */
function FilterContentPrimitivesFilter({ align = "start", ...props }: React.ComponentProps<typeof ComboboxContent>) {
  const { anchor } = useFilter("FilterContent")
  return <ComboboxContent anchor={anchor} align={align} {...props} />
}

/* The search field at the top of the list. Takes focus when the list opens. */
function FilterInputPrimitivesFilter({ autoFocus = true, ...props }: React.ComponentProps<typeof ComboboxInput>) {
  const { handle } = useFilter("FilterInput")
  return <ComboboxInput autoFocus={autoFocus} aria-label={props["aria-label"] ?? `Search ${handle.state.label}`} {...props} />
}

const FilterListPrimitivesFilter = ComboboxList
const FilterEmptyPrimitivesFilter = ComboboxEmpty
const FilterSeparatorPrimitivesFilter = ComboboxSeparator
const FilterOptionIndicatorPrimitivesFilter = ComboboxItemIndicator

/* One value to choose: a combobox item, keyed by its value. */
function FilterOptionPrimitivesFilter(props: React.ComponentProps<typeof ComboboxItem<string>>) {
  return <ComboboxItem<string> {...props} />
}

/* The "Clear filter" row at the foot of the list. Only there while something is chosen; choosing it
   clears the filter. */
function FilterClearPrimitivesFilter({ children, ...props }: Omit<React.ComponentProps<typeof ComboboxItem<string>>, "value">) {
  const { value } = useFilterState("FilterClear")
  if (!value.length) return null
  return (
    <ComboboxItem<string> value={FILTER_CLEAR} label="Clear filter" {...props}>
      {children ?? "Clear filter"}
    </ComboboxItem>
  )
}

const { Root: FilterBarRoot, Reset: FilterBarResetPart } = createParts(filterBar, { root: "div", reset: "button" })

/* The row of filters. Marks `data-active` while any filter inside has a value. */
function FilterBarPrimitivesFilter(props: React.ComponentProps<typeof FilterBarRoot>) {
  return <FilterBarRoot aria-label="Filters" {...props} />
}

/* Clears every filter in the bar. Slides in from the left while one is active, and out again. */
function FilterBarResetPrimitivesFilter({ className, ...props }: React.ComponentProps<typeof FilterBarResetPart>) {
  return (
    <FilterBarResetPart
      className={withClassPrimitivesFilter(
        cn(
          pressPrimitivesFilter,
          "transition-[opacity,translate,filter,scale,background-color,color] duration-[calc(420ms*var(--kf-speed,1))] ease-spring",
          "data-hidden:pointer-events-none data-hidden:-translate-x-2 data-hidden:opacity-0 data-hidden:blur-[calc(3px*var(--kf-flourish,1))] data-hidden:duration-[calc(180ms*var(--kf-speed,1))] data-hidden:ease-house",
        ),
        className,
      )}
      {...props}
    />
  )
}

export { FilterPrimitivesFilter, FilterBarPrimitivesFilter, FilterBarResetPrimitivesFilter, FilterClearPrimitivesFilter, FilterContentPrimitivesFilter, FilterEmptyPrimitivesFilter, FilterInputPrimitivesFilter, FilterListPrimitivesFilter, FilterOptionPrimitivesFilter, FilterOptionIndicatorPrimitivesFilter, FilterSeparatorPrimitivesFilter, FilterTriggerPrimitivesFilter, FilterValuesPrimitivesFilter }
// ---- inlined from registry/components/keyframery/core/agent-content-core.ts ----
/* Read-only content for the agent bridge. Field values belong to their own SDK components;
   decorative, hidden and secret descendants must not leak through a parent's readable content. */
const omitted = 'script, style, template, input, textarea, select, [aria-hidden="true"], [hidden], [inert], [data-agent-hidden]'

function readAgentContent(node: Node): string {
  if (node.nodeType === Node.TEXT_NODE) return node.textContent ?? ""
  if (!(node instanceof Element) || node.matches(omitted)) return ""
  const style = node.ownerDocument.defaultView?.getComputedStyle(node)
  if (style?.display === "none" || style?.visibility === "hidden" || style?.visibility === "collapse") return ""
  if (node.hasAttribute("data-agent-secret")) return "[redacted]"
  /* Inline pieces join as written ("€1,284, so"), block-level ones on their own, so a sentence with a
     <strong> or a link inside reads as one sentence and separate blocks don't run together. */
  let text = ""
  let previousBlock = false
  for (const child of Array.from(node.childNodes)) {
    const part = readAgentContent(child)
    if (!part) continue
    const block = child instanceof Element && !(child.ownerDocument.defaultView?.getComputedStyle(child).display ?? "inline").startsWith("inline")
    text += text && (block || previousBlock) ? ` ${part}` : part
    previousBlock = block
  }
  return text
}

/** Keep rendered content in primitive state without adding a writable agent action. */
function bindAgentContent(el: HTMLElement, write: (content: string) => void) {
  let previous: string | undefined
  const update = () => {
    const content = readAgentContent(el).replace(/\s+/g, " ").trim()
    if (content === previous) return
    previous = content
    write(content)
  }
  update()
  const observer = new MutationObserver(update)
  observer.observe(el, {
    subtree: true,
    childList: true,
    characterData: true,
    attributes: true,
    attributeFilter: ["aria-hidden", "hidden", "inert", "data-agent-hidden", "data-agent-secret", "class", "style"],
  })
  return () => observer.disconnect()
}

export { bindAgentContent }
// ---- inlined from registry/components/keyframery/core/badge-core.ts ----
/** What a count reads as: the number, or `max+` above `max`. */
function countText(count: number, max?: number) {
  return max !== undefined && count > max ? `${max}+` : String(count)
}

type BadgeOptions = {
  /** A number, drawn as rolling digits. */
  count?: number
  /** Above this, the count reads `max+`. */
  max?: number
  /** A leading status dot that pulses once each time what the badge says changes. */
  dot?: boolean
  /** What the badge says, for a badge without `count`: a change pulses the dot. React's `Badge` fills it from its text children. */
  text?: string
}

type BadgeState = {
  /** What the badge says, including capped counts, for read-only agent access. */
  value: string
  count: number | undefined
  max: number | undefined
  dot: boolean
  /** The count as it reads, like "12" or "99+". Empty without a count. */
  countText: string
  /** How many times what the badge says has changed since it mounted. */
  changes: number
}

const said = (options: BadgeOptions) =>
  options.count === undefined ? (options.text ?? "") : countText(options.count, options.max)

const fromOptions = (options: BadgeOptions) => ({
  value: said(options),
  count: options.count,
  max: options.max,
  dot: options.dot ?? false,
  countText: options.count === undefined ? "" : countText(options.count, options.max),
})

const badge = definePrimitive({
  name: "badge",
  options: { count: "number", max: "number", dot: "boolean", text: "string" },
  state: (options: BadgeOptions): BadgeState => ({ ...fromOptions(options), changes: 0 }),
  sync: (options) => {
    const next = fromOptions(options)
    /* Once bound, rendered content owns value, including nested labels beside the count. */
    return { count: next.count, max: next.max, dot: next.dot, countText: next.countText }
  },
  controlled: ["value", "count", "max"],
  api: (context) => {
    /* A change to what it says, from any option, counts once: the dot's pulse follows the count. */
    let last = said(context.options())
    context.onOptions((options) => {
      const now = said(options)
      if (now === last) return
      last = now
      context.store.set({ changes: context.store.get().changes + 1 })
    })
    return {}
  },
  slots: (slot) => ({
    root: slot<{}, { count: number | undefined; countText: string; dot: boolean; changes: number }>({
      state: (state) => ({ count: state.count, countText: state.countText, dot: state.dot, changes: state.changes }),
      attrs: (state) => ({
        "data-dot": state.dot ? "" : undefined,
        "data-count": state.count === undefined ? undefined : String(state.count),
        "data-overflow": state.count !== undefined && state.max !== undefined && state.count > state.max ? "" : undefined,
      }),
      bind: (el, part) => bindAgentContent(el, (value) => part.store.set({ value })),
    }),
    /* The status dot. `data-pulse` flips between "odd" and "even" on each change, so a CSS
       animation keyed on it restarts every time; it is missing until the first change. */
    dot: slot<{}, { changes: number }>({
      present: (state) => state.dot,
      state: (state) => ({ changes: state.changes }),
      attrs: (state) => ({
        "aria-hidden": "true",
        "data-pulse": state.changes === 0 ? undefined : state.changes % 2 ? "odd" : "even",
      }),
    }),
  }),
  /* Agents can read the label and count; a badge has no actions. */
  agent: { actions: [] },
})

type RollOptions = {
  /** The text to draw. Digits roll; anything else ("+", ",") sits still. */
  text?: string
}

/* The places of `text`, counted from the right, so a new leading digit joins on the left while the
   others keep their columns. */
const placesOf = (text: string) => text.split("").map((_, index, all) => String(all.length - index))

const roll = definePrimitive({
  name: "roll",
  options: { text: "string" },
  state: (options: RollOptions) => ({ text: options.text ?? "" }),
  sync: (options) => ({ text: options.text ?? "" }),
  controlled: [],
  api: () => ({}),
  slots: (slot) => ({
    root: slot<{}, { text: string; places: string[] }>({
      state: (state) => ({ text: state.text, places: placesOf(state.text) }),
      /* The digits are drawn; a reader gets the text from the component around it. */
      attrs: () => ({ "aria-hidden": "true" }),
    }),
    /* One place, keyed by its position from the right ("1" is the units). A digit's column moves
       to `--d`; any other character has no `--d`. */
    digit: slot<{ value: string }, { char: string; digit: number | undefined }>({
      props: { value: "string" },
      state: (state, part) => {
        const char = state.text.charAt(state.text.length - Number(part.key)) || ""
        return { char, digit: /\d/.test(char) ? Number(char) : undefined }
      },
      attrs: (state, part) => {
        const char = state.text.charAt(state.text.length - Number(part.key)) || ""
        const digit = /\d/.test(char)
        return {
          "data-digit": digit ? "" : undefined,
          style: digit ? css({ "--d": Number(char) }) : undefined,
        }
      },
    }),
  }),
  agent: { actions: [] },
})

export { badge, countText, roll, BadgeOptions, RollOptions }
// ---- inlined from registry/components/keyframery/primitives/badge.tsx ----
type BadgeRootState = StateOf<typeof badge, "root">

/* Two copies of each keyframe, one per `data-pulse` value: switching the animation name restarts it. */
const keyframes =
  "@keyframes kf-badge-in{from{opacity:0;scale:.6}}" +
  "@keyframes kf-badge-in-b{from{opacity:0;scale:.6}}" +
  "@keyframes kf-badge-ping{from{opacity:.55;scale:1}to{opacity:0;scale:3.4}}" +
  "@keyframes kf-badge-ping-b{from{opacity:.55;scale:1}to{opacity:0;scale:3.4}}"

/* A class name that may be a function of the part's state, merged after ours. */
function withClassPrimitivesBadge<S>(ours: string, theirs: string | ((state: S) => string | undefined) | undefined) {
  return typeof theirs === "function" ? (state: S) => cn(ours, theirs(state)) : cn(ours, theirs)
}

const { Root: RollRoot, Digit: RollDigit } = createParts(roll, { root: "span", digit: "span" })

/* Roll: each digit is a column of 0 to 9 that slides to its value on a spring. Columns are keyed
   from the right, so a new leading digit rises in from below instead of every digit shifting.
   Exported for other numbers. */
function Roll({ text, className }: { text: string; className?: string }) {
  return (
    <RollRoot
      text={text}
      className={cn(
        "inline-flex h-[1lh] overflow-hidden whitespace-pre tabular-nums [mask-image:linear-gradient(transparent,black_18%,black_82%,transparent)]",
        className,
      )}
    >
      {(state) =>
        state.places.map((place) => (
          <RollDigit
            key={place}
            value={place}
            className={(digit) =>
              digit.digit === undefined
                ? undefined
                : "flex flex-col transition-[translate] duration-[calc(520ms*var(--kf-speed,1)*var(--kf-flourish,1))] ease-spring [translate:0_calc(var(--d)*-1lh)] starting:[translate:0_1lh] motion-reduce:transition-none!"
            }
          >
            {(digit) =>
              digit.digit === undefined
                ? digit.char
                : Array.from({ length: 10 }, (_, d) => (
                    <span key={d} className="h-[1lh]">
                      {d}
                    </span>
                  ))
            }
          </RollDigit>
        ))
      }
    </RollRoot>
  )
}

/* The status dot: a solid core (`before`) and a ring (`after`) that spreads and fades. Both play
   on each change, keyed on `data-pulse`. */
function BadgeDot({ className, ...props }: PartProps<"span", StateOf<typeof badge, "dot">>) {
  return usePart(
    badge,
    "dot",
    {},
    {
      ...props,
      className: withClassPrimitivesBadge(
        cn(
          "relative inline-block size-1.5 shrink-0",
          "before:absolute before:inset-0 before:rounded-full before:bg-current",
          "after:absolute after:inset-0 after:rounded-full after:bg-current after:opacity-0",
          "data-[pulse=odd]:before:animate-[kf-badge-in_calc(420ms*var(--kf-speed,1)*var(--kf-flourish,1))_var(--ease-pop)_backwards]",
          "data-[pulse=even]:before:animate-[kf-badge-in-b_calc(420ms*var(--kf-speed,1)*var(--kf-flourish,1))_var(--ease-pop)_backwards]",
          "data-[pulse=odd]:after:animate-[kf-badge-ping_calc(800ms*var(--kf-speed,1)*var(--kf-flourish,1))_var(--ease-house)]",
          "data-[pulse=even]:after:animate-[kf-badge-ping-b_calc(800ms*var(--kf-speed,1)*var(--kf-flourish,1))_var(--ease-house)]",
          "motion-reduce:before:animate-none! motion-reduce:after:animate-none!",
        ),
        className,
      ),
    },
    "span",
  )
}

function textOf(node: unknown): string {
  return typeof node === "string" || typeof node === "number" ? String(node) : ""
}

function Badge({
  className,
  count,
  max,
  dot,
  children,
  ...props
}: Omit<PartProps<"span", BadgeRootState>, "children"> & {
  /** Renders the number as rolling digits that roll up or down when it changes. */
  count?: number
  /** Above this, shows `max+`. */
  max?: number
  /** A leading status dot that pulses once whenever the badge's value (count or text) changes. */
  dot?: boolean
  children?: React.ReactNode | ((state: BadgeRootState) => React.ReactNode)
}) {
  const handle = usePrimitive(badge, { count, max, dot, text: textOf(children) })
  return (
    <>
      <style href="kf-badge" precedence="default">
        {keyframes}
      </style>
      {usePart(
        handle,
        "root",
        {},
        {
          ...props,
          className: withClassPrimitivesBadge(
            "animate-[kf-badge-in_calc(380ms*var(--kf-speed,1)*var(--kf-flourish,1))_var(--ease-pop)_backwards] motion-reduce:animate-none!",
            className,
          ),
          children: (state: BadgeRootState) => (
            <>
              {state.dot && <BadgeDot />}
              {state.count !== undefined && (
                <>
                  <Roll text={state.countText} />
                  <span className="sr-only">{state.countText}</span>
                </>
              )}
              {typeof children === "function" ? children(state) : children}
            </>
          ),
        },
        "span",
      )}
    </>
  )
}

export { Badge, BadgeDot, Roll }
// ---- inlined from registry/lib/keyframery.tsx ----
/** `"fast"` (0.6×), `"normal"` (1×), `"slow"` (1.4×), or any multiplier: `0.8` is 20% quicker. */
export type Speed = "fast" | "normal" | "slow" | number

export type SpeedProps = {
  /** How fast the component moves. `"fast"` (0.6×), `"normal"` (1×), `"slow"` (1.4×), or a multiplier like `0.8`. Popups follow it too. */
  speed?: Speed
}

export type MotionStyleName = "subtle" | "springy" | "calm" | "snappy" | "playful"

const presets = { fast: 0.6, normal: 1, slow: 1.4 } as const

export function speedValue(speed: Speed | undefined): number | undefined {
  if (speed === undefined) return undefined
  return typeof speed === "number" ? speed : presets[speed]
}

const SpeedContext = React.createContext<number | undefined>(undefined)

type SpeedStyle = React.CSSProperties & { "--kf-speed"?: number }

/* Wraps a component's parts. Without `speed` it adds nothing to the page. With it, a
   `display: contents` element carries the variable to the parts in place, and context carries it
   to the parts in a portal. */
export function Speed({ speed, children }: SpeedProps & { children?: React.ReactNode }) {
  const value = speedValue(speed)
  if (value === undefined) return children
  const style: SpeedStyle = { display: "contents", "--kf-speed": value }
  return (
    <SpeedContext value={value}>
      <span data-slot="speed" style={style}>
        {children}
      </span>
    </SpeedContext>
  )
}

/* For parts that render in a portal: adds the speed of the component they belong to. `style` can
   be an object or UI SDK's function of the part's state. */
export function useSpeedStyle<S>(style: S): S {
  return withSpeed(style, React.useContext(SpeedContext))
}

/* Adds a speed to a part's own `style`, for a part that takes `speed` and renders in a portal. */
export function withSpeed<S>(style: S, speed: Speed | undefined): S {
  const value = speedValue(speed)
  if (value === undefined) return style
  if (typeof style === "function")
    return ((state: unknown) => ({ "--kf-speed": value, ...(style as (s: unknown) => React.CSSProperties)(state) })) as S
  return { "--kf-speed": value, ...(style as React.CSSProperties | undefined) } as S
}

/* UI SDK parts take `children` as content or as a function of the part's state. A styled part
   that adds elements of its own (a chevron, a moving key) wraps either form with this, so the
   function form keeps working. */
export function mapChildren<State>(
  children: React.ReactNode | ((state: State) => React.ReactNode),
  wrap: (content: React.ReactNode) => React.ReactNode,
): React.ReactNode | ((state: State) => React.ReactNode) {
  return typeof children === "function" ? (state: State) => wrap(children(state)) : wrap(children)
}

/* Sets speed and motion style for the whole app, popups included. A component's own `speed` prop
   still wins inside that component. Server-rendered pages can put `data-motion` on <html> directly
   to avoid a change after hydration. */
export function KeyframeryProvider({
  speed,
  motion,
  children,
}: SpeedProps & {
  /** The motion style for the whole app: `"subtle"` (the default), `"calm"`, `"springy"`, `"snappy"` or `"playful"`. */
  motion?: MotionStyleName
  children?: React.ReactNode
}) {
  const value = speedValue(speed)
  React.useLayoutEffect(() => {
    const html = document.documentElement
    if (motion) html.setAttribute("data-motion", motion)
    if (value !== undefined) html.style.setProperty("--kf-speed", String(value))
    return () => {
      if (motion) html.removeAttribute("data-motion")
      if (value !== undefined) html.style.removeProperty("--kf-speed")
    }
  }, [motion, value])
  return children
}

// ---- inlined from registry/components/keyframery/badge.tsx ----
const variants = {
  default: "bg-[var(--badge-face,var(--primary))] text-[color:var(--badge-ink,var(--primary-foreground))] shadow-[inset_0_1px_0_rgb(255_255_255/0.14),0_1px_2px_rgb(0_0_0/0.18)]",
  secondary:
    "bg-[var(--badge-face,var(--secondary))] text-[color:var(--badge-ink,var(--secondary-foreground))] shadow-[inset_0_0_0_1px_rgb(0_0_0/0.04)] dark:shadow-[inset_0_0_0_1px_rgb(255_255_255/0.05)]",
  outline: "bg-[var(--badge-face,transparent)] text-[color:var(--badge-ink,var(--foreground))] shadow-[inset_0_0_0_1px_var(--badge-border,var(--input))]",
  destructive: "bg-[var(--badge-face,color-mix(in_oklab,var(--destructive)_12%,transparent))] text-[color:var(--badge-ink,var(--destructive))] dark:bg-[var(--badge-face,color-mix(in_oklab,var(--destructive)_18%,transparent))]",
  success:
    "bg-[var(--badge-face,color-mix(in_oklch,oklch(0.62_0.16_150)_14%,transparent))] text-[color:var(--badge-ink,color-mix(in_oklch,oklch(0.62_0.16_150)_82%,var(--foreground)))] dark:text-[color:var(--badge-ink,oklch(0.62_0.16_150))] dark:bg-[var(--badge-face,color-mix(in_oklch,oklch(0.62_0.16_150)_18%,transparent))]",
} as const

type BadgeProps = React.ComponentProps<typeof Badge>

function BadgeBadge({
  speed,
  className,
  variant = "default",
  ...props
}: BadgeProps & { variant?: keyof typeof variants } & SpeedProps) {
  const look = cn(
    "inline-flex h-[var(--badge-height,1.25rem)] w-fit shrink-0 items-center justify-center gap-[var(--badge-gap,0.375rem)] rounded-[var(--badge-radius,calc(infinity*1px))] px-[var(--badge-padding,0.5rem)] text-[length:var(--badge-font,11px)] leading-none font-medium whitespace-nowrap tabular-nums",
    "transition-[background-color,color,box-shadow] duration-[calc(200ms*var(--kf-speed,1))] ease-house motion-reduce:transition-none!",
    "[&>svg]:size-3 [&>svg]:shrink-0 [&_[data-slot=roll]]:leading-[15px] has-data-[slot=roll]:min-w-5 has-data-[slot=roll]:px-1.5",
    variants[variant],
  )
  return (
    <Speed speed={speed}>
      <Badge
        data-variant={variant}
        className={typeof className === "function" ? (state) => cn(look, className(state)) : cn(look, className)}
        {...props}
      />
    </Speed>
  )
}

export { BadgeBadge }
/* One size and one stroke for every icon in the filter. */
const icon = { size: 14, strokeWidth: 1.75, "aria-hidden": true } as const

/* UI SDK parts take a class name or a function of the part's state. Keep both working. */
function withClass<S>(base: string, className: string | ((state: S) => string | undefined) | undefined) {
  return typeof className === "function" ? (state: S) => cn(base, className(state)) : cn(base, className)
}

/** An option, with an icon if you like. */
type FilterItem = FilterOptionCoreFilterCore & { icon?: React.ReactNode }

function FilterTrigger({ className, ...props }: React.ComponentProps<typeof FilterTriggerPrimitivesFilter>) {
  return (
    <FilterTriggerPrimitivesFilter
      className={withClass(
        cn(
          "inline-flex h-[var(--filter-height,2rem)] shrink-0 cursor-pointer items-center rounded-[var(--filter-radius,9px)] pr-1.5 pl-2.5 text-[13px] leading-none font-medium whitespace-nowrap text-[color:var(--filter-ink,var(--foreground))] outline-none select-none",
          "border border-dashed border-[color:var(--filter-border,var(--border))] bg-transparent",
          "[&>svg]:mr-1.5 [&>svg]:shrink-0 [&>svg]:text-muted-foreground",
          "hover:border-[color:color-mix(in_oklab,var(--filter-border,var(--border)),var(--foreground)_18%)] hover:bg-[color-mix(in_oklab,var(--filter-ink,var(--foreground))_4%,transparent)]",
          "data-open:border-solid data-open:bg-[var(--filter-face,var(--popover))] data-open:shadow-[0_1px_2px_rgb(0_0_0/0.06)] dark:data-open:bg-accent",
          "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          "data-disabled:pointer-events-none data-disabled:opacity-50",
          /* Without values the label keeps an even right inset. */
          "has-[[data-slot=filter-values][data-empty]]:pr-2.5",
        ),
        className,
      )}
      {...props}
    />
  )
}

/* The chosen values: a hairline, then up to `max` badges, else "3 selected" with the number rolling.
   In a narrow bar (under 28rem) only the number shows. */
function FilterValues({ max = 2, className, ...props }: Omit<React.ComponentProps<typeof FilterValuesPrimitivesFilter>, "children"> & { max?: number }) {
  return (
    <FilterValuesPrimitivesFilter className={className} {...props}>
      {(state) =>
        state.count === 0
          ? null
          : [
              <span key="rule" className="mx-2 h-4 w-px bg-border" />,
              <BadgeBadge
                key="count"
                variant="secondary"
                count={state.count}
                className={cn(
                  "h-5 rounded-[5px] bg-[var(--filter-badge,var(--secondary))] px-1.5 font-medium",
                  state.count > max ? "inline-flex" : "hidden @max-md/filter-bar:inline-flex",
                )}
              >
                {state.count > max ? "selected" : null}
              </BadgeBadge>,
              ...(state.count > max
                ? []
                : state.chosen.map((label, index) => (
                    <BadgeBadge
                      key={state.value[index]}
                      variant="secondary"
                      className="ml-1 h-5 rounded-[5px] bg-[var(--filter-badge,var(--secondary))] px-1.5 font-medium first-of-type:ml-0 @max-md/filter-bar:hidden"
                    >
                      {label}
                    </BadgeBadge>
                  ))),
            ]
      }
    </FilterValuesPrimitivesFilter>
  )
}

function FilterContent({ className, children, sideOffset = 6, style, ...props }: React.ComponentProps<typeof FilterContentPrimitivesFilter>) {
  return (
    <FilterContentPrimitivesFilter
      sideOffset={sideOffset}
      className={withClass(
        cn(
          "group/content flex w-[var(--filter-list-width,15rem)] flex-col overflow-hidden rounded-[14px] bg-[var(--filter-face,var(--popover))] text-[color:var(--filter-ink,var(--popover-foreground))] outline-none",
          "[--list-height:var(--available-height)]",
          "shadow-[0_0_0_1px_rgb(0_0_0/0.06),0_2px_6px_-2px_rgb(0_0_0/0.08),0_12px_32px_-8px_rgb(0_0_0/0.18)]",
          "dark:shadow-[0_0_0_1px_rgb(255_255_255/0.08),0_12px_32px_-8px_rgb(0_0_0/0.7)]",
        ),
        className,
      )}
      style={useSpeedStyle(style)}
      {...props}
    >
      {children}
    </FilterContentPrimitivesFilter>
  )
}

/* The search field: a magnifier and bare text over a hairline. */
function FilterInput({ className, ...props }: React.ComponentProps<typeof FilterInputPrimitivesFilter>) {
  return (
    <div data-slot="filter-search" className="flex h-10 shrink-0 items-center gap-2 border-b border-border px-3 text-muted-foreground">
      <Search {...icon} />
      <FilterInputPrimitivesFilter
        className={withClass(
          "h-full min-w-0 flex-1 bg-transparent text-[13px] text-[color:var(--filter-ink,var(--foreground))] outline-none placeholder:text-muted-foreground",
          className,
        )}
        {...props}
      />
    </div>
  )
}

function FilterList({ className, ...props }: React.ComponentProps<typeof FilterListPrimitivesFilter>) {
  return (
    <FilterListPrimitivesFilter
      className={withClass(
        cn(
          "max-h-[min(calc(var(--list-height,100vh)-56px),17rem)] scroll-py-1.5 overflow-y-auto overscroll-contain p-1.5 outline-none",
          "group-has-[[data-slot=combobox-empty][data-empty]]/content:hidden",
          "before:rounded-[8px] before:bg-accent",
        ),
        className,
      )}
      {...props}
    />
  )
}

const row =
  "group/item relative flex min-h-8 cursor-default items-center gap-2.5 rounded-[8px] px-2 py-1.5 text-[13px] leading-[1.3] outline-none select-none data-highlighted:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-40"

/* A box that fills and draws its check when the option is chosen. The press and the draw scale with
   --kf-flourish; the fill stays. */
function FilterOptionIndicator({ className, keepMounted = true, ...props }: React.ComponentProps<typeof FilterOptionIndicatorPrimitivesFilter>) {
  return (
    <FilterOptionIndicatorPrimitivesFilter
      keepMounted={keepMounted}
      className={withClass(
        cn(
          "grid size-4 shrink-0 place-items-center rounded-[5px] text-transparent",
          "shadow-[inset_0_0_0_1px_rgb(0_0_0/0.18)] dark:shadow-[inset_0_0_0_1px_rgb(255_255_255/0.2)]",
          "transition-[background-color,box-shadow,scale] duration-[calc(320ms*var(--kf-speed,1))] ease-pop",
          "data-selected:bg-[var(--filter-accent,var(--primary))] data-selected:text-primary-foreground data-selected:shadow-[inset_0_0_0_1px_var(--filter-accent,var(--primary))]",
          "group-active/item:scale-[calc(1-0.12*var(--kf-flourish,1))]",
          "[&_path]:[stroke-dasharray:1_2] [&_path]:[stroke-dashoffset:1.2] [&_path]:transition-[stroke-dashoffset] [&_path]:delay-[calc(60ms*var(--kf-speed,1)*var(--kf-flourish,1))] [&_path]:duration-[calc(260ms*var(--kf-speed,1)*var(--kf-flourish,1))] [&_path]:ease-house",
          "data-selected:[&_path]:[stroke-dashoffset:0] group-data-starting-style/content:[&_path]:[stroke-dashoffset:1.2]!",
          "motion-reduce:transition-none! motion-reduce:[&_path]:transition-none!",
        ),
        className,
      )}
      {...props}
    >
      <svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="m3.5 8.5 3 3 6-7" pathLength={1} />
      </svg>
    </FilterOptionIndicatorPrimitivesFilter>
  )
}

/* One option: box, icon, label and a count at the end that rolls when it changes. */
function FilterOption({
  className,
  icon: optionIcon,
  count,
  children,
  ...props
}: React.ComponentProps<typeof FilterOptionPrimitivesFilter> & { icon?: React.ReactNode; count?: number }) {
  return (
    <FilterOptionPrimitivesFilter className={withClass(row, className)} {...props}>
      {(state) => (
        <>
          <FilterOptionIndicator />
          {optionIcon && <span className="grid size-4 shrink-0 place-items-center text-muted-foreground [&_svg]:size-3.5">{optionIcon}</span>}
          <span className="min-w-0 flex-1 truncate">{typeof children === "function" ? children(state) : children}</span>
          {count !== undefined && (
            <span className="ml-auto pl-2 font-mono text-[12px] text-muted-foreground tabular-nums">
              <Roll text={String(count)} />
              <span className="sr-only">{count}</span>
            </span>
          )}
        </>
      )}
    </FilterOptionPrimitivesFilter>
  )
}

function FilterSeparator({ className, ...props }: React.ComponentProps<typeof FilterSeparatorPrimitivesFilter>) {
  return <FilterSeparatorPrimitivesFilter className={withClass("-mx-1.5 my-1.5 h-px bg-border", className)} {...props} />
}

/* "Clear filter", centred under a hairline. */
function FilterClear({ className, ...props }: React.ComponentProps<typeof FilterClearPrimitivesFilter>) {
  return <FilterClearPrimitivesFilter className={withClass(cn(row, "justify-center font-medium"), className)} {...props} />
}

function FilterEmpty({ className, ...props }: React.ComponentProps<typeof FilterEmptyPrimitivesFilter>) {
  return (
    <FilterEmptyPrimitivesFilter
      className={withClass("hidden px-3 py-6 text-center text-[13px] text-muted-foreground data-empty:block", className)}
      {...props}
    />
  )
}

type FilterProps = Omit<React.ComponentProps<typeof FilterPrimitivesFilter>, "options"> &
  SpeedProps & {
    /** The values to choose from, each with an optional `icon` and `count`. */
    options?: readonly FilterItem[]
    /** How many chosen values show as badges before they read "3 selected". */
    maxBadges?: number
    /** The search field's placeholder. Defaults to the label. */
    placeholder?: string
    /** What the list says when nothing matches. */
    emptyText?: string
    /** Leaves out the search field. */
    hideSearch?: boolean
  }

/* With no children, the whole filter from `options`: chip, list, counts and the clear row. */
function Filter({ speed, options, maxBadges = 2, placeholder, emptyText = "No results.", hideSearch = false, label, className, children, ...props }: FilterProps) {
  return (
    <Speed speed={speed}>
      <FilterPrimitivesFilter label={label} options={options} className={withClass("inline-flex", className)} {...props}>
        {children ?? (
          <>
            <FilterTrigger>
              <CirclePlus {...icon} />
              {label}
              <FilterValues max={maxBadges} />
            </FilterTrigger>
            <FilterContent>
              {!hideSearch && <FilterInput placeholder={placeholder ?? label} />}
              <FilterEmpty>{emptyText}</FilterEmpty>
              <FilterList>
                {(options ?? []).map((option) => (
                  <FilterOption key={option.value} data-value={option.value} value={option.value} label={option.label} disabled={option.disabled} icon={option.icon} count={option.count}>
                    {option.label}
                  </FilterOption>
                ))}
                <FilterClearRow />
              </FilterList>
            </FilterContent>
          </>
        )}
      </FilterPrimitivesFilter>
    </Speed>
  )
}

/* The clear row with the hairline above it; both leave together. */
function FilterClearRow() {
  return (
    <>
      <FilterSeparator className="hidden has-[+[data-slot=combobox-item]]:block" />
      <FilterClear />
    </>
  )
}

/* The toolbar row. Wraps at phone width, and is the container the chips read their width from. */
function FilterBar({ className, ...props }: React.ComponentProps<typeof FilterBarPrimitivesFilter>) {
  return <FilterBarPrimitivesFilter className={withClass("@container/filter-bar flex w-full flex-wrap items-center gap-2", className)} {...props} />
}

function FilterBarReset({ className, children, ...props }: React.ComponentProps<typeof FilterBarResetPrimitivesFilter>) {
  return (
    <FilterBarResetPrimitivesFilter
      className={withClass(
        "inline-flex h-[var(--filter-height,2rem)] cursor-pointer items-center gap-1.5 rounded-[var(--filter-radius,9px)] px-2.5 text-[13px] leading-none font-medium text-muted-foreground outline-none hover:bg-[color-mix(in_oklab,var(--foreground)_5%,transparent)] hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring",
        className,
      )}
      {...props}
    >
      {children ?? (
        <>
          Reset
          <X {...icon} />
        </>
      )}
    </FilterBarResetPrimitivesFilter>
  )
}

export { Filter, FilterBar, FilterBarReset, FilterClear, FilterContent, FilterEmpty, FilterInput, FilterList, FilterOption, FilterOptionIndicator, FilterSeparator, FilterTrigger, FilterValues, FilterItem }

export default Filter
