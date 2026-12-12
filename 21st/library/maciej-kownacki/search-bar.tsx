'use client'

import * as React from 'react'
import { Search } from 'iconoir-react'
import { cn } from '@/lib/utils'
import { Kbd, KbdArrowDown, KbdArrowUp, KbdHint, KbdReturn } from '@/registry/satin/ui/kbd'
import { useSatinLabels } from '@/registry/satin/ui/labels'
import { useCommandList, type CommandGroup } from '@/registry/satin/ui/command-menu'

/**
 * SearchBar, 1:1 with the uiKit `searchBar` (3233:18871): a 32px field for the sidebar that
 * fills its container. A 16px search icon in text/muted, 13px text (placeholder text/subtle),
 * 8px padding and gaps, radius-lg, border/default on bg/card with the xs shadow; hover takes
 * border/strong, focus border/focus with the 2px focus ring. The ⌘K keys (Kbd sm) can be hidden
 * with `shortcut={false}`.
 *
 * With `shortcut`, ⌘K or Ctrl+K anywhere on the page focuses it; Escape clears it. The
 * placeholder defaults to the `search` label ("Search…").
 *
 * `variant="panel"` is search with its results in place, for a settings page or a sidebar
 * that searches its own items: a bg/muted panel (radius-2xl, border/subtle) with a 56px search
 * row (16px icon, 16px query), the results on a bg/card sheet with rounded top corners, and a
 * 44px footer of key hints (Navigate, Open) with your `meta` on the right ("59 settings
 * indexed"). Before anything is typed it shows `idleText` (or every item, without it); then the
 * `groups` filtered by label, description and keywords, as in CommandMenu: the arrows move the
 * highlight, Enter runs the item's `onSelect`, focus stays in the field.
 *
 * Other props, `ref` included, go to the input; `wrapperClassName` styles the field around it.
 */
export interface SearchBarProps extends Omit<React.ComponentProps<'input'>, 'size'> {
  /** Show the ⌘K keycaps and listen for the shortcut. */
  shortcut?: boolean
  /** Listen for ⌘K / Ctrl+K. Defaults to `shortcut`; turn it off when something else owns the
   *  shortcut (a Command menu this bar opens) but the keycaps should still show. */
  hotkey?: boolean
  /** Classes for the outer field; `className` styles the input. */
  wrapperClassName?: string
  /** `field`: the 32px bar. `panel`: the search row over its results and a footer of key hints. */
  variant?: 'field' | 'panel'
  /** panel: what can be found, grouped, as in CommandMenu. */
  groups?: CommandGroup[]
  /** panel: shown before anything is typed, e.g. what the search looks through. Without it, every item. */
  idleText?: React.ReactNode
  /** panel: shown when nothing matches; gets the query. Defaults to the `noResultsFor` label. */
  emptyText?: (query: string) => React.ReactNode
  /** panel: on the right of the footer, e.g. "59 settings indexed". */
  meta?: React.ReactNode
  /** panel: show the Navigate and Open key hints. */
  hints?: boolean
}

