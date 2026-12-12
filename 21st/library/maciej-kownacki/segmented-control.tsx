'use client'

import * as React from 'react'
import { ToggleGroup } from 'radix-ui'
import { cva } from 'class-variance-authority'
import { cn } from '@/lib/utils'
import { useSlidingIndicator } from '@/registry/satin/ui/sliding-indicator'

/**
 * SegmentedControl, from the uiKit `segmented control` page: 2–5 segments that switch
 * views or filters in place. One segment is always selected; the selected pill slides under
 * the labels to the new segment, as in Tabs and Pagination (sliding-indicator.tsx: 300 ms,
 * the leading edge first): a white card with Shadow/sm in Light. Arrow keys move between segments.
 * Values 1:1 with the uiKit `_segmentedControl/item` (3080:20278) and `SegmentedControl` (3080:21247) sets.
 *
 * Other props, `ref` included, go to the track (the Radix ToggleGroup root, a `group`).
 *
 * The segments come as `items` (data) or as children, one `SegmentedControlSegment` each:
 *
 *   <SegmentedControl defaultValue="list" aria-label="View">
 *     <SegmentedControlSegment value="list" icon={<List />}>List</SegmentedControlSegment>
 *     <SegmentedControlSegment value="board">Board</SegmentedControlSegment>
 *   </SegmentedControl>
 */
type Size = 'xs' | 'md' | 'lg'
type Shape = 'default' | 'rounded'

export interface SegmentedControlItem {
  value: string
  label: React.ReactNode
  icon?: React.ReactNode
  disabled?: boolean
}

export interface SegmentedControlProps extends Omit<React.ComponentProps<'div'>, 'defaultValue' | 'dir' | 'children'> {
  /** The segments as data. Or leave it out and write them as `SegmentedControlSegment` children. */
  items?: SegmentedControlItem[]
  /** The segments as elements, when they need more than a label and an icon (a Badge, a Tooltip around one). */
  children?: React.ReactNode
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  size?: Size
  shape?: Shape
  /** A border-subtle outline around the track (border-width/strong: the track is a control). */
  border?: boolean
  fullWidth?: boolean
  /** Required when the segments have no visible text of their own. */
  'aria-label'?: string
  className?: string
}

const track = cva('sa:relative sa:isolate sa:inline-flex sa:items-center sa:gap-0.5 sa:bg-bg-muted sa:p-1', {
  variants: {
    shape: { default: 'sa:rounded-lg', rounded: 'sa:rounded-pill' },
    border: { true: 'sa:border sa:border-strong sa:border-border-subtle', false: '' },
    fullWidth: { true: 'sa:flex sa:w-full', false: '' },
  },
})

const segment = cva(
  [
    'sa:relative sa:z-10 sa:inline-flex sa:items-center sa:justify-center sa:font-medium sa:whitespace-nowrap sa:text-text-muted sa:select-none',
    'sa:transition-[color,background-color,box-shadow] sa:duration-(--sa-duration-fast) sa:ease-(--sa-ease-out)',
    // The selected segment eases its colour only. Its own fill and shadow stand in for the pill
    // until the pill is measured, and go the moment it is: faded, they lay a second fill and
    // shadow over the pill for 150 ms each time a control mounts (a blink).
    'sa:data-[state=on]:transition-[color]',
    'sa:satin-hover:text-text-default sa:data-[state=on]:text-text-default',
    'sa:satin-pressed:bg-component-segmented-pressed sa:satin-pressed:text-text-default',
    'sa:focus-visible:outline-none sa:satin-focus:text-text-default sa:satin-focus:[box-shadow:0_0_0_2px_var(--sa-action-focus-ring)]',
    'sa:disabled:pointer-events-none sa:disabled:text-text-subtle',
    'sa:[&_svg]:pointer-events-none sa:[&_svg]:shrink-0 sa:[&_svg]:[stroke-width:1.875]',
  ],
  {
    variants: {
      size: {
        xs: 'sa:h-control-height-xs sa:gap-1 sa:px-2.5 sa:text-sm sa:[&_svg]:size-icon-size-sm',
        md: 'sa:h-control-height sa:gap-1.5 sa:px-3 sa:text-sm sa:[&_svg]:size-icon-size',
        lg: 'sa:h-control-height-lg sa:gap-1.5 sa:px-4 sa:text-base sa:[&_svg]:size-icon-size',
      },
      shape: { default: 'sa:rounded-sm', rounded: 'sa:rounded-pill' },
      fullWidth: { true: 'sa:flex-1', false: '' },
    },
  },
)

