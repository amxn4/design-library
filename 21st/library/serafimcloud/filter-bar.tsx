"use client"

import * as React from "react"
import {
  ArrowUpDown,
  Check,
  ChevronDown,
  GripVertical,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react"
import { Command } from "cmdk"
import * as PopoverPrimitive from "@radix-ui/react-popover"
import * as SelectPrimitive from "@radix-ui/react-select"

import { cn } from "@/lib/utils"

// ─── Types ───────────────────────────────────────────────────────────────────

/** One option within a facet: a value, its display label, and a result count. */
export type FacetOption = { value: string; label: string; count: number }

/** A multi-select facet, e.g. "Status" with values open / closed / archived. */
export type FilterGroup = {
  key: string
  label: string
  options: FacetOption[]
}

/** A view tab. Exactly one is active at a time; `value: null` means "all". */
export type ViewTab = {
  value: string | null
  label: React.ReactNode
  count?: number
  hint?: string
}

/** A binary on/off filter, e.g. "Only mine". */
export type ToggleFilter = {
  key: string
  label: string
  hint?: string
}

export type SortDirection = "asc" | "desc"

export type SortProperty = {
  value: string
  label: string
  /** Direction applied when this property is first picked. Defaults to desc. */
  defaultDirection?: SortDirection
}

export type SortRule = { property: string; direction: SortDirection }

/** The complete state the bar owns: facets, view, toggles, search and sort. */
export type FilterState = {
  /** Selected values per facet key. */
  facets: Record<string, string[]>
  /** Active view tab value, or null for "all". */
  view: string | null
  /** Toggle keys currently on. */
  toggles: string[]
  search: string
  sort: SortRule[]
}

export const emptyFilterState: FilterState = {
  facets: {},
  view: null,
  toggles: [],
  search: "",
  sort: [],
}

// ─── buildFacets helper ──────────────────────────────────────────────────────

/**
 * Builds the `{ value, label, count }[]` option list for one facet by counting
 * occurrences of `key` across `items`. `key` may be a property name or an
 * accessor; values are coerced to strings, arrays are counted per element, and
 * null / undefined / "" are skipped. Sorted by descending count, then label.
 */
export function buildFacets<T>(
  items: ReadonlyArray<T>,
  key: keyof T | ((item: T) => unknown),
  labelOf: (value: string) => string = (value) => value,
): FacetOption[] {
  const accessor = typeof key === "function" ? key : (item: T) => item[key]
  const counts = new Map<string, number>()
  for (const item of items) {
    const raw = accessor(item)
    const values = Array.isArray(raw) ? raw : [raw]
    for (const value of values) {
      if (value == null || value === "") continue
      const str = String(value)
      counts.set(str, (counts.get(str) ?? 0) + 1)
    }
  }
  return Array.from(counts.entries())
    .map(([value, count]) => ({ value, label: labelOf(value), count }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label))
}

/**
 * The rules actually in effect: the caller's, or the default one the bar shows
 * when nothing was chosen. Use it so filtering matches the sort panel.
 */
export function resolveSortRules(
  state: FilterState,
  sort?: { properties: SortProperty[]; defaultProperty?: string },
): SortRule[] {
  if (state.sort.length > 0) return state.sort
  if (!sort || sort.properties.length === 0) return []
  const property =
    sort.properties.find((entry) => entry.value === sort.defaultProperty) ??
    sort.properties[0]!
  return [
    { property: property.value, direction: property.defaultDirection ?? "desc" },
  ]
}

/**
 * Applies a {@link FilterState} to a list: facet values are matched with OR
 * inside a facet and AND across facets, search runs over the fields you name,
 * and sort follows the rule order. Everything is optional — pass only the
 * accessors your data has.
 */
export function applyFilterState<T>(
  items: ReadonlyArray<T>,
  state: FilterState,
  config: {
    facets?: Record<string, (item: T) => unknown>
    view?: (item: T, view: string) => boolean
    toggles?: Record<string, (item: T) => boolean>
    search?: (item: T) => string
    sort?: Record<string, (item: T) => string | number>
  },
): T[] {
  const matchesFacet = (item: T, key: string, values: string[]) => {
    const accessor = config.facets?.[key]
    if (!accessor || values.length === 0) return true
    const raw = accessor(item)
    const owned = (Array.isArray(raw) ? raw : [raw]).map(String)
    return values.some((value) => owned.includes(value))
  }

  const needle = state.search.trim().toLowerCase()
  const filtered = items.filter((item) => {
    if (state.view && config.view && !config.view(item, state.view)) return false
    for (const [key, values] of Object.entries(state.facets)) {
      if (!matchesFacet(item, key, values)) return false
    }
    for (const key of state.toggles) {
      const predicate = config.toggles?.[key]
      if (predicate && !predicate(item)) return false
    }
    if (needle && config.search) {
      if (!config.search(item).toLowerCase().includes(needle)) return false
    }
    return true
  })

  if (state.sort.length === 0 || !config.sort) return filtered
  return filtered.slice().sort((left, right) => {
    for (const rule of state.sort) {
      const accessor = config.sort?.[rule.property]
      if (!accessor) continue
      const a = accessor(left)
      const b = accessor(right)
      const comparison =
        typeof a === "number" && typeof b === "number"
          ? a - b
          : String(a).localeCompare(String(b))
      if (comparison !== 0) return rule.direction === "asc" ? comparison : -comparison
    }
    return 0
  })
}

// ─── State plumbing ──────────────────────────────────────────────────────────

/**
 * Owns filter state locally unless the caller controls it. Uncontrolled is the
 * common case (`const [state, setState] = useFilterState()` is not needed at
 * all); pass `value` + `onValueChange` to keep it in a URL or a store.
 */
function useControllableState(
  value: FilterState | undefined,
  defaultValue: FilterState,
  onValueChange: ((next: FilterState) => void) | undefined,
): [FilterState, (next: FilterState) => void] {
  const [uncontrolled, setUncontrolled] = React.useState(defaultValue)
  const isControlled = value !== undefined
  const state = isControlled ? value : uncontrolled
  const setState = React.useCallback(
    (next: FilterState) => {
      if (!isControlled) setUncontrolled(next)
      onValueChange?.(next)
    },
    [isControlled, onValueChange],
  )
  return [state, setState]
}

/** Coordinates the open menus so moving between facets feels like one toolbar. */
const MenuCoordinationContext = React.createContext<{
  openKey: string | null
  setOpenKey: (key: string | null) => void
}>({ openKey: null, setOpenKey: () => {} })

function useCoordinatedMenu(key: string) {
  const { openKey, setOpenKey } = React.useContext(MenuCoordinationContext)
  return {
    open: openKey === key,
    onOpenChange: (next: boolean) => setOpenKey(next ? key : null),
  }
}

// ─── Popover primitives ──────────────────────────────────────────────────────

function PopoverPanel({
  className,
  align = "start",
  sideOffset = 4,
  ...props
}: React.ComponentProps<typeof PopoverPrimitive.Content>) {
  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Content
        align={align}
        sideOffset={sideOffset}
        className={cn(
          "z-50 overflow-hidden rounded-md border border-border bg-popover text-popover-foreground shadow-lg outline-none",
          "data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
          className,
        )}
        {...props}
      />
    </PopoverPrimitive.Portal>
  )
}

