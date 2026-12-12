'use client'

import * as React from 'react'
import { cn } from '@/lib/utils'
import { ButtonDefaultsContext, type ButtonDefaults } from '@/registry/satin/ui/button'

/**
 * Buttons that belong together: a toolbar, Prev / Next, a set of views, the two halves of a
 * SplitButton.
 *
 * `attached` (the default) joins them into one block: the inner corners go square and the only
 * line between two buttons is the divider (the style's border colour, the outline colour on
 * secondary). Neighbours overlap by that line's width and both draw it, the earlier one as its
 * trailing border and the later one as its leading border, so whichever is in front the divider
 * looks the same, and at a fractional position there is always an opaque button under the seam
 * (two buttons that only touched would each cover part of the seam pixel and let the page show
 * through as a hairline). Each button's outer ring and shadow are clipped on the sides it
 * shares, so they run unbroken along the top and bottom of the block, with no notch at a seam;
 * outside the ring the later button's clip starts one line further in, so the two shadows never
 * stack into a darker stripe. The button under the pointer or with focus comes to the front, so
 * its ring and focus ring are never cut by a neighbour. `attached={false}` keeps every button whole, 8px apart (4px at xs), for a looser
 * toolbar; put a `ButtonGroupSeparator` between sets there.
 *
 * `variant`, `size` and `shape` are defaults for every Button inside (a button's own prop wins),
 * so a group is set once instead of on each button. The group is `role="group"`: give it an
 * `aria-label` that says what the buttons are for ("Text alignment").
 */
export interface ButtonGroupProps extends React.ComponentProps<'div'>, ButtonDefaults {
  orientation?: 'horizontal' | 'vertical'
  /** Join the buttons into one block. */
  attached?: boolean
}