export function SearchBar({
  variant = 'field',
  shortcut = variant === 'field',
  hotkey = shortcut,
  groups,
  idleText,
  emptyText,
  meta,
  hints = true,
  wrapperClassName,
  className,
  placeholder,
  onKeyDown,
  onChange,
  value,
  defaultValue,
  ref: forwarded,
  ...props
}: SearchBarProps) {
  const labels = useSatinLabels()
  const inner = React.useRef<HTMLInputElement>(null)
  React.useImperativeHandle(forwarded, () => inner.current as HTMLInputElement)
  // The query, yours (value) or ours, so the panel can filter on it.
  const [own, setOwn] = React.useState(String(defaultValue ?? ''))
  const query = value != null ? String(value) : own
  const list = useCommandList(groups ?? [], query, (item) => item.onSelect?.())
  const panel = variant === 'panel'

  React.useEffect(() => {
    if (!hotkey) return
    const onKey = (e: KeyboardEvent) => {
      // A field that already used ⌘K for itself (a rich text editor's link) keeps it.
      if (e.defaultPrevented) return
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        inner.current?.focus()
        inner.current?.select()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [hotkey])

  const input = (
    <input
      ref={inner}
      type="search"
      // A name of its own: a placeholder isn't one every screen reader reads. Your aria-label wins.
      aria-label={labels.searchField}
      placeholder={placeholder ?? labels.search}
      {...(panel ? list.inputProps : {})}
      value={value ?? own}
      onChange={(e) => {
        if (value == null) setOwn(e.target.value)
        onChange?.(e)
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && e.currentTarget.value) {
          e.preventDefault()
          const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set
          set?.call(e.currentTarget, '')
          e.currentTarget.dispatchEvent(new Event('input', { bubbles: true }))
        }
        if (panel) list.onKeyDown(e)
        onKeyDown?.(e)
      }}
      className={cn(
        'sa:min-w-0 sa:flex-1 sa:bg-transparent sa:text-text-default sa:outline-none sa:placeholder:text-text-muted sa:focus-visible:ring-0',
        panel ? 'sa:text-lg sa:leading-6' : 'sa:text-sm',
        'sa:[&::-webkit-search-cancel-button]:appearance-none',
        className,
      )}
      {...props}
    />
  )
  const keys = shortcut && (
    <span aria-hidden className="sa:flex sa:shrink-0 sa:items-center sa:gap-0.5">
      <Kbd>⌘</Kbd>
      <Kbd>K</Kbd>
    </span>
  )

  if (panel) {
    const idle = !query.trim() && idleText != null
    return (
      <div
        data-slot="search-bar"
        data-variant="panel"
        className={cn(
          'sa:flex sa:w-full sa:flex-col sa:overflow-clip sa:rounded-2xl sa:border sa:border-strong sa:border-border-subtle sa:bg-bg-muted',
          // Keycaps take the sheet's colour: on bg/muted their own bg/muted would vanish.
          'sa:[--sa-component-kbd-bg:var(--sa-bg-card)]',
          'sa:transition-[border-color,box-shadow] sa:duration-(--sa-duration-fast) sa:ease-(--sa-ease-out)',
          'sa:has-[input:focus-visible]:border-border-focus sa:has-[input:focus-visible]:[box-shadow:0_0_0_1px_var(--sa-border-focus)]',
          wrapperClassName,
        )}
      >
        <label className="sa:flex sa:h-14 sa:shrink-0 sa:cursor-text sa:items-center sa:gap-3 sa:px-5">
          <Search aria-hidden className="sa:size-icon-size sa:shrink-0 sa:text-text-muted sa:[stroke-width:1.875]" />
          {input}
          {keys}
        </label>
        {/* The results on a sheet of their own: rounded at the top, its sides on the panel's. */}
        <div data-slot="search-bar-results" className="sa:-mx-px sa:flex sa:min-h-0 sa:flex-col sa:rounded-t-2xl sa:border sa:border-b-0 sa:border-border-subtle sa:bg-bg-card">
          {idle ? (
            <p className="sa:px-6 sa:py-12 sa:text-center sa:text-base sa:leading-5 sa:text-text-muted">{idleText}</p>
          ) : (
            list.renderList({
              label: labels.searchField,
              className: 'sa:max-h-80',
              empty: <p className="sa:px-4 sa:py-10 sa:text-center sa:text-base sa:leading-5 sa:text-text-muted">{(emptyText ?? labels.noResultsFor)(query)}</p>,
            })
          )}
        </div>
        {(hints || meta != null) && (
          <div className="sa:flex sa:h-11 sa:shrink-0 sa:items-center sa:gap-4 sa:border-t sa:border-border-default sa:px-5">
            {hints && (
              <span aria-hidden className="sa:flex sa:items-center sa:gap-4">
                <KbdHint keys={[<KbdArrowUp key="up" />, <KbdArrowDown key="down" />]} label={labels.navigate} />
                <KbdHint keys={[<KbdReturn key="return" />]} label={labels.openItem} />
              </span>
            )}
            {meta != null && <span className="sa:ms-auto sa:text-xs sa:leading-4 sa:tracking-normal sa:text-text-muted">{meta}</span>}
          </div>
        )}
      </div>
    )
  }

  return (
    <label
      data-slot="search-bar"
      className={cn(
        'sa:flex sa:h-control-height-lg sa:w-full sa:cursor-text sa:items-center sa:gap-2 sa:rounded-lg sa:border sa:border-strong sa:border-border-default sa:bg-bg-card sa:px-2',
        'sa:[box-shadow:0_1px_1px_0_var(--sa-effect-shadow-xs)] sa:transition-[border-color,box-shadow] sa:duration-(--sa-duration-fast) sa:ease-(--sa-ease-out)',
        'sa:hover:border-border-strong',
        // Focus: a 2px border/focus edge, as on every field.
        'sa:has-[input:focus-visible]:border-border-focus sa:has-[input:focus-visible]:[box-shadow:0_0_0_1px_var(--sa-border-focus)]',
        wrapperClassName,
      )}
    >
      <Search aria-hidden className="sa:size-4 sa:shrink-0 sa:text-text-muted sa:[stroke-width:1.875]" />
      {input}
      {keys}
    </label>
  )
}