// ─── FilterBar ───────────────────────────────────────────────────────────────

export type FilterBarProps = {
  groups?: FilterGroup[]
  views?: ViewTab[]
  toggles?: ToggleFilter[]
  sort?: {
    properties: SortProperty[]
    /** Property sorted by when nothing was chosen. Defaults to the first. */
    defaultProperty?: string
  }
  searchPlaceholder?: string
  /** Controlled state. Omit for an uncontrolled bar. */
  value?: FilterState
  defaultValue?: FilterState
  onValueChange?: (next: FilterState) => void
  /** Rendered in the toolbar row, right of search and sort. */
  actions?: React.ReactNode
  className?: string
}

/**
 * A dense filter toolbar for lists: view tabs, multi-select facets, on/off
 * toggles, collapsible search, multi-property sort, and removable chips for
 * whatever is active.
 *
 * Layout:
 *   Row 1 (views present): [tab] [tab] [tab] ……… search · sort
 *   Row 2 (toolbar):       [Facet v] [Facet v] · ☐ toggle  …  actions
 *   Row 3 (active):        [chip x] [chip x]  Clear all
 */
export function FilterBar({
  groups,
  views,
  toggles,
  sort,
  searchPlaceholder,
  value,
  defaultValue = emptyFilterState,
  onValueChange,
  actions,
  className,
}: FilterBarProps) {
  const [openKey, setOpenKey] = React.useState<string | null>(null)
  const [state, setState] = useControllableState(value, defaultValue, onValueChange)

  // A sort always has a rule, exactly like the toolbar it comes from: with no
  // explicit choice the first property (or `defaultProperty`) is the sort, and
  // returning to it is what "Delete sort" does.
  const defaultSortRules = React.useMemo<SortRule[]>(
    () => resolveSortRules(emptyFilterState, sort),
    [sort],
  )
  const effectiveSortRules = state.sort.length > 0 ? state.sort : defaultSortRules

  const usableGroups = (groups ?? []).filter((group) => group.options.length > 0)
  const hasTabs = Boolean(views && views.length > 0)
  const hasSearch = Boolean(searchPlaceholder)
  const showToolbar =
    hasSearch ||
    usableGroups.length > 0 ||
    (toggles?.length ?? 0) > 0 ||
    sort != null ||
    Boolean(actions)

  const anyFilterActive =
    Object.values(state.facets).some((values) => values.length > 0) ||
    state.toggles.length > 0

  const toggleFacetValue = (key: string, option: string) => {
    const current = state.facets[key] ?? []
    const next = current.includes(option)
      ? current.filter((entry) => entry !== option)
      : [...current, option]
    setState({
      ...state,
      facets: { ...state.facets, [key]: next },
    })
  }

  const clearFacet = (key: string) =>
    setState({ ...state, facets: { ...state.facets, [key]: [] } })

  const toggleFlag = (key: string) =>
    setState({
      ...state,
      toggles: state.toggles.includes(key)
        ? state.toggles.filter((entry) => entry !== key)
        : [...state.toggles, key],
    })

  const clearAll = () => setState({ ...state, facets: {}, toggles: [] })

  const searchAndSort = (
    <>
      {hasSearch ? (
        <SearchInput
          placeholder={searchPlaceholder ?? "Search…"}
          value={state.search}
          onValueChange={(next) => setState({ ...state, search: next })}
        />
      ) : null}
      {sort ? (
        <SortControl
          properties={sort.properties}
          rules={effectiveSortRules}
          onRulesChange={(rules) =>
            setState({
              ...state,
              // Falling back to an empty list when the rules match the default
              // keeps "unchanged" out of any URL this state is written to.
              sort: sameSortRules(rules, defaultSortRules) ? [] : rules,
            })
          }
          isCustom={!sameSortRules(effectiveSortRules, defaultSortRules)}
          onReset={() => setState({ ...state, sort: [] })}
        />
      ) : null}
    </>
  )

  return (
    <MenuCoordinationContext.Provider value={{ openKey, setOpenKey }}>
      <div className={cn("space-y-3", className)}>
        {hasTabs ? (
          <div className="flex w-full items-center gap-2 border-b border-border">
            <div className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {(views ?? []).map((view) => {
                const active = (view.value ?? "") === (state.view ?? "")
                return (
                  <button
                    key={view.value ?? "__all__"}
                    type="button"
                    title={view.hint}
                    onClick={() => setState({ ...state, view: view.value })}
                    className={cn(
                      "relative inline-flex h-8 shrink-0 items-center gap-1.5 px-2 text-[13px] transition-colors",
                      active
                        ? "text-foreground after:absolute after:inset-x-1 after:-bottom-px after:h-0.5 after:rounded-full after:bg-foreground"
                        : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    <span>{view.label}</span>
                    {view.count != null ? (
                      <span className="text-[11px] tabular-nums text-muted-foreground/70">
                        {view.count}
                      </span>
                    ) : null}
                  </button>
                )
              })}
            </div>
            <div className="flex shrink-0 items-center gap-1 pb-1">
              {searchAndSort}
            </div>
          </div>
        ) : null}

        {showToolbar ? (
          <div className="flex items-start justify-between gap-3">
            <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1">
              {usableGroups.map((group) => (
                <FacetDropdown
                  key={group.key}
                  group={group}
                  activeValues={state.facets[group.key] ?? []}
                  onToggle={(option) => toggleFacetValue(group.key, option)}
                  onClear={() => clearFacet(group.key)}
                />
              ))}
              {toggles && toggles.length > 0 ? (
                <>
                  {usableGroups.length > 0 ? (
                    <span className="mx-1 inline-block h-4 w-px bg-border" />
                  ) : null}
                  {toggles.map((toggle) => {
                    const on = state.toggles.includes(toggle.key)
                    return (
                      <button
                        key={toggle.key}
                        type="button"
                        title={toggle.hint}
                        onClick={() => toggleFlag(toggle.key)}
                        className={cn(
                          "inline-flex h-7 items-center gap-1.5 rounded-md px-2 text-[12px] transition-colors",
                          on
                            ? "bg-accent text-foreground"
                            : "text-muted-foreground hover:bg-accent/60 hover:text-foreground",
                        )}
                      >
                        <CheckBox checked={on} />
                        {toggle.label}
                      </button>
                    )
                  })}
                </>
              ) : null}
            </div>
            {!hasTabs && (hasSearch || sort || actions) ? (
              <div className="flex shrink-0 items-center gap-1 pt-px">
                {searchAndSort}
                {actions}
              </div>
            ) : actions ? (
              <div className="flex shrink-0 items-center gap-1 pt-px">{actions}</div>
            ) : null}
          </div>
        ) : null}

        {anyFilterActive ? (
          <ActiveFilters
            groups={usableGroups}
            toggles={toggles ?? []}
            state={state}
            onClearFacet={clearFacet}
            onClearToggle={toggleFlag}
            onClearAll={clearAll}
          />
        ) : null}
      </div>
    </MenuCoordinationContext.Provider>
  )
}

// ─── Pieces ──────────────────────────────────────────────────────────────────

function CheckBox({ checked }: { checked: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex size-3.5 shrink-0 items-center justify-center rounded-[3px] border",
        checked
          ? "border-foreground bg-foreground text-background"
          : "border-foreground/25 bg-background",
      )}
    >
      {checked ? <Check className="size-2.5" strokeWidth={3} /> : null}
    </span>
  )
}