type SegmentContext = { size: Size; shape: Shape; fullWidth: boolean; measured: boolean }
const SegmentContext = React.createContext<SegmentContext>({ size: 'md', shape: 'default', fullWidth: false, measured: false })

export interface SegmentedControlSegmentProps extends Omit<React.ComponentProps<typeof ToggleGroup.Item>, 'asChild'> {
  value: string
  icon?: React.ReactNode
}

/** One segment, for SegmentedControl's children. Takes its size and shape from the control. */
export function SegmentedControlSegment({ icon, className, children, ...props }: SegmentedControlSegmentProps) {
  const { size, shape, fullWidth, measured } = React.useContext(SegmentContext)
  return (
    <ToggleGroup.Item
      data-slot="segmented-control-segment"
      {...props}
      className={cn(
        segment({ size, shape, fullWidth }),
        // Unselected focus: bg/muted under the ring. Selected focus keeps the pill's fill.
        'sa:data-[state=off]:satin-focus:bg-bg-muted',
        // Before the pill is measured (server render), the selected segment paints its own fill.
        !measured && 'sa:data-[state=on]:bg-component-segmented-selected sa:data-[state=on]:[box-shadow:0_1px_3px_0_var(--sa-effect-shadow-sm),0_1px_2px_-1px_var(--sa-effect-shadow-sm)]',
        className,
      )}
    >
      {icon}
      {children}
    </ToggleGroup.Item>
  )
}

/** The first segment's value, from `items` or the children. */
function firstValue(items: SegmentedControlItem[] | undefined, children: React.ReactNode) {
  if (items) return items[0]?.value ?? ''
  const first = React.Children.toArray(children).find(React.isValidElement) as React.ReactElement<{ value?: string }> | undefined
  return first?.props.value ?? ''
}

export function SegmentedControl({
  items,
  children,
  value: valueProp,
  defaultValue,
  onValueChange,
  size = 'md',
  shape = 'default',
  border = false,
  fullWidth = false,
  className,
  ref,
  ...props
}: SegmentedControlProps) {
  const [inner, setInner] = React.useState(() => defaultValue ?? firstValue(items, children))
  const value = valueProp ?? inner
  const trackRef = React.useRef<HTMLDivElement>(null)
  // The app's ref and ours, on the track.
  const setTrack = React.useCallback(
    (node: HTMLDivElement | null) => {
      trackRef.current = node
      if (typeof ref === 'function') ref(node)
      else if (ref) ref.current = node
    },
    [ref],
  )
  const count = items ? items.length : React.Children.count(children)
  // The pill slides under the selected segment (sliding-indicator.tsx).
  const pill = useSlidingIndicator(trackRef, '[data-state="on"]', `${value}|${size}|${fullWidth}|${count}`)
  const context = React.useMemo(() => ({ size, shape, fullWidth, measured: pill.ready }), [size, shape, fullWidth, pill.ready])

  return (
    <ToggleGroup.Root
      {...props}
      ref={setTrack}
      type="single"
      value={value}
      onValueChange={(next) => {
        // A segmented control never ends up with nothing selected.
        if (!next) return
        setInner(next)
        onValueChange?.(next)
      }}
      data-slot="segmented-control"
      className={cn(track({ shape, border, fullWidth }), className)}
    >
      <span
        ref={pill.ref}
        aria-hidden
        className={cn(
          'sa:pointer-events-none sa:absolute sa:top-1 sa:bottom-1 sa:left-0 sa:z-0 sa:bg-component-segmented-selected sa:opacity-0 sa:[box-shadow:0_1px_3px_0_var(--sa-effect-shadow-sm),0_1px_2px_-1px_var(--sa-effect-shadow-sm)]',
          shape === 'sa:rounded' ? 'sa:rounded-pill' : 'sa:rounded-sm',
        )}
      />
      <SegmentContext.Provider value={context}>
        {items
          ? items.map((item) => (
              <SegmentedControlSegment key={item.value} value={item.value} disabled={item.disabled} icon={item.icon}>
                {item.label}
              </SegmentedControlSegment>
            ))
          : children}
      </SegmentContext.Provider>
    </ToggleGroup.Root>
  )
}