export function ButtonGroup({
  orientation = 'horizontal',
  attached = true,
  variant,
  size,
  shape,
  className,
  children,
  ...props
}: ButtonGroupProps) {
  const defaults = React.useMemo(() => ({ variant, size, shape }), [variant, size, shape])
  const horizontal = orientation === 'horizontal'
  return (
    <ButtonDefaultsContext.Provider value={defaults}>
      <div
        role="group"
        data-slot="button-group"
        data-orientation={orientation}
        data-attached={attached || undefined}
        className={cn(
          'sa:inline-flex sa:w-fit',
          horizontal ? 'sa:flex-row sa:items-center' : 'sa:flex-col sa:items-stretch',
          attached
            ? [
                // The overlap: one divider's width (the buttons' border width).
                'sa:[--sa-seam:var(--sa-border-width-strong)]',
                'sa:[&>*]:relative sa:[&>*:hover]:z-10 sa:[&>*:focus-visible]:z-20 sa:[&>*:focus-visible]:[clip-path:none]!',
                horizontal
                  ? [
                      // Logical sides, so the block joins the same way right to left.
                      'sa:[&>*:not(:first-child)]:rounded-s-none sa:[&>*:not(:last-child)]:rounded-e-none',
                      'sa:[&>*:not(:first-child):not([data-variant=tertiary])]:-ms-(--sa-seam)',
                      'sa:[&>[data-variant=secondary]:not(:first-child)]:border-s-border-default sa:[&>[data-variant=secondary]:not(:last-child)]:border-e-border-default',
                      // The shared side of an earlier button is clipped at its edge; a later one's
                      // at its edge only across the box and its ring, one seam further in beyond.
                      'sa:[&>*:not(:last-child)]:[clip-path:inset(-12px_0_-12px_-12px)]',
                      'sa:[&>*:not(:first-child)]:[clip-path:polygon(var(--sa-seam)_-12px,calc(100%_+_12px)_-12px,calc(100%_+_12px)_calc(100%_+_12px),var(--sa-seam)_calc(100%_+_12px),var(--sa-seam)_calc(100%_+_var(--sa-seam)),0_calc(100%_+_var(--sa-seam)),0_calc(var(--sa-seam)_*_-1),var(--sa-seam)_calc(var(--sa-seam)_*_-1))]',
                      'sa:[&>*:not(:first-child):not(:last-child)]:[clip-path:polygon(var(--sa-seam)_-12px,100%_-12px,100%_calc(100%_+_12px),var(--sa-seam)_calc(100%_+_12px),var(--sa-seam)_calc(100%_+_var(--sa-seam)),0_calc(100%_+_var(--sa-seam)),0_calc(var(--sa-seam)_*_-1),var(--sa-seam)_calc(var(--sa-seam)_*_-1))]',
                      // clip-path has no logical form: right to left, the shared sides swap.
                      'sa:[&>*:not(:last-child)]:rtl:[clip-path:inset(-12px_-12px_-12px_0)]',
                      'sa:[&>*:not(:first-child)]:rtl:[clip-path:polygon(-12px_-12px,calc(100%_-_var(--sa-seam))_-12px,calc(100%_-_var(--sa-seam))_calc(var(--sa-seam)_*_-1),100%_calc(var(--sa-seam)_*_-1),100%_calc(100%_+_var(--sa-seam)),calc(100%_-_var(--sa-seam))_calc(100%_+_var(--sa-seam)),calc(100%_-_var(--sa-seam))_calc(100%_+_12px),-12px_calc(100%_+_12px))]',
                      'sa:[&>*:not(:first-child):not(:last-child)]:rtl:[clip-path:polygon(0_-12px,calc(100%_-_var(--sa-seam))_-12px,calc(100%_-_var(--sa-seam))_calc(var(--sa-seam)_*_-1),100%_calc(var(--sa-seam)_*_-1),100%_calc(100%_+_var(--sa-seam)),calc(100%_-_var(--sa-seam))_calc(100%_+_var(--sa-seam)),calc(100%_-_var(--sa-seam))_calc(100%_+_12px),0_calc(100%_+_12px))]',
                    ]
                  : [
                      'sa:[&>*:not(:first-child)]:rounded-t-none sa:[&>*:not(:last-child)]:rounded-b-none',
                      'sa:[&>*:not(:first-child):not([data-variant=tertiary])]:-mt-(--sa-seam)',
                      'sa:[&>[data-variant=secondary]:not(:first-child)]:border-t-border-default sa:[&>[data-variant=secondary]:not(:last-child)]:border-b-border-default',
                      'sa:[&>*:not(:last-child)]:[clip-path:inset(-12px_-12px_0_-12px)]',
                      'sa:[&>*:not(:first-child)]:[clip-path:polygon(-12px_var(--sa-seam),calc(var(--sa-seam)_*_-1)_var(--sa-seam),calc(var(--sa-seam)_*_-1)_0,calc(100%_+_var(--sa-seam))_0,calc(100%_+_var(--sa-seam))_var(--sa-seam),calc(100%_+_12px)_var(--sa-seam),calc(100%_+_12px)_calc(100%_+_12px),-12px_calc(100%_+_12px))]',
                      'sa:[&>*:not(:first-child):not(:last-child)]:[clip-path:polygon(-12px_var(--sa-seam),calc(var(--sa-seam)_*_-1)_var(--sa-seam),calc(var(--sa-seam)_*_-1)_0,calc(100%_+_var(--sa-seam))_0,calc(100%_+_var(--sa-seam))_var(--sa-seam),calc(100%_+_12px)_var(--sa-seam),calc(100%_+_12px)_100%,-12px_100%)]',
                    ],
              ]
            : size === 'xs'
              ? 'sa:gap-1'
              : 'sa:gap-2',
          className,
        )}
        {...props}
      >
        {children}
      </div>
    </ButtonDefaultsContext.Provider>
  )
}

/** A thin rule between sets of buttons in a loose (`attached={false}`) group or a toolbar. */
export function ButtonGroupSeparator({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      role="separator"
      aria-orientation="vertical"
      data-slot="button-group-separator"
      className={cn(
        'sa:shrink-0 sa:self-center sa:bg-border-default',
        // Vertical in a row, horizontal in a column.
        'sa:h-4 sa:w-(--sa-border-width-default) sa:[[data-orientation=vertical]>&]:h-(--sa-border-width-default) sa:[[data-orientation=vertical]>&]:w-full',
        className,
      )}
      {...props}
    />
  )
}