function ActiveFilters({
  groups,
  toggles,
  state,
  onClearFacet,
  onClearToggle,
  onClearAll,
}: {
  groups: FilterGroup[]
  toggles: ToggleFilter[]
  state: FilterState
  onClearFacet: (key: string) => void
  onClearToggle: (key: string) => void
  onClearAll: () => void
}) {
  const chips: { key: string; label: string; onClear: () => void }[] = []

  for (const group of groups) {
    const values = state.facets[group.key] ?? []
    if (values.length === 0) continue
    const firstLabel =
      group.options.find((option) => values.includes(option.value))?.label ??
      values[0]!
    const summary =
      values.length === 1 ? firstLabel : `${firstLabel} +${values.length - 1}`
    chips.push({
      key: `facet:${group.key}`,
      label: `${group.label}: ${summary}`,
      onClear: () => onClearFacet(group.key),
    })
  }

  for (const toggle of toggles) {
    if (!state.toggles.includes(toggle.key)) continue
    chips.push({
      key: `toggle:${toggle.key}`,
      label: toggle.label,
      onClear: () => onClearToggle(toggle.key),
    })
  }

  if (chips.length === 0) return null

  return (
    <div className="flex flex-wrap items-center gap-1">
      {chips.map((chip) => (
        <button
          key={chip.key}
          type="button"
          onClick={chip.onClear}
          title={`Remove ${chip.label}`}
          className="group inline-flex h-7 items-center gap-1.5 rounded-md bg-accent px-2 text-[12px] text-foreground transition-colors hover:bg-accent/70"
        >
          <span>{chip.label}</span>
          <X className="size-3 text-muted-foreground transition-colors group-hover:text-foreground" />
        </button>
      ))}
      <button
        type="button"
        onClick={onClearAll}
        className="ml-1 inline-flex h-7 items-center px-1.5 text-[12px] text-muted-foreground transition-colors hover:text-foreground"
      >
        Clear all
      </button>
    </div>
  )
}

/** A labelled trigger opening this facet's searchable checkbox list. */
export function FacetDropdown({
  group,
  activeValues,
  onToggle,
  onClear,
}: {
  group: FilterGroup
  activeValues: string[]
  onToggle: (value: string) => void
  onClear: () => void
}) {
  const { open, onOpenChange } = useCoordinatedMenu(`facet:${group.key}`)
  const activeCount = activeValues.length

  return (
    <PopoverPrimitive.Root open={open} onOpenChange={onOpenChange} modal={false}>
      <PopoverPrimitive.Trigger
        className={cn(
          "relative inline-flex h-7 items-center gap-1.5 rounded-md px-2 text-[12.5px] transition-colors",
          activeCount > 0
            ? "text-foreground"
            : "text-muted-foreground hover:bg-accent/60 hover:text-foreground",
          "data-[state=open]:bg-accent/60",
        )}
      >
        <span className={cn(activeCount > 0 && "font-medium")}>{group.label}</span>
        <ChevronDown className="size-3 text-muted-foreground/70" />
        {activeCount > 0 ? (
          <span
            aria-hidden
            className="absolute -right-0.5 -top-0.5 inline-block size-1.5 rounded-full bg-primary"
          />
        ) : null}
      </PopoverPrimitive.Trigger>
      <PopoverPanel className="flex max-h-[340px] w-[220px] min-w-[220px] flex-col p-0">
        <FacetOptionsList
          group={group}
          activeValues={activeValues}
          onToggle={onToggle}
          onClear={onClear}
        />
      </PopoverPanel>
    </PopoverPrimitive.Root>
  )
}

/**
 * The searchable checkbox list for one facet, built on cmdk so it behaves like
 * a real combobox: the input keeps focus, arrow keys move the highlight, Enter
 * toggles a value, and the popover stays open for multi-select.
 */
function FacetOptionsList({
  group,
  activeValues,
  onToggle,
  onClear,
}: {
  group: FilterGroup
  activeValues: string[]
  onToggle: (value: string) => void
  onClear: () => void
}) {
  return (
    <Command loop className="flex max-h-[340px] min-h-0 flex-col bg-transparent">
      <div className="mx-2.5 mb-1 mt-2.5 flex h-7 shrink-0 items-center gap-1.5 rounded-md border border-border bg-background px-2 text-[12px] focus-within:border-foreground/25 focus-within:ring-2 focus-within:ring-ring/50">
        <Search className="size-3 shrink-0 text-muted-foreground/70" />
        <Command.Input
          autoFocus
          placeholder={`Search ${group.label.toLowerCase()}…`}
          className="h-full w-full bg-transparent text-[16px] text-foreground outline-none placeholder:text-muted-foreground/70 md:text-[12.5px]"
        />
      </div>
      <Command.List className="max-h-[264px] overflow-y-auto p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <Command.Empty className="px-2 py-3 text-center text-[12px] text-muted-foreground/70">
          No matches.
        </Command.Empty>
        {group.options.map((option) => {
          const checked = activeValues.includes(option.value)
          return (
            <Command.Item
              key={option.value}
              value={option.label}
              onSelect={() => onToggle(option.value)}
              className="flex h-7 cursor-pointer items-center gap-2 rounded-[4px] px-1.5 text-[13px] outline-none data-[selected=true]:bg-accent/60"
            >
              <CheckBox checked={checked} />
              <span className="flex-1 truncate text-foreground">{option.label}</span>
              <span className="shrink-0 text-[11px] tabular-nums text-muted-foreground/70">
                {option.count}
              </span>
            </Command.Item>
          )
        })}
      </Command.List>
      {activeValues.length > 0 ? (
        <div className="border-t border-border p-1">
          <button
            type="button"
            onClick={onClear}
            className="flex w-full items-center justify-center rounded-[4px] px-2 py-1 text-[12px] text-muted-foreground transition-colors hover:bg-accent/60 hover:text-foreground"
          >
            Clear {group.label.toLowerCase()}
          </button>
        </div>
      ) : null}
    </Command>
  )
}

/** Debounced, collapsible search box: an icon until it is asked for. */
function SearchInput({
  placeholder,
  value,
  onValueChange,
  debounceMs = 300,
}: {
  placeholder: string
  value: string
  onValueChange: (next: string) => void
  debounceMs?: number
}) {
  const [draft, setDraft] = React.useState(value)
  const [expanded, setExpanded] = React.useState(Boolean(value))
  const inputRef = React.useRef<HTMLInputElement>(null)
  const committed = React.useRef(value)

  // Outside changes (a Clear all, a restored URL) win over the local draft,
  // but never interrupt typing that has not been committed yet.
  React.useEffect(() => {
    if (value !== committed.current) {
      committed.current = value
      setDraft(value)
      if (value) setExpanded(true)
    }
  }, [value])

  React.useEffect(() => {
    if (draft === committed.current) return
    const timer = setTimeout(() => {
      committed.current = draft
      onValueChange(draft)
    }, debounceMs)
    return () => clearTimeout(timer)
  }, [draft, debounceMs, onValueChange])

  if (!expanded) {
    return (
      <button
        type="button"
        aria-label={placeholder}
        title={placeholder}
        onClick={() => {
          setExpanded(true)
          requestAnimationFrame(() => inputRef.current?.focus())
        }}
        className="inline-flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent/60 hover:text-foreground"
      >
        <Search className="size-3.5" />
      </button>
    )
  }

  return (
    <div className="relative flex h-7 w-48 items-center rounded-md border border-transparent transition-colors hover:border-border focus-within:border-foreground/25 focus-within:bg-background focus-within:ring-2 focus-within:ring-ring/50 sm:w-56">
      <Search className="pointer-events-none absolute left-2 size-3 text-muted-foreground/70" />
      <input
        ref={inputRef}
        type="search"
        value={draft}
        placeholder={placeholder}
        autoComplete="off"
        spellCheck={false}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={() => {
          if (!draft.trim()) setExpanded(false)
        }}
        onKeyDown={(event) => {
          if (event.key !== "Escape") return
          event.preventDefault()
          if (draft) setDraft("")
          else setExpanded(false)
          event.currentTarget.blur()
        }}
        className="h-full w-full bg-transparent pl-7 pr-7 text-[16px] text-foreground outline-none placeholder:text-muted-foreground/70 md:text-[12.5px] [&::-webkit-search-cancel-button]:hidden"
      />
      {draft ? (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => setDraft("")}
          className="absolute right-1 inline-flex size-5 items-center justify-center rounded-sm text-muted-foreground/70 transition-colors hover:bg-accent/60 hover:text-foreground"
        >
          <X className="size-3" />
        </button>
      ) : null}
    </div>
  )
}

/** Rule lists are equal when the same properties sort the same way, in order. */
function sameSortRules(
  left: ReadonlyArray<SortRule>,
  right: ReadonlyArray<SortRule>,
): boolean {
  return (
    left.length === right.length &&
    left.every(
      (rule, index) =>
        rule.property === right[index]?.property &&
        rule.direction === right[index]?.direction,
    )
  )
}

/** Moves one entry of a list, returning a new array. */
function arrayMove<T>(items: ReadonlyArray<T>, from: number, to: number): T[] {
  const next = items.slice()
  const [moved] = next.splice(from, 1)
  next.splice(to, 0, moved!)
  return next
}

const SELECT_TRIGGER_CLASS =
  "flex h-7 w-[140px] shrink-0 items-center justify-between gap-1.5 rounded-md border border-border bg-muted/40 px-2 text-[12.5px] text-foreground shadow-none outline-none transition-colors hover:bg-accent/60 focus:ring-0 data-[state=open]:bg-accent/60 [&>span]:truncate"

/** A real Radix select, so the panel keeps typeahead and keyboard selection. */
function RuleSelect({
  value,
  onValueChange,
  options,
  contentClassName,
}: {
  value: string
  onValueChange: (next: string) => void
  options: ReadonlyArray<{ value: string; label: string; disabled?: boolean }>
  contentClassName?: string
}) {
  return (
    <SelectPrimitive.Root value={value} onValueChange={onValueChange}>
      <SelectPrimitive.Trigger className={SELECT_TRIGGER_CLASS}>
        <SelectPrimitive.Value />
        <SelectPrimitive.Icon asChild>
          <ChevronDown className="size-3 shrink-0 text-muted-foreground/70" />
        </SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>
      <SelectPrimitive.Portal>
        <SelectPrimitive.Content
          position="popper"
          align="start"
          sideOffset={4}
          className={cn(
            "z-50 overflow-hidden rounded-md border border-border bg-popover p-1 text-popover-foreground shadow-lg",
            contentClassName,
          )}
        >
          <SelectPrimitive.Viewport>
            {options.map((option) => (
              <SelectPrimitive.Item
                key={option.value}
                value={option.value}
                disabled={option.disabled}
                className="flex h-7 cursor-pointer select-none items-center gap-2 rounded-[4px] px-1.5 text-[13px] text-foreground outline-none data-[highlighted]:bg-accent/60 data-[disabled]:opacity-40"
              >
                <SelectPrimitive.ItemText>{option.label}</SelectPrimitive.ItemText>
                <SelectPrimitive.ItemIndicator className="ml-auto">
                  <Check className="size-3" />
                </SelectPrimitive.ItemIndicator>
              </SelectPrimitive.Item>
            ))}
          </SelectPrimitive.Viewport>
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  )
}

/**
 * Ordered multi-property sort. The trigger is an icon; the panel lists the
 * rules in priority order, each a property select plus a direction select,
 * dragged by its grip to reorder. The first rule is the sort itself and cannot
 * be removed — the ones after it are tie-breakers.
 */
export function SortControl({
  properties,
  rules,
  onRulesChange,
  isCustom,
  onReset,
}: {
  properties: SortProperty[]
  rules: SortRule[]
  onRulesChange: (next: SortRule[]) => void
  /** True when the rules differ from the default, which lights the trigger. */
  isCustom: boolean
  onReset: () => void
}) {
  const { open, onOpenChange } = useCoordinatedMenu("sort")
  const [drag, setDrag] = React.useState<{ from: number; to: number } | null>(
    null,
  )
  const rowRefs = React.useRef(new Map<string, HTMLDivElement>())
  const slotMidpoints = React.useRef<number[]>([])

  const usedProperties = rules.map((rule) => rule.property)
  const nextProperty =
    properties.find((property) => !usedProperties.includes(property.value))
      ?.value ?? null
  const canDrag = rules.length > 1
  const displayRules = drag ? arrayMove(rules, drag.from, drag.to) : rules

  const startDrag = (from: number, event: React.PointerEvent<HTMLSpanElement>) => {
    if (!canDrag) return
    if (event.pointerType === "mouse" && event.button !== 0) return
    event.preventDefault()
    event.currentTarget.setPointerCapture(event.pointerId)
    slotMidpoints.current = rules.map((rule) => {
      const element = rowRefs.current.get(rule.property)
      if (!element) return Number.POSITIVE_INFINITY
      const rect = element.getBoundingClientRect()
      return rect.top + rect.height / 2
    })
    setDrag({ from, to: from })
  }

  const moveDrag = (event: React.PointerEvent<HTMLSpanElement>) => {
    const slots = slotMidpoints.current
    const y = event.clientY
    setDrag((current) => {
      if (!current) return current
      let to = slots.length - 1
      for (let index = 0; index < slots.length; index++) {
        if (y < slots[index]!) {
          to = index
          break
        }
      }
      return current.to === to ? current : { ...current, to }
    })
  }

  const endDrag = (
    event: React.PointerEvent<HTMLSpanElement>,
    commit: boolean,
  ) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }
    if (commit && drag && drag.to !== drag.from) {
      onRulesChange(arrayMove(rules, drag.from, drag.to))
    }
    setDrag(null)
  }

  const menuItemClass =
    "flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-[13px] text-muted-foreground outline-none transition-colors hover:bg-accent/60 hover:text-foreground disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-transparent"

  return (
    <PopoverPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <PopoverPrimitive.Trigger
        aria-label="Sort"
        title="Sort"
        className={cn(
          "relative inline-flex size-7 items-center justify-center rounded-md transition-colors hover:bg-accent/60 hover:text-foreground",
          isCustom ? "text-foreground" : "text-muted-foreground",
          "data-[state=open]:bg-accent/60 data-[state=open]:text-foreground",
        )}
      >
        <ArrowUpDown className="size-4" aria-hidden />
      </PopoverPrimitive.Trigger>
      <PopoverPanel
        align="end"
        sideOffset={6}
        className="w-fit min-w-[300px] max-w-[calc(100vw-24px)] p-1"
      >
        <div className="space-y-1">
          {displayRules.map((rule) => {
            const index = rules.findIndex(
              (candidate) => candidate.property === rule.property,
            )
            const usedByOthers = usedProperties.filter(
              (property) => property !== rule.property,
            )
            const removable = index > 0
            return (
              <div
                key={rule.property}
                ref={(element) => {
                  if (element) rowRefs.current.set(rule.property, element)
                  else rowRefs.current.delete(rule.property)
                }}
                className={cn(
                  "flex items-center gap-1.5 rounded-md",
                  drag?.from === index && "relative z-10 bg-accent/60 shadow-sm",
                )}
              >
                <span
                  title="Drag to reorder (multi-rule sort applies in order)"
                  aria-label="Drag to reorder sort rule"
                  onPointerDown={
                    canDrag ? (event) => startDrag(index, event) : undefined
                  }
                  onPointerMove={moveDrag}
                  onPointerUp={(event) => endDrag(event, true)}
                  onPointerCancel={(event) => endDrag(event, false)}
                  className={cn(
                    "flex h-7 w-4 shrink-0 touch-none select-none items-center justify-center text-muted-foreground/70",
                    canDrag
                      ? drag?.from === index
                        ? "cursor-grabbing"
                        : "cursor-grab"
                      : "cursor-default opacity-40",
                  )}
                >
                  <GripVertical className="size-3.5" aria-hidden />
                </span>
                <RuleSelect
                  value={rule.property}
                  onValueChange={(property) =>
                    onRulesChange(
                      rules.map((candidate, position) =>
                        position === index
                          ? {
                              property,
                              direction:
                                properties.find(
                                  (entry) => entry.value === property,
                                )?.defaultDirection ?? candidate.direction,
                            }
                          : candidate,
                      ),
                    )
                  }
                  options={properties.map((property) => ({
                    value: property.value,
                    label: property.label,
                    disabled:
                      property.value !== rule.property &&
                      usedByOthers.includes(property.value),
                  }))}
                  contentClassName="min-w-[180px]"
                />
                <RuleSelect
                  value={rule.direction}
                  onValueChange={(direction) =>
                    onRulesChange(
                      rules.map((candidate, position) =>
                        position === index
                          ? {
                              ...candidate,
                              direction: direction as SortDirection,
                            }
                          : candidate,
                      ),
                    )
                  }
                  options={[
                    { value: "desc", label: "Descending" },
                    { value: "asc", label: "Ascending" },
                  ]}
                  contentClassName="min-w-[160px]"
                />
                <button
                  type="button"
                  disabled={!removable}
                  onClick={
                    removable
                      ? () =>
                          onRulesChange(
                            rules.filter((_, position) => position !== index),
                          )
                      : undefined
                  }
                  aria-label="Remove sort rule"
                  title={
                    removable
                      ? "Remove"
                      : "The primary sort rule can't be removed"
                  }
                  className={cn(
                    "ml-auto inline-flex size-7 items-center justify-center rounded-md text-muted-foreground/70 transition-colors",
                    removable
                      ? "hover:bg-accent/60 hover:text-foreground"
                      : "cursor-not-allowed opacity-40",
                  )}
                >
                  <X className="size-3.5" aria-hidden />
                </button>
              </div>
            )
          })}
        </div>
        <div className="my-1 h-px bg-border" />
        <button
          type="button"
          disabled={nextProperty == null}
          onClick={() => {
            if (!nextProperty) return
            const property = properties.find(
              (entry) => entry.value === nextProperty,
            )
            onRulesChange([
              ...rules,
              {
                property: nextProperty,
                direction: property?.defaultDirection ?? "desc",
              },
            ])
          }}
          className={menuItemClass}
        >
          <Plus className="size-4 shrink-0" aria-hidden />
          <span>Add sort</span>
        </button>
        {isCustom && rules.length > 1 ? (
          <button type="button" onClick={onReset} className={menuItemClass}>
            <Trash2 className="size-4 shrink-0" aria-hidden />
            <span>Delete sort</span>
          </button>
        ) : null}
      </PopoverPanel>
    </PopoverPrimitive.Root>
  )
}
